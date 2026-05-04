import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, artists, referrals } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { toSlug, generateReferralCode } from '@/lib/utils'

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

    const [user] = await db.insert(users).values({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      role,
    }).returning()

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

      let referredBy: string | null = null
      if (referralCode) {
        const [referrer] = await db.select().from(artists).where(eq(artists.referralCode, referralCode)).limit(1)
        referredBy = referrer?.id ?? null
      }

      const [artist] = await db.insert(artists).values({
        userId: user.id,
        artistName,
        slug,
        bio: bio || '',
        genre: genre || '',
        referralCode: myReferralCode,
        referredBy: referredBy ?? undefined,
      }).returning()

      if (referredBy) {
        await db.insert(referrals).values({
          referrerArtistId: referredBy,
          referredUserId: user.id,
          referralCode,
          status: 'completed',
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Signup error:', err)
    return NextResponse.json({ error: err.message || 'Signup failed' }, { status: 500 })
  }
}
