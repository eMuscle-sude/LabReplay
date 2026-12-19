"use strict";

const $ = id => document.getElementById(id);

let state, analysis, report, token;
let batches = [];
let current = "";
let activeTab = "review";
let activeSub = "timeline";
let selectedIdx = 0;
let toastTimer;
let generation = 0;
let refreshing = false;

const apiPath = () => "/api/batches/" + current;
const assetUrl = photo => apiPath() + "/assets/" + encodeURIComponent(photo.asset_filename);

function notice(text) {
  const box = $("toast");
  box.textContent = text;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 3400);
}

async function api(path, body) {
  const r = await fetch(path, body === undefined ? {} : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "请求失败");
  return data;
}

window.addEventListener("unhandledrejection", e => {
  notice(e.reason?.message || "操作失败");
  e.preventDefault();
});

/* 右侧主 Tab 切换 */
function switchTab(name) {
  activeTab = name;
  document.querySelectorAll(".tab-btn").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
  document.querySelectorAll(".tab-pane").forEach(p => { p.hidden = p.id !== "pane-" + name; });
  document.querySelectorAll(".stage-dock button").forEach(b => b.classList.toggle("active", b.dataset.step === name));
  if (name === "compare") compare();
}

document.querySelectorAll(".tab-btn").forEach(b => { b.onclick = () => switchTab(b.dataset.tab); });
document.querySelectorAll(".stage-dock button").forEach(b => { b.onclick = () => switchTab(b.dataset.step); });

/* 复盘卡内部子 Tab */
function switchSub(name) {
  activeSub = name;
  document.querySelectorAll(".sub-tab").forEach(b => b.classList.toggle("active", b.dataset.sub === name));
  document.querySelectorAll(".sub-pane").forEach(p => { p.hidden = p.id !== "sub-" + name; });
}
document.querySelectorAll(".sub-tab").forEach(b => { b.onclick = () => switchSub(b.dataset.sub); });

/* 路演视图切换 */
$("stageBtn").onclick = () => {
  const on = document.body.classList.toggle("stage");
  $("stageBtn").setAttribute("aria-pressed", String(on));
  $("stageDock").hidden = !on;
  if (analysis) renderChartAndStrip();
};

$("newBatchBtn").onclick = () => switchTab("blind");
$("jumpCaptureBtn").onclick = () => switchTab("capture");
$("homeBtn").onclick = () => switchTab("review");
$("homeBtn").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); switchTab("review"); } };

function choose(id) {
  current = id;
  document.querySelector(".workspace").inert = true;
  token = null;
  selectedIdx = 0;
  $("batch").value = id;
  $("entry").reset();
  $("quickEntry").reset();
  history.replaceState(null, "", "#batch=" + id);
  return refresh();
}
$("batch").onchange = () => choose($("batch").value);

async function refresh() {
  const gen = ++generation;
  refreshing = true;
  try {
    await refreshBatch(gen);
  } finally {
    if (gen === generation) refreshing = false;
  }
}

async function refreshBatch(gen) {
  const list = (await api("/api/batches")).batches;
  if (gen !== generation) return;

  const ids = list.map(b => b.batch_id);
  const changed = JSON.stringify(list) !== JSON.stringify(batches);
  if (changed) {
    for (const key of ["batch", "cmpA", "cmpB"]) {
      const box = $(key);
      const prev = box.value;
      box.replaceChildren(...list.map(b => {
        const base = friendlyBatchName(b.batch_id);
        const label = key === "batch"
          ? base
          : base.replace("电化学发光 · ", "") + (b.detector_gear && b.detector_gear !== "unknown" ? "（档位 " + b.detector_gear + "）" : "");
        return new Option(label, b.batch_id);
      }));
      if (ids.includes(prev)) box.value = prev;
      else if (key === "cmpB" && ids.length > 1) box.selectedIndex = ids.length > 2 ? 2 : 1;
    }
    batches = list;
  }

  $("syncPill").classList.remove("offline");
  $("syncText").textContent = "实时同步";

  if (!list.length) {
    $("exportBtn").disabled = true;
    switchTab("blind");
    return;
  }

  if (!ids.includes(current)) {
    const hash = new URLSearchParams(location.hash.slice(1)).get("batch");
    current = ids.includes(hash) ? hash : ids[0];
    token = null;
  }
  $("batch").value = current;
  if (changed && activeTab === "compare") compare();

  const data = await api(apiPath() + (token ? "?since=" + token : ""));
  if (gen !== generation || data.unchanged) return;

  const wasSynced = !!token;
  state = data.state;
  analysis = data.latest_analysis;
  report = data.latest_report;

  const gear = state.detector_gear && state.detector_gear !== "unknown" ? "检测档位 " + state.detector_gear : "探索模式";
  $("gearPill").textContent = gear;
  $("metaFooterRight").textContent = `LabReplay 3.0 · ${gear} · 快照 ${state.snapshot_id.slice(0, 8)} · 工作区同步中`;

  const pCount = state.pending_events.length;
  $("pendingDot").textContent = String(pCount);
  $("pendingDot").hidden = !pCount;
  $("tabPending").textContent = String(pCount);
  $("tabPending").hidden = !pCount;
  $("captureBadgeText").textContent = pCount ? "有分歧待核对" : "核对队列";
  $("exportBtn").disabled = !Object.keys(analysis.evidence_index || {}).length;

  renderReview();
  renderCapture();
  renderRedact();
  renderAgentFeed();

  token = data.version_token;
  document.querySelector(".workspace").inert = false;
  if (wasSynced) {
    notice(report && !report.rule_only ? "已同步 AStudio 最新复盘报告" : "已同步工作区最新实验记录");
  }
}

