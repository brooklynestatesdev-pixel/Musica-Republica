'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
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
        if (data.error === 'Payment not configured') {
          setError('Stripe payments not yet configured. Contact the artist directly to purchase.')
        } else {
          setError(data.error || 'Purchase failed')
        }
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
    <div className="min-h-screen bg-pm-black">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse flex gap-8">
        <div className="w-64 h-64 bg-pm-card rounded-2xl border border-pm-border flex-shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="h-8 bg-pm-card rounded-lg" /><div className="h-4 bg-pm-card rounded-lg w-1/2" />
        </div>
      </div>
    </div>
  )

  if (!track || track.error) return (
    <div className="min-h-screen bg-pm-black">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <p className="text-pm-muted">Track not found.</p>
        <Link href="/browse" className="text-pm-gold text-sm hover:underline mt-2 inline-block">Browse music</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-pm-black">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {success && (
          <div className="mb-8 bg-green-500/10 border border-green-500/25 rounded-xl px-5 py-4 flex items-center gap-3">
            <span className="text-green-400 text-xl">✓</span>
            <div>
              <p className="font-semibold text-green-400">Purchase complete!</p>
              <p className="text-sm text-green-400/70">Thanks for supporting this artist. Enjoy the music!</p>
            </div>
          </div>
        )}
        {cancelled && (
          <div className="mb-8 bg-yellow-500/10 border border-yellow-500/25 rounded-xl px-5 py-4 text-sm text-yellow-400">
            Purchase cancelled. You can try again anytime.
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* Cover */}
          <div className="w-full md:w-72 flex-shrink-0">
            <div className="aspect-square rounded-2xl overflow-hidden bg-pm-dark border border-pm-border">
              {track.coverUrl ? (
                <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pm-gold/10 to-pm-gold/5">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-pm-gold/30">
                    <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 items-center mb-2">
              {track.genre && <span className="badge-gold">{track.genre}</span>}
              <span className="text-xs text-pm-muted">{formatDate(track.createdAt)}</span>
            </div>

            <h1 className="font-display font-bold text-3xl md:text-4xl mb-2">{track.title}</h1>
            <Link href={`/artist/${track.artist.slug}`} className="text-pm-gold hover:underline text-sm mb-4 inline-block">
              {track.artist.artistName}
            </Link>

            {track.description && (
              <p className="text-pm-muted text-sm leading-relaxed mb-6">{track.description}</p>
            )}

            {/* Audio preview */}
            {track.fileUrl && (
              <div className="mb-6">
                <p className="pm-label mb-2">Preview</p>
                <audio controls src={track.fileUrl} className="w-full" />
              </div>
            )}

            {/* Stats */}
            <div className="flex gap-6 mb-6 text-sm">
              <div><span className="text-pm-muted">Plays </span><span className="font-medium">{track.playCount.toLocaleString()}</span></div>
              <div><span className="text-pm-muted">Sales </span><span className="font-medium">{track.salesCount}</span></div>
            </div>

            {/* Purchase */}
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-display font-bold text-3xl text-pm-gold">{formatCurrency(track.priceCents)}</span>
              <button
                onClick={handlePurchase}
                disabled={purchasing}
                className="btn-primary w-auto px-8 py-3 text-base"
              >
                {purchasing ? 'Redirecting…' : 'Buy Now'}
              </button>
            </div>

            {error && (
              <div className="mt-4 bg-red-500/10 border border-red-500/25 rounded-lg px-4 py-3 text-sm text-red-400">{error}</div>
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
