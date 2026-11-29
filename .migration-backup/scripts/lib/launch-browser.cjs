const { spawn } = require('node:child_process')
const fs = require('node:fs')
const WebSocket = require('next/dist/compiled/ws')

const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
async function runLaunchBrowser({ base, cookies, trackId, buyerCookies, orderId, artistSlug }) {
  const profile = `${process.cwd()}/generated-artifacts/launch-audit/browser-profile`
  const chrome = spawn('chromium', ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=9227', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
  let ws
  try {
    let target
    for (let i = 0; i < 50; i++) {
      try { target = await (await fetch('http://127.0.0.1:9227/json/new?about:blank', { method: 'PUT' })).json(); break } catch { await delay(200) }
    }
    if (!target?.webSocketDebuggerUrl) throw Error('Headless browser did not start.')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) })
    let nextId = 0
    const pending = new Map()
    ws.on('message', data => {
      const message = JSON.parse(data)
      const entry = pending.get(message.id)
      if (entry) { pending.delete(message.id); clearTimeout(entry.timer); message.error ? entry.reject(Error(message.error.message)) : entry.resolve(message.result) }
    })
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId
      const timer = setTimeout(() => { pending.delete(id); reject(Error(`Browser command timed out: ${method}`)) }, 45000)
      pending.set(id, { resolve, reject, timer }); ws.send(JSON.stringify({ id, method, params }))
    })
    const evaluate = async expression => {
      const result = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (result.exceptionDetails) throw Error(`Browser evaluation failed: ${result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'unknown browser expression error'}`)
      return result.result?.value
    }
    async function waitFor(expression) {
      for (let i = 0; i < 120; i++) { if (await evaluate(`!!document.body && (${expression})`)) return; await delay(250) }
      throw Error(`Expected browser state did not appear: ${expression}; page: ${await evaluate('JSON.stringify({path:location.pathname,title:document.title,message:document.body.innerText.slice(0,600)})')}`)
    }
    let checks = 0
    function check(value, message) { if (!value) throw Error(message); checks++ }
    await call('Network.enable')
    for (const [name, value] of cookies) await call('Network.setCookie', { name, value, url: base, httpOnly: true, secure: true, sameSite: 'Lax' })
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: `${base}/artist/dashboard` })
    await waitFor(`location.pathname === '/artist/dashboard' && !!document.querySelector('a[href="/artist/dashboard/upload"]')`)
    check(await evaluate(`!document.body.innerText.includes('Build Error') && !document.body.innerText.includes('Application error')`), 'Artist dashboard failed to render.')
    check(await evaluate(`document.documentElement.scrollWidth <= innerWidth + 1`), 'Desktop dashboard overflows.')
    await call('Page.navigate', { url: `${base}/artist/dashboard/profile` })
    await waitFor(`!!document.querySelector('input[value="Launch QA Artist"]')`)
    check(await evaluate(`document.body.innerText.includes('Country') && document.body.innerText.includes('Upload profile or banner image')`), 'Profile controls are missing.')
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    check(await evaluate(`document.documentElement.scrollWidth <= innerWidth + 1`), 'Mobile artist profile overflows.')
    fs.writeFileSync('generated-artifacts/launch-audit/artist-profile-mobile.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
    const playback = await evaluate(`new Promise(resolve => {
      const audio = new Audio('/api/tracks/${trackId}/audio?preview=1');
      let done = false;
      const finish = result => { if(done)return; done=true; audio.pause(); resolve(result); };
      audio.onerror = () => finish({ok:false});
      audio.ontimeupdate = () => { if(audio.currentTime > 0.25) finish({ok:true, duration:audio.duration}); };
      audio.play().catch(() => finish({ok:false}));
      setTimeout(() => finish({ok:false}), 20000);
    })`)
    check(playback?.ok && playback.duration > 29 && playback.duration < 32, 'Browser could not decode and advance the bounded preview.')
    await call('Page.navigate', { url: `${base}/browse` })
    await waitFor(`document.body.innerText.includes('Synthetic launch QA recording') && Array.from(document.querySelectorAll('button')).some(b => b.textContent.includes('Browse All'))`)
    // Server-rendered catalogue markup may arrive before hydration attaches
    // handlers. Retry this idempotent tab selection until filters really open;
    // a missing/broken handler still fails the same bounded wait.
    await waitFor(`(()=>{if(document.querySelector('input[placeholder="Any country"]'))return true;Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Browse All'))?.click();return false})()`)
    check(await evaluate(`!!document.querySelector('input[placeholder="Any city or region"]') && document.body.innerText.includes('Artist type')`), 'Discovery filters did not render.')
    await call('Page.navigate', { url: 'about:blank' })
    await waitFor(`location.href === 'about:blank'`)
    await call('Network.clearBrowserCookies')
    for (const [name, value] of buyerCookies) await call('Network.setCookie', { name, value, url: base, httpOnly: true, secure: true, sameSite: 'Lax' })
    await call('Page.navigate', { url: `${base}/order/confirm?purchase=${orderId}` })
    await waitFor(`document.body.innerText.includes('Purchase Complete!') && document.body.innerText.includes('Synthetic launch QA recording')`)
    check(await evaluate(`!!document.querySelector('a[href="/artist/${artistSlug}"]') && document.body.innerText.includes('Launch QA Artist') && !!document.querySelector('a[href="/api/tracks/${trackId}/audio?download=1"]')`), 'Completed purchase confirmation must render its artist and protected download for the actual purchaser.')
    return checks
  } finally {
    ws?.close(); chrome.kill('SIGTERM')
    await delay(400)
    if (chrome.exitCode === null) chrome.kill('SIGKILL')
    await delay(100)
    fs.rmSync(profile, { recursive: true, force: true })
  }
}
module.exports = { runLaunchBrowser }
