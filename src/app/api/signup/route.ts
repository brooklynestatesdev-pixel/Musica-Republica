import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, artists, referrals, referralCommissions, mailingList, notifications } from '@/lib/db/schema'
import { eq, count } from 'drizzle-orm'
import { toSlug, generateReferralCode } from '@/lib/utils'
import { randomBytes } from 'crypto'

const FOUNDING_ARTIST_LIMIT = 1000
const COMMISSION_LEVEL_1 = 1500 // £15
const COMMISSION_LEVEL_2 = 500  // £5
const COMMISSION_LEVEL_3 = 200  // £2

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, fullName, role, artistName, genre, bio, referralCode } = body

    if (!email || !password || !fullName || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1)
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const unsubToken = randomBytes(20).toString('hex')

    const [user] = await db.insert(users).values({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      role,
    }).returning()

    // Capture into mailing list
    await db.insert(mailingList).values({
      userId: user.id,
      email: email.toLowerCase(),
      userType: role,
      source: 'signup',
      unsubscribeToken: unsubToken,
    }).onConflictDoNothing()

    if (role === 'artist') {
      if (!artistName) {
        return NextResponse.json({ error: 'Artist name required' }, { status: 400 })
      }

      const rawSlug = toSlug(artistName) || `artist-${Date.now()}`
      let slug = rawSlug
      let suffix = 1
      while (true) {
        const existing = await db.select().from(artists).where(eq(artists.slug, slug)).limit(1)
        if (existing.length === 0) break
        slug = `${rawSlug}-${suffix++}`
      }

      const myReferralCode = generateReferralCode(slug)

      // Determine founding artist status (first 1000)
      const [{ value: artistCount }] = await db.select({ value: count() }).from(artists)
      const currentCount = Number(artistCount)
      const isFoundingArtist = currentCount < FOUNDING_ARTIST_LIMIT
      const foundingNumber = isFoundingArtist ? currentCount + 1 : undefined

      // Resolve referral chain (up to 3 levels)
      let referrerArtist: any = null
      let level2Artist: any = null
      let level3Artist: any = null

      if (referralCode) {
        const [l1] = await db.select().from(artists).where(eq(artists.referralCode, referralCode)).limit(1)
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
        artistName,
        slug,
        bio: bio || '',
        genre: genre || '',
        referralCode: myReferralCode,
        referredBy: referrerArtist?.id ?? undefined,
        foundingArtist: isFoundingArtist,
        foundingArtistNumber: foundingNumber,
      }).returning()

      // Record referral + create multi-level commissions + send notifications
      if (referrerArtist && referrerArtist.userId !== user.id) {
        const [referral] = await db.insert(referrals).values({
          referrerArtistId: referrerArtist.id,
          referredUserId: user.id,
          referralCode,
          status: 'completed',
        }).returning()

        // Level 1 commission — £15
        await db.insert(referralCommissions).values({
          referralId: referral.id,
          recipientArtistId: referrerArtist.id,
          triggeringUserId: user.id,
          level: 1,
          amountPence: COMMISSION_LEVEL_1,
          currency: 'GBP',
          status: 'pending',
        })

        // Notify L1 referrer
        await db.insert(notifications).values({
          recipientUserId: referrerArtist.userId,
          type: 'referral',
          message: `🎉 ${artistName} joined through your referral link! You've earned £15.`,
          relatedUrl: '/artist/dashboard/referrals',
        })

        // Level 2 commission — £5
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

          // Notify L2 referrer
          await db.insert(notifications).values({
            recipientUserId: level2Artist.userId,
            type: 'referral',
            message: `✨ ${artistName} joined through your referral network! You've earned £5 (Level 2).`,
            relatedUrl: '/artist/dashboard/referrals',
          })
        }

        // Level 3 commission — £2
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

          // Notify L3 referrer
          await db.insert(notifications).values({
            recipientUserId: level3Artist.userId,
            type: 'referral',
            message: `🔗 ${artistName} joined your extended referral network! You've earned £2 (Level 3).`,
            relatedUrl: '/artist/dashboard/referrals',
          })
        }
      }
    } else if (role === 'fan' && referralCode) {
      // Track fan referral (no commission — for attribution tracking only)
      const [referrerArtist] = await db.select().from(artists).where(eq(artists.referralCode, referralCode)).limit(1)
      if (referrerArtist && referrerArtist.userId !== user.id) {
        await db.insert(referrals).values({
          referrerArtistId: referrerArtist.id,
          referredUserId: user.id,
          referralCode,
          status: 'completed',
        })
        // Notify artist that a fan joined through their link
        await db.insert(notifications).values({
          recipientUserId: referrerArtist.userId,
          type: 'referral',
          message: `👤 ${fullName} joined as a fan through your referral link!`,
          relatedUrl: '/artist/dashboard/referrals',
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Signup error:', err)
    return NextResponse.json({ error: err.message || 'Signup failed' }, { status: 500 })
  }
}
