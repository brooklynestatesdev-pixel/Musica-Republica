import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'
import { getPaymentUser } from '@/lib/payment-user'
import { issueEmailVerification, tokenHash } from '@/lib/account-verification'
import { requestLimit } from '@/lib/request-limits'

export const dynamic = 'force-dynamic'
export async function GET() {
  const user = await getPaymentUser()
  if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })
  const result = await pool.query('SELECT email_verified_at FROM users WHERE id=$1', [user.id])
  return NextResponse.json({ verified: !!result.rows[0]?.email_verified_at }, { headers: { 'Cache-Control': 'no-store' } })
}
export async function POST(req: NextRequest) {
  const limited = requestLimit(req, 'verify-email', 20)
  if (limited) return limited
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  if (body.action === 'resend') {
    const user = await getPaymentUser()
    if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })
    const result = await issueEmailVerification(user.id)
    if (!result.sent && !result.alreadyVerified) return NextResponse.json({ error: 'Email delivery could not be confirmed. Contact support or try later.' }, { status: 503 })
    return NextResponse.json({ success: true })
  }
  if (typeof body.token !== 'string' || !/^[a-f0-9]{64}$/.test(body.token)) return NextResponse.json({ error: 'Invalid verification link.' }, { status: 400 })
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query('SELECT user_id,expires_at FROM email_verification_tokens WHERE token_hash=$1 FOR UPDATE', [tokenHash(body.token)])
    const token = result.rows[0]
    if (!token || new Date(token.expires_at).getTime() <= Date.now()) {
      await client.query('ROLLBACK')
      return NextResponse.json({ error: 'This link is invalid, expired or already used.' }, { status: 400 })
    }
    await client.query('UPDATE users SET email_verified_at=NOW() WHERE id=$1', [token.user_id])
    await client.query('DELETE FROM email_verification_tokens WHERE user_id=$1', [token.user_id])
    await client.query('COMMIT')
    return NextResponse.json({ success: true })
  } catch { await client.query('ROLLBACK'); return NextResponse.json({ error: 'Verification failed.' }, { status: 500 }) }
  finally { client.release() }
}
