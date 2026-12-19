const {test} = require('node:test')
const assert = require('node:assert/strict')
const {randomUUID} = require('node:crypto')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')

const source = readFileSync(join(__dirname, '../labreplay/static/overview.js'), 'utf8')

function workbench(storage = new Map(), session) {
  const elements = {app: {addEventListener() {}}, menu: {close() {}}, 'rs-answer': {}}
  const document = {
    addEventListener() {},
    querySelector: () => null,
    getElementById: id => elements[id],
    querySelectorAll: selector => selector === '#menu .rs-data' ? elements.values : []
  }
  const context = vm.createContext({
    document, window: {addEventListener() {}}, location: {hash: ''},
    crypto: {randomUUID}, clearInterval,
    localStorage: {getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v)}
  })
  if (session) {
    context.sessionStorage = {getItem: k => session.get(k) ?? null, setItem: (k, v) => session.set(k, v)}
    elements['sample-card'] = {textContent: readFileSync(join(__dirname, '../labreplay/fixtures/205-lux.json'), 'utf8')}
    vm.runInContext(readFileSync(join(__dirname, '../labreplay/static/public-demo.js'), 'utf8'), context)
  }
  vm.runInContext(source, context)
  const research = vm.runInContext('render=route=toast=()=>{}; research', context)
  return {research, elements, context}
}

test('公开版离线启动，读数、备注与测试卡按标签页隔离', async () => {
  const local = new Map(), tab = new Map()
  const {context, research, elements} = workbench(local, tab)
  context.MutationObserver = class { observe() {} }
  elements.menu.addEventListener = () => {}
  const calls = []
  context.fetch = url => { calls.push(url); throw new Error('禁止访问服务') }
  await vm.runInContext(readFileSync(join(__dirname, '../labreplay/static/optics.js'), 'utf8'), context)
  assert.equal(vm.runInContext('optics.count()', context), 14)
  assert.deepEqual(calls, [])
  assert.equal(context.window.labAI, undefined)
  elements.values = [{value: '仅当前访客'}]
  research.action('rsSave备注')
  const {request} = context.window.labDemo
  const sample = request('sample', {version: 0, reported: '250 lx'})
  assert.equal(sample.pending.check, 'conflict')
  assert.equal(sample.pending.photo_attachment.ocr_text, '205LUX')
  assert.throws(() => request('confirm', {version: 1, value: '205'}), /复核依据/)
  const saved = request('confirm', {version: 1, value: '205', note: '核对卡片'})
  assert.equal(saved.count, 15)
  assert.equal(saved.target.angle, 75)
  assert.equal(saved.readings[0].params.value, 205)
  await vm.runInContext('optics.start()', context)
  assert.match(research.browser(), /src="205-lux.jpg"/)
  assert.equal(vm.runInContext('optics.means().at(-1)', context), 203)
  for (const [key, value] of Object.entries({
    prompt: '观鸟', name: '本次调查', fields: '鸟种、数量', steps: '观察', hand: 'left', seconds: '30', silent: ''
  })) elements['rs-' + key] = {value}
  research.action('voiceCheck')
  research.action('voiceApply')
  const refreshed = workbench(local, tab)
  assert.equal(refreshed.context.window.labDemo.request().count, 15)
  assert.match(refreshed.research.saved(), /本次调查/)
  const other = workbench(local, new Map())
  assert.equal(other.research.saved(), '')
  assert.equal(other.context.window.labDemo.request().count, 14)
  assert.equal(local.size, 0)
  assert.match(tab.get('labreplay.research.v1'), /仅当前访客/)
})

