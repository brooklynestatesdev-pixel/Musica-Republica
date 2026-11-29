import { drawDeviceFrame } from './device-scenes'
import { interpretPrompt } from './interpret'
import { interpretCartoonDirection } from './cartoon-direction'
import type { StudioAspect } from './types'
import { DEFAULT_VISUAL_OPTIONS, visualOptionsError, type StudioArtwork, type StudioVisualOptions } from './visual-options'

const MAX_BYTES = 30 * 1024 * 1024
const preparedAudio = new WeakMap<Blob, AudioBuffer>()
type Support = { supported: boolean; mimeType: string; extension: string; reason?: string }

export function deviceRecordingSupport(): Support {
  const unavailable = (reason: string): Support => ({ supported: false, mimeType: '', extension: '', reason })
  if (typeof window === 'undefined' || !window.isSecureContext) return unavailable('Open this page over HTTPS to create videos.')
  if (!('VideoEncoder' in window) || typeof window.VideoEncoder !== 'function' ||
      !('AudioEncoder' in window) || typeof window.AudioEncoder !== 'function' ||
      !window.OfflineAudioContext || !window.AudioBuffer) {
    return unavailable('This browser cannot encode video with exact audio timing. Try a current Chrome or Edge browser.')
  }
  // The real codec capabilities (which vary by OS and frame size) are checked
  // before encoding. Never claim MP4 support from MediaRecorder capabilities.
  return { supported: true, mimeType: 'video/webm', extension: 'webm' }
}

