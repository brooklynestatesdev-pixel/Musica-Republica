'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import TrackCard from '@/components/TrackCard'
import AvatarImage from '@/components/AvatarImage'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export default function ArtistProfilePage() {
  const { slug } = useParams() as { slug: string }
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/artist/${slug}`)
      .then(r => {
        if (!r.ok) { setNotFound(true); setLoading(false); return null }
        return r.json()
      })
      .then(d => { if (d) { setData(d); setLoading(false) } })
      .catch(() => setLoading(false))
  }, [slug])

  if (loading) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-32 bg-mr-surface rounded-2xl border border-mr-border" />
        <div className="h-64 bg-mr-surface rounded-2xl border border-mr-border" />
      </div>
    </div>
  )

  if (notFound || !data) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <p className="text-mr-muted text-lg">Artist not found.</p>
        <Link href="/browse" className="text-mr-purple-lt hover:underline text-sm mt-2 inline-block">Browse artists</Link>
      </div>
    </div>
  )

  const { artist, tracks } = data

  return (
    <div className="min-h-screen bg-mr-bg pb-24">

      {/* ── Cinematic artist header ── */}
      <section className="relative overflow-hidden pt-14 pb-12 px-4">
        {/* Guitarist at mic: the performer, stage presence */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img
            src="/cinematic/guitarist-mic.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.10, objectPosition: 'center 20%' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.65) 0%, rgba(7,9,26,0.28) 40%, rgba(7,9,26,0.92) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 70% at 20% 50%, rgba(234,88,12,0.04) 0%, transparent 60%)' }} />
        </div>

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex items-start gap-6">
            <div
              className="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.6),rgba(124,58,237,0.5))', border: '2px solid rgba(124,58,237,0.25)' }}
            >
              <AvatarImage
                src={artist.avatarUrl}
                alt={artist.artistName}
                initials={artist.artistName}
                className="text-4xl font-bold"
              />
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <h1 className="font-display font-bold text-3xl md:text-4xl mb-1 text-mr-white">{artist.artistName}</h1>
              <div className="flex flex-wrap gap-2 items-center mb-3">
                {artist.genre && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ background: 'rgba(124,58,237,0.15)', color: '#9d5cf7', border: '1px solid rgba(124,58,237,0.2)' }}>
                    {artist.genre}
                  </span>
                )}
                <span className="text-sm text-mr-muted">Joined {formatDate(artist.createdAt)}</span>
                <span className="text-sm text-mr-muted">·</span>
                <span className="text-sm text-mr-muted">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</span>
              </div>
              {artist.bio && <p className="text-[0.9375rem] text-mr-muted leading-relaxed max-w-xl">{artist.bio}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Tracks */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6">
        {tracks.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-mr-muted">No tracks published yet.</p>
          </div>
        ) : (
          <>
            <h2 className="font-display font-semibold text-lg mb-5 text-mr-white">
              Tracks <span className="text-mr-muted font-normal text-sm ml-1">({tracks.length})</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {tracks.map((track: any) => (
                <TrackCard key={track.id} track={{ ...track, artist }} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
