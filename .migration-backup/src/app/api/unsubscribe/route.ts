import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mailingList } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body.token !== 'string' || !/^[a-f0-9]{40}$/.test(body.token)) return NextResponse.json({ error: 'Invalid unsubscribe link.' }, { status: 400 })
  await db.update(mailingList).set({ subscribed: false }).where(eq(mailingList.unsubscribeToken, body.token))
  return NextResponse.json({ success: true })
}
