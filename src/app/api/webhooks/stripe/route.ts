import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { db } from '@/lib/db'
import { purchases, tracks, artists } from '@/lib/db/schema'
import { eq, sql } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripeKey) return NextResponse.json({ error: 'Not configured' }, { status: 400 })

  const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' })
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = webhookSecret
      ? stripe.webhooks.constructEvent(body, sig, webhookSecret)
      : JSON.parse(body)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const trackId = session.metadata?.trackId
    if (!trackId) return NextResponse.json({ received: true })

    await db.update(purchases)
      .set({
        status: 'completed',
        buyerEmail: session.customer_details?.email || '',
        stripePaymentId: session.payment_intent as string || '',
      })
      .where(eq(purchases.stripeSessionId, session.id))

    const [track] = await db.select({ artistId: tracks.artistId, priceCents: tracks.priceCents }).from(tracks).where(eq(tracks.id, trackId)).limit(1)
    if (track) {
      await db.update(tracks).set({ salesCount: sql`${tracks.salesCount} + 1` }).where(eq(tracks.id, trackId))
      const artistEarnings = Math.floor(track.priceCents * 0.9)
      await db.update(artists).set({ totalEarnings: sql`${artists.totalEarnings} + ${artistEarnings}` }).where(eq(artists.id, track.artistId))
    }
  }

  return NextResponse.json({ received: true })
}
