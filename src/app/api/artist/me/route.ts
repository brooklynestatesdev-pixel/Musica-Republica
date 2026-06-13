import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists, tracks, referrals, referralCommissions, users } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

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

  // Multi-level referral commissions with triggering user info
  const commissions = await db
    .select({
      id: referralCommissions.id,
      level: referralCommissions.level,
      amountPence: referralCommissions.amountPence,
      currency: referralCommissions.currency,
      status: referralCommissions.status,
      createdAt: referralCommissions.createdAt,
      paidAt: referralCommissions.paidAt,
      triggeringUser: { fullName: users.fullName },
    })
    .from(referralCommissions)
    .leftJoin(users, eq(referralCommissions.triggeringUserId, users.id))
    .where(eq(referralCommissions.recipientArtistId, artist.id))
    .orderBy(desc(referralCommissions.createdAt))

  const totalCommissionsPence = commissions.reduce((s, c) => s + c.amountPence, 0)
  const pendingCommissionsPence = commissions.filter(c => c.status === 'pending').reduce((s, c) => s + c.amountPence, 0)
  const paidCommissionsPence = commissions.filter(c => c.status === 'paid').reduce((s, c) => s + c.amountPence, 0)

  const completedReferrals = myReferrals.filter(r => r.status === 'completed')
  const l1 = commissions.filter(c => c.level === 1).length
  const l2 = commissions.filter(c => c.level === 2).length
  const l3 = commissions.filter(c => c.level === 3).length

  // New referrals in last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const newReferrals = myReferrals.filter(r => new Date(r.createdAt) > thirtyDaysAgo).length

  // Profile completeness
  const completeness = computeCompleteness(artist)

  return NextResponse.json({
    artist,
    tracks: myTracks,
    referrals: myReferrals,
    commissions,
    stats: {
      trackCount: myTracks.length,
      totalPlays: myTracks.reduce((s, t) => s + (t.playCount || 0), 0),
      totalSales: myTracks.reduce((s, t) => s + (t.salesCount || 0), 0),
      totalEarnings: artist.totalEarnings,
      referralCount: completedReferrals.length,
      newReferrals,
      l1Referrals: l1,
      l2Referrals: l2,
      l3Referrals: l3,
      totalCommissionsPence,
      pendingCommissionsPence,
      paidCommissionsPence,
      completeness,
    },
  })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const {
    bio, genre, avatarUrl,
    socialInstagram, socialFacebook, socialTwitter, socialTiktok,
    youtubeUrl, spotifyUrl, appleMusicUrl, websiteUrl,
  } = body

  const updateData: any = {}
  if (bio !== undefined) updateData.bio = bio
  if (genre !== undefined) updateData.genre = genre
  if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl
  if (socialInstagram !== undefined) updateData.socialInstagram = socialInstagram
  if (socialFacebook !== undefined) updateData.socialFacebook = socialFacebook
  if (socialTwitter !== undefined) updateData.socialTwitter = socialTwitter
  if (socialTiktok !== undefined) updateData.socialTiktok = socialTiktok
  if (youtubeUrl !== undefined) updateData.youtubeUrl = youtubeUrl
  if (spotifyUrl !== undefined) updateData.spotifyUrl = spotifyUrl
  if (appleMusicUrl !== undefined) updateData.appleMusicUrl = appleMusicUrl
  if (websiteUrl !== undefined) updateData.websiteUrl = websiteUrl

  const [updated] = await db
    .update(artists)
    .set(updateData)
    .where(eq(artists.userId, session.user.id))
    .returning()

  return NextResponse.json(updated)
}

function computeCompleteness(artist: any): number {
  const checks = [
    !!artist.artistName,
    !!artist.bio && artist.bio.length > 20,
    !!artist.genre,
    !!artist.avatarUrl,
    !!artist.socialInstagram || !!artist.socialFacebook || !!artist.socialTwitter || !!artist.socialTiktok,
    !!artist.youtubeUrl || !!artist.spotifyUrl || !!artist.appleMusicUrl,
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}
