const { spawn, execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const WebSocket = require('next/dist/compiled/ws')
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

async function deviceStudioBrowser({ base, cookies, audioPath, trackId, onlyUnsupported = false, onlyCartoon = false }) {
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
      // Chrome may create the final path before it finishes copying a larger
      // local Blob. Existence alone is not download completion.
      let lastSize = 0, stable = 0
      for (let i = 0; i < 60; i++) {
        const size = fs.existsSync(out) ? fs.statSync(out).size : 0
        stable = size > 10000 && size === lastSize && !fs.existsSync(`${out}.crdownload`) ? stable + 1 : 0
        if (stable >= 3) break
        lastSize = size
        await delay(250)
      }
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
      if (name === 'Device landscape') {
        // This export selects t=2, where the fixture changes 220 -> 523.25 Hz.
        const sampleRate = Number(audio.sample_rate)
        let crossings = 0
        for (let i = 4; i < pcm.length; i += 4) if (pcm.readFloatLE(i - 4) <= 0 && pcm.readFloatLE(i) > 0) crossings++
        const frequency = crossings / (pcm.length / 4 / sampleRate)
        check(Math.abs(frequency - 523.25) < 10, 'Decoded export starts with the selected segment, not the 220 Hz song intro')
      }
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
    await call('Page.navigate', { url: base + '/artist/dashboard/studio' }); await ready()
    check(await evaluate(`!!document.querySelector('aside a[href="/artist/dashboard/studio"]')`), 'Desktop dashboard includes Music Video Studio navigation')
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    check(await evaluate(`(()=>{const nav=document.querySelector('nav[aria-label="Mobile artist dashboard"]');const link=nav?.querySelector('a[href="/artist/dashboard/studio"]');if(!link)return false;link.focus();const r=link.getBoundingClientRect();return document.activeElement===link&&r.width>=44&&r.height>=44&&document.documentElement.scrollWidth<=innerWidth+1})()`), 'Studio mobile dashboard link fits 390px and supports keyboard focus with a touch-sized target')
    check(await evaluate(`(()=>{const link=document.querySelector('nav[aria-label="Mobile artist dashboard"] a[href="/artist/dashboard/studio"]');const r=link.getBoundingClientRect();return link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()`), 'Floating install and assistant buttons do not cover the mobile Studio link')
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    await ready()
    check(await evaluate(`location.pathname==='/artist/dashboard/studio'`), 'Keyboard activation opens the real dashboard Studio')
    fs.writeFileSync(path.join(directory, 'dashboard-mobile.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: base + '/music-video' }); await ready()
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), 'Desktop Studio has no horizontal overflow')
    await file()
    if (onlyCartoon) {
      await evaluate(`document.querySelector('[data-visual-mode="cartoon"]').click();for(const c of document.querySelectorAll('form input[type=checkbox]'))if(!c.checked)c.click()`)
      await fill('#studio-prompt', 'A person wearing a white shirt walking in a forest, then jumping on a beach, then waving in a city at night, slow zoom in')
      await wait(`document.querySelector('[data-cartoon-direction]').innerText.includes('white shirt')`)
      check(await evaluate(`document.querySelector('button[type=submit]').disabled`), 'Edited cartoon must be checked before export')
      await clickButton('Check cartoon direction')
      await wait(`!document.querySelector('button[type=submit]').disabled`)
      check(await evaluate(`(()=>{const t=document.querySelector('[data-cartoon-direction]').innerText;return t.includes('walking')&&t.includes('jumping')&&t.includes('waving')&&t.includes('Slow zoom in')&&t.includes('0:05')&&t.includes('0:10')})()`), 'All three shots, camera and clip timings are listed before creation')
      await evaluate(`document.querySelector('#studio-prompt').scrollIntoView({block:'center',behavior:'instant'})`)
      fs.writeFileSync(path.join(directory, 'prompt-controls-desktop.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
      const output = await recordAndCheck('Free cartoon story', 15, 'landscape')
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '2', '-i', path.join(directory, output), '-frames:v', '1', path.join(directory, 'prompt-white-shirt-export.png')])
      for (const [index, seconds] of [2, 7, 12].entries()) {
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(seconds), '-i', path.join(directory, output), '-frames:v', '1', path.join(directory, `story-export-shot-${index + 1}.png`)])
      }
      const torso = execFileSync('ffmpeg', ['-v', 'error', '-ss', '2', '-i', path.join(directory, output), '-frames:v', '1', '-vf', 'crop=100:65:590:495', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'])
      let whitePixels = 0
      for (let i = 0; i < torso.length; i += 3) if (torso[i] > 235 && torso[i + 1] > 235 && torso[i + 2] > 235) whitePixels++
      check(whitePixels > 300, 'Downloaded video—not just preview—contains the requested white shirt')
      check(!fs.readFileSync(path.join(directory, 'story-export-shot-1.png')).equals(fs.readFileSync(path.join(directory, 'story-export-shot-2.png'))) &&
        !fs.readFileSync(path.join(directory, 'story-export-shot-2.png')).equals(fs.readFileSync(path.join(directory, 'story-export-shot-3.png'))), 'Downloaded story contains changing frames across all three timed shots')
      await fill('#studio-prompt', 'A person wearing a white shirt flying over Paris')
      await wait(`document.querySelector('[data-cartoon-direction]').innerText.includes('Not supported')`)
      check(await evaluate(`document.querySelector('button[type=submit]').disabled && !document.querySelector('a[download]')`), 'Unsupported edit blocks creation and clears stale output')
      await evaluate(`document.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))`)
      await wait(`[...document.querySelectorAll('[role=alert]')].some(x=>x.innerText.includes('unsupported or conflicting'))`)
      check(await evaluate(`!document.querySelector('[role=progressbar]')`), 'Submit handler also refuses unsupported instructions')
      await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
      await fill('#studio-prompt', 'Two performers wearing red shirts walking in a forest, then jumping on a beach at night, slow camera pan')
      await clickButton('Check cartoon direction')
      await wait(`!document.querySelector('button[type=submit]').disabled`)
      check(await evaluate(`document.querySelector('[data-cartoon-direction]').innerText.includes('Two performers') && document.querySelector('[data-cartoon-direction]').innerText.includes('night-time') && document.querySelector('[data-cartoon-direction]').innerText.includes('Slow camera pan')`), 'Mobile storyboard applies count, clothing, actions, night setting and camera pan')
      check(await evaluate(`document.documentElement.scrollWidth <= innerWidth+1`), 'Prompt controls fit a phone without horizontal overflow')
      await evaluate(`document.querySelector('#studio-prompt').scrollIntoView({block:'start',behavior:'instant'});window.scrollBy(0,-100)`)
      fs.writeFileSync(path.join(directory, 'prompt-controls-mobile.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
      await fill('#studio-prompt', '')
      check(await evaluate(`!document.querySelector('button[type=submit]').disabled`), 'Clearing the prompt restores explicitly displayed cartoon defaults')
      check(studioRequests.every(r => r.method === 'GET' && new URL(r.url).pathname === '/api/studio/device'), 'Prompt flow makes no Studio uploads or server render requests')
      return checks
    }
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
    await fill('#studio-prompt', '')
    await evaluate(`document.querySelector('button[data-visual-mode="cartoon"]').click()`)
    check(await evaluate(`!document.querySelector('a[download]') && !document.querySelector('button[type=submit]').disabled`), 'Prepared cartoon needs no prompt and discards the previous finished preview')
    await evaluate(`(()=>{const s=document.querySelector('#studio-cartoon-scene');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'city');s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
    await evaluate(`document.querySelector('[data-visual-mode="cartoon"]').closest('fieldset').scrollIntoView({block:'start',behavior:'instant'});window.scrollBy(0,-85)`)
    fs.writeFileSync(path.join(directory, 'cartoon-controls.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    const cartoon = await recordAndCheck('Cartoon city', 15, 'landscape')
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '2', '-i', path.join(directory, cartoon), '-frames:v', '1', path.join(directory, 'cartoon-export-frame.png')])
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await evaluate(`document.querySelector('button[data-visual-mode="lyrics"]').click()`)
    check(await evaluate(`document.querySelector('button[type=submit]').disabled`), 'Lyric video cannot start without artist-supplied lyrics')
    await fill('#studio-lyrics', Array(25).fill('A short line').join('\n'))
    check(await evaluate(`document.querySelector('button[type=submit]').disabled`), 'Excess lyric lines block creation with no partial export')
    await fill('#studio-lyrics', 'First light\nHold on to the sound\nWe rise again')
    const chooseArtwork = async filename => {
      const doc = await call('DOM.getDocument')
      const node = await call('DOM.querySelector', { nodeId: doc.root.nodeId, selector: 'input[aria-label="Choose local artwork"]' })
      await call('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [path.join(directory, filename)] })
    }
    await chooseArtwork('invalid-artwork.svg')
    await wait(`[...document.querySelectorAll('[role=alert]')].some(el=>el.textContent.includes('SVG and animated GIF'))`)
    check(await evaluate(`!document.querySelector('a[download]')`), 'Unsupported artwork is explicitly rejected without a finished video')
    await chooseArtwork('fixture-artwork.png')
    await wait(`!!document.querySelector('button[aria-label="Remove artwork"]')`)
    check(await evaluate(`!document.querySelector('button[type=submit]').disabled`), 'Local artwork and valid lyrics enable a real export')
    await evaluate(`document.querySelector('#studio-lyrics').scrollIntoView({block:'start',behavior:'instant'});window.scrollBy(0,-110)`)
    fs.writeFileSync(path.join(directory, 'lyrics-controls-mobile.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    const lyrics = await recordAndCheck('Lyrics and artwork', 20, 'portrait')
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '10', '-i', path.join(directory, lyrics), '-frames:v', '1', path.join(directory, 'lyrics-export-frame.png')])
    await evaluate(`document.querySelector('button[aria-label="Remove artwork"]').click()`)
    await wait(`!document.querySelector('button[aria-label="Remove artwork"]')`)
    check(await evaluate(`!document.querySelector('a[download]')`), 'Removing artwork clears the old exported preview')
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), 'New style controls fit a phone viewport')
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
