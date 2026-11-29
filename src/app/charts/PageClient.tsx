'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { usePlayer, PlayerTrack } from '@/context/PlayerContext'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import PlayButton from '@/components/PlayButton'
import CoverImage from '@/components/CoverImage'
import AvatarImage from '@/components/AvatarImage'

/* ─── Types ─────────────────────────────────────────────────── */
type CT = { id: string; title: string; artist: string; artistSlug: string; genre: string; plays: string; coverUrl: string; fileUrl: string }
type CuratedData = { trending: CT[]; electronic: CT[]; hiphop: CT[]; rb: CT[]; experimental: CT[]; indie: CT[] }

function toPT(t: CT): PlayerTrack {
  return { id: t.id, title: t.title, artistName: t.artist, artistSlug: t.artistSlug, coverUrl: t.coverUrl, fileUrl: t.fileUrl, priceCents: 0 }
}

/* ─── Curated chart row ─────────────────────────────────────── */
function CuratedRow({ track, rank }: { track: CT; rank: number }) {
  const { currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const playing = isActive && isPlaying

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14, padding: '11px 14px', borderRadius: 16,
      background: isActive ? 'rgba(124,58,237,0.10)' : 'rgba(255,255,255,0.03)',
      border: isActive ? '1px solid rgba(124,58,237,0.28)' : '1px solid rgba(255,255,255,0.06)',
      boxShadow: isActive ? '0 0 28px rgba(124,58,237,0.12)' : 'none',
      transition: 'all 0.2s',
    }}>
      {/* Rank / waveform */}
      <div style={{ width: 30, textAlign: 'center', flexShrink: 0 }}>
        {playing ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2, height: 18 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ width: 3, background: '#7c3aed', borderRadius: 2, animation: `cWave ${0.38 + i * 0.1}s ease-in-out infinite alternate` }} />
            ))}
          </div>
        ) : (
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, color: rank <= 3 ? '#7c3aed' : rank <= 6 ? '#9d5cf7' : '#3b4569' }}>
            {rank}
          </span>
        )}
      </div>

      {/* Cover */}
      <div style={{ width: 46, height: 46, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#1a1f3a' }}>
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 600, fontSize: 14, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>{track.title}</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.48)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</p>
      </div>

      {/* Genre + plays */}
      <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
        <span style={{ fontSize: 11, fontWeight: 600, color: '#7c3aed', background: 'rgba(124,58,237,0.13)', padding: '2px 9px', borderRadius: 100 }}>{track.genre}</span>
        {track.plays && track.plays !== '—' && (
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontVariantNumeric: 'tabular-nums', minWidth: 44, textAlign: 'right' }}>{track.plays}</span>
        )}
      </div>

      <PlayButton track={toPT(track)} size="sm" />
    </div>
  )
}

function SkeletonRow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 14px', borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ width: 30, height: 18, borderRadius: 4, background: '#1a1f3a' }} />
      <div style={{ width: 46, height: 46, borderRadius: 10, background: '#1a1f3a' }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: 13, borderRadius: 4, background: '#1a1f3a', width: '55%', marginBottom: 6 }} />
        <div style={{ height: 11, borderRadius: 4, background: '#1a1f3a', width: '35%' }} />
      </div>
    </div>
  )
}

