import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { notifyFollowers } from '@/lib/notifyFollowers'
import { isEligibleTidePrice } from '@/lib/payments'
import { getPaymentUser } from '@/lib/payment-user'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')
  const genre = searchParams.get('genre')
  const artistId = searchParams.get('artistId')

  let query = db
    .select({
      id: tracks.id,
      title: tracks.title,
      description: tracks.description,
      genre: tracks.genre,
      priceCents: tracks.priceCents,
      currency: tracks.currency,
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
      },
    })
    .from(tracks)
    .innerJoin(artists, eq(tracks.artistId, artists.id))
    .where(eq(tracks.isPublished, true))
    .orderBy(desc(tracks.createdAt))
    .$dynamic()

  const rows = await query

  let filtered = rows
  if (q) filtered = filtered.filter(r => r.title.toLowerCase().includes(q.toLowerCase()) || r.artist.artistName.toLowerCase().includes(q.toLowerCase()))
  if (genre) filtered = filtered.filter(r => r.genre?.toLowerCase() === genre.toLowerCase())
  if (artistId) filtered = filtered.filter(r => r.artist.id === artistId)

  return NextResponse.json(filtered)
}

export async function POST(req: NextRequest) {
  const user = await getPaymentUser()
  if (!user || user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { title, description, genre, priceCents, fileUrl, coverUrl } = body
    if (body.currency !== 'GBP' || !isEligibleTidePrice(priceCents)) {
      return NextResponse.json({ error: 'Set a GBP price between £5 and £3,000, in whole pence.' }, { status: 400 })
    }

    if (!title || !fileUrl) {
      return NextResponse.json({ error: 'Title and file are required' }, { status: 400 })
    }

    const [artist] = await db
      .select()
      .from(artists)
      .where(eq(artists.userId, user.id))
      .limit(1)
    if (!artist) return NextResponse.json({ error: 'Artist profile not found.' }, { status: 404 })

    const [track] = await db.insert(tracks).values({
      artistId: artist.id,
      title,
      description: description || '',
      genre: genre || '',
      priceCents,
      currency: 'GBP',
      fileUrl,
      coverUrl: coverUrl || '',
    }).returning()

    // Notify followers (fire-and-forget)
    if (artist) {
      notifyFollowers(
        artist.id,
        'new_track',
        `🎵 ${artist.artistName} just released "${title}" — listen now!`,
        `/track/${track.id}`
      ).catch(() => {})
    }

    return NextResponse.json(track)
  } catch (err: any) {
    console.error('Track create error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
