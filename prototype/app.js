"use strict";

const $ = id => document.getElementById(id);
const icons = {
  brand: "M8 3h8M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M7 15h3l1.5-2 2 4 1-2h3",
  chart: "M3 3v18h18M6 15l5-6 4 3 6-8",
  note: "M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2M8 8h8M8 12h8M8 16h4",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  route: "M3 10 21 3l-7 18-3-8z",
  hand: "M7 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v9a7 7 0 0 1-12 5l-5-7q0-3 3-2l2 2Z",
  timer: "M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M9 2h6M12 2v4m6 2 2-2m-8 8 3-4",
  plan: "M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3M9 2h6v5H9zM8 12h8M8 16h6",
  settings: "M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0",
  ask: "M5 4h14q2 0 2 2v10q0 2-2 2H9l-5 4v-4q-1 0-1-2V6q0-2 2-2ZM10 9a2 2 0 1 1 3 2l-1 1m0 3v-.2",
  write: "M15 5l4 4M4 20l4-1L21 6l-4-4L4 15zM12 20h9",
  photo: "M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  form: "M8 3v5l-5 9a2 2 0 0 0 2 3h14a2 2 0 0 0 2-3l-5-9V3M6 3h12M7 13h10",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l3 2",
  down: "M6 9l6 6 6-6", next: "M9 6l6 6-6 6", close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14", check: "M5 12l5 5L20 7"
};

function icon(name) {
  const svg = svgNode(document.createDocumentFragment(), "svg", { viewBox: "0 0 24 24", class: "icon", "aria-hidden": true });
  svgNode(svg, "path", { d: icons[name] });
  return svg;
}

function btn(text, onClick, cls = "outline", symbol) {
  const node = button(text, onClick, cls);
  if (symbol) node.prepend(icon(symbol));
  return node;
}

function row(...children) {
  const node = el("div", null, "row");
  node.append(...children);
  return node;
}

function labeled(name, control, cls = "") {
  const label = el("label", name, cls);
  label.append(control);
  return label;
}

function select(labels, value) {
  const box = el("select");
  for (const [id, name] of Object.entries(labels)) box.add(new Option(name, id));
  box.value = value;
  return box;
}

function textBox(value, placeholder, multiline = false) {
  const box = el(multiline ? "textarea" : "input");
  box.value = value;
  box.placeholder = placeholder;
  return box;
}

document.querySelectorAll("[data-icon]").forEach(node => node.prepend(icon(node.dataset.icon)));
for (let i = 0; i < 21; i++) {
  svgNode($("contours"), "path", { d: "M-5 226C60 100 166 229 153 153S184 56 327 6", transform: "translate(" + i * 6 + "," + (i - 8) * 5 + ")" });
}

const batches = JSON.parse($("batches").textContent);
const storageKey = "labreplay.offline-sample.v1";
const fieldTypes = { text: "文字", number: "数字", choice: "单选", check: "勾选确认" };
const actions = {
  write: ["记一笔", "记录操作或观察", () => openWriter()],
  ask: ["问记录", "查步骤和已有记录", openQuestion],
  photo: ["添加照片", "从本机选择图片", () => openWriter(true)],
  timer: ["计时器", "设置等待时间", openTimer],
  history: ["全部记录", "回看本批实验过程", openHistory],
  chart: ["查看结果", "查看测量和原始行", openResults],
  plan: ["方案与流程", "编辑方案和导航提示", openPlan]
};
const sampleSteps = [
  ["核对样品与检测档位", "记录加样信息", "补充观察结果", "核对本批记录"],
  ["核对样品编号", "记录扫描条件", "核对缺少的读数", "整理本批记录"],
  ["核对电极编号", "记录首次测量", "补记空白片观察", "记录复测情况"]
];
const initialTiles = [
  { tool: "write" }, { tool: "ask" }, { tool: "photo" },
  { tool: "timer" },
  { tool: "form", name: "加样记录", kind: "操作", fields: [
    { name: "试液名称", type: "text" }, { name: "标称浓度", type: "number", detail: "mM" },
    { name: "观察结果", type: "text" }
  ] },
  { tool: "history" }, { tool: "chart", hidden: true }, { tool: "plan", hidden: true }
];
const prefs = {
  view: "pro", mode: "guide", active: 0, tiles: initialTiles,
  books: sampleSteps.map(steps => ({ steps, position: 0, plan: "", notes: [], interval: 0 }))
};
const drafts = batches.map(() => ({ kind: "操作", text: "", photo: "", forms: new Map() }));
let toastTimeout;
let guideReminder;
let focused = 0;