async function poll() {
  // A background tick must not invalidate an in-flight batch selection or save.
  if (refreshing) return;
  try {
    await refresh();
  } catch (e) {
    $("syncPill").classList.add("offline");
    $("syncText").textContent = "连接中断";
  }
}

async function openRef(ref) {
  if (!ref) return;
  const item = await api(apiPath() + "/evidence/" + encodeURIComponent(ref));
  evidenceDialog(item, item.photo && assetUrl(item.photo));
}

function segmentMetricText(s) {
  if (s.exact_stats_blocked) return ">" + fmtNum(s.lower_bound);
  if (s.quant_values_absent) return s.observation.includes("零线") ? "定性零线" : "定性观察";
  if (s.n_recorded === 1) return fmtNum(s.first);
  return pct(s.pct_change);
}

function buildOneLineInsight() {
  const segs = analysis.segments || [];
  if (!segs.length) return "当前为探索记录批次，已准备好接收实验操作、松果拍证或仪器曲线。";
  const sat = segs.find(s => s.exact_stats_blocked);
  const range = segs.find(s => s.per_cycle_missing);
  const blank = segs.find(s => s.quant_values_absent);
  const drops = segs.filter(s => s.pct_change != null && s.pct_change <= -10);
  const parts = [];
  if (sat) parts.push(`${segmentNumber(sat.run_id, segs.indexOf(sat))}触发饱和截断（>${fmtNum(sat.lower_bound)}）`);
  if (drops.length) {
    const last = drops.at(-1);
    parts.push(`${segmentNumber(last.run_id, segs.indexOf(last))}${last.trend === "monotonic_dec" ? "单调衰减" : "段内变化"} ${pct(last.pct_change)}`);
  }
  if (range) parts.push(`第 ${range.n_recorded + 1}–${range.n} 圈仅日志范围（${fmtNum(range.range_min)}–${fmtNum(range.range_max)}，不插值）`);
  if (blank) parts.push(`${sampleRole(blank)} 仅定性观察，独立显示`);
  if (!parts.length) {
    const s0 = segs[0];
    parts.push(`${friendlySegmentTitle(s0, 0)} 实测 ${s0.n_recorded} 圈，段内变化 ${pct(s0.pct_change)}`);
  }
  return parts.join("；") + "。";
}

function renderStatusRibbon() {
  const segs = analysis.segments || [];
  const hasSat = segs.some(s => s.exact_stats_blocked);
  const hasBlank = segs.some(s => s.quant_values_absent);
  const hasRange = segs.some(s => s.per_cycle_missing);
  const hasMissing = segs.some(s => s.counts_by_status.missing);
  const completeness = !segs.length ? "暂无分段" : hasMissing ? "含缺失值" : hasRange ? "含区间缺口"
    : hasBlank ? "含定性段" : hasSat ? "含饱和截断" : "实测完整";
  const timeKnown = analysis.timing_status?.operation_times_known;
  const evCount = Object.keys(analysis.evidence_index || {}).length;

  const cells = [
    { label: "方案核对", val: hasSat ? "命中截断" : !state.parsed.plan_clauses.length ? "无方案" : segs.length ? "未见截断" : "待测量", cls: hasSat ? "alert" : "" },
    { label: "数据完整性", val: completeness, cls: hasRange || hasMissing || hasSat ? "warn" : "" },
    { label: "操作时刻", val: timeKnown ? "已记录" : "缺失不编造", cls: timeKnown ? "" : "warn" },
    { label: "可溯源证据", val: evCount + " 处可查", cls: "" }
  ];

  const host = $("statusRibbon");
  host.replaceChildren(...cells.map(c => {
    const box = el("div", null, "status-cell" + (c.cls ? " " + c.cls : ""));
    box.append(c.label + " ", el("b", c.val));
    return box;
  }));
}