function audioMetadata(audio: HTMLAudioElement): Promise<number> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(new Error('Audio took too long to load. Try a smaller or different audio file.')), 15000)
    const finish = (error?: Error) => {
      clearTimeout(timer); audio.onloadedmetadata = null; audio.onerror = null
      if (error) reject(error); else resolve(audio.duration)
    }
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
    const decoder = new OfflineAudioContext(1, 1, 48000)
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
  visuals?: StudioVisualOptions; artwork?: StudioArtwork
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
  let visuals = input.visuals ?? DEFAULT_VISUAL_OPTIONS
  const visualError = visualOptionsError(visuals)
  if (visualError) throw new Error(visualError)
  if (visuals.mode === 'cartoon') {
    const interpreted = interpretCartoonDirection(input.prompt, visuals.cartoonScene)
    if (interpreted.error) throw new Error(`${interpreted.error} ${interpreted.unsupported.join('. ')}`)
    visuals = { ...visuals, cartoonDirection: interpreted.direction, cartoonPlan: interpreted.plan }
  }
  if (visuals.mode === 'lyrics' && input.artwork && (!input.artwork.image.width || !input.artwork.image.height)) {
    throw new Error('The selected artwork is no longer available. Choose it again.')
  }
  const decoded = preparedAudio.get(input.blob)
  if (!decoded) throw new Error('Select your audio again and let it finish preparing before creating a video.')
  if (input.startSeconds + input.durationSeconds > decoded.duration + 0.001) throw new Error('The selected clip extends beyond the audio. Choose an earlier start or shorter clip.')
  const abortError = () => new DOMException('Video creation cancelled. No partial video was kept.', 'AbortError')
  const began = performance.now()
  let interruption: Error | undefined
  const check = () => {
    if (input.signal.aborted) throw abortError()
    if (interruption) throw interruption
    if (document.hidden) throw new Error('Video creation stopped because this tab was hidden. Keep the page visible and try again.')
    if (performance.now() - began > 120000) throw new Error('Encoding took too long. Try a shorter clip or a faster device.')
  }
  check()
  input.onProgress(0, 'Checking device encoders')
  const { Output, BufferTarget, CanvasSource, AudioBufferSource, Mp4OutputFormat, WebMOutputFormat, canEncodeVideo, canEncodeAudio, Quality } = await import('mediabunny')
  check()
  const [width, height] = dimensions
  const audioOptions = { numberOfChannels: decoded.numberOfChannels, sampleRate: decoded.sampleRate }
  const videoOptions = { width, height }
  const mp4 = await canEncodeVideo('avc', videoOptions) && await canEncodeAudio('aac', audioOptions)
  const videoCodec = mp4 ? 'avc' : await canEncodeVideo('vp8', videoOptions) ? 'vp8' : 'vp9'
  if (!mp4 && (!(await canEncodeVideo(videoCodec, videoOptions)) || !(await canEncodeAudio('opus', audioOptions)))) {
    throw new Error('This device has no supported video-and-audio encoder for this frame shape. Try a current Chrome or Edge browser on another device.')
  }
  check()
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Your browser could not prepare the video canvas.')
  const clip = new AudioBuffer({ numberOfChannels: decoded.numberOfChannels, length: Math.round(input.durationSeconds * decoded.sampleRate), sampleRate: decoded.sampleRate })
  const offset = Math.round(input.startSeconds * decoded.sampleRate)
  for (let channel = 0; channel < clip.numberOfChannels; channel++) {
    clip.copyToChannel(decoded.getChannelData(channel).subarray(offset, offset + clip.length), channel)
  }
  const target = new BufferTarget()
  const format = mp4 ? new Mp4OutputFormat() : new WebMOutputFormat()
  const output = new Output({ format, target })
  const video = new CanvasSource(canvas, { codec: videoCodec, quality: new Quality({ bitrate: 2500000 }) })
  const audio = new AudioBufferSource({ codec: mp4 ? 'aac' : 'opus', quality: new Quality({ bitrate: 128000 }) })
  output.addVideoTrack(video, { frameRate: 30 })
  output.addAudioTrack(audio)
  output.setMetadataTags({ title: input.title.slice(0, 100), artist: input.artist.slice(0, 100) })
  const stop = (error: Error) => {
    if (output.state === 'finalized' || interruption) return
    interruption = error
    void output.cancel().catch(() => {})
  }
  const abort = () => stop(abortError())
  const visibility = () => { if (document.hidden) stop(new Error('Video creation stopped because this tab was hidden. Keep the page visible and try again.')) }
  input.signal.addEventListener('abort', abort, { once: true })
  document.addEventListener('visibilitychange', visibility)
  const timeout = setTimeout(() => stop(new Error('Encoding took too long. Try a shorter clip or a faster device.')), 120000)
  const unlisten = target.on('write', ({ end }) => { if (end > 60 * 1024 * 1024) stop(new Error('The video exceeded the device size limit. Try a shorter clip.')) })
  try {
    check()
    await output.start()
    input.onProgress(2, 'Encoding your chosen audio segment')
    // AudioBufferSource starts at timestamp zero, independently of wall-clock,
    // hardware wake-up, canvas initialization or UI scheduling delays.
    await audio.add(clip)
    audio.close()
    const samples = clip.getChannelData(0), frames = input.durationSeconds * 30
    for (let i = 0; i < frames; i++) {
      check()
      const time = i / 30, start = Math.floor(time * clip.sampleRate)
      let sum = 0, count = 0
      for (let j = start; j < Math.min(start + 1600, samples.length); j++) { sum += samples[j] * samples[j]; count++ }
      drawDeviceFrame(ctx, width, height, time, Math.min(1, Math.sqrt(sum / Math.max(1, count)) * 4), spec, input.title.slice(0, 100), input.artist.slice(0, 100), visuals, input.artwork, input.durationSeconds)
      await video.add(time, 1 / 30, { keyFrame: i % 60 === 0 })
      input.onProgress(Math.min(97, 3 + Math.floor((i + 1) / frames * 94)), `Encoding frame ${i + 1}/${frames} on this device`)
      // Keep cancellation and the UI responsive, including software encoders.
      if (i % 5 === 0) await new Promise(resolve => setTimeout(resolve, 0))
    }
    video.close()
    check()
    input.onProgress(99, 'Finishing the video file')
    await output.finalize()
    check()
    if (!target.buffer?.byteLength) throw new Error('No complete video was encoded. Please try again.')
    const mimeType = format.mimeType
    const blob = new Blob([target.buffer], { type: mimeType })
    input.onProgress(100, 'Ready to preview and download')
    return { blob, mimeType, extension: mp4 ? 'mp4' : 'webm' }
  } catch (error) {
    if (input.signal.aborted) throw abortError()
    throw interruption || error
  } finally {
    clearTimeout(timeout); unlisten()
    input.signal.removeEventListener('abort', abort)
    document.removeEventListener('visibilitychange', visibility)
    if (output.state !== 'finalized') await output.cancel().catch(() => {})
  }
}
