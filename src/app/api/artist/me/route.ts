import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists, tracks, purchases, referrals, users } from '@/lib/db/schema'
import { eq, desc, count, sum } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [artist] = await db.select().from(artists).where(eq(artists.userId, session.user.id)).limit(1)
  if (!artist) return NextResponse.json({ error: 'Artist not found' }, { status: 404 })

  const myTracks = await db
    .select()
    .from(tracks)
    .where(eq(tracks.artistId, artist.id))
    .orderBy(desc(tracks.createdAt))

  const myReferrals = await db
    .select({
      id: referrals.id,
      status: referrals.status,
      createdAt: referrals.createdAt,
      referredUser: { fullName: users.fullName, email: users.email },
    })
    .from(referrals)
    .leftJoin(users, eq(referrals.referredUserId, users.id))
    .where(eq(referrals.referrerArtistId, artist.id))
    .orderBy(desc(referrals.createdAt))

  const completedReferrals = myReferrals.filter(r => r.status === 'completed').length

  return NextResponse.json({
    artist,
    tracks: myTracks,
    referrals: myReferrals,
    stats: {
      trackCount: myTracks.length,
      totalPlays: myTracks.reduce((s, t) => s + (t.playCount || 0), 0),
      totalSales: myTracks.reduce((s, t) => s + (t.salesCount || 0), 0),
      totalEarnings: artist.totalEarnings,
      referralCount: completedReferrals,
    },
  })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { bio, genre, avatarUrl } = body

  const [updated] = await db
    .update(artists)
    .set({ bio, genre, avatarUrl })
    .where(eq(artists.userId, session.user.id))
    .returning()

  return NextResponse.json(updated)
}