function renderChartAndStrip() {
  const segs = analysis.segments || [];
  if (selectedIdx >= segs.length) selectedIdx = 0;

  chart($("plot"), analysis, (s, p, ref) => {
    selectedIdx = segs.indexOf(s);
    renderChartAndStrip();
    renderFocusDetail(s, p);
    if (p && ref) openRef(ref);
  }, chartDomain(segs), { activeIndex: selectedIdx, tooltipEl: $("tooltip") });

  const strip = $("segmentStrip");
  strip.replaceChildren();
  segs.forEach((s, i) => {
    const btn = el("button", null, "seg-pill" + (i === selectedIdx ? " active" : "") + (s.exact_stats_blocked ? " is-alert" : ""));
    btn.type = "button";
    const top = el("div", null, "seg-pill-top");
    top.append(el("span", segmentNumber(s.run_id, i)), el("span", statuses[s.status] || s.status));
    const val = el("div", segmentMetricText(s), "seg-pill-val");
    const sub = el("div", shortOpLabel(s.operation, s.sample_id), "seg-pill-sub");
    btn.append(top, val, sub);
    btn.onclick = () => {
      selectedIdx = i;
      renderChartAndStrip();
      renderFocusDetail(s, null);
    };
    strip.append(btn);
  });
}

function renderFocusDetail(s, p) {
  const box = $("focusBox");
  box.replaceChildren();
  if (!s) {
    box.append(el("h3", "等待实验数据"), el("p", "在左下方快速记一句，或在盲测页导入曲线文件即可开始复盘。", "focus-line"));
    return;
  }
  const idx = analysis.segments.indexOf(s);
  const head = el("div", null, "focus-head");
  const pillCls = s.exact_stats_blocked ? "pill soft-coral" : s.per_cycle_missing ? "pill soft-amber" : "pill soft-emerald";
  head.append(el("h3", friendlySegmentTitle(s, idx)), el("span", statuses[p?.status || s.status] || s.status, pillCls));
  box.append(head);

  if (p && p.value != null) {
    const x = analysis.format_type === "generic_csv" ? (analysis.meta.x_column || "行序") + " " + p.cycle : `第 ${p.cycle} 圈`;
    box.append(el("div", `${x} · ${fmtNum(p.value)} ${p.unit || ""}`, "focus-metric"));
  } else if (s.exact_stats_blocked) {
    box.append(el("div", `真实峰强 > ${fmtNum(s.lower_bound)} ${analysis.meta?.unit || "a.u."}`, "focus-metric alert"));
  } else if (s.n_recorded) {
    box.append(el("div", `${fmtNum(s.first)} → ${fmtNum(s.last)}（${pct(s.pct_change)}）`, "focus-metric"));
  } else if (s.quant_values_absent) {
    box.append(el("div", segmentMetricText(s), "focus-metric"));
  }

  const role = sampleRole(s);
  if (role || s.run_start_s != null) {
    const t = analysis.transitions.find(x => x.to_run_id === s.run_id && x.comparable);
    const metaStr = [role, s.run_start_s != null ? "开测 +" + s.run_start_s + " 秒" : "", t?.dt_start_s != null ? "距上次同片开测 " + t.dt_start_s + " 秒" : ""].filter(Boolean).join(" · ");
    box.append(el("p", metaStr, "muted-small"));
  }
  if (s.operation) {
    const pOp = el("p", null, "focus-line");
    pOp.append(el("b", "操作"), s.operation);
    box.append(pOp);
  }
  if (s.observation) {
    const pOb = el("p", null, "focus-line");
    pOb.append(el("b", "观察"), s.observation);
    box.append(pOb);
  }

  const bounds = [];
  if (s.exact_stats_blocked) bounds.push("饱和下限不可算精确均值或增幅");
  if (s.per_cycle_missing) bounds.push(`第 ${s.n_recorded + 1}–${s.n} 圈缺逐圈读数，仅参考日志范围 ${fmtNum(s.range_min)}–${fmtNum(s.range_max)}，禁止插值`);
  if (s.quant_values_absent) bounds.push("定性描述不填为数值 0，不跨样品连线");
  if (!analysis.timing_status?.operation_times_known && s.run_start_s != null) bounds.push("操作时刻未记，不推算静置时长");
  if (bounds.length) box.append(el("div", bounds.join("；") + "。", "boundary-note"));

  const refs = [...(s.curve_refs || []), ...(s.log_refs || [])];
  if (refs.length) {
    const row = el("div", null, "chip-row");
    for (const r of refs) row.append(chip(r, openRef));
    box.append(row);
  }
}

