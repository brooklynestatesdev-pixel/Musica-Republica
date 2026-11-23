export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { users, artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { toSlug, generateReferralCode } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id as string
    if (!userId) {
      return NextResponse.json({ error: 'Session missing user id' }, { status: 401 })
    }

    const body = await req.json()
    const { role, fullName, artistName, genre, bio } = body

    if (!role || !['artist', 'fan'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }
    if (typeof fullName !== 'string' || !fullName.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 })
    }
    if (typeof fullName !== 'string' || fullName.length > 120 ||
      (role === 'artist' && (typeof artistName !== 'string' || !artistName.trim() || artistName.length > 120))) {
      return NextResponse.json({ error: 'Provide a valid name and artist name before saving.' }, { status: 400 })
    }

    await db.update(users)
      .set({ role, fullName: fullName.trim(), needsProfileComplete: false })
      .where(eq(users.id, userId))

    let artistId: string | undefined
    let artistSlug: string | undefined

    if (role === 'artist') {
      if (!artistName?.trim()) {
        return NextResponse.json({ error: 'Artist name is required' }, { status: 400 })
      }

      const [existingArtist] = await db.select().from(artists).where(eq(artists.userId, userId)).limit(1)

      if (existingArtist) {
        artistId = existingArtist.id
        artistSlug = existingArtist.slug
      } else {
        const rawSlug = toSlug(artistName.trim()) || `artist-${Date.now()}`
        let slug = rawSlug
        let suffix = 1
        while (true) {
          const [conflict] = await db.select().from(artists).where(eq(artists.slug, slug)).limit(1)
          if (!conflict) break
          slug = `${rawSlug}-${suffix++}`
        }

        const referralCode = generateReferralCode(slug)

        const [newArtist] = await db.insert(artists).values({
          userId,
          artistName: artistName.trim(),
          slug,
          bio: bio?.trim() || '',
          genre: genre || '',
          referralCode,
        }).returning()

        artistId = newArtist.id
        artistSlug = newArtist.slug
      }
    }

    return NextResponse.json({ success: true, artistId, artistSlug, redirect: role === 'artist' ? '/artist/dashboard' : '/fan/library' })
  } catch (err: any) {
    console.error('[complete-profile]', err)
    return NextResponse.json({ error: err.message || 'Failed to save profile' }, { status: 500 })
  }
}
