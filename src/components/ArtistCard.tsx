import Link from 'next/link'
import AvatarImage from '@/components/AvatarImage'

interface ArtistCardProps {
  artist: {
    id: string
    artistName: string
    slug: string
    genre?: string
    avatarUrl?: string
    trackCount?: number
  }
}

export default function ArtistCard({ artist }: ArtistCardProps) {
  return (
    <Link href={`/artist/${artist.slug}`} className="group flex items-center gap-4 card p-4 hover:border-mr-purple/30 transition-colors">
      <div
        className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)' }}
      >
        <AvatarImage src={artist.avatarUrl} alt={artist.artistName} initials={artist.artistName} />
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-[0.9375rem] text-mr-white group-hover:text-mr-purple-lt transition-colors truncate leading-snug">
          {artist.artistName}
        </h3>
        {artist.genre && <p className="text-sm text-mr-muted mt-0.5 leading-snug">{artist.genre}</p>}
        {artist.trackCount !== undefined && (
          <p className="text-sm text-mr-muted mt-0.5 leading-snug">
            {artist.trackCount} track{artist.trackCount !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    </Link>
  )
}
