'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { interpretPrompt } from '@/lib/studio/interpret'
import { CARTOON_CAMERA_LABELS, cartoonShotAtTime, describeCartoonShot, interpretCartoonDirection } from '@/lib/studio/cartoon-direction'
import { deviceRecordingSupport, inspectDeviceAudio, renderDeviceVideo } from '@/lib/studio/device-render'
import { DEVICE_EXPORT_VERIFIED } from '@/lib/studio/device-release'
import { prepareDeviceArtwork } from '@/lib/studio/device-artwork'
import { DEFAULT_VISUAL_OPTIONS, MAX_LYRIC_CHARACTERS, MAX_LYRIC_LINES, lyricLines, visualOptionsError, type CartoonScene, type StudioArtwork, type StudioVisualOptions } from '@/lib/studio/visual-options'
import { drawDeviceFrame } from '@/lib/studio/device-scenes'
import type { StudioAspect, StudioSpec } from '@/lib/studio/types'
import styles from './StudioPage.module.css'

const examples = [
  'A midnight drive through a city that never quite comes into focus',
  'A long road into a copper sunset, quiet and open',
  'Slow concentric rings that bloom and recede like a held note',
  'A rain-lit skyline, small windows flickering against the dark',
]
const cartoonExamples = [
  'A person wearing a white shirt playing guitar on a stage',
  'A person wearing a red shirt walking in a forest, then dancing on a beach, slow zoom in',
  'Two performers wearing blue shirts jumping in a city at night, then waving at sunset, slow camera pan',
]
const rightsLabels = [
  'I own or have licensed the audio I am using.',
  'I have permission to use any artwork or lyrics included in this video.',
  'I am responsible for commercial copyright use and clearance.',
  'I will not use someone’s likeness without their consent.',
]
const fallbackSpec: StudioSpec = interpretPrompt('')
const durations = [15, 20, 30] as const
const MAX_AUDIO_BYTES = 30 * 1024 * 1024
const MIN_AUDIO_SECONDS = 15

type Access = 'loading' | 'ready' | 'anonymous' | 'artist-only' | 'error'
type DeviceTrack = { id: string; title: string; duration: number; available: boolean }
type DeviceData = { user: { id: string; name: string }; tracks: DeviceTrack[] }
type DeviceSupport = ReturnType<typeof deviceRecordingSupport>
type DeviceVideo = { blob: Blob; extension: string; mimeType: string }

async function readError(response: Response) {
  try {
    const body = await response.json()
    return body.error || body.message || `Request failed (${response.status})`
  } catch {
    return `Request failed (${response.status})`
  }
}
function formatTime(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}
function formatShotTime(seconds: number) {
  const tenths = Math.round(seconds * 10)
  return `${formatTime(tenths / 10)}${tenths % 10 ? `.${tenths % 10}` : ''}`
}
function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}
function safeFileName(value: string) {
  return value.trim().replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'musica-republica-video'
}

