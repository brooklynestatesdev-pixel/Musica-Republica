'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import AudioPlayer from '@/components/AudioPlayer'
import CoverImage from '@/components/CoverImage'
import AvatarImage from '@/components/AvatarImage'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Suspense } from 'react'
import { useSession } from 'next-auth/react'

function TrackPageInner() {
  const { id } = useParams() as { id: string }
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: session } = useSession()
  const success = searchParams?.get('success')
  const cancelled = searchParams?.get('cancelled')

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
    if (!session) { router.push(`/login?callbackUrl=/track/${id}`); return }
    setPurchasing(true); setError('')
    try {
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId: id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Purchase failed')
        setPurchasing(false)
        return
      }
      if (data.alreadyPurchased) { router.push('/fan/library'); return }
      if (data.url) { window.location.href = data.url; return }
      if (data.redirect) { router.push(data.redirect); return }
    } catch {
      setError('Purchase failed. Please try again.')
      setPurchasing(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex gap-8 flex-col md:flex-row animate-pulse">
          <div className="w-full md:w-72 h-72 bg-mr-surface rounded-2xl border border-mr-border flex-shrink-0" />
          <div className="flex-1 space-y-4">
            <div className="h-8 bg-mr-surface rounded-xl w-3/4" />
            <div className="h-4 bg-mr-surface rounded-xl w-1/2" />
            <div className="h-20 bg-mr-surface rounded-2xl mt-6" />
          </div>
        </div>
      </div>
    </div>
  )

  if (!track || track.error) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <p className="text-mr-muted">Track not found.</p>
        <Link href="/browse" className="text-mr-purple-lt text-sm hover:underline mt-2 inline-block">Browse music →</Link>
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
    isDemo: track.isDemo ?? false,
    isPurchased: track.isPurchased ?? false,
    previewCapSeconds: (track.isDemo || track.isPurchased) ? undefined : 60,
  }

  return (
    <div className="relative min-h-screen bg-mr-bg pb-24 overflow-hidden">
      {/* Soundwave: sonic depth, audio immersion */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
        <img
          src="/cinematic/soundwave.jpg"
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.07, objectPosition: 'center 45%' }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.80) 0%, rgba(7,9,26,0.50) 30%, rgba(7,9,26,0.85) 80%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 20%, rgba(124,58,237,0.06) 0%, transparent 65%)' }} />
      </div>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 relative z-10">

        {success && (
          <div className="mb-8 rounded-2xl px-5 py-4 flex items-center gap-3" style={{ background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.2)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(22,163,74,0.15)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-mr-green-lt"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div>
              <p className="font-semibold text-sm text-mr-green-lt">Purchase complete!</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(74,222,128,0.65)' }}>
                Added to your library.{' '}
                <Link href="/fan/library" className="underline hover:no-underline">Go to Library →</Link>
              </p>
            </div>
          </div>
        )}
        {cancelled && (
          <div className="mb-8 rounded-2xl px-5 py-3.5 text-sm" style={{ background: 'rgba(234,88,12,0.08)', border: '1px solid rgba(234,88,12,0.2)', color: '#fb923c' }}>
            Purchase cancelled — no charge was made.
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* Cover art */}
          <div className="w-full md:w-72 flex-shrink-0">
            <div
              className="aspect-square rounded-2xl overflow-hidden border border-mr-border"
              style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
            >
              <CoverImage src={track.coverUrl} alt={track.title} rounded="rounded-2xl" />
            </div>

            {/* Artist card below cover */}
            <Link href={`/artist/${track.artist.slug}`} className="card mt-4 p-4 flex items-center gap-3 hover:border-mr-purple/30 transition-all">
              <div
                className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden"
                style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)' }}
              >
                <AvatarImage src={track.artist.avatarUrl} alt={track.artist.artistName} initials={track.artist.artistName} />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[0.9375rem] text-mr-white truncate leading-snug">{track.artist.artistName}</p>
                <p className="text-sm text-mr-muted leading-snug">View artist →</p>
              </div>
            </Link>
          </div>

          {/* Info & player */}
          <div className="flex-1 min-w-0">
            {/* Genre + date + demo badge */}
            <div className="flex flex-wrap gap-2 items-center mb-3">
              {track.isDemo && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>Demo Track</span>
              )}
              {track.genre && (
                <span className="badge-purple px-3 py-1">{track.genre}</span>
              )}
              <span className="text-sm text-mr-muted">{formatDate(track.createdAt)}</span>
            </div>

            <h1 className="font-display font-bold text-3xl md:text-4xl mb-1 text-mr-white" style={{ letterSpacing: '-0.02em' }}>{track.title}</h1>
            <Link href={`/artist/${track.artist.slug}`} className="text-mr-muted hover:text-mr-purple-lt transition-colors text-[0.9375rem] mb-5 inline-block">
              {track.artist.artistName}
            </Link>

            {track.description && (
              <p className="text-mr-muted text-[0.9375rem] leading-relaxed mb-6">{track.description}</p>
            )}

            {/* Audio Player */}
            <div className="mb-6 p-5 rounded-2xl" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
              <p className="text-sm text-mr-muted uppercase tracking-wider mb-4 font-medium">Preview</p>
              <AudioPlayer track={playerTrack} large />
            </div>

            {/* Stats */}
            <div className="flex gap-6 mb-6">
              <div>
                <p className="text-sm text-mr-muted mb-0.5">Plays</p>
                <p className="font-semibold text-[0.9375rem] text-mr-white">{(track.playCount || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-mr-muted mb-0.5">Sales</p>
                <p className="font-semibold text-[0.9375rem] text-mr-white">{track.salesCount || 0}</p>
              </div>
              <div>
                <p className="text-sm text-mr-muted mb-0.5">Artist keeps</p>
                <p className="font-semibold text-[0.9375rem] text-mr-green-lt">80%</p>
              </div>
            </div>

            {/* Demo track notice OR Price + Buy */}
            {track.isDemo ? (
              <div className="rounded-2xl p-5" style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>Demo Content</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide" style={{ background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.25)' }}>Free to Play</span>
                </div>
                <p className="text-sm text-mr-muted mb-4 leading-relaxed">
                  This is a <strong style={{ color: 'rgba(255,255,255,0.7)' }}>demonstration track</strong> — not uploaded by a platform artist. It is available for free playback and is not for sale.
                </p>
                <p className="text-xs text-mr-muted">
                  Looking for music to purchase?{' '}
                  <Link href="/browse" className="text-mr-purple-lt hover:underline">Browse artist uploads →</Link>
                </p>
              </div>
            ) : (
              <div className="rounded-2xl p-5" style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-mr-muted mb-0.5">Price</p>
                    <p className="font-display font-bold text-3xl" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents)}</p>
                  </div>
                  <div className="text-right text-sm text-mr-muted">
                    <p>One-time purchase</p>
                    <p className="text-mr-green-lt">Instant access</p>
                  </div>
                </div>

                <button
                  onClick={handlePurchase}
                  disabled={purchasing}
                  className="btn-primary flex items-center justify-center gap-2 w-full text-base py-3.5"
                >
                  {purchasing ? (
                    <><svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Processing…</>
                  ) : session ? (
                    <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> Buy Now — {formatCurrency(track.priceCents)}</>
                  ) : (
                    <>Sign in to Purchase</>
                  )}
                </button>

                {!session && (
                  <p className="text-center text-sm text-mr-muted mt-3">
                    <Link href={`/login?callbackUrl=/track/${id}`} className="text-mr-purple-lt hover:underline">Sign in</Link>
                    {' '}or{' '}
                    <Link href="/signup/fan" className="text-mr-purple-lt hover:underline">create a free account</Link>
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(225,29,72,0.08)', border: '1px solid rgba(225,29,72,0.2)', color: '#fb7185' }}>
                {error}
              </div>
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
