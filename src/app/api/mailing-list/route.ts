import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mailingList } from '@/lib/db/schema'
import { randomBytes } from 'crypto'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { email, source = 'website', userType = 'lead' } = await req.json()
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }
    const unsubscribeToken = randomBytes(20).toString('hex')
    await db.insert(mailingList).values({
      email: email.toLowerCase(),
      userType,
      source,
      unsubscribeToken,
    }).onConflictDoNothing()
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
