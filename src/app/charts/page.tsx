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

/* ─── Curated chart data ────────────────────────────────────── */
const yt = (id: string) => `https://img.youtube.com/vi/${id}/mqdefault.jpg`

type CC = { id: string; title: string; artist: string; genre: string; plays: string; youtubeId: string }

const CHART_DATA: Record<string, CC[]> = {
  trending: [
    { id: 'yc-1',  title: 'Jungle',                        artist: 'Tash Sultana',     genre: 'Alternative',  plays: '12.4M', youtubeId: 'tpHvk3Crlzk' },
    { id: 'yc-2',  title: 'Get You',                       artist: 'Daniel Caesar',    genre: 'R&B',          plays: '9.8M',  youtubeId: 'LhfswGMILvo' },
    { id: 'yc-3',  title: 'Loving Is Easy',                artist: 'Rex Orange County',genre: 'Indie Pop',    plays: '8.1M',  youtubeId: 'rPFNqBRPGHk' },
    { id: 'yc-4',  title: 'Evergreen',                     artist: 'Omar Apollo',      genre: 'Soul / Indie', plays: '7.3M',  youtubeId: 'u9V5Dl3wUNQ' },
    { id: 'yc-5',  title: 'Pretty Girl',                   artist: 'Clairo',           genre: 'Bedroom Pop',  plays: '6.9M',  youtubeId: 'pBkHEXkG2MQ' },
    { id: 'yc-6',  title: 'Window',                        artist: 'Still Woozy',      genre: 'Indie Pop',    plays: '5.4M',  youtubeId: 'IVFUwpzk2-Y' },
    { id: 'yc-7',  title: 'I Want You Around',             artist: 'Snoh Aalegra',     genre: 'Neo Soul',     plays: '4.8M',  youtubeId: 'g4bSMKRVbBg' },
    { id: 'yc-8',  title: 'Cold War',                      artist: 'Cautious Clay',    genre: 'Indie Soul',   plays: '4.2M',  youtubeId: 'TLDAfzFW0LE' },
    { id: 'yc-9',  title: 'Show Me How',                   artist: 'Men I Trust',      genre: 'Dream Pop',    plays: '3.7M',  youtubeId: 'K0yDMUKCAkA' },
    { id: 'yc-10', title: 'Get It Together',               artist: 'Emotional Oranges',genre: 'R&B',          plays: '3.1M',  youtubeId: 'uXJV5o49y-g' },
  ],
  viral: [
    { id: 'yv-1',  title: 'Birthplace',                    artist: 'Novo Amor',        genre: 'Folk / Indie', plays: '7.8M',  youtubeId: '7Yp0zL2Y22w' },
    { id: 'yv-2',  title: 'Funeral',                       artist: 'Phoebe Bridgers',  genre: 'Indie Folk',   plays: '6.3M',  youtubeId: 'J7k3d1LbJqE' },
    { id: 'yv-3',  title: 'Your Dog',                      artist: 'Soccer Mommy',     genre: 'Indie Pop',    plays: '5.1M',  youtubeId: 'zPOYz77SHFY' },
    { id: 'yv-4',  title: 'Pristine',                      artist: 'Snail Mail',       genre: 'Indie Rock',   plays: '4.5M',  youtubeId: 'bGOWgfnVhAU' },
    { id: 'yv-5',  title: 'Care',                          artist: 'beabadoobee',      genre: 'Indie',        plays: '3.9M',  youtubeId: 'bvDRUzT5_NU' },
    { id: 'yv-6',  title: 'Prom Dress',                    artist: 'mxmtoon',          genre: 'Indie Pop',    plays: '3.4M',  youtubeId: 'yQoMCHlSHHc' },
    { id: 'yv-7',  title: "Bobby",                         artist: 'Alex G',           genre: 'Indie Rock',   plays: '2.9M',  youtubeId: 'TT07KoW1XPY' },
    { id: 'yv-8',  title: 'Everybody Wants to Love You',   artist: 'Japanese Breakfast',genre: 'Indie',       plays: '2.5M',  youtubeId: 'Mte6JDFnFYc' },
  ],
  ai: [
    { id: 'ya-1',  title: 'Eternal',                       artist: 'Holly Herndon',    genre: 'AI / Exp.',    plays: '2.1M',  youtubeId: 'k-ksN4sy3qM' },
    { id: 'ya-2',  title: 'Break Free',                    artist: 'Taryn Southern',   genre: 'AI Pop',       plays: '1.8M',  youtubeId: 'LejnTJg173E' },
    { id: 'ya-3',  title: "Daddy's Car",                   artist: 'Flow Machines',    genre: 'AI Comp.',     plays: '1.5M',  youtubeId: 'LSHZ_b05W7o' },
    { id: 'ya-4',  title: 'Odyssey',                       artist: 'AIVA',             genre: 'AI Classical', plays: '1.2M',  youtubeId: 'cU_gpf1Bxwk' },
  ],
}

