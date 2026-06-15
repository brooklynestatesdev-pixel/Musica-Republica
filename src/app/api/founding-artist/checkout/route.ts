import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, pendingFoundingArtists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

function getBaseUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`
  return 'http://localhost:5000'
}

export async function POST(req: NextRequest) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY
    if (!stripeKey) {
      return NextResponse.json({ error: 'Payment not configured' }, { status: 500 })
    }

    const body = await req.json()
    const { email, password, fullName, artistName, genre, bio, location, musicType, links, referralCode } = body

    if (!email || !password || !fullName || !artistName || !bio) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    // Check email not already a full account
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1)
    if (existing.length > 0) {
      return NextResponse.json({ error: 'An account with this email already exists. Please log in.' }, { status: 409 })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Get referralCode from cookie if not in body
    let finalReferralCode = referralCode || ''
    if (!finalReferralCode) {
      const cookieHeader = req.headers.get('cookie') || ''
      const match = cookieHeader.match(/(?:^|;)\s*mr_ref\s*=\s*([^;]+)/)
      if (match) finalReferralCode = decodeURIComponent(match[1].trim())
    }

    // Create pending record
    const [pending] = await db.insert(pendingFoundingArtists).values({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      artistName,
      genre: genre || '',
      bio: bio || '',
      location: location || '',
      musicType: musicType || '',
      links: links || '',
      referralCode: finalReferralCode,
      status: 'awaiting_payment',
    }).returning()

    // Create Stripe Checkout session
    const stripe = new Stripe(stripeKey, { apiVersion: '2024-06-20' })
    const baseUrl = getBaseUrl()

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      currency: 'gbp',
      line_items: [
        {
          price_data: {
            currency: 'gbp',
            unit_amount: 3000, // £30.00
            product_data: {
              name: 'Musica Republica — Founding Artist',
              description: 'One-time Founding Artist membership fee. Secure your place among the first 1,000 artists.',
              images: [],
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        type: 'founding_artist',
        pendingId: pending.id,
      },
      customer_email: email.toLowerCase(),
      success_url: `${baseUrl}/founding-artists/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/founding-artists?payment=cancelled`,
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // 30 min
    })

    // Store session ID on pending record
    await db.update(pendingFoundingArtists)
      .set({ stripeSessionId: session.id })
      .where(eq(pendingFoundingArtists.id, pending.id))

    return NextResponse.json({ checkoutUrl: session.url })
  } catch (err: any) {
    console.error('[founding-artist/checkout] error:', err)
    return NextResponse.json({ error: err.message || 'Failed to create checkout session' }, { status: 500 })
  }
}
