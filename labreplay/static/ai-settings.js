// The dialog owns drafts only while open. Keys never come back from the server.
const style = document.createElement("link");
style.rel = "stylesheet";
style.href = "/ai-settings.css";
document.head.append(style);
const panel = document.createElement("dialog");
panel.id = "ai-panel";
panel.setAttribute("aria-labelledby","ai-title");
document.body.append(panel);
const find = selector => panel.querySelector(selector);
const button = (action,title,icon="",cls="") =>
  `<button type="button" data-action="${action}" class="${cls}">${icon?I(icon):""}${title}</button>`;
const profiles = {vision:"视觉处理",voice:"语音交互",chat:"星火问答"};
const titles = {image:"图片识别",lux:"AI 读图",ask:"AI 对话",dictate:"语音听写",transcribe:"AI 听写",chat:"星火问答"};
const imageUrl = "wss://spark-api.cn-huabei-1.xf-yun.com/v2.1/image";
const audioUrl = "wss://tokens.xf-yun.com/omni/v1/realtime";
const maas = "https://maas-api.cn-huabei-1.xf-yun.com/v2";
const presets = {
  vision:[["星火图片理解 · 高级版",imageUrl,"imagev3"],["基础版",imageUrl,"general"],["星辰 MaaS",maas,""]],
  voice:[["Spark-Audio 1.0",audioUrl,"spark-audio"]],
  chat:[["Spark-X2.6",maas,"spark-x2.6"]]
};
const guides = {
  vision:["选择已开通的图片理解版本，三项凭证来自同一个应用。","https://www.xfyun.cn/doc/spark/ImageUnderstanding.html"],
  voice:["填写 Spark-Audio 服务的 APIKey。支持语音听写和问答，回复可本机朗读。","https://www.xfyun.cn/doc/spark/spark_audio.html"],
  chat:["填写讯飞星辰 MaaS 的 API Key。此模型接收文字，可用于分析读数差异。","https://maas.xfyun.cn/doc/guide/2、模型介绍/2.1.1%20Spark-X2.6.html"]
};
let saved, kind, task, eventId, target, session, mic, playback;
const form = k => find(`[data-profile="${k}"]`);
const tab = k => find(`[data-action="${k}"]`);
const field = (el,name) => el.querySelector(`[name="${name}"]`);
const status = (el,text="",tone="") => {
  const box = el.querySelector("[role=status]");
  box.textContent = text;
  box.dataset.tone = tone;
};
async function api(action,args,signal) {
  const res = await fetch("/api/ai/"+action,args?{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify(args),signal}:{});
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "请检查模型配置");
  return result;
}
function config(k) {
  const vision = k==="vision", chat = k==="chat";
  return `<section data-profile="${k}" hidden>
    <div class="ai-presets">
      ${presets[k].map(([name],i)=>button("preset"+i,name)).join("")}
      ${chat?"":button("custom","自定义")}</div>
    <div class="ai-guide"><a href="${guides[k][1]}" target="_blank" rel="noopener noreferrer">讯飞文档 ${I("ArrowUpRight",14)}</a>
      <span>${guides[k][0]}</span><small></small></div>
    <div class="ai-custom"><label>接口地址 <small>Base URL</small>
      <input name="url" type="url" maxlength="512" spellcheck="false" autocomplete="off" placeholder="https://…/v1"></label>
    <label>模型 ID<input name="model" maxlength="160" spellcheck="false" autocomplete="off"
      placeholder="${vision?"填写已开通的图像理解模型 ID":"需要支持 WAV 音频输入"}"></label></div>
    ${vision?'<label class="ai-app">APPID<input name="app_id" type="password" autocomplete="off" maxlength="8" spellcheck="false"></label>':""}
    <label>API Key<input name="key" type="password" autocomplete="new-password" maxlength="4096" spellcheck="false"></label>
    ${vision?'<label class="ai-secret">API Secret<input name="secret" type="password" autocomplete="new-password" maxlength="256" spellcheck="false"></label>':""}
    <p class="ai-hint">兼容 Chat Completions · ${vision?"图片输入，文字输出":"WAV 音频输入，文字回复，可本机朗读"}</p>
    <div class="ai-sample">
      ${chat?'<div class="ai-display">45 <small>LUX</small></div>':vision?'<div class="ai-display">205 <small>LUX</small></div>':
        '<div class="ai-wave">'+[3,3,34,33,13,18,17,13,7,6,7,7,8,8,7,16,18,4,15,16,4,4,6,7,5,3,3].map(h=>`<i style="height:${h}px"></i>`).join("")+'</div>'}
      <div><strong>${chat?"计算 205 和 250 lx 的差值":vision?"识别 205 lx 测试卡":"听写「二百五十勒克斯」"}</strong>
        <p>仅发送${chat?"示例问题":vision?"测试图":"合成语音"}，可能计费。</p></div>
      ${button("test","测试连接","RefreshCw","ai-test")}
    </div>
    <div class="ai-result" role="status" aria-live="polite"></div>
    <div class="ai-footer">
      ${button("clear","移除配置","","ai-clear")}
      ${k==="voice"?button("browser","浏览器听写","","ai-link"):""}
      <span></span>${button("use","立即使用","ArrowUpRight","ai-secondary")}
      ${button("save","保存并启用","Check","ai-primary")}
    </div>
  </section>`;
}
function choose(el,url,model) {
  const k = el.dataset.profile;
  const image = url===imageUrl, fixed = image || url===audioUrl || k==="chat";
  if (url!==field(el,"url").value)
    for (const input of el.querySelectorAll('[type=password]')) input.value = "";
  field(el,"url").value = url;
  field(el,"model").value = model;
  el.querySelector(".ai-custom").hidden = fixed;
  el.querySelector(".ai-guide").hidden = !fixed;
  el.querySelector(".ai-hint").hidden = fixed;
  el.querySelector(".ai-guide small").textContent = fixed?model+"  ·  "+new URL(url).host:"";
  for (const label of el.querySelectorAll(".ai-app,.ai-secret")) label.hidden = !image;
}
function dirty(el,changed=true) {
  const k = el.dataset.profile, s = saved[k];
  const state = tab(k).querySelector("small");
  state.textContent = changed?"未保存":s.revision?"已启用":"未配置";
  state.dataset.tone = changed?"pending":s.revision?"ready":"";
  const same = s.revision && field(el,"url").value.trim().replace(/\/(chat\/completions\/?)?$/,"")===s.base_url;
  const image = field(el,"url").value===imageUrl;
  const native = el.querySelector(".ai-custom").hidden;
  field(el,"key").placeholder = same?"已保存，留空沿用原密钥":native?"粘贴该服务的 API Key":"粘贴此接口的密钥，本机模型可留空";
  if (image) {
    field(el,"app_id").placeholder = same?"凭证已保存，更换时请重新填写三项":"图片理解应用的 APPID";
    field(el,"secret").placeholder = same?"已保存，留空沿用原密钥":"同一应用下的 API Secret";
  }
  el.querySelector('[data-action="use"]').hidden = !s.revision;
  el.querySelector('[data-action="use"]').disabled = changed;
  const clear = el.querySelector('[data-action="clear"]');
  clear.hidden = !s.revision;
  clear.textContent = "移除配置";
  el.querySelector('[data-action="save"]').disabled = !!s.revision && !changed;
  const index = presets[k].findIndex(([,url,model]) =>
    field(el,"url").value===url && (!model || field(el,"model").value===model));
  const selected = index<0?"custom":"preset"+index;
  for (const b of el.querySelectorAll(".ai-presets button"))
    b.setAttribute("aria-pressed",String(b.dataset.action===selected));
  status(el);
}
function populate(k) {
  const el = form(k), s = saved[k];
  const [,url,model] = presets[k][0];
  choose(el,s.base_url||url,s.model||model);
  for (const input of el.querySelectorAll('[type=password]')) input.value = "";
  dirty(el,false);
}
function settings(k) {
  stopMedia();
  kind = k;
  find("#ai-title").textContent = "AI 设置";
  find(".ai-use").replaceChildren();
  find(".ai-use").hidden = true;
  find(".ai-config").hidden = false;
  for (const key of Object.keys(profiles)) {
    tab(key).setAttribute("aria-pressed",String(key===kind));
    form(key).hidden = key!==kind;
    const browser = form(key).querySelector('[data-action="browser"]');
    if (browser) browser.hidden = task!=="dictate";
  }
  panel.scrollTop = 0;
}
async function open(mode,source) {
  if (panel.open) return;
  optics.stopAnalysis();
  research.stopMic();
  const token = session = {};
  eventId = mode==="lux"?source:null;
  target = mode==="transcribe"?source:null;
  task = mode;
  kind = ["ask","dictate","transcribe"].includes(mode)?"voice":"vision";
  panel.innerHTML = `<div class="ai-head"><h2 id="ai-title">AI 设置</h2>
      <button type="button" data-action="close" aria-label="关闭">×</button></div>
    <div class="ai-body" aria-live="polite">正在读取本机设置…</div>`;
  panel.showModal();
  try {
    const active = await api("settings");
    if (token!==session) return;
    saved = active;
    if (!saved.chat) {
      find(".ai-body").textContent = "此窗口仍在运行旧版服务，请从新版讯飞工作台打开 AI 设置。";
      return;
    }
    if (mode==="ask" && saved.chat.revision && !saved.voice.revision) kind = "chat";
    if (mode==="dictate" && !saved.voice.revision) {
      panel.close();
      return optics.route("luxBrowserVoice");
    }
    find(".ai-body").removeAttribute("aria-live");
    find(".ai-body").innerHTML = `<div class="ai-config">
      <p class="ai-sub">科大讯飞 · 各项独立启用，凭证保存在本机。</p>
      <div class="ai-tabs">${Object.entries(profiles).map(([k,name])=>
        button(k,name+'<small></small>',k==="vision"?"ScanLine":k==="voice"?"Mic":"Sparkles")).join("")}</div>
      ${config("vision")}${config("voice")}${config("chat")}</div><div class="ai-use" hidden></div>`;
    for (const k of Object.keys(profiles)) populate(k);
    if (mode==="settings" || !saved[kind].revision) settings(kind);
    else use();
  } catch {
    if (token===session) find(".ai-body").textContent = "无法读取 AI 设置，请确认开启了新版服务，并使用保存配置的系统账户。";
  }
}
function lock(el,busy) {
  el.setAttribute("aria-busy",String(busy));
  for (const node of el.querySelectorAll("input,textarea,button")) {
    if (busy && !node.disabled) {
      node.dataset.locked = "";
      node.disabled = true;
    } else if (!busy && node.hasAttribute("data-locked")) {
      node.disabled = false;
      delete node.dataset.locked;
    }
  }
}
async function configure(action) {
  const k = kind, el = form(k), s = saved[k];
  const args = {kind:k,revision:s.revision};
  if (action==="clear") {
    const b = el.querySelector('[data-action="clear"]');
    if (b.textContent!=="确认移除") {
      b.textContent = "确认移除";
      return status(el,"将移除此模型和本机密钥，再点一次确认。","warn");
    }
  } else {
    args.base_url = field(el,"url").value.trim();
    args.model = field(el,"model").value.trim();
    args.key = field(el,"key").value.trim();
    if (k==="vision" && args.base_url===imageUrl) {
      args.app_id = field(el,"app_id").value.trim();
      args.secret = field(el,"secret").value.trim();
    }
    if (!args.base_url || !args.model) return status(el,"请填写接口地址和模型 ID，或选择上方预设。","warn");
  }
  lock(el,true);
  status(el,action==="test"?"正在请求模型并核对样本…":"正在更新本机设置…");
  try {
    const result = await api(action,args);
    if (!el.isConnected) return;
    lock(el,false);
    if (action==="test") {
      const label = result.matched?"连接正常，样本核对通过":"接口已响应，读数或格式与样本不符";
      status(el,`${label} · ${result.ms} ms\n模型返回　${result.text.slice(0,240)}`,result.matched?"ok":"warn");
    } else {
      saved[k] = result;
      populate(k);
      status(el,action==="save"?"已保存并启用。点击「立即使用」开始。":"本机配置已移除。","ok");
    }
  } catch (error) {
    lock(el,false);
    status(el,error.message,"warn");
  }
}

