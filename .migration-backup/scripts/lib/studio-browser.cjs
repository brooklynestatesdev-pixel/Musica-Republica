const { spawn } = require('node:child_process')
const fs = require('node:fs')
const WebSocket = require('next/dist/compiled/ws')
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

async function studioBrowser({ base, cookies, projectId, audioPath }) {
  const profile = `${process.cwd()}/generated-artifacts/studio-browser-${process.pid}`
  const chrome = spawn('chromium', ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=9233', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
  let ws, checks = 0
  try {
    let target
    for (let i = 0; i < 60; i++) {
      try { target = await (await fetch('http://127.0.0.1:9233/json/new?about:blank', { method: 'PUT' })).json(); break } catch { await delay(200) }
    }
    if (!target) throw Error('Could not start browser')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await onceOpen(ws)
    let id = 0; const pending = new Map()
    ws.on('message', data => { const r = JSON.parse(data), p = pending.get(r.id); if (p) { clearTimeout(p.timer); pending.delete(r.id); r.error ? p.reject(Error(r.error.message)) : p.resolve(r.result) } })
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const next = ++id; const timer = setTimeout(() => { pending.delete(next); reject(Error(`Browser timed out: ${method}`)) }, 30000)
      pending.set(next, { resolve, reject, timer }); ws.send(JSON.stringify({ id: next, method, params }))
    })
    const evaluate = async expression => {
      const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result?.value
    }
    const wait = async expression => { for (let i = 0; i < 120; i++) { if (await evaluate(expression)) return; await delay(250) } throw Error(`Browser state missing: ${expression}`) }
    const check = (condition, why) => { if (!condition) throw Error(why); checks++; console.log(`PASS ${why}`) }
    await call('Network.enable')
    await call('Network.setBypassServiceWorker', { bypass: true })
    for (const [name, value] of cookies) await call('Network.setCookie', { name, value, url: base, secure: true, httpOnly: true, sameSite: 'Lax' })
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: base + '/music-video' })
    await wait(`!!document.querySelector('video') && !!document.querySelector('#studio-title')`)
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), 'Desktop Studio fits viewport')
    check(await evaluate(`document.body.innerText.includes('Studio QA real video') && document.body.innerText.includes('Download video')`), 'Signed-in Studio shows real saved output')
    const playback = await evaluate(`new Promise(resolve=>{const v=document.querySelector('video');let done=false;const finish=(ok)=>{if(done)return;done=true;v.pause();resolve({ok,duration:v.duration})};v.onerror=()=>finish(false);v.ontimeupdate=()=>{if(v.currentTime>0.2)finish(true)};v.play().catch(()=>finish(false));setTimeout(()=>finish(false),20000)})`)
    check(playback.ok && Math.abs(playback.duration - 15) < 0.1, 'Chromium decodes and advances the real generated MP4')
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await delay(300)
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), 'Phone Studio fits viewport')
    fs.writeFileSync('generated-artifacts/studio-signed-in-mobile.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data, 'base64'))
    // Validate form interaction and genuine interpreter using the visible UI.
    await evaluate(`(()=>{const el=document.querySelector('#studio-prompt');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,'Golden sunset road with dancers');el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()`)
    await wait(`Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes('Interpret this direction')&&!b.disabled)`)
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Interpret this direction')).click()`)
    await wait(`document.body.innerText.includes('Direction interpreted')`)
    check(await evaluate(`document.body.innerText.includes('Realistic people, dancers')`), 'Visible interpreter honestly reports unsupported people')
    const doc = await call('DOM.getDocument')
    const inputNode = await call('DOM.querySelector', { nodeId: doc.root.nodeId, selector: 'input[type="file"]' })
    await call('DOM.setFileInputFiles', { nodeId: inputNode.nodeId, files: [audioPath] })
    await wait(`document.body.innerText.includes('Audio added: studio-qa-audio.wav')`)
    await evaluate(`(()=>{const el=document.querySelector('#studio-title');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'Studio browser-created video');el.dispatchEvent(new Event('input',{bubbles:true}));for(const c of document.querySelectorAll('input[type=checkbox]'))if(!c.checked)c.click()})()`)
    await wait(`Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes('Create music video')&&!b.disabled)`)
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Create music video')).click()`)
    await wait(`Array.from(document.querySelectorAll('article')).some(a=>a.textContent.includes('Studio browser-created video')&&a.querySelector('video'))`)
    check(await evaluate(`Array.from(document.querySelectorAll('article')).some(a=>a.textContent.includes('Studio browser-created video')&&a.textContent.includes('Download video'))`), 'Visible upload, rights and Generate flow creates a real downloadable video')
    await evaluate(`document.querySelector('form').scrollIntoView({block:'start'})`)
    await delay(200)
    fs.writeFileSync('generated-artifacts/studio-form-mobile.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    return checks
  } finally {
    ws?.close(); chrome.kill('SIGTERM'); await delay(300)
    if (chrome.exitCode === null) chrome.kill('SIGKILL')
    fs.rmSync(profile, { recursive: true, force: true })
  }
}
function onceOpen(ws) { return new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) }) }
module.exports = { studioBrowser }
