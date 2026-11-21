import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { purchases, tracks, artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get('session_id')
  const purchaseId = searchParams.get('purchase_id')

  try {
    let purchase: any = null

    if (sessionId) {
      // Look up by Stripe session ID
      const [row] = await db
        .select({
          id: purchases.id,
          amountCents: purchases.amountCents,
          currency: purchases.currency,
          artistPayoutCents: purchases.artistPayoutCents,
          platformFeeCents: purchases.platformFeeCents,
          status: purchases.status,
          buyerEmail: purchases.buyerEmail,
          createdAt: purchases.createdAt,
          stripeSessionId: purchases.stripeSessionId,
          track: {
            id: tracks.id,
            title: tracks.title,
            coverUrl: tracks.coverUrl,
            genre: tracks.genre,
            fileUrl: tracks.fileUrl,
            downloadsEnabled: tracks.downloadsEnabled,
          },
          artist: {
            artistName: artists.artistName,
            slug: artists.slug,
          },
        })
        .from(purchases)
        .innerJoin(tracks, eq(purchases.trackId, tracks.id))
        .innerJoin(artists, eq(tracks.artistId, artists.id))
        .where(eq(purchases.stripeSessionId, sessionId))
        .limit(1)

      purchase = row
    } else if (purchaseId) {
      // Demo mode — look up by purchase ID
      const [row] = await db
        .select({
          id: purchases.id,
          amountCents: purchases.amountCents,
          currency: purchases.currency,
          artistPayoutCents: purchases.artistPayoutCents,
          platformFeeCents: purchases.platformFeeCents,
          status: purchases.status,
          buyerEmail: purchases.buyerEmail,
          createdAt: purchases.createdAt,
          stripeSessionId: purchases.stripeSessionId,
          track: {
            id: tracks.id,
            title: tracks.title,
            coverUrl: tracks.coverUrl,
            genre: tracks.genre,
            fileUrl: tracks.fileUrl,
            downloadsEnabled: tracks.downloadsEnabled,
          },
          artist: {
            artistName: artists.artistName,
            slug: artists.slug,
          },
        })
        .from(purchases)
        .innerJoin(tracks, eq(purchases.trackId, tracks.id))
        .innerJoin(artists, eq(tracks.artistId, artists.id))
        .where(eq(purchases.id, purchaseId))
        .limit(1)

      purchase = row
    }

    if (!purchase) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
    }

    return NextResponse.json(purchase)
  } catch (err: any) {
    console.error('Order confirm error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
