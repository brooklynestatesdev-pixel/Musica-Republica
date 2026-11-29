import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mailingList } from '@/lib/db/schema'
import { randomBytes } from 'crypto'
import { validEmail } from '@/lib/profile-validation'
import { requestLimit } from '@/lib/request-limits'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = requestLimit(req, 'mailing-list', 10)
  if (limited) return limited
  try {
    const { email, source = 'website', userType = 'lead' } = await req.json()
    if (!validEmail(email) || typeof source !== 'string' || source.length > 120 || typeof userType !== 'string' || userType.length > 30) {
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
    return NextResponse.json({ error: 'Could not save your subscription.' }, { status: 500 })
  }
}