function renderReview() {
  const isModel = report && !report.rule_only;
  const doc = report?.report;
  const segs = analysis.segments || [];

  $("modeBadge").textContent = isModel ? "Spark-X2.6 已核验 ✓" : "本地规则实时核算";
  $("modeBadge").className = isModel ? "pill soft-emerald" : "pill soft-neutral";
  $("stageTag").textContent = isModel ? "AI 复盘已同步" : "实时复盘";
  $("stageSub").textContent = analysis.format_type === "generic_csv"
    ? `横轴 ${analysis.meta.x_column || "行序"} · 数值 ${analysis.meta.value_column || "未识别"}`
    : [
    analysis.meta?.potential_window ? "窗口 " + analysis.meta.potential_window : "科研分段复盘",
    analysis.meta?.scan_rate ? "扫速 " + analysis.meta.scan_rate : "",
    state.detector_gear && state.detector_gear !== "unknown" ? "检测档位 " + state.detector_gear : ""
  ].filter(Boolean).join(" · ");

  $("title").textContent = (doc?.title && !doc.title.includes(current)) ? doc.title : friendlyBatchName(current, analysis.meta?.title);
  $("insightText").textContent = doc?.executive_summary && !doc.executive_summary.includes("待补模型")
    ? doc.executive_summary
    : buildOneLineInsight();

  renderStatusRibbon();

  if (segs.length && !token && selectedIdx === 0) {
    const satIdx = segs.findIndex(s => s.exact_stats_blocked);
    if (satIdx >= 0) selectedIdx = satIdx;
  }
  renderChartAndStrip();
  renderFocusDetail(segs[selectedIdx] || null, null);

  // 4 列 KPI 条（直接呼应参考图）
  const recordedTotal = segs.reduce((a, s) => a + (s.n_recorded || 0), 0);
  const issueCount = segs.filter(s => s.n_recorded < s.n).length;
  const pendingCount = state.pending_events.length;
  const kpis = [
    { num: segs.length, label: "测量分段", cls: "" },
    { num: recordedTotal, label: "实测圈点", cls: "emerald" },
    { num: issueCount, label: "特殊/缺口段", cls: issueCount ? "amber" : "" },
    { num: pendingCount, label: "待核对分歧", cls: pendingCount ? "coral" : "emerald" }
  ];
  $("kpiStrip").replaceChildren(...kpis.map(k => {
    const c = el("div", null, "kpi-cell");
    c.append(el("span", String(k.num), "kpi-num" + (k.cls ? " " + k.cls : "")), el("span", k.label, "kpi-label"));
    return c;
  }));

  // 子面板 1：操作与观察（清爽行样式，点击联动左侧段）
  const tl = $("sub-timeline");
  tl.replaceChildren();
  segs.forEach((s, i) => {
    const row = el("div", null, "list-row" + (i === selectedIdx ? " active-row" : ""));
    const main = el("div", null, "list-main");
    const t = el("div", null, "list-title");
    t.append(el("span", friendlySegmentTitle(s, i)));
    if (s.run_start_s != null) t.append(el("span", "+" + s.run_start_s + "s", "muted-small"));
    const desc = [s.operation, s.observation].filter(Boolean).join(" · ") || statuses[s.status];
    main.append(t, el("div", desc, "list-desc"));

    const pillCls = s.exact_stats_blocked ? "row-pill alert" : s.per_cycle_missing ? "row-pill warn" : "row-pill";
    const pillText = s.exact_stats_blocked ? "饱和截断 ›" : s.log_refs?.length ? "查原文 ›" : "查看 ›";
    const btn = button(pillText, () => {
      selectedIdx = i;
      renderChartAndStrip();
      renderFocusDetail(s, null);
      if (s.log_refs?.[0]) openRef(s.log_refs[0]);
    }, pillCls);
    row.append(main, btn);
    tl.append(row);
  });

  for (const e of state.confirmed_events) {
    const row = el("div", null, "list-row");
    const main = el("div", null, "list-main");
    main.append(el("div", "现场补记 · " + (e.at || "时刻未记"), "list-title"), el("div", e.raw_text, "list-desc"));
    const btn = button(e.photo_attachment ? "看松果图 ›" : "查审计 ›",
      () => openRef(e.photo_attachment ? "EVID:photo:" + e.photo_attachment.sha256.slice(0, 12) : "EVID:event:" + e.event_id),
      "row-pill ok");
    row.append(main, btn);
    tl.append(row);
  }

  // 子面板 2：下一轮建议
  const nextList = doc?.next_experiments?.length ? doc.next_experiments : (analysis.next_questions || []);
  const nextPane = $("sub-next");
  nextPane.replaceChildren();
  if (!nextList.length) {
    nextPane.append(el("div", "当前批次尚无待验证项。", "empty-box"));
  } else {
    nextList.forEach((text, i) => {
      const row = el("div", null, "list-row");
      const main = el("div", null, "list-main");
      main.append(el("div", "建议 " + (i + 1), "list-title"), el("div", text, "list-desc"));
      row.append(main, button("复制", async () => {
        await navigator.clipboard.writeText(text);
        notice("已复制到剪贴板");
      }, "row-pill"));
      nextPane.append(row);
    });
    nextPane.append(button("一键复制全部实验检查清单", async () => {
      await navigator.clipboard.writeText(nextList.join("\n"));
      notice("已复制全部下一轮实验清单");
    }, "btn-soft-emerald full"));
  }

  // 子面板 3：方案与证据
  const fPane = $("sub-findings");
  fPane.replaceChildren();
  for (const f of doc?.findings || []) {
    const row = el("div", null, "list-row");
    const main = el("div", null, "list-main");
    main.append(el("div", f.claim, "list-title"));
    if (f.confidence_note) main.append(el("div", f.confidence_note, "list-desc"));
    const refs = el("div", null, "chip-row");
    for (const r of f.citations || []) refs.append(chip(r, openRef));
    main.append(refs);
    row.append(main);
    fPane.append(row);
  }
  for (const c of state.parsed?.plan_clauses || []) {
    const row = el("div", null, "list-row");
    const main = el("div", null, "list-main");
    main.append(el("div", "方案条款", "list-title"), el("div", c.text, "list-desc"));
    row.append(main, button("方案原文 ›", () => openRef("EVID:plan:L" + c.line_no), "row-pill"));
    fPane.append(row);
  }
  const gaps = [...new Set([...(analysis.confounders || []), ...(analysis.missing || []), ...(doc?.confounders_and_gaps || [])])];
  if (gaps.length) {
    const box = el("div", gaps.join("；"), "boundary-note");
    fPane.append(box);
  }
  if (doc?.external_literature?.length) {
    fPane.append(el("div", "外部文献参考（与本批实测事实隔离）", "section-mini-head"));
    for (const lit of doc.external_literature) {
      const row = el("div", null, "list-row");
      const main = el("div", null, "list-main");
      main.append(el("div", lit.title, "list-title"), el("div", `${lit.doi_or_url} · ${lit.status}`, "list-desc"));
      row.append(main);
      fPane.append(row);
    }
  }
}

