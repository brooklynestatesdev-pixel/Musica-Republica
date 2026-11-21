export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, artists, referrals, referralCommissions, mailingList, notifications } from '@/lib/db/schema'
import { eq, count } from 'drizzle-orm'
import { toSlug, generateReferralCode } from '@/lib/utils'
import { randomBytes } from 'crypto'
import { sendAdminRegistrationNotification, sendWelcomeEmail } from '@/lib/email'

const FOUNDING_ARTIST_LIMIT = 1000
const COMMISSION_LEVEL_1 = 1500 // £15
const COMMISSION_LEVEL_2 = 500  // £5
const COMMISSION_LEVEL_3 = 200  // £2

function parseCookieHeader(cookieHeader: string, name: string): string {
  const match = cookieHeader.match(new RegExp('(?:^|;)\\s*' + name + '\\s*=\\s*([^;]+)'))
  return match ? decodeURIComponent(match[1].trim()) : ''
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, fullName, role, artistName, genre, bio, foundingArtistApplication, location, musicType, links } = body
    let { referralCode } = body

    // Server-side cookie fallback: if no referralCode in body, read mr_ref cookie from request
    if (!referralCode) {
      const cookieHeader = req.headers.get('cookie') || ''
      const cookieRef = parseCookieHeader(cookieHeader, 'mr_ref')
      if (cookieRef) {
        referralCode = cookieRef
        console.log('[signup] referralCode from cookie:', referralCode)
      }
    } else {
      console.log('[signup] referralCode from body:', referralCode)
    }

    if (!email || !password || !fullName || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    // Public signup cannot create an admin who could approve their own payment.
    if (!['artist', 'fan'].includes(role)) {
      return NextResponse.json({ error: 'Invalid account type.' }, { status: 400 })
    }
    if (role === 'artist' && !artistName?.trim()) {
      return NextResponse.json({ error: 'Artist name required.' }, { status: 400 })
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
        const code = String(referralCode).trim()
        console.log('[signup] looking up referralCode:', code)
        const [l1] = await db.select().from(artists).where(eq(artists.referralCode, code)).limit(1)
        console.log('[signup] L1 artist found:', l1 ? l1.artistName : 'none')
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
        foundingArtistStatus: foundingArtistApplication ? 'pending_review' : '',
      }).returning()

      console.log('[signup] created artist:', artist.artistName, '| referredBy:', referrerArtist?.artistName || 'none')

      // Record referral + create multi-level commissions + send notifications
      if (referrerArtist && referrerArtist.userId !== user.id) {
        const [referral] = await db.insert(referrals).values({
          referrerArtistId: referrerArtist.id,
          referredUserId: user.id,
          referralCode: String(referralCode).trim(),
          status: 'completed',
        }).returning()

        console.log('[signup] referral created, id:', referral.id)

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

          await db.insert(notifications).values({
            recipientUserId: level2Artist.userId,
            type: 'referral',
            message: `✨ ${artistName} joined your referral network! You've earned £5 (Level 2).`,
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

          await db.insert(notifications).values({
            recipientUserId: level3Artist.userId,
            type: 'referral',
            message: `🔗 ${artistName} joined your extended network! You've earned £2 (Level 3).`,
            relatedUrl: '/artist/dashboard/referrals',
          })
        }

        console.log('[signup] commissions + notifications created for referrer:', referrerArtist.artistName)
      }
    } else if (role === 'fan' && referralCode) {
      const code = String(referralCode).trim()
      const [referrerArtist] = await db.select().from(artists).where(eq(artists.referralCode, code)).limit(1)
      if (referrerArtist && referrerArtist.userId !== user.id) {
        await db.insert(referrals).values({
          referrerArtistId: referrerArtist.id,
          referredUserId: user.id,
          referralCode: code,
          status: 'completed',
        })
        await db.insert(notifications).values({
          recipientUserId: referrerArtist.userId,
          type: 'referral',
          message: `👤 ${fullName} joined as a fan through your referral link!`,
          relatedUrl: '/artist/dashboard/referrals',
        })
      }
    }

    // ── Email notifications (fire-and-forget) ──────────────────────────────
    if (role === 'artist') {
      const artistRecord = await db.select().from(artists).where(eq(artists.userId, user.id)).limit(1)
      const artist = artistRecord[0]
      const notifType = foundingArtistApplication ? 'founding_artist' : 'artist'

      Promise.all([
        sendAdminRegistrationNotification({
          type: notifType,
          fullName,
          email: email.toLowerCase(),
          artistName: artistName || fullName,
          genre: genre || undefined,
          location: location || undefined,
          bio: bio || undefined,
          foundingArtistNumber: artist?.foundingArtistNumber ?? undefined,
        }),
        sendWelcomeEmail({
          to: email.toLowerCase(),
          fullName,
          type: notifType,
          artistName: artistName || fullName,
        }),
      ]).catch(err => console.error('[signup] email error:', err))
    } else if (role === 'fan') {
      Promise.all([
        sendAdminRegistrationNotification({
          type: 'fan',
          fullName,
          email: email.toLowerCase(),
        }),
        sendWelcomeEmail({
          to: email.toLowerCase(),
          fullName,
          type: 'fan',
        }),
      ]).catch(err => console.error('[signup] email error:', err))
    }

    // Clear the referral cookie by returning Set-Cookie with Max-Age=0
    const response = NextResponse.json({ success: true, redirect: role === 'artist' ? '/artist/payment' : '/fan/library' })
    response.cookies.set('mr_ref', '', { maxAge: 0, path: '/' })
    return response
  } catch (err: any) {
    console.error('[signup] error:', err)
    return NextResponse.json({ error: err.message || 'Signup failed' }, { status: 500 })
  }
}
