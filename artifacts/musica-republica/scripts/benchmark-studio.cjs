// Local feasibility benchmark only. Not a Studio worker or production pipeline.
const fs = require('node:fs')
const path = require('node:path')
const { spawn, spawnSync } = require('node:child_process')
const { performance } = require('node:perf_hooks')
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas')

async function main() {
  const options = Object.fromEntries(process.argv.slice(2).map(arg => {
    const match = /^--(duration|aspect|name|timeout-ms|fault)=(.+)$/.exec(arg)
    if (!match) throw new Error(`Unknown argument: ${arg}`)
    return [match[1], match[2]]
  }))
  const seconds = Number(options.duration || 5)
  const dimensions = { landscape: [1280, 720], portrait: [720, 1280], square: [720, 720] }
  const aspect = options.aspect || 'landscape'
  const timeoutMs = Number(options['timeout-ms'] || 120000)
  if (![5, 15, 30].includes(seconds) || !dimensions[aspect] ||
    !Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 120000 ||
    (options.fault && !['encoder-exit', 'encoder-midstream'].includes(options.fault))) throw new Error('Invalid benchmark configuration')
  const name = options.name || ''
  if (name && !/^[a-z0-9-]{1,60}$/.test(name)) throw new Error('Invalid run name')
  const output = path.resolve('generated-artifacts/studio-benchmark', name)
  fs.mkdirSync(output, { recursive: true })
  const scratch = fs.mkdtempSync(path.join(output, '.work-'))
  // A failed rerun must never leave a previous success report behind.
  for (const file of ['failure.json', 'results.json', 'ffprobe.json', 'thumbnail.jpg', 'musica-studio-benchmark.mp4']) {
    fs.rmSync(path.join(output, file), { force: true })
  }
  try {
    await benchmark({ output, scratch, seconds, dimensions: dimensions[aspect], timeoutMs, fault: options.fault })
  } catch (error) {
    for (const name of ['musica-studio-benchmark.mp4', 'thumbnail.jpg', 'results.json', 'ffprobe.json']) {
      fs.rmSync(path.join(output, name), { force: true })
    }
    throw error
  } finally { fs.rmSync(scratch, { recursive: true, force: true }) }
}

