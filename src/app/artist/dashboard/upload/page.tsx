'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

const GENRES = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

export default function UploadPage() {
  const router = useRouter()
  const audioRef = useRef<HTMLInputElement>(null)
  const coverRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({ title: '', description: '', genre: '', priceCents: '199' })
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')

  function handleCoverChange(file: File) {
    setCoverFile(file)
    const reader = new FileReader()
    reader.onload = e => setCoverPreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function uploadFile(file: File, type: string): Promise<string> {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', type)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (!res.ok) throw new Error('Upload failed')
    const { url } = await res.json()
    return url
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!audioFile) { setError('Please select an audio file'); return }
    setUploading(true)
    setError('')

    try {
      setProgress('Uploading audio…')
      const fileUrl = await uploadFile(audioFile, 'audio')

      let coverUrl = ''
      if (coverFile) {
        setProgress('Uploading cover art…')
        coverUrl = await uploadFile(coverFile, 'covers')
      }

      setProgress('Saving track…')
      const res = await fetch('/api/tracks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          genre: form.genre,
          priceCents: Math.round(parseFloat(form.priceCents) * 100),
          fileUrl,
          coverUrl,
        }),
      })

      if (!res.ok) throw new Error((await res.json()).error || 'Failed to save track')

      router.push('/artist/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setUploading(false)
      setProgress('')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title">Upload Track</h1>
        <p className="text-pm-muted mt-1 text-sm">Share your music with fans worldwide.</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500/25 rounded-lg px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {/* Audio file */}
        <div>
          <label className="pm-label">Audio file *</label>
          <div
            className="card border-dashed p-8 text-center cursor-pointer hover:border-pm-gold/40 transition-colors"
            onClick={() => audioRef.current?.click()}
          >
            <input ref={audioRef} type="file" accept="audio/*" className="hidden"
              onChange={e => setAudioFile(e.target.files?.[0] || null)} />
            {audioFile ? (
              <div>
                <p className="font-medium text-sm">{audioFile.name}</p>
                <p className="text-xs text-pm-muted mt-1">{(audioFile.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
            ) : (
              <div>
                <svg className="mx-auto text-pm-muted mb-3" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                </svg>
                <p className="text-sm text-pm-muted">Click to select audio file</p>
                <p className="text-xs text-pm-muted mt-1">MP3, WAV, FLAC, AAC supported</p>
              </div>
            )}
          </div>
        </div>

        {/* Cover art */}
        <div>
          <label className="pm-label">Cover art <span className="text-pm-muted normal-case">(optional)</span></label>
          <div className="flex gap-4 items-start">
            <div
              className="w-24 h-24 card border-dashed flex items-center justify-center cursor-pointer hover:border-pm-gold/40 transition-colors overflow-hidden flex-shrink-0"
              onClick={() => coverRef.current?.click()}
            >
              <input ref={coverRef} type="file" accept="image/*" className="hidden"
                onChange={e => e.target.files?.[0] && handleCoverChange(e.target.files[0])} />
              {coverPreview ? (
                <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <svg className="text-pm-muted" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              )}
            </div>
            <div className="text-sm text-pm-muted pt-2">
              <p>JPG or PNG, square format recommended.</p>
              <p className="mt-1">Ideal size: 1400×1400px</p>
            </div>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="pm-label">Track title *</label>
          <input className="pm-input" type="text" required value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Track name" />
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
            <label className="pm-label">Price (USD)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-pm-muted text-sm">$</span>
              <input className="pm-input pl-7" type="number" min="0.50" step="0.01" required value={form.priceCents}
                onChange={e => setForm(p => ({ ...p, priceCents: e.target.value }))} placeholder="1.99" />
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="pm-label">Description <span className="text-pm-muted normal-case">(optional)</span></label>
          <textarea className="pm-input resize-none" rows={3} value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Tell fans about this track…" />
        </div>

        <button type="submit" disabled={uploading} className="btn-primary">
          {uploading ? progress || 'Uploading…' : 'Publish Track'}
        </button>
      </form>
    </div>
  )
}