function renderAgentFeed() {
  const feed = $("agentFeed");
  feed.replaceChildren();
  const rows = [];
  if (state.pending_events.length) {
    const p = state.pending_events[0];
    rows.push({ role: "拦截提醒", warn: true, text: p.clarifying_question || p.raw_text, action: () => switchTab("capture"), label: "去核对 ›" });
  }
  const latestConfirmed = state.confirmed_events.at(-1);
  if (latestConfirmed) {
    rows.push({
      role: latestConfirmed.photo_attachment ? "松果已证" : "最新记录",
      warn: false,
      text: latestConfirmed.raw_text,
      action: () => openRef(latestConfirmed.photo_attachment ? "EVID:photo:" + latestConfirmed.photo_attachment.sha256.slice(0, 12) : "EVID:event:" + latestConfirmed.event_id),
      label: "查原件 ›"
    });
  } else {
    rows.push({
      role: "助手就绪",
      warn: false,
      text: "在左侧 AStudio 说一句或拍一张松果标签卡，本工作台将在 1.5 秒内自动同步呈现。",
      action: () => switchTab("capture"),
      label: "模拟演练 ›"
    });
  }
  for (const r of rows) {
    const row = el("div", null, "feed-row");
    row.append(el("span", r.role, "feed-role" + (r.warn ? " warn" : "")), el("span", r.text, "feed-text"), button(r.label, r.action, "text-btn"));
    feed.append(row);
  }
}

