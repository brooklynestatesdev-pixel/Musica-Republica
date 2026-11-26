const { spawn, execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const WebSocket = require('next/dist/compiled/ws')
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

async function deviceStudioBrowser({ base, cookies, audioPath, trackId, onlyUnsupported = false }) {
  const profile = `${process.cwd()}/generated-artifacts/device-browser-${process.pid}`
  const directory = path.resolve('generated-artifacts/device-studio')
  const chrome = spawn('chromium', ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=9234', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
  let ws, checks = 0
  try {
    let target
    for (let i = 0; i < 60; i++) {
      try { target = await (await fetch('http://127.0.0.1:9234/json/new?about:blank', { method: 'PUT' })).json(); break } catch { await delay(200) }
    }
    if (!target) throw Error('Could not start browser')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) })
    let id = 0; const pending = new Map(), studioRequests = []
    ws.on('message', data => {
      const r = JSON.parse(data), p = pending.get(r.id)
      if (p) { clearTimeout(p.timer); pending.delete(r.id); r.error ? p.reject(Error(r.error.message)) : p.resolve(r.result) }
      if (r.method === 'Network.requestWillBeSent' && r.params.request.url.includes('/api/studio')) studioRequests.push({ url: r.params.request.url, method: r.params.request.method })
    })
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const next = ++id, timer = setTimeout(() => { pending.delete(next); reject(Error(`Browser timed out: ${method}`)) }, 45000)
      pending.set(next, { resolve, reject, timer }); ws.send(JSON.stringify({ id: next, method, params }))
    })
    const evaluate = async expression => {
      const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result?.value
    }
    const wait = async (expression, seconds = 35) => {
      for (let i = 0; i < seconds * 4; i++) { if (await evaluate(expression)) return; await delay(250) }
      const message = await evaluate(`document.querySelector('[role=alert]')?.innerText || document.querySelector('[role=status]')?.innerText || ''`)
      throw Error(`Browser state missing: ${expression}; ${message}; ${await evaluate('document.body.innerText.slice(-1100)')}`)
    }
    const check = (condition, why) => { if (!condition) throw Error(why); checks++; console.log(`PASS ${why}`) }
    const clickButton = text => evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()===${JSON.stringify(text)} || b.textContent.trim().startsWith(${JSON.stringify(text)}))?.click()`)
    const fill = (selector, value) => evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()`)
    const ready = async () => {
      await wait(`!!document.querySelector('#studio-title') && !document.body.innerText.includes('Checking browser support')`)
      check(await evaluate(`!document.body.innerText.includes('This browser can’t create videos locally')`), 'Browser advertises a real recording format')
    }
    const file = async () => {
      const doc = await call('DOM.getDocument')
      const input = await call('DOM.querySelector', { nodeId: doc.root.nodeId, selector: 'input[type="file"]' })
      await call('DOM.setFileInputFiles', { nodeId: input.nodeId, files: [audioPath] })
      await wait(`!!document.querySelector('audio')`)
    }
    const prepare = async name => {
      await fill('#studio-title', name); await fill('#studio-prompt', 'A golden sunset road with dancers')
      await clickButton('Interpret this direction')
      await wait(`document.body.innerText.includes('Direction interpreted')`)
      await evaluate(`for(const c of document.querySelectorAll('form input[type=checkbox]'))if(!c.checked)c.click()`)
      await wait(`!document.querySelector('button[type=submit]').disabled`)
    }
    const recordAndCheck = async (name, seconds, shape) => {
      await fill('#studio-title', name)
      await clickButton(`${seconds}s`); await clickButton(shape)
      await clickButton('Create music video')
      await wait(`!!document.querySelector('[role=progressbar]')`)
      check(await evaluate(`document.querySelector('#studio-title').disabled`), 'Editing is locked during actual recording')
      await wait(`Number(document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))>0`, 10)
      check(await evaluate(`!document.querySelector('a[download]')`), 'Partial recording is not offered as a finished download')
      await wait(`!!document.querySelector('a[download]')`, seconds + 30)
      const filename = await evaluate(`document.querySelector('a[download]').download`)
      const out = path.join(directory, filename)
      fs.rmSync(out, { force: true })
      await evaluate(`document.querySelector('a[download]').click()`)
      for (let i = 0; i < 60 && !fs.existsSync(out); i++) await delay(100)
      check(fs.existsSync(out) && fs.statSync(out).size > 10000, 'Download link saves a genuine locally generated video')
      const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', out], { encoding: 'utf8' }))
      const video = probe.streams.find(s => s.codec_type === 'video'), audio = probe.streams.find(s => s.codec_type === 'audio')
      const expected = shape === 'landscape' ? [1280, 720] : shape === 'portrait' ? [720, 1280] : [720, 720]
      check(video && audio && video.width === expected[0] && video.height === expected[1], `${shape} export includes real audio and correct frame size`)
      // MediaRecorder can omit duration metadata, so inspect decoded packet times.
      const packets = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'packet=pts_time,duration_time,stream_index', '-of', 'json', out], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })).packets
      const end = index => Math.max(...packets.filter(p => p.stream_index === index && Number.isFinite(Number(p.pts_time))).map(p => Number(p.pts_time) + Number(p.duration_time || 0)))
      const audioStart = Number(packets.find(p => p.stream_index === audio.index)?.pts_time)
      check(Math.abs(audioStart) < 0.15, `Source audio starts promptly rather than after a silent lead-in (first audio ${audioStart}s)`)
      check(Math.abs(end(video.index) - seconds) < 0.1 && Math.abs(end(video.index) - end(audio.index)) < 0.1, `Real ${seconds}s ${filename.split('.').pop()} output has aligned audio/video timing`)
      execFileSync('ffmpeg', ['-v', 'error', '-i', out, '-f', 'null', '-'], { timeout: 20000 })
      check(true, 'Generated video fully decodes without media errors')
      // Decode sample bytes as well; an audio stream filled with silence is not a pass.
      const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', out, '-vn', '-t', '1', '-ac', '1', '-f', 'f32le', 'pipe:1'])
      let energy = 0; for (let i = 0; i < pcm.length; i += 4) energy += Math.abs(pcm.readFloatLE(i))
      check(energy > 10, 'Export contains the actual audible source, not a silent audio track')
      const playback = await evaluate(`new Promise(resolve=>{const v=document.querySelector('video');let done=false;const finish=ok=>{if(done)return;done=true;v.pause();resolve(ok)};v.onerror=()=>finish(false);v.ontimeupdate=()=>{if(v.currentTime>0.2)finish(true)};v.play().catch(()=>finish(false));setTimeout(()=>finish(false),15000)})`)
      check(playback, 'Browser plays and advances the downloaded output')
      return filename
    }
    await call('Page.enable')
    await call('Network.enable')
    await call('Network.setBypassServiceWorker', { bypass: true })
    await call('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: directory })
    for (const [name, value] of cookies) await call('Network.setCookie', { name, value, url: base, secure: true, httpOnly: true, sameSite: 'Lax' })
    const verifyUnsupported = async () => {
      await call('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(window,"AudioEncoder",{value:undefined,configurable:true})' })
      await call('Page.navigate', { url: base + '/music-video' })
      await wait(`!!document.querySelector('#studio-title')`)
      check(await evaluate(`typeof window.AudioEncoder === 'undefined'`), 'Missing encoder is genuinely simulated before page initialization')
      await wait(`document.body.innerText.includes('This browser can’t create videos locally')`)
      check(await evaluate(`document.querySelector('button[type=submit]').disabled`), 'Unsupported browsers see honest explanation and cannot start encoding')
    }
    if (onlyUnsupported) { await verifyUnsupported(); return checks }
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: base + '/music-video' }); await ready()
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), 'Desktop Studio has no horizontal overflow')
    await file()
    await fill('#studio-title', 'Device landscape')
    await fill('#studio-prompt', 'A golden sunset road')
    await clickButton('Interpret this direction')
    check(await evaluate(`document.querySelector('button[type=submit]').disabled`), 'Create remains locked without all four rights')
    await prepare('Device landscape')
    await clickButton('Create music video')
    await wait(`!!document.querySelector('[role=progressbar]')`)
    await clickButton('Cancel render')
    await wait(`document.body.innerText.includes('Render cancelled')`)
    check(await evaluate(`!document.querySelector('a[download]')`), 'Cancellation discards partial output and leaves no download')
    await fill('#studio-start', '2')
    const first = await recordAndCheck('Device landscape', 15, 'landscape')
    console.log(`INFO Actual browser-selected container: ${first.split('.').pop()}`)
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await delay(200)
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), 'Phone viewport has no horizontal overflow')
    await evaluate(`document.querySelector('a[download]').closest('aside').scrollIntoView({block:'center'})`)
    fs.writeFileSync(path.join(directory, 'mobile-output.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    // Force the genuine WebM fallback path, not a fake recording implementation.
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `const supports=AudioEncoder.isConfigSupported.bind(AudioEncoder);AudioEncoder.isConfigSupported=c=>c.codec.startsWith('mp4a')?Promise.resolve({supported:false,config:c}):supports(c)` })
    await call('Page.navigate', { url: base + '/music-video' }); await ready()
    check(await evaluate(`!document.querySelector('a[download]')`), 'Reload correctly clears session-only video instead of claiming cloud persistence')
    await evaluate(`(()=>{const s=document.querySelector('#studio-track');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(trackId)});s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
    await wait(`!!document.querySelector('audio')`)
    check(await evaluate(`document.body.innerText.includes('Device QA owned song')`), 'Visible song selector loads the owned protected source')
    await prepare('Device portrait')
    const fallback = await recordAndCheck('Device portrait', 20, 'portrait')
    check(fallback.endsWith('.webm'), 'Unsupported MP4 falls back honestly to downloadable WebM')
    await recordAndCheck('Device square', 30, 'square')
    check(studioRequests.every(r => r.method === 'GET' && new URL(r.url).pathname === '/api/studio/device'), 'Complete flow makes no Studio uploads, server render requests or paid-provider calls')
    await call('Page.navigate', { url: base + '/music-video' }); await ready()
    await file(); await prepare('Hidden interruption')
    await clickButton('Create music video'); await wait(`!!document.querySelector('[role=progressbar]')`)
    await evaluate(`Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))`)
    await wait(`document.body.innerText.includes('tab was hidden')`)
    check(await evaluate(`!document.querySelector('a[download]')`), 'Background interruption fails explicitly without a misleading finished video')
    await evaluate(`delete document.hidden`)
    await verifyUnsupported()
    return checks
  } finally {
    ws?.close(); chrome.kill('SIGTERM'); await delay(300)
    if (chrome.exitCode === null) chrome.kill('SIGKILL')
    fs.rmSync(profile, { recursive: true, force: true })
  }
}
module.exports = { deviceStudioBrowser }
