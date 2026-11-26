'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { drawStudioFrame } from '@/lib/studio/scenes'
import type { StudioAspect, StudioAsset, StudioProject, StudioSnapshot, StudioSpec } from '@/lib/studio/types'
import styles from './StudioPage.module.css'

const examples = [
  'A midnight drive through a city that never quite comes into focus',
  'A long road into a copper sunset, quiet and open',
  'Slow concentric rings that bloom and recede like a held note',
  'A rain-lit skyline, small windows flickering against the dark',
]
const rightsLabels = [
  'I own or have licensed the audio I am using.',
  'I have permission to use any artwork included in this video.',
  'I am responsible for commercial copyright use and clearance.',
  'I will not use someone’s likeness without their consent.',
]
const fallbackSpec: StudioSpec = { scene: 'rings', color: '#e8a65b', seed: 17, understood: [], approximated: [], unsupported: [] }
const durations = [15, 20, 30] as const

type Access = 'loading' | 'ready' | 'anonymous' | 'artist-only' | 'unavailable' | 'error'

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
function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}
function statusName(status: StudioProject['status']) {
  return status === 'succeeded' ? 'Ready' : status === 'running' ? 'Rendering' : status === 'queued' ? 'In queue' : status === 'failed' ? 'Needs attention' : 'Cancelled'
}