function toPT(t: CC): PlayerTrack {
  return {
    id: t.id, title: t.title, artistName: t.artist,
    artistSlug: t.artist.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    coverUrl: yt(t.youtubeId), fileUrl: '', priceCents: 0, youtubeId: t.youtubeId,
  }
}

/* ─── Curated chart row ─────────────────────────────────────── */
function CuratedRow({ track, rank }: { track: CC; rank: number }) {
  const { currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const playing = isActive && isPlaying
  const pt = toPT(track)

  const rankColor = rank <= 3 ? '#7c3aed' : rank <= 6 ? '#9d5cf7' : '#4b5679'

  return (
    <div
      className="flex items-center gap-4 rounded-2xl transition-all duration-200"
      style={{
        padding: '12px 16px',
        background: isActive ? 'rgba(124,58,237,0.10)' : 'rgba(255,255,255,0.03)',
        border: isActive ? '1px solid rgba(124,58,237,0.25)' : '1px solid rgba(255,255,255,0.06)',
        boxShadow: isActive ? '0 0 24px rgba(124,58,237,0.12)' : 'none',
      }}
    >
      {/* Rank */}
      <div style={{ width: 32, textAlign: 'center', flexShrink: 0 }}>
        {playing ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2, height: 20 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ width: 3, background: '#7c3aed', borderRadius: 1.5, animation: `chartWave ${0.4 + i * 0.1}s ease-in-out infinite alternate` }} />
            ))}
          </div>
        ) : (
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: rankColor }}>{rank}</span>
        )}
      </div>

      {/* Cover art */}
      <div style={{ width: 48, height: 48, borderRadius: 10, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
        <img src={yt(track.youtubeId)} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 600, fontSize: 15, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>{track.title}</p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</p>
      </div>

      {/* Genre + plays */}
      <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
        <span style={{ fontSize: 11, fontWeight: 600, color: '#7c3aed', background: 'rgba(124,58,237,0.12)', padding: '3px 10px', borderRadius: 100 }}>{track.genre}</span>
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', fontVariantNumeric: 'tabular-nums', minWidth: 52, textAlign: 'right' }}>{track.plays}</span>
      </div>

      {/* Play button */}
      <PlayButton track={pt} size="sm" />
    </div>
  )
}

