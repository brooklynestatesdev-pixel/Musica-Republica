export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { users, artists, tracks, purchases, referrals } from '@/lib/db/schema'
import { eq, desc, count, sum } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json()
  const { trackId, isDemo } = body
  if (!trackId || typeof isDemo !== 'boolean') {
    return NextResponse.json({ error: 'trackId and isDemo required' }, { status: 400 })
  }
  await db.update(tracks).set({ isDemo }).where(eq(tracks.id, trackId))
  return NextResponse.json({ ok: true })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [allUsers, allArtists, allTracks, allPurchases, allReferrals] = await Promise.all([
    db.select({ id: users.id, fullName: users.fullName, email: users.email, role: users.role, createdAt: users.createdAt })
      .from(users).orderBy(desc(users.createdAt)),
    db.select({ id: artists.id, artistName: artists.artistName, slug: artists.slug, genre: artists.genre, totalEarnings: artists.totalEarnings, createdAt: artists.createdAt })
      .from(artists).orderBy(desc(artists.createdAt)),
    db.select({
      id: tracks.id, title: tracks.title, genre: tracks.genre, priceCents: tracks.priceCents, currency: tracks.currency,
      salesCount: tracks.salesCount, playCount: tracks.playCount, isPublished: tracks.isPublished,
      featured: tracks.featured, isDemo: tracks.isDemo, coverUrl: tracks.coverUrl, createdAt: tracks.createdAt,
      artistId: tracks.artistId,
    }).from(tracks).orderBy(desc(tracks.createdAt)),
    db.select({
      id: purchases.id, amountCents: purchases.amountCents, status: purchases.status, currency: purchases.currency,
      buyerEmail: purchases.buyerEmail, createdAt: purchases.createdAt,
      trackId: purchases.trackId,
    }).from(purchases).orderBy(desc(purchases.createdAt)),
    db.select({ id: referrals.id, status: referrals.status, referralCode: referrals.referralCode, createdAt: referrals.createdAt })
      .from(referrals).orderBy(desc(referrals.createdAt)),
  ])

  const completedPurchases = allPurchases.filter(p => p.status === 'completed')
  const totalRevenue = completedPurchases.filter(p => p.currency === 'USD').reduce((s, p) => s + p.amountCents, 0)
  const platformRevenue = Math.floor(totalRevenue * 0.2) // 20% platform cut

  return NextResponse.json({
    stats: {
      totalUsers: allUsers.length,
      totalArtists: allArtists.length,
      totalFans: allUsers.filter(u => u.role === 'fan').length,
      totalTracks: allTracks.length,
      totalSales: completedPurchases.length,
      totalRevenue,
      platformRevenue,
      totalReferrals: allReferrals.length,
    },
    users: allUsers.slice(0, 100),
    artists: allArtists.slice(0, 100),
    tracks: allTracks.slice(0, 100),
    purchases: allPurchases.slice(0, 100),
    referrals: allReferrals.slice(0, 100),
  })
}