export default function StudioPage() {
  const { data: session, status: sessionStatus } = useSession()
  const userId = (session?.user as ({ id?: string } | undefined))?.id
  const [access, setAccess] = useState<Access>('loading')
  const [device, setDevice] = useState<DeviceData | null>(null)
  const [pageError, setPageError] = useState('')
  const [prompt, setPrompt] = useState('')
  const [title, setTitle] = useState('')
  const [trackId, setTrackId] = useState('')
  const [sourceBlob, setSourceBlob] = useState<Blob | null>(null)
  const [sourceName, setSourceName] = useState('')
  const [sourceDuration, setSourceDuration] = useState(0)
  const [sourceError, setSourceError] = useState('')
  const [sourceLoading, setSourceLoading] = useState(false)
  const [sourceUrl, setSourceUrl] = useState('')
  const [output, setOutput] = useState<DeviceVideo | null>(null)
  const [outputUrl, setOutputUrl] = useState('')
  const [start, setStart] = useState(0)
  const [duration, setDuration] = useState<15 | 20 | 30>(15)
  const [aspect, setAspect] = useState<StudioAspect>('landscape')
  const [rights, setRights] = useState([false, false, false, false])
  const [spec, setSpec] = useState<StudioSpec | null>(null)
  const [interpretedPrompt, setInterpretedPrompt] = useState('')
  const [busy, setBusy] = useState<'interpret' | 'render' | ''>('')
  const [renderProgress, setRenderProgress] = useState(0)
  const [renderStage, setRenderStage] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [previewTime, setPreviewTime] = useState(0)
  const [support, setSupport] = useState<DeviceSupport | null>(null)
  const [visuals, setVisuals] = useState<StudioVisualOptions>(DEFAULT_VISUAL_OPTIONS)
  const [artwork, setArtwork] = useState<StudioArtwork | null>(null)
  const [artworkPreview, setArtworkPreview] = useState('')
  const [artworkLoading, setArtworkLoading] = useState(false)
  const [artworkError, setArtworkError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const artworkFileRef = useRef<HTMLInputElement>(null)
  const sourceAudioRef = useRef<HTMLAudioElement>(null)
  const outputVideoRef = useRef<HTMLVideoElement>(null)
  const renderAbortRef = useRef<AbortController | null>(null)
  const sourceAbortRef = useRef<AbortController | null>(null)
  const sourceGenerationRef = useRef(0)
  const interpretationGenerationRef = useRef(0)
  const artworkGenerationRef = useRef(0)
  const promptValueRef = useRef('')
  const cartoonInterpretation = useMemo(() => interpretCartoonDirection(prompt, visuals.cartoonScene), [prompt, visuals.cartoonScene])
  const directedVisuals = useMemo(() => visuals.mode === 'cartoon'
    ? { ...visuals, cartoonDirection: cartoonInterpretation.direction, cartoonPlan: cartoonInterpretation.plan }
    : visuals, [visuals, cartoonInterpretation])
  const previewShot = cartoonShotAtTime(cartoonInterpretation.plan, previewTime % duration, duration)

  const clearSensitiveData = useCallback(() => {
    sourceGenerationRef.current += 1
    interpretationGenerationRef.current += 1
    artworkGenerationRef.current += 1
    sourceAudioRef.current?.pause()
    outputVideoRef.current?.pause()
    sourceAbortRef.current?.abort()
    renderAbortRef.current?.abort()
    sourceAbortRef.current = null
    renderAbortRef.current = null
    setDevice(null)
    setTrackId('')
    setSourceBlob(null)
    setSourceName('')
    setSourceDuration(0)
    setSourceError('')
    setSourceLoading(false)
    setOutput(null)
    setStart(0)
    setTitle('')
    setPrompt('')
    promptValueRef.current = ''
    setSpec(null)
    setInterpretedPrompt('')
    setRights([false, false, false, false])
    setVisuals(DEFAULT_VISUAL_OPTIONS)
    setArtwork(null)
    setArtworkPreview('')
    setArtworkLoading(false)
    setArtworkError('')
    setBusy('')
    setRenderProgress(0)
    setRenderStage('')
    setNotice('')
    setFormError('')
    if (fileRef.current) fileRef.current.value = ''
    if (artworkFileRef.current) artworkFileRef.current.value = ''
  }, [])

  const loadDevice = useCallback(async (signal: AbortSignal) => {
    setAccess('loading')
    setPageError('')
    try {
      const response = await fetch('/api/studio/device', { credentials: 'same-origin', cache: 'no-store', signal })
      if (response.status === 401) { setDevice(null); setAccess('anonymous'); return }
      if (response.status === 403) { setDevice(null); setAccess('artist-only'); return }
      if (!response.ok) throw new Error(await readError(response))
      const data = await response.json() as DeviceData
      if (signal.aborted) return
      setDevice(data)
      setAccess('ready')
    } catch (error) {
      if (signal.aborted) return
      setPageError(error instanceof Error ? error.message : 'The studio could not load.')
      setAccess('error')
    }
  }, [])

  useEffect(() => {
    if (sessionStatus === 'loading') return
    clearSensitiveData()
    const controller = new AbortController()
    void loadDevice(controller.signal)
    return () => {
      controller.abort()
      sourceAbortRef.current?.abort()
      renderAbortRef.current?.abort()
    }
  }, [sessionStatus, userId, clearSensitiveData, loadDevice])

  useEffect(() => {
    setSupport(deviceRecordingSupport())
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const bounds = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(bounds.width * ratio))
    const height = Math.max(1, Math.round(bounds.height * ratio))
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
    if (visuals.mode === 'cartoon' && cartoonInterpretation.error) {
      ctx.fillStyle = '#151025'; ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = '#ffffff'; ctx.font = `${Math.min(width * 0.04, 24)}px sans-serif`; ctx.textAlign = 'center'
      ctx.fillText('Edit unsupported instructions to preview', width / 2, height / 2, width * 0.9)
      return
    }
    drawDeviceFrame(ctx, width, height, previewTime % duration, 0.48, spec ?? fallbackSpec, title.trim() || 'A song in motion', device?.user.name ?? 'Your name', directedVisuals, artwork ?? undefined, duration)
  }, [previewTime, spec, title, device, aspect, visuals, directedVisuals, cartoonInterpretation, artwork, duration])

  useEffect(() => {
    if (busy === 'render') return
    const timer = window.setInterval(() => setPreviewTime(value => value + 0.035), 35)
    return () => window.clearInterval(timer)
  }, [busy])

  useEffect(() => {
    if (!sourceBlob) { setSourceUrl(''); return }
    const url = URL.createObjectURL(sourceBlob)
    setSourceUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [sourceBlob])

  useEffect(() => {
    if (!output) { setOutputUrl(''); return }
    const url = URL.createObjectURL(output.blob)
    setOutputUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [output])

  useEffect(() => {
    if (busy === 'render') sourceAudioRef.current?.pause()
  }, [busy])

  useEffect(() => () => {
    artworkGenerationRef.current += 1
    sourceAbortRef.current?.abort()
    renderAbortRef.current?.abort()
    sourceAbortRef.current = null
    renderAbortRef.current = null
  }, [])

  const sourceSelected = Boolean(sourceBlob)
  const sourceValid = sourceSelected && sourceDuration >= MIN_AUDIO_SECONDS && Number.isFinite(sourceDuration) && start >= 0 && start + duration <= sourceDuration
  const interpretedCurrentPrompt = !!spec && prompt.trim().length > 0 && prompt.trim() === interpretedPrompt
  const directionError = visuals.mode === 'cartoon'
    ? cartoonInterpretation.error || (prompt.trim() && !interpretedCurrentPrompt ? 'Check the current cartoon direction before creating your video.' : '')
    : visuals.mode === 'motion' && !interpretedCurrentPrompt ? 'Interpret your current direction to continue.' : ''
  const artworkReady = visuals.mode !== 'lyrics' || (!artworkLoading && !artworkError)
  const canCreate = access === 'ready' && !!support?.supported && sourceValid && !directionError && !visualOptionsError(visuals) && artworkReady && rights.length === 4 && rights.every(Boolean) && !busy && !sourceLoading
  const previewSpec = spec ?? fallbackSpec
  const signInHref = '/login?callbackUrl=/music-video'
  const formatLabel = output?.mimeType || 'Browser video'
  const extension = output?.extension.replace(/^\./, '') || ''

  function resetOutput() {
    setOutput(null)
    setOutputUrl('')
  }

  function changeVisuals(next: StudioVisualOptions) {
    setVisuals(next)
    resetOutput()
    setFormError('')
    setNotice('')
  }

  async function chooseArtwork(file?: File) {
    if (!file) return
    const generation = ++artworkGenerationRef.current
    resetOutput()
    setArtwork(null)
    setArtworkPreview('')
    setArtworkError('')
    setArtworkLoading(true)
    try {
      const prepared = await prepareDeviceArtwork(file)
      if (generation !== artworkGenerationRef.current) return
      const thumbnail = prepared.image.toDataURL('image/jpeg', 0.82)
      setArtwork(prepared)
      setArtworkPreview(thumbnail)
    } catch (error) {
      if (generation === artworkGenerationRef.current) setArtworkError(error instanceof Error ? error.message : 'This artwork could not be prepared locally.')
    } finally {
      if (generation === artworkGenerationRef.current) setArtworkLoading(false)
      if (generation === artworkGenerationRef.current && artworkFileRef.current) artworkFileRef.current.value = ''
    }
  }

  function removeArtwork() {
    artworkGenerationRef.current += 1
    setArtwork(null)
    setArtworkPreview('')
    setArtworkLoading(false)
    setArtworkError('')
    resetOutput()
    if (artworkFileRef.current) artworkFileRef.current.value = ''
  }

  async function chooseTrack(id: string) {
    sourceGenerationRef.current += 1
    const generation = sourceGenerationRef.current
    sourceAbortRef.current?.abort()
    renderAbortRef.current?.abort()
    resetOutput()
    setTrackId(id)
    setSourceBlob(null)
    setSourceName('')
    setSourceDuration(0)
    setStart(0)
    setSourceError('')
    setFormError('')
    setNotice('')
    setSourceLoading(false)
    if (!id) return
    const track = device?.tracks.find(item => item.id === id)
    if (!track?.available) {
      setSourceError('This catalogue track is not available for local video creation.')
      return
    }
    const controller = new AbortController()
    sourceAbortRef.current = controller
    setSourceLoading(true)
    try {
      const response = await fetch(`/api/studio/device?trackId=${encodeURIComponent(id)}`, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      if (!response.ok) throw new Error(await readError(response))
      const blob = await response.blob()
      if (generation !== sourceGenerationRef.current) return
      const metadata = await inspectDeviceAudio(blob)
      if (generation !== sourceGenerationRef.current) return
      setSourceBlob(blob)
      setSourceDuration(metadata.duration)
      setSourceName(track.title)
      if (metadata.duration < MIN_AUDIO_SECONDS) setSourceError('Choose audio that is at least 15 seconds long.')
      else setNotice(`Audio ready on this device · ${formatBytes(blob.size)}`)
    } catch (error) {
      if (controller.signal.aborted || generation !== sourceGenerationRef.current) return
      setTrackId('')
      setSourceError(error instanceof Error ? error.message : 'Could not read this track on your device.')
    } finally {
      if (generation === sourceGenerationRef.current) setSourceLoading(false)
    }
  }

  async function chooseFile(file?: File) {
    if (!file) return
    sourceGenerationRef.current += 1
    const generation = sourceGenerationRef.current
    sourceAbortRef.current?.abort()
    renderAbortRef.current?.abort()
    resetOutput()
    setTrackId('')
    setSourceBlob(null)
    setSourceName('')
    setSourceDuration(0)
    setStart(0)
    setSourceError('')
    setFormError('')
    setNotice('')
    setSourceLoading(false)
    if (file.size > MAX_AUDIO_BYTES) {
      setSourceError('Audio files must be 30 MiB or smaller.')
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    setSourceLoading(true)
    try {
      const metadata = await inspectDeviceAudio(file)
      if (generation !== sourceGenerationRef.current) return
      setSourceBlob(file)
      setSourceName(file.name)
      setSourceDuration(metadata.duration)
      if (metadata.duration < MIN_AUDIO_SECONDS) setSourceError('Choose audio that is at least 15 seconds long.')
      else setNotice(`Audio ready on this device · ${formatBytes(file.size)} · not uploaded`)
    } catch (error) {
      if (generation !== sourceGenerationRef.current) return
      setSourceError(error instanceof Error ? error.message : 'This audio could not be read.')
    } finally {
      if (generation === sourceGenerationRef.current) setSourceLoading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function removeAudio() {
    sourceGenerationRef.current += 1
    sourceAbortRef.current?.abort()
    renderAbortRef.current?.abort()
    setTrackId('')
    setSourceBlob(null)
    setSourceName('')
    setSourceDuration(0)
    setSourceLoading(false)
    setSourceError('')
    setStart(0)
    resetOutput()
    setNotice('')
  }

  async function interpret(showError = true) {
    const value = promptValueRef.current.trim()
    if (!value) {
      if (showError) setFormError('Write a visual direction first.')
      return
    }
    const generation = ++interpretationGenerationRef.current
    setBusy('interpret')
    setFormError('')
    try {
      const result = await interpretPrompt(value)
      if (generation !== interpretationGenerationRef.current) return
      setSpec(result)
      setInterpretedPrompt(value)
    } catch (error) {
      if (generation === interpretationGenerationRef.current && showError) setFormError(error instanceof Error ? error.message : 'The direction could not be interpreted.')
    } finally {
      if (generation === interpretationGenerationRef.current) setBusy(current => current === 'interpret' ? '' : current)
    }
  }

  function changePrompt(value: string) {
    promptValueRef.current = value
    interpretationGenerationRef.current += 1
    setBusy(current => current === 'interpret' ? '' : current)
    setPrompt(value)
    setSpec(null)
    setInterpretedPrompt('')
    resetOutput()
    setFormError('')
    setNotice('')
  }

  async function createVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    if (!support?.supported) { setFormError(support?.reason || 'This browser cannot create a video locally. Try a current version of Chrome, Edge, or Safari.'); return }
    if (!sourceBlob || !sourceValid) { setFormError('Choose valid audio and a segment that fits within it.'); return }
    const visualError = visualOptionsError(visuals)
    if (visualError) { setFormError(visualError); return }
    if (!artworkReady) { setFormError(artworkError || 'Wait for the local artwork to finish preparing.'); return }
    if (directionError) { setFormError(directionError); return }
    if (!rights.every(Boolean)) { setFormError('Confirm all four rights statements to continue.'); return }
    if (access !== 'ready' || !device || busy === 'render') return
    sourceAudioRef.current?.pause()
    outputVideoRef.current?.pause()
    const controller = new AbortController()
    renderAbortRef.current?.abort()
    renderAbortRef.current = controller
    setBusy('render')
    setRenderProgress(0)
    setRenderStage('Preparing your device')
    setNotice('')
    resetOutput()
    setFormError('')
    try {
      const result = await renderDeviceVideo({
        blob: sourceBlob,
        title: title.trim() || 'Untitled video',
        artist: device?.user.name ?? 'Independent artist',
        prompt: visuals.mode === 'cartoon' || interpretedCurrentPrompt ? prompt.trim() : '',
        startSeconds: Number(start),
        durationSeconds: duration,
        aspect,
        visuals,
        artwork: visuals.mode === 'lyrics' ? artwork ?? undefined : undefined,
        rights: [true, true, true, true],
        signal: controller.signal,
        onProgress: (progress, stage) => {
          if (controller.signal.aborted) return
          setRenderProgress(Math.max(0, Math.min(100, progress)))
          setRenderStage(stage)
        },
      })
      if (controller.signal.aborted) return
      setOutput({ blob: result.blob, extension: result.extension, mimeType: result.mimeType })
      setRenderProgress(100)
      setRenderStage('Ready to download')
      setNotice('Your video is ready on this device. Download it before leaving this page.')
    } catch (error) {
      if (!controller.signal.aborted) setFormError(error instanceof Error ? error.message : 'The local render did not finish. Check available memory and try again.')
    } finally {
      if (renderAbortRef.current === controller) {
        renderAbortRef.current = null
        setBusy(current => current === 'render' ? '' : current)
      }
    }
  }

  function cancelRender() {
    renderAbortRef.current?.abort()
    renderAbortRef.current = null
    resetOutput()
    setBusy('')
    setRenderProgress(0)
    setRenderStage('')
    setNotice('Render cancelled. The source audio and your direction are still here; no partial video was kept.')
    setFormError('')
  }

  const segmentEnd = start + duration
  const durationOptions = useMemo(() => durations, [])
  const outputFileName = `${safeFileName(title || sourceName.replace(/\.[^.]+$/, '') || 'musica-republica-video')}.${extension || 'webm'}`

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <div className={styles.topline}><span className={styles.wordmark}>MUSICA <b>REPUBLICA</b></span><span className={styles.toplineTag}>MUSIC VIDEO STUDIO <i>01 / 03</i></span></div>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span className={styles.liveDot} /> A studio for your own sound</p>
            <h1>Make a little<br /><em>motion</em> around it.</h1>
            <p className={styles.intro}>Turn audio you own into expressive motion, made right here on your device. No paid rendering service. No upload. No pretending it’s something it isn’t.</p>
          </div>
          <div className={styles.heroAside}>
            <div className={styles.previewShell}>
              <div className={styles.previewMeta}><span>STYLE PREVIEW</span><span className={styles.previewIndicator}>LIVE DRAW</span></div>
              <div className={`${styles.canvasFrame} ${styles[aspect]}`}><canvas ref={canvasRef} aria-label="Animated style preview; not synchronised to a song" /><span className={styles.canvasLabel}>Style preview · not song-synchronised</span></div>
              <div className={styles.previewFoot}><span>{visuals.mode === 'cartoon' ? `${previewShot.direction.scene.toUpperCase()} · SHOT ${previewShot.index + 1}/${cartoonInterpretation.plan.shots.length}` : visuals.mode.toUpperCase()} / {aspect.toUpperCase()}</span><span>{visuals.mode === 'cartoon' ? 'LOCAL ILLUSTRATED VIDEO' : visuals.mode === 'lyrics' ? 'LOCAL ARTWORK + LYRICS' : 'PROCEDURAL MOTION'}</span></div>
            </div>
            <p className={styles.capability}>{visuals.mode === 'cartoon' ? 'Free illustrated videos with supported actions, layered settings, camera moves and up to three shots. Made on your device, not unrestricted AI or real-person likenesses.' : visuals.mode === 'lyrics' ? 'Artwork and evenly timed lyric lines are prepared locally. No transcription or word-level singing sync.' : 'Procedural motion graphics. Not realistic AI footage or generated humans.'}</p>
          </div>
        </header>

        <div className={styles.devBanner}><span className={styles.bannerMark} aria-hidden="true">i</span><span><strong>Made on this device.</strong> Your selected audio and rendered video stay in this browser session. Nothing is uploaded or cloud-saved. Normal website hosting costs still apply.</span></div>

        {access === 'loading' && <section className={styles.loading} aria-label="Loading studio"><div className={styles.skeletonLine} /><div className={styles.skeletonBlock} /><div className={styles.skeletonLine} /></section>}
        {access === 'error' && <div className={styles.alertError} role="alert"><span>{pageError || 'The studio could not load.'}</span><button type="button" onClick={() => {
          const controller = new AbortController()
          void loadDevice(controller.signal)
        }}>Try again</button></div>}
        {access === 'anonymous' && <section className={styles.gate}>
          <div className={styles.gateIcon} aria-hidden="true"><span /><span /><span /></div>
          <div><p className={styles.eyebrow}>YOUR RECORDING, YOUR VISUAL</p><h2>Made for independent artists.</h2><p>Sign in with an artist account to use tracks from your catalogue or choose a local audio file. Local files are never uploaded. Create and download a video on this device.</p></div>
          <Link className={styles.primaryLink} href={signInHref}>Sign in to use the studio <span aria-hidden="true">↗</span></Link>
        </section>}
        {access === 'artist-only' && <div className={styles.alertInfo} role="status">The studio is available to artist accounts. Sign in with an artist profile to create a video. <Link href={signInHref}>Sign in</Link></div>}

        {access === 'ready' && device && <>
          {!DEVICE_EXPORT_VERIFIED && <div className={styles.alertInfo} role="note"><strong>Export testing is not finished.</strong> Browser recordings currently add a delay before the audio starts. This preview is for testing and is not ready for live use.</div>}
          {support && !support.supported && <div className={styles.alertInfo} role="status"><strong>This browser can’t create videos locally.</strong> {support.reason || 'Try a current version of Chrome, Edge, or Safari on a device with available memory.'}</div>}
          <div className={styles.alertInfo} role="note">Your device encodes the video. Keep this tab in the foreground and your device awake; slower phones may struggle. Audio must be 15 seconds–5 minutes and up to 30 MiB. Download your video before leaving. There is no server upload, cloud save, or extra paid rendering service.</div>
          {pageError && <div className={styles.alertError} role="alert"><span>{pageError}</span><button type="button" onClick={() => setPageError('')}>Dismiss</button></div>}
          <section className={styles.workspace}>
            <form className={styles.formPanel} onSubmit={createVideo}>
              <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>01 / SET THE SCENE</p><h2>Start with a song.</h2></div><span className={styles.stepCount}>AUDIO → VISUAL → VIDEO</span></div>
              <div className={styles.field}>
                <label htmlFor="studio-title">Video title <span className={styles.optional}>OPTIONAL</span></label>
                <input id="studio-title" className={styles.input} value={title} onChange={event => setTitle(event.target.value)} placeholder="Give this video a name" maxLength={100} disabled={busy === 'render'} />
              </div>
              <fieldset className={styles.fieldset}>
                <legend>Choose audio <span className={styles.required}>REQUIRED</span></legend>
                <label className={styles.selectLabel} htmlFor="studio-track">Your tracks</label>
                <select id="studio-track" className={styles.select} value={trackId} onChange={event => void chooseTrack(event.target.value)} disabled={busy === 'render' || sourceLoading}>
                  <option value="">Select a track from your catalogue</option>
                  {device.tracks.map(track => <option key={track.id} value={track.id} disabled={!track.available}>{track.title} · {formatTime(track.duration)}{track.available ? '' : ' · unavailable'}</option>)}
                </select>
                {device.tracks.length === 0 && <p className={styles.fieldHint}>No catalogue tracks are available. Choose an audio file you have the right to use instead.</p>}
                <div className={styles.orLine}><span>OR CHOOSE A LOCAL FILE</span></div>
                <input ref={fileRef} className={styles.fileInput} type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg" aria-label="Choose a local audio file" onChange={event => void chooseFile(event.target.files?.[0])} disabled={busy === 'render'} />
                <input ref={artworkFileRef} className={styles.fileInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose local artwork" onChange={event => void chooseArtwork(event.target.files?.[0])} disabled={busy === 'render' || artworkLoading} />
                <button className={styles.uploadButton} type="button" onClick={() => fileRef.current?.click()} disabled={busy === 'render' || sourceLoading}>＋ <span>{sourceLoading ? 'Reading audio on this device…' : 'Choose an audio file'}</span></button>
                {sourceLoading && <div className={styles.sourceLoading} aria-live="polite"><span className={styles.skeletonLine} /> Inspecting audio locally; it is not being uploaded.</div>}
                {sourceBlob && <div className={styles.assetChip}><span><strong>{sourceName}</strong><small>{formatTime(sourceDuration)} · {formatBytes(sourceBlob.size)} · local only</small></span><button type="button" aria-label="Remove selected audio" onClick={removeAudio} disabled={busy === 'render'}>Remove</button></div>}
                {sourceUrl && sourceBlob && busy !== 'render' && <audio ref={sourceAudioRef} className={styles.sourceAudio} controls preload="metadata" src={sourceUrl} aria-label="Listen to selected audio" />}
                {sourceError && <div className={styles.alertError} role="alert">{sourceError}</div>}
              </fieldset>
              <fieldset className={`${styles.fieldset} ${styles.visualFieldset}`}>
                <legend>Visual treatment <span className={styles.optional}>MOTION IS THE DEFAULT</span></legend>
                <div className={styles.visualModes} role="group" aria-label="Choose video visual treatment">
                  {(['motion', 'cartoon', 'lyrics'] as const).map(mode => <button key={mode} type="button" data-visual-mode={mode} aria-pressed={visuals.mode === mode} className={`${styles.visualMode} ${visuals.mode === mode ? styles.visualModeActive : ''}`} onClick={() => changeVisuals({ ...visuals, mode })} disabled={busy === 'render'}>
                    <span className={styles.modeMark} aria-hidden="true">{mode === 'motion' ? '01' : mode === 'cartoon' ? '02' : '03'}</span><strong>{mode === 'motion' ? 'Motion' : mode === 'cartoon' ? 'Cartoon' : 'Lyrics'}</strong><small>{mode === 'motion' ? 'Abstract, interpreted scene' : mode === 'cartoon' ? 'Illustrated performers' : 'Your words, timed to the clip'}</small>
                  </button>)}
                </div>
                {visuals.mode === 'cartoon' && <div className={styles.field}>
                  <label htmlFor="studio-cartoon-scene">Default cartoon setting</label>
                  <select id="studio-cartoon-scene" className={styles.select} value={visuals.cartoonScene} onChange={event => changeVisuals({ ...visuals, cartoonScene: event.target.value as CartoonScene })} disabled={busy === 'render'}>
                    <option value="stage">Warm stage</option><option value="city">After-dark city</option><option value="sunset">Copper sunset</option><option value="forest">Forest</option><option value="beach">Beach</option>
                  </select>
                  <p className={styles.fieldHint}>The prompt overrides this default when it names a setting. Use the direction field below to choose a shirt colour, action and time of day.</p>
                  <div className={styles.promptHead}><label htmlFor="studio-lyrics-cartoon">Add lyric lines <span className={styles.optional}>OPTIONAL</span></label><span>{visuals.lyrics.length}/{MAX_LYRIC_CHARACTERS}</span></div>
                  <textarea id="studio-lyrics-cartoon" className={`${styles.input} ${styles.lyricsTextarea}`} value={visuals.lyrics} onChange={event => changeVisuals({ ...visuals, lyrics: event.target.value.slice(0, MAX_LYRIC_CHARACTERS) })} maxLength={MAX_LYRIC_CHARACTERS} placeholder="Optional lyrics appear in the lower third" disabled={busy === 'render'} />
                  <p className={styles.fieldHint}>{lyricLines(visuals.lyrics).length}/{MAX_LYRIC_LINES} non-empty lines, evenly timed across {duration} seconds. No transcription or word-level singing sync.</p>
                  {visualOptionsError(visuals) && <p className={styles.visualError} role="alert">{visualOptionsError(visuals)}</p>}
                </div>}
                {visuals.mode === 'lyrics' && <div className={styles.lyricsPanel}>
                  <div className={styles.promptHead}><label htmlFor="studio-lyrics">Lyrics <span className={styles.required}>REQUIRED</span></label><span>{visuals.lyrics.length}/{MAX_LYRIC_CHARACTERS}</span></div>
                  <textarea id="studio-lyrics" className={`${styles.input} ${styles.lyricsTextarea}`} value={visuals.lyrics} onChange={event => changeVisuals({ ...visuals, lyrics: event.target.value.slice(0, MAX_LYRIC_CHARACTERS) })} maxLength={MAX_LYRIC_CHARACTERS} placeholder={'One lyric line per screen\nYour words, as you wrote them'} disabled={busy === 'render'} aria-describedby="studio-lyrics-note" />
                  <p id="studio-lyrics-note" className={styles.fieldHint}>{lyricLines(visuals.lyrics).length}/{MAX_LYRIC_LINES} non-empty lines; evenly timed across this {duration}-second clip. No transcription, beat detection or word-level singing sync.</p>
                  {visualOptionsError(visuals) && <p className={styles.visualError} role="alert">{visualOptionsError(visuals)}</p>}
                  <div className={styles.artworkControls}>
                    <div><strong>Artwork background</strong><small>Optional JPEG, PNG or WebP · up to 5 MiB · prepared on this device</small></div>
                    <button className={styles.artworkButton} type="button" onClick={() => artworkFileRef.current?.click()} disabled={busy === 'render' || artworkLoading}>{artworkLoading ? 'Preparing artwork…' : artwork ? 'Replace artwork' : 'Choose artwork'}</button>
                  </div>
                  {artworkLoading && <div className={styles.artworkLoading} role="status"><span className={styles.skeletonLine} />Preparing a bounded local preview…</div>}
                  {artworkError && <div className={styles.alertError} role="alert"><span>{artworkError}</span><button type="button" onClick={() => setArtworkError('')}>Dismiss</button></div>}
                  {artwork && artworkPreview && <div className={styles.artworkChip}><img src={artworkPreview} alt={`Local artwork preview: ${artwork.name}`} /><span><strong>{artwork.name}</strong><small>{artwork.width} × {artwork.height} · local only</small></span><button type="button" aria-label="Remove artwork" onClick={removeArtwork} disabled={busy === 'render'}>Remove</button></div>}
                </div>}
              </fieldset>
              <div className={styles.segmentRow}>
                <div className={styles.field}><label htmlFor="studio-start">Segment starts at</label><div className={styles.timeInput}><input id="studio-start" type="number" className={styles.input} min={0} max={Math.max(0, sourceDuration - duration)} step={1} value={start} onChange={event => setStart(Math.max(0, Number(event.target.value) || 0))} disabled={!sourceSelected || busy === 'render'} /><span>sec</span></div></div>
                <fieldset className={styles.fieldset}><legend>Clip length</legend><div className={styles.segmentChoices}>{durationOptions.map(value => <button type="button" key={value} aria-pressed={duration === value} className={duration === value ? styles.choiceActive : styles.choice} onClick={() => { setDuration(value); if (sourceDuration) setStart(current => Math.min(current, Math.max(0, sourceDuration - value))) }} disabled={busy === 'render'}>{value}s</button>)}</div></fieldset>
              </div>
              {sourceSelected && <p className={styles.segmentReadout}>Selected window: {formatTime(start)}–{formatTime(segmentEnd)} of {formatTime(sourceDuration)}</p>}
              <div className={styles.fieldset}><span className={styles.legend}>Frame shape</span><div className={styles.aspectChoices}>{(['landscape', 'portrait', 'square'] as StudioAspect[]).map(value => <button key={value} type="button" aria-pressed={aspect === value} className={`${styles.aspectChoice} ${aspect === value ? styles.aspectActive : ''}`} onClick={() => setAspect(value)} disabled={busy === 'render'}><span className={`${styles.aspectGlyph} ${styles[`glyph-${value}`]}`} />{value}</button>)}</div></div>
              <div className={`${styles.field} ${styles.promptField}`}>
                <div className={styles.promptHead}><label htmlFor="studio-prompt">{visuals.mode === 'cartoon' ? 'Describe your cartoon using the supported details.' : 'Describe the feeling, not a film set.'}</label><span>{prompt.length}/500</span></div>
                <textarea id="studio-prompt" className={`${styles.input} ${styles.textarea}`} value={prompt} onChange={event => changePrompt(event.target.value.slice(0, 500))} placeholder={visuals.mode === 'cartoon' ? cartoonExamples[0] : 'A quiet road at dusk, with distant lights arriving one by one…'} aria-describedby={visuals.mode === 'cartoon' ? 'studio-cartoon-help' : undefined} maxLength={500} disabled={busy === 'render'} />
                {visuals.mode === 'cartoon' && <>
                  <p id="studio-cartoon-help" className={styles.fieldHint}>Shirts: white, black, red, blue, green, yellow, pink, purple or orange. Actions: playing guitar, singing, dancing, waving, walking or jumping. Settings: stage, city, sunset, forest or beach. Time: day or night (except sunset). One or two performers share the same outfit and action. Add “slow zoom in”, “slow camera pan” or “fixed camera”. Separate up to three shots with “then”; each gets an equal share of the clip. Later shots keep the outfit, action and performer count unless changed; a new setting uses its default lighting. No named people, other props or lip sync. Leave blank for one blue-shirted guitarist in the default setting.</p>
                  <div data-cartoon-direction className={styles.interpretation} aria-live="polite">
                    <strong>{cartoonInterpretation.error ? 'Cannot create this direction' : 'Your cartoon will contain'}</strong>
                    {cartoonInterpretation.error
                      ? <p className={styles.unsupported} role="alert">{cartoonInterpretation.unsupported.join('. ')}. Edit these details; they will not be silently left out.</p>
                      : <>
                        <p>{CARTOON_CAMERA_LABELS[cartoonInterpretation.plan.camera]} · {cartoonInterpretation.plan.shots.length} {cartoonInterpretation.plan.shots.length === 1 ? 'shot' : 'evenly timed shots'} · {duration} seconds</p>
                        <div className={styles.storyboard} aria-label="Cartoon storyboard" role="list">
                          {cartoonInterpretation.plan.shots.map((shot, index) => <div className={styles.storyboardShot} key={index} role="listitem">
                            <span className={styles.storyboardIndex}>0{index + 1}</span>
                            <div className={styles.storyboardCopy}>
                              <span className={styles.storyboardTime}>{formatShotTime(index * duration / cartoonInterpretation.plan.shots.length)}–{formatShotTime((index + 1) * duration / cartoonInterpretation.plan.shots.length)}</span>
                              <p>{describeCartoonShot(shot).join(' · ')}</p>
                            </div>
                            <span className={styles.storyboardSetting}>{shot.scene}</span>
                          </div>)}
                        </div>
                        <small>Unspecified details use the defaults shown here. Scene changes and camera movement affect the download too.</small>
                      </>}
                  </div>
                </>}
                <div className={styles.examples}><span>TRY A DIRECTION</span>{(visuals.mode === 'cartoon' ? cartoonExamples : examples).map(example => <button type="button" key={example} onClick={() => changePrompt(example)} disabled={busy === 'render'}>{example}</button>)}</div>
                <button type="button" className={styles.interpretButton} disabled={!prompt.trim() || busy === 'render' || (visuals.mode === 'cartoon' && !!cartoonInterpretation.error)} onClick={() => void interpret()}>{busy === 'interpret' ? 'Interpreting…' : visuals.mode === 'cartoon' ? 'Check cartoon direction' : 'Interpret this direction'} <span aria-hidden="true">→</span></button>
                {spec && interpretedCurrentPrompt && <div className={styles.interpretation} aria-live="polite">
                  <div className={styles.interpretTitle}><span className={styles.okMark}>✓</span><strong>Direction interpreted</strong><button type="button" onClick={() => { setSpec(null); setInterpretedPrompt('') }} disabled={busy === 'render'}>Clear</button></div>
                  <p><b>Scene</b> {visuals.mode === 'cartoon' ? `${cartoonInterpretation.direction.scene} cartoon` : visuals.mode === 'lyrics' ? 'Lyrics and optional artwork' : spec.scene} {visuals.mode !== 'cartoon' && <><span className={styles.colorSwatch} style={{ backgroundColor: spec.color }} /> <span className={styles.srOnly}>Accent colour</span></>}</p>
                  {visuals.mode === 'motion' && spec.understood.length > 0 && <p><b>Understood</b> {spec.understood.join(', ')}</p>}
                  {visuals.mode === 'motion' && spec.approximated.length > 0 && <p><b>Approximated</b> {spec.approximated.join(', ')}</p>}
                  {visuals.mode === 'motion' && spec.unsupported.length > 0 && <p className={styles.unsupported}><b>Not represented</b> {spec.unsupported.join(', ')}</p>}
                  <small>{visuals.mode === 'motion' ? 'Review this interpretation before creating your video. Unsupported requests will not appear in the render.' : visuals.mode === 'cartoon' ? 'The supported details listed above control the actual cartoon and downloaded video. This is a limited local cartoon system, not unrestricted AI.' : 'Only the palette is taken from this direction. Your selected template, lyrics and artwork define the video; this does not generate new characters or footage.'}</small>
                </div>}
              {prompt.trim() && !interpretedCurrentPrompt && <p className={styles.fieldHint} aria-live="polite">{busy === 'interpret' ? 'Interpreting this direction…' : visuals.mode === 'cartoon' ? 'Check the current cartoon direction before creating a video.' : visuals.mode === 'motion' ? 'Your direction changed; it must be interpreted again before rendering.' : 'Interpret this optional direction to apply its palette, or use the default palette.'}</p>}
              </div>
              <fieldset className={`${styles.fieldset} ${styles.rightsFieldset}`}><legend>Rights & responsibility</legend>
                <p className={styles.rightsIntro}>A clear rights check protects artists and the people whose work may be included.</p>
                {rightsLabels.map((label, index) => <label className={styles.checkRow} key={label}><input type="checkbox" checked={rights[index]} onChange={event => setRights(current => current.map((checked, item) => item === index ? event.target.checked : checked))} disabled={busy === 'render'} /><span>{label}</span></label>)}
              </fieldset>
              {formError && <div className={styles.alertError} role="alert">{formError}</div>}
              {notice && <div className={styles.alertSuccess} role="status">{notice}</div>}
              {busy === 'render' && <div className={styles.renderProgress} role="status" aria-live="polite">
                <div className={styles.progressHeading}><strong>Creating on this device</strong><span>{Math.round(renderProgress)}%</span></div>
                <div className={styles.progressTrack} role="progressbar" aria-label="Video render progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(renderProgress)}><span style={{ width: `${Math.max(0, Math.min(100, renderProgress))}%` }} /></div>
                <p>{renderStage || 'Encoding audio and video'} · Speed depends on your device.</p>
                <button className={styles.cancelButton} type="button" onClick={cancelRender}>Cancel render</button>
              </div>}
              <button className={styles.createButton} type="submit" disabled={!canCreate}>{busy === 'render' ? 'Creating video on this device…' : 'Create music video'}<span aria-hidden="true">↗</span></button>
              <p className={styles.submitNote}>{!support ? 'Checking browser support…' : !support.supported ? 'This browser does not support local video creation.' : !sourceValid ? 'Choose valid audio and a segment that fits within it.' : visualOptionsError(visuals) || directionError ? (visualOptionsError(visuals) || directionError) : !rights.every(Boolean) ? 'Confirm all four rights statements to continue.' : 'Your audio and visual assets are processed locally. Keep this tab open while the video is created.'}</p>
            </form>

            <aside className={styles.sidePanel}>
              <div className={styles.sideIntro}><p className={styles.eyebrow}>02 / THIS SESSION</p><div className={styles.sideTitle}><h2>Your video</h2><span>{output ? '01' : '—'}</span></div><p>Created in your browser; no saved history or cloud storage.</p></div>
              {!output && busy !== 'render' && <div className={styles.emptyQueue}><div className={styles.emptyGlyph} aria-hidden="true"><span /><span /><span /><span /></div><h3>No video yet.</h3><p>Choose audio, interpret a direction, and create a video to download it straight from this device.</p></div>}
              {busy === 'render' && <div className={styles.renderAside}><div className={styles.renderPulse} /><h3>Your sound is taking shape.</h3><p>Keep this tab in the foreground. Frames are encoded locally with exact audio timing.</p><span>{Math.round(renderProgress)}% · {renderStage || 'Preparing'}</span></div>}
              {output && outputUrl && <div className={styles.sessionOutput}>
                <div className={styles.outputLabel}><span>READY · {formatLabel}</span><span>.{extension}</span></div>
                <video ref={outputVideoRef} className={styles.video} controls playsInline preload="metadata" src={outputUrl} aria-label={`${title || 'Your'} final video`} />
                <div className={styles.outputActions}><a className={styles.downloadLink} href={outputUrl} download={outputFileName}>Download video <span aria-hidden="true">↓</span></a><a className={styles.openVideo} href={outputUrl} target="_blank" rel="noreferrer">Open video</a></div>
                <p className={styles.outputNote}>Download this file before leaving. This session does not save a copy to your account.</p>
              </div>}
              <div className={styles.sideFoot}><span className={styles.workerOnline}><i />DEVICE RENDERING</span><span>NO CLOUD VIDEO STORAGE</span></div>
            </aside>
          </section>
        </>}

        <footer className={styles.footer}><span>Music belongs to the people who make it.</span><span>MUSICA REPUBLICA <i>·</i> STUDIO</span></footer>
      </div>
    </main>
  )
}
