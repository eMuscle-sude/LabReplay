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

const pct = n => (n == null ? "—" : (n > 0 ? "+" : "") + n.toFixed(2) + "%");
// Preserve measured precision, especially for strict bounds.
const fmtNum = n => n == null ? "—" : String(n);

const statuses = {
  recorded: "逐圈实测",
  saturated: "饱和截断",
  range_only: "日志范围",
  segment_only: "定性观察",
  missing: "数据缺失",
  mixed: "混合状态"
};

/* 把工程编号翻译成评委一眼能懂的科研中文 */
const BATCH_NAMES = {
  batch_01_intervention: "电化学发光 · 分段加样干预",
  batch_02_control: "电化学发光 · 连续扫描对照",
  batch_03_blind: "电化学发光 · 多电极分段复测"
};

function friendlyBatchName(id, metaTitle) {
  if (BATCH_NAMES[id]) return BATCH_NAMES[id];
  if (metaTitle && !metaTitle.includes(id)) return metaTitle;
  if (id && id.startsWith("blind_")) return "匿名盲测批次 · " + id.replace("blind_", "#");
  if (id && id.startsWith("batch_")) return "探索实验批次 · " + id.slice(-4);
  return id || "未命名批次";
}

function segmentNumber(runId, index) {
  const m = /^R(\d+)$/i.exec(runId || "");
  return m ? "第 " + m[1] + " 段" : "第 " + (index + 1) + " 段";
}

function shortOpLabel(op, sampleId) {
  const text = (op || "").replace(/[。；，]+$/g, "").trim();
  if (!text) return sampleId ? "样品 " + sampleId : "常规测量";
  if (text.includes("空白片")) return "空白片背景";
  if (text.includes("全新工作液") || text.includes("换新液")) return "换新液复测";
  if (text.includes("首轮活化")) return "首轮活化";
  if (text.includes("没换") && text.includes("没晃")) return "未换液未晃匀";
  if (text.includes("加溶剂 D") && text.includes("晃匀")) return "加溶剂 D 晃匀";
  const qMatch = /([0-9.]+)\s*mM/i.exec(text);
  if (text.includes("Q") && qMatch) return (text.includes("再加") ? "再加 Q " : "加试液 Q ") + qMatch[1] + " mM";
  if (text.includes("独立新片")) return "独立新片稳态";
  return text.length > 11 ? text.slice(0, 11) + "…" : text;
}

function sampleRole(s) {
  const op = (s.operation || "") + " " + (s.observation || "");
  if (op.includes("空白片")) return "空白电极 " + s.sample_id;
  if (s.sample_id) return (op.includes("工作片") ? "工作电极 " : "样品 ") + s.sample_id;
  return "";
}

function friendlySegmentTitle(s, index) {
  return segmentNumber(s.run_id, index) + " · " + shortOpLabel(s.operation, s.sample_id);
}

function friendlyRef(ref) {
  if (!ref) return "查看原文";
  const body = ref.replace(/^EVID:/, "");
  const fmtLines = s => s.replace(/^L(\d+)-L(\d+)$/, "第 $1–$2 行").replace(/^L(\d+)$/, "第 $1 行");
  if (body.startsWith("curve:")) return "曲线 " + fmtLines(body.slice(6)) + " ↗";
  if (body.startsWith("log:")) return "日志 " + fmtLines(body.slice(4)) + " ↗";
  if (body.startsWith("plan:")) return "方案 " + fmtLines(body.slice(5)) + " ↗";
  if (body.startsWith("event:")) return "现场记录 " + body.slice(6) + " ↗";
  if (body.startsWith("photo:")) return "松果实拍原图 ↗";
  return body + " ↗";
}

const chip = (ref, open) => button(friendlyRef(ref), () => open(ref), "chip");

function evidenceDialog(item, url) {
  const dialog = document.querySelector("dialog");
  if (!dialog) return;
  const head = el("div", null, "modal-head");
  const titleText = item.ref_id ? friendlyRef(item.ref_id).replace(" ↗", "") + "  (" + item.ref_id.replace("EVID:", "") + ")" : "原始证据详情";
  head.append(el("h3", titleText), button("×", () => dialog.close(), "modal-close"));
  const nodes = [head, el("pre", item.text || "暂无原文内容")];
  if (item.photo) {
    const img = el("img");
    img.alt = "原图未随附（保留 SHA-256 指纹）";
    img.onerror = () => img.replaceWith(el("p", img.alt, "muted-small"));
    if (url) img.src = url;
    const box = el("div", null, "photo-wrap");
    box.append(img);
    img.onload = () => {
      const layer = svgNode(box, "svg", { viewBox: "0 0 " + img.naturalWidth + " " + img.naturalHeight });
      for (const row of item.photo.ocr_lines || []) {
        const points = row.box || row.points || row.quad || row.polygon;
        if (Array.isArray(points) && points.length === 4 && points.every(Array.isArray)) {
          svgNode(layer, "polygon", { points: points.join(" "), fill: "rgba(245,158,11,0.12)", stroke: "#f59e0b", "stroke-width": 3 });
        }
      }
    };
    nodes.push(box, el("pre", "SHA-256  " + item.photo.sha256 + (item.photo.saved_at ? "\n落盘时间（非操作时刻）  " + item.photo.saved_at : "")));
  }
  dialog.replaceChildren(...nodes);
  if (!dialog.open) dialog.showModal();
}