export default function StudioPage() {
  const [access, setAccess] = useState<Access>('loading')
  const [snapshot, setSnapshot] = useState<StudioSnapshot | null>(null)
  const [pageError, setPageError] = useState('')
  const [prompt, setPrompt] = useState('')
  const [title, setTitle] = useState('')
  const [trackId, setTrackId] = useState('')
  const [asset, setAsset] = useState<StudioAsset | null>(null)
  const [start, setStart] = useState(0)
  const [duration, setDuration] = useState<15 | 20 | 30>(15)
  const [aspect, setAspect] = useState<StudioAspect>('landscape')
  const [rights, setRights] = useState([false, false, false, false])
  const [spec, setSpec] = useState<StudioSpec | null>(null)
  const [busy, setBusy] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [previewTime, setPreviewTime] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const loadSnapshot = useCallback(async (initial = false) => {
    if (initial) setAccess('loading')
    try {
      const response = await fetch('/api/studio', { credentials: 'same-origin', cache: 'no-store' })
      if (response.status === 401) { setSnapshot(null); setAccess('anonymous'); return }
      if (response.status === 403) { setSnapshot(null); setAccess('artist-only'); return }
      if (response.status === 503) { setSnapshot(null); setAccess('unavailable'); return }
      if (!response.ok) throw new Error(await readError(response))
      const data = await response.json() as StudioSnapshot
      setSnapshot(data)
      setAccess(data.enabled ? 'ready' : 'unavailable')
      setPageError('')
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Could not load the studio.')
      setAccess('error')
    }
  }, [])

  useEffect(() => { void loadSnapshot(true) }, [loadSnapshot])

  const hasActiveWork = useMemo(() => snapshot?.projects.some(project => project.status === 'queued' || project.status === 'running') ?? false, [snapshot])
  useEffect(() => {
    if (!hasActiveWork) return
    const timer = window.setInterval(() => { void loadSnapshot() }, 3000)
    return () => window.clearInterval(timer)
  }, [hasActiveWork, loadSnapshot])

  const sourceDuration = asset?.duration ?? snapshot?.tracks.find(track => track.id === trackId)?.duration ?? 0
  const artistName = snapshot?.user.name ?? 'Your name'
  const previewTitle = title.trim() || 'A song in motion'
  const previewSpec = spec ?? fallbackSpec

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const bounds = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(bounds.width * ratio))
    const height = Math.max(1, Math.round(bounds.height * ratio))
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
    drawStudioFrame(ctx, width, height, previewTime, 0.48, previewSpec, previewTitle, artistName)
  }, [previewTime, previewSpec, previewTitle, artistName, aspect])
  useEffect(() => {
    const timer = window.setInterval(() => setPreviewTime(value => value + 0.035), 35)
    return () => window.clearInterval(timer)
  }, [])

  function changePrompt(value: string) {
    setPrompt(value)
    setSpec(null)
    setNotice('')
  }
  async function uploadAudio(file?: File) {
    if (!file) return
    setBusy('upload')
    setFormError('')
    try {
      const body = new FormData()
      body.append('file', file)
      const response = await fetch('/api/studio/assets', { method: 'POST', credentials: 'same-origin', body })
      if (!response.ok) throw new Error(await readError(response))
      const uploaded = await response.json() as StudioAsset
      setAsset(uploaded)
      setTrackId('')
      setStart(0)
      setNotice(`Audio added: ${uploaded.name}`)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Audio could not be uploaded.')
    } finally {
      setBusy('')
      if (fileRef.current) fileRef.current.value = ''
    }
  }
  async function interpret() {
    if (!prompt.trim()) { setFormError('Write a visual direction first.'); return }
    setBusy('interpret')
    setFormError('')
    setNotice('')
    try {
      const response = await fetch('/api/studio/interpret', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      })
      if (!response.ok) throw new Error(await readError(response))
      setSpec(await response.json() as StudioSpec)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'The direction could not be interpreted.')
    } finally { setBusy('') }
  }
  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    if (!snapshot || access !== 'ready') return
    if (!spec) { setFormError('Interpret your visual direction before creating a video.'); return }
    if (!asset && !trackId) { setFormError('Choose one of your tracks or upload an audio file.'); return }
    if (!rights.every(Boolean)) { setFormError('Confirm all four rights statements to continue.'); return }
    if (sourceDuration && start + duration > sourceDuration) { setFormError('The selected segment extends beyond the audio.'); return }
    setBusy('create')
    try {
      const response = await fetch('/api/studio/projects', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Untitled video', prompt: prompt.trim(), ...(trackId ? { trackId } : {}),
          ...(asset ? { assetId: asset.id } : {}), startSeconds: Number(start), durationSeconds: duration, aspect,
          rights: [true, true, true, true],
        }),
      })
      if (!response.ok) throw new Error(await readError(response))
      const project = await response.json() as StudioProject
      setSnapshot(current => current ? { ...current, projects: [project, ...current.projects.filter(item => item.id !== project.id)] } : current)
      setNotice('Your video is in the render queue.')
      setTitle('')
      void loadSnapshot()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'The project could not be created.')
    } finally { setBusy('') }
  }
  async function projectAction(id: string, action: 'cancel' | 'retry' | 'delete') {
    setBusy(`${action}:${id}`)
    setPageError('')
    try {
      const response = await fetch(`/api/studio/projects/${encodeURIComponent(id)}${action === 'delete' ? '' : `/${action}`}`, {
        method: action === 'delete' ? 'DELETE' : 'POST', credentials: 'same-origin',
      })
      if (!response.ok) throw new Error(await readError(response))
      if (action === 'delete') {
        setSnapshot(current => current ? { ...current, projects: current.projects.filter(project => project.id !== id) } : current)
      } else {
        const updated = await response.json() as StudioProject
        setSnapshot(current => current ? { ...current, projects: current.projects.map(project => project.id === id ? updated : project) } : current)
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : `Could not ${action} this project.`)
    } finally { setBusy('') }
  }

  const signInHref = '/login?callbackUrl=/music-video'
  const sourceSelected = Boolean(trackId || asset)
  const canCreate = access === 'ready' && !!spec && sourceSelected && rights.every(Boolean) && !busy && !!snapshot?.workerOnline

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <div className={styles.topline}><span className={styles.wordmark}>MUSICA <b>REPUBLICA</b></span><span className={styles.toplineTag}>MUSIC VIDEO STUDIO <i>01 / 03</i></span></div>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span className={styles.liveDot} /> A studio for your own sound</p>
            <h1>Make a little<br /><em>motion</em> around it.</h1>
            <p className={styles.intro}>Turn a recording you own into a short, expressive visual. No paid AI APIs. No pretending to be something it isn’t.</p>
          </div>
          <div className={styles.heroAside}>
            <div className={styles.previewShell}>
              <div className={styles.previewMeta}><span>STYLE PREVIEW</span><span className={styles.previewIndicator}>LIVE DRAW</span></div>
              <div className={`${styles.canvasFrame} ${styles[aspect]}`}><canvas ref={canvasRef} aria-label="Animated style preview; not synchronised to a song" /><span className={styles.canvasLabel}>Style preview · not song-synchronised</span></div>
              <div className={styles.previewFoot}><span>{previewSpec.scene.toUpperCase()} / {aspect.toUpperCase()}</span><span>PROCEDURAL MOTION</span></div>
            </div>
            <p className={styles.capability}>15–30-second procedural motion graphics. Not realistic AI footage or humans.</p>
          </div>
        </header>

        <div className={styles.devBanner}><span className={styles.bannerMark}>i</span><span><strong>Development preview.</strong> Projects and videos are stored privately in this workspace, not production-ready storage.</span></div>

        {access === 'loading' && <section className={styles.loading} aria-label="Loading studio"><div className={styles.skeletonLine} /><div className={styles.skeletonBlock} /><div className={styles.skeletonLine} /></section>}
        {access === 'error' && <div className={styles.alertError} role="alert"><span>{pageError || 'The studio could not load.'}</span><button type="button" onClick={() => void loadSnapshot(true)}>Try again</button></div>}
        {access === 'anonymous' && <section className={styles.gate}>
          <div className={styles.gateIcon} aria-hidden="true"><span /><span /><span /></div>
          <div><p className={styles.eyebrow}>YOUR RECORDING, YOUR VISUAL</p><h2>Made for independent artists.</h2><p>Bring a track you’ve released or upload audio you have rights to use. Shape a visual direction, review the interpretation, then queue a short procedural video.</p></div>
          <Link className={styles.primaryLink} href={signInHref}>Sign in to use the studio <span aria-hidden="true">↗</span></Link>
        </section>}
        {access === 'artist-only' && <div className={styles.alertInfo} role="status">The studio is available to artist accounts. Sign in with an artist profile to create a video. <Link href={signInHref}>Sign in</Link></div>}
        {access === 'unavailable' && <div className={styles.alertInfo} role="status">The studio is temporarily unavailable. Your work is not affected; check back later.</div>}

        {access === 'ready' && snapshot && <>
          {!snapshot.workerOnline && <div className={styles.workerAlert} role="status"><span className={styles.offlineDot} /><div><strong>Render worker is offline.</strong><span>You can prepare your project, but new renders cannot start until the worker is available.</span></div></div>}
          {pageError && <div className={styles.alertError} role="alert"><span>{pageError}</span><button type="button" onClick={() => setPageError('')}>Dismiss</button></div>}
          <section className={styles.workspace}>
            <form className={styles.formPanel} onSubmit={createProject}>
              <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>01 / SET THE SCENE</p><h2>Start with a song.</h2></div><span className={styles.stepCount}>AUDIO → VISUAL → VIDEO</span></div>
              <div className={styles.field}>
                <label htmlFor="studio-title">Video title <span className={styles.optional}>OPTIONAL</span></label>
                <input id="studio-title" className={styles.input} value={title} onChange={event => setTitle(event.target.value)} placeholder="Give this video a name" maxLength={100} />
              </div>
              <fieldset className={styles.fieldset}>
                <legend>Choose audio <span className={styles.required}>REQUIRED</span></legend>
                <label className={styles.selectLabel} htmlFor="studio-track">Your tracks</label>
                <select id="studio-track" className={styles.select} value={trackId} onChange={event => { setTrackId(event.target.value); setAsset(null); setStart(0) }}>
                  <option value="">Select a track from your catalogue</option>
                  {snapshot.tracks.map(track => <option key={track.id} value={track.id}>{track.title} · {formatTime(track.duration)}</option>)}
                </select>
                {snapshot.tracks.length === 0 && <p className={styles.fieldHint}>No catalogue tracks available. Upload audio you have the right to use instead.</p>}
                <div className={styles.orLine}><span>OR UPLOAD AUDIO</span></div>
                <input ref={fileRef} className={styles.fileInput} type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg" aria-label="Upload audio file" onChange={event => void uploadAudio(event.target.files?.[0])} />
                <button className={styles.uploadButton} type="button" onClick={() => fileRef.current?.click()} disabled={!!busy}>＋ <span>{busy === 'upload' ? 'Uploading audio…' : 'Choose an audio file'}</span></button>
                {asset && <div className={styles.assetChip}><span><strong>{asset.name}</strong><small>{formatTime(asset.duration)} · {formatBytes(asset.bytes)}</small></span><button type="button" aria-label="Remove uploaded audio" onClick={() => { setAsset(null); setStart(0) }}>Remove</button></div>}
              </fieldset>
              <div className={styles.segmentRow}>
                <div className={styles.field}><label htmlFor="studio-start">Segment starts at</label><div className={styles.timeInput}><input id="studio-start" type="number" className={styles.input} min={0} max={Math.max(0, sourceDuration - duration)} step={1} value={start} onChange={event => setStart(Math.max(0, Number(event.target.value)))} disabled={!sourceSelected} /><span>sec</span></div></div>
                <fieldset className={styles.fieldset}><legend>Clip length</legend><div className={styles.segmentChoices}>{durations.map(value => <button type="button" key={value} aria-pressed={duration === value} className={duration === value ? styles.choiceActive : styles.choice} onClick={() => { setDuration(value); if (sourceDuration) setStart(current => Math.min(current, Math.max(0, sourceDuration - value))) }}>{value}s</button>)}</div></fieldset>
              </div>
              <div className={styles.fieldset}><span className={styles.legend}>Frame shape</span><div className={styles.aspectChoices}>{(['landscape', 'portrait', 'square'] as StudioAspect[]).map(value => <button key={value} type="button" aria-pressed={aspect === value} className={`${styles.aspectChoice} ${aspect === value ? styles.aspectActive : ''}`} onClick={() => setAspect(value)}><span className={`${styles.aspectGlyph} ${styles[`glyph-${value}`]}`} />{value}</button>)}</div></div>
              <div className={styles.field}>
                <div className={styles.promptHead}><label htmlFor="studio-prompt">Describe the feeling, not a film set.</label><span>{prompt.length}/500</span></div>
                <textarea id="studio-prompt" className={`${styles.input} ${styles.textarea}`} value={prompt} onChange={event => changePrompt(event.target.value.slice(0, 500))} placeholder="A quiet road at dusk, with distant lights arriving one by one…" maxLength={500} />
                <div className={styles.examples}><span>TRY A DIRECTION</span>{examples.map(example => <button type="button" key={example} onClick={() => changePrompt(example)}>{example}</button>)}</div>
                <button type="button" className={styles.interpretButton} disabled={!prompt.trim() || !!busy} onClick={() => void interpret()}>{busy === 'interpret' ? 'Interpreting…' : 'Interpret this direction'} <span aria-hidden="true">→</span></button>
                {spec && <div className={styles.interpretation} aria-live="polite">
                  <div className={styles.interpretTitle}><span className={styles.okMark}>✓</span><strong>Direction interpreted</strong><button type="button" onClick={() => setSpec(null)}>Clear</button></div>
                  <p><b>Scene</b> {spec.scene} <span className={styles.colorSwatch} style={{ backgroundColor: spec.color }} /> <span className={styles.srOnly}>Accent colour</span></p>
                  {spec.understood.length > 0 && <p><b>Understood</b> {spec.understood.join(', ')}</p>}
                  {spec.approximated.length > 0 && <p><b>Approximated</b> {spec.approximated.join(', ')}</p>}
                  {spec.unsupported.length > 0 && <p className={styles.unsupported}><b>Not represented</b> {spec.unsupported.join(', ')}</p>}
                  <small>Review this interpretation before creating your video. Unsupported requests will not appear in the render.</small>
                </div>}
              </div>
              <fieldset className={`${styles.fieldset} ${styles.rightsFieldset}`}><legend>Rights & responsibility</legend>
                <p className={styles.rightsIntro}>A clear rights check protects artists and the people whose work may be included.</p>
                {rightsLabels.map((label, index) => <label className={styles.checkRow} key={label}><input type="checkbox" checked={rights[index]} onChange={event => setRights(current => current.map((checked, item) => item === index ? event.target.checked : checked))} /><span>{label}</span></label>)}
              </fieldset>
              {formError && <div className={styles.alertError} role="alert">{formError}</div>}
              {notice && <div className={styles.alertSuccess} role="status">{notice}</div>}
              <button className={styles.createButton} type="submit" disabled={!canCreate}>{busy === 'create' ? 'Adding to render queue…' : !snapshot.workerOnline ? 'Waiting for render worker' : 'Create music video'}<span aria-hidden="true">↗</span></button>
              <p className={styles.submitNote}>{!spec ? 'Interpret your direction to continue.' : !sourceSelected ? 'Choose audio to continue.' : 'Your video is queued automatically. You can cancel while it is waiting.'}</p>
            </form>

            <aside className={styles.sidePanel}>
              <div className={styles.sideIntro}><p className={styles.eyebrow}>02 / YOUR WORK</p><div className={styles.sideTitle}><h2>Render queue</h2><span>{snapshot.projects.length.toString().padStart(2, '0')}</span></div><p>Videos stay private to your account while they render.</p></div>
              {snapshot.projects.length === 0 ? <div className={styles.emptyQueue}><div className={styles.emptyGlyph} aria-hidden="true"><span /><span /><span /><span /></div><h3>Nothing in the queue.</h3><p>Your first video starts with a recording you can use and a visual direction that feels like yours.</p></div> : <div className={styles.projectList}>{snapshot.projects.map(project => <article className={styles.project} key={project.id}>
                <div className={styles.projectTop}><span className={`${styles.status} ${styles[`status-${project.status}`]}`}><i />{statusName(project.status)}</span><time dateTime={project.createdAt}>{new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time></div>
                <h3>{project.title}</h3><p className={styles.projectPrompt}>{project.prompt}</p>
                {(project.status === 'queued' || project.status === 'running') && <div className={styles.progressBlock}><div className={styles.progressTrack}><span style={{ width: `${Math.max(0, Math.min(100, project.progress))}%` }} /></div><div className={styles.progressInfo}><span>{project.stage || statusName(project.status)}</span><span>{Math.round(project.progress)}%</span></div></div>}
                {project.status === 'failed' && <div className={styles.projectError} role="alert"><strong>Render didn’t finish.</strong><span>{project.error || 'Check the audio and visual direction, then retry this project.'}</span></div>}
                {project.status === 'succeeded' && project.output && <div className={styles.outputBlock}>
                  <video className={styles.video} controls preload="none" poster={`/api/studio/projects/${encodeURIComponent(project.id)}/thumbnail`} src={`/api/studio/projects/${encodeURIComponent(project.id)}/video`} aria-label={`${project.title} final video`} />
                  <a className={styles.downloadLink} href={`/api/studio/projects/${encodeURIComponent(project.id)}/video?download=1`}>Download video <span aria-hidden="true">↓</span></a>
                </div>}
                <div className={styles.projectActions}>
                  {(project.status === 'queued' || project.status === 'running') && <button type="button" onClick={() => void projectAction(project.id, 'cancel')} disabled={busy === `cancel:${project.id}`}>{busy === `cancel:${project.id}` ? 'Cancelling…' : 'Cancel render'}</button>}
                  {(project.status === 'failed' || project.status === 'cancelled') && <button type="button" className={styles.retryAction} onClick={() => void projectAction(project.id, 'retry')} disabled={busy === `retry:${project.id}`}>{busy === `retry:${project.id}` ? 'Retrying…' : 'Retry render'}</button>}
                  {project.status !== 'queued' && project.status !== 'running' && <button type="button" onClick={() => void projectAction(project.id, 'delete')} disabled={busy === `delete:${project.id}`}>{busy === `delete:${project.id}` ? 'Removing…' : 'Remove project'}</button>}
                </div>
              </article>)}</div>}
              <div className={styles.sideFoot}><span className={snapshot.workerOnline ? styles.workerOnline : styles.workerOffline}><i />{snapshot.workerOnline ? 'RENDER WORKER ONLINE' : 'WORKER OFFLINE'}</span><span>PRIVATE WORKSPACE STORAGE</span></div>
            </aside>
          </section>
        </>}

        <footer className={styles.footer}><span>Music belongs to the people who make it.</span><span>MUSICA REPUBLICA <i>·</i> STUDIO</span></footer>
      </div>
    </main>
  )
}