/* ─── DB chart row (existing artists) ──────────────────────── */
function ChartRow({ track, rank, showSales, showNew }: { track: any; rank: number; showSales?: boolean; showNew?: boolean }) {
  const playerTrack: PlayerTrack = {
    id: track.id, title: track.title,
    artistName: track.artist.artistName,
    artistSlug: track.artist.slug,
    coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl,
    priceCents: track.priceCents,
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
        <div><p className="text-sm font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents)}</p></div>
      </div>
      <PlayButton track={playerTrack} size="sm" />
    </div>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function ChartsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'trending' | 'viral' | 'ai' | 'artists'>('trending')

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const TABS = [
    { key: 'trending', label: '🔥 Top Charts',    color: '#e91e8c' },
    { key: 'viral',    label: '🌿 Viral Indie',   color: '#f59e0b' },
    { key: 'ai',       label: '🤖 AI Music',      color: '#7c3aed' },
    { key: 'artists',  label: '👑 Top Artists',   color: '#60a5fa' },
  ] as const

  const dbTopTracks: any[] = data?.topTracks ?? []
  const dbTopArtists: any[] = data?.topArtists ?? []

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      <style>{`
        @keyframes chartWave {
          from { height: 5px; }
          to { height: 18px; }
        }
      `}</style>

      {/* ── Cinematic header ── */}
      <section className="relative overflow-hidden pt-16 pb-14 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img src="/cinematic/concert-crowd-raised.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.10, objectPosition: 'center 30%' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.68) 0%, rgba(7,9,26,0.32) 40%, rgba(7,9,26,0.92) 100%)' }} />
        </div>
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-4" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#9d5cf7' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4" /></svg>
            Updated Live
          </div>
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-3" style={{ letterSpacing: '-0.03em' }}>
            <span style={{ background: 'linear-gradient(135deg,#f0f4ff,#9d5cf7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Charts
            </span>
          </h1>
          <p className="text-mr-muted text-sm max-w-lg mx-auto">Top tracks, viral discoveries, AI music, and the most-played artists on Musica Republica.</p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6">

        {/* ── Tab bar ── */}
        <div className="flex gap-1 p-1 rounded-xl mb-8 overflow-x-auto" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0"
              style={tab === key ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', color: 'white' } : { color: '#6b7280' }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── TRENDING TAB — DB data if available, else curated ── */}
        {tab === 'trending' && (
          <div>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="card p-4 flex gap-4 animate-pulse">
                    <div className="w-10 h-10 bg-mr-border rounded-lg flex-shrink-0" />
                    <div className="w-12 h-12 bg-mr-border rounded-xl flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-mr-border rounded w-1/2" /><div className="h-3 bg-mr-border rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : dbTopTracks.length > 0 ? (
              <>
                <p className="text-xs text-mr-muted mb-4 uppercase tracking-widest font-semibold">Platform Top Sellers</p>
                <div className="space-y-2 mb-10">
                  {dbTopTracks.map((t: any, i: number) => <ChartRow key={t.id} track={t} rank={i + 1} showSales />)}
                </div>
                <p className="text-xs text-mr-muted mb-4 uppercase tracking-widest font-semibold">Community Picks</p>
                <div className="space-y-2">
                  {CHART_DATA.trending.map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6 p-3 rounded-xl" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9d5cf7" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>Platform uploads coming soon. Showing curated community picks below.</p>
                </div>
                <div className="space-y-2">
                  {CHART_DATA.trending.map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── VIRAL INDIE TAB ── */}
        {tab === 'viral' && (
          <div className="space-y-2">
            {CHART_DATA.viral.map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)}
          </div>
        )}

        {/* ── AI MUSIC TAB ── */}
        {tab === 'ai' && (
          <div>
            <div className="mb-8 p-5 rounded-2xl" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(233,30,140,0.08) 100%)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>AI Music Republic</p>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', lineHeight: 1.65, margin: 0 }}>
                Discover the frontier of AI-assisted and AI-generated music — where human creativity meets machine imagination.
              </p>
            </div>
            <div className="space-y-2">
              {CHART_DATA.ai.map((t, i) => <CuratedRow key={t.id} track={t} rank={i + 1} />)}
            </div>
          </div>
        )}

        {/* ── TOP ARTISTS TAB ── */}
        {tab === 'artists' && (
          <div>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="card p-4 flex gap-4 animate-pulse">
                    <div className="w-10 h-10 bg-mr-border rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-mr-border rounded w-1/2" /><div className="h-3 bg-mr-border rounded w-1/3" />
                    </div>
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
                      <p className="text-[0.9375rem] font-semibold leading-snug" style={{ color: '#ea580c' }}>{formatCurrency(artist.totalEarnings)}</p>
                      <p className="text-sm text-mr-muted leading-snug">{artist.totalSales} sales</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div style={{ fontSize: 48, marginBottom: 16 }}>🎤</div>
                <p className="text-mr-muted mb-2">No artists yet — be among the first.</p>
                <p className="text-sm text-mr-muted mb-6">Join as a Founding Artist and appear on this chart from day one.</p>
                <Link href="/artist-apply" className="btn-primary w-auto px-8 inline-flex items-center gap-2">
                  Apply as Founding Artist
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── CTA ── */}
        <div className="relative mt-16 rounded-2xl p-8 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.3),rgba(124,58,237,0.2))', border: '1px solid rgba(124,58,237,0.2)' }}>
          <div className="absolute inset-0 pointer-events-none select-none rounded-2xl overflow-hidden" aria-hidden>
            <img src="/cinematic/stage-lights-bokeh.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.07 }} />
            <div className="absolute inset-0 rounded-2xl" style={{ background: 'rgba(7,9,26,0.55)' }} />
          </div>
          <div className="relative z-10">
            <h2 className="font-display font-bold text-xl mb-2">Want to be on the charts?</h2>
            <p className="text-mr-muted text-sm mb-6">Apply as a Founding Artist and start building your audience today.</p>
            <Link href="/artist-apply" className="btn-primary w-auto px-8 inline-flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Apply as Founding Artist
            </Link>
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: 'rgba(255,255,255,0.2)' }}>
          Curated chart data for beta phase — real platform data replaces this as artists upload.
        </p>
      </main>
      <Footer />
    </div>
  )
}
