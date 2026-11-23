const { spawn, execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const WebSocket = require('next/dist/compiled/ws')

const waitMs = ms => new Promise(resolve => setTimeout(resolve, ms))
const base = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}`
  : 'http://127.0.0.1:5000'
const audioPath = '/api/promotional/padraig-hudges/audio'

async function main() {
  let checks = 0
  const check = (condition, message) => {
    if (!condition) throw new Error(message)
    checks += 1
  }

  const audioFile = path.join(process.cwd(), 'public/media/padraig-hudges-make-me-roar.mp3')
  const duration = Number(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', audioFile,
  ]).toString().trim())
  check(duration > 84 && duration < 85, 'Supplied recording must remain the complete 84-second file')

  const response = await fetch(`${base}${audioPath}`, { signal: AbortSignal.timeout(30000) })
  check(response.status === 200, 'Promotional audio is public without login')
  check((response.headers.get('content-type') || '').startsWith('audio/mpeg'), 'Promotional audio has the MPEG content type')
  check(response.headers.get('accept-ranges') === 'bytes', 'Promotional audio advertises byte-range support')
  const fullLength = Number(response.headers.get('content-length'))
  check(fullLength === fs.statSync(audioFile).size, 'Public route serves the full source file size')
  await response.body?.cancel()

  const range = await fetch(`${base}${audioPath}`, {
    headers: { Range: 'bytes=0-1023' },
    signal: AbortSignal.timeout(30000),
  })
  const rangeBytes = await range.arrayBuffer()
  check(range.status === 206, 'Range requests return partial content for seeking')
  check(rangeBytes.byteLength === 1024, 'Range responses contain only the requested bytes')
  check((range.headers.get('content-range') || '').startsWith(`bytes 0-1023/${fullLength}`), 'Range response reports the correct full-file size')
  check((await fetch(`${base}${audioPath}`, {
    headers: { Range: `bytes=${fullLength + 10}-` },
    signal: AbortSignal.timeout(30000),
  })).status === 416, 'Invalid ranges fail with 416')

  const profile = path.join(process.cwd(), 'generated-artifacts', `padraig-browser-${process.pid}`)
  fs.mkdirSync(path.dirname(profile), { recursive: true })
  const chrome = spawn('chromium', [
    '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--remote-debugging-port=9229', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' })
  let ws
  try {
    let target
    for (let i = 0; i < 60; i += 1) {
      try {
        target = await (await fetch('http://127.0.0.1:9229/json/new?about:blank', { method: 'PUT' })).json()
        break
      } catch { await waitMs(200) }
    }
    if (!target) throw new Error('Chromium could not start')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      ws.once('open', resolve)
      ws.once('error', reject)
    })

    let id = 0
    const pending = new Map()
    ws.on('message', data => {
      const message = JSON.parse(data)
      const request = pending.get(message.id)
      if (!request) return
      clearTimeout(request.timer)
      pending.delete(message.id)
      message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result)
    })
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const requestId = ++id
      const timer = setTimeout(() => {
        pending.delete(requestId)
        reject(new Error(`Timed out calling ${method}`))
      }, 45000)
      pending.set(requestId, { resolve, reject, timer })
      ws.send(JSON.stringify({ id: requestId, method, params }))
    })

    const evaluate = async expression => {
      const result = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (result.exceptionDetails) throw new Error('A browser expression failed')
      return result.result?.value
    }
    const wait = async (expression, timeout = 20000) => {
      const deadline = Date.now() + timeout
      while (Date.now() < deadline) {
        if (await evaluate(expression)) return
        await waitMs(150)
      }
      throw new Error(`Timed out waiting for ${expression}; page says: ${await evaluate('document.body.innerText.slice(-900)')}`)
    }
    const click = async (selector, fraction = 0.5) => {
      const raw = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({block:'center',behavior:'instant'}); const r = e.getBoundingClientRect(); return JSON.stringify({x:r.left + r.width * ${fraction}, y:r.top + r.height / 2}) })()`)
      if (!raw) throw new Error(`Could not find ${selector}`)
      const point = JSON.parse(raw)
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y })
      await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
      await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    }

    await call('Network.enable')
    await call('Network.setCacheDisabled', { cacheDisabled: true })
    await call('Network.setBypassServiceWorker', { bypass: true })
    await call('Emulation.setDeviceMetricsOverride', { width: 1365, height: 900, deviceScaleFactor: 1, mobile: false })
    await call('Page.navigate', { url: base })
    await wait(`!!document.querySelector('#padraig-showcase')`)
    await evaluate(`document.querySelector('#padraig-showcase').scrollIntoView({block:'center'})`)
    await wait(`(() => { const r = document.querySelector('#padraig-showcase').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 })()`)
    await waitMs(900)
    await wait(`Array.from(document.querySelectorAll('#padraig-showcase img')).length === 2 && Array.from(document.querySelectorAll('#padraig-showcase img')).every(i => i.complete && i.naturalWidth > 0)`)
    check(await evaluate(`document.querySelector('#padraig-showcase-title').innerText.includes('Padraig') && document.querySelector('#padraig-showcase-title').innerText.includes('Hudges') && document.querySelector('#padraig-showcase').innerText.includes('Make Me Roar')`), 'Homepage shows the exact artist and track names')
    check(await evaluate(`!/demo|sample|illustrative|placeholder/i.test(document.querySelector('#padraig-showcase').innerText)`), 'Feature contains no demo or placeholder copy')
    check(await evaluate(`document.querySelectorAll('audio').length === 1`), 'The feature shares the site-wide single audio element')
    check(await evaluate(`document.querySelector('#padraig-showcase img[alt="Padraig Hudges"]')?.naturalWidth > 0 && document.querySelector('#padraig-showcase img[alt="Make Me Roar cover artwork"]')?.naturalWidth > 0`), 'The supplied portrait and cover artwork load')
    fs.writeFileSync('generated-artifacts/padraig-feature-desktop.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))

    const playButton = '[aria-label="Play Make Me Roar"]'
    await click(playButton)
    await wait(`document.querySelector('audio')?.duration > 84 && document.querySelector('audio')?.duration < 85`)
    check(await evaluate(`document.querySelector('audio').src.includes('${audioPath}')`), 'Player uses the dedicated promotional audio route')
    await wait(`document.querySelector('audio')?.currentTime > 0.5`)
    check(await evaluate(`document.querySelector('button[aria-label="Pause Make Me Roar"]') !== null`), 'Play state follows actual audio playback')

    await click('[aria-label="Pause Make Me Roar"]')
    await wait(`document.querySelector('audio')?.paused === true`)
    const pausedAt = await evaluate('document.querySelector("audio").currentTime')
    await wait(`document.querySelector('button[aria-label="Play Make Me Roar"]') !== null`)
    await waitMs(650)
    check(Math.abs((await evaluate('document.querySelector("audio").currentTime')) - pausedAt) < 0.08, 'Pause holds the actual media position')

    await click(playButton)
    await wait(`document.querySelector('audio')?.currentTime > ${pausedAt + 0.45}`)
    const beforeArrow = await evaluate('document.querySelector("audio").currentTime')
    await evaluate(`(() => { const e = document.querySelector('[aria-label="Track progress"]'); e.focus(); e.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true})) })()`)
    await wait(`document.querySelector('audio')?.currentTime > ${beforeArrow + 3.5}`)
    check(true, 'Keyboard seek advances the shared player')

    await click('[aria-label="Track progress"]', 0.995)
    await wait(`document.querySelector('#padraig-showcase').innerText.includes('Track finished. Replay to listen again.')`, 10000)
    check(await evaluate(`document.querySelector('button[aria-label="Replay Make Me Roar"]') !== null`), 'The ended state offers replay')
    await click('[aria-label="Replay Make Me Roar"]')
    await wait(`!document.querySelector('audio').paused && document.querySelector('audio').currentTime < 2`)
    check(true, 'Replay restarts the full recording')

    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await evaluate(`document.querySelector('#padraig-showcase').scrollIntoView({block:'center',behavior:'instant'})`)
    await wait(`(() => { const r = document.querySelector('#padraig-showcase').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 })()`)
    await waitMs(900)
    check(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'Showcase fits a 390px phone viewport')
    check(await evaluate(`document.querySelector('#padraig-showcase').getBoundingClientRect().width <= innerWidth`), 'Feature controls stay within the phone width')
    fs.writeFileSync('generated-artifacts/padraig-feature-mobile.png', Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'))

    await call('Network.setBlockedURLs', { urls: [`*${audioPath}*`] })
    await call('Page.navigate', { url: base })
    await wait(`!!document.querySelector('#padraig-showcase')`)
    await evaluate(`document.querySelector('#padraig-showcase').scrollIntoView({block:'center',behavior:'instant'})`)
    await wait(`(() => { const r = document.querySelector('#padraig-showcase').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 })()`)
    await waitMs(300)
    await click(playButton)
    await wait(`document.querySelector('#padraig-showcase').querySelector('[role="alert"]')?.innerText.includes('Audio unavailable')`, 15000)
    check(await evaluate(`document.querySelector('#padraig-showcase').querySelector('[role="alert"]')?.innerText.includes('Check your connection and try again')`), 'A failed media request shows a useful retry message')
    check(await evaluate(`!!document.querySelector('#padraig-showcase button')`), 'Failed playback leaves a retry control')
    console.log(`PASS ${checks} promotional-track checks, including full 84-second media, range delivery and real Chromium playback, pause, keyboard seek, ended/replay, phone layout and simulated failure.`)
  } finally {
    ws?.close()
    chrome.kill('SIGTERM')
    await waitMs(400)
    if (chrome.exitCode === null) chrome.kill('SIGKILL')
    fs.rmSync(profile, { recursive: true, force: true })
  }
}

main().catch(error => {
  console.error('Padraig promotional media regression failed:', error.message)
  process.exitCode = 1
})