function svgNode(parent, tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}

function chartDomain(segments) {
  let low = Infinity, high = -Infinity;
  for (const s of segments) {
    for (const v of [s.min, s.max, s.lower_bound, s.range_min, s.range_max]) {
      if (v != null) { low = Math.min(low, v); high = Math.max(high, v); }
    }
  }
  if (!isFinite(low)) return null;
  const span = high - low || Math.abs(high) || 1;
  return [low - span * 0.14, high + span * 0.19];
}

let chartUid = 0;

function chart(host, data, select, domain = chartDomain(data.segments), opts = {}) {
  host.replaceChildren();
  const segments = data.segments || [];
  const compact = !!opts.compact;
  const activeIdx = opts.activeIndex ?? -1;
  const tipBox = opts.tooltipEl || null;
  if (tipBox) tipBox.hidden = true;
  const generic = data.format_type === "generic_csv";
  const xLabel = v => generic ? (data.meta.x_column || "行序") + " " + v : "第" + v + "圈";

  if (!segments.length) {
    const empty = el("div", null, "empty-box");
    empty.append(el("strong", data.order_status ? "时序核验 · " + data.order_status : "尚无测量曲线"));
    empty.append(el("p", data.order_status
      ? "变化量 " + (data.delta_pp ?? "—") + " 个百分点 · 最后操作 " + (data.last_operation_id || "无法确定")
      : "当前为探索记录批次，导入 curve.csv 或在右侧开始记录后将实时呈现。"));
    host.append(empty);
    return;
  }

  const uid = "c" + (++chartUid);
  const left = compact ? 58 : 68;
  const right = 18;
  const top = compact ? 20 : 24;
  const bottom = compact ? 52 : 60;
  const height = compact ? 232 : 292;
  const plotH = height - top - bottom;
  const width = Math.max(compact ? 420 : 760, segments.length * (compact ? 120 : 185) + left + right);
  const step = (width - left - right) / segments.length;

  const svg = svgNode(host, "svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "plot",
    "aria-label": "按实验分段与电极隔离的四态曲线图"
  });

  const defs = svgNode(svg, "defs", {});
  const areaGrad = svgNode(defs, "linearGradient", { id: uid + "-area", x1: "0", y1: "0", x2: "0", y2: "1" });
  svgNode(areaGrad, "stop", { offset: "0%", "stop-color": "#0a7f64", "stop-opacity": "0.18" });
  svgNode(areaGrad, "stop", { offset: "100%", "stop-color": "#0a7f64", "stop-opacity": "0.01" });

  const satGrad = svgNode(defs, "linearGradient", { id: uid + "-sat", x1: "0", y1: "1", x2: "0", y2: "0" });
  svgNode(satGrad, "stop", { offset: "0%", "stop-color": "#e0523c", "stop-opacity": "0.16" });
  svgNode(satGrad, "stop", { offset: "100%", "stop-color": "#e0523c", "stop-opacity": "0.03" });

  const y = v => top + plotH - ((v - domain[0]) * plotH) / (domain[1] - domain[0]);
  const baseY = top + plotH;

  const addText = (x, yy, txt, fill = "#647a80", anchor = "middle", size = compact ? 11 : 12, weight = 500) =>
    svgNode(svg, "text", { x, y: yy, fill, "text-anchor": anchor, "font-size": size, "font-weight": weight }, txt);

  // Y 轴单位与水平网格
  addText(left - 10, top - 8, data.meta?.unit || "a.u.", "#70868b", "end", 11.5, 600);
  if (domain) {
    const ticks = compact ? 3 : 4;
    for (let i = 0; i <= ticks; i++) {
      const v = domain[0] + (i * (domain[1] - domain[0])) / ticks;
      const py = y(v);
      svgNode(svg, "line", { x1: left, y1: py, x2: width - right, y2: py, stroke: "#eaf0f0", "stroke-width": 1 });
      addText(left - 10, py + 4, Number(v.toPrecision(5)), "#7d9398", "end", 11, 500);
    }
  }

  const showTip = (evt, htmlTitle, htmlBody) => {
    if (!tipBox) return;
    const rect = host.parentElement.getBoundingClientRect();
    tipBox.replaceChildren(el("b", htmlTitle), el("div", htmlBody));
    tipBox.hidden = false;
    const xPos = Math.min(rect.width - 110, Math.max(110, evt.clientX - rect.left));
    const yPos = Math.max(46, evt.clientY - rect.top);
    tipBox.style.left = xPos + "px";
    tipBox.style.top = yPos + "px";
  };
  const hideTip = () => { if (tipBox) tipBox.hidden = true; };

  segments.forEach((s, i) => {
    const start = left + step * i;
    const mid = start + step / 2;
    const pts = s.points || [];
    const padX = Math.min(26, step * 0.16);
    const span = pts.at(-1).cycle - pts[0].cycle;
    const x = j => span ? start + padX + (pts[j].cycle - pts[0].cycle) * (step - padX * 2) / span : mid;

    // 当前选中段轻柔背光
    if (i === activeIdx) {
      svgNode(svg, "rect", {
        x: start + 4,
        y: top,
        width: step - 8,
        height: plotH,
        rx: 10,
        fill: s.exact_stats_blocked ? "rgba(214,76,61,0.04)" : "rgba(10,127,100,0.045)"
      });
    }

    // 段分隔线（电极切换时使用更醒目的双色虚线）
    if (i > 0) {
      const prevSample = segments[i - 1].sample_id;
      const switched = prevSample && s.sample_id && prevSample !== s.sample_id;
      svgNode(svg, "line", {
        x1: start, y1: top, x2: start, y2: baseY + 6,
        stroke: switched ? "#c89b6e" : "#dbe5e6",
        "stroke-width": switched ? 1.5 : 1,
        "stroke-dasharray": switched ? "5 4" : "3 5"
      });
    }

    const bindHit = (node, p, ref, tipTitle, tipSub) => {
      node.setAttribute("tabindex", 0);
      node.setAttribute("role", "button");
      node.setAttribute("aria-label", tipTitle + " " + tipSub);
      svgNode(node, "title", {}, tipTitle + " · " + tipSub);
      node.onclick = () => select(s, p, ref);
      node.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(s, p, ref); } };
      node.onmousemove = e => showTip(e, tipTitle, tipSub);
      node.onmouseleave = hideTip;
    };

    // 底部人话分段标签（告别 212S1 / R2·S1！）
    const segTitle = shortOpLabel(s.operation, s.sample_id);
    const segNum = segmentNumber(s.run_id, i);
    const lblG = svgNode(svg, "g", { class: "seg-zone" });
    svgNode(lblG, "text", {
      x: mid, y: baseY + (compact ? 24 : 28),
      fill: i === activeIdx ? "#076650" : "#1e3439",
      "text-anchor": "middle", "font-size": compact ? 11 : 12.5, "font-weight": 700
    }, segTitle);
    svgNode(lblG, "text", {
      x: mid, y: baseY + (compact ? 39 : 45),
      fill: "#7c9196", "text-anchor": "middle", "font-size": compact ? 10 : 11
    }, segNum + (s.sample_id ? " · " + (sampleRole(s).replace("工作电极 ", "电极 ")) : ""));
    bindHit(lblG, null, s.curve_refs?.[0], segNum + " · " + segTitle, "点击查看本段完整证据");

    // 圈号首尾微标
    if (pts.length && !compact) {
      addText(x(0), baseY + 14, xLabel(pts[0].cycle), "#96aab0", "middle", 10, 500);
      if (span) addText(x(pts.length - 1), baseY + 14, xLabel(pts.at(-1).cycle), "#96aab0", "middle", 10, 500);
    }

    // 绘制四态数据段
    for (let j = 0; j < pts.length;) {
      const p = pts[j];
      const st = p.status;
      let k = j;
      while (k + 1 < pts.length && pts[k + 1].status === st && pts[k + 1].lower_bound === p.lower_bound) k++;
      const xStart = x(j);
      const xEnd = x(k);
      const boxL = Math.max(start + 10, xStart - 12);
      const boxR = Math.min(start + step - 10, xEnd + 12);
      const boxW = Math.max(46, boxR - boxL);
      const boxMid = boxL + boxW / 2;

      if (st === "recorded" && domain) {
        const coords = pts.slice(j, k + 1).map((q, n) => [x(j + n), y(q.value)]);
        const lineStr = coords.map(c => c[0].toFixed(1) + "," + c[1].toFixed(1)).join(" ");
        if (coords.length > 1) {
          const areaStr = `M ${coords[0][0].toFixed(1)} ${baseY} `
            + coords.map(c => `L ${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(" ")
            + ` L ${coords.at(-1)[0].toFixed(1)} ${baseY} Z`;
          svgNode(svg, "path", { d: areaStr, fill: `url(#${uid}-area)` });
          svgNode(svg, "polyline", {
            points: lineStr, stroke: "#0a7f64", "stroke-width": 2.8, fill: "none",
            "stroke-linecap": "round", "stroke-linejoin": "round", class: "curve-line"
          });
        }
        for (let n = j; n <= k; n++) {
          const q = pts[n];
          const cx = x(n);
          const cy = y(q.value);
          // 轻柔外光晕
          svgNode(svg, "circle", { cx, cy, r: 8.5, fill: "rgba(10,127,100,0.08)" });
          const dot = svgNode(svg, "circle", {
            cx, cy, r: compact ? 3.8 : 4.8,
            fill: "#ffffff", stroke: "#0a7f64", "stroke-width": 2.5, class: "pt-hit"
          });
          bindHit(dot, q, "EVID:curve:L" + q.line_no,
            `${segNum} · ${xLabel(q.cycle)}`,
            `${fmtNum(q.value)} ${q.unit || ""} · L${q.line_no}（点击查原行）`);
        }
      } else if (st === "saturated" && domain) {
        const cy = y(p.lower_bound);
        const capH = Math.min(54, Math.max(38, cy - top));
        const g = svgNode(svg, "g", { class: "seg-zone" });
        svgNode(g, "rect", {
          x: boxL, y: cy - capH, width: boxW, height: capH, rx: 10,
          fill: `url(#${uid}-sat)`, stroke: "#ef9d92", "stroke-width": 1.2, "stroke-dasharray": "4 4"
        });
        svgNode(g, "line", {
          x1: boxL, x2: boxL + boxW, y1: cy, y2: cy,
          stroke: "#d64c3d", "stroke-width": 2.2, "stroke-dasharray": "6 4"
        });
        svgNode(g, "text", {
          x: boxMid, y: cy - capH + 17, fill: "#d64c3d", "text-anchor": "middle",
          "font-size": 12, "font-weight": 700, class: "sat-pulse"
        }, "▲  饱和截断  ▲");
        svgNode(g, "text", {
          x: boxMid, y: cy - 8, fill: "#b83a2d", "text-anchor": "middle",
          "font-size": compact ? 10.5 : 11.5, "font-weight": 700
        }, "实际峰强 > " + fmtNum(p.lower_bound));
        bindHit(g, p, s.curve_refs?.[0], segNum + " · 峰顶饱和截断", "实际值严格大于 " + p.lower_bound + "，不计算精确均值");
      } else if (st === "range_only" && domain && s.range_min != null && s.range_max != null) {
        const yTop = y(s.range_max);
        const yBot = y(s.range_min);
        const g = svgNode(svg, "g", { class: "seg-zone" });
        svgNode(g, "rect", {
          x: boxL, y: yTop, width: boxW, height: Math.max(1, yBot - yTop), rx: 7,
          fill: "rgba(10,127,100,0.13)", stroke: "#3b9d86", "stroke-width": 1.3, "stroke-dasharray": "5 3"
        });
        svgNode(g, "text", {
          x: boxMid, y: Math.max(top + 14, yTop - 8), fill: "#076650",
          "text-anchor": "middle", "font-size": 11.5, "font-weight": 600
        }, `日志整段范围 ${fmtNum(s.range_min)}–${fmtNum(s.range_max)}（不插值）`);
        bindHit(g, p, s.range_ref || s.curve_refs?.[0], segNum + " · 仅日志范围", `第 ${pts[j].cycle}–${pts[k].cycle} 圈无逐圈值，禁止插值`);
      } else if (st === "segment_only") {
        const boxTop = top + plotH * 0.42;
        const boxH = Math.min(72, plotH * 0.42);
        const g = svgNode(svg, "g", { class: "seg-zone" });
        svgNode(g, "rect", {
          x: boxL, y: boxTop, width: boxW, height: boxH, rx: 10,
          fill: "#f3f6f7", stroke: "#b7c6cb", "stroke-width": 1.2, "stroke-dasharray": "4 4"
        });
        const isBlank = (s.operation || "").includes("空白片");
        svgNode(g, "text", {
          x: boxMid, y: boxTop + boxH * 0.43, fill: "#2e464c",
          "text-anchor": "middle", "font-size": 12, "font-weight": 700
        }, isBlank ? "空白电极 " + s.sample_id : "定性观察段");
        svgNode(g, "text", {
          x: boxMid, y: boxTop + boxH * 0.75, fill: "#697f85",
          "text-anchor": "middle", "font-size": 11
        }, s.observation.includes("零线") ? "定性零线 · 非数值 0" : "无逐圈定量值");
        bindHit(g, p, s.log_refs?.[0] || s.curve_refs?.[0], segNum + " · 定性观察", "无逐圈数值，不补零或跨样品连线");
      }
      j = k + 1;
    }
  });
}
