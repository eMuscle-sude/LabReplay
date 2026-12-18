"use strict";
const $ = id => document.getElementById(id);
let state, analysis, report, token, batches=[], current="", page="review", selected, timer, generation=0;
const apiPath = () => "/api/batches/"+current;
const assetUrl = photo => apiPath()+"/assets/"+encodeURIComponent(photo.asset_filename);
const notice = text => {
  $("toast").textContent=text;
  $("toast").hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>$("toast").hidden=true,3800);
};
async function api(path,body) {
  const r = await fetch(path,body===undefined ? {} : {
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
window.addEventListener("unhandledrejection",e=>{notice(e.reason.message);e.preventDefault();});
function navigate(name) {
  page=name;
  document.querySelectorAll("main>section").forEach(s=>s.hidden=s.id!==page);
  document.querySelectorAll("[data-page]").forEach(b=>b.setAttribute("aria-current",b.dataset.page===page));
  if (page==="compare") compare();
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>navigate(b.dataset.page));
$("stage").onclick=()=>{
  const on=document.body.classList.toggle("stage");
  $("stage").setAttribute("aria-pressed",on);
  document.querySelector("footer").hidden=!on;
};
function choose(id) {
  current=id;
  token=selected=null;
  $("batch").value=id;
  $("entry").reset();
  history.replaceState(null,"","#batch="+id);
  return refresh();
}
$("batch").onchange=()=>choose($("batch").value);
async function refresh() {
  const gen=++generation;
  const list=(await api("/api/batches")).batches;
  if(gen!==generation) return;
  const ids=list.map(b=>b.batch_id);
  const changed=JSON.stringify(list)!==JSON.stringify(batches);
  if (changed) {
    for (const key of ["batch","a","b"]) {
      const box=$(key), prev=box.value;
      box.replaceChildren(...ids.map(id=>new Option(id,id)));
      if(ids.includes(prev)) box.value=prev;
      else if(key==="b" && ids.length>1) box.selectedIndex=1;
    }
    batches=list;
  }
  $("sync").textContent="● 实时同步";
  if (!list.length) {
    if(!state && page==="review") navigate("blind");
    $("export").disabled=true;
    return;
  }
  if(!ids.includes(current)) {
    const hash=new URLSearchParams(location.hash.slice(1)).get("batch");
    current=ids.includes(hash)?hash:ids[0];
    token=null;
  }
  $("batch").value=current;
  if (changed && page==="compare") compare();
  const data=await api(apiPath()+(token?"?since="+token:""));
  if(gen!==generation || data.unchanged) return;
  const sync=!!token;
  state=data.state;
  analysis=data.latest_analysis;
  report=data.latest_report;
  $("gear").textContent="档位 "+state.detector_gear;
  $("snapshot").textContent="快照 "+state.snapshot_id.slice(0,8);
  $("pending").textContent=state.pending_events.length||"";
  $("export").disabled=!Object.keys(analysis.evidence_index).length;
  renderReview();
  renderCapture();
  renderRedact();
  token=data.version_token;
  if(sync) notice(report?"已同步最新核验报告":"已同步最新实验记录");
}
async function poll() {
  try { await refresh(); }
  catch(e) { $("sync").textContent="● 同步中断";notice(e.message); }
}
async function openRef(ref) {
  const item=await api(apiPath()+"/evidence/"+encodeURIComponent(ref));
  evidenceDialog(item,item.photo && assetUrl(item.photo));
}
function eventRef(e) { return "EVID:event:"+e.event_id; }
function photoRef(e) { return "EVID:photo:"+e.photo_attachment.sha256.slice(0,12); }
function eventLine(e) {
  const row=el("div",null,"item");
  row.append(el("b",e.event_id),e.raw_text,chip(eventRef(e),openRef));
  if(e.confirmation_event_id) row.append(chip("EVID:event:"+e.confirmation_event_id,openRef));
  if(e.photo_attachment) row.append(chip(photoRef(e),openRef));
  return row;
}
function metric(s) {
  if(s.exact_stats_blocked) return ">"+s.lower_bound;
  if(s.quant_values_absent) return "仅定性观察";
  if(s.n_recorded===1) return String(s.first);
  return pct(s.pct_change);
}
function selectSegment(s,p) {
  selected=analysis.segments.indexOf(s);
  Array.from($("cards").children).forEach((c,i)=>c.classList.toggle("active",i===selected));
  const panel=$("detail"), check=analysis.plan_checks[selected];
  const t=analysis.transitions.find(t=>t.to_run_id===s.run_id && t.comparable);
  panel.replaceChildren(el("h2",s.run_id+" · "+s.sample_id+"　"+statuses[p?.status||s.status]));
  if(p && p.value!=null) panel.append(el("strong","横轴 "+p.cycle+"　"+p.value+" "+p.unit+" · L"+p.line_no));
  else if(s.n_recorded) panel.append(el("strong",s.first+" → "+s.last+"　"+pct(s.pct_change)));
  if(s.exact_stats_blocked) panel.append(el("strong","真实峰强 >"+s.lower_bound+" "+analysis.meta.unit));
  if(s.run_start_s!=null) panel.append(el("p","开测 +"+s.run_start_s+" s"+(t?.dt_start_s!=null?"　距上次同片开测 "+t.dt_start_s+" s":""),"sub"));
  if(s.operation) panel.append(el("p","操作　"+s.operation));
  if(s.observation) panel.append(el("p","观察　"+s.observation));
  if(check?.planned_cycles) panel.append(el("p","方案 "+check.planned_cycles+" 圈 · 记录 "+s.n+" 圈 · 实测 "+s.n_recorded+" 圈"));
  const gaps=[];
  if(s.exact_stats_blocked) gaps.push("下限不能用于计算精确均值或增幅。");
  if(s.per_cycle_missing) gaps.push((s.range_min!=null?s.range_min+"–"+s.range_max+"，":"")+"缺 "+s.counts_by_status.range_only+" 圈逐圈值，禁止插值。");
  if(s.quant_values_absent) gaps.push("电极独立显示，定性描述不能填为数值零。");
  if(!analysis.timing_status.operation_times_known && s.run_start_s!=null) gaps.push("开测时间无法确定操作时刻或静置时长。");
  if(gaps.length) panel.append(el("p",gaps.join(" "),"note warn"));
  for(const ref of [...s.curve_refs,...s.log_refs]) panel.append(chip(ref,openRef));
  for(const e of s.events) panel.append(eventLine(e));
}
function renderReview() {
  const model=report && !report.rule_only, doc=report?.report;
  const meta=analysis.meta, segments=analysis.segments;
  $("mode").textContent=model?"Spark-X2.6 复盘报告已核验 ✓":"确定性规则核算 · 等待 AStudio Spark-X2.6 复盘同步";
  $("title").textContent=(model && doc.title) || meta.title || "探索复盘";
  $("summary").replaceChildren();
  if(doc) $("summary").append(el("p",doc.executive_summary));
  if(analysis.format_type==="generic_csv") $("summary").append(el("p","请核对字段映射　横轴 "+(meta.x_column||"行序")+"　主数值 "+(meta.value_column||"未识别"),"note"));
  $("cards").replaceChildren();
  for (const s of segments) {
    const card=el("div",null,"card"+(s.exact_stats_blocked?" alert":""));
    card.tabIndex=0;
    card.append(chip(s.curve_refs[0],openRef),el("b",s.run_id+" · "+s.sample_id),el("strong",metric(s)));
    let caption=s.n_recorded+" 个实测点 · 段内变化";
    if(s.exact_stats_blocked) caption=s.counts_by_status.saturated+" 圈饱和 · 严格下限";
    if(s.per_cycle_missing) caption=s.n_recorded+" 圈实测 · "+s.counts_by_status.range_only+" 圈仅范围";
    if(s.quant_values_absent) caption="无逐圈数值";
    if(s.counts_by_status.missing) caption=s.n_recorded+" 实测 · "+s.counts_by_status.missing+" 缺失";
    card.append(el("small",caption));
    card.onclick=()=>selectSegment(s);
    card.onkeydown=e=>{if(e.key==="Enter")selectSegment(s);};
    $("cards").append(card);
  }
  $("chartName").textContent=meta.value_column||"逐圈峰强 · 分段曲线";
  chart($("plot"),analysis,(s,p,ref)=>{selectSegment(s,p);openRef(ref);});
  if(segments.length) selectSegment(segments[selected]||segments.find(s=>s.exact_stats_blocked)||segments[0]);
  else $("detail").textContent=analysis.order_status?
    "最后操作 "+(analysis.last_operation_id||"未确定")+" · 间隔 "+(analysis.gap_ms==null?"未知":analysis.gap_ms+" ms"):"新记录会在此同步";
  const timeline=$("timeline");
  timeline.replaceChildren();
  for(const s of segments) {
    const row=el("div",null,"item");
    row.append(el("b",(s.run_start_s==null?"":("+"+s.run_start_s+"s "))+s.run_id),
      el("span",[s.operation,s.observation].filter(Boolean).join(" ")||statuses[s.status]));
    const refs=el("div");
    for(const ref of s.log_refs) refs.append(chip(ref,openRef));
    row.append(refs);
    timeline.append(row);
  }
  for(const e of state.confirmed_events) {
    const row=eventLine(e);
    row.prepend(el("small",(e.at||"时刻未记")+"　"));
    timeline.append(row);
  }
  const next=doc?.next_experiments||analysis.next_questions;
  $("next").replaceChildren(...next.map(t=>el("p",t)));
  $("copy").onclick=async()=>{await navigator.clipboard.writeText(next.join("\n"));notice("已复制检查清单");};
  $("copy").disabled=!next.length;
  const section=$("findings");
  section.replaceChildren(el("h2","证据与方案核对"));
  for(const f of doc?.findings||[]) {
    const line=el("p",f.claim+" "+f.confidence_note);
    for(const ref of f.citations) line.append(chip(ref,openRef));
    section.append(line);
  }
  for(const c of state.parsed.plan_clauses) {
    const line=el("p",c.text);
    line.append(chip("EVID:plan:L"+c.line_no,openRef));
    section.append(line);
  }
  for(const t of analysis.transitions) {
    const msg=!t.comparable?"不同电极，禁止连线和求差":t.delta_lower_bound!=null?"增量 >"+Number(t.delta_lower_bound.toPrecision(9)):
      t.drop_lower_bound!=null?"降幅 >"+Number(t.drop_lower_bound.toPrecision(9)):pct(t.pct_change);
    section.append(el("p",t.from_run_id+" → "+t.to_run_id+"　"+msg));
  }
  for(const text of new Set([...analysis.missing,...analysis.confounders,...(doc?.confounders_and_gaps||[])])) section.append(el("p",text,"sub"));
  if(doc?.external_literature?.length) {
    section.append(el("h3","外部文献参考 · 与本批实测隔离"));
    for(const item of doc.external_literature) section.append(el("p",item.title+" · "+item.doi_or_url+" · "+item.status));
  }
}
$("export").onclick=async()=>{
  const path=apiPath();
  if(!report) {
    const result=await api(path+"/analyze",{export:true});
    if(!result.export.verified) return notice(result.export.verification_errors.join(" / "));
    await refresh();
  }
  const a=el("a");
  a.href=path+"/report.html";
  a.download=current+".html";
  a.click();
};
$("blank").onclick=async()=>choose((await api("/api/batches/import",{})).batch_id);
$("progress").onclick=async()=>{
  await refresh();
  if(state) notice(state.confirmed_events.length+" 条已确认，"+state.pending_events.length+" 条待核对");
};
$("entry").onsubmit=async e=>{
  e.preventDefault();
  if(!current) return notice("请先新建批次");
  const f=Object.fromEntries(new FormData(e.target));
  const args={kind:f.kind,text:f.text,source:"web_form",params:{},ocr_candidates:{}};
  for(const k of ["run_id","sample_id","supersedes"]) if(f[k]) args[k]=f[k];
  if(f.gear) args.params.detector_gear=f.gear;
  if(f.value) args.params.value=Number(f.value);
  if(f.card) args.ocr_candidates.value=Number(f.card);
  if(f.cardGear) args.ocr_candidates.detector_gear=f.cardGear;
  await api(apiPath()+"/events",args);
  $("entry").reset();
  await refresh();
};
function renderCapture() {
  const audit=$("audit"), queue=$("queue");
  audit.replaceChildren();
  queue.replaceChildren();
  for(const e of state.events.slice().reverse()) {
    const row=eventLine(e);
    row.prepend(el("small",({confirmed:"已确认",superseded:"已更正",pending_confirmation:"待核对",rejected:"已取消"})[e.status]+"　"));
    if(e.supersedes) row.append(" 更正 "+e.supersedes);
    if(e.decision) row.append(el("p",e.decision+" "+JSON.stringify(e.params),"sub"));
    audit.append(row);
  }
  if(!state.pending_events.length) queue.append(el("article","当前没有待核对记录。松果照片与 OCR 回执将随工作区同步。"));
  for(const e of state.pending_events.slice().sort((a,b)=>b.conflicts.length-a.conflicts.length)) {
    const card=el("article",null,"alert");
    card.append(el("h2",e.event_id+(e.conflicts.length?"　检测到冲突 · 暂未入账":"　意向待确认")),el("p",e.raw_text));
    const values={draft:{...e.params},ocr:{...e.params,...e.ocr_candidates}};
    for(const c of e.conflicts) {
      values.draft[c.field]??=c.expected;
      card.append(el("p",c.field+"　"+c.expected+" ↔ "+c.actual,"note warn"));
    }
    const photo=e.photo_attachment;
    if(photo) {
      const img=el("img");
      img.src=assetUrl(photo);
      img.alt="查看松果原图";
      img.onclick=()=>openRef(photoRef(e));
      card.append(img,el("pre",photo.ocr_text+"\nSHA-256 "+photo.sha256+"\n照片落盘 "+(photo.saved_at||"未知")));
    }
    card.append(el("h3",e.clarifying_question));
    const custom=el("input");
    custom.placeholder='{"value": 12}';
    const choices={draft:"采纳录入 "+JSON.stringify(values.draft),ocr:"采纳卡面 "+JSON.stringify(values.ocr),
      custom:"另填实际参数 ",mark_as_plan:"仅作计划",keep_pending:"暂不确认",reject:"取消草稿"};
    for(const [value,title] of Object.entries(choices)) {
      if(value==="ocr" && !Object.keys(e.ocr_candidates).length) continue;
      const label=el("label"), radio=el("input");
      radio.type="radio";radio.name=e.event_id;radio.value=value;
      label.append(radio," "+title);
      if(value==="custom") label.append(custom);
      card.append(label);
    }
    const submit=button("提交人工裁决",async()=>{
      const value=card.querySelector("input:checked")?.value;
      if(!value) return notice("请先选择裁决");
      const params=value==="custom"?JSON.parse(custom.value):values[value];
      await api(apiPath()+"/events/"+e.event_id+"/confirm",{decision:params?"confirm":value,resolved_params:params});
      await refresh();
    },"primary");
    submit.onkeydown=ev=>{if(ev.key==="Enter")ev.preventDefault();};
    card.append(submit);
    queue.append(card);
  }
}
$("a").onchange=$("b").onchange=compare;
async function compare() {
  const a=$("a").value,b=$("b").value;
  if(!a||!b) return;
  const result=await api("/api/compare?a="+a+"&b="+b);
  const allowed=!!result.absolute_comparison;
  const both=allowed?await Promise.all([a,b].map(id=>api("/api/batches/"+id))):[];
  if(a!==$("a").value||b!==$("b").value) return;
  $("guard").textContent=result.guardrail_reason;
  $("guard").className=allowed?"":"warn";
  $("pair").replaceChildren();
  const domain=chartDomain(both.flatMap(x=>x.latest_analysis.segments));
  [a,b].forEach((id,i)=>{
    const panel=el("article"), side=i?"b":"a";
    panel.append(el("h2",id+" · 档位 "+result.meta_diff.detector_gear[i]));
    const mini=el("div",null,"mini");
    panel.append(mini);
    if(allowed) {
      const data=both[i].latest_analysis;
      chart(mini,data,(s,p,ref)=>evidenceDialog(data.evidence_index[ref]),domain);
    }
    for(const [j,t] of result["segment_trends_"+side].entries()) {
      const row=el("div",null,"item");
      row.append(el("b",t.run_id+" · "+t.sample_id),statuses[t.status]+"　"+t.n_recorded+"/"+t.n+" 实测　",el("strong",pct(t.pct_change)));
      if(allowed) {
        const s=result.absolute_comparison[side][j];
        row.append(el("p",s.lower_bound!=null?">"+s.lower_bound:s.range_min!=null?"日志范围 "+s.range_min+"–"+s.range_max:
          s.first!=null?s.first+" → "+s.last:"无定量值","sub"));
      }
      panel.append(row);
    }
    $("pair").append(panel);
  });
}
function renderRedact() {
  const options=state.confirmed_events.map(e=>new Option(e.event_id+" · "+e.raw_text,e.event_id));
  for(const e of state.parsed.events||[]) if(e.kind==="operation") options.push(new Option(e.id+" · "+e.key,e.id));
  $("redact").replaceChildren(...options);
  $("simulate").disabled=!options.length;
  $("experiment").textContent=options.length?"":"请先在实时采集页确认一条记录。";
}
$("simulate").onclick=async()=>{
  const id=$("redact").value;
  const result=await api(apiPath()+"/analyze",{redact_event_ids:[id]});
  const panel=$("experiment");
  panel.replaceChildren(el("p","已隐去 "+id+"，引用和关联结论随之撤回。","note"));
  if(result.order_status) panel.append(el("p","最后操作 "+(analysis.last_operation_id||"未知")+" → "+(result.last_operation_id||"未知")+" · "+(result.delta_pp??"—")+" pp"));
  for(const s of result.segments) panel.append(el("p",s.run_id+"　"+metric(s)+"　保留 "+s.events.length+" 条关联记录"));
  for(const e of result.confirmed_events) panel.append(eventLine(e));
};
let files=[];
function picked(list) {
  files=Array.from(list);
  $("chosen").textContent=files.map(f=>f.name).join("　");
}
$("pick").onclick=()=>$("files").click();
$("folder").onclick=()=>$("directory").click();
$("files").onchange=$("directory").onchange=e=>picked(e.target.files);
$("drop").ondragover=e=>{e.preventDefault();$("drop").classList.add("over");};
$("drop").ondragleave=()=>$("drop").classList.remove("over");
$("drop").ondrop=async e=>{
  e.preventDefault();$("drop").classList.remove("over");
  const entry=e.dataTransfer.items[0]?.webkitGetAsEntry?.();
  if(!entry?.isDirectory) return picked(e.dataTransfer.files);
  const items=await new Promise((ok,fail)=>entry.createReader().readEntries(ok,fail));
  picked(await Promise.all(items.filter(x=>x.isFile).map(x=>new Promise((ok,fail)=>x.file(ok,fail)))));
};
$("import").onclick=async()=>{
  if(!files.length) return notice("请先选择实验材料");
  const data={};
  for(const file of files) {
    if(Object.hasOwn(data,file.name)) return notice("请一次导入一批材料");
    const reader=new FileReader();
    data[file.name]=await new Promise((ok,fail)=>{
      reader.onload=()=>ok(reader.result.split(",")[1]);
      reader.onerror=fail;
      reader.readAsDataURL(file);
    });
  }
  const result=await api("/api/batches/import",{files:data,base64:true,hide_dirname:$("anonymous").checked});
  await choose(result.batch_id);
  navigate("review");
  if(result.warnings.length) notice(result.warnings.join(" "));
};
navigate("review");
poll();
setInterval(poll,1500);
