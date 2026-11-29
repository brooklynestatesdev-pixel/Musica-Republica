import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'
import { getArtistAccess, artistAccessError, memberFeatureError } from '@/lib/artist-access'
import { createAudioPreview } from '@/lib/audio-preview'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function imageType(buffer: Buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png'
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return 'image/jpeg'
  if (buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP') return 'image/webp'
  if (/^GIF8[79]a$/.test(buffer.subarray(0, 6).toString())) return 'image/gif'
  return null
}
export async function POST(req: NextRequest) {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const restricted = await memberFeatureError(access.artist!.id, 'upload')
  if (restricted) return restricted
  try {
    const form = await req.formData()
    const file = form.get('file')
    const audio = (form.get('type') || 'audio') === 'audio'
    if (!(file instanceof File)) return NextResponse.json({ error: 'Choose a file.' }, { status: 400 })
    if (!file.size || file.size > (audio ? 30 : 5) * 1024 * 1024) return NextResponse.json({ error: audio ? 'MP3 uploads must be 30 MB or smaller.' : 'Images must be 5 MB or smaller.' }, { status: 400 })
    const buffer = Buffer.from(await file.arrayBuffer())
    const mime = audio ? 'audio/mpeg' : imageType(buffer)
    if (!mime || (audio && !/\.mp3$/i.test(file.name))) return NextResponse.json({ error: 'Use a valid MP3 audio file or JPEG, PNG, WebP or GIF image.' }, { status: 400 })
    let preview: Buffer | null = null
    if (audio) {
      try { preview = await createAudioPreview(buffer) }
      catch { return NextResponse.json({ error: 'MP3 could not be decoded securely, or the media processor is unavailable. No recording was published.' }, { status: 422 }) }
    }
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      const inserted = await client.query(`INSERT INTO file_blobs(data,mime_type,original_name,size_bytes,owner_user_id,purpose)
        VALUES($1,$2,$3,$4,$5,$6) RETURNING id`, [buffer, mime, file.name.slice(0, 150), buffer.length, access.user!.id, audio ? 'audio' : 'image'])
      const id = inserted.rows[0].id
      let previewUrl = null
      if (preview) {
        const p = await client.query(`INSERT INTO file_blobs(data,mime_type,original_name,size_bytes,owner_user_id,purpose,source_blob_id)
          VALUES($1,'audio/mpeg','preview.mp3',$2,$3,'preview',$4) RETURNING id`, [preview, preview.length, access.user!.id, id])
        previewUrl = `/api/files/${p.rows[0].id}`
      }
      await client.query('COMMIT')
      return NextResponse.json({ url: `/api/files/${id}`, previewUrl, previewDurationSeconds: 30 })
    } catch (error) { await client.query('ROLLBACK'); throw error }
    finally { client.release() }
  } catch {
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }
}
