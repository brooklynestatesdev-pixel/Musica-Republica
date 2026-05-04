'use client'

import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import PlayButton from '@/components/PlayButton'

interface TrackCardProps {
  track: {
    id: string
    title: string
    genre: string
    priceCents: number
    coverUrl: string
    fileUrl: string
    playCount: number
    salesCount: number
    artist: {
      artistName: string
      slug: string
    }
  }
}

export default function TrackCard({ track }: TrackCardProps) {
  const playerTrack = {
    id: track.id,
    title: track.title,
    artistName: track.artist.artistName,
    artistSlug: track.artist.slug,
    coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl,
    priceCents: track.priceCents,
  }

  return (
    <Link href={`/track/${track.id}`} className="group block card hover:border-mr-purple/30 transition-all duration-200 overflow-hidden hover:-translate-y-0.5">
      {/* Cover */}
      <div className="relative aspect-square bg-mr-bg overflow-hidden">
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.4),rgba(124,58,237,0.2))' }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mr-purple/40">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}

        {/* Overlay with play button */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 scale-75 group-hover:scale-100">
            <PlayButton track={playerTrack} size="lg" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-3.5">
        <h3 className="font-semibold text-sm truncate mb-0.5 text-mr-white">{track.title}</h3>
        <p
          className="text-xs text-mr-muted hover:text-mr-purple-lt truncate transition-colors"
          onClick={e => { e.preventDefault(); window.location.href = `/artist/${track.artist.slug}` }}
        >
          {track.artist.artistName}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-sm font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents)}</span>
          {track.genre && <span className="text-xs text-mr-muted">{track.genre}</span>}
        </div>
      </div>
    </Link>
  )
}
