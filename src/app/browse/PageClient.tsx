'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { usePlayer, PlayerTrack } from '@/context/PlayerContext'
import Footer from '@/components/Footer'
import TrackCard from '@/components/TrackCard'
import ArtistCard from '@/components/ArtistCard'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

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

/* ─── Audius curated section defs ───────────────────────────── */
const AUDIUS_SECTIONS = [
  { key: 'trending',     label: 'Trending',          emoji: '🔥', color: '#e91e8c',  desc: 'Most-played right now on Audius' },
  { key: 'electronic',   label: 'Electronic & Dance', emoji: '🎹', color: '#7c3aed',  desc: 'Beats, synths, and dance music' },
  { key: 'hiphop',       label: 'Hip-Hop & Rap',      emoji: '🎤', color: '#f59e0b',  desc: 'Bars, flows, and street poetry' },
  { key: 'rb',           label: 'R&B & Soul',          emoji: '🌹', color: '#ec4899',  desc: 'Smooth grooves and soulful voices' },
  { key: 'experimental', label: 'Experimental & AI',  emoji: '🧪', color: '#06b6d4',  desc: 'Boundary-pushing sounds' },
  { key: 'indie',        label: 'Indie Pop',           emoji: '🌿', color: '#22c55e',  desc: 'Independent artists, raw talent' },
] as const

/* ─── Audius discovery card ──────────────────────────────────── */
function toPT(t: CuratedTrack): PlayerTrack {
  return {
    id: t.id, title: t.title, artistName: t.artist, artistSlug: t.artistSlug,
    coverUrl: t.coverUrl, fileUrl: t.fileUrl, priceCents: 0,
  }
}

function AudiusCard({ track, color }: { track: CuratedTrack; color: string }) {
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
      <div style={{ position: 'relative', width: 188, height: 188, borderRadius: 14, overflow: 'hidden', background: '#1a1f3a' }}>
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} loading="lazy"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: playing ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}>
          <div style={{ width: 50, height: 50, borderRadius: '50%', background: playing ? color : 'rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: playing ? `0 0 32px ${color}80` : '0 2px 12px rgba(0,0,0,0.5)', border: playing ? 'none' : '2px solid rgba(255,255,255,0.3)', transition: 'all 0.2s' }}>
            {playing ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}><path d="M5 3l14 9-14 9V3z" /></svg>
            )}
          </div>
        </div>
        {isActive && <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: `2px solid ${color}`, pointerEvents: 'none' }} />}
        {playing && (
          <div style={{ position: 'absolute', bottom: 10, left: 10, display: 'flex', alignItems: 'flex-end', gap: 3 }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{ width: 3, borderRadius: 1.5, background: color, animation: `bWave ${0.38 + i * 0.07}s ease-in-out infinite alternate` }} />
            ))}
          </div>
        )}
        {track.plays && track.plays !== '—' && (
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '2px 7px', borderRadius: 100, fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>
            {track.plays}
          </div>
        )}
      </div>
      <div style={{ paddingTop: 10 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</p>
        <span style={{ display: 'inline-block', marginTop: 6, fontSize: 11, fontWeight: 600, color, background: `${color}18`, padding: '2px 8px', borderRadius: 100 }}>{track.genre}</span>
      </div>
    </div>
  )
}

function AudiusSkeleton() {
  return (
    <div style={{ width: 188, flexShrink: 0 }}>
      <div style={{ width: 188, height: 188, borderRadius: 14, background: '#1a1f3a', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ marginTop: 10, height: 14, borderRadius: 6, background: '#1a1f3a', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ marginTop: 6, height: 12, borderRadius: 6, background: '#1a1f3a', width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
  )
}

function AudiusSection({ sectionKey, label, emoji, color, desc, tracks, loading }: {
  sectionKey: string; label: string; emoji: string; color: string; desc: string
  tracks: CuratedTrack[]; loading: boolean
}) {
  if (!loading && tracks.length === 0) return null
  return (
    <section style={{ marginBottom: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <span style={{ fontSize: 18 }}>{emoji}</span>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: 0 }}>{label}</h3>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>{desc}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 6, scrollbarWidth: 'none' }}>
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <AudiusSkeleton key={i} />)
          : tracks.map(t => <AudiusCard key={t.id} track={t} color={color} />)
        }
      </div>
    </section>
  )
}

