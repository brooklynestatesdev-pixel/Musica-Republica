import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { pendingFoundingArtists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('session_id')
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session_id' }, { status: 400 })
  }

  const [pending] = await db
    .select()
    .from(pendingFoundingArtists)
    .where(eq(pendingFoundingArtists.stripeSessionId, sessionId))
    .limit(1)

  if (!pending) {
    return NextResponse.json({ status: 'not_found' }, { status: 404 })
  }

  if (pending.status === 'completed' && pending.autoLoginToken && pending.autoLoginTokenExpiry) {
    const expiry = new Date(pending.autoLoginTokenExpiry).getTime()
    if (Date.now() > expiry) {
      return NextResponse.json({ status: 'token_expired', email: pending.email })
    }
    return NextResponse.json({
      status: 'completed',
      email: pending.email,
      token: pending.autoLoginToken,
    })
  }

  if (pending.status === 'failed') {
    return NextResponse.json({ status: 'failed' })
  }

  return NextResponse.json({ status: 'awaiting_payment' })
}
