"use strict";
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const button = (label, click, cls) => {
  const b = el("button", label, cls);
  b.type = "button";
  b.onclick = click;
  return b;
};
const pct = n => n == null ? "—" : (n > 0 ? "+" : "") + n.toFixed(2) + "%";
const chip = (ref, open) => button(ref.replace("EVID:", ""), () => open(ref), "chip");
const statuses = {recorded:"逐圈实测", saturated:"饱和截断", range_only:"日志范围",
  segment_only:"定性观察", missing:"缺失", mixed:"混合记录"};

function evidenceDialog(item, url) {
  const dialog = document.querySelector("dialog");
  dialog.replaceChildren(button("关闭 ×", () => dialog.close(), "close"), el("h3",item.ref_id),
    el("pre",item.text));
  if (item.photo) {
    const img = el("img");
    img.alt = "原图未随附（保留 SHA-256）";
    img.onerror = () => img.replaceWith(el("p",img.alt));
    if (url) img.src = url;
    const box = el("div", null, "photo");
    box.append(img);
    img.onload = () => {
      const layer = svgNode(box,"svg",{viewBox:"0 0 "+img.naturalWidth+" "+img.naturalHeight});
      for (const row of item.photo.ocr_lines || []) {
        const points = row.box || row.points || row.quad;
        if (Array.isArray(points) && points.length===4 && points.every(Array.isArray))
          svgNode(layer,"polygon",{points:points.join(" "),fill:"none",stroke:"#ffb52e","stroke-width":3});
      }
    };
    dialog.append(box, el("pre", "SHA-256  "+item.photo.sha256));
  }
  if (!dialog.open) dialog.showModal();
}

function svgNode(parent, tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}

function chartDomain(segments) {
  let low = Infinity, high = -Infinity;
  for (const s of segments) {
    for (const v of [s.min,s.max,s.lower_bound,s.range_min,s.range_max]) {
      if (v != null) { low = Math.min(low,v); high = Math.max(high,v); }
    }
  }
  if (!isFinite(low)) return null;
  const pad = (high-low || Math.abs(high) || 1)*.14;
  return [low-pad, high+pad];
}

function chart(host, data, select, domain=chartDomain(data.segments)) {
  host.replaceChildren();
  const segments = data.segments;
  if (!segments.length) {
    host.append(el("p", data.order_status ? "时序判定 · "+data.order_status+"　"+(data.delta_pp ?? "—")+" pp" : "尚无曲线，先记录操作或导入 CSV。"));
    return;
  }
  const left=83, width=Math.max(800,segments.length*184+left), step=(width-left-12)/segments.length;
  const svg=svgNode(host,"svg",{viewBox:"0 0 "+width+" 339",class:"plot","aria-label":"按测量段与电极分隔的曲线"});
  const line=(x1,y1,x2,y2,stroke="#dce6eb",dash="")=>svgNode(svg,"line",{x1,y1,x2,y2,stroke,"stroke-dasharray":dash});
  const label=(x,y,t,fill="#526a7e",anchor="middle")=>svgNode(svg,"text",{x,y,fill,"text-anchor":anchor},t);
  const y=v=>270-(v-domain[0])*242/(domain[1]-domain[0]);
  label(left-12,15,data.meta.unit || "", "#526a7e","end");
  if (domain) for (let i=0;i<=4;i++) {
    const v=domain[0]+i*(domain[1]-domain[0])/4;
    line(left,y(v),width-12,y(v));
    label(left-11,y(v)+5,Number(v.toPrecision(5)), "#526a7e","end");
  }
  segments.forEach((s,i)=>{
    const start=left+step*i, mid=start+step/2, pts=s.points;
    const span=pts.at(-1).cycle-pts[0].cycle;
    const x=j=>span===0 ? mid : start+19+(pts[j].cycle-pts[0].cycle)*(step-38)/span;
    const hit=(node,p,ref,title)=>{
      node.setAttribute("tabindex",0);
      node.setAttribute("role","button");
      node.setAttribute("aria-label",title);
      svgNode(node,"title",{},title);
      node.onclick=()=>select(s,p,ref);
      node.onkeydown=e=>{if(e.key==="Enter" || e.key===" ") {e.preventDefault();node.onclick();}};
    };
    line(start,21,start,278,"#c6d4dc","4 5");
    hit(label(mid,316,s.run_id+"  ·  "+s.sample_id,"#123449"),null,s.curve_refs[0],"查看测量段");
    label(x(0),291,pts[0].cycle);
    if (pts.length>1) label(x(pts.length-1),291,pts.at(-1).cycle);
    for(let j=0;j<pts.length;) {
      const p=pts[j], status=p.status;
      let k=j;
      while (k+1<pts.length && pts[k+1].status===status && pts[k+1].lower_bound===p.lower_bound) k++;
      const l=x(j)-10, w=x(k)-x(j)+20, center=l+w/2;
      if (status==="recorded") {
        const coords=pts.slice(j,k+1).map((q,n)=>x(j+n)+","+y(q.value)).join(" ");
        svgNode(svg,"polyline",{points:coords,stroke:"#007b70","stroke-width":3,fill:"none","stroke-linejoin":"round"});
        for(let n=j;n<=k;n++) {
          const q=pts[n], cy=y(q.value);
          const dot=svgNode(svg,"circle",{cx:x(n),cy,r:5,stroke:"#007b70","stroke-width":2.6,fill:"white"});
          hit(dot,q,"EVID:curve:L"+q.line_no,s.run_id+" · "+q.cycle+"  |  "+q.value+" "+q.unit+" · L"+q.line_no);
        }
      } else if (status!=="missing") {
        const g=svgNode(svg,"g",{}), red="#d9483b";
        const box=(top,h,fill,stroke)=>svgNode(g,"rect",{x:l,y:top,width:w,height:h,rx:4,fill,stroke,"stroke-dasharray":"5 4"});
        const note=(cy,t,color)=>svgNode(g,"text",{x:center,y:cy,fill:color,"text-anchor":"middle"},t);
        let ref=s.curve_refs[0];
        if(status==="saturated") {
          const cy=y(p.lower_bound);
          box(cy-47,47,"#ffe9e5",red);
          note(cy-27,"↑   ↑   ↑",red);
          note(cy-8,">"+p.lower_bound+" 饱和截断",red);
          svgNode(g,"line",{x1:l,x2:l+w,y1:cy,y2:cy,stroke:red,"stroke-width":2,"stroke-dasharray":"6 3"});
        } else if(status==="range_only" && s.range_min!=null) {
          box(y(s.range_max),Math.max(2,y(s.range_min)-y(s.range_max)),"#c8e6e4","#498786");
          note(y(s.range_max)-9,"日志整段范围  "+s.range_min+"–"+s.range_max,"#00685e");
          ref=s.range_ref;
        } else {
          box(126,82,"#f2f6fa","#8197a9");
          const blank=s.operation.includes("空白片");
          note(157,(blank?"空白片 ":"")+s.sample_id,"#28465d");
          note(183,blank && s.observation.includes("零线")?"定性零线（非数值 0）":"无逐圈数值","#526a7e");
        }
        hit(g,p,ref,statuses[status]+" · "+ref);
      }
      j=k+1;
    }
  });
}
