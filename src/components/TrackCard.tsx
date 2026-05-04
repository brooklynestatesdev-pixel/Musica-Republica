import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

interface TrackCardProps {
  track: {
    id: string
    title: string
    genre: string
    priceCents: number
    coverUrl: string
    playCount: number
    salesCount: number
    artist: {
      artistName: string
      slug: string
    }
  }
}

export default function TrackCard({ track }: TrackCardProps) {
  return (
    <Link href={`/track/${track.id}`} className="group block card hover:border-pm-gold/30 transition-colors overflow-hidden">
      <div className="relative aspect-square bg-pm-dark overflow-hidden">
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pm-gold/10 to-pm-gold/5">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-pm-gold/40">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-pm-gold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-black ml-0.5">
              <path d="M5 3l14 9-14 9V3z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm truncate mb-0.5">{track.title}</h3>
        <Link href={`/artist/${track.artist.slug}`} className="text-xs text-pm-muted hover:text-pm-gold transition-colors" onClick={e => e.stopPropagation()}>
          {track.artist.artistName}
        </Link>
        <div className="flex items-center justify-between mt-3">
          <span className="text-pm-gold font-semibold text-sm">{formatCurrency(track.priceCents)}</span>
          {track.genre && <span className="text-xs text-pm-muted">{track.genre}</span>}
        </div>
      </div>
    </Link>
  )
}