function currentTask() {
  if (kind==="chat") return "chat";
  return kind==="voice" ? (["dictate","transcribe"].includes(task)?task:"ask") : (task==="lux"?"lux":"image");
}
function use() {
  const mode = currentTask(), s = saved[kind], el = find(".ai-use");
  el.media = null;
  find("#ai-title").textContent = titles[mode];
  find(".ai-config").hidden = true;
  el.hidden = false;
  const voice = kind==="voice", reading = ["lux","dictate","transcribe"].includes(mode);
  el.innerHTML = `<div class="ai-source"><strong></strong>${button("settings","AI 设置","SlidersHorizontal","ai-link")}</div>
    <p class="ai-sub"></p>
    ${mode==="lux"?'<img class="ai-picture" alt="本次抓拍">':mode==="image"?
      '<label>选择图片<input name="photo" type="file" accept="image/jpeg,image/png"></label><canvas class="ai-picture" hidden></canvas>':
      `${voice?'<div class="ai-recorder">'+button("record","开始录音","Mic","ai-secondary")+'<span>电脑麦克风 · 最长 15 秒</span></div>':""}
       ${!reading?'<textarea name="question" rows="3" maxlength="500" placeholder="也可以直接输入问题" aria-label="问题"></textarea>':""}`}
    <div class="ai-result" role="status" aria-live="polite"></div>
    <div class="ai-footer">
      ${mode==="dictate"?button("browser","浏览器听写","","ai-link"):""}
      ${mode==="ask" && saved.chat.revision?button("switchChat","星火问答","Sparkles","ai-link"):""}
      ${mode==="chat" && saved.voice.revision?button("switchVoice","语音对话","Mic","ai-link"):""}
      ${!reading && mode!=="image"?button("play","本机朗读","MessageCircleMore","ai-link"):""}
      <span></span>${button("send",kind==="vision"?"发送识别":"发送","ArrowRight","ai-primary")}
      ${reading?button("apply","填入草稿","Check","ai-primary"):""}</div>`;
  el.querySelector("strong").textContent = s.model;
  const what = {lux:"当前照片",image:"选中的图片",ask:"本次录音或文字",dictate:"本次录音",transcribe:"本次录音",chat:"本次文字问题"}[mode];
  el.querySelector(".ai-sub").textContent = `仅在点击发送后，将${what}交给 ${new URL(s.base_url).host}。${reading?"请核对结果，填入后仍需手动确认。":"不会附带实验档案。"}`;
  if (mode==="lux") el.querySelector("img").src = document.querySelector(".lux-preview img").src;
  el.querySelector('[data-action="send"]').disabled = mode!=="lux";
  el.querySelectorAll('[data-action="apply"],[data-action="play"]').forEach(b=>b.hidden=true);
  panel.scrollTop = 0;
}
function resetAnswer(el) {
  status(el);
  el.querySelectorAll('[data-action="apply"],[data-action="play"]').forEach(b=>b.hidden=true);
  delete el.dataset.reading;
  const send = el.querySelector('[data-action="send"]');
  send.disabled = !(el.media || field(el,"question")?.value.trim());
  send.className = "ai-primary";
  send.innerHTML = I("ArrowRight")+(kind==="vision"?"发送识别":"发送");
}
async function picture(input) {
  const el = find(".ai-use"), canvas = el.querySelector("canvas");
  const file = input.files[0];
  el.media = null;
  canvas.hidden = true;
  resetAnswer(el);
  if (!file) return;
  if (!["image/jpeg","image/png"].includes(file.type) || file.size>10*1024*1024)
    return status(el,"请选择 10 MiB 以内的 JPEG 或 PNG 图片。","warn");
  lock(el,true);
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1,2048/Math.max(bitmap.width,bitmap.height));
    canvas.width = Math.max(1,Math.round(bitmap.width*scale));
    canvas.height = Math.max(1,Math.round(bitmap.height*scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    el.media = canvas.toDataURL("image/jpeg",0.94).split(",")[1];
    canvas.hidden = false;
    lock(el,false);
    resetAnswer(el);
  } catch {
    lock(el,false);
    status(el,"图片读取失败，请重新选择。","warn");
  }
}
async function wav(chunks) {
  const context = new OfflineAudioContext(1,1,16000);
  const buffer = await context.decodeAudioData(await new Blob(chunks).arrayBuffer());
  const pcm = buffer.getChannelData(0).subarray(0,15*16000);
  const bytes = new Uint8Array(44+pcm.length*2), view = new DataView(bytes.buffer);
  const word = (i,x) => view.setUint16(i,x,true), size = (i,x) => view.setUint32(i,x,true);
  const tag = (i,s) => bytes.set(new TextEncoder().encode(s),i);
  tag(0,"RIFF"); size(4,bytes.length-8); tag(8,"WAVEfmt "); size(16,16);
  word(20,1); word(22,1); size(24,16000); size(28,32000); word(32,2); word(34,16);
  tag(36,"data"); size(40,pcm.length*2);
  for (let i=0;i<pcm.length;i++) view.setInt16(44+2*i,32767*Math.max(-1,Math.min(pcm[i],1)),true);
  let binary = "";
  for (let i=0;i<bytes.length;i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}
function stopMedia() {
  if (playback) window.speechSynthesis.cancel();
  playback = null;
  const active = mic;
  mic = null;
  if (!active) return;
  clearTimeout(active.timer);
  if (active.recorder?.state==="recording") active.recorder.stop();
  active.stream?.getTracks().forEach(t=>t.stop());
}
async function record() {
  if (mic) {
    if (mic.recorder?.state==="recording") mic.recorder.stop();
    return;
  }
  stopMedia();
  const el = find(".ai-use"), b = el.querySelector('[data-action="record"]');
  const state = mic = {}, chunks = [], label = el.querySelector(".ai-recorder span");
  const question = field(el,"question");
  el.media = null;
  resetAnswer(el);
  b.disabled = true;
  el.querySelector('[data-action="send"]').disabled = true;
  if (question) question.disabled = true;
  label.textContent = "等待麦克风权限…";
  const done = () => {
    stopMedia();
    b.disabled = false;
    b.innerHTML = I("Mic")+"重新录音";
    if (question) question.disabled = false;
    resetAnswer(el);
  };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({audio:{channelCount:1},video:false});
    if (mic!==state) return stream.getTracks().forEach(track=>track.stop());
    state.stream = stream;
    const recorder = state.recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e=>chunks.push(e.data);
    recorder.onstop = async () => {
      if (mic!==state) return;
      stream.getTracks().forEach(track=>track.stop());
      b.disabled = true;
      try {
        const data = await wav(chunks);
        if (mic!==state) return;
        el.media = data;
        if (question) question.value = "";
        done();
        label.textContent = "已录好，等待发送";
      } catch {
        if (mic!==state) return;
        done();
        label.textContent = "录音过短或解码失败，请重试";
      }
    };
    recorder.start();
    b.disabled = false;
    b.textContent = "停止录音";
    label.textContent = "正在录音，15 秒后自动停止";
    state.timer = setTimeout(()=>{if (recorder.state==="recording") recorder.stop();},15000);
  } catch {
    if (mic!==state) return;
    done();
    label.textContent = "无法录音，请检查麦克风权限";
  }
}
async function send() {
  const el = find(".ai-use"), mode = currentTask(), question = field(el,"question")?.value.trim();
  const args = {kind,revision:saved[kind].revision,task:question?"text":mode};
  if (mode==="lux") args.event_id = eventId;
  else if (question) args.text = question;
  else args.data = el.media;
  lock(el,true);
  el.querySelectorAll('[data-action="apply"],[data-action="play"]').forEach(b=>b.hidden=true);
  status(el,"等待模型回复…");
  try {
    const result = await api("run",args);
    if (!el.isConnected) return;
    el.answer = result.text;
    if (kind==="voice" && !question) {
      el.media = null;
      el.querySelector(".ai-recorder span").textContent = "已发送，本页已清除录音";
      const send = el.querySelector('[data-action="send"]');
      delete send.dataset.locked;
      send.disabled = true;
    }
    status(el,`${result.text}\n${result.ms} ms`,"ok");
    if (mode==="ask" || mode==="chat") el.querySelector('[data-action="play"]').hidden = false;
    if (mode==="transcribe") {
      el.querySelector('[data-action="apply"]').hidden = false;
    } else if (result.reading!=null) {
      el.dataset.reading = result.reading;
      el.querySelector('[data-action="apply"]').hidden = false;
    } else if (["dictate","lux"].includes(mode)) {
      status(el,result.text+"\n没有可直接填入的唯一照度值，请人工核对。","warn");
    }
    if (mode==="lux" || mode==="image") {
      const send = el.querySelector('[data-action="send"]');
      send.className = "ai-secondary";
      send.innerHTML = I("RefreshCw")+"重新识别";
    }
  } catch (error) {
    status(el,error.message,"warn");
  } finally { lock(el,false); }
}