async function benchmark({ output, scratch, seconds, dimensions, timeoutMs, fault }) {
  const setupStarted = performance.now()
  const fontSource = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
  const licenseSource = '/usr/share/doc/fonts-dejavu-core/copyright'
  // Bundle the exact test font and its distribution licence with the local output.
  for (const [src, name] of [[fontSource, 'DejaVuSans.ttf'], [licenseSource, 'FONT-LICENSE.txt']]) {
    if (!fs.existsSync(src)) throw new Error(`Required benchmark font/licence missing: ${src}`)
    fs.copyFileSync(src, path.join(output, name))
  }
  if (!GlobalFonts.registerFromPath(path.join(output, 'DejaVuSans.ttf'), 'StudioBenchmark')) {
    throw new Error('Could not register bundled font')
  }
  const [width, height] = dimensions, fps = 30, frames = seconds * fps
  const sampleRate = 48000, samples = seconds * sampleRate
  const wav = Buffer.alloc(44 + samples * 2)
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(sampleRate, 24); wav.writeUInt32LE(sampleRate * 2, 28)
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34)
  wav.write('data', 36); wav.writeUInt32LE(samples * 2, 40)
  for (let i = 0; i < samples; i++) {
    const t = i / sampleRate, phase = t % 0.5
    const pulse = Math.exp(-phase * 20)
    const sample = 0.48 * pulse * Math.sin(2 * Math.PI * 70 * t)
      + 0.08 * Math.sin(2 * Math.PI * 220 * t)
    wav.writeInt16LE(Math.round(sample * 32767), 44 + i * 2)
  }
  const audio = path.join(scratch, 'synthetic-original.wav')
  fs.writeFileSync(audio, wav)
  const peakScratchBytes = fs.statSync(audio).size
  let seed = 20261126
  const random = () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let n = Math.imul(seed ^ seed >>> 15, 1 | seed)
    n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n
    return ((n ^ n >>> 14) >>> 0) / 4294967296
  }
  const particles = Array.from({ length: 300 }, () => ({
    x: random() * width, y: random() * height, speed: 20 + random() * 75,
    size: 1 + random() * 3, hue: random() > 0.5 ? 185 : 280,
  }))
  const canvas = createCanvas(width, height), ctx = canvas.getContext('2d')
  const sprite = createCanvas(64, 64), glow = sprite.getContext('2d')
  const radial = glow.createRadialGradient(32, 32, 0, 32, 32, 32)
  radial.addColorStop(0, '#bdefff'); radial.addColorStop(0.15, '#826aff')
  radial.addColorStop(1, 'rgba(110,40,255,0)')
  glow.fillStyle = radial; glow.fillRect(0, 0, 64, 64)
  const mp4 = path.join(output, 'musica-studio-benchmark.mp4')
  const args = ['-hide_banner', '-y', '-benchmark', '-f', 'rawvideo',
    '-pix_fmt', 'rgba', '-s', `${width}x${height}`, '-r', String(fps), '-i', 'pipe:0',
    '-protocol_whitelist', 'file,pipe', '-i', audio, '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', fault === 'encoder-exit' ? 'deliberately_missing_encoder' : 'libx264', '-preset', 'veryfast', '-crf', '23', '-threads', '2',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '192k',
    '-t', String(seconds), '-movflags', '+faststart', mp4]
  const started = performance.now()
  const encoder = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] })
  let stderr = '', encoderError, encoderClosed = false, exitCode, exitSignal, framesWritten = 0
  encoder.stderr.on('data', data => { stderr = (stderr + data).slice(-30000) })
  encoder.stdin.on('error', error => { encoderError = error })
  const finished = new Promise((resolve, reject) => {
    encoder.once('error', reject)
    encoder.once('close', (code, signal) => {
      encoderClosed = true
      exitCode = code
      exitSignal = signal
      code === 0 ? resolve() : reject(new Error(`FFmpeg exit ${code} (${signal}): ${stderr}`))
    })
  })
  // Attach rejection immediately, even while the frame producer is working.
  finished.catch(() => {})
  let timedOut = false
  const timer = setTimeout(() => { timedOut = true; encoder.kill('SIGKILL') }, timeoutMs)
  let drawMs = 0
  try {
    for (let frame = 0; frame < frames; frame++) {
      if (encoderError) throw encoderError
      if (encoderClosed) throw new Error('Encoder closed before all frames were written')
      const drawStart = performance.now(), t = frame / fps
      const pulse = Math.exp(-(t % 0.5) * 20)
      ctx.globalCompositeOperation = 'source-over'
      const background = ctx.createLinearGradient(0, 0, width, height)
      background.addColorStop(0, '#07091a'); background.addColorStop(1, '#30124b')
      ctx.fillStyle = background; ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = `rgba(70,180,255,${0.2 + pulse * 0.4})`; ctx.lineWidth = 2
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath(); ctx.moveTo(width / 2, height * 0.46)
        ctx.lineTo(width / 2 + i * 160, height); ctx.stroke()
      }
      for (let i = 0; i < 12; i++) {
        const y = height * 0.46 + ((i * height * 0.047 + t * 60) % (height * 0.54))
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const p of particles) {
        const x = (p.x + Math.sin(t + p.y) * 30 + width) % width
        const y = (p.y - t * p.speed + height * 2) % height
        const radius = p.size * (4 + pulse * 5)
        ctx.globalAlpha = 0.35 + pulse * 0.35
        ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2)
      }
      ctx.globalAlpha = 1
      for (let layer = 5; layer >= 0; layer--) {
        ctx.strokeStyle = `rgba(120,100,255,${0.08 + (5 - layer) * 0.05})`
        ctx.lineWidth = 2 + layer * 4
        ctx.beginPath(); ctx.arc(width / 2, height * 0.46, Math.min(width, height) * 0.16 + pulse * 30, 0, Math.PI * 2); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'
      ctx.font = 'bold 42px StudioBenchmark'
      ctx.fillText('MUSICA REPUBLICA', width / 2, height * 0.15, width - 60)
      ctx.font = '22px StudioBenchmark'
      ctx.fillText('Local procedural animation test • original synthetic audio', width / 2, height * 0.215, width - 60)
      ctx.font = '18px StudioBenchmark'
      ctx.fillText(`${seconds}-second benchmark — not the finished Video Studio`, width / 2, height * 0.92, width - 60)
      drawMs += performance.now() - drawStart
      const raw = Buffer.from(ctx.getImageData(0, 0, width, height).data.buffer)
      if (!encoder.stdin.write(raw)) {
        // A killed child can close stdin without emitting drain. Race its
        // completion and remove listeners, so failure cannot hang the producer.
        await new Promise((resolve, reject) => {
          const cleanup = () => {
            encoder.stdin.off('drain', onDrain)
            encoder.stdin.off('error', onError)
            encoder.off('close', onClose)
          }
          const onDrain = () => { cleanup(); resolve() }
          const onError = error => { cleanup(); reject(error) }
          const onClose = () => { cleanup(); reject(new Error('Encoder closed during frame write')) }
          encoder.stdin.once('drain', onDrain)
          encoder.stdin.once('error', onError)
          encoder.once('close', onClose)
          if (encoderClosed || encoderError) onError(encoderError || new Error('Encoder already closed'))
        })
      }
      framesWritten++
      if (fault === 'encoder-midstream' && framesWritten === 30) {
        encoder.kill('SIGKILL')
        await finished
      }
    }
    encoder.stdin.end()
    await finished
  } catch (error) {
    encoder.kill('SIGKILL')
    await finished.catch(() => {})
    fs.writeFileSync(path.join(output, 'encoder.log'), stderr)
    fs.writeFileSync(path.join(output, 'failure.json'), JSON.stringify({
      reason: timedOut ? 'BENCHMARK_TIMEOUT' : 'ENCODER_FAILURE',
      encoderPid: encoder.pid, encoderClosed, exitCode, exitSignal, framesWritten,
      elapsedSeconds: (performance.now() - started) / 1000,
      partialOutputBytes: fs.existsSync(mp4) ? fs.statSync(mp4).size : 0,
      peakScratchBytes,
    }, null, 2) + '\n')
    throw new Error(timedOut ? 'BENCHMARK_TIMEOUT: encoder killed and partial output removed' : `ENCODER_FAILURE: ${error.message}`)
  } finally { clearTimeout(timer) }
  const renderSeconds = (performance.now() - started) / 1000
  const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', mp4], { encoding: 'utf8', timeout: 30000 })
  if (probe.status !== 0) throw new Error(probe.stderr || 'ffprobe failed')
  const metadata = JSON.parse(probe.stdout), streams = metadata.streams
  const video = streams.find(s => s.codec_type === 'video'), sound = streams.find(s => s.codec_type === 'audio')
  const deltaMs = Math.abs(Number(video?.duration) - Number(sound?.duration)) * 1000
  if (streams.length !== 2 || video?.codec_name !== 'h264' || sound?.codec_name !== 'aac'
    || video.width !== width || video.height !== height || video.pix_fmt !== 'yuv420p'
    || video.profile !== 'High' || video.avg_frame_rate !== '30/1'
    || Number(video.nb_frames) !== frames || Number(video.nb_read_frames) !== frames
    || ![metadata.format.duration, video.duration, sound.duration].every(value =>
      Number.isFinite(Number(value)) && Math.abs(Number(value) - seconds) <= 0.1)
    || Math.abs(Number(metadata.format.duration) - seconds) > 0.1 || !(deltaMs <= 40)) {
    throw new Error(`Output verification failed: ${probe.stdout}`)
  }
  const thumb = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', '1.5', '-i', mp4,
    '-frames:v', '1', path.join(output, 'thumbnail.jpg')], { encoding: 'utf8', timeout: 15000 })
  if (thumb.status !== 0) throw new Error(thumb.stderr || 'Thumbnail failed')
  const decodeStarted = performance.now()
  const decode = spawnSync('ffmpeg', ['-v', 'error', '-xerror', '-err_detect', 'explode',
    '-i', mp4, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'],
  { encoding: 'utf8', timeout: 30000 })
  if (decode.status !== 0 || decode.stderr.trim()) throw new Error(decode.stderr || 'Full decode failed')
  const rssMatch = /maxrss=(\d+)KiB/.exec(stderr)
  if (!rssMatch || Number(rssMatch[1]) <= 0) throw new Error('Encoder peak RSS measurement missing')
  const report = {
    scope: `One local ${seconds}-second Skia benchmark; not production capacity or full Studio acceptance`,
    node: process.version, canvasVersion: require('@napi-rs/canvas/package.json').version,
    width, height, fps, frames, particles: particles.length,
    renderSeconds, effectiveFramesPerSecond: frames / renderSeconds, drawingSeconds: drawMs / 1000,
    totalSeconds: (performance.now() - setupStarted) / 1000,
    decodeSeconds: (performance.now() - decodeStarted) / 1000,
    nodePeakRssMiB: process.resourceUsage().maxRSS / 1024,
    ffmpegPeakRssMiB: Number(rssMatch[1]) / 1024,
    memoryNote: 'Individual process peak RSS, not simultaneous aggregate or container peak',
    bytes: fs.statSync(mp4).size, requestedSeconds: seconds,
    peakScratchBytes,
    scratchNote: 'Exact logical size from stat of sole scratch WAV, not allocated disk blocks or OS cache; frames streamed; workspace removed on success/failure',
    decodedVideoFrames: Number(video.nb_read_frames),
    videoSeconds: Number(video.duration), audioSeconds: Number(sound.duration),
    avDeltaMs: deltaMs, formatSeconds: Number(metadata.format.duration),
    font: 'Bundled DejaVu Sans with distribution licence', audio: 'Locally synthesized 120 BPM pulses and sine tone; no third-party recording',
    verification: `PASS: H.264 High, AAC, yuv420p, ${frames} frames at 30fps, requested dimensions and duration, A/V delta <=40ms; full decode`,
  }
  fs.writeFileSync(path.join(output, 'ffprobe.json'), probe.stdout)
  fs.writeFileSync(path.join(output, 'encoder.log'), stderr)
  fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report, null, 2))
}
main().catch(error => { console.error(error); process.exitCode = 1 })
