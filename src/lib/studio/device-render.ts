import { drawStudioFrame } from './scenes'
import { interpretPrompt } from './interpret'
import type { StudioAspect } from './types'

const MAX_BYTES = 30 * 1024 * 1024
// Prepare before the Generate gesture. A fresh recording context must not age
// while files are decoded: some browsers retain that age in audio timestamps.
const preparedAudio = new WeakMap<Blob, AudioBuffer>()
type Support = { supported: boolean; mimeType: string; extension: string; reason?: string }
export function deviceRecordingSupport(): Support {
  const unavailable = (reason: string): Support => ({ supported: false, mimeType: '', extension: '', reason })
  if (typeof window === 'undefined' || !window.isSecureContext) return unavailable('Open this page over HTTPS to create videos.')
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !window.AudioContext || !window.OfflineAudioContext || !AudioContext.prototype.createMediaStreamDestination) {
    return unavailable('This browser cannot record canvas video with audio. Try a current Chrome, Edge or Safari browser.')
  }
  for (const mimeType of ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/mp4', 'video/webm']) {
    if (MediaRecorder.isTypeSupported(mimeType)) return { supported: true, mimeType, extension: mimeType.startsWith('video/mp4') ? 'mp4' : 'webm' }
  }
  return unavailable('This browser has no supported video-and-audio recording format. Try a current Chrome or Edge browser.')
}

