import { NextRequest, NextResponse } from 'next/server'
import { db, pool } from '@/lib/db'
import { tracks, artists } from '@/lib/db/schema'
import { notifyFollowers } from '@/lib/notifyFollowers'
import { isEligibleTidePrice } from '@/lib/payments'
import { getArtistAccess, artistAccessError, memberFeatureError } from '@/lib/artist-access'
import { blobId, publicTrack } from '@/lib/media'
import { getPublicTracks } from '@/lib/public-catalog'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  return NextResponse.json(await getPublicTracks(searchParams))
}

export async function POST(req: NextRequest) {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const restricted = await memberFeatureError(access.artist!.id, 'upload')
  if (restricted) return restricted

  try {
    const body = await req.json()
    const { title, description, genre, priceCents, fileUrl, coverUrl } = body
    if (body.currency !== 'GBP' || !isEligibleTidePrice(priceCents)) {
      return NextResponse.json({ error: 'Set a GBP price between £5 and £3,000, in whole pence.' }, { status: 400 })
    }

    if (!title || !fileUrl) {
      return NextResponse.json({ error: 'Title and file are required' }, { status: 400 })
    }

    const artist = access.artist!
    const sourceId = blobId(fileUrl)
    if (!sourceId) return NextResponse.json({ error: 'Upload your MP3 using the protected uploader first.' }, { status: 400 })
    const media = await pool.query("SELECT id FROM file_blobs WHERE id=$1 AND owner_user_id=$2 AND purpose='audio'", [sourceId, access.user!.id])
    if (!media.rows[0]) return NextResponse.json({ error: 'Use an audio upload owned by your artist account.' }, { status: 403 })
    const preview = await pool.query("SELECT id FROM file_blobs WHERE source_blob_id=$1 AND purpose='preview' LIMIT 1", [sourceId])
    if (!preview.rows[0]) return NextResponse.json({ error: 'A secure preview is required before publishing.' }, { status: 409 })

    const [track] = await db.insert(tracks).values({
      artistId: artist.id,
      title,
      description: description || '',
      genre: genre || '',
      priceCents,
      currency: 'GBP',
      fileUrl,
      previewUrl: `/api/files/${preview.rows[0].id}`, previewDurationSeconds: 30,
      coverUrl: coverUrl || '',
    }).returning()

    // Notify followers (fire-and-forget)
    if (artist) {
      notifyFollowers(
        artist.id,
        'new_track',
        `🎵 ${artist.artistName} just released "${title}" — listen now!`,
        `/track/${track.id}`
      ).catch(() => {})
    }

    return NextResponse.json(publicTrack(track))
  } catch (err: any) {
    console.error('Track create error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
