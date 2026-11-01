export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const [row] = await db
      .select({
        id: tracks.id,
        title: tracks.title,
        isDemo: tracks.isDemo,
        previewUrl: tracks.previewUrl,
        previewDurationSeconds: tracks.previewDurationSeconds,
        fileUrl: tracks.fileUrl,
        coverUrl: tracks.coverUrl,
        artistName: artists.artistName,
        artistSlug: artists.slug,
      })
      .from(tracks)
      .innerJoin(artists, eq(tracks.artistId, artists.id))
      .where(eq(tracks.id, id))
      .limit(1)

    if (!row) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 })
    }

    // Use previewUrl if set, otherwise fall back to fileUrl (time cap enforced client-side)
    const resolvedPreviewUrl = row.previewUrl || row.fileUrl || null
    const previewAvailable = !!resolvedPreviewUrl || row.isDemo

    const headers = new Headers({
      'Cache-Control': 'public, max-age=300',
    })

    return NextResponse.json(
      {
        track_id: row.id,
        title: row.title,
        artist_name: row.artistName,
        artist_slug: row.artistSlug,
        artwork_url: row.coverUrl || null,
        preview_url: resolvedPreviewUrl,
        preview_duration_seconds: row.isDemo ? null : (row.previewDurationSeconds ?? 60),
        is_demo: row.isDemo,
        requires_purchase: !row.isDemo,
        preview_available: previewAvailable,
      },
      { headers }
    )
  } catch (err: any) {
    console.error('[preview] error', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