function renderCapture() {
  const queue = $("queue");
  const audit = $("audit");
  queue.replaceChildren();
  audit.replaceChildren();

  if (!state.pending_events.length) {
    queue.append(el("div", "当前没有待核对分歧。在 AStudio 语音记事或调用松果拍证后，冲突项会自动弹在此处。", "empty-box"));
  }

  for (const e of state.pending_events) {
    const card = el("div", null, "conflict-card");
    const head = el("div", null, "conflict-head");
    head.append(el("strong", e.conflicts.length ? "检测到现场分歧 · 暂未入账" : "意向草稿 · 待确认"), el("span", e.event_id, "pill soft-amber"));
    card.append(head, el("p", e.raw_text, "focus-line"));

    const values = { draft: { ...e.params }, ocr: { ...e.params, ...e.ocr_candidates } };
    for (const c of e.conflicts) {
      values.draft[c.field] ??= c.expected;
      const diff = el("div", null, "conflict-diff");
      const left = el("div", null, "diff-box");
      left.append(el("small", "口述 / 原批次值（" + c.field + "）"), el("b", String(c.expected)));
      const right = el("div", null, "diff-box");
      right.append(el("small", "松果现场识别 / 卡面值"), el("b", String(c.actual)));
      diff.append(left, right);
      card.append(diff);
    }

    if (e.photo_attachment) {
      const img = el("img");
      img.src = assetUrl(e.photo_attachment);
      img.alt = "点击放大松果原图";
      img.onclick = () => openRef("EVID:photo:" + e.photo_attachment.sha256.slice(0, 12));
      card.append(img, el("div", "板端离线识字：" + (e.photo_attachment.ocr_text || "未识别到文字，请看原图"), "muted-small"));
    }

    if (e.clarifying_question) card.append(el("div", e.clarifying_question, "boundary-note"));

    const choicesWrap = el("div", null, "choice-list");
    const customInput = el("input", null, "choice-custom");
    customInput.placeholder = '{"detector_gear":"G"}';

    const choices = [
      ["draft", "采纳录入值 " + JSON.stringify(values.draft)],
      ...(Object.keys(e.ocr_candidates || {}).length ? [["ocr", "采纳松果卡面值 " + JSON.stringify(values.ocr)]] : []),
      ["custom", "手工改填 "],
      ["mark_as_plan", "仅记为下一轮计划（不计已执行）"],
      ["keep_pending", "暂不确认，留在待核对"],
      ["reject", "作废这条草稿"]
    ];
    for (const [val, lbl] of choices) {
      const label = el("label", null, "choice-item");
      const radio = el("input");
      radio.type = "radio";
      radio.name = "dec-" + e.event_id;
      radio.value = val;
      label.append(radio, el("span", lbl));
      if (val === "custom") label.append(customInput);
      choicesWrap.append(label);
    }
    card.append(choicesWrap);

    const submit = button("提交本人裁决", async () => {
      const picked = card.querySelector("input[type=radio]:checked")?.value;
      if (!picked) return notice("请先点选一项裁决");
      let resolved;
      if (picked === "custom") resolved = JSON.parse(customInput.value);
      else if (picked === "draft" || picked === "ocr") resolved = values[picked];
      await api(apiPath() + "/events/" + e.event_id + "/confirm", {
        decision: resolved ? "confirm" : picked,
        resolved_params: resolved
      });
      notice("裁决已追加到审计记录");
      await refresh();
    }, "btn-primary full");
    submit.onkeydown = ev => { if (ev.key === "Enter") ev.preventDefault(); };
    card.append(submit);
    queue.append(card);
  }

  const statusMap = { confirmed: ["已确认", "ok"], pending_confirmation: ["待核对", "warn"], superseded: ["已更正", ""], rejected: ["已取消", "alert"] };
  const evs = state.events.slice().reverse();
  if (!evs.length) {
    audit.append(el("div", "尚无新增过程记录。", "empty-box"));
    return;
  }
  for (const e of evs) {
    const [stLabel, stCls] = statusMap[e.status] || [e.status, ""];
    const row = el("div", null, "list-row");
    const main = el("div", null, "list-main");
    main.append(el("div", `${e.event_id} · ${e.raw_text}`, "list-title"), el("div", (e.at || "发生时刻未记") + (e.supersedes ? " · 更正 " + e.supersedes : ""), "list-desc"));
    if (e.confirmation_event_id) main.append(chip("EVID:event:" + e.confirmation_event_id, openRef));
    row.append(main, button(stLabel + " ›", () => openRef("EVID:event:" + e.event_id), "row-pill " + stCls));
    audit.append(row);
  }
}

$("cmpA").onchange = $("cmpB").onchange = compare;

