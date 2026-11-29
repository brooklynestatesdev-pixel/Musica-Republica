const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const WebSocket = require('next/dist/compiled/ws')

const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
const profile = path.resolve(`generated-artifacts/nav-browser-${process.pid}`)
const chrome = spawn('chromium', [
  '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--remote-debugging-port=9235', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' })

async function main() {
  let socket
  let checks = 0
  const check = (condition, message) => {
    assert(condition, message)
    checks++
    console.log(`PASS ${message}`)
  }
  try {
    let target
    for (let attempt = 0; attempt < 50; attempt++) {
      try {
        target = await (await fetch('http://127.0.0.1:9235/json/new?about:blank', { method: 'PUT' })).json()
        break
      } catch { await delay(200) }
    }
    assert(target, 'Browser started')
    socket = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { socket.once('open', resolve); socket.once('error', reject) })
    let id = 0
    const pending = new Map()
    socket.on('message', data => {
      const message = JSON.parse(data)
      const item = pending.get(message.id)
      if (!item) return
      pending.delete(message.id)
      clearTimeout(item.timer)
      message.error ? item.reject(Error(message.error.message)) : item.resolve(message.result)
    })
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const key = ++id
      const timer = setTimeout(() => { pending.delete(key); reject(Error(`Timed out: ${method}`)) }, 45000)
      pending.set(key, { resolve, reject, timer })
      socket.send(JSON.stringify({ id: key, method, params }))
    })
    const evaluate = async expression => {
      const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true })
      if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text)
      return result.result?.value
    }
    const wait = async expression => {
      for (let attempt = 0; attempt < 160; attempt++) {
        try { if (await evaluate(expression)) return } catch {}
        await delay(250)
      }
      throw Error(`Page state missing: ${expression}`)
    }
    await call('Page.enable')
    await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: base + '/' })
    await wait(`document.readyState === 'complete' && !!document.querySelector('nav a[href="/browse"]')`)
    const required = [
      ['Home', '/'], ['About Us', '/about'], ['Browse', '/browse'],
      ['Founding Artists', '/founding-artists'], ['AI Music', '/ai-music'],
      ['Promoters & Investors', '/promoters-and-investors'], ['Roadmap', '/roadmap'],
      ['Music Video Studio', '/music-video'],
    ]
    const visible = `(el)=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'}`
    for (const width of [1024, 1280, 1366, 1440, 1920]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
      await delay(150)
      const layout = await evaluate(`(()=>{
        const visible=${visible},nav=document.querySelector('nav');
        const anchors=[...nav.querySelectorAll('a')].filter(visible);
        const required=${JSON.stringify(required)};
        const missing=required.filter(([label,href])=>!anchors.some(a=>a.textContent.trim()===label&&a.getAttribute('href')===href));
        const boxes=anchors.map(a=>({label:a.textContent.trim()||a.querySelector('img')?.alt,...a.getBoundingClientRect().toJSON()}));
        const overlap=boxes.some((a,i)=>boxes.some((b,j)=>j>i&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
        return {missing,overlap,outside:boxes.some(b=>b.left<0||b.right>innerWidth),overflow:document.documentElement.scrollWidth>innerWidth,
          toggle:[...nav.querySelectorAll('button')].some(b=>b.getAttribute('aria-label')==='Toggle navigation'&&visible(b))};
      })()`)
      check(!layout.missing.length, `All eight main page links are directly visible at ${width}px`)
      check(!layout.overlap && !layout.outside && !layout.overflow, `Header links, logo and account actions fit without overlap at ${width}px`)
      check(!layout.toggle, `Laptop navigation does not require a hamburger at ${width}px`)
    }
    await evaluate(`[...document.querySelectorAll('nav button')].find(b=>b.textContent.trim()==='More').click()`)
    await wait(`[...document.querySelectorAll('nav a[href^="/coming-soon/"]')].filter(${visible}).length===6`)
    check(await evaluate(`[...document.querySelectorAll('nav a[href="/music-video"]')].filter(${visible}).length===1`), 'Only coming-soon pages remain in More; Studio is a direct link')
    await evaluate(`[...document.querySelectorAll('nav button')].find(b=>b.textContent.trim()==='More').click()`)
    await evaluate(`document.querySelector('nav a[href="/music-video"]').click()`)
    await wait(`location.pathname==='/music-video'&&!!document.querySelector('nav a[href="/music-video"][aria-current="page"]')`)
    check(true, 'Desktop Studio link navigates and marks the current page')
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false })
    await delay(150)
    check(await evaluate(`(()=>{const b=document.querySelector('button[aria-label="Toggle navigation"]');return !!b&&(${visible})(b)&&b.getAttribute('aria-expanded')==='false'})()`), 'Phone keeps a collapsed accessible menu')
    await evaluate(`document.querySelector('button[aria-label="Toggle navigation"]').click()`)
    await wait(`document.querySelector('button[aria-label="Toggle navigation"]').getAttribute('aria-expanded')==='true'`)
    check(await evaluate(`(()=>{const b=document.querySelector('button[aria-label="Toggle navigation"]');return !!document.getElementById(b.getAttribute('aria-controls'))})()`), 'Phone menu opens its labelled drawer')
    await evaluate(`[...document.querySelectorAll('nav a[href="/browse"]')].find(${visible}).click()`)
    await wait(`location.pathname==='/browse'&&document.querySelector('button[aria-label="Toggle navigation"]').getAttribute('aria-expanded')==='false'`)
    check(true, 'Phone link navigates and closes the drawer')
    for (const width of [390, 768, 1024]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false })
      await delay(150)
      check(await evaluate(`document.documentElement.scrollWidth<=innerWidth`), `Navigation stays within the viewport at ${width}px after navigation`)
    }
    console.log(`PASS ${checks} navigation browser checks`)
  } finally {
    socket?.close()
    chrome.kill('SIGTERM')
    await delay(300)
    fs.rmSync(profile, { recursive: true, force: true })
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
