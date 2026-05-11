'use client'

import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import PlayButton from '@/components/PlayButton'
import { CoverImageWithHover } from '@/components/CoverImage'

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
        <CoverImageWithHover src={track.coverUrl} alt={track.title} />

        {/* Overlay with play button */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 scale-75 group-hover:scale-100">
            <PlayButton track={playerTrack} size="lg" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-[0.9375rem] leading-snug truncate mb-1 text-mr-white">{track.title}</h3>
        <p
          className="text-sm text-mr-muted hover:text-mr-purple-lt truncate transition-colors leading-snug"
          onClick={e => { e.preventDefault(); window.location.href = `/artist/${track.artist.slug}` }}
        >
          {track.artist.artistName}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-[0.9375rem] font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents)}</span>
          {track.genre && <span className="text-sm text-mr-muted">{track.genre}</span>}
        </div>
      </div>
    </Link>
  )
}