/* ─── DB chart row ───────────────────────────────────────────── */
function ChartRow({ track, rank, showSales, showNew }: { track: any; rank: number; showSales?: boolean; showNew?: boolean }) {
  const pt: PlayerTrack = {
    id: track.id, title: track.title, artistName: track.artist.artistName,
    artistSlug: track.artist.slug, coverUrl: track.coverUrl || '', fileUrl: track.fileUrl, priceCents: track.priceCents, currency: track.currency,
  }
  return (
    <div className="card p-4 flex items-center gap-4 hover:border-mr-purple/20 transition-all">
      <span className="font-display font-bold text-xl w-9 text-center flex-shrink-0 tabular-nums" style={{ color: rank <= 3 ? '#7c3aed' : '#6b7280' }}>{rank}</span>
      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0" style={{ background: '#1e2445' }}>
        <CoverImage src={track.coverUrl} alt={track.title} rounded="rounded-xl" />
      </div>
      <div className="flex-1 min-w-0">
        <Link href={`/track/${track.id}`} className="font-semibold text-[0.9375rem] text-mr-white hover:text-mr-purple-lt transition-colors truncate block leading-snug">{track.title}</Link>
        <Link href={`/artist/${track.artist.slug}`} className="text-sm text-mr-muted hover:text-mr-white transition-colors truncate block leading-snug">{track.artist.artistName}</Link>
      </div>
      <div className="hidden sm:flex items-center gap-4 text-right flex-shrink-0">
        {showSales && <div><p className="text-sm text-mr-muted leading-snug">Sales</p><p className="text-[0.9375rem] font-semibold text-mr-white">{track.salesCount}</p></div>}
        {showNew && <div><p className="text-sm text-mr-muted leading-snug">Plays</p><p className="text-[0.9375rem] font-semibold text-mr-white">{track.playCount}</p></div>}
        <div><p className="text-sm font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents, track.currency)}</p></div>
      </div>
      <PlayButton track={pt} size="sm" />
    </div>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function ChartsPage() {
  const [dbData, setDbData] = useState<any>(null)
  const [dbLoading, setDbLoading] = useState(true)
  const [curated, setCurated] = useState<CuratedData | null>(null)
  const [curatedLoading, setCuratedLoading] = useState(true)
  const [tab, setTab] = useState<'top' | 'indie' | 'electronic' | 'artists'>('top')

  useEffect(() => {
    fetch('/api/leaderboard').then(r => r.json()).then(d => { setDbData(d); setDbLoading(false) }).catch(() => setDbLoading(false))
    fetch('/api/curated').then(r => r.json()).then(d => { setCurated(d); setCuratedLoading(false) }).catch(() => setCuratedLoading(false))
  }, [])

  const TABS = [
    { key: 'top',        label: '🔥 Top Charts'     },
    { key: 'indie',      label: '🌿 Indie / Pop'     },
    { key: 'electronic', label: '🎹 Electronic'      },
    { key: 'artists',    label: '👑 Top Artists'     },
  ] as const

  const dbTopTracks: any[] = dbData?.topTracks ?? []
  const dbTopArtists: any[] = dbData?.topArtists ?? []

  const chartLoading = curatedLoading || dbLoading

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      <style>{`
        @keyframes cWave { from { height: 4px; } to { height: 18px; } }
      `}</style>

      {/* ── Cinematic header ── */}
      <section className="relative overflow-hidden pt-16 pb-14 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img src="/cinematic/concert-crowd-raised.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.10, objectPosition: 'center 30%' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom,rgba(7,9,26,0.68) 0%,rgba(7,9,26,0.32) 40%,rgba(7,9,26,0.95) 100%)' }} />
        </div>
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-4" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#9d5cf7' }}>
            <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4" /></svg>
            Live Music Data
          </div>
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-3" style={{ letterSpacing: '-0.03em' }}>
            <span style={{ background: 'linear-gradient(135deg,#f0f4ff,#9d5cf7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Charts</span>
          </h1>
          <p className="text-mr-muted text-sm max-w-md mx-auto">Real music from independent artists — click any track to play in your browser.</p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6">

        {/* ── Tab bar ── */}
        <div className="flex gap-1 p-1 rounded-xl mb-8 overflow-x-auto" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          {TABS.map(({ key, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0"
              style={tab === key ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', color: 'white' } : { color: '#6b7280' }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── TOP CHARTS ── */}
        {tab === 'top' && (
          <div className="space-y-2">
            {/* DB uploads first if any */}
            {!dbLoading && dbTopTracks.length > 0 && (
              <>
                <p className="text-xs text-mr-muted mb-3 uppercase tracking-widest font-semibold">Platform Top Sellers</p>
                {dbTopTracks.map((t: any, i: number) => <ChartRow key={t.id} track={t} rank={i + 1} showSales />)}
                <p className="text-xs text-mr-muted mt-7 mb-3 uppercase tracking-widest font-semibold">Trending on Audius</p>
              </>
            )}

            {/* Curated trending */}
            {chartLoading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              : (curated?.trending ?? []).map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)
            }

            {!chartLoading && (curated?.trending ?? []).length === 0 && dbTopTracks.length === 0 && (
              <div className="text-center py-16">
                <p className="text-mr-muted">Could not load chart data. Please try again later.</p>
              </div>
            )}
          </div>
        )}

        {/* ── INDIE / POP ── */}
        {tab === 'indie' && (
          <div className="space-y-2">
            {chartLoading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
              : (curated?.indie ?? []).map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)
            }
          </div>
        )}

        {/* ── ELECTRONIC ── */}
        {tab === 'electronic' && (
          <div>
            <div className="mb-7 p-4 rounded-2xl" style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.11) 0%,rgba(6,182,212,0.08) 100%)', border: '1px solid rgba(124,58,237,0.18)' }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6 }}>Electronic & Experimental</p>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, margin: 0 }}>
                Beats, synthesis, and sound design from the frontier of independent music.
              </p>
            </div>
            <div className="space-y-2">
              {chartLoading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : [...(curated?.electronic ?? []), ...(curated?.experimental ?? [])].map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)
              }
            </div>
          </div>
        )}

        {/* ── TOP ARTISTS ── */}
        {tab === 'artists' && (
          <div>
            {dbLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="card p-4 flex gap-4 animate-pulse">
                    <div className="w-12 h-12 bg-mr-border rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2"><div className="h-4 bg-mr-border rounded w-1/2" /><div className="h-3 bg-mr-border rounded w-1/3" /></div>
                  </div>
                ))}
              </div>
            ) : dbTopArtists.length > 0 ? (
              <div className="space-y-3">
                {dbTopArtists.map((artist: any, i: number) => (
                  <Link key={artist.id} href={`/artist/${artist.slug}`} className="card p-4 sm:p-5 flex items-center gap-4 hover:border-mr-purple/30 transition-all block">
                    <span className="font-display font-bold text-2xl w-10 text-center flex-shrink-0" style={{ color: i < 3 ? '#7c3aed' : '#6b7280' }}>{i + 1}</span>
                    <div className="w-12 h-12 rounded-full flex-shrink-0 overflow-hidden" style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)' }}>
                      <AvatarImage src={artist.avatarUrl} alt={artist.artistName} initials={artist.artistName} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[0.9375rem] text-mr-white truncate leading-snug">{artist.artistName}</p>
                      <p className="text-sm text-mr-muted leading-snug">{artist.genre || 'Independent'} · {artist.trackCount} track{artist.trackCount !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[0.9375rem] font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(artist.totalEarnings)}</p>
                      <p className="text-sm text-mr-muted">{artist.totalSales} sales</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div style={{ fontSize: 48, marginBottom: 16 }}>🎤</div>
                <p className="text-mr-muted mb-2">No artists on the platform yet.</p>
                <p className="text-sm text-mr-muted mb-6">Be among the first — Founding Artists appear here from day one.</p>
                <Link href="/artist-apply" className="btn-primary w-auto px-8 inline-flex items-center gap-2">Apply as Founding Artist</Link>
              </div>
            )}
          </div>
        )}

        {/* ── Audius attribution ── */}
        {!curatedLoading && tab !== 'artists' && (
          <p className="text-center text-xs mt-8" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Independent music streamed live via <a href="https://audius.co" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(124,58,237,0.5)', textDecoration: 'none' }}>Audius</a>
          </p>
        )}

        {/* ── CTA ── */}
        <div className="relative mt-12 rounded-2xl p-8 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.3),rgba(124,58,237,0.2))', border: '1px solid rgba(124,58,237,0.2)' }}>
          <div className="absolute inset-0 pointer-events-none rounded-2xl overflow-hidden" aria-hidden>
            <img src="/cinematic/stage-lights-bokeh.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.07 }} />
            <div className="absolute inset-0 rounded-2xl" style={{ background: 'rgba(7,9,26,0.55)' }} />
          </div>
          <div className="relative z-10">
            <h2 className="font-display font-bold text-xl mb-2">Want to be on the charts?</h2>
            <p className="text-mr-muted text-sm mb-6">Apply as a Founding Artist and start selling your music today.</p>
            <Link href="/artist-apply" className="btn-primary w-auto px-8 inline-flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Apply as Founding Artist
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