/* ─── Real-artist horizontal scroll card ────────────────────── */
function ArtistTrackCard({ track }: { track: any }) {
  const { toggle, currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const playing = isActive && isPlaying
  const pt: PlayerTrack = {
    id: track.id, title: track.title, artistName: track.artist.artistName,
    artistSlug: track.artist.slug, coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl, priceCents: track.priceCents, currency: track.currency,
    isDemo: false, isPurchased: false, previewCapSeconds: 30,
  }

  return (
    <div style={{ width: 188, flexShrink: 0, userSelect: 'none' }}>
      <div style={{ position: 'relative', width: 188, height: 188, borderRadius: 14, overflow: 'hidden', background: '#1a1f3a' }}>
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}

        {/* Overlay with play + view */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <button
            onClick={() => toggle(pt)}
            style={{ width: 46, height: 46, borderRadius: '50%', background: playing ? '#7c3aed' : 'rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)', border: playing ? 'none' : '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: playing ? '0 0 28px rgba(124,58,237,0.6)' : '0 2px 12px rgba(0,0,0,0.5)', transition: 'all 0.2s', flexShrink: 0 }}
            aria-label={playing ? 'Pause' : 'Play preview'}
          >
            {playing
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}><path d="M5 3l14 9-14 9V3z" /></svg>
            }
          </button>
          <Link href={`/track/${track.id}`}
            style={{ fontSize: 11, fontWeight: 700, color: '#fff', background: 'rgba(124,58,237,0.7)', padding: '4px 12px', borderRadius: 100, textDecoration: 'none', backdropFilter: 'blur(4px)' }}
            onClick={e => e.stopPropagation()}
          >
            View Track →
          </Link>
        </div>

        {isActive && <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: '2px solid #7c3aed', pointerEvents: 'none' }} />}

        {/* Live badge */}
        <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(34,197,94,0.85)', backdropFilter: 'blur(4px)', padding: '2px 7px', borderRadius: 100, fontSize: 10, fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>
          LIVE
        </div>

        {track.priceCents > 0 && (
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', padding: '2px 7px', borderRadius: 100, fontSize: 11, fontWeight: 700, color: '#ea580c' }}>
            {formatCurrency(track.priceCents, track.currency)}
          </div>
        )}
      </div>
      <div style={{ paddingTop: 10 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist.artistName}</p>
        {track.genre && (
          <span style={{ display: 'inline-block', marginTop: 6, fontSize: 11, fontWeight: 600, color: '#7c3aed', background: 'rgba(124,58,237,0.15)', padding: '2px 8px', borderRadius: 100 }}>{track.genre}</span>
        )}
      </div>
    </div>
  )
}

/* ─── Demo track card (free play, amber label) ───────────────── */
function DemoTrackCard({ track }: { track: any }) {
  const { toggle, currentTrack, isPlaying } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const playing = isActive && isPlaying
  const pt: PlayerTrack = {
    id: track.id, title: track.title, artistName: track.artist.artistName,
    artistSlug: track.artist.slug, coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl, priceCents: 0,
    isDemo: true, isPurchased: false, previewCapSeconds: undefined,
  }

  return (
    <div style={{ width: 188, flexShrink: 0, userSelect: 'none', cursor: 'pointer' }} onClick={() => toggle(pt)}>
      <div style={{ position: 'relative', width: 188, height: 188, borderRadius: 14, overflow: 'hidden', background: '#1a1f3a' }}>
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 46, height: 46, borderRadius: '50%', background: playing ? 'rgba(245,158,11,0.9)' : 'rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)', border: playing ? 'none' : '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: playing ? '0 0 28px rgba(245,158,11,0.5)' : 'none', transition: 'all 0.2s' }}>
            {playing
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}><path d="M5 3l14 9-14 9V3z" /></svg>
            }
          </div>
        </div>
        {isActive && <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: '2px solid #f59e0b', pointerEvents: 'none' }} />}
        <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(245,158,11,0.85)', backdropFilter: 'blur(4px)', padding: '2px 7px', borderRadius: 100, fontSize: 10, fontWeight: 700, color: '#000', letterSpacing: '0.05em' }}>
          DEMO
        </div>
        <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '2px 7px', borderRadius: 100, fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
          FREE
        </div>
      </div>
      <div style={{ paddingTop: 10 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>Sample track</p>
      </div>
    </div>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function BrowsePage() {
  const [tab, setTab] = useState<'discover' | 'browse'>('discover')

  /* Platform tracks (used by both tabs) */
  const [platformTracks, setPlatformTracks] = useState<any[]>([])
  const [platformLoading, setPlatformLoading] = useState(true)

  /* Audius curated (used on discover tab) */
  const [curated, setCurated] = useState<CuratedData | null>(null)
  const [curatedLoading, setCuratedLoading] = useState(true)
  const [curatedError, setCuratedError] = useState(false)
  const [showAudius, setShowAudius] = useState(false)

  /* Browse All filters */
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('All')
  const [country, setCountry] = useState('')
  const [location, setLocation] = useState('')
  const [artistType, setArtistType] = useState('')

  /* Load platform tracks immediately */
  useEffect(() => {
    fetch('/api/tracks')
      .then(r => r.json())
      .then(d => { setPlatformTracks(Array.isArray(d) ? d : []); setPlatformLoading(false) })
      .catch(() => setPlatformLoading(false))
  }, [])

  /* Load Audius lazily (only when discover tab is active) */
  useEffect(() => {
    if (tab !== 'discover') return
    fetch('/api/curated')
      .then(r => r.json())
      .then(d => { setCurated(d); setCuratedLoading(false) })
      .catch(() => { setCuratedLoading(false); setCuratedError(true) })
  }, [tab])

  /* Derive discover sections */
  const realTracks = platformTracks.filter(t => !t.isDemo)
  const demoTracks = platformTracks.filter(t => t.isDemo).slice(0, 5)
  const featuredTracks = realTracks.filter(t => t.featured).slice(0, 8)
  const newestTracks = [...realTracks].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10)
  const trendingTracks = [...realTracks].sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 10)

  /* Browse All filtered view */
  const browseFiltered = (() => {
    let rows = platformTracks
    if (q) rows = rows.filter(t => t.title.toLowerCase().includes(q.toLowerCase()) || t.artist.artistName.toLowerCase().includes(q.toLowerCase()))
    if (genre !== 'All') rows = rows.filter(t => t.genre?.toLowerCase() === genre.toLowerCase())
    if (country) rows = rows.filter(t => t.artist.country?.toLowerCase().includes(country.toLowerCase()))
    if (location) rows = rows.filter(t => t.artist.location?.toLowerCase().includes(location.toLowerCase()))
    if (artistType) rows = rows.filter(t => t.artist.artistType === artistType)
    return rows
  })()
  const browseReal = browseFiltered.filter(t => !t.isDemo)
  const browseDemo = browseFiltered.filter(t => t.isDemo)
  const uniqueArtists = Array.from(new Map(browseReal.map(t => [t.artist.id, t.artist])).values()).slice(0, 6)

  const HScrollRow = ({ children }: { children: React.ReactNode }) => (
    <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'none' }}>
      {children}
    </div>
  )

  const SectionHeader = ({ emoji, title, desc, badge, badgeColor }: { emoji: string; title: string; desc: string; badge?: string; badgeColor?: string }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>{emoji}</span>
          <h2 style={{ fontSize: 19, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.015em' }}>{title}</h2>
          {badge && (
            <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 100, background: `${badgeColor}18`, color: badgeColor, border: `1px solid ${badgeColor}30` }}>{badge}</span>
          )}
        </div>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 4, marginLeft: 30, marginBottom: 0 }}>{desc}</p>
      </div>
    </div>
  )

  const TrackSkeleton = () => (
    <div style={{ width: 188, flexShrink: 0 }}>
      <div style={{ width: 188, height: 188, borderRadius: 14, background: '#1a1f3a', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ marginTop: 10, height: 14, borderRadius: 6, background: '#1a1f3a', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ marginTop: 6, height: 12, borderRadius: 6, background: '#1a1f3a', width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
    </div>
  )

  return (
    <div className="min-h-screen" style={{ background: '#07091a' }}>
      <style>{`
        @keyframes bWave { from { height: 5px; } to { height: 22px; } }
        @keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 0.7; } }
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
              ? 'Browse, preview, and support artists directly. Musica Republica — One Platform. Every Opportunity.'
              : 'Search and filter tracks from our artist community. Musica Republica — One Platform. Every Opportunity.'}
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

        {/* ════════════════════════════════════════
            DISCOVER TAB
            ════════════════════════════════════════ */}
        {tab === 'discover' && (
          <div style={{ paddingTop: 40 }}>

            {/* ── SECTION 1: Featured Independent Artists ── */}
            {(platformLoading || featuredTracks.length > 0) && (
              <section style={{ marginBottom: 52 }}>
                <SectionHeader emoji="⭐" title="Featured Independent Artists" desc="Hand-picked tracks from artists on Musica Republica" badge="FEATURED" badgeColor="#f59e0b" />
                <HScrollRow>
                  {platformLoading
                    ? Array.from({ length: 5 }).map((_, i) => <TrackSkeleton key={i} />)
                    : featuredTracks.map(t => <ArtistTrackCard key={t.id} track={t} />)
                  }
                </HScrollRow>
              </section>
            )}

            {/* ── SECTION 2: Newest Artist Uploads ── */}
            {(platformLoading || newestTracks.length > 0) && (
              <section style={{ marginBottom: 52 }}>
                <SectionHeader emoji="🆕" title="Newest Artist Uploads" desc="The latest music from artists who just joined" badge="NEW" badgeColor="#22c55e" />
                <HScrollRow>
                  {platformLoading
                    ? Array.from({ length: 5 }).map((_, i) => <TrackSkeleton key={i} />)
                    : newestTracks.map(t => <ArtistTrackCard key={t.id} track={t} />)
                  }
                </HScrollRow>
              </section>
            )}

            {/* ── SECTION 3: Trending Artist Tracks ── */}
            {(platformLoading || trendingTracks.length > 0) && (
              <section style={{ marginBottom: 52 }}>
                <SectionHeader emoji="📈" title="Artist Catalogue Highlights" desc="Ordered by historical playback/page requests, not verified listener counts" badge="CATALOGUE" badgeColor="#e91e8c" />
                <HScrollRow>
                  {platformLoading
                    ? Array.from({ length: 5 }).map((_, i) => <TrackSkeleton key={i} />)
                    : trendingTracks.map(t => <ArtistTrackCard key={t.id} track={t} />)
                  }
                </HScrollRow>
              </section>
            )}

            {/* ── No real artist tracks yet ── */}
            {!platformLoading && realTracks.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 24px', borderRadius: 20, background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)', marginBottom: 52 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🎵</div>
                <p style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 8 }}>Artists are joining Musica Republica</p>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
                  Be one of the first artists to upload your music and reach fans on launch day.
                </p>
                <Link href="/artist-apply" style={{ display: 'inline-flex', alignItems: 'center', height: 44, padding: '0 24px', borderRadius: 12, background: '#e91e8c', color: '#fff', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                  Apply as Artist →
                </Link>
              </div>
            )}

            {/* ── SECTION 4: Demo Music Library (max 5) ── */}
            {!platformLoading && demoTracks.length > 0 && (
              <section style={{ marginBottom: 52 }}>
                <div style={{ padding: '16px 20px', borderRadius: 14, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.18)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', margin: 0 }}>
                    <strong style={{ color: '#f59e0b' }}>Demo Music Library</strong> — these are sample tracks for platform demonstration only. Not uploaded by platform artists. Free to play.
                  </p>
                </div>
                <SectionHeader emoji="🎧" title="Demo Music Library" desc="Sample tracks — free playback, for demonstration only" badge="DEMO · FREE" badgeColor="#f59e0b" />
                <HScrollRow>
                  {demoTracks.map(t => <DemoTrackCard key={t.id} track={t} />)}
                </HScrollRow>
              </section>
            )}

            {/* ── Divider before external ── */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', marginBottom: 40, paddingTop: 40 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showAudius ? 32 : 0 }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.5)', margin: 0 }}>External Music Showcase</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 3, marginBottom: 0 }}>
                    Independent music from <a href="https://audius.co" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(124,58,237,0.6)', textDecoration: 'none' }}>Audius</a> — not on Musica Republica. For discovery inspiration only.
                  </p>
                </div>
                <button
                  onClick={() => setShowAudius(v => !v)}
                  style={{ flexShrink: 0, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', borderRadius: 10, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  {showAudius ? 'Hide' : 'Show music from Audius'}
                </button>
              </div>

              {showAudius && (
                <>
                  {curatedError ? (
                    <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>Could not load Audius tracks.</p>
                  ) : (
                    AUDIUS_SECTIONS.map(s => (
                      <AudiusSection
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
                </>
              )}
            </div>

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

        {/* ════════════════════════════════════════
            BROWSE ALL TAB
            ════════════════════════════════════════ */}
        {tab === 'browse' && (
          <div style={{ paddingTop: 32 }}>
            {/* Search */}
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

            <div className="grid sm:grid-cols-3 gap-3 mb-5">
              <label className="text-sm text-mr-muted">Country<input className="mr-input mt-2" value={country} onChange={e => setCountry(e.target.value)} placeholder="Any country" /></label>
              <label className="text-sm text-mr-muted">Location<input className="mr-input mt-2" value={location} onChange={e => setLocation(e.target.value)} placeholder="Any city or region" /></label>
              <label className="text-sm text-mr-muted">Artist type<select className="mr-input mt-2" value={artistType} onChange={e => setArtistType(e.target.value)}><option value="">All artists</option><option value="independent">Independent</option><option value="ai-assisted">AI-assisted</option></select></label>
            </div>
            {/* Genre pills */}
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

            {/* Artists row */}
            {uniqueArtists.length > 0 && !q && genre === 'All' && (
              <section style={{ marginBottom: 40 }}>
                <h2 className="font-display font-bold text-lg mb-4">Artists</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {uniqueArtists.map((artist: any) => (
                    <ArtistCard key={artist.id} artist={{ ...artist, trackCount: browseReal.filter((t: any) => t.artist.id === artist.id).length }} />
                  ))}
                </div>
              </section>
            )}

            {/* Track results */}
            <section>
              {platformLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="card overflow-hidden animate-pulse">
                      <div className="aspect-square bg-mr-surface" />
                      <div className="p-4 space-y-2"><div className="h-3 bg-mr-border rounded" /><div className="h-2 bg-mr-border rounded w-2/3" /></div>
                    </div>
                  ))}
                </div>
              ) : browseFiltered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>🎵</div>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15, marginBottom: 24 }}>
                    {q ? 'No tracks found. Try a different search.' : 'No tracks yet — check back soon.'}
                  </p>
                  {!q && (
                    <button onClick={() => setTab('discover')} style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                      Go to Discover
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Real artist tracks — always first */}
                  {browseReal.length > 0 && (
                    <div style={{ marginBottom: 48 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
                        <h2 className="font-display font-bold text-lg" style={{ margin: 0 }}>
                          {q || genre !== 'All' ? `${browseReal.length} Artist Track${browseReal.length !== 1 ? 's' : ''}` : 'Artist Uploads'}
                        </h2>
                        <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.25)', padding: '2px 8px', borderRadius: 100 }}>Live</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {browseReal.map((track: any) => <TrackCard key={track.id} track={track} />)}
                      </div>
                    </div>
                  )}

                  {/* Demo tracks — clearly separated, capped at 5 */}
                  {browseDemo.slice(0, 5).length > 0 && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <h2 className="font-display font-bold text-lg" style={{ margin: 0, color: 'rgba(255,255,255,0.6)' }}>Demo Music Library</h2>
                        <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)', padding: '2px 8px', borderRadius: 100 }}>DEMO · FREE · SAMPLE TRACKS</span>
                      </div>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginBottom: 18 }}>
                        Demonstration tracks only — not uploaded by platform artists. Free to play.
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {browseDemo.slice(0, 5).map((track: any) => <TrackCard key={track.id} track={track} />)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
