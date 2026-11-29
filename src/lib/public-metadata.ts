import { cache } from 'react'
import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists, tracks } from '@/lib/db/schema'
import { isUuid } from '@/lib/payments'

// Narrow public projections: never load payment data, originals or purchase state.
// React cache deduplicates metadata/page reads for one server render only.
export const getArtistMetadata = cache(async (slug: string) => {
  const [artist] = await db.select({
    artistName: artists.artistName, slug: artists.slug,
    bio: artists.bio, avatarUrl: artists.avatarUrl,
  }).from(artists).where(eq(artists.slug, slug)).limit(1)
  return artist ?? null
})

export const getTrackMetadata = cache(async (id: string) => {
  if (!isUuid(id)) return null
  const [track] = await db.select({
    id: tracks.id, title: tracks.title, description: tracks.description,
    coverUrl: tracks.coverUrl, artistName: artists.artistName,
  }).from(tracks).innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(and(eq(tracks.id, id), eq(tracks.isPublished, true))).limit(1)
  return track ?? null
})
