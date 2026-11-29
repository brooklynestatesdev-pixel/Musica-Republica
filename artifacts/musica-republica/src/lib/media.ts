import { and, eq } from 'drizzle-orm'
import { db, pool } from '@/lib/db'
import { artists, purchases, tracks } from '@/lib/db/schema'
import { getPaymentUser } from '@/lib/payment-user'
import { createAudioPreview } from '@/lib/audio-preview'
import { isUuid } from '@/lib/payments'

export function blobId(url: unknown): string | null {
  if (typeof url !== 'string') return null
  const id = /^\/api\/files\/([0-9a-f-]{36})$/i.exec(url)?.[1]
  return id && isUuid(id) ? id : null
}

export function publicTrack<T extends { id: string; isDemo?: boolean }>(track: T) {
  return { ...track, fileUrl: `/api/tracks/${track.id}/audio`,
    fullAudioUrl: null, previewUrl: `/api/tracks/${track.id}/audio?preview=1`,
    previewDurationSeconds: 30 }
}

export async function canHearFullTrack(track: typeof tracks.$inferSelect) {
  const user = await getPaymentUser()
  if (!user) return false
  if (user.role === 'admin') return true
  const [owner] = await db.select({ userId: artists.userId }).from(artists).where(eq(artists.id, track.artistId))
  if (owner?.userId === user.id) return true
  const [purchase] = await db.select({ id: purchases.id }).from(purchases).where(and(
    eq(purchases.trackId, track.id), eq(purchases.buyerUserId, user.id), eq(purchases.status, 'completed'),
  )).limit(1)
  return !!purchase
}

export function audioResponse(req: Request, data: Buffer, mime = 'audio/mpeg', downloadName?: string) {
  const headers = new Headers({
    'Content-Type': mime, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store',
    'Vary': 'Cookie', 'X-Content-Type-Options': 'nosniff',
  })
  if (downloadName) headers.set('Content-Disposition', `attachment; filename="${downloadName.replace(/[^a-zA-Z0-9_. -]/g, '_').slice(0, 90)}"`)
  const range = req.headers.get('range')
  if (!range) {
    headers.set('Content-Length', String(data.length))
    return new Response(new Uint8Array(data), { status: 200, headers })
  }
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  let start = match?.[1] ? Number(match[1]) : 0
  let end = match?.[2] ? Number(match[2]) : data.length - 1
  if (match && !match[1] && match[2]) { start = Math.max(0, data.length - Number(match[2])); end = data.length - 1 }
  end = Math.min(end, data.length - 1)
  if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= data.length || end < start) {
    headers.set('Content-Range', `bytes */${data.length}`)
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${data.length}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(new Uint8Array(data.subarray(start, end + 1)), { status: 206, headers })
}

export async function previewBlob(track: typeof tracks.$inferSelect) {
  const sourceId = blobId(track.fullAudioUrl || track.fileUrl)
  if (!sourceId) throw new Error('This legacy recording needs a protected MP3 upload before a secure preview is available.')
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`preview:${sourceId}`])
    const cached = await client.query("SELECT data FROM file_blobs WHERE source_blob_id=$1 AND purpose='preview' LIMIT 1", [sourceId])
    if (cached.rows[0]) { await client.query('COMMIT'); return cached.rows[0].data as Buffer }
    const source = await client.query('SELECT data,owner_user_id FROM file_blobs WHERE id=$1', [sourceId])
    if (!source.rows[0]) throw new Error('Audio source is unavailable.')
    const clip = await createAudioPreview(source.rows[0].data)
    const inserted = await client.query(`INSERT INTO file_blobs(data,mime_type,original_name,size_bytes,owner_user_id,purpose,source_blob_id)
      VALUES($1,'audio/mpeg','preview.mp3',$2,$3,'preview',$4) RETURNING id`, [clip, clip.length, source.rows[0].owner_user_id, sourceId])
    await client.query('UPDATE tracks SET preview_url=$1,preview_duration_seconds=30 WHERE id=$2', [`/api/files/${inserted.rows[0].id}`, track.id])
    await client.query('COMMIT')
    return clip
  } catch (error) { await client.query('ROLLBACK'); throw error }
  finally { client.release() }
}
