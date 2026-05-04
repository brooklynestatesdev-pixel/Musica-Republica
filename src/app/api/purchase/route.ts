import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, purchases, artists, users } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Please sign in to purchase music', code: 'UNAUTHENTICATED' }, { status: 401 })
    }

    const body = await req.json()
    const { trackId } = body
    if (!trackId) return NextResponse.json({ error: 'trackId required' }, { status: 400 })

    const [track] = await db
      .select({
        id: tracks.id, title: tracks.title, priceCents: tracks.priceCents,
        coverUrl: tracks.coverUrl, artistId: tracks.artistId,
      })
      .from(tracks).where(eq(tracks.id, trackId)).limit(1)

    if (!track) return NextResponse.json({ error: 'Track not found' }, { status: 404 })

    // Check already purchased
    const existing = await db
      .select({ id: purchases.id })
      .from(purchases)
      .where(and(
        eq(purchases.trackId, trackId),
        eq(purchases.buyerUserId, session.user.id),
        eq(purchases.status, 'completed'),
      )).limit(1)

    if (existing.length > 0) {
      return NextResponse.json({ alreadyPurchased: true, redirect: '/fan/library' })
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY
    const origin = req.headers.get('origin') || process.env.NEXTAUTH_URL || 'http://localhost:5000'

    // Demo mode — Stripe not configured
    if (!stripeKey) {
      const [purchase] = await db.insert(purchases).values({
        trackId,
        buyerUserId: session.user.id,
        buyerEmail: session.user.email!,
        amountCents: track.priceCents,
        stripePaymentId: 'demo',
        stripeSessionId: 'demo',
        status: 'completed',
      }).returning()

      // Increment sales count on track
      await db.update(tracks).set({ salesCount: track.priceCents }).where(eq(tracks.id, trackId))

      // Credit artist 80%
      const artistCut = Math.floor(track.priceCents * 0.8)
      const [artist] = await db.select().from(artists).where(eq(artists.id, track.artistId)).limit(1)
      if (artist) {
        await db.update(artists).set({ totalEarnings: (artist.totalEarnings || 0) + artistCut }).where(eq(artists.id, track.artistId))
      }

      return NextResponse.json({ success: true, demo: true, redirect: `/track/${trackId}?success=1` })
    }

    // Stripe mode
    const Stripe = (await import('stripe')).default
    const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' })

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: track.title,
            images: track.coverUrl ? [track.coverUrl.startsWith('http') ? track.coverUrl : `${origin}${track.coverUrl}`] : [],
          },
          unit_amount: track.priceCents,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${origin}/track/${trackId}?success=1`,
      cancel_url: `${origin}/track/${trackId}?cancelled=1`,
      metadata: { trackId, buyerUserId: session.user.id, buyerEmail: session.user.email! },
    })

    await db.insert(purchases).values({
      trackId,
      buyerUserId: session.user.id,
      buyerEmail: session.user.email!,
      amountCents: track.priceCents,
      stripeSessionId: stripeSession.id,
      status: 'pending',
    })

    return NextResponse.json({ url: stripeSession.url })
  } catch (err: any) {
    console.error('Purchase error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
