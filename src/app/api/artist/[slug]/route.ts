import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists, tracks, follows } from '@/lib/db/schema'
import { eq, desc, count, getTableColumns } from 'drizzle-orm'
import { publicTrack } from '@/lib/media'
import { SOCIAL_URL_FIELDS, safeWebUrl } from '@/lib/profile-validation'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  // Payment references and verification identities must never enter public profiles.
  const {
    membershipPaymentStatus: _status, membershipReceiptReference: _reference,
    membershipVerifiedBy: _reviewer, membershipVerifiedAt: _reviewedAt, ...publicColumns
  } = getTableColumns(artists)
  const [artist] = await db
    .select(publicColumns)
    .from(artists)
    .where(eq(artists.slug, slug))
    .limit(1)

  if (!artist) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  for (const field of SOCIAL_URL_FIELDS) {
    if (!safeWebUrl((artist as any)[field])) (artist as any)[field] = ''
  }

  const artistTracks = await db
    .select()
    .from(tracks)
    .where(eq(tracks.artistId, artist.id))
    .orderBy(desc(tracks.createdAt))

  const [{ value: followerCount }] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.artistId, artist.id))

  return NextResponse.json({
    artist: { ...artist, historicalFoundingNumber: artist.foundingArtist ? artist.foundingArtistNumber : null,
      foundingArtist: !!artist.verifiedFoundingNumber, foundingArtistNumber: artist.verifiedFoundingNumber, followerCount: Number(followerCount) },
    tracks: artistTracks.filter(t => t.isPublished).map(publicTrack),
  })
}
