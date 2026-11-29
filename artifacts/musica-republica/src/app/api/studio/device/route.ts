import { NextRequest, NextResponse } from 'next/server'
import { getPaymentUser } from '@/lib/payment-user'
import { pool } from '@/lib/db'
import { requestLimit } from '@/lib/request-limits'
import { deviceStudioEnabled } from '@/lib/studio/device-release'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'private, no-store', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff' }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// This read-only endpoint deliberately has no dependency on the development
// worker, workspace files or enable marker. Encoding happens in the browser.
export async function GET(req: NextRequest) {
  try {
    if (!deviceStudioEnabled({
      nodeEnv: process.env.NODE_ENV, deployment: process.env.REPLIT_DEPLOYMENT,
      enabled: process.env.STUDIO_ENABLED,
    })) {
      return NextResponse.json({ error: 'Music Video Studio is not enabled here yet. It requires owner approval before live activation.' }, { status: 503, headers })
    }
    const user = await getPaymentUser()
    if (!user) return NextResponse.json({ error: 'Sign in as an artist to create a video.' }, { status: 401, headers })
    if (user.role !== 'artist') return NextResponse.json({ error: 'An artist account is required.' }, { status: 403, headers })
    const artist = (await pool.query('SELECT id,artist_name FROM artists WHERE user_id=$1', [user.id])).rows[0]
    if (!artist) return NextResponse.json({ error: 'Complete your artist profile first.' }, { status: 403, headers })
    const trackId = req.nextUrl.searchParams.get('trackId')
    if (!trackId) {
      const tracks = (await pool.query(`SELECT id,title,duration,
        coalesce(nullif(full_audio_url,''),file_url) ~* '^/api/files/[0-9a-f-]{36}$' AS available
        FROM tracks WHERE artist_id=$1 ORDER BY created_at DESC LIMIT 100`, [artist.id])).rows
      return NextResponse.json({ user: { id: user.id, name: artist.artist_name }, tracks }, { headers })
    }
    if (!uuid.test(trackId)) return NextResponse.json({ error: 'Song not found.' }, { status: 404, headers })
    const limited = requestLimit(req, `studio-device-source-${user.id}`, 30)
    if (limited) return limited
    const track = (await pool.query(`SELECT coalesce(nullif(full_audio_url,''),file_url) AS source
      FROM tracks WHERE id=$1 AND artist_id=$2`, [trackId, artist.id])).rows[0]
    if (!track) return NextResponse.json({ error: 'Song not found.' }, { status: 404, headers })
    const blobId = /^\/api\/files\/([0-9a-f-]{36})$/i.exec(track.source || '')?.[1]
    if (!blobId || !uuid.test(blobId)) return NextResponse.json({ error: 'Choose a local audio file instead. This song has no compatible protected source.' }, { status: 422, headers })
    // Check size before loading potentially large bytea data into app memory.
    const info = (await pool.query('SELECT octet_length(data) AS bytes,owner_user_id,mime_type FROM file_blobs WHERE id=$1', [blobId])).rows[0]
    if (!info || (info.owner_user_id && info.owner_user_id !== user.id)) return NextResponse.json({ error: 'Song not found.' }, { status: 404, headers })
    if (!info.bytes || info.bytes > 30 * 1024 * 1024) return NextResponse.json({ error: 'Choose a local audio file up to 30 MiB instead.' }, { status: 422, headers })
    const file = (await pool.query('SELECT data FROM file_blobs WHERE id=$1', [blobId])).rows[0]
    if (!file) return NextResponse.json({ error: 'Song not found.' }, { status: 404, headers })
    const mime = /^audio\/[a-z0-9.+-]+$/i.test(info.mime_type) ? info.mime_type : 'application/octet-stream'
    return new Response(new Uint8Array(file.data), { headers: { ...headers, 'Content-Type': mime, 'Content-Length': String(file.data.length) } })
  } catch {
    return NextResponse.json({ error: 'Could not load your Studio. Please try again.' }, { status: 500, headers })
  }
}
