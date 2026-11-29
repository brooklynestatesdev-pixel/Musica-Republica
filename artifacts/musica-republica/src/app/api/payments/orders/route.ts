import { NextRequest, NextResponse } from 'next/server'
import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { purchases, tracks, tideTrackCheckouts } from '@/lib/db/schema'
import { getPaymentUser } from '@/lib/payment-user'
import { isUuid } from '@/lib/payments'
import { PaymentError, submitTideReceipt } from '@/lib/tide-orders'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const user = await getPaymentUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (id && !isUuid(id)) return NextResponse.json({ error: 'Invalid order ID.' }, { status: 400 })
  const rows = await db.select({
    id: purchases.id, trackId: purchases.trackId, title: tracks.title,
    amountCents: purchases.amountCents, currency: purchases.currency, status: purchases.status,
    receiptReference: purchases.receiptReference, checkoutUrl: purchases.tideCheckoutUrl,
    createdAt: purchases.createdAt, currentUrl: tideTrackCheckouts.checkoutUrl,
    currentPrice: tracks.priceCents, currentCurrency: tracks.currency, isPublished: tracks.isPublished,
  }).from(purchases).innerJoin(tracks, eq(purchases.trackId, tracks.id))
    .leftJoin(tideTrackCheckouts, eq(tideTrackCheckouts.trackId, tracks.id))
    .where(and(eq(purchases.buyerUserId, user.id), eq(purchases.paymentProvider, 'tide'),
      ...(id ? [eq(purchases.id, id)] : [])))
    .orderBy(desc(purchases.createdAt)).limit(100)
  const orders = rows.map(({ currentUrl, currentPrice, currentCurrency, isPublished, ...order }) => ({
    ...order,
    canPay: order.status === 'pending' && isPublished && currentCurrency === 'GBP' &&
      currentPrice === order.amountCents && currentUrl === order.checkoutUrl,
  }))
  if (id && !orders.length) return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
  return NextResponse.json(id ? orders[0] : orders)
}

export async function PATCH(req: NextRequest) {
  const user = await getPaymentUser()
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  try {
    const { orderId, reference, action } = await req.json()
    if (action === 'cancel') {
      if (!isUuid(orderId)) throw new PaymentError('Invalid order ID.')
      const changed = await db.update(purchases).set({ status: 'cancelled' }).where(and(
        eq(purchases.id, orderId), eq(purchases.buyerUserId, user.id),
        eq(purchases.paymentProvider, 'tide'), eq(purchases.status, 'pending'),
      )).returning({ id: purchases.id })
      if (!changed.length) throw new PaymentError('Only unpaid pending orders can be cancelled.', 409)
    } else {
      await submitTideReceipt(user.id, orderId, reference)
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof PaymentError) return NextResponse.json({ error: error.message }, { status: error.status })
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    console.error('Tide order update failed', error)
    return NextResponse.json({ error: 'Could not update the order.' }, { status: 500 })
  }
}
