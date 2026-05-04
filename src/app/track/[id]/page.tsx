'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import AudioPlayer from '@/components/AudioPlayer'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Suspense } from 'react'

function TrackPageInner() {
  const { id } = useParams() as { id: string }
  const searchParams = useSearchParams()
  const success = searchParams.get('success')
  const cancelled = searchParams.get('cancelled')

  const [track, setTrack] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/tracks/${id}`)
      .then(r => r.json())
      .then(d => { setTrack(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  async function handlePurchase() {
    setPurchasing(true)
    setError('')
    try {
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId: id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error === 'Payment not configured'
          ? 'Payments not yet configured. Contact the artist directly to purchase.'
          : data.error || 'Purchase failed')
        setPurchasing(false)
        return
      }
      if (data.url) window.location.href = data.url
    } catch {
      setError('Purchase failed. Please try again.')
      setPurchasing(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-mr-bg">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse flex gap-8 flex-col md:flex-row">
        <div className="w-full md:w-72 h-72 bg-mr-surface rounded-2xl border border-mr-border flex-shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="h-8 bg-mr-surface rounded-xl" />
          <div className="h-4 bg-mr-surface rounded-xl w-1/2" />
          <div className="h-16 bg-mr-surface rounded-xl mt-6" />
        </div>
      </div>
    </div>
  )

  if (!track || track.error) return (
    <div className="min-h-screen bg-mr-bg">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <p className="text-mr-muted">Track not found.</p>
        <Link href="/browse" className="text-mr-purple-lt text-sm hover:underline mt-2 inline-block">Browse music</Link>
      </div>
    </div>
  )

  const playerTrack = {
    id: track.id,
    title: track.title,
    artistName: track.artist.artistName,
    artistSlug: track.artist.slug,
    coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl,
    priceCents: track.priceCents,
  }

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">

        {success && (
          <div className="mb-8 rounded-xl px-5 py-4 flex items-center gap-3" style={{ background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.25)' }}>
            <span className="text-mr-green-lt text-xl">✓</span>
            <div>
              <p className="font-semibold text-mr-green-lt">Purchase complete!</p>
              <p className="text-sm" style={{ color: 'rgba(74,222,128,0.7)' }}>Thanks for supporting this artist. Enjoy the music!</p>
            </div>
          </div>
        )}
        {cancelled && (
          <div className="mb-8 rounded-xl px-5 py-4 text-sm" style={{ background: 'rgba(234,88,12,0.1)', border: '1px solid rgba(234,88,12,0.25)', color: '#fb923c' }}>
            Purchase cancelled. You can try again anytime.
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* Cover art */}
          <div className="w-full md:w-72 flex-shrink-0">
            <div className="aspect-square rounded-2xl overflow-hidden border border-mr-border relative group">
              {track.coverUrl ? (
                <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.6),rgba(124,58,237,0.3))' }}>
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" className="text-mr-purple/40">
                    <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Info & player */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 items-center mb-3">
              {track.genre && (
                <span className="badge px-3 py-1 text-xs" style={{ background: 'rgba(124,58,237,0.15)', color: '#9d5cf7', border: '1px solid rgba(124,58,237,0.25)' }}>
                  {track.genre}
                </span>
              )}
              <span className="text-xs text-mr-muted">{formatDate(track.createdAt)}</span>
            </div>

            <h1 className="font-display font-bold text-3xl md:text-4xl mb-2 text-mr-white" style={{ letterSpacing: '-0.02em' }}>{track.title}</h1>
            <Link href={`/artist/${track.artist.slug}`} className="text-mr-purple-lt hover:underline text-sm mb-5 inline-block">
              {track.artist.artistName}
            </Link>

            {track.description && (
              <p className="text-mr-muted text-sm leading-relaxed mb-6">{track.description}</p>
            )}

            {/* Audio Player */}
            <div className="mb-8 p-5 rounded-2xl" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
              <p className="text-xs text-mr-muted uppercase tracking-wider mb-4">Preview</p>
              <AudioPlayer track={playerTrack} large />
            </div>

            {/* Stats */}
            <div className="flex gap-6 mb-6 text-sm">
              <div>
                <span className="text-mr-muted">Plays </span>
                <span className="font-medium text-mr-white">{(track.playCount || 0).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-mr-muted">Sales </span>
                <span className="font-medium text-mr-white">{track.salesCount || 0}</span>
              </div>
            </div>

            {/* Buy */}
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-display font-bold text-3xl" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents)}</span>
              <button
                onClick={handlePurchase}
                disabled={purchasing}
                className="inline-flex items-center gap-2 font-semibold py-3.5 px-8 rounded-xl text-sm text-white transition-all"
                style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}
              >
                {purchasing ? (
                  <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg> Redirecting…</>
                ) : (
                  <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg> Buy Now</>
                )}
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(225,29,72,0.1)', border: '1px solid rgba(225,29,72,0.25)', color: '#fb7185' }}>{error}</div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default function TrackPage() {
  return <Suspense><TrackPageInner /></Suspense>
}
