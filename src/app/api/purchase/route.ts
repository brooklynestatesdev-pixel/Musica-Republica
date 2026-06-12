import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, purchases, artists } from '@/lib/db/schema'
import { eq, and, sql } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { error: 'Please sign in to purchase music', code: 'UNAUTHENTICATED' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { trackId } = body
    if (!trackId) return NextResponse.json({ error: 'trackId required' }, { status: 400 })

    const [track] = await db
      .select({
        id: tracks.id,
        title: tracks.title,
        priceCents: tracks.priceCents,
        coverUrl: tracks.coverUrl,
        artistId: tracks.artistId,
        isPublished: tracks.isPublished,
      })
      .from(tracks)
      .where(eq(tracks.id, trackId))
      .limit(1)

    if (!track) return NextResponse.json({ error: 'Track not found' }, { status: 404 })
    if (!track.isPublished) return NextResponse.json({ error: 'Track not available' }, { status: 404 })

    // Check already purchased
    const existing = await db
      .select({ id: purchases.id })
      .from(purchases)
      .where(and(
        eq(purchases.trackId, trackId),
        eq(purchases.buyerUserId, session.user.id),
        eq(purchases.status, 'completed'),
      ))
      .limit(1)

    if (existing.length > 0) {
      return NextResponse.json({ alreadyPurchased: true })
    }

    // Use NEXTAUTH_URL as the canonical origin — never trust request origin header
    const origin = process.env.NEXTAUTH_URL?.replace(/\/$/, '') || 'http://localhost:5000'

    const stripeKey = process.env.STRIPE_SECRET_KEY
    console.log('[purchase] STRIPE_SECRET_KEY present:', !!stripeKey, '| prefix:', stripeKey?.slice(0, 7))

    // Demo mode — Stripe not configured
    if (!stripeKey) {
      const [purchase] = await db.insert(purchases).values({
        trackId,
        buyerUserId: session.user.id,
        buyerEmail: session.user.email!,
        amountCents: track.priceCents,
        stripePaymentId: 'demo',
        stripeSessionId: `demo_${Date.now()}`,
        status: 'completed',
        platformFeeCents: Math.floor(track.priceCents * 0.20),
        artistPayoutCents: Math.floor(track.priceCents * 0.80),
      }).returning()

      await db.update(tracks)
        .set({ salesCount: sql`${tracks.salesCount} + 1` })
        .where(eq(tracks.id, trackId))

      const artistCut = Math.floor(track.priceCents * 0.80)
      await db.update(artists)
        .set({ totalEarnings: sql`${artists.totalEarnings} + ${artistCut}` })
        .where(eq(artists.id, track.artistId))

      return NextResponse.json({
        success: true,
        demo: true,
        redirect: `/order/confirm?purchase=${purchase.id}`,
      })
    }

    // Live Stripe mode
    const Stripe = (await import('stripe')).default
    const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' })

    // Only pass absolute URLs as images (Stripe rejects relative paths)
    const imageUrls: string[] = []
    if (track.coverUrl) {
      if (track.coverUrl.startsWith('http://') || track.coverUrl.startsWith('https://')) {
        imageUrls.push(track.coverUrl)
      } else if (origin.startsWith('https://')) {
        // Only include cover image in production (Stripe requires publicly accessible HTTPS URLs)
        imageUrls.push(`${origin}${track.coverUrl}`)
      }
    }

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: track.title,
            description: 'Independent music — Musica Republica',
            ...(imageUrls.length > 0 ? { images: imageUrls } : {}),
          },
          unit_amount: track.priceCents,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${origin}/order/confirm?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/track/${trackId}?cancelled=1`,
      customer_email: session.user.email!,
      metadata: {
        trackId,
        buyerUserId: session.user.id,
        buyerEmail: session.user.email!,
      },
    })

    // Record pending purchase
    await db.insert(purchases).values({
      trackId,
      buyerUserId: session.user.id,
      buyerEmail: session.user.email!,
      amountCents: track.priceCents,
      stripeSessionId: stripeSession.id,
      platformFeeCents: Math.floor(track.priceCents * 0.20),
      artistPayoutCents: Math.floor(track.priceCents * 0.80),
      status: 'pending',
    })

    return NextResponse.json({ url: stripeSession.url })
  } catch (err: any) {
    console.error('Purchase error:', err)
    return NextResponse.json({ error: err.message || 'Purchase failed' }, { status: 500 })
  }
}
