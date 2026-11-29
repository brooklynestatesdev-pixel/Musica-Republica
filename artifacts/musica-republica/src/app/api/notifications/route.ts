import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { notifications } from '@/lib/db/schema'
import { eq, desc, and, inArray } from 'drizzle-orm'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const notifs = await db
    .select()
    .from(notifications)
    .where(eq(notifications.recipientUserId, session.user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(30)

  const unreadCount = notifs.filter(n => !n.isRead).length

  return NextResponse.json({ notifications: notifs, unreadCount })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  if (body.markAllRead) {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.recipientUserId, session.user.id))
  } else if (Array.isArray(body.ids) && body.ids.length > 0) {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          inArray(notifications.id, body.ids),
          eq(notifications.recipientUserId, session.user.id)
        )
      )
  }

  return NextResponse.json({ success: true })
}
