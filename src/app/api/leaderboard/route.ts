export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { publicTrack } from '@/lib/media'

export async function GET() {
  const rows = await db
    .select({
      id: tracks.id,
      title: tracks.title,
      genre: tracks.genre,
      priceCents: tracks.priceCents,
      currency: tracks.currency,
      salesCount: tracks.salesCount,
      playCount: tracks.playCount,
      coverUrl: tracks.coverUrl,
      fileUrl: tracks.fileUrl,
      featured: tracks.featured,
      isDemo: tracks.isDemo,
      createdAt: tracks.createdAt,
      artist: {
        id: artists.id,
        artistName: artists.artistName,
        slug: artists.slug,
        avatarUrl: artists.avatarUrl,
        totalEarnings: artists.totalEarnings,
        genre: artists.genre,
      },
    })
    .from(tracks)
    .innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(eq(tracks.isPublished, true))
    .orderBy(desc(tracks.salesCount))

  const realRows = rows.filter(r => !r.isDemo)
  const topTracks = realRows.slice(0, 20)
  const topNew = [...realRows].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10)
  const featured = realRows.filter(r => r.featured).slice(0, 6)

  // Build artist leaderboard
  const artistMap = new Map<string, any>()
  for (const row of realRows) {
    const a = row.artist
    if (!artistMap.has(a.id)) {
      artistMap.set(a.id, { ...a, trackCount: 0, totalSales: 0, totalPlays: 0 })
    }
    const entry = artistMap.get(a.id)!
    entry.trackCount++
    entry.totalSales += row.salesCount
    entry.totalPlays += row.playCount
  }

  const topArtists = Array.from(artistMap.values())
    .sort((a, b) => b.totalEarnings - a.totalEarnings)
    .slice(0, 10)

  return NextResponse.json({ topTracks: topTracks.map(publicTrack), topNew: topNew.map(publicTrack), featured: featured.map(publicTrack), topArtists })
}