function storageWarning() {
  $("storageInfo").textContent = "浏览器未能保存本次改动，请在关闭前导出记录";
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && saved.books?.length === batches.length && Array.isArray(saved.tiles)) Object.assign(prefs, saved);
} catch { storageWarning(); }

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs));
    $("storageInfo").textContent = "试填内容仅保存在本机浏览器";
  } catch { storageWarning(); }
}

const book = () => prefs.books[prefs.active];
const batch = () => batches[prefs.active];
const draft = () => drafts[prefs.active];
const panel = $("panel");
const content = $("content");

function message(text) {
  const toast = $("toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 2800);
}

function show(title, ...nodes) {
  $("panelTitle").textContent = title;
  content.replaceChildren(...nodes);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

$("closePanel").onclick = () => panel.close();
panel.onclose = () => {
  content.replaceChildren();
  renderWriter();
  renderTiles();
};
$("planBtn").onclick = openPlan;
$("timerBtn").onclick = openTimer;
$("settingsBtn").onclick = openSettings;
$("askBtn").onclick = openQuestion;
$("historyBtn").onclick = openHistory;
$("summaryBtn").onclick = openResults;

function renderMode() {
  const { view, mode } = prefs;
  document.body.dataset.view = view;
  document.body.dataset.mode = mode;
  document.querySelectorAll("#views button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
  document.querySelectorAll("#modes button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
  if (mode === "quiet") $("toast").hidden = true;
  scheduleReminder();
}

document.querySelectorAll("nav button").forEach(b => {
  b.onclick = () => {
    if (b.dataset.view) prefs.view = b.dataset.view;
    else prefs.mode = b.dataset.mode;
    renderMode();
    save();
  };
});

function scheduleReminder() {
  clearInterval(guideReminder);
  const { steps, position, interval } = book();
  if (prefs.mode !== "guide" || !interval || position >= steps.length) return;
  guideReminder = setInterval(() => {
    if (!document.hidden && !document.querySelector("dialog[open]")) {
      message("当前提示 · " + steps[position]);
    }
  }, interval * 1000);
}

function renderGuide() {
  const { steps, position } = book();
  const end = position === steps.length;
  $("counter").textContent = end ? "已到末尾" : "第 " + (position + 1) + " / " + steps.length + " 步";
  $("stepTitle").textContent = end ? "本轮引导已结束" : steps[position];
  $("back").disabled = position === 0;
  $("forward").textContent = end ? "从头查看" : position === steps.length - 1 ? "结束引导" : "下一步";
  $("forward").append(icon("next"));
  $("progress").replaceChildren(...steps.map((_, i) => el("i", null, i <= position ? "past" : "")));
  scheduleReminder();
}

// The navigation cursor never creates a record or confirms that a step was performed.
function moveGuide(delta) {
  const b = book();
  b.position = (b.position + delta) % (b.steps.length + 1);
  renderGuide();
  save();
}
$("back").onclick = () => moveGuide(-1);
$("forward").onclick = () => moveGuide(1);

function openPlan() {
  const b = book();
  const original = el("details");
  original.append(el("summary", "查看导入的原方案"), el("pre", batch().plan));
  const plan = textBox(b.plan, "写下本次实验目标、计划或注意事项", true);
  const steps = textBox(b.steps.join("\n"), "按顺序填写，每行一步", true);
  steps.rows = Math.max(4, b.steps.length);
  const interval = select({ 0: "仅在切换步骤时提示", 30: "每 30 秒", 60: "每分钟", 300: "每 5 分钟" }, b.interval || 0);
  const error = el("p", "", "fallback");
  const submit = btn("保存方案与流程", () => {
    const updated = steps.value.split("\n").map(s => s.trim()).filter(Boolean);
    if (!updated.length) return error.textContent = "请至少填写一个导航提示。";
    if (b.steps.join("\n") !== updated.join("\n")) {
      b.position = Math.max(0, updated.indexOf(b.steps[b.position]));
    }
    b.steps = updated;
    b.plan = plan.value.trim();
    b.interval = Number(interval.value);
    save();
    renderGuide();
    panel.close();
    message("已更新本批次的方案与导航提示");
  }, "primary");
  show("方案与流程", original, labeled("我的实验方案", plan), labeled("导航提示 · 每行一步", steps),
    labeled("导航模式下的屏幕提醒", interval),
    el("p", "初始提示供演示。切换步骤仅移动导航位置，实际操作请在现场记录中填写。"), error, submit);
}

function segmentSummary(s) {
  if (s.exact_stats_blocked) return "峰值超出量程，只能确定大于 " + fmtNum(s.lower_bound) + " a.u.";
  if (s.quant_values_absent) return "仅有文字观察，没有逐圈读数。";
  if (s.per_cycle_missing) return "部分读数只记录了范围 " + fmtNum(s.range_min) + "–" + fmtNum(s.range_max) + " a.u.";
  return fmtNum(s.first) + " → " + fmtNum(s.last) + " a.u.（" + pct(s.pct_change) + "）";
}

function openEvidence(ref) {
  evidenceDialog(batch().analysis.evidence_index[ref]);
}

function renderReview() {
  const { analysis, gear } = batch();
  const segments = analysis.segments;
  $("gear").textContent = "档位 " + gear + " · " + segments.length + " 个测量段";
  const legend = { recorded: "实测峰强", saturated: "饱和下限", range_only: "日志范围", segment_only: "定性观察" };
  $("legend").replaceChildren();
  for (const [status, label] of Object.entries(legend)) {
    if (!segments.some(s => s.counts_by_status[status])) continue;
    const item = el("span");
    item.append(el("i", null, status), label);
    $("legend").append(item);
  }
  chart($("plot"), analysis, (s, point, ref) => {
    focused = segments.indexOf(s);
    renderReview();
    if (point && ref) openEvidence(ref);
  }, chartDomain(segments), { activeIndex: focused, tooltipEl: $("tip") });
  const viewport = $("plot").parentElement;
  viewport.scrollLeft = viewport.scrollWidth * (focused + 0.5) / segments.length - viewport.clientWidth / 2;
  $("segments").replaceChildren(...segments.map((s, i) => {
    const node = btn(null, () => { focused = i; renderReview(); }, s.exact_stats_blocked ? "warning" : "");
    const metric = s.exact_stats_blocked ? "> " + fmtNum(s.lower_bound) :
      s.quant_values_absent ? "定性观察" : s.per_cycle_missing ? "部分缺值" : pct(s.pct_change);
    node.append(segmentNumber(s.run_id, i), el("b", metric), el("small", shortOpLabel(s.operation, s.sample_id)));
    node.setAttribute("aria-pressed", String(i === focused));
    return node;
  }));
  const s = segments[focused];
  const box = $("focus");
  box.replaceChildren(row(el("h3", segmentNumber(s.run_id, focused) + " · " + sampleRole(s)),
    btn("查原始行 ›", () => openEvidence(s.curve_refs[0]), "link")));
  for (const [name, text] of [["操作", s.operation], ["观察", s.observation]]) {
    const line = el("p");
    line.append(el("b", name), text.startsWith(name) ? text.slice(name.length).trim() : text || "未记录");
    box.append(line);
  }
  box.append(el("p", segmentSummary(s), s.n_recorded < s.n ? "bound" : "tag"));
}

function openResults() {
  const sections = batch().analysis.segments.map((s, i) => {
    const block = el("div", null, "stack");
    block.append(row(el("h3", friendlySegmentTitle(s, i)), chip(s.curve_refs[0], openEvidence)),
      el("div", segmentSummary(s), "plain-text"));
    return block;
  });
  show("本批测量结果", ...sections);
}

function addNote(kind, text, photo = "", previous = "") {
  const time = new Date().toLocaleTimeString("zh-CN", { hour12: false });
  book().notes.unshift({ kind, text, photo, time, previous });
  save();
  if (panel.open) panel.close();
  renderRecent();
  renderWriter();
  renderTiles();
  message("已保存到本批次的样板记录");
}

function writer() {
  const d = draft();
  const wrap = el("div", null, "writer");
  const input = textBox(d.text, "刚才做了什么，或观察到了什么？", true);
  input.setAttribute("aria-label", "记录内容");
  const kind = select({ 操作: "记操作", 观察: "记观察", 备注: "记备注" }, d.kind);
  kind.setAttribute("aria-label", "记录类型");
  const file = el("input");
  file.type = "file";
  file.hidden = true;
  file.accept = "image/png,image/jpeg,image/webp";
  const photo = el("div", null, "photo");
  const error = el("p", null, "fallback");
  const submit = btn("保存记录", () => {
    if (!d.text.trim() && !d.photo) return input.focus();
    const text = d.text.trim() || "现场照片";
    const attachment = d.photo;
    d.text = d.photo = "";
    addNote(d.kind, text, attachment);
  }, "primary", "check");
  const pick = btn(null, () => file.click(), "icon-btn", "photo");
  pick.title = "添加本机照片";
  pick.setAttribute("aria-label", pick.title);
  function preview() {
    submit.disabled = !d.text.trim() && !d.photo;
    photo.hidden = !d.photo;
    photo.replaceChildren();
    if (d.photo) {
      const img = el("img");
      img.src = d.photo;
      img.alt = "所选照片";
      photo.append(img, btn("移除照片", () => { d.photo = file.value = ""; preview(); }, "link"));
    }
  }
  kind.onchange = () => { d.kind = kind.value; };
  input.oninput = () => { d.text = input.value; submit.disabled = !d.text.trim() && !d.photo; };
  file.onchange = () => {
    const image = file.files[0];
    if (!image) return;
    error.hidden = true;
    if (!["image/png", "image/jpeg", "image/webp"].includes(image.type)) {
      error.textContent = "请选择 JPG、PNG 或 WebP 图片。";
      error.hidden = false;
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      d.photo = reader.result;
      preview();
      if (!wrap.isConnected) renderWriter();
    };
    reader.onerror = () => { error.hidden = false; error.textContent = "图片读取失败，请重新选择。"; };
    reader.readAsDataURL(image);
  };
  preview();
  error.hidden = true;
  wrap.append(input, file, photo, error, row(kind, pick, submit));
  return wrap;
}

function renderWriter() {
  $("composer").replaceChildren(writer());
}

function openWriter(withPhoto = false) {
  const editor = writer();
  show("现场记录", editor, el("p", "关闭后会保留当前草稿。照片与文字仅在此浏览器中使用。"));
  if (withPhoto) editor.querySelector("input[type=file]").click();
}

function records() {
  const logs = batch().analysis.segments.slice().reverse().map(s => ({
    kind: "日志 " + s.run_id, text: [s.operation, s.observation].filter(Boolean).join(" "), refs: s.log_refs
  }));
  return [...book().notes, ...logs];
}

function recordButton(note) {
  const item = btn(null, () => {
    const parts = [el("div", note.text, "plain-text")];
    if (note.previous) parts.push(el("p", "更正前 · " + note.previous));
    if (note.photo) {
      const img = el("img", null, "full-image");
      img.src = note.photo;
      img.alt = "记录附图";
      parts.push(img);
    }
    if (note.refs) parts.push(...note.refs.map(ref => chip(ref, openEvidence)));
    else parts.push(btn("更正这条记录", () => {
      const revised = textBox(note.text, "输入更正后的内容", true);
      const submit = btn("追加更正", () => addNote("更正", revised.value.trim(), "", note.text), "primary");
      submit.disabled = true;
      revised.oninput = () => { submit.disabled = !revised.value.trim() || revised.value.trim() === note.text; };
      show("更正记录", labeled("更正后的内容", revised), el("p", "原记录及附件将保留。"), submit);
    }));
    show(note.kind + (note.time ? " · 写入 " + note.time : " · 导入记录"), ...parts, btn("查看全部记录", openHistory));
  }, "record" + (note.refs ? "" : " mine"));
  item.append(el("span", note.kind, "tag"), el("span", note.text), icon("next"));
  return item;
}

function renderRecent() {
  $("recentList").replaceChildren(...records().slice(0, 2).map(recordButton));
}

function openHistory() {
  const list = el("div");
  list.append(...records().map(recordButton));
  const download = btn("导出文字记录", () => {
    const lines = [friendlyBatchName(batch().analysis.batch_id) + " · 交互样板", "导入方案", batch().plan,
      "我的方案", book().plan || "未填写", "导航提示", ...book().steps, "实验记录"];
    for (const n of records()) {
      lines.push([n.kind, n.time ? "写入 " + n.time : "", n.text, n.photo ? "（图片仅在本机）" : ""].filter(Boolean).join(" · "));
      if (n.previous) lines.push("更正前 · " + n.previous);
    }
    const link = el("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF", lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    link.download = "样板记录-" + batch().analysis.batch_id + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  show("本批全部记录", el("p", "试填记录按写入顺序排列，导入日志按段号展示。"), list, download);
}

function openQuestion() {
  const input = textBox("", "输入关键词，如 电极、试液");
  input.setAttribute("aria-label", "搜索本批记录");
  const answer = el("div");
  answer.setAttribute("aria-live", "polite");
  const search = () => {
    const q = input.value.trim().toLowerCase();
    const matches = records().filter(n => (n.kind + n.text).toLowerCase().includes(q));
    answer.replaceChildren(...(matches.length ? matches.map(recordButton) : [el("p", "本批记录里没有找到相关内容。")]));
  };
  const choices = el("div", null, "tools");
  const reply = text => answer.replaceChildren(el("div", text, "plain-text"));
  choices.append(btn("刚才记了什么？", () => {
    const latest = book().notes[0];
    if (latest) answer.replaceChildren(recordButton(latest));
    else reply("本批还没有你填写的记录，已有内容来自导入日志。");
  }), btn("导航到哪一步？", () => {
    const { steps, position } = book();
    reply(position === steps.length ? "本轮引导已结束。" : "第 " + (position + 1) + " 步 · " + steps[position] + "。实际完成情况请核对现场记录。");
  }), btn("方案怎么写的？", () => reply(book().plan || batch().plan)));
  const form = el("form", null, "row");
  const submit = el("button", "查找", "primary");
  form.append(input, submit);
  form.onsubmit = e => { e.preventDefault(); search(); };
  show("问记录", el("p", "根据本批次的方案和记录在本机查询，提问不会新增记录。"), choices, form, answer);
}

// Use a deadline so a background tab cannot slow down the timer.
function remaining() {
  const timer = book().timer;
  return timer?.end ? Math.max(0, Math.ceil((timer.end - Date.now()) / 1000)) : timer?.seconds || 0;
}

function clockText(seconds) {
  const pad = n => String(n).padStart(2, "0");
  return pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
}

function tick() {
  const timer = book().timer;
  const value = remaining();
  if (timer?.end && !value) {
    book().timer = { seconds: 0 };
    save();
    message("本批计时已结束");
    if ($("timerReadout")) openTimer();
  }
  const text = !timer ? "计时器" : !value ? "计时结束" : clockText(value) + (timer.end ? "" : " 暂停");
  const node = $("timerBtn");
  if (node.textContent !== text) node.replaceChildren(icon("timer"), text);
  node.classList.toggle("running", !!timer);
  if ($("timerReadout")) $("timerReadout").textContent = clockText(value);
}

function openTimer() {
  const timer = book().timer;
  const update = value => {
    book().timer = value;
    save();
    if (value) openTimer();
    else panel.close();
    tick();
  };
  const start = s => update({ end: Date.now() + s * 1000 });
  if (timer) {
    const clock = el("div", clockText(remaining()), "timer-value");
    clock.id = "timerReadout";
    const buttons = row(btn("清除计时", () => update(null)));
    if (remaining()) buttons.append(timer.end ?
      btn("暂停", () => update({ seconds: remaining() }), "primary") :
      btn("继续", () => start(remaining()), "primary"));
    show(remaining() ? "本批计时" : "计时结束", clock, buttons);
    return;
  }
  const presets = el("div", null, "tools");
  for (const s of [30, 60, 300, 600]) presets.append(btn(s < 60 ? "30 秒" : s / 60 + " 分钟", () => start(s)));
  const seconds = textBox("60", "填写秒数");
  seconds.type = "number";
  seconds.min = "1";
  seconds.max = "86400";
  seconds.required = true;
  show("计时器", el("p", "计时只在本页显示，到点后不自动推进实验步骤。"), presets,
    labeled("自定义时长（秒）", seconds), btn("开始计时", () => {
      if (seconds.reportValidity()) start(Number(seconds.value));
    }, "primary"));
}

function renderTiles() {
  const tiles = prefs.tiles.filter(t => !t.hidden).map(t => {
    const custom = t.tool === "form";
    const [name, description, run] = custom
      ? [t.name, draft().forms.has(t) ? "继续填写草稿" : "自定义 · " + t.fields.length + " 个字段", () => openForm(t)]
      : actions[t.tool];
    const node = btn(null, run, "tile card");
    node.dataset.tool = t.tool;
    const symbol = el("span", null, "symbol");
    symbol.append(icon(t.tool));
    node.append(symbol, el("strong", name), el("small", description), icon("next"));
    return node;
  });
  $("tiles").replaceChildren(...tiles);
}

function orderButtons(label, index, length, move) {
  const group = el("div", null, "order");
  for (const by of [-1, 1]) {
    const b = btn(by < 0 ? "↑" : "↓", () => move(by));
    b.setAttribute("aria-label", (by < 0 ? "上移" : "下移") + label);
    b.disabled = index + by < 0 || index + by >= length;
    group.append(b);
  }
  return group;
}

function openSettings() {
  const list = el("div");
  const items = prefs.tiles;
  function redraw() {
    const onlyOne = items.filter(t => !t.hidden).length === 1;
    list.replaceChildren(...items.map((t, i) => {
      const name = t.name || actions[t.tool][0];
      const line = el("div", null, "setting");
      const check = el("input");
      check.type = "checkbox";
      check.checked = !t.hidden;
      check.disabled = onlyOne && check.checked;
      check.onchange = () => {
        t.hidden = !check.checked;
        save();
        redraw();
      };
      const label = el("label", null, "choice");
      label.append(check, name);
      line.append(label);
      if (t.tool === "form") line.append(btn("编辑", () => editTemplate(t), "link"));
      line.append(orderButtons(name, i, items.length, by => {
        [items[i], items[i + by]] = [items[i + by], items[i]];
        save();
        redraw();
      }));
      return line;
    }));
  }
  redraw();
  show("自定义面板", row(el("p", "勾选要显示的功能，用箭头调整顺序。"), btn("新建表单", () => editTemplate(), "primary", "plus")),
    list, btn("完成", () => panel.close(), "primary sticky"));
}

function editTemplate(item) {
  const name = textBox(item?.name || "", "如 样品检查");
  const kind = select({ 操作: "操作", 观察: "观察", 备注: "备注" }, item?.kind || "操作");
  const fields = el("div", null, "stack");
  const error = el("p", "", "fallback");
  const settings = el("div", null, "fields");
  settings.append(labeled("按钮名称", name), labeled("记录类型", kind));
  const inputs = [];
  function drawFields() {
    fields.replaceChildren(...inputs.map((input, i) => {
      const { label, type, extra } = input;
      const controls = orderButtons("字段 " + (i + 1), i, inputs.length, by => {
        [inputs[i], inputs[i + by]] = [inputs[i + by], inputs[i]];
        drawFields();
      });
      const remove = btn("移除", () => { inputs.splice(i, 1); drawFields(); }, "link danger");
      remove.disabled = inputs.length === 1;
      const block = el("div", null, "field-edit");
      const caption = el("label", null, "field-extra");
      const hint = () => {
        caption.hidden = !["choice", "number"].includes(type.value);
        caption.replaceChildren(type.value === "number" ? "单位（可选）" : "单选选项（用逗号分隔）", extra);
        extra.placeholder = type.value === "number" ? "如 °C" : "如 正常，偏高，偏低";
      };
      type.onchange = () => { extra.value = ""; hint(); };
      hint();
      const tools = el("div", null, "tools");
      tools.append(controls, remove);
      block.append(row(el("h3", "字段 " + (i + 1)), tools), labeled("字段名", label), labeled("填写方式", type), caption);
      return block;
    }));
  }
  function add(field = {}) {
    inputs.push({ label: textBox(field.name || "", "如 样品编号"), type: select(fieldTypes, field.type || "text"),
      extra: textBox(field.detail || "", "") });
  }
  for (const field of item?.fields || [{}]) add(field);
  drawFields();
  const addButton = btn("添加字段", () => { add(); drawFields(); inputs.at(-1).label.focus(); }, "outline", "plus");
  const submit = btn("保存表单", () => {
    const title = name.value.trim();
    if (!title || prefs.tiles.some(t => t !== item && (t.name || actions[t.tool][0]) === title)) {
      return error.textContent = "请填写不重复的按钮名称。";
    }
    const specs = inputs.map(f => ({ name: f.label.value.trim(), type: f.type.value, detail: f.extra.value.trim() }));
    if (specs.some(f => !f.name) || new Set(specs.map(f => f.name)).size < specs.length) {
      return error.textContent = "请填写不重复的字段名。";
    }
    if (specs.some(f => f.type === "choice" && choices(f).length < 2)) {
      return error.textContent = "单选字段至少需要两个不同选项，用逗号分隔。";
    }
    const tile = { tool: "form", name: title, fields: specs, kind: kind.value };
    if (item) {
      if (drafts.some(d => d.forms.has(item)) && !confirm("更新表单会清除该表单未保存的草稿，继续吗？")) return;
      prefs.tiles[prefs.tiles.indexOf(item)] = tile;
      drafts.forEach(d => d.forms.delete(item));
    } else prefs.tiles.unshift(tile);
    save();
    panel.close();
    message("表单已添加到触屏面板");
  }, "primary");
  const actionsRow = row(btn("取消", openSettings), submit);
  actionsRow.classList.add("sticky");
  if (item) {
    const remove = btn("删除表单", () => {
      if (!confirm("删除表单和对应草稿吗？已保存的记录会保留。")) return;
      drafts.forEach(d => d.forms.delete(item));
      prefs.tiles.splice(prefs.tiles.indexOf(item), 1);
      if (prefs.tiles.every(t => t.hidden)) prefs.tiles[0].hidden = false;
      save();
      openSettings();
    }, "link danger");
    actionsRow.prepend(remove);
  }
  show(item ? "编辑表单" : "新建表单", settings, fields, addButton, error, actionsRow);
}

function choices(field) {
  return [...new Set(field.detail.split(/[,，]/).map(s => s.trim()).filter(Boolean))];
}

function openForm(item) {
  const values = draft().forms.get(item) || [];
  const form = el("form", null, "stack");
  const fields = item.fields.map((field, i) => {
    const control = field.type === "choice" ? el("select") : el("input");
    let name = field.name;
    if (field.type === "choice") {
      control.add(new Option("请选择", ""));
      for (const choice of choices(field)) control.add(new Option(choice, choice));
    } else if (field.type === "number") {
      control.type = "number";
      control.step = "any";
      control.inputMode = "decimal";
      if (field.detail) name += "（" + field.detail + "）";
    } else if (field.type === "check") {
      control.type = "checkbox";
      control.checked = !!values[i];
    }
    const check = field.type === "check";
    if (!check) control.value = values[i] || "";
    control.required = true;
    control.oninput = () => {
      values[i] = check ? control.checked : control.value;
      draft().forms.set(item, values);
      control.setCustomValidity("");
    };
    form.append(labeled(name, control, check ? "choice" : ""));
    return control;
  });
  const submit = el("button", "保存记录", "primary");
  submit.type = "submit";
  form.append(submit);
  form.onsubmit = e => {
    e.preventDefault();
    const parts = [];
    for (const [i, field] of item.fields.entries()) {
      const value = field.type === "check" ? "已确认" : fields[i].value.trim();
      if (!value) {
        fields[i].setCustomValidity("请填写内容");
        return fields[i].reportValidity();
      }
      const suffix = field.type === "number" && field.detail ? " " + field.detail : "";
      parts.push(field.name + " " + value + suffix);
    }
    draft().forms.delete(item);
    addNote(item.kind, item.name + " · " + parts.join("，"));
  };
  show(item.name, el("p", "写入本批次的" + item.kind + "记录"), form);
}

function renderBatch() {
  const { analysis } = batch();
  $("batchLabel").textContent = "演示批次 0" + (prefs.active + 1) + "  /  电化学发光";
  $("batchName").textContent = friendlyBatchName(analysis.batch_id).replace("电化学发光 · ", "");
  renderGuide();
  renderReview();
  renderWriter();
  renderRecent();
  renderTiles();
  tick();
}

batches.forEach(({ analysis }, i) => {
  $("batch").add(new Option("0" + (i + 1) + " · " + friendlyBatchName(analysis.batch_id).replace("电化学发光 · ", ""), i));
});
$("batch").selectedIndex = prefs.active;
$("batch").onchange = e => {
  prefs.active = e.target.selectedIndex;
  focused = 0;
  renderBatch();
  save();
};
renderMode();
renderBatch();
setInterval(tick, 1000);
