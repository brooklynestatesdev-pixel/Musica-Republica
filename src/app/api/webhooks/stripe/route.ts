import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { purchases, tracks, artists, users, referrals, referralCommissions, notifications, mailingList, pendingFoundingArtists } from '@/lib/db/schema'
import { eq, count, sql } from 'drizzle-orm'
import { toSlug, generateReferralCode } from '@/lib/utils'
import { randomBytes } from 'crypto'
import { sendAdminRegistrationNotification, sendWelcomeEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

const FOUNDING_ARTIST_LIMIT = 1000
const COMMISSION_LEVEL_1 = 1500 // £15
const COMMISSION_LEVEL_2 = 500  // £5
const COMMISSION_LEVEL_3 = 200  // £2

async function handleFoundingArtistPayment(session: Stripe.Checkout.Session) {
  const { pendingId } = session.metadata ?? {}
  if (!pendingId) {
    console.error('[webhook/founding_artist] missing pendingId in metadata', session.id)
    return
  }

  const [pending] = await db
    .select()
    .from(pendingFoundingArtists)
    .where(eq(pendingFoundingArtists.id, pendingId))
    .limit(1)

  if (!pending) {
    console.error('[webhook/founding_artist] pending record not found:', pendingId)
    return
  }

  if (pending.status === 'completed') {
    console.log('[webhook/founding_artist] already completed, skipping:', pendingId)
    return
  }

  // Check email not already taken (idempotency guard)
  const existing = await db.select().from(users).where(eq(users.email, pending.email)).limit(1)
  if (existing.length > 0) {
    console.log('[webhook/founding_artist] user already exists:', pending.email)
    return
  }

  // ── Create user ─────────────────────────────────────────────────────────
  const unsubToken = randomBytes(20).toString('hex')
  const [user] = await db.insert(users).values({
    email: pending.email,
    passwordHash: pending.passwordHash,
    fullName: pending.fullName,
    role: 'artist',
  }).returning()

  await db.insert(mailingList).values({
    userId: user.id,
    email: pending.email,
    userType: 'artist',
    source: 'founding_artist',
    unsubscribeToken: unsubToken,
  }).onConflictDoNothing()

  // ── Create artist profile ────────────────────────────────────────────────
  const rawSlug = toSlug(pending.artistName) || `artist-${Date.now()}`
  let slug = rawSlug
  let suffix = 1
  while (true) {
    const [ex] = await db.select().from(artists).where(eq(artists.slug, slug)).limit(1)
    if (!ex) break
    slug = `${rawSlug}-${suffix++}`
  }

  const myReferralCode = generateReferralCode(slug)

  const [{ value: artistCount }] = await db.select({ value: count() }).from(artists)
  const currentCount = Number(artistCount)
  const isFoundingArtist = currentCount < FOUNDING_ARTIST_LIMIT
  const foundingNumber = isFoundingArtist ? currentCount + 1 : undefined

  // Resolve up-to-3-level referral chain
  let referrerArtist: any = null
  let level2Artist: any = null
  let level3Artist: any = null

  if (pending.referralCode) {
    const code = pending.referralCode.trim()
    const [l1] = await db.select().from(artists).where(eq(artists.referralCode, code)).limit(1)
    if (l1) {
      referrerArtist = l1
      if (l1.referredBy) {
        const [l2] = await db.select().from(artists).where(eq(artists.id, l1.referredBy)).limit(1)
        if (l2) {
          level2Artist = l2
          if (l2.referredBy) {
            const [l3] = await db.select().from(artists).where(eq(artists.id, l2.referredBy)).limit(1)
            if (l3) level3Artist = l3
          }
        }
      }
    }
  }

  const [artist] = await db.insert(artists).values({
    userId: user.id,
    artistName: pending.artistName,
    slug,
    bio: pending.bio || '',
    genre: pending.genre || '',
    referralCode: myReferralCode,
    referredBy: referrerArtist?.id ?? undefined,
    foundingArtist: isFoundingArtist,
    foundingArtistNumber: foundingNumber,
    foundingArtistStatus: 'pending_review',
  }).returning()

  console.log('[webhook/founding_artist] created artist:', artist.artistName, 'FA#', foundingNumber)

  // ── Referral + commissions (only on paid FA signup) ──────────────────────
  if (referrerArtist && referrerArtist.userId !== user.id) {
    const [referral] = await db.insert(referrals).values({
      referrerArtistId: referrerArtist.id,
      referredUserId: user.id,
      referralCode: pending.referralCode!.trim(),
      status: 'completed',
    }).returning()

    await db.insert(referralCommissions).values({
      referralId: referral.id,
      recipientArtistId: referrerArtist.id,
      triggeringUserId: user.id,
      level: 1,
      amountPence: COMMISSION_LEVEL_1,
      currency: 'GBP',
      status: 'pending',
    })
    await db.insert(notifications).values({
      recipientUserId: referrerArtist.userId,
      type: 'referral',
      message: `🎉 ${pending.artistName} joined as a Founding Artist through your referral link! You've earned £15.`,
      relatedUrl: '/artist/dashboard/referrals',
    })

    if (level2Artist && level2Artist.userId !== user.id) {
      await db.insert(referralCommissions).values({
        referralId: referral.id,
        recipientArtistId: level2Artist.id,
        triggeringUserId: user.id,
        level: 2,
        amountPence: COMMISSION_LEVEL_2,
        currency: 'GBP',
        status: 'pending',
      })
      await db.insert(notifications).values({
        recipientUserId: level2Artist.userId,
        type: 'referral',
        message: `✨ ${pending.artistName} joined your referral network as a Founding Artist! You've earned £5 (Level 2).`,
        relatedUrl: '/artist/dashboard/referrals',
      })
    }

    if (level3Artist && level3Artist.userId !== user.id) {
      await db.insert(referralCommissions).values({
        referralId: referral.id,
        recipientArtistId: level3Artist.id,
        triggeringUserId: user.id,
        level: 3,
        amountPence: COMMISSION_LEVEL_3,
        currency: 'GBP',
        status: 'pending',
      })
      await db.insert(notifications).values({
        recipientUserId: level3Artist.userId,
        type: 'referral',
        message: `🔗 ${pending.artistName} joined your extended network as a Founding Artist! You've earned £2 (Level 3).`,
        relatedUrl: '/artist/dashboard/referrals',
      })
    }
  }

  // ── Generate one-time auto-login token (20 min) ──────────────────────────
  const autoLoginToken = randomBytes(32).toString('hex')
  const autoLoginTokenExpiry = new Date(Date.now() + 20 * 60 * 1000)

  await db.update(pendingFoundingArtists)
    .set({
      status: 'completed',
      autoLoginToken,
      autoLoginTokenExpiry,
    })
    .where(eq(pendingFoundingArtists.id, pendingId))

  // ── Emails (fire-and-forget) ─────────────────────────────────────────────
  const paymentIntentId = typeof session.payment_intent === 'string'
    ? session.payment_intent
    : session.payment_intent?.id || session.id

  Promise.all([
    sendAdminRegistrationNotification({
      type: 'founding_artist',
      fullName: pending.fullName,
      email: pending.email,
      artistName: pending.artistName,
      genre: pending.genre || undefined,
      location: pending.location || undefined,
      bio: pending.bio || undefined,
      foundingArtistNumber: foundingNumber,
    }),
    sendWelcomeEmail({
      to: pending.email,
      fullName: pending.fullName,
      type: 'founding_artist',
      artistName: pending.artistName,
    }),
  ]).catch(err => console.error('[webhook/founding_artist] email error:', err))

  console.log('[webhook/founding_artist] complete for', pending.email, '— payment:', paymentIntentId)
}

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
      console.warn('Webhook received without signature verification — set STRIPE_WEBHOOK_SECRET in production')
      event = JSON.parse(body) as Stripe.Event
    }
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    // ── Founding Artist payment ──────────────────────────────────────────
    if (session.metadata?.type === 'founding_artist') {
      await handleFoundingArtistPayment(session)
      return NextResponse.json({ received: true })
    }

    // ── Track purchase ───────────────────────────────────────────────────
    const { trackId, buyerUserId, buyerEmail } = session.metadata ?? {}

    if (!trackId) {
      console.error('Webhook: missing trackId in session metadata', session.id)
      return NextResponse.json({ received: true })
    }

    const customerEmail = session.customer_details?.email || buyerEmail || ''
    const paymentIntentId = typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id || ''

    await db.update(purchases)
      .set({
        status: 'completed',
        buyerEmail: customerEmail,
        stripePaymentId: paymentIntentId,
        ...(buyerUserId ? { buyerUserId } : {}),
      })
      .where(eq(purchases.stripeSessionId, session.id))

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

    if (session.metadata?.type === 'founding_artist' && session.metadata?.pendingId) {
      await db.update(pendingFoundingArtists)
        .set({ status: 'failed' })
        .where(eq(pendingFoundingArtists.id, session.metadata.pendingId))
    } else {
      await db.update(purchases)
        .set({ status: 'expired' })
        .where(eq(purchases.stripeSessionId, session.id))
    }
  }

  return NextResponse.json({ received: true })
}
