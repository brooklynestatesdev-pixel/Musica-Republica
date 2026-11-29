export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { purchases, tracks, artists } from '@/lib/db/schema'
import { eq, desc, and } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { publicTrack } from '@/lib/media'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const rows = await db
    .select({
      purchaseId: purchases.id,
      purchasedAt: purchases.createdAt,
      amountCents: purchases.amountCents,
      currency: purchases.currency,
      demo: purchases.stripePaymentId,
      track: {
        id: tracks.id,
        title: tracks.title,
        genre: tracks.genre,
        description: tracks.description,
        coverUrl: tracks.coverUrl,
        fileUrl: tracks.fileUrl,
        downloadsEnabled: tracks.downloadsEnabled,
        priceCents: tracks.priceCents,
        currency: tracks.currency,
      },
      artist: {
        artistName: artists.artistName,
        slug: artists.slug,
        avatarUrl: artists.avatarUrl,
      },
    })
    .from(purchases)
    .innerJoin(tracks, eq(purchases.trackId, tracks.id))
    .innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(and(
      eq(purchases.buyerUserId, session.user.id),
      eq(purchases.status, 'completed'),
    ))
    .orderBy(desc(purchases.createdAt))

  return NextResponse.json(rows.map(row => ({ ...row, track: { ...publicTrack(row.track), fileUrl: `/api/tracks/${row.track.id}/audio` } })))
}
