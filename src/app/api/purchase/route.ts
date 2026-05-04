import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, purchases, artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { trackId } = body

    if (!trackId) return NextResponse.json({ error: 'trackId required' }, { status: 400 })

    const [track] = await db
      .select({ id: tracks.id, title: tracks.title, priceCents: tracks.priceCents, coverUrl: tracks.coverUrl, artistId: tracks.artistId })
      .from(tracks)
      .where(eq(tracks.id, trackId))
      .limit(1)

    if (!track) return NextResponse.json({ error: 'Track not found' }, { status: 404 })

    const stripeKey = process.env.STRIPE_SECRET_KEY
    if (!stripeKey) {
      return NextResponse.json({ error: 'Payment not configured' }, { status: 503 })
    }

    const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' })
    const origin = req.headers.get('origin') || 'http://localhost:5000'

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: track.title,
              images: track.coverUrl ? [track.coverUrl.startsWith('http') ? track.coverUrl : `${origin}${track.coverUrl}`] : [],
            },
            unit_amount: track.priceCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/track/${trackId}?success=1`,
      cancel_url: `${origin}/track/${trackId}?cancelled=1`,
      metadata: { trackId },
    })

    await db.insert(purchases).values({
      trackId,
      buyerEmail: 'pending',
      amountCents: track.priceCents,
      stripeSessionId: session.id,
      status: 'pending',
    })

    return NextResponse.json({ url: session.url })
  } catch (err: any) {
    console.error('Purchase error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
