import { NextRequest, NextResponse } from 'next/server'
import { eq, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { tracks, purchases, tideTrackCheckouts, artists, users } from '@/lib/db/schema'
import { getPaymentUser } from '@/lib/payment-user'
import { configureTideCheckout, reviewTidePurchase, PaymentError } from '@/lib/tide-orders'
import { reviewArtistMembership } from '@/lib/artist-membership'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = await getPaymentUser()
  if (user?.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })
  const [catalogue, orders, memberships] = await Promise.all([
    db.select({ id: tracks.id, title: tracks.title, priceCents: tracks.priceCents,
      currency: tracks.currency, checkoutUrl: tideTrackCheckouts.checkoutUrl,
      configuredPrice: tideTrackCheckouts.amountPence,
    }).from(tracks).leftJoin(tideTrackCheckouts, eq(tracks.id, tideTrackCheckouts.trackId))
      .where(eq(tracks.isDemo, false)).orderBy(desc(tracks.createdAt)),
    db.select({ id: purchases.id, title: tracks.title, buyerEmail: purchases.buyerEmail,
      amountCents: purchases.amountCents, currency: purchases.currency,
      status: purchases.status, reference: purchases.receiptReference, createdAt: purchases.createdAt,
    }).from(purchases).innerJoin(tracks, eq(purchases.trackId, tracks.id))
      .where(eq(purchases.paymentProvider, 'tide')).orderBy(desc(purchases.createdAt)).limit(200),
    db.select({ id: artists.id, artistName: artists.artistName, email: users.email,
      status: artists.membershipPaymentStatus, reference: artists.membershipReceiptReference,
      verifiedAt: artists.membershipVerifiedAt,
      verifiedFoundingNumber: artists.verifiedFoundingNumber,
    }).from(artists).innerJoin(users, eq(artists.userId, users.id)).orderBy(desc(artists.createdAt)),
  ])
  return NextResponse.json({ tracks: catalogue, orders, memberships })
}

export async function PATCH(req: NextRequest) {
  const user = await getPaymentUser()
  if (user?.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })
  try {
    const body = await req.json()
    if (body.action === 'approve_membership' || body.action === 'reject_membership') {
      const approve = body.action === 'approve_membership'
      if (approve && body.verified !== true) throw new PaymentError('Check the successful £25 GBP artist payment in Tide first.')
      const result = await reviewArtistMembership(user.id, body.artistId, approve, body.amountPence)
      return NextResponse.json({ success: true, ...result })
    } else if (body.action === 'configure') {
      await configureTideCheckout(user.id, body.trackId, body.url, body.amountPence, body.verified === true)
    } else if (body.action === 'approve' || body.action === 'reject') {
      if (body.action === 'approve' && body.verified !== true) throw new PaymentError('Verify receipt, GBP amount and buyer in Tide first.')
      await reviewTidePurchase(user.id, body.orderId, body.action === 'approve')
    } else throw new PaymentError('Unknown action.')
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof PaymentError) return NextResponse.json({ error: error.message }, { status: error.status })
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    console.error('Tide administration failed', error)
    return NextResponse.json({ error: 'Could not save payment changes.' }, { status: 500 })
  }
}
