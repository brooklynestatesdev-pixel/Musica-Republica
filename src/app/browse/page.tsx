'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { usePlayer, PlayerTrack } from '@/context/PlayerContext'
import Footer from '@/components/Footer'
import TrackCard from '@/components/TrackCard'
import ArtistCard from '@/components/ArtistCard'
import Link from 'next/link'

/* ─── Types ─────────────────────────────────────────────────── */
type CuratedTrack = {
  id: string; title: string; artist: string; artistSlug: string
  genre: string; plays: string; coverUrl: string; fileUrl: string
}
type CuratedData = {
  trending: CuratedTrack[]; electronic: CuratedTrack[]; hiphop: CuratedTrack[]
  rb: CuratedTrack[]; experimental: CuratedTrack[]; indie: CuratedTrack[]
}

const GENRES = ['All', 'Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

const SECTION_DEFS = [
  { key: 'trending',     label: 'Trending Now',       emoji: '🔥', color: '#e91e8c',  desc: 'Most-played tracks right now' },
  { key: 'electronic',   label: 'Electronic & Dance',  emoji: '🎹', color: '#7c3aed',  desc: 'Beats, synths, and dance music' },
  { key: 'hiphop',       label: 'Hip-Hop & Rap',       emoji: '🎤', color: '#f59e0b',  desc: 'Bars, flows, and street poetry' },
  { key: 'rb',           label: 'R&B & Soul',           emoji: '🌹', color: '#ec4899',  desc: 'Smooth grooves and soulful voices' },
  { key: 'experimental', label: 'Experimental & AI',   emoji: '🧪', color: '#06b6d4',  desc: 'Boundary-pushing sounds' },
  { key: 'indie',        label: 'Indie Pop',            emoji: '🌿', color: '#22c55e',  desc: 'Independent artists, raw talent' },
] as const

/* ─── Discovery card ────────────────────────────────────────── */
function toPT(t: CuratedTrack): PlayerTrack {
  return {
    id: t.id, title: t.title, artistName: t.artist, artistSlug: t.artistSlug,
    coverUrl: t.coverUrl, fileUrl: t.fileUrl, priceCents: 0,
  }
}

function DiscoveryCard({ track, color }: { track: CuratedTrack; color: string }) {
  const { toggle, currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const playing = isActive && isPlaying

  return (
    <div
      style={{ width: 188, flexShrink: 0, cursor: 'pointer', userSelect: 'none' }}
      onClick={() => toggle(toPT(track))}
      role="button"
      aria-label={`Play ${track.title} by ${track.artist}`}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', width: 188, height: 188, borderRadius: 14, overflow: 'hidden', background: '#1a1f3a' }}>
        {track.coverUrl ? (
          <img
            src={track.coverUrl}
            alt={track.title}
            loading="lazy"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}

        {/* Overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: playing ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.2s',
        }}>
          <div style={{
            width: 50, height: 50, borderRadius: '50%',
            background: playing ? color : 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: playing ? `0 0 32px ${color}80` : '0 2px 12px rgba(0,0,0,0.5)',
            border: playing ? 'none' : '2px solid rgba(255,255,255,0.3)',
            transition: 'all 0.2s',
          }}>
            {playing ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}>
                <path d="M5 3l14 9-14 9V3z" />
              </svg>
            )}
          </div>
        </div>

        {/* Active border */}
        {isActive && (
          <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `2px solid ${color}`, boxShadow: `inset 0 0 16px ${color}20`, pointerEvents: 'none' }} />
        )}

        {/* Waveform bars when playing */}
        {playing && (
          <div style={{ position: 'absolute', bottom: 10, left: 10, display: 'flex', alignItems: 'flex-end', gap: 3 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} style={{
                width: 3, borderRadius: 1.5, background: color,
                animation: `bWave ${0.38 + i * 0.07}s ease-in-out infinite alternate`,
              }} />
            ))}
          </div>
        )}

        {/* Plays badge */}
        {track.plays && track.plays !== '—' && (
          <div style={{
            position: 'absolute', top: 8, right: 8,
            background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
            padding: '2px 7px', borderRadius: 100,
            fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.8)',
          }}>
            {track.plays}
          </div>
        )}
      </div>

      {/* Meta */}
      <div style={{ paddingTop: 10 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</p>
        <span style={{ display: 'inline-block', marginTop: 6, fontSize: 11, fontWeight: 600, color, background: `${color}18`, padding: '2px 8px', borderRadius: 100 }}>
          {track.genre}
        </span>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div style={{ width: 188, flexShrink: 0 }}>
      <div style={{ width: 188, height: 188, borderRadius: 14, background: '#1a1f3a', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ marginTop: 10, height: 14, borderRadius: 6, background: '#1a1f3a', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ marginTop: 6, height: 12, borderRadius: 6, background: '#1a1f3a', width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
  )
}

function DiscoverySection({ sectionKey, label, emoji, color, desc, tracks, loading }: {
  sectionKey: string; label: string; emoji: string; color: string; desc: string
  tracks: CuratedTrack[]; loading: boolean
}) {
  if (!loading && tracks.length === 0) return null

  return (
    <section style={{ marginBottom: 52 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>{emoji}</span>
            <h2 style={{ fontSize: 19, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.015em' }}>{label}</h2>
          </div>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 3, marginLeft: 30 }}>{desc}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 6, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
          : tracks.map(t => <DiscoveryCard key={t.id} track={t} color={color} />)
        }
      </div>
    </section>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function BrowsePage() {
  const [tab, setTab] = useState<'discover' | 'browse'>('discover')
  const [curated, setCurated] = useState<CuratedData | null>(null)
  const [curatedLoading, setCuratedLoading] = useState(true)
  const [curatedError, setCuratedError] = useState(false)

  const [tracks, setTracks] = useState<any[]>([])
  const [browseLoading, setBrowseLoading] = useState(false)
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('All')

  // Load curated music from Audius
  useEffect(() => {
    fetch('/api/curated')
      .then(r => r.json())
      .then(d => { setCurated(d); setCuratedLoading(false) })
      .catch(() => { setCuratedLoading(false); setCuratedError(true) })
  }, [])

  // Load browse tracks
  useEffect(() => {
    if (tab !== 'browse') return
    setBrowseLoading(true)
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (genre !== 'All') params.set('genre', genre)
    fetch(`/api/tracks?${params}`)
      .then(r => r.json())
      .then(data => { setTracks(Array.isArray(data) ? data : []); setBrowseLoading(false) })
      .catch(() => setBrowseLoading(false))
  }, [q, genre, tab])

  const uniqueArtists = Array.from(new Map(tracks.map(t => [t.artist.id, t.artist])).values()).slice(0, 6)

  return (
    <div className="min-h-screen" style={{ background: '#07091a' }}>
      <style>{`
        @keyframes bWave { from { height: 5px; } to { height: 22px; } }
        @keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 0.7; } }
        .disc-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      {/* ── Cinematic header ── */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '64px 24px 48px' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <img src="/cinematic/soundwave.jpg" alt="" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 40%', opacity: 0.09 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,rgba(7,9,26,0.65) 0%,rgba(7,9,26,0.35) 40%,rgba(7,9,26,0.95) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto' }}>
          <h1 style={{ fontSize: 'clamp(30px,4.5vw,50px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 8 }}>
            {tab === 'discover' ? 'Discover Music' : 'Browse Music'}
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.48)', marginBottom: 28, marginTop: 0 }}>
            {tab === 'discover'
              ? 'Live music from Audius — real independent artists, playing now.'
              : 'Search and filter tracks uploaded by our artist community.'}
          </p>
          <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
            {([['discover', '🔥 Discover'], ['browse', '🔍 Browse All']] as const).map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} style={{
                height: 36, padding: '0 18px', borderRadius: 9, fontSize: 14, fontWeight: 600,
                border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                background: tab === key ? 'linear-gradient(135deg,#1a2a6c,#7c3aed)' : 'transparent',
                color: tab === key ? '#fff' : 'rgba(255,255,255,0.5)',
                boxShadow: tab === key ? '0 2px 12px rgba(124,58,237,0.35)' : 'none',
              }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>

        {/* ── DISCOVER TAB ── */}
        {tab === 'discover' && (
          <div style={{ paddingTop: 40 }}>
            {curatedError ? (
              <div style={{ textAlign: 'center', padding: '80px 0' }}>
                <p style={{ fontSize: 40, marginBottom: 16 }}>🎵</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15, marginBottom: 8 }}>Could not load music right now.</p>
                <button onClick={() => { setCuratedError(false); setCuratedLoading(true); fetch('/api/curated').then(r => r.json()).then(d => { setCurated(d); setCuratedLoading(false) }).catch(() => { setCuratedLoading(false); setCuratedError(true) }) }}
                  style={{ background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                  Try again
                </button>
              </div>
            ) : (
              SECTION_DEFS.map(s => (
                <DiscoverySection
                  key={s.key}
                  sectionKey={s.key}
                  label={s.label}
                  emoji={s.emoji}
                  color={s.color}
                  desc={s.desc}
                  tracks={curated?.[s.key as keyof CuratedData] ?? []}
                  loading={curatedLoading}
                />
              ))
            )}

            {/* Audius attribution */}
            {!curatedLoading && !curatedError && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8, marginBottom: 32 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.25)"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)', margin: 0 }}>
                  Music powered by <a href="https://audius.co" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(124,58,237,0.7)', textDecoration: 'none' }}>Audius</a> — independent artist platform. All tracks are real and playable.
                </p>
              </div>
            )}

            {/* Apply CTA */}
            <div style={{ padding: '36px', borderRadius: 20, background: 'linear-gradient(135deg,rgba(124,58,237,0.14) 0%,rgba(233,30,140,0.09) 100%)', border: '1px solid rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
              <div>
                <p style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 6 }}>Are you an independent artist?</p>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', margin: 0 }}>Apply to have your own music sold and featured on Musica Republica.</p>
              </div>
              <Link href="/artist-apply" style={{ display: 'inline-flex', alignItems: 'center', height: 46, padding: '0 28px', borderRadius: 12, background: '#e91e8c', color: '#fff', fontSize: 15, fontWeight: 700, textDecoration: 'none', boxShadow: '0 4px 20px rgba(233,30,140,0.4)', flexShrink: 0 }}>
                Apply as Artist →
              </Link>
            </div>
          </div>
        )}

        {/* ── BROWSE ALL TAB ── */}
        {tab === 'browse' && (
          <div style={{ paddingTop: 32 }}>
            <div style={{ position: 'relative', maxWidth: 520, marginBottom: 16 }}>
              <svg style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
              <input
                className="pm-input"
                style={{ paddingLeft: 42 }}
                type="text"
                placeholder="Search tracks or artists…"
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 36 }}>
              {GENRES.map(g => (
                <button key={g} onClick={() => setGenre(g)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${genre === g ? 'text-white' : 'bg-mr-surface border border-mr-border text-mr-muted hover:border-mr-purple/40 hover:text-white'}`}
                  style={genre === g ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 2px 10px rgba(124,58,237,0.3)' } : undefined}
                >
                  {g}
                </button>
              ))}
            </div>

            {uniqueArtists.length > 0 && !q && genre === 'All' && (
              <section style={{ marginBottom: 40 }}>
                <h2 className="font-display font-bold text-lg mb-4">Artists</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {uniqueArtists.map((artist: any) => (
                    <ArtistCard key={artist.id} artist={{ ...artist, trackCount: tracks.filter((t: any) => t.artist.id === artist.id).length }} />
                  ))}
                </div>
              </section>
            )}

            <section>
              {browseLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => <div key={i} className="card overflow-hidden animate-pulse"><div className="aspect-square bg-mr-surface" /><div className="p-4 space-y-2"><div className="h-3 bg-mr-border rounded" /><div className="h-2 bg-mr-border rounded w-2/3" /></div></div>)}
                </div>
              ) : tracks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>🎵</div>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15, marginBottom: 24 }}>
                    {q ? 'No tracks found. Try a different search.' : 'No tracks yet — switch to Discover to explore real music.'}
                  </p>
                  {!q && (
                    <button onClick={() => setTab('discover')} style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                      Go to Discover
                    </button>
                  )}
                </div>
              ) : (() => {
                const realTracks = tracks.filter((t: any) => !t.isDemo)
                const demoTracks = tracks.filter((t: any) => t.isDemo)
                return (
                  <>
                    {/* Real artist tracks — always first */}
                    {realTracks.length > 0 && (
                      <div style={{ marginBottom: 48 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
                          <h2 className="font-display font-bold text-lg" style={{ margin: 0 }}>
                            {q || genre !== 'All' ? `${realTracks.length} Artist Track${realTracks.length !== 1 ? 's' : ''}` : 'Artist Uploads'}
                          </h2>
                          <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.25)', padding: '2px 8px', borderRadius: 100 }}>Live</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                          {realTracks.map((track: any) => <TrackCard key={track.id} track={track} />)}
                        </div>
                      </div>
                    )}

                    {/* Demo tracks — clearly separated and labelled */}
                    {demoTracks.length > 0 && (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                          <h2 className="font-display font-bold text-lg" style={{ margin: 0, color: 'rgba(255,255,255,0.6)' }}>Demo Content</h2>
                          <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)', padding: '2px 8px', borderRadius: 100 }}>Free · Sample Tracks</span>
                        </div>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginBottom: 18 }}>
                          These are demonstration tracks only — not uploaded by platform artists. Free to play.
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                          {demoTracks.map((track: any) => <TrackCard key={track.id} track={track} />)}
                        </div>
                      </div>
                    )}

                    {/* Combined heading when searching */}
                    {realTracks.length === 0 && demoTracks.length === 0 && (
                      <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15 }}>No tracks found. Try a different search.</p>
                      </div>
                    )}
                  </>
                )
              })()}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
