const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const appRequire = createRequire(path.resolve('artifacts/musica-republica/package.json'))
const WebSocket = appRequire('next/dist/compiled/ws')
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

async function verifyBrowser({ base, jars, phase }) {
  const output = path.resolve(`generated-artifacts/migration/${phase}-browser`)
  fs.mkdirSync(output, { recursive: true })
  const profile = path.join(output, 'temporary-profile')
  const chrome = spawn('chromium', ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--remote-debugging-port=9240', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
  let ws, checks = 0
  const errors = []
  try {
    let target
    for (let i = 0; i < 60; i++) {
      try { target = await (await fetch('http://127.0.0.1:9240/json/new?about:blank', { method: 'PUT' })).json(); break } catch { await delay(200) }
    }
    if (!target) throw Error('Could not start development browser')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject) })
    let id = 0
    const pending = new Map()
    ws.on('message', message => {
      const data = JSON.parse(message)
      const request = pending.get(data.id)
      if (request) {
        clearTimeout(request.timer); pending.delete(data.id)
        data.error ? request.reject(Error(data.error.message)) : request.resolve(data.result)
      }
      if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text)
    })
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const current = ++id
      const timer = setTimeout(() => { pending.delete(current); reject(Error(`Timed out: ${method}`)) }, 120000)
      pending.set(current, { resolve, reject, timer })
      ws.send(JSON.stringify({ id: current, method, params }))
    })
    const evaluate = async expression => {
      const result = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (result.exceptionDetails) throw Error(result.exceptionDetails.text)
      return result.result?.value
    }
    const wait = async expression => {
      for (let i = 0; i < 240; i++) {
        if (await evaluate(`!!document.body && (${expression})`)) return
        await delay(250)
      }
      throw Error(`Browser did not reach expected state: ${expression}`)
    }
    const visit = async url => {
      await call('Page.navigate', { url: base + url })
      await wait(`location.pathname === ${JSON.stringify(url)} && document.readyState === 'complete'`)
      await delay(1000)
    }
    const check = (condition, reason) => { if (!condition) throw Error(reason); checks++; console.log(`PASS ${reason}`) }
    const capture = async name => fs.writeFileSync(path.join(output, `${name}.jpg`),
      Buffer.from((await call('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'))
    await call('Page.enable'); await call('Runtime.enable'); await call('Network.enable')
    await call('Network.setBypassServiceWorker', { bypass: true })
    for (const [index, role] of ['artist', 'fan'].entries()) {
      // Navigate away before clearing cookies so an old session cannot restore itself.
      await call('Page.navigate', { url: 'about:blank' })
      await wait(`location.href==='about:blank'`)
      await call('Network.clearBrowserCookies')
      // These cookies come from the normal credentials callback exercised by
      // the caller, not signed test tokens or an application auth bypass.
      for (const [name, value] of jars[index]) {
        await call('Network.setCookie', { name, value, url: base, httpOnly: true, secure: true, sameSite: 'Lax' })
      }
      await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
      const landing = role === 'artist' ? '/artist/dashboard' : '/fan/library'
      await visit(landing)
      await delay(1500)
      check(await evaluate(`fetch('/api/auth/session').then(r=>r.json()).then(s=>s.user?.role===${JSON.stringify(role)})`), `${role} browser session retains the normal credentials login`)
      await capture(`${role}-login`)
      const routes = role === 'artist' ? [
        '/artist/dashboard/profile', '/artist/dashboard/upload', '/artist/dashboard/earnings',
        '/artist/dashboard/referrals', '/artist/dashboard/membership', '/artist/dashboard/pricing',
        '/artist/dashboard/followers', '/artist/dashboard/announcements', '/artist/dashboard/founding',
      ] : ['/fan/library', '/payments', '/legal']
      for (const url of routes) {
        await visit(url)
        check(await evaluate(`document.body.innerText.length>100 && !document.body.innerText.includes('Application error')`), `${role} signed-in page loads: ${url}`)
      }
      await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
      await delay(500)
      check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`), `${role} signed-in phone page fits the viewport`)
      await capture(`${role}-mobile`)
    }
    fs.writeFileSync(path.join(output, 'result.json'), JSON.stringify({ checks, errors }, null, 2))
    check(errors.length === 0, 'Signed-in browser flows have no uncaught JavaScript errors')
    return checks
  } finally {
    ws?.close(); chrome.kill('SIGTERM'); await delay(500)
    if (chrome.exitCode === null) chrome.kill('SIGKILL')
    await delay(200)
    fs.rmSync(profile, { recursive: true, force: true })
  }
}
module.exports = { verifyBrowser }