async function compare() {
  const a = $("cmpA").value;
  const b = $("cmpB").value;
  if (!a || !b) return;
  const res = await api("/api/compare?a=" + encodeURIComponent(a) + "&b=" + encodeURIComponent(b));
  const allowed = !!res.absolute_comparison;
  const both = allowed ? await Promise.all([a, b].map(id => api("/api/batches/" + encodeURIComponent(id)))) : [];
  if (a !== $("cmpA").value || b !== $("cmpB").value) return;

  $("guard").textContent = (allowed ? "✓ 同档位可比：" : "⚠ 档位护栏已拦截：") + res.guardrail_reason;
  $("guard").className = "guard-box" + (allowed ? "" : " warn");

  const pair = $("pair");
  pair.replaceChildren();
  const sharedDomain = allowed ? chartDomain(both.flatMap(x => x.latest_analysis.segments)) : null;

  [a, b].forEach((id, i) => {
    const side = i ? "b" : "a";
    const card = el("div", null, "compare-card");
    const head = el("div", null, "compare-card-head");
    head.append(el("h3", friendlyBatchName(id)), el("span", "档位 " + res.meta_diff.detector_gear[i], "pill soft-emerald"));
    card.append(head);

    if (allowed) {
      const wrap = el("div", null, "mini-chart-wrap");
      const data = both[i].latest_analysis;
      chart(wrap, data, (s, p, ref) => evidenceDialog(data.evidence_index[ref]), sharedDomain, { compact: true });
      card.append(wrap);
    }

    const list = el("div", null, "clean-list");
    for (const [j, t] of res["segment_trends_" + side].entries()) {
      const row = el("div", null, "list-row");
      const main = el("div", null, "list-main");
      main.append(el("div", segmentNumber(t.run_id, j) + " · 电极 " + t.sample_id, "list-title"));
      let sub = `${statuses[t.status] || t.status} · 实测 ${t.n_recorded}/${t.n} 圈`;
      if (allowed && res.absolute_comparison?.[side]?.[j]) {
        const ab = res.absolute_comparison[side][j];
        if (ab.lower_bound != null) sub += " · >" + fmtNum(ab.lower_bound);
        else if (ab.range_min != null) sub += ` · 范围 ${fmtNum(ab.range_min)}–${fmtNum(ab.range_max)}`;
        else if (ab.first != null) sub += ` · ${fmtNum(ab.first)} → ${fmtNum(ab.last)}`;
      }
      main.append(el("div", sub, "list-desc"));
      const pillVal = t.status === "saturated" ? "饱和截断" : t.status === "segment_only" ? "定性观察" : pct(t.pct_change);
      row.append(main, el("span", pillVal, "row-pill " + (t.status === "saturated" ? "alert" : t.status === "segment_only" ? "" : "ok")));
      list.append(row);
    }
    card.append(list);
    pair.append(card);
  });
}

function renderRedact() {
  const opts = state.confirmed_events.map(e => new Option(`${e.event_id} · ${e.raw_text}`, e.event_id));
  for (const e of state.parsed?.events || []) {
    if (e.kind === "operation") opts.push(new Option(`${e.id} · ${e.key} = ${e.value}`, e.id));
  }
  $("redact").replaceChildren(...opts);
  $("experiment").replaceChildren();
  $("simulateBtn").disabled = !opts.length;
  if (!opts.length) {
    $("experiment").replaceChildren(el("div", "先在底部快捷框或「核对」页确认一条操作记录，即可演练撤回该证据后的结论变化。", "empty-box"));
  }
}

$("simulateBtn").onclick = async () => {
  const id = $("redact").value;
  if (!id) return;
  const res = await api(apiPath() + "/analyze", { redact_event_ids: [id] });
  const box = $("experiment");
  box.replaceChildren(el("div", `已临时隐去 ${id}：依赖该记录的引用与结论已撤回，其余事实完整保留。`, "guard-box warn"));
  if (res.order_status) {
    box.append(el("p", `最后操作：${analysis.last_operation_id || "未知"} → ${res.last_operation_id || "无法确定"}（变化量 ${res.delta_pp ?? "—"} pp 仍保留）`, "focus-line"));
  }
  for (const [i, s] of (res.segments || []).entries()) {
    box.append(el("p", `${friendlySegmentTitle(s, i)}：${segmentMetricText(s)}（保留 ${s.events.length} 条关联记录）`, "muted-small"));
  }
};

/* 表单提交：底部快捷录入 & 核对页完整录入 */
$("quickEntry").onsubmit = async e => {
  e.preventDefault();
  if (!current) return notice("请先新建或导入批次");
  const f = Object.fromEntries(new FormData(e.target));
  const seg = analysis?.segments?.[selectedIdx];
  await api(apiPath() + "/events", {
    kind: f.kind,
    text: f.text,
    source: "web_form",
    run_id: seg?.run_id || undefined,
    sample_id: seg?.sample_id || undefined
  });
  e.target.reset();
  notice(f.kind === "intent" ? "意向已暂存至待核对队列" : "记录已写入审计流");
  await refresh();
};

