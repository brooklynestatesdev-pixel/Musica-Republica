import { and, count, desc, eq, getTableColumns } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists, follows, purchases, tideTrackCheckouts, tracks } from '@/lib/db/schema'
import { publicTrack } from '@/lib/media'
import { isEligibleTidePrice, isUuid } from '@/lib/payments'
import { safeWebUrl, SOCIAL_URL_FIELDS } from '@/lib/profile-validation'

// These loaders run on the server. Never cache buyer-specific purchase state.
export async function getPublicArtist(slug: string) {
  const {
    membershipPaymentStatus: _status, membershipReceiptReference: _reference,
    membershipVerifiedBy: _reviewer, membershipVerifiedAt: _reviewedAt, ...publicColumns
  } = getTableColumns(artists)
  const [artist] = await db.select(publicColumns).from(artists).where(eq(artists.slug, slug)).limit(1)
  if (!artist) return null
  for (const field of SOCIAL_URL_FIELDS) {
    if (!safeWebUrl(artist[field])) artist[field] = ''
  }
  const [artistTracks, [{ value: followerCount }]] = await Promise.all([
    db.select().from(tracks).where(and(eq(tracks.artistId, artist.id), eq(tracks.isPublished, true))).orderBy(desc(tracks.createdAt)),
    db.select({ value: count() }).from(follows).where(eq(follows.artistId, artist.id)),
  ])
  return {
    artist: {
      ...artist, historicalFoundingNumber: artist.foundingArtist ? artist.foundingArtistNumber : null,
      foundingArtist: !!artist.verifiedFoundingNumber, foundingArtistNumber: artist.verifiedFoundingNumber,
      followerCount: Number(followerCount),
    },
    tracks: artistTracks.map(publicTrack),
  }
}

export async function getPublicTrack(id: string, buyerUserId?: string) {
  if (!isUuid(id)) return null
  const [track] = await db.select({
    id: tracks.id, title: tracks.title, description: tracks.description, genre: tracks.genre,
    priceCents: tracks.priceCents, currency: tracks.currency, tidePrice: tideTrackCheckouts.amountPence,
    coverUrl: tracks.coverUrl, playCount: tracks.playCount, salesCount: tracks.salesCount,
    isDemo: tracks.isDemo, isPublished: tracks.isPublished, createdAt: tracks.createdAt,
    artist: {
      id: artists.id, artistName: artists.artistName, slug: artists.slug,
      avatarUrl: artists.avatarUrl, genre: artists.genre,
    },
  }).from(tracks).innerJoin(artists, eq(tracks.artistId, artists.id))
    .leftJoin(tideTrackCheckouts, eq(tracks.id, tideTrackCheckouts.trackId))
    .where(and(eq(tracks.id, id), eq(tracks.isPublished, true))).limit(1)
  if (!track) return null
  let isPurchased = false
  if (buyerUserId) {
    const [purchase] = await db.select({ id: purchases.id }).from(purchases).where(and(
      eq(purchases.trackId, id), eq(purchases.buyerUserId, buyerUserId), eq(purchases.status, 'completed'),
    )).limit(1)
    isPurchased = !!purchase
  }
  return {
    ...publicTrack(track), isPurchased,
    checkoutReady: track.currency === 'GBP' && isEligibleTidePrice(track.priceCents) && track.tidePrice === track.priceCents,
  }
}

export async function getPublicTracks(searchParams = new URLSearchParams()) {
  const rows = await db.select({
    id: tracks.id, title: tracks.title, description: tracks.description, genre: tracks.genre,
    priceCents: tracks.priceCents, currency: tracks.currency, coverUrl: tracks.coverUrl,
    playCount: tracks.playCount, salesCount: tracks.salesCount, isDemo: tracks.isDemo,
    featured: tracks.featured, createdAt: tracks.createdAt,
    artist: {
      id: artists.id, artistName: artists.artistName, slug: artists.slug, avatarUrl: artists.avatarUrl,
      country: artists.country, location: artists.location, artistType: artists.artistType,
    },
  }).from(tracks).innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(eq(tracks.isPublished, true)).orderBy(desc(tracks.createdAt))
  let filtered = rows
  const q = searchParams.get('q')?.toLowerCase()
  const genre = searchParams.get('genre')?.toLowerCase()
  const artistId = searchParams.get('artistId')
  if (q) filtered = filtered.filter(r => r.title.toLowerCase().includes(q) || r.artist.artistName.toLowerCase().includes(q))
  if (genre) filtered = filtered.filter(r => r.genre?.toLowerCase() === genre)
  if (artistId) filtered = filtered.filter(r => r.artist.id === artistId)
  for (const field of ['country', 'location', 'artistType'] as const) {
    const value = searchParams.get(field)?.toLowerCase()
    if (value) filtered = filtered.filter(r => r.artist[field]?.toLowerCase().includes(value))
  }
  return [...filtered.filter(t => !t.isDemo), ...filtered.filter(t => t.isDemo).slice(0, 5)].map(publicTrack)
}

export async function getPublicLeaderboard() {
  const rows = await db.select({
    id: tracks.id, title: tracks.title, genre: tracks.genre, priceCents: tracks.priceCents,
    currency: tracks.currency, salesCount: tracks.salesCount, playCount: tracks.playCount,
    coverUrl: tracks.coverUrl, featured: tracks.featured, isDemo: tracks.isDemo, createdAt: tracks.createdAt,
    artist: {
      id: artists.id, artistName: artists.artistName, slug: artists.slug, avatarUrl: artists.avatarUrl,
      totalEarnings: artists.totalEarnings, genre: artists.genre,
    },
  }).from(tracks).innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(eq(tracks.isPublished, true)).orderBy(desc(tracks.salesCount))
  const realRows = rows.filter(r => !r.isDemo)
  type ArtistEntry = typeof rows[number]['artist'] & { trackCount: number; totalSales: number; totalPlays: number }
  const artistMap = new Map<string, ArtistEntry>()
  for (const row of realRows) {
    const a = row.artist
    if (!artistMap.has(a.id)) artistMap.set(a.id, { ...a, trackCount: 0, totalSales: 0, totalPlays: 0 })
    const entry = artistMap.get(a.id)!
    entry.trackCount++
    entry.totalSales += row.salesCount
    entry.totalPlays += row.playCount
  }
  return {
    topTracks: realRows.slice(0, 20).map(publicTrack),
    topNew: [...realRows].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 10).map(publicTrack),
    featured: realRows.filter(r => r.featured).slice(0, 6).map(publicTrack),
    topArtists: [...artistMap.values()].sort((a, b) => b.totalEarnings - a.totalEarnings).slice(0, 10),
  }
}

