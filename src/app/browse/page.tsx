'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Footer from '@/components/Footer'
import TrackCard from '@/components/TrackCard'
import ArtistCard from '@/components/ArtistCard'

const GENRES = ['All', 'Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

export default function BrowsePage() {
  const [tracks, setTracks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('All')

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (genre !== 'All') params.set('genre', genre)
    fetch(`/api/tracks?${params}`)
      .then(r => r.json())
      .then(data => { setTracks(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [q, genre])

  const uniqueArtists = Array.from(
    new Map(tracks.map(t => [t.artist.id, t.artist])).values()
  ).slice(0, 6)

  return (
    <div className="min-h-screen bg-mr-bg">

      {/* ── Cinematic page banner ── */}
      <section className="relative overflow-hidden pt-16 pb-12 px-4">
        {/* Soundwave image: sonic discovery atmosphere */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img
            src="/cinematic/soundwave.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.10, objectPosition: 'center 40%' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.70) 0%, rgba(7,9,26,0.35) 40%, rgba(7,9,26,0.90) 100%)' }} />
          {/* Extra purple haze */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 60%, rgba(124,58,237,0.06) 0%, transparent 70%)' }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-2" style={{ letterSpacing: '-0.02em' }}>Browse Music</h1>
          <p className="text-mr-muted text-sm mb-7">Discover and support independent artists directly.</p>

          {/* Search */}
          <div className="relative max-w-lg mb-5">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-mr-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className="pm-input pl-10"
              type="text"
              placeholder="Search tracks or artists…"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>

          {/* Genre filter */}
          <div className="flex gap-2 flex-wrap">
            {GENRES.map(g => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  genre === g
                    ? 'text-white'
                    : 'bg-mr-surface border border-mr-border text-mr-muted hover:border-mr-purple/40 hover:text-white'
                }`}
                style={genre === g ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 2px 10px rgba(124,58,237,0.3)' } : undefined}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">

        {/* Featured artists */}
        {uniqueArtists.length > 0 && !q && genre === 'All' && (
          <section className="mb-12">
            <h2 className="font-display font-bold text-lg mb-4">Artists</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {uniqueArtists.map(artist => (
                <ArtistCard key={artist.id} artist={{ ...artist, trackCount: tracks.filter(t => t.artist.id === artist.id).length }} />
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
            <div className="text-center py-24">
              <div className="text-mr-muted text-5xl mb-4">🎵</div>
              <p className="text-mr-muted">No tracks found. {q ? 'Try a different search.' : ''}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {tracks.map(track => <TrackCard key={track.id} track={track} />)}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
