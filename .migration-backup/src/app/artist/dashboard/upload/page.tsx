'use client'

export const dynamic = 'force-dynamic'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const GENRES = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

function DropZone({
  accept,
  onFile,
  file,
  label,
  hint,
  icon,
  preview,
}: {
  accept: string
  onFile: (f: File) => void
  file: File | null
  label: string
  hint: string
  icon: React.ReactNode
  preview?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) onFile(f)
  }, [onFile])

  return (
    <div
      className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer overflow-hidden ${
        dragging ? 'border-mr-purple bg-mr-purple/10 scale-[1.01]' : file ? 'border-mr-purple/50 bg-mr-purple/5' : 'border-mr-border hover:border-mr-purple/40 hover:bg-white/[0.02]'
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={e => e.target.files?.[0] && onFile(e.target.files[0])}
      />

      {preview ? (
        /* Cover art preview */
        <div className="aspect-square relative">
          <img src={preview} alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-sm font-medium">Change image</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 py-10 px-6 text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${dragging ? 'scale-110' : ''}`}
            style={{
              background: file ? 'rgba(124,58,237,0.15)' : 'rgba(30,36,69,0.8)',
              border: `1px solid ${file ? 'rgba(124,58,237,0.3)' : '#1e2445'}`,
              color: file ? '#7c3aed' : '#6b7280',
            }}
          >
            {icon}
          </div>

          {file ? (
            <div>
              <p className="font-semibold text-sm text-mr-white truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-mr-muted mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          ) : (
            <div>
              <p className="font-medium text-sm text-mr-light">{label}</p>
              <p className="text-xs text-mr-muted mt-1">{hint}</p>
              <p className="text-xs mt-3 px-3 py-1 rounded-full inline-block" style={{ background: 'rgba(124,58,237,0.1)', color: '#9d5cf7', border: '1px solid rgba(124,58,237,0.2)' }}>
                Drag & drop or click to browse
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function UploadProgress({ stage, pct }: { stage: string; pct: number }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-mr-light">{stage}</span>
        <span className="text-mr-muted tabular-nums">{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1e2445' }}>
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#1a2a6c,#7c3aed)' }}
        />
      </div>
    </div>
  )
}

export default function UploadPage() {
  const router = useRouter()

  const [form, setForm] = useState({ title: '', description: '', genre: '', price: '5.00' })
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadStage, setUploadStage] = useState('')
  const [uploadPct, setUploadPct] = useState(0)
  const [error, setError] = useState('')

  function handleCover(file: File) {
    setCoverFile(file)
    const reader = new FileReader()
    reader.onload = e => setCoverPreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function uploadFile(file: File, type: string, onProgress?: (pct: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('type', type)

      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/upload')

      if (onProgress) {
        xhr.upload.onprogress = e => {
          if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
        }
      }

      xhr.onload = () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText)
          resolve(data.url)
        } else {
          reject(new Error('Upload failed'))
        }
      }
      xhr.onerror = () => reject(new Error('Network error'))
      xhr.send(fd)
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!audioFile) { setError('Please select an audio file'); return }
    if (!form.title.trim()) { setError('Please enter a track title'); return }

    const price = parseFloat(form.price)
    if (!/^\d+(?:\.\d{1,2})?$/.test(form.price) || !Number.isFinite(price) || price < 5 || price > 3000) {
      setError('Tide requires a GBP price between £5 and £3,000, with up to two decimal places.'); return
    }

    setUploading(true)
    setError('')

    try {
      setUploadStage('Uploading audio…')
      const fileUrl = await uploadFile(audioFile, 'audio', pct => setUploadPct(Math.round(pct * 0.75)))

      let coverUrl = ''
      if (coverFile) {
        setUploadStage('Uploading cover art…')
        setUploadPct(75)
        coverUrl = await uploadFile(coverFile, 'covers', pct => setUploadPct(75 + Math.round(pct * 0.15)))
      }

      setUploadStage('Publishing track…')
      setUploadPct(92)

      const res = await fetch('/api/tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description,
          genre: form.genre,
          priceCents: Math.round(price * 100),
          currency: 'GBP',
          fileUrl,
          coverUrl,
        }),
      })

      if (!res.ok) throw new Error((await res.json()).error || 'Failed to save track')

      setUploadPct(100)
      setUploadStage('Done!')
      await new Promise(r => setTimeout(r, 600))

      router.push('/artist/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setUploading(false)
      setUploadStage('')
      setUploadPct(0)
    }
  }

  return (
    <div>
      {/* ── Cinematic upload header ── */}
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 pt-8 pb-7"
        style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        {/* Studio mixing desk: the creation space, craft */}
        <div className="absolute inset-0 pointer-events-none select-none rounded-2xl overflow-hidden" aria-hidden>
          <img
            src="/cinematic/studio-desk.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.11, objectPosition: '70% center' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(7,9,26,0.80) 0%, rgba(7,9,26,0.48) 50%, rgba(7,9,26,0.72) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 80% at 0% 50%, rgba(124,58,237,0.08) 0%, transparent 60%)' }} />
        </div>
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-mr-white mb-0.5">Upload Track</h1>
          <p className="text-mr-muted text-sm">Drag and drop your files or click to browse.</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(225,29,72,0.1)', border: '1px solid rgba(225,29,72,0.25)', color: '#fb7185' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {/* Files row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Audio — takes 2/3 */}
          <div className="sm:col-span-2">
            <label className="pm-label mb-2">Audio file <span className="text-mr-red normal-case">*</span></label>
            <DropZone
              accept="audio/*"
              onFile={setAudioFile}
              file={audioFile}
              label="Drop your track here"
              hint="MP3, WAV, FLAC, AAC, OGG"
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                </svg>
              }
            />
          </div>
          {/* Cover — 1/3 */}
          <div>
            <label className="pm-label mb-2">Cover art</label>
            <DropZone
              accept="image/*"
              onFile={handleCover}
              file={coverFile}
              label="Cover image"
              hint="JPG or PNG"
              preview={coverPreview}
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              }
            />
          </div>
        </div>

        {/* Audio preview once selected */}
        {audioFile && (
          <div className="rounded-xl p-4" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
            <p className="text-xs text-mr-muted mb-2">Preview selected file</p>
            <audio controls src={URL.createObjectURL(audioFile)} className="w-full" />
          </div>
        )}

        {/* Title */}
        <div>
          <label className="pm-label">Track title <span className="text-mr-red normal-case">*</span></label>
          <input
            className="pm-input"
            type="text"
            required
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Summer Nights"
          />
        </div>

        {/* Genre + Price */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="pm-label">Genre</label>
            <select className="pm-input" value={form.genre} onChange={e => setForm(p => ({ ...p, genre: e.target.value }))}>
              <option value="">Select genre</option>
              {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="pm-label">Price (GBP)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-mr-muted text-sm">£</span>
              <input
                className="pm-input pl-7"
                type="number"
                min="5"
                max="3000"
                step="0.01"
                required
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                placeholder="5.00"
              />
            </div>
            <p className="text-xs text-mr-muted mt-1">£5–£3,000 · You keep 80%. The team must add a matching reusable Tide checkout before purchases are enabled.</p>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="pm-label">Description <span className="text-mr-muted normal-case">(optional)</span></label>
          <textarea
            className="pm-input resize-none"
            rows={3}
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            placeholder="Tell fans about this track…"
          />
        </div>

        {/* Upload progress */}
        {uploading && <UploadProgress stage={uploadStage} pct={uploadPct} />}

        <button
          type="submit"
          disabled={uploading || !audioFile}
          className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {uploading ? (
            <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>{uploadStage || 'Uploading…'}</>
          ) : (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>Publish Track</>
          )}
        </button>
      </form>
    </div>
  )
}
