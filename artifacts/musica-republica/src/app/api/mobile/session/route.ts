import { pool } from '@/lib/db'
import { challengeFor, hash, json, nativeCors, nativeUser, randomToken, readJson } from '@/lib/mobile/server'
import { requestLimit } from '@/lib/request-limits'
export const dynamic = 'force-dynamic'
export async function POST(req: Request) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  const limited = requestLimit(req, 'native-exchange', 20)
  if (limited) return limited
  try {
    const b = await readJson(req)
    if (!/^[a-f0-9]{64}$/.test(b.code) || !/^[A-Za-z0-9._~-]{43,128}$/.test(b.verifier))
      return json(req, { error: 'Invalid authorisation proof.' }, 400)
    // Consume atomically only when the correct verifier is supplied.
    const found = await pool.query(`DELETE FROM native_auth_codes WHERE code_hash=$1 AND challenge=$2
      AND expires_at>NOW() RETURNING user_id`, [hash(b.code), challengeFor(b.verifier)])
    if (!found.rows[0]) return json(req, { error: 'This sign-in link expired or was already used.' }, 401)
    const result = await pool.query(`SELECT id,role,password_hash FROM users WHERE id=$1`, [found.rows[0].user_id])
    const user = result.rows[0]
    if (!user || !['artist', 'fan'].includes(user.role)) return json(req, { error: 'Use an artist or fan account.' }, 403)
    const token = randomToken()
    const inserted = await pool.query(`INSERT INTO native_sessions(token_hash,user_id,password_version,expires_at)
      VALUES($1,$2,$3,NOW()+INTERVAL '24 hours') RETURNING expires_at`, [hash(token), user.id, hash(user.password_hash)])
    const authenticated = await nativeUser(new Request(req.url, { headers: { Authorization: `Bearer ${token}` } }))
    return json(req, { token, expiresAt: inserted.rows[0].expires_at.toISOString(), user: authenticated })
  } catch (e) {
    return json(req, { error: 'Sign-in could not finish. Please try again.' }, e instanceof SyntaxError ? 400 : 503)
  }
}
export async function GET(req: Request) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  try {
    const user = await nativeUser(req)
    return user ? json(req, user) : json(req, { error: 'Please sign in again.' }, 401)
  } catch { return json(req, { error: 'Account service is unavailable.' }, 503) }
}
export async function DELETE(req: Request) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  const token = req.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
  if (token) await pool.query('DELETE FROM native_sessions WHERE token_hash=$1', [hash(token)])
  return json(req, { success: true })
}
export function OPTIONS(req: Request) { return new Response(null, { status: nativeCors(req).allowed ? 204 : 403, headers: nativeCors(req).headers }) }
