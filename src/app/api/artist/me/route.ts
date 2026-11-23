import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists, tracks, referrals, referralCommissions, users, follows, purchases } from '@/lib/db/schema'
import { eq, desc, count, and, sum, sql } from 'drizzle-orm'
import { notifyFollowers } from '@/lib/notifyFollowers'
import { getArtistAccess, artistAccessError, memberFeatureError } from '@/lib/artist-access'
import { SOCIAL_URL_FIELDS, safeWebUrl } from '@/lib/profile-validation'
import { pool } from '@/lib/db'
import { blobId } from '@/lib/media'

export const dynamic = 'force-dynamic'

export async function GET() {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const artist = access.artist!

  const myTracks = await db
    .select()
    .from(tracks)
    .where(eq(tracks.artistId, artist.id))
    .orderBy(desc(tracks.createdAt))

  const gbpSales = await db.select({ trackId: purchases.trackId, earnings: sum(purchases.artistPayoutCents) })
    .from(purchases).innerJoin(tracks, eq(purchases.trackId, tracks.id))
    .where(and(eq(tracks.artistId, artist.id), eq(purchases.currency, 'GBP'), eq(purchases.status, 'completed')))
    .groupBy(purchases.trackId)
  const totalEarningsGbp = gbpSales.reduce((total, row) => total + Number(row.earnings || 0), 0)

  const myReferrals = await db
    .select({
      id: referrals.id,
      status: referrals.status,
      createdAt: referrals.createdAt,
      referredUser: { fullName: sql<string>`'Referred account'`, email: sql<string>`''` },
    })
    .from(referrals)
    .leftJoin(users, eq(referrals.referredUserId, users.id))
    .where(eq(referrals.referrerArtistId, artist.id))
    .orderBy(desc(referrals.createdAt))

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

  // Followers
  const followerRows = await db
    .select({
      id: follows.id,
      fanUserId: follows.fanUserId,
      followedAt: follows.createdAt,
      fullName: users.fullName,
      email: users.email,
    })
    .from(follows)
    .leftJoin(users, eq(follows.fanUserId, users.id))
    .where(eq(follows.artistId, artist.id))
    .orderBy(desc(follows.createdAt))
    .limit(50)

  const [{ value: followerCount }] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.artistId, artist.id))

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const newFollowers = followerRows.filter(f => new Date(f.followedAt) > thirtyDaysAgo).length

  // Referral stats
  const totalCommissionsPence = commissions.reduce((s, c) => s + c.amountPence, 0)
  const pendingCommissionsPence = commissions.filter(c => c.status === 'pending').reduce((s, c) => s + c.amountPence, 0)
  const paidCommissionsPence = commissions.filter(c => c.status === 'paid').reduce((s, c) => s + c.amountPence, 0)

  const completedReferrals = myReferrals.filter(r => r.status === 'completed')
  const l1 = commissions.filter(c => c.level === 1).length
  const l2 = commissions.filter(c => c.level === 2).length
  const l3 = commissions.filter(c => c.level === 3).length

  const newReferrals = myReferrals.filter(r => new Date(r.createdAt) > thirtyDaysAgo).length

  const completeness = computeCompleteness(artist)

  return NextResponse.json({
    artist: { ...artist, legacyFoundingClaim: artist.foundingArtist, legacyFoundingNumber: artist.foundingArtistNumber,
      foundingArtist: !!artist.verifiedFoundingNumber, foundingArtistNumber: artist.verifiedFoundingNumber },
    tracks: myTracks.map(track => ({ ...track, verifiedGbpEarnings: Number(gbpSales.find(s => s.trackId === track.id)?.earnings || 0) })),
    referrals: myReferrals,
    commissions,
    followers: followerRows,
    stats: {
      trackCount: myTracks.length,
      totalPlays: myTracks.reduce((s, t) => s + (t.playCount || 0), 0),
      totalSales: myTracks.reduce((s, t) => s + (t.salesCount || 0), 0),
      totalEarnings: artist.totalEarnings,
      totalEarningsGbp,
      referralCount: myReferrals.length,
      newReferrals,
      l1Referrals: l1,
      l2Referrals: l2,
      l3Referrals: l3,
      totalCommissionsPence,
      pendingCommissionsPence,
      paidCommissionsPence,
      followerCount: Number(followerCount),
      newFollowers,
      completeness,
    },
  })
}

