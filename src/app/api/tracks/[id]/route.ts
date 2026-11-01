export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists, purchases } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  const [track] = await db
    .select({
      id: tracks.id,
      title: tracks.title,
      description: tracks.description,
      genre: tracks.genre,
      priceCents: tracks.priceCents,
      fileUrl: tracks.fileUrl,
      coverUrl: tracks.coverUrl,
      playCount: tracks.playCount,
      salesCount: tracks.salesCount,
      isDemo: tracks.isDemo,
      createdAt: tracks.createdAt,
      artist: {
        id: artists.id,
        artistName: artists.artistName,
        slug: artists.slug,
        avatarUrl: artists.avatarUrl,
        genre: artists.genre,
      },
    })
    .from(tracks)
    .innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(eq(tracks.id, id))
    .limit(1)

  if (!track) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await db.update(tracks).set({ playCount: (track.playCount || 0) + 1 }).where(eq(tracks.id, id))

  // Check if current user has purchased this track
  let isPurchased = false
  if (session?.user?.id) {
    const [purchase] = await db
      .select({ id: purchases.id })
      .from(purchases)
      .where(and(
        eq(purchases.trackId, id),
        eq(purchases.buyerUserId, session.user.id),
        eq(purchases.status, 'completed'),
      ))
      .limit(1)
    isPurchased = !!purchase
  }

  return NextResponse.json({ ...track, isPurchased })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [track] = await db.select().from(tracks).where(eq(tracks.id, id)).limit(1)
  if (!track || track.artistId !== session.user.artistId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.delete(tracks).where(eq(tracks.id, id))
  return NextResponse.json({ success: true })
}