function audioMetadata(audio: HTMLAudioElement, signal?: AbortSignal): Promise<number> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(new Error('Audio took too long to load. Try a smaller or different audio file.')), 15000)
    const finish = (error?: Error) => {
      clearTimeout(timer); audio.onloadedmetadata = null; audio.onerror = null
      signal?.removeEventListener('abort', aborted)
      if (error) reject(error); else resolve(audio.duration)
    }
    const aborted = () => finish(new DOMException('Video creation cancelled.', 'AbortError'))
    signal?.addEventListener('abort', aborted, { once: true })
    if (signal?.aborted) { aborted(); return }
    audio.onloadedmetadata = () => finish()
    audio.onerror = () => finish(new Error('This browser could not decode the audio. Try MP3, WAV or M4A.'))
    audio.load()
  })
}
export async function inspectDeviceAudio(blob: Blob): Promise<{ duration: number }> {
  if (!blob.size || blob.size > MAX_BYTES) throw new Error('Choose a non-empty audio file up to 30 MiB.')
  const prepared = preparedAudio.get(blob)
  if (prepared) return { duration: prepared.duration }
  const url = URL.createObjectURL(blob), audio = new Audio()
  audio.preload = 'metadata'; audio.src = url
  try {
    const duration = await audioMetadata(audio)
    if (!Number.isFinite(duration) || duration < 15 || duration > 300) throw new Error('Choose audio between 15 seconds and 5 minutes long for device-based creation.')
    const decoder = new OfflineAudioContext(1, 1, 44100)
    const decoded = await decoder.decodeAudioData(await blob.arrayBuffer()).catch(() => { throw new Error('Could not decode this recording on your device. Try a smaller MP3 or WAV file.') })
    if (decoded.numberOfChannels > 2 || decoded.length * decoded.numberOfChannels * 4 > 120 * 1024 * 1024) throw new Error('This audio needs too much device memory. Choose a shorter mono or stereo recording.')
    if (decoded.duration < 15 || decoded.duration > 300) throw new Error('Choose audio between 15 seconds and 5 minutes long.')
    preparedAudio.set(blob, decoded)
    return { duration: decoded.duration }
  } finally { audio.removeAttribute('src'); audio.load(); URL.revokeObjectURL(url) }
}
type RenderInput = {
  blob: Blob; title: string; artist: string; prompt: string; startSeconds: number
  durationSeconds: number; aspect: StudioAspect; rights: boolean[]
  signal: AbortSignal; onProgress: (progress: number, stage: string) => void
}
export async function renderDeviceVideo(input: RenderInput): Promise<{ blob: Blob; mimeType: string; extension: string }> {
  const support = deviceRecordingSupport()
  if (!support.supported) throw new Error(support.reason)
  if (input.rights.length !== 4 || !input.rights.every(value => value === true)) throw new Error('Confirm all four rights statements before creating a video.')
  if (!input.blob.size || input.blob.size > MAX_BYTES) throw new Error('Choose audio up to 30 MiB.')
  if (![15, 20, 30].includes(input.durationSeconds) || !Number.isFinite(input.startSeconds) || input.startSeconds < 0) throw new Error('Choose a valid start and a 15, 20 or 30-second clip.')
  const sizes = { landscape: [1280, 720], portrait: [720, 1280], square: [720, 720] } as const
  const dimensions = sizes[input.aspect]
  if (!dimensions) throw new Error('Choose a supported frame shape.')
  const spec = interpretPrompt(input.prompt)
  const decoded = preparedAudio.get(input.blob)
  if (!decoded) throw new Error('Select your audio again and let it finish preparing before creating a video.')
  if (input.startSeconds + input.durationSeconds > decoded.duration + 0.01) throw new Error('The selected clip extends beyond the audio. Choose an earlier start or shorter clip.')
  const abortError = () => new DOMException('Video creation cancelled. No partial video was kept.', 'AbortError')
  if (input.signal.aborted) throw abortError()
  // Called directly from the Generate gesture to unlock Web Audio on mobile.
  const context = new AudioContext()
  const canvas = document.createElement('canvas')
  canvas.width = dimensions[0]; canvas.height = dimensions[1]
  const ctx = canvas.getContext('2d', { alpha: false })
  let capture: MediaStream | undefined, recorder: MediaRecorder | undefined, source: AudioBufferSourceNode | undefined
  let frame = 0, timer: ReturnType<typeof setTimeout> | undefined
  let abort: (() => void) | undefined, visibility: (() => void) | undefined
  try {
    await context.resume()
    if (!ctx || context.state !== 'running') throw new Error('Audio could not start. Tap Create again, or try a different browser.')
    input.onProgress(0, 'Starting recording on this device')
    if (input.signal.aborted) throw abortError()
    source = context.createBufferSource()
    source.buffer = decoded
    const analyser = context.createAnalyser(), destination = context.createMediaStreamDestination()
    analyser.fftSize = 1024
    source.connect(analyser); analyser.connect(destination)
    // No speaker destination: the source is recorded without overlapping playback.
    if (document.hidden) throw new Error('Keep this tab visible while creating a video.')
    drawStudioFrame(ctx, canvas.width, canvas.height, 0, 0, spec, input.title, input.artist)
    capture = canvas.captureStream(30)
    for (const track of destination.stream.getAudioTracks()) capture.addTrack(track)
    recorder = new MediaRecorder(capture, { mimeType: support.mimeType, videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 })
    const activeRecorder = recorder, chunks: Blob[] = []
    let bytes = 0
    const output = await new Promise<Blob>((resolve, reject) => {
      let settled = false, completed = false, lastAudioTime = context.currentTime, lastAdvance = performance.now()
      let startAt = 0
      const fail = (error: Error) => {
        if (settled) return
        settled = true; cancelAnimationFrame(frame)
        try { source?.stop() } catch { /* May be cancelled before scheduling. */ }
        if (activeRecorder.state !== 'inactive') activeRecorder.stop()
        chunks.length = 0; reject(error)
      }
      abort = () => fail(abortError())
      visibility = () => { if (document.hidden) fail(new Error('Video creation stopped because this tab was hidden. Keep the page visible and try again.')) }
      input.signal.addEventListener('abort', abort, { once: true })
      document.addEventListener('visibilitychange', visibility)
      activeRecorder.onerror = () => fail(new Error('Your browser could not finish recording. Try a shorter clip or another browser.'))
      activeRecorder.ondataavailable = event => {
        if (settled || !event.data.size) return
        bytes += event.data.size
        if (bytes > 60 * 1024 * 1024) { fail(new Error('This recording exceeded the device size limit. Try a shorter clip.')); return }
        chunks.push(event.data)
      }
      activeRecorder.onstop = () => {
        if (settled) return
        settled = true
        if (!completed || !chunks.length) { reject(new Error('No complete video was recorded. Please try again.')); return }
        resolve(new Blob(chunks, { type: activeRecorder.mimeType || support.mimeType }))
      }
      const complete = () => {
        if (completed || settled) return
        completed = true; cancelAnimationFrame(frame)
        try { source?.stop() } catch { /* Already ended at the scheduled boundary. */ }
        input.onProgress(99, 'Finishing the video file')
        if (activeRecorder.state !== 'inactive') activeRecorder.stop()
      }
      source!.onended = complete
      const values = new Float32Array(analyser.fftSize)
      const tick = () => {
        if (completed || settled) return
        if (context.state !== 'running' || activeRecorder.state !== 'recording') { fail(new Error('The device interrupted recording. Keep this tab open and try again.')); return }
        const elapsed = Math.max(0, context.currentTime - startAt)
        if (context.currentTime > lastAudioTime + 0.01) { lastAudioTime = context.currentTime; lastAdvance = performance.now() }
        if (performance.now() - lastAdvance > 6000) { fail(new Error('Audio stopped advancing. Keep the device awake and try a smaller audio file.')); return }
        analyser.getFloatTimeDomainData(values)
        let total = 0; for (const value of values) total += value * value
        drawStudioFrame(ctx, canvas.width, canvas.height, elapsed, Math.min(1, Math.sqrt(total / values.length) * 4), spec, input.title.slice(0, 100), input.artist.slice(0, 100))
        input.onProgress(Math.min(98, Math.round(elapsed / input.durationSeconds * 98)), `Recording on this device · ${Math.min(input.durationSeconds, Math.floor(elapsed))}/${input.durationSeconds}s`)
        if (elapsed >= input.durationSeconds) { complete(); return }
        frame = requestAnimationFrame(tick)
      }
      timer = setTimeout(() => fail(new Error('Recording took too long. Keep the page visible and try again.')), (input.durationSeconds + 25) * 1000)
      if (document.hidden || input.signal.aborted) { fail(input.signal.aborted ? abortError() : new Error('Keep this tab visible while creating a video.')); return }
      activeRecorder.start(500)
      context.resume().then(() => {
        if (settled) return
        startAt = context.currentTime + 0.05
        source!.start(startAt, input.startSeconds, input.durationSeconds)
        frame = requestAnimationFrame(tick)
      }).catch(() => fail(new Error('Audio could not start recording. Tap Create again or try a different browser.')))
    })
    if (input.signal.aborted) throw abortError()
    input.onProgress(100, 'Ready to preview and download')
    const mimeType = output.type
    return { blob: output, mimeType, extension: mimeType.startsWith('video/mp4') ? 'mp4' : 'webm' }
  } finally {
    cancelAnimationFrame(frame); if (timer) clearTimeout(timer)
    if (abort) input.signal.removeEventListener('abort', abort)
    if (visibility) document.removeEventListener('visibilitychange', visibility)
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    if (source) {
      source.onended = null
      try { source.stop() } catch { /* Source might not have started. */ }
      source.disconnect()
    }
    capture?.getTracks().forEach(track => track.stop())
    await context.close().catch(() => {})
  }
}