export async function PATCH(req: NextRequest) {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const restricted = await memberFeatureError(access.artist!.id, 'profile')
  if (restricted) return restricted
  const artist = access.artist!

  const body = await req.json()
  for (const field of SOCIAL_URL_FIELDS) {
    if (body[field] !== undefined && !safeWebUrl(body[field])) return NextResponse.json({ error: `Use a valid http(s) URL for ${field}, or leave it empty to remove it.` }, { status: 400 })
  }
  for (const field of ['avatarUrl', 'bannerUrl']) {
    if (body[field] !== undefined && body[field] !== '') {
      const id = blobId(body[field])
      if (id) {
        const image = await pool.query("SELECT id FROM file_blobs WHERE id=$1 AND mime_type IN ('image/png','image/jpeg','image/webp','image/gif')", [id])
        if (!image.rows.length) return NextResponse.json({ error: 'Choose a valid profile image upload.' }, { status: 400 })
      } else if (!safeWebUrl(body[field])) return NextResponse.json({ error: 'Use a valid image URL or upload an image.' }, { status: 400 })
    }
  }
  const {
    bio, genre, avatarUrl,
    socialInstagram, socialFacebook, socialTwitter, socialTiktok,
    youtubeUrl, spotifyUrl, appleMusicUrl, websiteUrl,
    soundcloudUrl, bandcampUrl, patreonUrl, discordUrl,
    twitchUrl, mixcloudUrl, beatportUrl, reverbnationUrl,
  } = body

  const updateData: any = {}
  for (const [field, max] of [['artistName', 120], ['location', 120], ['country', 80], ['bannerUrl', 2048]] as const) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== 'string' || body[field].length > max || (field === 'artistName' && !body[field].trim())) return NextResponse.json({ error: `Invalid ${field}.` }, { status: 400 })
      updateData[field] = body[field].trim()
    }
  }
  if (body.artistType !== undefined) {
    if (!['independent', 'ai-assisted'].includes(body.artistType)) return NextResponse.json({ error: 'Choose independent or AI-assisted.' }, { status: 400 })
    updateData.artistType = body.artistType
  }
  if (body.bio !== undefined && (typeof body.bio !== 'string' || body.bio.length > 5000)) return NextResponse.json({ error: 'Biography must be 5,000 characters or fewer.' }, { status: 400 })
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
  if (soundcloudUrl !== undefined) updateData.soundcloudUrl = soundcloudUrl
  if (bandcampUrl !== undefined) updateData.bandcampUrl = bandcampUrl
  if (patreonUrl !== undefined) updateData.patreonUrl = patreonUrl
  if (discordUrl !== undefined) updateData.discordUrl = discordUrl
  if (twitchUrl !== undefined) updateData.twitchUrl = twitchUrl
  if (mixcloudUrl !== undefined) updateData.mixcloudUrl = mixcloudUrl
  if (beatportUrl !== undefined) updateData.beatportUrl = beatportUrl
  if (reverbnationUrl !== undefined) updateData.reverbnationUrl = reverbnationUrl

  const [updated] = await db
    .update(artists)
    .set(updateData)
    .where(eq(artists.id, artist.id))
    .returning()

  // Notify followers of profile update (fire-and-forget)
  if (Object.keys(updateData).length > 0) {
    notifyFollowers(
      artist.id,
      'profile_update',
      `✨ ${artist.artistName} updated their profile.`,
      `/artist/${artist.slug}`
    ).catch(() => {})
  }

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