function apply() {
  const el = find(".ai-use"), value = el.dataset.reading;
  if (task==="transcribe" && target?.isConnected && el.answer) {
    target.value = el.answer.slice(0,target.maxLength);
    target.dispatchEvent(new Event("input",{bubbles:true}));
    target.focus();
    if (el.answer.length>target.maxLength) toast("已按输入框字数上限截取，请核对末尾。");
    panel.close();
    return;
  }
  const input = $("lux-reading");
  if (value && input && !input.disabled) {
    if (task==="dictate" && optics.dictate(value)) return panel.close();
    if (task==="lux" && optics.pending()?.event_id===eventId) {
      input.value = value;
      input.dispatchEvent(new Event("input",{bubbles:true}));
      panel.close();
      return input.focus();
    }
  }
  status(el,"当前记录已变化，请关闭后重新核对。","warn");
}
function play() {
  const el = find(".ai-use");
  const voice = window.speechSynthesis?.getVoices().find(v=>v.localService && /^zh/i.test(v.lang));
  if (!voice) return status(el,el.answer+"\n未找到本机中文语音。","warn");
  stopMedia();
  playback = new SpeechSynthesisUtterance(el.answer);
  playback.voice = voice;
  playback.lang = voice.lang;
  window.speechSynthesis.speak(playback);
}
panel.addEventListener("input",e=>{
  const el = e.target.closest("[data-profile]");
  if (el) dirty(el);
  if (e.target.name==="question") {
    const area = find(".ai-use");
    if (area.media) {
      area.media = null;
      area.querySelector(".ai-recorder span").textContent = "已切换为文字提问";
    }
    resetAnswer(area);
  }
});
panel.addEventListener("change",e=>{ if (e.target.name==="photo") picture(e.target); });
panel.addEventListener("keydown",e=>e.stopPropagation());
panel.addEventListener("click",e=>{
  e.stopPropagation();
  const action = e.target.closest("button")?.dataset.action;
  if (!action) return;
  if (action==="close") return panel.close();
  if (action==="browser") { panel.close(); return optics.route("luxBrowserVoice"); }
  if (action==="settings") return settings(kind);
  if (Object.hasOwn(profiles,action)) return settings(action);
  if (action==="use") return use();
  if (action==="switchChat" || action==="switchVoice") {
    stopMedia();
    kind = action==="switchChat"?"chat":"voice";
    return use();
  }
  if (action==="record") return record();
  if (action==="send") return send();
  if (action==="play") return play();
  if (action==="apply") return apply();
  if (action.startsWith("preset") || action==="custom") {
    const el = form(kind);
    const [,url,model] = action==="custom"?["","",""]:presets[kind][+action.slice(6)];
    choose(el,url,model);
    dirty(el);
    field(el,!url?"url":!model?"model":url===imageUrl?"app_id":"key").focus();
    return;
  }
  if (["save","test","clear"].includes(action)) configure(action);
});
panel.addEventListener("close",()=>{
  session = null;
  target = null;
  stopMedia();
  panel.replaceChildren();
  optics.loadVision();
  if (location.hash==="#ai") history.replaceState(null,"",location.pathname+location.search);
});
document.addEventListener("visibilitychange",()=>{
  if (document.hidden && mic) {
    stopMedia();
    use();
    status(find(".ai-use"),"页面已隐藏，本次录音已取消。","warn");
  }
});
window.addEventListener("pagehide",stopMedia);
window.addEventListener("hashchange",()=>{ if (location.hash==="#ai") open("settings"); });
window.labAI = {
  open,entry:B("AI 设置","SlidersHorizontal","ai-entry","aiSettings"),
  vision:async ()=>(await api("settings")).vision,
  analyzeFrame:(revision,data,signal)=>api("run",{kind:"vision",task:"image",revision,data},signal)
};
