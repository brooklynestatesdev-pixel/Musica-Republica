import { NextRequest, NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { purchases, tracks, artists } from '@/lib/db/schema'
import { getPaymentUser } from '@/lib/payment-user'
import { isUuid } from '@/lib/payments'
import { publicTrack } from '@/lib/media'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const user = await getPaymentUser()
  if (!user) return NextResponse.json({ error: 'Sign in to view your purchase.' }, { status: 401 })
  // Preserve historical confirmation URLs without reconnecting a provider.
  // Every lookup still requires the authenticated purchaser and completed status.
  const id = req.nextUrl.searchParams.get('order_id') || req.nextUrl.searchParams.get('purchase_id')
  const sessionId = req.nextUrl.searchParams.get('session_id')
  if ((id && !isUuid(id)) || (!id && (!sessionId || sessionId.length > 255))) {
    return NextResponse.json({ error: 'Use a valid purchase reference, or find this purchase in your orders.' }, { status: 400 })
  }
  const lookup = id ? eq(purchases.id, id) : eq(purchases.stripeSessionId, sessionId!)
  const [row] = await db.select({ purchase: purchases, track: tracks, artist: {
    artistName: artists.artistName, slug: artists.slug, avatarUrl: artists.avatarUrl,
  } }).from(purchases).innerJoin(tracks, eq(purchases.trackId, tracks.id)).innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(and(lookup, eq(purchases.buyerUserId, user.id), eq(purchases.status, 'completed')))
  if (!row) return NextResponse.json({ error: 'Verified purchase not found.' }, { status: 404 })
  return NextResponse.json({ ...row.purchase, track: publicTrack(row.track), artist: row.artist },
    { headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } })
}
