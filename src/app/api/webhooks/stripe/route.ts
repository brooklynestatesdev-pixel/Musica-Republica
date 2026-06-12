import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { db } from '@/lib/db'
import { purchases, tracks, artists } from '@/lib/db/schema'
import { eq, sql } from 'drizzle-orm'

// Must disable body parsing — Stripe needs the raw body to verify signature
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!stripeKey) {
    console.error('STRIPE_SECRET_KEY not configured')
    return NextResponse.json({ error: 'Not configured' }, { status: 400 })
  }

  const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' })
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  let event: Stripe.Event

  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
    } else {
      // No webhook secret configured — accept unsigned (dev only, never in production)
      console.warn('Webhook received without signature verification — set STRIPE_WEBHOOK_SECRET in production')
      event = JSON.parse(body) as Stripe.Event
    }
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const { trackId, buyerUserId, buyerEmail } = session.metadata ?? {}

    if (!trackId) {
      console.error('Webhook: missing trackId in session metadata', session.id)
      return NextResponse.json({ received: true })
    }

    const customerEmail = session.customer_details?.email || buyerEmail || ''
    const paymentIntentId = typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id || ''

    // Mark purchase completed
    await db.update(purchases)
      .set({
        status: 'completed',
        buyerEmail: customerEmail,
        stripePaymentId: paymentIntentId,
        ...(buyerUserId ? { buyerUserId } : {}),
      })
      .where(eq(purchases.stripeSessionId, session.id))

    // Update track sales count + artist earnings (80% split)
    const [track] = await db
      .select({ artistId: tracks.artistId, priceCents: tracks.priceCents })
      .from(tracks)
      .where(eq(tracks.id, trackId))
      .limit(1)

    if (track) {
      const artistEarnings = Math.floor(track.priceCents * 0.80)
      const platformFee = track.priceCents - artistEarnings

      await db.update(tracks)
        .set({ salesCount: sql`${tracks.salesCount} + 1` })
        .where(eq(tracks.id, trackId))

      await db.update(artists)
        .set({ totalEarnings: sql`${artists.totalEarnings} + ${artistEarnings}` })
        .where(eq(artists.id, track.artistId))

      console.log(`Purchase completed: track=${trackId}, artist earns ${artistEarnings}¢, platform fee ${platformFee}¢`)
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object as Stripe.Checkout.Session
    // Clean up expired pending purchase
    await db.update(purchases)
      .set({ status: 'expired' })
      .where(eq(purchases.stripeSessionId, session.id))
  }

  return NextResponse.json({ received: true })
}
