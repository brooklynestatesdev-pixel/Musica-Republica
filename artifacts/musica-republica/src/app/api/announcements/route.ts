import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { announcements } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { notifyFollowers } from '@/lib/notifyFollowers'
import { getArtistAccess, artistAccessError, memberFeatureError } from '@/lib/artist-access'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const artist = access.artist!

  const list = await db
    .select()
    .from(announcements)
    .where(eq(announcements.artistId, artist.id))
    .orderBy(desc(announcements.createdAt))
    .limit(20)

  return NextResponse.json(list)
}

export async function POST(req: NextRequest) {
  const access = await getArtistAccess()
  const denied = artistAccessError(access)
  if (denied) return denied
  const restricted = await memberFeatureError(access.artist!.id, 'announcements')
  if (restricted) return restricted
  const artist = access.artist!

  const { content } = await req.json()
  if (!content?.trim()) {
    return NextResponse.json({ error: 'Announcement content is required' }, { status: 400 })
  }
  if (content.trim().length > 500) {
    return NextResponse.json({ error: 'Announcement must be 500 characters or less' }, { status: 400 })
  }

  const [announcement] = await db
    .insert(announcements)
    .values({ artistId: artist.id, content: content.trim() })
    .returning()

  const notified = await notifyFollowers(
    artist.id,
    'announcement',
    `📢 ${artist.artistName}: "${content.trim().slice(0, 100)}${content.trim().length > 100 ? '…' : ''}"`,
    `/artist/${artist.slug}`
  )

  return NextResponse.json({ announcement, notified })
}
