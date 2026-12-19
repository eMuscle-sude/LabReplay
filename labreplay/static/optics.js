"use strict";

const optics = (() => {
  const previous = [788,731,594,395,196,54,6];
  // The preview has only group means for the first four angles. Keep them as aggregates.
  const initial = [792,741,601,399];
  const examples = [201,203].map((value,i) => ({
    source:"example", params:{angle:60,repeat:i+1,value}
  }));
  const sources = {example:"示例", user_text:"手填", pineacam:"松果实拍", pineacam_sample:"测试卡"};
  const format = value => Number(value < 0.01 ? value.toPrecision(3) : value.toFixed(2)).toString();
  const escape = text => String(text).replaceAll("&","&amp;").replaceAll("<","&lt;")
    .replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const slot = p => `${p.angle}° · 第 ${p.repeat} 次`;
  let state, busy = "", draft = "", error = "", note = "", voice = false, pairing = false;
  let player, position = 0, framesOnly = false, speech, live;
  const enhanced = () => Array.isArray(state.timeline);
  const conflict = () => state.pending?.check === "conflict";
  const humanName = r => r.params.reported_by==="voice" ? "听写" : "手填";
  const origin = r => r.params.capture_mode==="rtsp"?"松果无线":r.source==="user_text" ? humanName(r) : sources[r.source];
  const timeline = () => examples.concat(state.timeline ?? state.readings);
  const frames = () => timeline().filter(r => r.photo_attachment);
  const pendingRow = r => r.status==="pending_confirmation";
  const accepted = r => r.source==="example" || (r.status==="confirmed" && !r.params.frame_only);
  const stamp = iso => iso ? new Date(iso).toLocaleString("zh-CN",{hour12:false}) : "未提供时间";
  const rows = () => examples.concat(state.readings);
  const group = angle => rows().filter(r => r.params.angle === angle);
  const means = (records=rows()) => {
    const values = initial.slice();
    for (const angle of [60,75,90]) {
      const data = records.filter(r => r.params.angle===angle);
      if (data.length) values.push(data.reduce((s,r) => s + r.params.value/data.length, 0));
    }
    return values;
  };
  const status = () => state.closed_at ? "已结束" : state.pending ? "待核对" : state.target ? "记录中" : "已完成";
  const source = () => state.pending ? sources[state.pending.source]+"待核对" :
    state.readings.length ? "最近 · "+origin(state.readings.at(-1)) :
    state.pineacam ? "松果 / 手填" : "测试卡 / 手填";
  const headerText = () => research.local() && ["pro","simple","touch","analysis","replay","archive"].includes(page)
    ? "浏览器本地工作台" : page==="builder" ? "本地模板" : page==="home" || (project===0 && ["pro","simple","touch","review","analysis","replay","archive"].includes(page))
    ? window.labDemo?"公开演示 · 仅存本标签页":"演示批次 · "+(state.wifi?"松果 Wi-Fi":state.pineacam?"松果已启用":"手动模式") : "概念示例";

  function setState(next) {
    state = next;
    pairing = voice = false;
    note = "";
    draft = conflict() ? "" : String(state.pending?.ocr_candidates.value ?? "");
    const t = tasks[0], target = state.target;
    t.p = target ? `记录 ${target.angle}° 下的第 ${target.repeat} 次读数` : "本轮测量已完成";
    t.counter = target ? `第 ${target.angle/15+1} 组 / 共 7 组` : "共 7 组";
    t.msg = !target ? "点选曲线上的测量点，核对每组读数。" :
      state.pending ? "请对照原图核对，确认后才计入本组。" :
      "同一角度测量 3 次，每次确认后更新均值。";
    t.desc = target ? slot(target) : "已完成";
    t.recent = rows().slice(-3).reverse().map(r => slot(r.params)+"　"+r.params.value+" lx");
    if (state.closed_at) {
      t.p = "本轮已结束";
      t.msg = state.pending ? "已保留待核对照片，未计入均值。" : "可回放记录或导出复核单。";
    }
  }

  function progress() {
    return `<div class="lux-progress flex"><span><i style="width:${100*state.count/21}%"></i></span>
      <b>${state.count} / 21 次</b></div>`;
  }

  function point(x,y,i) {
    const label = `${i*15}°，均值 ${format(means()[i])} lx，查看读数`;
    return `<g class="lux-point" role="button" tabindex="0" data-go="luxGroup${i}" aria-label="${label}">
      <title>${label}</title><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>
      ${dot(x,y,"#018976",i===means().length-1?6:4.5)}</g>`;
  }

  function marker(x,y) {
    const data = means(), last = data.at(-1), i = data.length-1;
    const xx = Math.min(x(i/6),670), yy = Math.max(7, y(last)-47);
    return `<g data-go="luxGroup${i}"><rect x="${xx-55}" y="${yy}" width="110" height="32" fill="#13443f" rx="8"/>
      ${plotText(xx,yy+21,format(last)+" lx","#fff",14,"middle",600)}</g>`;
  }

  function axis() {
    const step = Math.ceil(Math.max(800,...means())/400)*100;
    return [0,step,2*step,3*step,4*step];
  }

  function cameraButton(home=false) {
    if (window.labDemo) return `<a class="lux-wifi ${home?"link":"primary lux-connect"}"
      href="http://127.0.0.1:8772/#pro" target="_blank" rel="noopener noreferrer"
      title="在新标签页打开这台电脑上的松果 Wi-Fi 工作台，需先启动无线服务">${I("Camera")}连接松果摄像头${I("ArrowUpRight",16)}</a>`;
    if (home) return B("连接松果摄像头","Camera","","luxDevice",'aria-haspopup="dialog"');
    const title = state.wifi?"松果实时视频，可选 AI 分析":state.pineacam?"电脑摄像头预览或松果 USB 拍照":"电脑摄像头预览或连接松果摄像头";
    return B(state.wifi?"开始实时预览 · AI 可选":"实时视频与 AI","Camera","primary lux-connect",
      state.wifi?"luxLive":"luxDevice",`id="lux-connect" title="${title}"`+(state.wifi?"":' aria-haspopup="dialog"'));
  }

  function deviceDialog() {
    if (window.labDemo) return dialog("公开演示",`<div class="lux-options">
      <p>课题、读数和备注仅保存在当前标签页。请在关闭前导出需要保留的记录。</p>
      <p>填写 250 并试用 205 lx 测试卡，即可体验读数核对。云端 AI 已关闭。</p>
      <section><h3>松果 Wi-Fi 工作台</h3>
        <p>请在已启动松果无线服务的电脑上打开。电脑和松果需连接同一 Wi-Fi，并在松果上开启 RTSP 推流。</p>
        <p>在新标签页点「开始实时预览」查看松果画面。视频和实验记录不会同步到公开演示页。</p>
        ${cameraButton()}</section>
      </div>`,480);
    const local = `<section class="lux-pc-option"><h3 class="flex">${I("Camera")}电脑摄像头</h3>
      <p>仅预览视频，不录音。画面下方可单次或定时分析，发送前需授权。</p>
      ${B("开启电脑摄像头","Camera","primary","luxLocal")}</section>`;
    if (!state.pineacam && !state.wifi) {
      return dialog("实时视频与 AI 分析",`<div class="lux-options">
        ${local}
        <section>
          <h3 class="flex">${I("Camera")}Wi-Fi 实时预览</h3>
          <p>电脑和松果连到同一 Wi-Fi，在松果上开启 RTSP 推流。进入工作台后点「开始实时预览」。</p>
          ${location.port==="8772" ? '<p class="lux-error">当前服务未配置推流地址。启动时请加上 --pineacam-wifi 和松果的 IP 地址。</p>' :
            `<a class="primary" href="http://127.0.0.1:8772/#pro" target="_blank" rel="noopener noreferrer">打开 Wi-Fi 工作台 ${I("ArrowUpRight",16)}</a>`}
        </section>
        <section>
          <h3 class="flex">${I("Image")}USB 单次拍照</h3>
          <p>用 USB 线连接松果并完成配对。对准仪表后，在「录入照度」中点「松果拍照识别」。</p>
          ${location.port==="8770" ? '<p class="lux-error">当前服务未启用 USB 拍照。启动时请加上 --pineacam。</p>' :
            `<a class="white" href="http://127.0.0.1:8770/#pro" target="_blank" rel="noopener noreferrer">打开 USB 工作台 ${I("ArrowUpRight",16)}</a>`}
        </section>
        <p class="sub">打开工作台不会启动摄像头。各工作台的记录分开保存，草稿留在当前页。</p>
      </div>`,540);
    }
    let action;
    if (page==="home") action = B("进入光学工作台","ArrowRight","primary","p0");
    else if (state.wifi) action = live ? B("返回实时画面","ArrowLeft","ghost","close") : B("开始实时预览","Camera","primary","luxLive");
    else if ($("lux-usb-shot")) action = B("前往拍照按钮","ArrowRight","primary","luxLocate");
    else action = B("返回工作台","ArrowLeft","ghost","close");
    const info = state.wifi ? `
      <p>请让电脑和松果连接同一 Wi-Fi，并在松果上开启 RTSP 推流。</p>
      <p>推流地址　<code>rtsp://${escape(state.wifi)}:8554/live</code></p>
      <p>点「开始实时预览」查看画面。只有点击「抓拍当前画面并识别」才会保存图片。使用完毕后，请在松果上关闭推流。</p>` : `
      <p>用 USB 线连接松果并完成配对。对准仪表，让读数和单位同时入镜。</p>
      <p>${state.closed_at||!state.target?"本轮已结束，当前无法拍照。":state.pending?"请先处理待核对的读数，再拍下一张照片。":
        "点「松果拍照识别」拍一张照片。可在拍照前输入读数，或拍照后补录。核对并确认后才计入均值。"}</p>`;
    dialog("实时视频与 AI 分析",`<div class="lux-options">${local}<section>
      <h3>松果摄像头 · ${state.wifi?"Wi-Fi 实时预览":"USB 单次拍照"}</h3>${info}${action}</section></div>`,510);
  }

  function monitor() {
    if (window.labDemo) return "";
    return `<section class="card lux-monitor" id="lux-monitor" hidden>
      <div class="between wrap lux-bar"><h3 class="flex">${I("Camera",20)}<span id="lux-source"></span></h3>
        <div class="flex wrap">${state.wifi?B("电脑摄像头","","link","luxLocal",'id="lux-switch"')+
          B("独立窗口","ArrowUpRight","link","luxPop",'id="lux-pop"'):""}
        ${B("停止预览","","white","luxPlot",'id="lux-stop-video"')}</div></div>
      <div class="lux-feed" id="lux-feed">
        <canvas id="lux-screen" width="640" height="480" aria-label="实验现场实时画面"></canvas>
        <div class="lux-video-tag" id="lux-video-tag">连接中</div>
        <div id="lux-sampling" hidden></div>
        <div id="lux-video-stats"></div>
        <div id="lux-video-mask"><p id="lux-video-message" role="status">正在连接松果…</p>
          ${B("重新连接","RefreshCw","primary","luxLive",'id="lux-retry" hidden')}</div>
        ${B(I("Maximize2",19),"","lux-expand","luxExpand",'aria-label="切换全屏" title="切换全屏"')}
      </div>
      <div class="lux-vision">
        <div class="between wrap"><h3 class="flex">${I("ScanLine",20)}AI 画面分析</h3>
          ${window.labAI?B("AI 设置","SlidersHorizontal","link","aiSettings"):""}</div>
        <p id="lux-provider" class="sub"></p>
        <div class="lux-ai-actions">
          ${B("分析当前帧","Sparkles","ghost","luxOnce",'id="lux-once" disabled aria-haspopup="dialog"')}
          ${B("定时分析","Timer","white","luxAuto",'id="lux-auto" disabled aria-haspopup="dialog"')}
          ${B("停止分析","","white","luxStopAI",'id="lux-stop-ai" hidden')}
        </div>
        <p id="lux-ai-status" role="status"></p>
        <div id="lux-answer" hidden>
          <button data-go="luxCheckFrame" aria-label="放大本次分析的画面"><canvas id="lux-still"></canvas>${I("Maximize2",15)}</button>
          <div><div class="between wrap"><span class="sub" id="lux-stamp"></span>${B("写入备注","NotebookPen","link","luxMemo")}</div>
            <p id="lux-observation"></p></div>
        </div>
      </div>
    </section>`;
  }

  function visionControls(message="",warning=false) {
    if (!live?.canvas.isConnected) return;
    const running = live.analysis, ready = !!(live.vision?.revision && live.frame);
    $("lux-once").disabled = !ready || !!running;
    $("lux-auto").disabled = !ready;
    $("lux-auto").hidden = !!running;
    $("lux-stop-ai").hidden = !running;
    $("lux-sampling").hidden = !running;
    $("lux-sampling").textContent = running?.every ? `AI 定时 · ${running.every} 秒` : "AI 单次分析";
    $("lux-ai-status").textContent = message;
    $("lux-ai-status").classList.toggle("lux-error",warning);
  }

  function stopAnalysis(message="已停止分析，继续本机预览。",warning=false) {
    const job = live?.analysis;
    if (!job) return;
    live.analysis = null;
    clearTimeout(job.timer);
    job.abort.abort();
    visionControls(message,warning);
  }

  async function loadVision() {
    const session = live;
    if (!session) return;
    session.vision = null;
    visionControls();
    const label = $("lux-provider");
    if (!window.labAI) {
      label.textContent = "当前服务未启用 AI 设置，请重启新版工作台。预览仅在本机显示。";
      return;
    }
    label.textContent = "正在读取视觉模型设置…";
    const request = session.settings = window.labAI.vision();
    try {
      const config = await request;
      if (live!==session || session.settings!==request) return;
      label.textContent = config.revision ?
        `${config.model} · ${new URL(config.base_url).host}　授权后仅发送采样图片，不录音。` :
        "仅在本机预览。请在 AI 设置中保存视觉模型，再分析画面。";
      session.vision = config;
      visionControls();
    } catch {
      if (live===session && session.settings===request) label.textContent = "读取视觉模型失败，请检查 AI 设置。";
    }
  }

  function sampleFrame(session) {
    if (!session.frame || performance.now()-session.at>1500) return;
    const source = session.canvas, still = document.createElement("canvas");
    const scale = Math.min(1,1024/Math.max(source.width,source.height));
    still.width = Math.round(source.width*scale);
    still.height = Math.round(source.height*scale);
    still.getContext("2d").drawImage(source,0,0,still.width,still.height);
    return {still,time:new Date(session.time).toLocaleTimeString("zh-CN",{hour12:false})};
  }

  async function analyze(session,job,sample) {
    if (live!==session || session.analysis!==job) return;
    if (document.hidden || !session.canvas.isConnected) return stopAnalysis();
    if (!sample) sample = sampleFrame(session);
    if (!sample) return stopAnalysis("画面已停滞，分析已停止。请等待新画面。",true);
    const {still,time} = sample;
    visionControls(`正在分析 ${time} 的画面…`);
    job.timer = setTimeout(()=>stopAnalysis("模型响应超时，分析已停止。",true),30000);
    try {
      const data = still.toDataURL("image/jpeg",0.9).split(",")[1];
      const result = await window.labAI.analyzeFrame(job.revision,data,job.abort.signal);
      if (live!==session || session.analysis!==job || !session.canvas.isConnected) return;
      clearTimeout(job.timer);
      session.result = {still,time,text:result.text};
      still.id = "lux-still";
      $("lux-still").replaceWith(still);
      $("lux-stamp").textContent = `${time} 取帧 · ${result.ms} ms · 待核对`;
      $("lux-observation").textContent = result.text;
      $("lux-answer").hidden = false;
      if (!job.every) return stopAnalysis("");
      visionControls(`每次回复 ${job.every} 秒后分析下一帧`);
      // Schedule from completion so a slow model cannot build up a queue of old frames.
      job.timer = setTimeout(()=>analyze(session,job),job.every*1000);
    } catch (err) {
      if (live===session && session.analysis===job)
        stopAnalysis((err instanceof TypeError?"连接失败，请检查网络和模型设置":err.message)+"。已停止分析。",true);
    }
  }

  function authorizeAnalysis(periodic) {
    const session = live, config = session?.vision;
    if (!config?.revision || session.analysis || document.hidden) return;
    const sample = periodic ? null : sampleFrame(session);
    if (!periodic && !sample) return visionControls("请等待新的实时画面。",true);
    dialog(periodic?"开启定时分析":"分析当前帧",`<div class="stack lux-consent">
      ${periodic?`<label class="flex">分析间隔<select id="lux-interval">
        <option value="3">3 秒</option><option value="6" selected>6 秒</option><option value="15">15 秒</option>
      </select></label>`:'<div id="lux-frozen"></div>'}
      <p>${periodic?"立即发送一帧，之后按间隔发送最新画面":"只发送上方这一帧"}给
        <b>${escape(new URL(config.base_url).host)}</b> 的 ${escape(config.model)}，可能产生费用。
        请确认画面可以分享。不会发送音频或实验档案。</p>
      <p class="sub">${periodic?"每次收到回复后再计时。切到后台、离开工作台或断流时停止，重开需重新授权。":""}结果仅供核对，不计入实验数据。</p>
      <div class="flex">${B("取消","","white","close")}${B(periodic?"授权并开始":"发送这一帧","Sparkles","primary","","id=lux-approve")}</div>
    </div>`,500);
    if (sample) $("lux-frozen").append(sample.still);
    $("lux-approve").onclick = event => {
      event.stopPropagation();
      if (!$("menu").open) return;
      const every = periodic ? Number($("lux-interval").value) : 0;
      $("menu").close();
      if (live!==session || session.vision!==config || session.analysis || document.hidden) return;
      const job = session.analysis = {every,revision:config.revision,abort:new AbortController()};
      analyze(session,job,sample);
    };
  }

  function videoControls(show) {
    $("lux-monitor").hidden = !show;
    $("lux-stop-video").textContent = live ? "停止预览" : "收起画面";
    if ($("lux-graph")) $("lux-graph").hidden = show;
    const connect = $("lux-connect"), shot = $("lux-wifi-shot");
    if (connect && live) {
      connect.dataset.go = "luxPlot";
      connect.innerHTML = $("lux-graph") ? I("ChartNoAxesCombined")+"返回照度曲线" : I("ArrowLeft")+"收起实时视频";
      connect.removeAttribute("aria-haspopup");
      connect.title = "停止预览和 AI 分析";
    } else if (connect) connect.outerHTML = cameraButton();
    if (shot) {
      const wifi = live && !live.local;
      shot.disabled = !!(busy || (wifi && !live.frame));
      shot.dataset.go = wifi && live.frame ? "luxCapture" : "luxLive";
      shot.innerHTML = I("Camera")+(wifi ? live.frame ? "抓拍当前画面并识别" : "正在连接…" :
        live ? "切换到松果预览" : "开始实时预览");
    }
  }

  function stopVideo(message) {
    const session = live;
    if (!session) {
      if (!message && $("lux-monitor")) videoControls(false);
      return;
    }
    if ($("lux-approve") || $("lux-zoom")) $("menu").close();
    stopAnalysis("");
    live = null;
    clearTimeout(session.timer);
    session.abort.abort();
    session.stream?.getTracks().forEach(track=>track.stop());
    if (!session.canvas.isConnected) return;
    session.canvas.width = 640;
    session.canvas.height = 480;
    $("lux-answer").hidden = true;
    $("lux-still").width = 0;
    $("lux-observation").textContent = "";
    $("lux-provider").textContent = "预览已停止，未继续发送画面。";
    $("lux-once").disabled = $("lux-auto").disabled = true;
    $("lux-ai-status").textContent = "";
    videoControls(!!message);
    $("lux-video-tag").classList.remove("connected");
    $("lux-video-tag").textContent = "已停止";
    $("lux-video-stats").textContent = "";
    if (message) {
      $("lux-video-mask").hidden = false;
      $("lux-video-message").textContent = message;
      $("lux-retry").hidden = false;
    }
  }

  async function startVideo(local=false) {
    if (window.labDemo || (!local && !state.wifi) || document.hidden) return;
    if (!$("lux-screen")) route("p0");
    if (live) stopVideo();
    const canvas = $("lux-screen"), ctx = canvas.getContext("2d");
    const session = live = {canvas,local,abort:new AbortController()};
    videoControls(true);
    loadVision();
    $("lux-source").textContent = local ? "电脑摄像头" : "松果实时画面";
    if ($("lux-switch")) {
      $("lux-switch").textContent = local ? "切换到松果" : "用电脑摄像头";
      $("lux-switch").dataset.go = local ? "luxLive" : "luxLocal";
      $("lux-pop").hidden = local || research.id()!=="0";
    }
    $("lux-video-mask").hidden = false;
    $("lux-retry").hidden = true;
    $("lux-retry").dataset.go = local ? "luxLocal" : "luxLive";
    $("lux-video-message").textContent = local ? "请允许浏览器使用摄像头，仅请求视频。" : "正在等待松果的第一帧…";
    $("lux-video-tag").textContent = "连接中";
    $("lux-monitor").scrollIntoView({block:"nearest"});
    const watchdog = ms => {
      clearTimeout(session.timer);
      session.timer = setTimeout(()=>stopVideo(local?"没有收到新画面，请检查摄像头。":"画面超时，请检查松果推流和 Wi-Fi。"),ms);
    };
    let start=0, count=0;
    function draw(image,width,height,frame) {
      if (canvas.width!==width || canvas.height!==height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.drawImage(image,0,0,width,height);
      session.frame = frame;
      session.at = performance.now();
      session.time = Date.now();
      watchdog(6500);
      if (!start) {
        $("lux-video-mask").hidden = true;
        $("lux-video-tag").textContent = "实时";
        $("lux-video-tag").classList.add("connected");
        $("lux-video-stats").textContent = width+" × "+height;
        videoControls(true);
        visionControls();
        start = session.at;
      } else if (++count && session.at-start>=1000) {
        $("lux-video-stats").textContent = width+" × "+height+"　"+(1000*count/(session.at-start)).toFixed(1)+" fps";
        count = 0;
        start = session.at;
      }
    }
    if (local) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:15}},audio:false
        });
        if (live!==session) return stream.getTracks().forEach(track=>track.stop());
        session.stream = stream;
        const video = document.createElement("video");
        video.muted = video.playsInline = true;
        video.srcObject = stream;
        stream.getVideoTracks()[0].onended = ()=>{
          if (live===session) stopVideo("摄像头已断开，请检查连接。");
        };
        watchdog(10000);
        await video.play();
        const nextFrame = () => {
          if (live!==session) return;
          draw(video,video.videoWidth,video.videoHeight,true);
          video.requestVideoFrameCallback(nextFrame);
        };
        if (live===session) video.requestVideoFrameCallback(nextFrame);
      } catch (err) {
        if (live===session) stopVideo(err.name==="NotAllowedError"?
          "浏览器未获摄像头权限，请允许访问后重新连接。":"无法打开摄像头，请检查设备是否被占用，并使用新版 Chrome 或 Edge。");
      }
      return;
    }
    watchdog(16000);
    try {
      const response = await fetch("/api/optics/preview",{method:"POST",headers:{"Content-Type":"application/json"},
        body:"{}",signal:session.abort.signal});
      if (!response.ok) throw new Error((await response.json()).error);
      const reader = response.body.getReader(), decoder = new TextDecoder();
      let buffer="";
      while (live===session) {
        const chunk = await reader.read();
        if (live!==session) return;
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value,{stream:true});
        const lines = buffer.split("\n");
        buffer = lines.pop();
        if (!lines.length) continue;
        // Decode only the newest complete frame if the browser falls behind.
        const data = JSON.parse(lines.at(-1));
        if (data.error) return stopVideo(data.error);
        const bytes = Uint8Array.from(atob(data.jpeg),c=>c.charCodeAt(0));
        const image = await createImageBitmap(new Blob([bytes],{type:"image/jpeg"}));
        if (live!==session) { image.close(); return; }
        draw(image,image.width,image.height,data.frame);
        image.close();
      }
    } catch {
      // A navigation or a manual stop aborts the in-flight fetch.
    }
    if (live===session) stopVideo("连接已中断，请检查松果 RTSP 推流后重新连接。");
  }

  function plot() {
    const angle = rows().at(-1).params.angle;
    const metrics = [["最近测量角度",angle,"°"],["本组均值",format(means().at(-1)),"lx"],["本组已记录",group(angle).length+" / 3","次"]];
    return `<section class="card pad lux-plot">
      <div class="between wrap"><h3>角度与透射照度</h3>
        <div class="flex">
        ${legend("本轮均值","#07886e")}${legend("上轮示例","#8ba4b8")}</div></div>
      ${meters(metrics)}<div class="chartbox">${chartData()}</div>
      <div class="between wrap"><span class="sub flex">${I("MousePointerClick",16)}点选绿色测量点，回看读数和原图</span>
      ${link("全部记录","luxHistory")}</div></section>`;
  }

  function outcome(r) {
    if (r.params.frame_only) return "仅留图";
    if (r.status==="rejected") return "已取消";
    if (pendingRow(r)) return r.check==="conflict" ? "有分歧" : "待核对";
    return r.params.value+" lx";
  }

  function recent() {
    const list = timeline(), photos = frames().length;
    return `<section class="card pad lux-film">
      <div class="between wrap titleline"><h3 class="flex">实验回放 <span class="num">${list.length}</span></h3>
        <div class="flex">${photos ? B("关键帧 "+photos,"Image","link","luxFrames") : ""}
        ${B("播放记录","GalleryVerticalEnd","link","luxPlay")}</div></div>
      <div class="lux-strip">${list.slice(-3).map(r => `<button data-go="luxReplay${list.indexOf(r)}">
        ${r.photo_attachment ? `<img src="${asset(r)}" alt="">` : square("NotebookPen")}
        <span><small>${slot(r.params)}</small><b>${outcome(r)}</b>
        <small>${origin(r)}${r.check==="conflict" && accepted(r)?" · 已复核":""}</small></span></button>`).join("")}</div>
      <div class="between wrap lux-foot"><span class="sub">前 14 次为示例，前四组仅有均值。</span>
        ${page==="review"?link("全部记录","luxHistory"):link("对比复盘","review")}</div></section>`;
  }

  const asset = r => window.labDemo ? "205-lux.jpg" : "/api/batches/"+state.batch_id+"/"+r.asset_saved_path;

  function photo(r,action) {
    const image = `<img src="${asset(r)}" alt="${origin(r)}原图">`;
    return action ? `<button data-go="${action}" class="lux-photo" aria-label="放大原图">${image}
      <span>${I("Maximize2",14)}原图</span></button>` : `<div class="lux-original">${image}</div>`;
  }

  function recognition(r) {
    const text = r.photo_attachment.ocr_text;
    const candidate = r.ocr_candidates.value;
    return `<div class="lux-ocr"><div class="between"><span class="sub">同图识别</span>
      <b>${candidate==null ? "需手填" : candidate+" lx"}</b></div>
      <div class="sub">${text ? "原文　"+escape(text) : escape(r.raw_text)}</div></div>`;
  }

  function humanField() {
    return `<div><div class="between"><label for="lux-reading">人工读数</label>
      ${enhanced()?B(voice?"重新听写":"语音听写","Mic","link","luxVoice",busy?"disabled":""):""}</div>
      <span class="display"><input id="lux-reading" type="text" inputmode="decimal" maxlength="100"
        autocomplete="off" placeholder="输入读数" value="${escape(draft)}" ${busy?"disabled":""}><span>lx</span></span></div>
      <p class="sub lux-hint">${!enhanced()?"可单独手填，拍照前请先清空读数。":voice?"听写结果，请核对。编辑后按手填保存。":
        pairing?"将人工读数与当前照片配对，不会重复拍照。":
        state.pineacam?"先填读数再拍照，可与画面核对。":"可直接确认，或用 205 lx 测试卡核对。"}</p>`;
  }

  function compare(r,interactive=false) {
    const a = r.params.reported_value, b = r.ocr_candidates.value;
    if (a==null) return "";
    const choose = interactive && r.check==="conflict";
    const option = (label, value, key) => {
      const text = `<span class="sub">${label}</span><b>${value==null?"未读清":value+" lx"}</b>`;
      if (!choose) return `<div>${text}</div>`;
      const data = group(r.params.angle), n = data.length+1;
      const projected = data.reduce((mean,row)=>mean+row.params.value/n,value/n);
      return B(text+`<small>若采用，均值 ${format(projected)} lx</small>`,"","",key,
        `aria-pressed="${!!numberText() && Number(numberText())===value}" ${busy?"disabled":""}`);
    };
    return `<div class="lux-pair ${r.check==="conflict"?"different":""}">
      ${option(humanName(r),a,"luxHuman")}${option("画面识别",b,"luxVisual")}</div>`;
  }

  function checkFields(r) {
    const hasHuman = r.params.reported_value!=null;
    const message = conflict() ? `相差 ${format(Math.abs(r.params.reported_value-r.ocr_candidates.value))} lx，请选定读数并说明依据。` :
      r.check==="match" ? "两路读数一致，请核对后确认。" :
      r.ocr_candidates.value==null ? "读数或单位不明确，请核对原图。无法确认可仅留图。" : "请核对原图中的单位";
    return `<div class="lux-preview">${photo(r,"luxOriginal")}
      <div>${recognition(r)}${r.source==="pineacam_sample"?'<p class="sub">测试卡回放，未拍照</p>':
        r.params.capture_mode==="rtsp"?'<p class="sub">无线抓拍 · 本机 OCR</p>':""}
        ${window.labAI&&!pairing?B("AI 读图","ScanLine","link","luxAI",busy?"disabled":""):""}</div></div>
      ${pairing ? humanField() : `${compare(r,true)}
      <div class="lux-check ${conflict()?"different":""}">${message}
        ${enhanced()&&!hasHuman?B("补录人工读数","Mic","link","luxPairStart",busy?"disabled":""):""}</div>
      <div class="lux-decision"><label>最终照度<span class="display"><input id="lux-reading" type="text" inputmode="decimal"
        placeholder="输入确认值" maxlength="100" value="${escape(draft)}" ${busy?"disabled":""}><span>lx</span></span></label>
      ${conflict()?`<label>复核依据<input class="lux-note" id="lux-note" maxlength="200"
        placeholder="如，已核对原图" value="${escape(note)}" ${busy?"disabled":""}></label>`:""}</div>`}`;
  }

  function entry() {
    if (state.closed_at) return `<section class="card pad measure"><h3>已结束 · ${state.count} / 21 次</h3>
      <p class="muted">${stamp(state.closed_at)} · 仅统计已确认读数</p>
      ${B("查看复核单","ListChecks","primary","luxSheet")}
      ${state.target?B("继续本轮记录","RefreshCw","white","luxResume",busy?"disabled":""):""}
      ${error?`<p class="lux-error" role="alert">${escape(error)}</p>`:""}</section>`;
    if (!state.target) return `<section class="card pad measure"><h3 class="flex">${I("CircleCheck")}已记录 21 / 21 次</h3>
      <p class="muted">可按角度核对原始记录，查看本轮与上轮示例的差异。</p>
      ${B("查看对比复盘","GitCompareArrows","primary","review")}
      ${error?`<p class="lux-error" role="alert">${escape(error)}</p>`:""}</section>`;
    const pending = state.pending;
    const label = pending ? sources[pending.source]+" · 待核对" : "录入照度";
    const working = {capture:"松果单次拍摄与同图识别中…",sample:"载入测试卡…",confirm:"正在保存…",
      discard:"正在取消…",pair:"正在核对…",pin:"正在留图…",finish:"正在结束…"};
    return `<section class="card pad measure lux-entry" aria-busy="${!!busy}">
      <div class="between wrap"><h3>${label}</h3><span class="tag">${slot(state.target)}</span></div>
      ${pending ? checkFields(pending) :
        `${humanField()}<div class="lux-camera">
          ${state.wifi?B("开始实时预览","Camera","primary","luxLive",'id="lux-wifi-shot" '+(busy?"disabled":"")):
            state.pineacam?B("松果拍照识别","Camera","primary","luxCapture",'id="lux-usb-shot" '+(busy?"disabled":"")):""}
          <div class="between wrap">${B(window.labDemo?"演示说明":state.wifi?"Wi-Fi 连接说明":state.pineacam?"USB 连接说明":"连接松果摄像头",state.pineacam||window.labDemo?"Info":"Camera","link","luxDevice",'aria-haspopup="dialog"')}
          ${B("试用测试卡","Image","link","luxSample",busy?"disabled":"")}</div>
          </div>`}
      <p id="lux-validation" class="lux-error" ${draft.trim() && !numberText()?"":"hidden"}>请只填写一个非负数，单位为 lx。</p>
      ${busy ? `<p class="sub" role="status">${working[busy]}</p>` : ""}
      ${error ? `<p class="lux-error" role="alert">${escape(error)}</p>` : ""}
      <div class="flex">${pending?B(pairing?"返回":"取消本次","","white",pairing?"luxPairBack":"luxDiscard",busy?"disabled":""):""}
        ${B(pairing?"对照读数":"确认记录","Check",pending?"primary":"ghost",pairing?"luxPair":"luxConfirm",'id="lux-confirm" '+(busy||!valid()?"disabled":""))}</div>
      ${pending && !pairing && enhanced()?B("仅留关键帧，不计读数","Bookmark","link","luxPin",busy?"disabled":""):""}
    </section>`;
  }

  function controls() {
    if (!enhanced()) return '<p class="sub">当前服务为旧版本，重启新版服务后可使用双源复核。</p>';
    return state.closed_at ? "" : B("结束复核","ListChecks","white","luxSheet",busy?"disabled":"");
  }

  // 浏览刻度只切换显示的均值，录入表单始终对应服务端下发的目标。
  function dial(index) {
    const value = format(means()[index]);
    const dialPoint = a => [250+Math.sin(a*Math.PI/180)*183,250-Math.cos(a*Math.PI/180)*183];
    return `    <div class="orbital">
      <div id="disc" role="slider" tabindex="0" aria-label="浏览各角度均值，拖动或用方向键切换" aria-valuemin="0" aria-valuemax="90" aria-valuenow="${index*15}" aria-valuetext="${index*15}°，${value} lx">
        <div class="rim">
          <div class="crystal"></div>
          <div class="crown"></div>
          <div class="face"></div>
          <div class="centerPlate"></div>
          <svg viewBox="0 0 500 500" id="graduation"><defs><linearGradient id="spectrum" x2="1" y2=".35"><stop stop-color="#8c76f8"/><stop offset=".35" stop-color="#5ad4ff"/><stop offset=".72" stop-color="#7792fe"/><stop offset="1" stop-color="#8854fc"/></linearGradient></defs>
    <path d="M90.9 409.1A225 225 0 1 1 409.1 409.1" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path id="sweep" d="M90.9 409.1A225 225 0 1 1 409.1 409.1" stroke="url(#spectrum)" pathLength="270" stroke-dasharray="270" stroke-dashoffset="${270-index*45}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${series(91,i=>`<path transform="rotate(${i*3-135} 250 250)" d="M250 35v${i%15===0?16:i%5===0?12:6.8}" stroke="${i%15===0?'#535e86':i%5===0?'#7885ad':'#9fa9c5'}" stroke-width="${i%15===0?2.3:1.32}" stroke-linecap="round"/>`)}
    ${series(7,i=>{let [x,y]=dialPoint(i*45-135);return `<text text-anchor="middle" dominant-baseline="central" x="${x}" y="${y}" class="${i===index?'selected':''}">${i*15}°</text>`})}</svg>
          <div class="lenslight"></div>
          <div id="pointer" style="transform:rotate(${index*45-135}deg)"><div class="gem"></div></div>
        </div>
        <div class="readout">
          <div class="mean-label">${I("Sun")}<span>平均照度</span></div>
          <div class="dial-reading"><span id="dial-value">${value}</span><span class="dial-unit">lx</span></div>
          <strong id="dial-angle">${index*15}°</strong>
        </div>
        <div class="grip">${I("ChevronLeft")}拖动浏览${I("ChevronRight")}</div>
      </div>
    </div>`;
  }

  function showAngle(index) {
    const data = means(), angle = index*15;
    const value = data[index]==null ? "—" : format(data[index]);
    $("disc").setAttribute("aria-valuenow",angle);
    $("disc").setAttribute("aria-valuetext",angle+"°，"+(data[index]==null?"暂无读数":value+" lx"));
    $("pointer").style.transform = `rotate(${index*45-135}deg)`;
    $("sweep").setAttribute("stroke-dashoffset",270-index*45);
    $("graduation").querySelectorAll("text").forEach((el,i)=>el.classList.toggle("selected",index===i));
    $("dial-value").textContent = value;
    $("dial-value").style.fontSize = Math.min(21.7,65/value.length)+"cqw";
    $("dial-angle").textContent = angle+"°";
    $("dial-track").querySelectorAll("button").forEach((el,i)=>el.setAttribute("aria-pressed",index===i));
    const detail = $("dial-detail");
    detail.dataset.go = "luxGroup"+index;
    detail.disabled = data[index]==null;
    detail.textContent = angle+"° · "+(detail.disabled?"暂无读数":"查看读数");
  }

  function bindDial() {
    const disc = $("disc");
    if (!disc) return;
    showAngle(means().length-1);
    disc.onkeydown = e => {
      const i = Number(disc.getAttribute("aria-valuenow"))/15;
      const next = {ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1,Home:0,End:6}[e.key];
      if (next==null) return;
      e.preventDefault();
      e.stopPropagation();
      showAngle(Math.max(0,Math.min(6,next)));
    };
    disc.onpointermove = e => {
      const rect = disc.getBoundingClientRect();
      const x = (e.clientX-rect.left)/rect.width, y = (e.clientY-rect.top)/rect.height;
      disc.style.setProperty("--mx",x*100+"%");
      disc.style.setProperty("--my",y*100+"%");
      if (!disc.hasPointerCapture(e.pointerId) || Math.hypot(x-.5,y-.5)<.1) return;
      const degrees = Math.atan2(x-.5,.5-y)*180/Math.PI;
      if (Math.abs(degrees)<=154) showAngle(Math.round(degrees/45)+3);
    };
    disc.onpointerdown = e => {
      if (!e.isPrimary || e.button!==0) return;
      disc.setPointerCapture(e.pointerId);
      disc.onpointermove(e);
    };
  }

  function bench() {
    const last = means().length-1;
    const tool = (name,label,icon,key) => B(`<span class="tool-icon ${name}">${I(icon)}</span>${label}`,"","",key);
    const example = !state.closed_at && state.target && !state.pending;
    return `<section class="lux-bench ${state.pending&&!state.closed_at?"lux-reviewing":""}">
      <div class="lux-stage">
        ${monitor()}${dial(last)}
        <div class="lux-deck">
          <div class="paper rear"></div><div class="paper middle"></div><div class="paper near"></div>
          <div class="lux-sheet">
            ${example?'<div class="lux-example"><img src="sample-meter.png" alt="光学装置示意"><span>'+I("Camera",14)+' 示例图片</span></div>':""}
            ${entry()}
          </div>
        </div>
      </div>
      <div class="toolsbar" role="group" aria-label="记录工具">
        ${example&&enhanced()?tool("mic","语音记录","Mic","luxVoice"):tool("mic","语音提问","Mic","rsVoice")}
        ${tool("cam",window.labDemo?"演示说明":"拍照采集","Camera","luxDevice")}
        ${tool("pen","添加备注","NotebookPen","rsNote")}
        ${window.labAI?tool("ai","AI 助手","Sparkles","aiTalk"):tool("ai","记录助手","Sparkles","rsAskField")}
      </div>
      <div class="lux-player">
        ${B("","Play","dial-play","luxPlay",'aria-label="播放实验记录"')}
        <div class="player-name"><b>实验回放</b><small>已记录 ${state.count} / 21 次</small></div>
        <div id="dial-track" style="--extent:${100*last/6}%">${series(7,i=>B(i*15+"°","",i<=last?"measured":"","luxDial"+i,'aria-pressed="'+(last===i)+'"'))}</div>
        ${B("查看读数","","link","luxGroup"+last,'id="dial-detail"')}
        ${B("","List","iconbtn","luxHistory",'aria-label="查看全部角度"')}
      </div>
      <div class="twocol">
        <div class="stack"><div id="lux-graph">${plot()}</div>${recent()}</div>
        <div class="stack">${guide()}${controls()}${research.assistant()}</div>
      </div>
    </section>`;
  }

  function simple() {
    return `<div class="stack">${guide(true)}${monitor()}${entry()}${research.assistant()}${controls()}${recent()}${link("查看详细数据","pro")}</div>`;
  }

  function touch() {
    return `<div class="stack">${guide(true)}<div class="twocol lux-touch"><div class="stack">${entry()}${research.quick()}${controls()}</div><div class="stack">
      ${monitor()}${research.assistant(true)}${recent()}
      <div class="between">${B("自定义面板","SlidersHorizontal","white","builder")}${link("查看曲线","pro")}</div></div></div></div>`;
  }

  function history() {
    return `<div class="lux-history"><div class="lux-line sub"><span>角度</span><span>上轮示例</span><span>本轮均值</span><span>读数</span></div>
      ${previous.map((value,i) => {
        const mean = means()[i], n = i<4?3:group(i*15).length;
        return `<button class="lux-line" data-go="luxGroup${i}" ${n?"":"disabled"}><b>${i*15}°</b>
          <span>${value} lx</span><b class="green">${mean==null?"—":format(mean)+" lx"}</b>
          <span>${n} / 3 ${n?I("ChevronRight",14):""}</span></button>`;
      }).join("")}</div><p class="sub lux-foot">每组最多 3 次。点选角度可查看已有读数与来源。</p>`;
  }

  function review() {
    return header("对比复盘","偏振片透射照度测量　 /　OP–024　 /　本轮与上轮示例",
      (enhanced()?B("复核单","ListChecks","white","luxSheet"):"")+B("进入工作台","ArrowUpRight","primary","p0"))+
      `<div class="twocol"><div class="stack">${plot()}${recent()}</div>
        <section class="card pad"><div class="between"><h3>按角度核对</h3>${badge(state.count+" / 21 次")}</div>${history()}</section></div>`;
  }

  function showGroup(i,repeat) {
    const angle = 15*i, data = group(angle);
    const r = data.find(item => item.params.repeat===repeat) || data.at(-1);
    const title = `${angle}° · 均值 ${format(means()[i])} lx`;
    const controls = `<div class="between wrap lux-foot">${B("全部角度","ArrowLeft","link","luxHistory")}
      ${B("进入光学工作台","ArrowUpRight","link","p0")}</div>`;
    if (!r) return dialog(title,`<div class="configNote">示例仅提供本组 3 次测量的均值，没有逐次读数或原图。</div>${controls}`);
    const tabs = data.map(row => `<button class="${row===r?"selected":""}" data-go="luxGroup${i}r${row.params.repeat}">
      <span>第 ${row.params.repeat} 次 · ${origin(row)}</span><b>${row.params.value} lx</b></button>`).join("");
    const candidate = r.ocr_candidates?.value;
    const label = candidate==null ? "手工核对" : candidate===r.params.value ? "已核对" : "已人工修正";
    const evidence = r.photo_attachment ? `<div class="lux-evidence">
      ${photo(r,"luxOriginal"+r.event_id)}
      <div class="stack"><div class="between">${badge(sources[r.source])}<span class="sub">${r.event_id}</span></div>
        ${recognition(r)}${compare(r)}<div><span class="sub">确认读数 · ${label}</span><h2 class="green">${r.params.value} lx</h2></div>
        ${r.review_note?`<p class="sub">依据 · ${escape(r.review_note)}</p>`:""}
        <p class="sub">${r.source==="pineacam_sample"?"测试卡 · 松果识别结果回放":"松果实拍 · 照片与识别记录关联保存"}</p>
      </div></div>` : `<p class="configNote">${r.source==="example"?"示例读数，未提供原图。":origin(r)+"录入，未附照片。"}</p>`;
    dialog(title,`<div class="lux-tabs">${tabs}</div>${evidence}${controls}`,730);
  }

  const checks = {match:"两路一致", conflict:"两路有分歧", unread:"画面未读清", single:"单路读数"};
  const playlist = () => framesOnly ? frames() : timeline();

  function stopPlayer() {
    clearInterval(player);
    player = null;
  }

  function drawFrame() {
    const list = playlist(), r = list[position], p = r.params;
    const all = timeline(), counted = all.slice(0,all.indexOf(r)+1).filter(accepted);
    const values = means(counted), max = Math.max(800,...values);
    const points = values.map((v,i) => [9+i*44,72-62*v/max]);
    const mean = values[p.angle/15], img = r.photo_attachment;
    const evidence = img ? `<button class="lux-still" data-go="luxEnlarge" aria-label="放大原图">
      <img alt="${origin(r)}原图" src="${asset(r)}"><span>${I("Maximize2",15)} 原图</span></button>` :
      `<div class="lux-still"><div>${I("NotebookPen",32)}<h2>${outcome(r)}</h2>
        ${r.source==="example"?"示例未提供原图":"此条未附照片"}</div></div>`;
    $("lux-scene").innerHTML = `<div>${evidence}
      <div class="lux-curve"><svg viewBox="0 0 282 82" aria-hidden="true">
        <path d="M9 10 H273 M9 41 H273 M9 72 H273" stroke="#31746c" stroke-dasharray="4 4"/>
        <polyline points="${points.join(" ")}" fill="none" stroke="#6fe5bf" stroke-width="2.5"/>
        ${points.map(([x,y],i)=>dot(x,y,"#adfadc",i===values.length-1?4.5:2.5)).join("")}</svg>
        <div>截至此条 · ${12+counted.length} / 21<b>${p.angle}° 均值 ${mean==null?"—":format(mean)+" lx"}</b></div>
      </div></div>
      <div class="lux-detail"><div class="between wrap">${badge(origin(r))}<span class="sub">${r.event_id||"示例读数"}</span></div>
        <h3>${slot(p)}</h3>
        ${img&&p.reported_text?compare(r)+`<p class="sub">画面原文　${escape(img.ocr_text || r.raw_text)}</p>`:img?recognition(r):""}
        ${p.reported_text?`<p class="sub">${humanName(r)}原文　${escape(p.reported_text)}</p>`:""}
        <div class="lux-result ${r.check==="conflict"?"different":""}">
          <span>${r.check==="conflict"&&accepted(r)?"分歧已复核":checks[r.check] || "示例"} · ${accepted(r)?"计入均值":"未计入均值"}</span>
          <h2>${outcome(r)}</h2>
          ${r.review_note&&!p.frame_only?`<p>复核依据　${escape(r.review_note)}</p>`:""}
        </div>
        <div class="sub">${r.recorded_at?"写入　"+stamp(r.recorded_at):"仅提供数值"}
          ${r.reviewed_at?"<br>复核　"+stamp(r.reviewed_at):""}</div>
        ${pendingRow(r)?link(state.closed_at?"查看待核对项":"回到工作台核对","p0"):""}
      </div>`;
    // Draw the device's actual OCR polygons in the original image coordinate system.
    const image = $("lux-scene").querySelector("img");
    if (image && img.ocr_lines?.length) {
      const outline = () => {
        const polygons = img.ocr_lines.map(line=>line?.polygon).filter(poly=>Array.isArray(poly) &&
          poly.length>=3 && poly.every(pt=>Array.isArray(pt) && pt.length===2 && pt.every(Number.isFinite)));
        if (image.naturalWidth && polygons.length) image.insertAdjacentHTML("afterend",
          `<svg viewBox="0 0 ${image.naturalWidth} ${image.naturalHeight}" aria-hidden="true">
          ${polygons.map(poly=>`<polygon points="${poly.join(" ")}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>`);
      };
      if (image.complete) outline();
      else image.onload = outline;
    }
    if (position===list.length-1) stopPlayer();
    $("lux-scrub").value = position;
    $("lux-index").textContent = `${position+1} / ${list.length}`;
    $("lux-back").disabled = !position;
    $("lux-forward").disabled = position===list.length-1;
    $("lux-toggle").textContent = player?"暂停":position===list.length-1?"重播":"播放";
  }

  function togglePlayer() {
    if (player) stopPlayer();
    else {
      if (position===playlist().length-1) position = 0;
      player = setInterval(() => {
        if (!$("menu").open || !$("lux-scene")) return stopPlayer();
        position++;
        drawFrame();
      },2400);
    }
    drawFrame();
  }

  function replay(index,photos=false,play=false) {
    stopPlayer();
    framesOnly = photos;
    position = index;
    const n = playlist().length;
    dialog(photos?"照片关键帧":"实验回放",`<div class="lux-player"><div class="between wrap lux-foot">
        <span class="sub">OP-024　按写入顺序逐条回看 · 前四组仅有均值</span>
        ${photos?link("全部记录","luxReplay0"):frames().length?link("只看关键帧","luxFrames"):""}</div>
      <div class="lux-scene" id="lux-scene"></div>
      <div class="flex" ${n===1?"hidden":""}><input id="lux-scrub" aria-label="定位记录" type="range" min="0" max="${n-1}">
        <b id="lux-index"></b></div>
      <div class="between wrap lux-foot">${n===1?B("播放全部记录","GalleryVerticalEnd","ghost","luxPlay"):""}
        <div class="flex" ${n===1?"hidden":""}>
        ${B("上一条","ChevronLeft","white","luxBack",'id="lux-back"')}
        ${B("播放","","primary","luxToggle",'id="lux-toggle"')}
        ${B("下一条","ChevronRight","white","luxForward",'id="lux-forward"')}</div>
        ${enhanced()?B("复核单","ListChecks","link","luxSheet"):""}</div></div>`,880);
    if (play && n>1) togglePlayer();
    else drawFrame();
  }

  function reviewLabel(r) {
    if (r.params.frame_only || r.status==="rejected") return outcome(r);
    if (pendingRow(r)) return r.check==="conflict" ? "有分歧 · 待核对" : "待核对";
    if (r.check==="conflict") return "分歧已复核";
    if (r.check==="unread") return "人工核对原图";
    if (r.ocr_candidates.value!=null && r.ocr_candidates.value!==r.params.value) return "人工修正";
    return r.photo_attachment ? checks[r.check] : "无照片";
  }

  function sheet() {
    const pending = state.pending, closed = state.closed_at, left = 21-state.count;
    const draftChanged = note.trim() || draft.trim()!==(conflict()?"":String(pending?.ocr_candidates.value??""));
    const stats = [["已计入",state.count+" / 21"],["还需确认",left],
      ["待核对照片",pending?1:0],["仅留图",state.timeline.filter(r=>r.params.frame_only).length]];
    const details = state.timeline.map((r,i) => `<button data-go="luxReplay${i+examples.length}" class="lux-audit">
      <span><b>${slot(r.params)}</b><small>${origin(r)} · ${r.event_id}</small></span>
      <span class="${pendingRow(r)?"lux-error":""}">${reviewLabel(r)}</span>
      <b>${accepted(r)?outcome(r):"未计入"}</b>${I("ChevronRight",16)}</button>`).reverse().join("");
    const finish = left?"保留缺项并结束":"确认结束";
    dialog(closed?"本轮复核单":"结束复核",`<p class="sub lux-foot">OP-024　偏振片透射照度测量　·　${closed?stamp(closed)+" 已结束":"记录中"}</p>
      <div class="lux-stats">${stats.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>
      <p class="sub">前 14 次为示例，新增 ${state.readings.length} 次已确认读数，已处理 ${state.readings.filter(r=>r.check==="conflict").length} 处分歧。${pending?"待核对照片包含在还需确认的次数中。":""}</p>
      ${left?`<div class="lux-check different">下一项　${slot(state.target)}。${pending?"待核对照片会保留，未计入均值。":""}
        ${closed?"可继续本轮记录。":"可提前结束，之后可继续。"}
        ${!closed&&draftChanged?"尚未提交的输入不会保存。":""}</div>`:""}
      <div class="between wrap lux-foot"><h3>本轮新增记录</h3>${link("逐条回看","luxReplay0")}</div>
      ${details?`<div class="lux-audits">${details}</div>`:'<p class="sub lux-foot">尚无新增记录。</p>'}
      <p class="sub lux-foot">导出包含各组均值、读数原文、复核依据和照片编号，不包含图片或音频。</p>
      ${error?`<p class="lux-error" role="alert">${escape(error)}</p>`:""}
      <div class="between wrap lux-foot">${B("导出复核单","FileText","ghost","luxDownload")}
        <div class="flex wrap">${!closed?B(pending?"去核对":"返回工作台","","white","p0")+B(finish,"Check","primary","luxFinish"):
          left?B("继续本轮记录","RefreshCw","primary","luxResume"):B("对比复盘","GitCompareArrows","primary","review")}</div></div>`,740);
  }

  function download() {
    const table = (cols, data) => `<table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead>
      <tbody>${data.map(row=>`<tr>${row.map(v=>`<td>${escape(v??"—")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const values = means();
    const doc = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>LabReplay · OP-024 复核单</title>
      <style>body{font:15px/1.6 system-ui;color:#19223e;max-width:1100px;margin:4% auto;padding:0 20px;
        background:radial-gradient(ellipse at left,#e5e4ff,transparent 60%),linear-gradient(115deg,#f7fbff,#ebefff 70%,#ffe9ec) fixed}
      h1,h2{letter-spacing:-.02em}h2{color:#5045be}
      table{width:100%;background:#ffffffcf;border-spacing:0;font-size:14px;border-radius:18px;overflow:hidden;box-shadow:0 12px 30px -16px #4655a332}
      th,td{text-align:left;border-bottom:1px solid #dee3f1;padding:10px;white-space:pre-wrap;overflow-wrap:anywhere}
      th{background:#eeefff}tr{break-inside:avoid}
      @media print{body{background:white}table{box-shadow:none}}</style>
      <h1>LabReplay · 偏振片透射照度测量</h1>
      <p>演示批次 OP-024　${status()}　已计入 ${state.count} / 21 次　还需确认 ${21-state.count} 次
      ${state.closed_at?"　结束于 "+stamp(state.closed_at):""}　导出于 ${stamp(new Date())}</p>
      <h2>各组均值（lx）</h2><p>前 14 次为示例，前四组仅提供均值。60° 前两次为 201 和 203 lx。
      测试卡回放预存的识别结果。仅留图、已取消及待核对的记录不计入均值。</p>
      ${table(["角度","已计入次数","本轮均值","上轮示例"],previous.map((v,i)=>[i*15+"°",i<4?3:group(i*15).length,
        values[i]==null?null:format(values[i]),v]))}
      <h2>新增记录（lx）</h2>
      ${table(["事件与写入时间","位置与来源","人工原文","画面原文 / 候选","计入值","复核与依据","照片编号"],
        state.timeline.map(r=>[r.event_id+"\n"+stamp(r.recorded_at),slot(r.params)+"\n"+origin(r),
          r.params.reported_text?humanName(r)+" · "+r.params.reported_text:null,
          r.photo_attachment?(r.photo_attachment.ocr_text || r.raw_text)+" / "+(r.ocr_candidates.value??"未读清"):null,
          accepted(r)?r.params.value:null,[reviewLabel(r),r.review_note,r.reviewed_at&&stamp(r.reviewed_at)].filter(Boolean).join("\n"),
          r.photo_attachment?.photo_id]))}</html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([doc],{type:"text/html;charset=utf-8"}));
    a.download = `LabReplay-OP-024-${state.closed_at?"复核单":"复核草稿"}.html`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }

  function numberText() {
    const match = /^([0-9]+(?:\.[0-9]+)?)\s*(?:lx|lux|勒克斯)?$/i.exec(draft.trim());
    return match && Number.isFinite(Number(match[1])) ? match[1] : "";
  }
  // 预置的四组均值只供浏览，不能作为单次读数参与统计。
  function summaries() {
    return initial.map((v,i)=>({
      title:i*15+"° · 分组均值", angle:i*15, value:v+" lx", kind:"均值", status:"示例",
      source:"3 次测量", note:"仅提供分组均值，没有单次读数或原图。", target:"luxGroup"+i
    }));
  }

  function evidence() {
    return timeline().map((r,i)=>({
      title:slot(r.params), time:r.recorded_at, value:outcome(r), source:origin(r),
      angle:r.params.angle, reported:r.params.reported_value, detected:r.ocr_candidates?.value,
      pending:pendingRow(r),
      note:[r.params.reported_text,r.photo_attachment?.ocr_text,r.review_note].filter(Boolean).join(" · "),
      status:r.source==="example"?"示例":reviewLabel(r),
      kind:!accepted(r)?"未计入":r.photo_attachment?"关键帧":"读数",
      photo:r.photo_attachment?asset(r):"", target:"luxReplay"+i,
      conflict:r.check==="conflict", included:accepted(r)
    }));
  }

  function dictate(text) {
    const input=$("lux-reading");
    if(!input || busy || (state.pending&&!pairing))return false;
    input.value=text;
    input.dispatchEvent(new Event("input",{bubbles:true}));
    voice=true;
    document.querySelector(".lux-hint").textContent="听写结果，请核对。编辑后按手填保存。";
    return true;
  }
  const valid = () => !!numberText() && (!conflict() || !!note.trim());

  function stopSpeech() {
    const active = speech;
    speech = null;
    active?.abort();
  }

  function listen() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fallback = "请用系统听写输入数字，或直接手填读数。";
    if (!Recognition) return dialog("浏览器不支持听写",`<p class="lux-foot">${fallback}</p>`,450);
    dialog("正在听写",`<p class="lux-foot">请报出一次照度，例如 205 勒克斯。</p>
      ${B("停止听写","","white","close")}`,450);
    const fail = () => {
      if (!speech || !$("menu").open) return;
      stopSpeech();
      dialog("未能完成听写",`<p class="lux-foot">${fallback}</p>`,450);
    };
    try {
      const session = speech = new Recognition();
      session.lang = "zh-CN";
      session.continuous = session.interimResults = false;
      session.onresult = e => {
        if (speech!==session || !$("menu").open) return;
        const text = e.results[0][0].transcript.trim().replace(/[。！]$/,"");
        if (!text || text.length>100) return fail();
        stopSpeech();
        draft = text;
        voice = true;
        error = "";
        render();
        $("lux-reading")?.focus();
      };
      session.onerror = session.onend = () => { if (speech===session) fail(); };
      session.start();
    } catch {
      speech = null;
      dialog("无法启动听写",`<p class="lux-foot">${fallback}</p>`,450);
    }
  }

  async function request(action, frame) {
    const human = action && enhanced() && (["capture","sample","pair"].includes(action) ||
      (action==="confirm" && !state.pending));
    const args = action ? {version:state.version,frame,value:action==="confirm"?numberText():undefined,
      reported:human?draft.trim():undefined, voice:human?voice:undefined,
      note:enhanced()&&action==="confirm"&&state.pending?note.trim():undefined} : undefined;
    if (window.labDemo) return window.labDemo.request(action,args);
    const options = action ? {method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify(args)} : {};
    const response = await fetch("/api/optics"+(action?"/"+action:""),options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "无法读取演示批次");
    return result;
  }

  // Repaint the reading form without reconnecting the camera or losing a pending analysis.
  function refreshReading() {
    const monitor = live && $("lux-monitor");
    render();
    if (monitor && $("lux-monitor")) {
      $("lux-monitor").replaceWith(monitor);
      videoControls(true);
    }
  }

  async function submit(action) {
    if (busy || (["confirm","pair"].includes(action) && !valid())) return;
    if (["sample","capture"].includes(action) && draft.trim() && (!valid() || !enhanced())) {
      $("lux-reading").focus();
      return toast(enhanced()?"请先核对人工读数或清空输入":"请先清空读数，或重启新版服务");
    }
    const frame = action==="capture" && state.wifi && !live?.local ? live?.frame : undefined;
    if (action==="capture" && state.wifi && (!frame || performance.now()-live.at>1500)) {
      return toast("等待新的实时画面后再抓拍");
    }
    busy = action;
    error = "";
    if (action==="finish") stopVideo();
    refreshReading();
    try {
      const next = await request(action,frame);
      setState(next);
      research.updated();
      if (action==="confirm") toast(`已确认第 ${next.count} 次读数 · ${next.readings.at(-1).params.value} lx`);
      if (action==="pin") toast("已保留关键帧，本组读数不变");
      if (action==="discard") toast("已取消，照片保留在回放中");
      if (action==="resume") route("p0");
    } catch (err) {
      error = err instanceof TypeError ? "连接中断，请刷新核对本次记录。未自动重试。" : err.message;
    } finally {
      busy = "";
      refreshReading();
      if (action==="finish") sheet();
    }
  }

  function handle(p) {
    if (/^luxDial[0-6]$/.test(p)) return showAngle(Number(p.at(-1)));
    if (p==="luxPlot") return stopVideo();
    if (p==="luxStopAI") return stopAnalysis();
    if (busy) return;
    if (p==="luxOnce" || p==="luxAuto") return authorizeAnalysis(p==="luxAuto");
    if (p==="luxMemo" && live?.result) {
      const {time,text} = live.result;
      const note = `AI 画面分析（${time}，待核对） ${text.replace(/\s+/g," ")}`;
      research.recordDialog("备注",note.slice(0,320));
      if (note.length>320) toast("备注已截至 320 字，请核对后保存。");
      return;
    }
    if (p==="luxCheckFrame" && live?.result) {
      const {time,still} = live.result;
      dialog(time+" 分析画面",'<canvas id="lux-zoom"></canvas>',980);
      const zoom = $("lux-zoom");
      zoom.width = still.width;
      zoom.height = still.height;
      zoom.getContext("2d").drawImage(still,0,0);
      return;
    }
    if (p==="luxAI" && state.pending && !pairing) return window.labAI.open("lux",state.pending.event_id);
    if (p==="luxDevice") return deviceDialog();
    if (p==="luxLocate") {
      $("menu").close();
      return $("lux-usb-shot")?.focus();
    }
    if (p==="luxLive" || p==="luxLocal") {
      if ($("menu").open) $("menu").close();
      return startVideo(p==="luxLocal");
    }
    if (p==="luxExpand") return document.fullscreenElement ? document.exitFullscreen() :
      $("lux-feed").requestFullscreen().catch(()=>toast("当前窗口不支持全屏"));
    if (p==="luxPop") {
      const popup = window.open("/#live","LabReplayMonitor","popup,width=1320,height=900");
      if (popup) { stopVideo(); popup.focus(); }
      else toast("请允许本机工作台打开独立窗口");
      return;
    }
    if (p==="luxVoice" && window.labAI) return window.labAI.open("dictate");
    if (p==="luxVoice" || p==="luxBrowserVoice") return dialog("单次语音听写",`<p class="lux-foot">点击开始后才会使用麦克风。
      浏览器可能将音频发送给其语音服务。LabReplay 只保留提交的文字，不存录音。</p>
      <div class="flex lux-foot">${B("开始听写","Mic","primary","luxListen")}${B("取消","","white","close")}</div>`,460);
    if (p==="luxListen") return listen();
    if (p==="luxPairStart" || p==="luxPairBack") {
      pairing = p==="luxPairStart";
      voice = false;
      error = "";
      draft = pairing?"":String(state.pending.ocr_candidates.value??"");
      render();
      return $("lux-reading").focus();
    }
    if (p==="luxHuman" || p==="luxVisual") {
      const r = state.pending;
      $("lux-reading").value = String(p==="luxHuman"?r.params.reported_value:r.ocr_candidates.value);
      $("lux-reading").dispatchEvent(new Event("input",{bubbles:true}));
      return $("lux-note").focus();
    }
    if (p==="luxToggle") return togglePlayer();
    stopPlayer();
    if (p==="luxPlay") return replay(0,false,true);
    if (p==="luxFrames") return replay(frames().length-1,true);
    if (p==="luxReturn") return replay(position,framesOnly);
    if (p==="luxEnlarge") {
      const r = playlist()[position];
      return dialog(origin(r)+" · "+slot(r.params),photo(r)+B("返回回放","ArrowLeft","link","luxReturn"),1040);
    }
    if (/^luxReplay\d+$/.test(p)) return replay(Number(p.slice("luxReplay".length)));
    if (p==="luxBack" || p==="luxForward") {
      position += p==="luxBack"?-1:1;
      return drawFrame();
    }
    if (p==="luxSheet") return sheet();
    if (p==="luxDownload") return download();
    if (p==="luxHistory") return dialog("光学读数 · "+state.count+" / 21 次",history());
    if (p.startsWith("luxOriginal")) {
      const id = p.slice("luxOriginal".length);
      const r = id ? state.readings.find(item => item.event_id===id) : state.pending;
      const back = id ? B("返回读数","ArrowLeft","link",`luxGroup${r.params.angle/15}r${r.params.repeat}`) : "";
      return dialog(sources[r.source]+" · "+slot(r.params),photo(r)+back,1040);
    }
    const match = /^luxGroup([0-6])(?:r([123]))?$/.exec(p);
    if (match) return showGroup(+match[1],+match[2]);
    return submit(p.slice(3).toLowerCase());
  }

  new MutationObserver(()=>{
    if (live && !live.canvas.isConnected) stopVideo();
  }).observe($("app"),{childList:true});
  window.addEventListener("pagehide",()=>stopVideo());
  $("menu").addEventListener("close",() => {
    if (!$("menu").open) {
      if ($("lux-approve") || $("lux-zoom")) $("menu").replaceChildren();
      stopSpeech();
      stopPlayer();
    }
  });
  document.addEventListener("visibilitychange",() => {
    if (!document.hidden) return;
    stopVideo("窗口已切到后台，预览已暂停。");
    if (speech) {
      stopSpeech();
      $("menu").close();
    }
    if (player) {
      stopPlayer();
      if ($("lux-toggle")) $("lux-toggle").textContent = "播放";
    }
  });
  document.addEventListener("input",e => {
    const {id,value} = e.target;
    if (id==="lux-scrub") {
      position = Number(value);
      stopPlayer();
      return drawFrame();
    }
    if (id==="lux-note") note = value;
    else if (id==="lux-reading") {
      draft = value;
      if (voice) {
        voice = false;
        document.querySelector(".lux-hint").textContent = "已编辑，将按手填保存。";
      }
      $("lux-validation").hidden = !draft.trim() || !!numberText();
      if (conflict()) {
        const r = state.pending, number = numberText();
        document.querySelectorAll(".lux-pair button").forEach(b=>{
          const candidate = b.dataset.go==="luxHuman"?r.params.reported_value:r.ocr_candidates.value;
          b.setAttribute("aria-pressed",String(!!number && Number(number)===candidate));
        });
      }
    } else return;
    $("lux-confirm").disabled = !valid();
  });
  document.addEventListener("keydown",e => {
    if (e.target.matches?.(".lux-point") && ["Enter"," "].includes(e.key)) {
      e.preventDefault();
      handle(e.target.dataset.go);
    }
  });

  async function start() {
    try {
      setState(await request());
      // Earlier local preview servers serve the same static files without AI routes.
      if (!window.labDemo) try {
        const health = await (await fetch("/api/health")).json();
        if (health.ai_settings) await import("/ai-settings.js");
      } catch { toast("AI 设置加载失败，仍可使用本地工作台"); }
      if (state.wifi && location.hash==="#live") {
        route("p0");
        if (document.hidden) document.addEventListener("visibilitychange",()=>{ if (page==="pro"&&project===0) startVideo(); },{once:true});
        else startVideo();
      } else {
        render();
        if (location.hash==="#ai") window.labAI?.open("settings");
      }
    } catch (err) {
      $("app").textContent = window.labDemo ? "无法打开演示，请允许浏览器使用站点存储后刷新。" : "无法打开实验总览，请检查本地服务并刷新页面。";
      console.error(err);
    }
  }

  return {start, route:handle, count:()=>state.count, previous, means, axis, status, source,
    header:headerText, mini:()=>means().map(v => 47-40*v/Math.max(800,...means())),
    point, marker, progress, cameraButton, bench, bindDial, simple, touch, review, summaries, evidence, history, dictate,
    monitor, stopAnalysis, loadVision, pending:()=>state.pending,
    summary:()=>({angle:rows().at(-1).params.angle, values:group(rows().at(-1).params.angle).map(r=>r.params.value)})};
})();

optics.start();
