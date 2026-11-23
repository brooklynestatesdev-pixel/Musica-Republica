import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db, pool } from '@/lib/db'
import { tracks } from '@/lib/db/schema'
import { isUuid } from '@/lib/payments'
import { audioResponse, blobId, canHearFullTrack, previewBlob } from '@/lib/media'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid track.' }, { status: 400 })
  const [track] = await db.select().from(tracks).where(eq(tracks.id, id))
  if (!track) return new NextResponse('Not found', { status: 404 })
  const fullAllowed = await canHearFullTrack(track)
  if (!track.isPublished && !fullAllowed) return new NextResponse('Not found', { status: 404 })
  const download = req.nextUrl.searchParams.has('download')
  if (download && (!fullAllowed || !track.downloadsEnabled)) return new NextResponse('Verified purchase required for this download.', { status: 403 })
  const full = download || ((track.isDemo || fullAllowed) && !req.nextUrl.searchParams.has('preview'))
  try {
    if (!full && !track.isDemo) return audioResponse(req, await previewBlob(track))
    const url = track.fullAudioUrl || track.fileUrl
    const sourceId = blobId(url)
    if (!sourceId) {
      // No server-side URL fetching: avoids SSRF. Legacy external files cannot
      // be made private at their origin by changing this website.
      if ((track.isDemo || fullAllowed) && /^https:\/\//i.test(url)) return NextResponse.redirect(url, { status: 302, headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } })
      return new NextResponse('Protected source unavailable. Contact the artist.', { status: 503 })
    }
    const result = await pool.query('SELECT data,mime_type FROM file_blobs WHERE id=$1', [sourceId])
    if (!result.rows[0]) return new NextResponse('Audio source not found', { status: 404 })
    return audioResponse(req, result.rows[0].data, result.rows[0].mime_type, download ? `${track.title}.mp3` : undefined)
  } catch {
    return new NextResponse('A secure preview is unavailable. The artist may need to upload a valid MP3. The full recording has not been exposed.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
