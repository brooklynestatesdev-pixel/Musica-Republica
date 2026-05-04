import Link from 'next/link'

interface ArtistCardProps {
  artist: {
    id: string
    artistName: string
    slug: string
    genre: string
    avatarUrl: string
    trackCount?: number
  }
}

export default function ArtistCard({ artist }: ArtistCardProps) {
  return (
    <Link href={`/artist/${artist.slug}`} className="group flex items-center gap-4 card p-4 hover:border-pm-gold/30 transition-colors">
      <div className="w-14 h-14 rounded-full bg-pm-dark border border-pm-border overflow-hidden flex-shrink-0">
        {artist.avatarUrl ? (
          <img src={artist.avatarUrl} alt={artist.artistName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pm-gold/20 to-pm-gold/5 text-pm-gold font-bold text-xl">
            {artist.artistName[0]?.toUpperCase()}
          </div>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-sm group-hover:text-pm-gold transition-colors truncate">{artist.artistName}</h3>
        {artist.genre && <p className="text-xs text-pm-muted mt-0.5">{artist.genre}</p>}
        {artist.trackCount !== undefined && (
          <p className="text-xs text-pm-muted mt-0.5">{artist.trackCount} track{artist.trackCount !== 1 ? 's' : ''}</p>
        )}
      </div>
    </Link>
  )
}
