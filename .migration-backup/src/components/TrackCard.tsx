'use client'

import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import PlayButton from '@/components/PlayButton'
import { CoverImageWithHover } from '@/components/CoverImage'
import { usePlayer, PlayerTrack } from '@/context/PlayerContext'

interface TrackCardProps {
  track: {
    id: string
    title: string
    genre: string
    priceCents: number
    currency?: string
    coverUrl: string
    fileUrl: string
    playCount: number
    salesCount: number
    isDemo?: boolean
    artist: {
      artistName: string
      slug: string
    }
  }
  isPurchased?: boolean
}

export default function TrackCard({ track, isPurchased }: TrackCardProps) {
  const { toggle } = usePlayer()
  const isDemo = !!track.isDemo

  const playerTrack: PlayerTrack = {
    id: track.id,
    title: track.title,
    artistName: track.artist.artistName,
    artistSlug: track.artist.slug,
    coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl,
    priceCents: isDemo ? 0 : track.priceCents,
    currency: track.currency,
    isDemo,
    isPurchased: isPurchased ?? false,
    previewCapSeconds: isDemo ? undefined : 30,
  }

  const cardInner = (
    <>
      {/* Cover */}
      <div className="relative aspect-square bg-mr-bg overflow-hidden">
        <CoverImageWithHover src={track.coverUrl} alt={track.title} />

        {/* Demo badge overlay */}
        {isDemo && (
          <div style={{
            position: 'absolute', top: 8, left: 8, zIndex: 10,
            background: 'rgba(245,158,11,0.92)', backdropFilter: 'blur(4px)',
            padding: '2px 8px', borderRadius: 100,
            fontSize: 10, fontWeight: 800, color: '#000', letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            Demo
          </div>
        )}

        {/* Overlay with play button */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center">
          <div className="relative z-20 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 scale-75 group-hover:scale-100">
            <PlayButton track={playerTrack} size="lg" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-[0.9375rem] leading-snug truncate mb-1 text-mr-white">
          {isDemo ? track.title : (
            <Link href={`/track/${track.id}`} className="after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-mr-purple">
              {track.title}
            </Link>
          )}
        </h3>
        <Link
          href={`/artist/${track.artist.slug}`}
          onClick={e => e.stopPropagation()}
          className="relative z-20 block text-sm text-mr-muted hover:text-mr-white truncate leading-snug"
        >
          {track.artist.artistName}
        </Link>
        <div className="flex items-center justify-between mt-3">
          {isDemo ? (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
              Free · Demo
            </span>
          ) : (
            <span className="text-[0.9375rem] font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents, track.currency)}</span>
          )}
          {track.genre && <span className="text-sm text-mr-muted">{track.genre}</span>}
        </div>
      </div>
    </>
  )

  if (isDemo) {
    return (
      <div
        className="relative group block card hover:border-yellow-500/30 transition-all duration-200 overflow-hidden hover:-translate-y-0.5 cursor-pointer"
        onClick={() => toggle(playerTrack)}
        style={{ borderColor: 'rgba(245,158,11,0.15)' }}
      >
        {cardInner}
      </div>
    )
  }

  return (
    <div className="relative group block card hover:border-mr-purple/30 transition-all duration-200 overflow-hidden hover:-translate-y-0.5">
      {cardInner}
    </div>
  )
}
