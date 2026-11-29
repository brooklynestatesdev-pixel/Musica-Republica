import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'
import { tokenHash } from '@/lib/account-verification'
import bcrypt from 'bcryptjs'
import { requestLimit } from '@/lib/request-limits'

export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  const limited = requestLimit(req, 'reset-consume', 20)
  if (limited) return limited
  const body = await req.json().catch(() => null)
  if (!body || typeof body.token !== 'string' || !/^[a-f0-9]{64}$/.test(body.token) ||
    typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 72) {
    return NextResponse.json({ error: 'Use a valid reset link and a password of 8–72 characters.' }, { status: 400 })
  }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query("SELECT * FROM password_reset_tokens WHERE (token=$1 OR token=$2) AND used=false AND expires_at>NOW() FOR UPDATE",
      [`sha256:${tokenHash(body.token)}`, body.token])
    const token = result.rows[0]
    if (!token) { await client.query('ROLLBACK'); return NextResponse.json({ error: 'This reset link is invalid, expired or already used.' }, { status: 400 }) }
    const hash = await bcrypt.hash(body.password, 12)
    await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, token.user_id])
    await client.query('UPDATE password_reset_tokens SET used=true WHERE user_id=$1', [token.user_id])
    await client.query('COMMIT')
    return NextResponse.json({ success: true })
  } catch { await client.query('ROLLBACK'); return NextResponse.json({ error: 'Password could not be reset.' }, { status: 500 }) }
  finally { client.release() }
}
