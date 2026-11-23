export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists, purchases, tideTrackCheckouts } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isEligibleTidePrice, isUuid } from '@/lib/payments'
import { getArtistAccess, artistAccessError } from '@/lib/artist-access'
import { publicTrack } from '@/lib/media'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid track ID.' }, { status: 400 })
  const session = await getServerSession(authOptions)

  const [track] = await db
    .select({
      id: tracks.id,
      title: tracks.title,
      description: tracks.description,
      genre: tracks.genre,
      priceCents: tracks.priceCents,
      currency: tracks.currency,
      tidePrice: tideTrackCheckouts.amountPence,
      fileUrl: tracks.fileUrl,
      coverUrl: tracks.coverUrl,
      playCount: tracks.playCount,
      salesCount: tracks.salesCount,
      isDemo: tracks.isDemo,
      isPublished: tracks.isPublished,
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
    .leftJoin(tideTrackCheckouts, eq(tracks.id, tideTrackCheckouts.trackId))
    .where(eq(tracks.id, id))
    .limit(1)

  if (!track?.isPublished) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  // Fetching a page is not an audible play. Preserve historical counters but
  // never inflate them on metadata reads.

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

  return NextResponse.json({ ...publicTrack(track), isPurchased, checkoutReady: track.currency === 'GBP' &&
    isEligibleTidePrice(track.priceCents) && track.tidePrice === track.priceCents })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const user = access.user!
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid track ID.' }, { status: 400 })
  let body
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  if (body.currency !== 'GBP' || !isEligibleTidePrice(body.priceCents)) {
    return NextResponse.json({ error: 'Set a GBP price between £5 and £3,000.' }, { status: 400 })
  }
  const result = await db.transaction(async tx => {
    const [track] = await tx.select().from(tracks).where(eq(tracks.id, id)).for('update')
    if (!track) return null
    const [owner] = await tx.select().from(artists).where(and(eq(artists.id, track.artistId), eq(artists.userId, user.id)))
    if (!owner || track.isDemo) return null
    if (track.priceCents !== body.priceCents || track.currency !== 'GBP') {
      await tx.delete(tideTrackCheckouts).where(eq(tideTrackCheckouts.trackId, id))
      await tx.update(tracks).set({ priceCents: body.priceCents, currency: 'GBP' }).where(eq(tracks.id, id))
    }
    return true
  })
  return result ? NextResponse.json({ success: true }) : NextResponse.json({ error: 'Track not found or not owned by you.' }, { status: 403 })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid track ID.' }, { status: 400 })

  const [track] = await db.select().from(tracks).where(eq(tracks.id, id)).limit(1)
  if (!track || track.artistId !== access.artist!.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.delete(tracks).where(eq(tracks.id, id))
  return NextResponse.json({ success: true })
}
