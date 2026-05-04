'use client'

export const dynamic = 'force-dynamic'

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
    <div className="min-h-screen bg-mr-bg">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-32 bg-mr-surface rounded-2xl border border-mr-border" />
        <div className="h-64 bg-mr-surface rounded-2xl border border-mr-border" />
      </div>
    </div>
  )

  if (notFound || !data) return (
    <div className="min-h-screen bg-mr-bg">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <p className="text-mr-muted text-lg">Artist not found.</p>
        <Link href="/browse" className="text-mr-purple-lt hover:underline text-sm mt-2 inline-block">Browse artists</Link>
      </div>
    </div>
  )

  const { artist, tracks } = data

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Artist header */}
        <div className="flex items-start gap-6 mb-10">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-mr-surface border border-mr-border overflow-hidden flex-shrink-0">
            {artist.avatarUrl ? (
              <img src={artist.avatarUrl} alt={artist.artistName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white font-bold text-4xl"
                style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.6),rgba(124,58,237,0.5))' }}>
                {artist.artistName[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="font-display font-bold text-3xl md:text-4xl mb-1 text-mr-white">{artist.artistName}</h1>
            <div className="flex flex-wrap gap-2 items-center mb-3">
              {artist.genre && (
                <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(124,58,237,0.15)', color: '#9d5cf7', border: '1px solid rgba(124,58,237,0.2)' }}>
                  {artist.genre}
                </span>
              )}
              <span className="text-xs text-mr-muted">Joined {formatDate(artist.createdAt)}</span>
              <span className="text-xs text-mr-muted">·</span>
              <span className="text-xs text-mr-muted">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</span>
            </div>
            {artist.bio && <p className="text-sm text-mr-muted leading-relaxed max-w-xl">{artist.bio}</p>}
          </div>
        </div>

        {/* Tracks */}
        <div>
          <h2 className="font-display font-bold text-xl mb-6 text-mr-white">Music</h2>
          {tracks.length === 0 ? (
            <div className="text-center py-16 text-mr-muted">No tracks published yet.</div>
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
