import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists, tracks } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const [artist] = await db
    .select()
    .from(artists)
    .where(eq(artists.slug, params.slug))
    .limit(1)

  if (!artist) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const artistTracks = await db
    .select()
    .from(tracks)
    .where(eq(tracks.artistId, artist.id))
    .orderBy(desc(tracks.createdAt))

  return NextResponse.json({ artist, tracks: artistTracks.filter(t => t.isPublished) })
}
