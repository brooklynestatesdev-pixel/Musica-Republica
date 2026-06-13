import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { follows, artists, users } from '@/lib/db/schema'
import { eq, and, count, desc } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const artistId = searchParams.get('artistId')
  if (!artistId) return NextResponse.json({ error: 'artistId required' }, { status: 400 })

  const session = await getServerSession(authOptions)

  const [{ value: followerCount }] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.artistId, artistId))

  let isFollowing = false
  if (session) {
    const existing = await db
      .select()
      .from(follows)
      .where(and(eq(follows.fanUserId, session.user.id), eq(follows.artistId, artistId)))
      .limit(1)
    isFollowing = existing.length > 0
  }

  return NextResponse.json({ followerCount: Number(followerCount), isFollowing })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Login required to follow artists', loginRequired: true }, { status: 401 })
  }

  const body = await req.json()
  const { artistId } = body
  if (!artistId) return NextResponse.json({ error: 'artistId required' }, { status: 400 })

  const [artist] = await db.select().from(artists).where(eq(artists.id, artistId)).limit(1)
  if (!artist) return NextResponse.json({ error: 'Artist not found' }, { status: 404 })
  if (artist.userId === session.user.id) {
    return NextResponse.json({ error: 'You cannot follow your own profile' }, { status: 400 })
  }

  const existing = await db
    .select()
    .from(follows)
    .where(and(eq(follows.fanUserId, session.user.id), eq(follows.artistId, artistId)))
    .limit(1)

  if (existing.length > 0) {
    await db.delete(follows).where(
      and(eq(follows.fanUserId, session.user.id), eq(follows.artistId, artistId))
    )
    const [{ value: followerCount }] = await db
      .select({ value: count() })
      .from(follows)
      .where(eq(follows.artistId, artistId))
    return NextResponse.json({ following: false, followerCount: Number(followerCount) })
  } else {
    await db.insert(follows).values({ fanUserId: session.user.id, artistId }).onConflictDoNothing()
    const [{ value: followerCount }] = await db
      .select({ value: count() })
      .from(follows)
      .where(eq(follows.artistId, artistId))
    return NextResponse.json({ following: true, followerCount: Number(followerCount) })
  }
}
