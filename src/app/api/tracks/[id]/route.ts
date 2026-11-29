export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists, tideTrackCheckouts } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isEligibleTidePrice, isUuid } from '@/lib/payments'
import { getArtistAccess, artistAccessError } from '@/lib/artist-access'
import { getPublicTrack } from '@/lib/public-catalog'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid track ID.' }, { status: 400 })
  const session = await getServerSession(authOptions)
  const track = await getPublicTrack(id, session?.user?.id)
  return track ? NextResponse.json(track) : NextResponse.json({ error: 'Not found' }, { status: 404 })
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
