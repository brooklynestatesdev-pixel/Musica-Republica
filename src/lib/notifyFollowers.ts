import { db } from '@/lib/db'
import { follows, notifications } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function notifyFollowers(
  artistId: string,
  type: string,
  message: string,
  relatedUrl: string
): Promise<number> {
  const followerList = await db
    .select({ fanUserId: follows.fanUserId })
    .from(follows)
    .where(eq(follows.artistId, artistId))

  if (followerList.length === 0) return 0

  await db.insert(notifications).values(
    followerList.map(f => ({
      recipientUserId: f.fanUserId,
      type,
      message,
      relatedUrl,
    }))
  )

  return followerList.length
}