test('公开版首页与实验工作台只链接到松果无线工作台，不打开电脑摄像头', async () => {
  const {context, elements} = workbench(new Map(), new Map())
  context.MutationObserver = class { observe() {} }
  elements.menu.addEventListener = () => {}
  context.dialog = (_, content) => { elements.menu.innerHTML = content }
  const calls = []
  context.fetch = url => calls.push(url)
  context.navigator = {mediaDevices: {getUserMedia: () => calls.push('camera')}}
  await vm.runInContext(readFileSync(join(__dirname, '../labreplay/static/optics.js'), 'utf8'), context)
  const home = vm.runInContext('home()', context)
  const header = vm.runInContext("page='pro'; workHead()", context)
  const optics = vm.runInContext('optics', context)
  optics.route('luxDevice')
  for (const html of [home, header, elements.menu.innerHTML]) {
    assert.ok(html.includes('href="http://127.0.0.1:8772/#pro" target="_blank" rel="noopener noreferrer"'))
    assert.match(html, /连接松果摄像头/)
    assert.doesNotMatch(html, /本机预览|电脑摄像头|luxLocal|#live|松果设备连接已关闭/)
  }
  assert.match(elements.menu.innerHTML, /开始实时预览/)
  assert.equal(optics.monitor(), '')
  await optics.route('luxLocal')
  await optics.route('luxLive')
  assert.deepEqual(calls, [])
})

test('公开演示支持先看卡再补录、仅留图、取消、继续和手填', () => {
  const {request} = workbench(new Map(), new Map()).context.window.labDemo
  const update = (action, args) => request(action, {version: request().version, ...args})
  update('sample')
  assert.equal(update('pair', {reported: '205', voice: true}).pending.check, 'match')
  assert.equal(update('pin').count, 14)
  update('sample')
  assert.equal(update('discard').count, 14)
  update('finish')
  assert.throws(() => update('sample'), /恢复/)
  update('resume')
  for (let n = 15; n <= 21; n++) {
    assert.equal(update('confirm', {value: '0', reported: '0'}).count, n)
  }
  assert.equal(request().target, null)
  assert.equal(request().timeline.length, 9)
  assert.throws(() => update('sample'), /21/)
})

test('刻盘浏览只切换显示，保留当前目标、输入草稿和未提交的复核状态', async () => {
  const tab = new Map()
  const {context, elements} = workbench(new Map(), tab)
  context.MutationObserver = class { observe() {} }
  elements.menu.addEventListener = () => {}
  await vm.runInContext(readFileSync(join(__dirname, '../labreplay/static/optics.js'), 'utf8'), context)
  const optics = vm.runInContext("page='pro'; optics", context)
  const bench = optics.bench()
  assert.match(bench, /id="dial-value">202</)
  assert.match(bench, /示例图片/)
  assert.match(bench, /60° · 第 3 次/)
  const reading = elements['lux-reading'] = {value: '250'}
  const value = elements['dial-value'] = {style: {}}
  const detail = elements['dial-detail'] = {dataset: {}}
  elements['dial-angle'] = {}
  elements.pointer = {style: {}}
  elements.disc = elements.sweep = {setAttribute() {}}
  elements.graduation = elements['dial-track'] = {querySelectorAll: () => []}
  optics.route('luxDial3')
  assert.equal(value.textContent, '399')
  assert.equal(detail.dataset.go, 'luxGroup3')
  optics.route('luxDial6')
  assert.equal(value.textContent, '—')
  assert.equal(detail.disabled, true)
  assert.equal(reading.value, '250')
  assert.equal(tab.size, 0)
  const {request} = context.window.labDemo
  request('sample', {version: 0, reported: '250 lx'})
  await optics.start()
  const pending = optics.bench()
  assert.doesNotMatch(pending, /示例图片/)
  assert.match(pending, /id="lux-note"/)
  assert.match(pending, /id="lux-confirm" disabled/)
  optics.route('luxDial0')
  assert.equal(request().pending.check, 'conflict')
  assert.equal(request().target.angle, 60)
  assert.equal(optics.count(), 14)
})

test('回放和档案共享浏览收藏，预置均值与照片来源分开，浏览不写回实验', async () => {
  const local = new Map(), tab = new Map()
  const {context, research, elements} = workbench(local, tab)
  context.MutationObserver = class { observe() {} }
  elements.menu.addEventListener = () => {}
  const {request} = context.window.labDemo
  request('sample', {version: 0, reported: '250 lx'})
  request('confirm', {version: 1, value: '205', note: '核过原图 <原文>'})
  const saved = [...tab]
  await vm.runInContext(readFileSync(join(__dirname, '../labreplay/static/optics.js'), 'utf8'), context)
  const replay = vm.runInContext("page='replay'; research.browser()", context)
  assert.match(replay, /src="205-lux.jpg"/)
  assert.match(replay, /核过原图 &lt;原文&gt;/)
  assert.match(replay, /分歧已复核/)
  assert.match(replay, /60° · 第 3 次/)
  const list = elements['rs-list'] = {}
  research.action('rsStar0')
  vm.runInContext("page='archive'", context)
  research.action('rsFilter已收藏')
  assert.match(list.innerHTML, /data-go="luxReplay2"/)
  assert.doesNotMatch(list.innerHTML, /分组均值/)
  research.action('rsFilter均值')
  assert.equal(list.innerHTML.match(/分组均值/g).length, 4)
  assert.match(list.innerHTML, /data-go="luxGroup0"/)
  assert.doesNotMatch(list.innerHTML, /<img/)
  assert.equal(vm.runInContext('optics.means().at(-1)', context), 203)
  assert.equal(vm.runInContext('optics.count()', context), 15)
  assert.deepEqual([...tab], saved)
  assert.equal(local.size, 0)
})

test('工作台预览提取字段、计时和惯用手，转义课题内容', () => {
  const {research, elements} = workbench()
  elements['rs-prompt'] = {value: '观察鸟类，字段为鸟种、数量、数量。左手，计时 30 秒。<b>标记</b>'}
  research.action('voiceCheck')
  const preview = research.design()
  assert.match(preview, /鸟种，数量<\/textarea>/)
  assert.match(preview, /左手操作/)
  assert.match(preview, /value="30"/)
  assert.doesNotMatch(preview, /<b>标记<\/b>/)
  elements['rs-prompt'].value = '公园观鸟，记录天气、鸟种和数量，左手操作，计时 20 秒'
  research.action('voiceCheck')
  assert.match(research.design(), /天气，鸟种，数量<\/textarea>/)
})

test('自建课题重载后按课题统计数值，排除编号、异常备注和其他课题', () => {
  const storage = new Map()
  const {research, elements} = workbench(storage)
  for (const [key, value] of Object.entries({
    prompt: '访谈', name: '可用性', fields: '参与者编号、用时', steps: '记录用时',
    hand: 'left', seconds: '30', silent: ''
  })) elements['rs-' + key] = {value}
  research.action('voiceCheck')
  research.action('voiceApply')
  const owner = research.id()
  research.action('rsNextStep')
  assert.match(elements['rs-answer'].textContent, /第 1 条记录/)
  for (const seconds of ['10', '20']) {
    elements.values = [{value: '123'}, {value: seconds}]
    research.action('rsSave记录')
  }
  research.action('rsNextStep')
  assert.match(elements['rs-answer'].textContent, /第 3 条记录/)
  elements.values = [{value: '30'}]
  research.action('rsSave异常')
  research.action('rsNextStep')
  assert.match(elements['rs-answer'].textContent, /先在研究回放中核对/)
  research.select('1')
  elements.values = [{value: '其他课题内容'}]
  research.action('rsSave备注')
  const restored = workbench(storage).research
  restored.restore('analysis/' + owner)
  const report = restored.report()
  assert.match(report, /用时 · 2 项数值，均值 15/)
  assert.doesNotMatch(report, /参与者编号 ·|其他课题内容/)
})

test('语音报数只写草稿，停止后忽略迟到的识别结果', () => {
  const {research, context, elements} = workbench()
  let recognition
  const drafts = []
  context.optics = {dictate: value => drafts.push(value)}
  context.window.SpeechRecognition = class {
    start() { recognition = this }
    abort() {}
  }
  research.action('rsListenask')
  const say = transcript => recognition.onresult({resultIndex: 0, results: [[{transcript}]]})
  say('读数是 250 勒克斯。')
  assert.match(elements['rs-answer'].textContent, /草稿 250/)
  say('停止聆听')
  say('读数是 205')
  assert.deepEqual(drafts, ['250'])
})

async function cameraWorkbench(settings, port = '8773') {
  const {context, elements} = workbench()
  const requests = []
  context.location.port = port
  context.MutationObserver = class { observe() {} }
  elements.menu.addEventListener = () => {}
  context.dialog = (_, content) => { elements.menu.innerHTML = content }
  context.fetch = async url => {
    requests.push(url)
    const state = {readings: [], count: 14, target: {angle: 60, repeat: 3}, ...settings}
    return {ok: true, json: async () => url === '/api/optics' ? state : {}}
  }
  await vm.runInContext(readFileSync(join(__dirname, '../labreplay/static/optics.js'), 'utf8'), context)
  const header = vm.runInContext("page='pro'; workHead()", context)
  vm.runInContext("optics.route('luxDevice')", context)
  assert.deepEqual(requests, ['/api/optics', '/api/health'])
  return {header, dialog: elements.menu.innerHTML, context, elements}
}

test('手动模式展示两种松果入口，打开说明不预览、不拍照', async () => {
  const {header, dialog} = await cameraWorkbench({pineacam: false})
  assert.match(header, /实时视频与 AI/)
  assert.match(dialog, /开启电脑摄像头/)
  for (const port of ['8772', '8770']) {
    assert.ok(dialog.includes(`href="http://127.0.0.1:${port}/#pro" target="_blank"`))
    const occupied = await cameraWorkbench({pineacam: false}, port)
    assert.ok(!occupied.dialog.includes(`:${port}/#pro`))
  }
  assert.doesNotMatch(dialog, /#live|luxCapture/)
})

test('无线入口优先于 USB，待复核时不能从连接说明发起拍照', async () => {
  const wifi = await cameraWorkbench({pineacam: true, wifi: '192.168.1.10'})
  assert.match(wifi.header, /开始实时预览/)
  assert.match(wifi.dialog, /RTSP/)
  const usb = await cameraWorkbench({pineacam: true, pending: {ocr_candidates: {value: 205}}})
  assert.match(usb.header, /USB/)
  assert.match(usb.dialog, /待核对/)
  assert.doesNotMatch(usb.dialog, /luxCapture|luxLocate|luxLive/)
})

async function liveCamera() {
  const {context, elements} = await cameraWorkbench({pineacam: false})
  const optics = vm.runInContext('optics', context)
  const timers = new Map(), calls = []
  const track = {stop() { this.stopped = true }}
  const video = {
    videoWidth: 1280, videoHeight: 720, play: async () => {},
    requestVideoFrameCallback(fn) { this.next = fn }
  }
  const element = () => ({
    dataset: {}, isConnected: true, classList: {add() {}, remove() {}, toggle() {}},
    append() {}, replaceWith() {}, scrollIntoView() {}, removeAttribute() {},
    getContext() { return {drawImage: source => { this.frame = source.frame }} },
    toDataURL() { return 'data:image/jpeg;base64,' + this.frame }
  })
  for (const [, id] of optics.monitor().matchAll(/id="([^"]+)"/g)) elements[id] = element()
  const get = name => elements['lux-' + name]
  get('answer').hidden = true
  elements.menu.close = () => { elements.menu.open = false }
  context.dialog = (_, content) => {
    Object.assign(elements.menu, {open: true, innerHTML: content})
    elements['lux-approve'] = elements['lux-frozen'] = element()
    elements['lux-interval'] = {value: '3'}
  }
  context.document.createElement = tag => tag === 'video' ? video : element()
  Object.assign(context, {
    AbortController, URL, performance: {now: () => video.frame},
    setTimeout(fn, ms) { timers.set(ms, () => { timers.delete(ms); fn() }); return ms },
    clearTimeout(ms) { timers.delete(ms) },
    navigator: {mediaDevices: {async getUserMedia(options) {
      assert.equal(options.audio, false)
      return {getTracks: () => [track], getVideoTracks: () => [track]}
    }}}
  })
  context.window.labAI = {
    vision: async () => ({base_url: 'https://lab.invalid/v1', model: 'test', revision: 'v1'}),
    analyzeFrame: (revision, data, signal) => new Promise(resolve => calls.push({revision, data, signal, resolve}))
  }
  const frame = n => { video.frame = n; video.next() }
  const approve = () => get('approve').onclick({stopPropagation() {}})
  await optics.route('luxLocal')
  frame(1)
  return {optics, get, calls, timers, track, frame, approve, menu: elements.menu, context, elements}
}

test('视频默认只预览，单次确认发送定格的画面，结果仅生成可编辑的备注草稿', async () => {
  const {optics, calls, get, frame, approve, menu, timers} = await liveCamera()
  optics.route('luxAuto')
  assert.match(menu.innerHTML, /lab\.invalid/)
  menu.close()
  optics.route('luxOnce')
  frame(2)
  assert.equal(calls.length, 0)
  approve()
  assert.equal(calls.length, 1)
  assert.equal(calls[0].revision, 'v1')
  assert.equal(calls[0].data, '1')
  calls[0].resolve({text: '205 lx\n<待核对>', ms: 90})
  await new Promise(setImmediate)
  assert.equal(get('answer').hidden, false)
  assert.equal(get('stop-ai').hidden, true)
  assert.deepEqual([...timers.keys()], [6500])
  optics.route('luxMemo')
  assert.match(menu.innerHTML, /AI 画面分析.*205 lx &lt;待核对&gt;/)
  assert.equal(optics.count(), 14)
})

test('定时分析在回复后再取最新帧，停止会取消请求并忽略迟到的结果', async () => {
  const {optics, calls, get, frame, approve, timers} = await liveCamera()
  optics.route('luxAuto')
  approve()
  assert.equal(calls.length, 1)
  assert.equal(timers.has(3000), false)
  calls[0].resolve({text: '第一次', ms: 90})
  await new Promise(setImmediate)
  frame(4)
  timers.get(3000)()
  assert.equal(calls[1].data, '4')
  optics.route('luxStopAI')
  assert.equal(calls[1].signal.aborted, true)
  calls[1].resolve({text: '第二次', ms: 100})
  await new Promise(setImmediate)
  assert.equal(get('observation').textContent, '第一次')
  assert.equal(get('monitor').hidden, false)
  assert.equal(get('sampling').hidden, true)
})

test('摄像头断开会终止分析，重连后需重新授权', async () => {
  const {optics, calls, get, frame, approve, timers, track} = await liveCamera()
  optics.route('luxAuto')
  approve()
  track.onended()
  assert.equal(track.stopped, true)
  assert.equal(calls[0].signal.aborted, true)
  assert.equal(timers.size, 0)
  assert.equal(get('retry').hidden, false)
  await optics.route('luxLocal')
  frame(5)
  assert.equal(get('auto').hidden, false)
  assert.equal(get('answer').hidden, true)
  assert.equal(calls.length, 1)
})

test('实时预览中保存备注，最近记录立即更新，摄像头继续工作', async () => {
  const {context, elements, track, get} = await liveCamera()
  const recent = {}
  context.document.querySelector = selector => selector === '#app .rs-recent' ? recent : null
  elements.values = [{value: 'AI 画面分析（待核对） 205 lx'}]
  const research = vm.runInContext('research', context)
  research.select('1')
  research.action('rsSave备注')
  assert.match(recent.outerHTML, /AI 画面分析.*205 lx/)
  assert.equal(get('monitor').hidden, false)
  assert.ok(!track.stopped)
})