$("entry").onsubmit = async e => {
  e.preventDefault();
  if (!current) return notice("请先新建批次");
  const f = Object.fromEntries(new FormData(e.target));
  const args = { kind: f.kind, text: f.text, source: "web_form", params: {}, ocr_candidates: {} };
  for (const k of ["run_id", "sample_id", "supersedes"]) if (f[k]) args[k] = f[k];
  if (f.gear) args.params.detector_gear = f.gear;
  if (f.value) args.params.value = Number(f.value);
  if (f.card) args.ocr_candidates.value = Number(f.card);
  if (f.cardGear) args.ocr_candidates.detector_gear = f.cardGear;
  const out = await api(apiPath() + "/events", args);
  e.target.reset();
  notice(out.status === "pending_confirmation" ? "已拦截分歧，请核对裁决" : "已写入审计记录");
  await refresh();
};

$("blankBtn").onclick = async () => {
  const created = await api("/api/batches/import", {});
  await choose(created.batch_id);
  notice("已新建空白探索批次");
};

$("progressBtn").onclick = async () => {
  await refresh();
  if (state) notice(`当前进度：${analysis.segments.length} 个测量段，${state.confirmed_events.length} 条已确认现场记录，${state.pending_events.length} 条待核对`);
};

/* 证据总览弹窗 */
function openAllEvidenceModal() {
  const dialog = $("modal");
  const head = el("div", null, "modal-head");
  head.append(el("h3", "本批次全部可溯源证据（点击任意一条查原文）"), button("×", () => dialog.close(), "modal-close"));
  const wrap = el("div", null, "chip-row");
  for (const ref of Object.keys(analysis?.evidence_index || {})) {
    wrap.append(chip(ref, openRef));
  }
  dialog.replaceChildren(head, wrap);
  if (!dialog.open) dialog.showModal();
}
$("allEvidenceBtn").onclick = openAllEvidenceModal;
$("openPlanBtn").onclick = () => {
  const planRef = Object.keys(analysis?.evidence_index || {}).find(r => r.startsWith("EVID:plan:"));
  if (planRef) openRef(planRef);
  else openAllEvidenceModal();
};

$("exportBtn").onclick = async () => {
  const path = apiPath();
  if (!report) {
    const res = await api(path + "/analyze", { export: true });
    if (!res.export?.verified) return notice((res.export?.verification_errors || ["核验未通过"]).join(" / "));
    await refresh();
  }
  const a = el("a");
  a.href = path + "/report.html";
  a.download = current + "-复盘报告.html";
  a.click();
  notice("已导出自包含交互报告 H5");
};

/* 拖拽与文件盲测导入 */
let pickedFiles = [];
function setPicked(list) {
  pickedFiles = Array.from(list);
  $("chosen").textContent = pickedFiles.length ? "已选：" + pickedFiles.map(f => f.name).join(" · ") : "尚未选择文件";
}
$("pickBtn").onclick = () => $("filesInput").click();
$("folderBtn").onclick = () => $("dirInput").click();
$("filesInput").onchange = $("dirInput").onchange = e => setPicked(e.target.files);
$("drop").ondragover = e => { e.preventDefault(); $("drop").classList.add("over"); };
$("drop").ondragleave = () => $("drop").classList.remove("over");
$("drop").ondrop = async e => {
  e.preventDefault();
  $("drop").classList.remove("over");
  const entry = e.dataTransfer.items?.[0]?.webkitGetAsEntry?.();
  if (!entry?.isDirectory) return setPicked(e.dataTransfer.files);
  const items = await new Promise((ok, fail) => entry.createReader().readEntries(ok, fail));
  setPicked(await Promise.all(items.filter(x => x.isFile).map(x => new Promise((ok, fail) => x.file(ok, fail)))));
};

$("importBtn").onclick = async () => {
  if (!pickedFiles.length) return notice("请先选择实验文件或文件夹");
  const data = {};
  for (const file of pickedFiles) {
    if (Object.hasOwn(data, file.name)) return notice("请一次只导入单个批次");
    const reader = new FileReader();
    data[file.name] = await new Promise((ok, fail) => {
      reader.onload = () => ok(reader.result.split(",")[1]);
      reader.onerror = fail;
      reader.readAsDataURL(file);
    });
  }
  const res = await api("/api/batches/import", { files: data, base64: true, hide_dirname: $("anonymous").checked });
  setPicked([]);
  await choose(res.batch_id);
  switchTab("review");
  notice(res.warnings?.length ? res.warnings.join(" / ") : "已导入并完成首轮核算");
};

switchTab("review");
switchSub("timeline");
poll();
setInterval(poll, 1500);
