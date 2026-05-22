'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { usePlayer, PlayerTrack } from '@/context/PlayerContext'
import Footer from '@/components/Footer'
import TrackCard from '@/components/TrackCard'
import ArtistCard from '@/components/ArtistCard'
import Link from 'next/link'

/* ─── Curated discovery data ─────────────────────────────────── */
const yt = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`

type CT = { id: string; title: string; artist: string; genre: string; desc: string; youtubeId: string }

const SECTIONS = [
  {
    id: 'trending', label: 'Trending Artists', emoji: '🔥', color: '#e91e8c',
    tracks: [
      { id: 'yt-t1', title: 'Jungle', artist: 'Tash Sultana', genre: 'Alternative / Soul', desc: 'Genre-defying multi-instrumentalist', youtubeId: 'tpHvk3Crlzk' },
      { id: 'yt-t2', title: 'Get You', artist: 'Daniel Caesar', genre: 'R&B', desc: 'Lush neo-soul from Toronto', youtubeId: 'LhfswGMILvo' },
      { id: 'yt-t3', title: 'Loving Is Easy', artist: 'Rex Orange County', genre: 'Indie Pop', desc: 'British indie-pop sensation', youtubeId: 'rPFNqBRPGHk' },
      { id: 'yt-t4', title: 'Evergreen', artist: 'Omar Apollo', genre: 'Soul / Indie', desc: 'Indie R&B from Indiana', youtubeId: 'u9V5Dl3wUNQ' },
      { id: 'yt-t5', title: 'Window', artist: 'Still Woozy', genre: 'Indie Pop', desc: 'Bay Area indie-pop', youtubeId: 'IVFUwpzk2-Y' },
      { id: 'yt-t6', title: 'Cold War', artist: 'Cautious Clay', genre: 'Indie Soul', desc: 'NYC-based indie soul', youtubeId: 'TLDAfzFW0LE' },
    ] as CT[],
  },
  {
    id: 'ai', label: 'Featured AI Music', emoji: '🤖', color: '#7c3aed',
    tracks: [
      { id: 'yt-ai1', title: 'Eternal', artist: 'Holly Herndon', genre: 'AI / Experimental', desc: 'Pioneer of AI-vocal music', youtubeId: 'k-ksN4sy3qM' },
      { id: 'yt-ai2', title: 'Break Free', artist: 'Taryn Southern', genre: 'AI-Produced Pop', desc: 'First AI-produced mainstream album', youtubeId: 'LejnTJg173E' },
      { id: 'yt-ai3', title: "Daddy's Car", artist: 'Flow Machines', genre: 'AI Composition', desc: 'Sony CSL AI music project', youtubeId: 'LSHZ_b05W7o' },
      { id: 'yt-ai4', title: 'Odyssey', artist: 'AIVA', genre: 'AI Classical', desc: 'AI composer for film & games', youtubeId: 'cU_gpf1Bxwk' },
    ] as CT[],
  },
  {
    id: 'indie', label: 'Indie Discoveries', emoji: '🌿', color: '#f59e0b',
    tracks: [
      { id: 'yt-i1', title: 'Birthplace', artist: 'Novo Amor', genre: 'Folk / Indie', desc: 'Atmospheric Welsh folk', youtubeId: '7Yp0zL2Y22w' },
      { id: 'yt-i2', title: 'Pretty Girl', artist: 'Clairo', genre: 'Bedroom Pop', desc: 'Viral bedroom pop artist', youtubeId: 'pBkHEXkG2MQ' },
      { id: 'yt-i3', title: 'Show Me How', artist: 'Men I Trust', genre: 'Dream Pop', desc: 'Quebec dream-pop trio', youtubeId: 'K0yDMUKCAkA' },
      { id: 'yt-i4', title: 'I Want You Around', artist: 'Snoh Aalegra', genre: 'Neo Soul', desc: 'Swedish neo-soul artist', youtubeId: 'g4bSMKRVbBg' },
      { id: 'yt-i5', title: 'Get It Together', artist: 'Emotional Oranges', genre: 'R&B', desc: 'Mysterious LA duo', youtubeId: 'uXJV5o49y-g' },
    ] as CT[],
  },
  {
    id: 'rising', label: 'Rising Artists', emoji: '📈', color: '#60a5fa',
    tracks: [
      { id: 'yt-r1', title: 'Funeral', artist: 'Phoebe Bridgers', genre: 'Folk / Indie', desc: 'LA-based indie folk artist', youtubeId: 'J7k3d1LbJqE' },
      { id: 'yt-r2', title: 'Pristine', artist: 'Snail Mail', genre: 'Indie Rock', desc: 'Baltimore indie rock', youtubeId: 'bGOWgfnVhAU' },
      { id: 'yt-r3', title: 'Your Dog', artist: 'Soccer Mommy', genre: 'Indie Pop', desc: 'Nashville indie-pop', youtubeId: 'zPOYz77SHFY' },
      { id: 'yt-r4', title: 'Human (After All)', artist: 'Samsa', genre: 'Electronic', desc: 'AI-influenced electronic', youtubeId: 'N_BixqQr-6U' },
      { id: 'yt-r5', title: 'Prom Dress', artist: 'mxmtoon', genre: 'Indie Pop', desc: 'YouTube-born indie star', youtubeId: 'yQoMCHlSHHc' },
    ] as CT[],
  },
  {
    id: 'live', label: 'Live Sessions', emoji: '🎙️', color: '#f97316',
    tracks: [
      { id: 'yt-l1', title: 'Tiny Desk Concert', artist: 'Jacob Collier', genre: 'Jazz / Pop', desc: 'Multi-Grammy jazz prodigy', youtubeId: 'n7Ci4sJgn_Q' },
      { id: 'yt-l2', title: 'Tiny Desk Concert', artist: 'Daniel Caesar', genre: 'R&B', desc: 'Intimate live performance', youtubeId: 'FhUn2NLKJJo' },
      { id: 'yt-l3', title: 'Tiny Desk Concert', artist: 'Lianne La Havas', genre: 'Soul', desc: 'British soul in full bloom', youtubeId: 'm_DTnAIHCQA' },
      { id: 'yt-l4', title: 'Live Loop Session', artist: 'Tash Sultana', genre: 'Alternative', desc: 'One-person band magic', youtubeId: 'hPOGO0j4CdA' },
    ] as CT[],
  },
  {
    id: 'new', label: 'New This Week', emoji: '✨', color: '#22c55e',
    tracks: [
      { id: 'yt-n1', title: 'Care', artist: 'beabadoobee', genre: 'Indie', desc: 'Filipino-British bedroom pop', youtubeId: 'bvDRUzT5_NU' },
      { id: 'yt-n2', title: 'Everybody Wants to Love You', artist: 'Japanese Breakfast', genre: 'Indie', desc: 'Experimental indie-pop', youtubeId: 'Mte6JDFnFYc' },
      { id: 'yt-n3', title: 'Bobby', artist: 'Alex G', genre: 'Indie Rock', desc: 'Philly indie visionary', youtubeId: 'TT07KoW1XPY' },
      { id: 'yt-n4', title: 'Pristine', artist: 'Snail Mail', genre: 'Indie Rock', desc: 'Deeply personal indie rock', youtubeId: 'bGOWgfnVhAU' },
    ] as CT[],
  },
]

const GENRES = ['All', 'Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

/* ─── Discovery card ────────────────────────────────────────── */
function toPlayerTrack(t: CT): PlayerTrack {
  return {
    id: t.id,
    title: t.title,
    artistName: t.artist,
    artistSlug: t.artist.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    coverUrl: yt(t.youtubeId),
    fileUrl: '',
    priceCents: 0,
    youtubeId: t.youtubeId,
  }
}

function DiscoveryCard({ track, color }: { track: CT; color: string }) {
  const { toggle, currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const playing = isActive && isPlaying
  const pt = toPlayerTrack(track)

  return (
    <div
      style={{ width: 190, flexShrink: 0, cursor: 'pointer', userSelect: 'none' }}
      onClick={() => toggle(pt)}
      role="button"
      aria-label={`Play ${track.title} by ${track.artist}`}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', width: 190, height: 190, borderRadius: 14, overflow: 'hidden', background: '#1a1f3a' }}>
        <img
          src={yt(track.youtubeId)}
          alt={track.title}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s ease' }}
        />
        {/* Hover/active overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: playing ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.2s',
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: playing ? color : 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: playing ? `0 0 28px ${color}90` : '0 2px 12px rgba(0,0,0,0.4)',
            transition: 'all 0.2s',
            border: playing ? 'none' : '2px solid rgba(255,255,255,0.35)',
          }}>
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}>
                <path d="M5 3l14 9-14 9V3z" />
              </svg>
            )}
          </div>
        </div>
        {/* Active glow border */}
        {isActive && (
          <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `2px solid ${color}`, pointerEvents: 'none', boxShadow: `inset 0 0 12px ${color}30` }} />
        )}
        {/* Waveform indicator when playing */}
        {playing && (
          <div style={{ position: 'absolute', bottom: 10, left: 10, display: 'flex', alignItems: 'flex-end', gap: 2.5 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} style={{
                width: 3, borderRadius: 1.5, background: color,
                animation: `browseWave ${0.4 + i * 0.08}s ease-in-out infinite alternate`,
              }} />
            ))}
          </div>
        )}
      </div>
      {/* Meta */}
      <div style={{ paddingTop: 10 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.52)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</p>
        <span style={{
          display: 'inline-block', marginTop: 6, fontSize: 11, fontWeight: 600,
          color: color, background: `${color}18`,
          padding: '2px 8px', borderRadius: 100,
        }}>
          {track.genre}
        </span>
      </div>
    </div>
  )
}

function DiscoverySection({ section }: { section: typeof SECTIONS[0] }) {
  return (
    <section style={{ marginBottom: 56 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>{section.emoji}</span>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.015em' }}>{section.label}</h2>
        </div>
        <Link href="/discover" style={{ fontSize: 13, color: section.color, textDecoration: 'none', fontWeight: 600, opacity: 0.85 }}>
          See all →
        </Link>
      </div>
      {/* Horizontal scroll row */}
      <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {section.tracks.map(track => (
          <DiscoveryCard key={track.id} track={track} color={section.color} />
        ))}
      </div>
    </section>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function BrowsePage() {
  const [tab, setTab] = useState<'discover' | 'browse'>('discover')
  const [tracks, setTracks] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('All')

  useEffect(() => {
    if (tab !== 'browse') return
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (genre !== 'All') params.set('genre', genre)
    fetch(`/api/tracks?${params}`)
      .then(r => r.json())
      .then(data => { setTracks(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [q, genre, tab])

  const uniqueArtists = Array.from(
    new Map(tracks.map(t => [t.artist.id, t.artist])).values()
  ).slice(0, 6)

  return (
    <div className="min-h-screen" style={{ background: '#07091a' }}>
      <style>{`
        @keyframes browseWave {
          from { height: 6px; }
          to { height: 20px; }
        }
        .discover-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      {/* ── Cinematic header ── */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '64px 24px 48px' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <img src="/cinematic/soundwave.jpg" alt="" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 40%', opacity: 0.09 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(7,9,26,0.65) 0%, rgba(7,9,26,0.35) 40%, rgba(7,9,26,0.92) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 60%, rgba(124,58,237,0.06) 0%, transparent 70%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto' }}>
          <h1 style={{ fontSize: 'clamp(32px, 4.5vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 8 }}>
            {tab === 'discover' ? 'Discover Music' : 'Browse Music'}
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)', marginBottom: 28, marginTop: 0 }}>
            {tab === 'discover'
              ? 'Curated selections from across the independent music world.'
              : 'Search and filter tracks from our growing community of artists.'}
          </p>

          {/* Tab bar */}
          <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
            {([['discover', '🔥 Discover'], ['browse', '🔍 Browse All']] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                style={{
                  height: 36, padding: '0 18px', borderRadius: 9, fontSize: 14, fontWeight: 600,
                  border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                  background: tab === key ? 'linear-gradient(135deg, #1a2a6c, #7c3aed)' : 'transparent',
                  color: tab === key ? '#fff' : 'rgba(255,255,255,0.5)',
                  boxShadow: tab === key ? '0 2px 12px rgba(124,58,237,0.35)' : 'none',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>

        {/* ── DISCOVER TAB ── */}
        {tab === 'discover' && (
          <div style={{ paddingTop: 48 }}>
            {SECTIONS.map(s => <DiscoverySection key={s.id} section={s} />)}

            {/* Apply CTA */}
            <div style={{
              marginTop: 24, padding: '40px 36px', borderRadius: 20,
              background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(233,30,140,0.10) 100%)',
              border: '1px solid rgba(124,58,237,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20,
            }}>
              <div>
                <p style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 6 }}>Are you an independent artist?</p>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', margin: 0 }}>Apply now to have your music featured on Musica Republica.</p>
              </div>
              <Link href="/artist-apply" style={{
                display: 'inline-flex', alignItems: 'center', height: 46, padding: '0 28px', borderRadius: 12,
                background: '#e91e8c', color: '#fff', fontSize: 15, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(233,30,140,0.45)', flexShrink: 0,
              }}>
                Apply as Artist →
              </Link>
            </div>

            <p style={{ marginTop: 28, fontSize: 12, color: 'rgba(255,255,255,0.25)', textAlign: 'center' }}>
              Curated placeholder content — click any card to play via mini-player. Artists will replace this with their own uploads.
            </p>
          </div>
        )}

        {/* ── BROWSE ALL TAB ── */}
        {tab === 'browse' && (
          <div style={{ paddingTop: 32 }}>
            {/* Search */}
            <div style={{ position: 'relative', maxWidth: 520, marginBottom: 16 }}>
              <svg style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

            {/* Genre filter */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 36 }}>
              {GENRES.map(g => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    genre === g ? 'text-white' : 'bg-mr-surface border border-mr-border text-mr-muted hover:border-mr-purple/40 hover:text-white'
                  }`}
                  style={genre === g ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 2px 10px rgba(124,58,237,0.3)' } : undefined}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Artists */}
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

            {/* Tracks */}
            <section>
              <h2 className="font-display font-bold text-lg mb-4">
                {loading ? 'Loading…' : q || genre !== 'All' ? `${tracks.length} result${tracks.length !== 1 ? 's' : ''}` : 'Latest Tracks'}
              </h2>
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="card overflow-hidden animate-pulse">
                      <div className="aspect-square bg-mr-surface" />
                      <div className="p-4 space-y-2">
                        <div className="h-3 bg-mr-border rounded" />
                        <div className="h-2 bg-mr-border rounded w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : tracks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>🎵</div>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15, marginBottom: 24 }}>
                    {q ? 'No tracks found. Try a different search.' : 'No tracks yet. Be the first artist to upload!'}
                  </p>
                  {!q && (
                    <Link href="/artist-apply" style={{
                      display: 'inline-flex', alignItems: 'center', height: 44, padding: '0 24px', borderRadius: 10,
                      background: 'linear-gradient(135deg, #1a2a6c, #7c3aed)', color: '#fff', fontSize: 14, fontWeight: 600, textDecoration: 'none',
                    }}>
                      Apply as Artist
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {tracks.map((track: any) => <TrackCard key={track.id} track={track} />)}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
