import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'
import { getPaymentUser } from '@/lib/payment-user'
import { isUuid } from '@/lib/payments'
import { audioResponse } from '@/lib/media'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isUuid(id)) return new NextResponse('Not found', { status: 404 })
  const result = await pool.query('SELECT id,mime_type,purpose,source_blob_id,owner_user_id FROM file_blobs WHERE id=$1', [id])
  const file = result.rows[0]
  if (!file) return new NextResponse('Not found', { status: 404 })
  const safeImage = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mime_type)
  const serve = async () => {
    const data = await pool.query('SELECT data FROM file_blobs WHERE id=$1', [id])
    return audioResponse(req, data.rows[0].data, file.mime_type)
  }
  const path = `/api/files/${id}`
  const parent = file.source_blob_id ? `/api/files/${file.source_blob_id}` : path
  const related = await pool.query('SELECT t.*,a.user_id FROM tracks t JOIN artists a ON a.id=t.artist_id WHERE t.file_url=$1 OR t.full_audio_url=$1 OR t.preview_url=$2', [parent, path])
  const published = related.rows.filter(t => t.is_published)
  // A legacy MIME label cannot turn a paid recording into public artwork.
  if (safeImage && !related.rows.some(t => !t.is_demo && (t.file_url === path || t.full_audio_url === path))) return serve()
  if (file.purpose === 'preview' && published.length) return serve()
  if (published.length && related.rows.every(t => t.is_demo)) return serve()
  const user = await getPaymentUser()
  const owns = !!user && (user.role === 'admin' || file.owner_user_id === user.id || related.rows.some(t => t.user_id === user.id))
  let purchased = false
  if (user && related.rows.length) {
    const evidence = await pool.query("SELECT id FROM purchases WHERE buyer_user_id=$1 AND track_id=ANY($2::uuid[]) AND status='completed' LIMIT 1", [user.id, related.rows.map(t => t.id)])
    purchased = evidence.rows.length > 0
  }
  if (!owns && !purchased) return new NextResponse('Verified purchase required.', { status: 403, headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } })
  return serve()
}
