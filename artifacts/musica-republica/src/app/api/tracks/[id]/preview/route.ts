import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { tracks, artists } from '@/lib/db/schema'
import { blobId } from '@/lib/media'
import { isUuid } from '@/lib/payments'

export const dynamic = 'force-dynamic'
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid track ID.' }, { status: 400 })
  const [row] = await db.select({ track: tracks, artistName: artists.artistName, artistSlug: artists.slug })
    .from(tracks).innerJoin(artists, eq(tracks.artistId, artists.id)).where(eq(tracks.id, id))
  if (!row?.track.isPublished) return NextResponse.json({ error: 'Track not found.' }, { status: 404 })
  const available = row.track.isDemo || !!blobId(row.track.fullAudioUrl || row.track.fileUrl)
  return NextResponse.json({
    track_id: id, title: row.track.title, artist_name: row.artistName, artist_slug: row.artistSlug,
    artwork_url: row.track.coverUrl, preview_url: available ? `/api/tracks/${id}/audio?preview=1` : null,
    preview_duration_seconds: row.track.isDemo ? null : 30,
    is_demo: row.track.isDemo, requires_purchase: !row.track.isDemo, preview_available: available,
  }, { headers: { 'Cache-Control': 'no-store' } })
}
