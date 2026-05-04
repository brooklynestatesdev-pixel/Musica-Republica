'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import TrackCard from '@/components/TrackCard'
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
    <div className="min-h-screen bg-pm-black">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-32 bg-pm-card rounded-2xl border border-pm-border" />
        <div className="h-64 bg-pm-card rounded-2xl border border-pm-border" />
      </div>
    </div>
  )

  if (notFound || !data) return (
    <div className="min-h-screen bg-pm-black">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <p className="text-pm-muted text-lg">Artist not found.</p>
        <Link href="/browse" className="text-pm-gold hover:underline text-sm mt-2 inline-block">Browse artists</Link>
      </div>
    </div>
  )

  const { artist, tracks } = data

  return (
    <div className="min-h-screen bg-pm-black">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Artist header */}
        <div className="flex items-start gap-6 mb-10">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-pm-dark border border-pm-border overflow-hidden flex-shrink-0">
            {artist.avatarUrl ? (
              <img src={artist.avatarUrl} alt={artist.artistName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pm-gold/20 to-pm-gold/5 text-pm-gold font-bold text-4xl">
                {artist.artistName[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="font-display font-bold text-3xl md:text-4xl mb-1">{artist.artistName}</h1>
            <div className="flex flex-wrap gap-2 items-center mb-3">
              {artist.genre && <span className="badge-gold">{artist.genre}</span>}
              <span className="text-xs text-pm-muted">Joined {formatDate(artist.createdAt)}</span>
              <span className="text-xs text-pm-muted">·</span>
              <span className="text-xs text-pm-muted">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</span>
            </div>
            {artist.bio && <p className="text-sm text-pm-muted leading-relaxed max-w-xl">{artist.bio}</p>}
          </div>
        </div>

        {/* Tracks */}
        <div>
          <h2 className="font-display font-bold text-xl mb-6">Music</h2>
          {tracks.length === 0 ? (
            <div className="text-center py-16 text-pm-muted">No tracks published yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {tracks.map((track: any) => (
                <TrackCard key={track.id} track={{ ...track, artist: { artistName: artist.artistName, slug: artist.slug } }} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
