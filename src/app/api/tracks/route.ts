import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { tracks, artists } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { notifyFollowers } from '@/lib/notifyFollowers'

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
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { title, description, genre, priceCents, fileUrl, coverUrl } = body

    if (!title || !fileUrl) {
      return NextResponse.json({ error: 'Title and file are required' }, { status: 400 })
    }

    const [artist] = await db
      .select()
      .from(artists)
      .where(eq(artists.id, session.user.artistId!))
      .limit(1)

    const [track] = await db.insert(tracks).values({
      artistId: session.user.artistId!,
      title,
      description: description || '',
      genre: genre || '',
      priceCents: Math.max(50, Number(priceCents) || 99),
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
