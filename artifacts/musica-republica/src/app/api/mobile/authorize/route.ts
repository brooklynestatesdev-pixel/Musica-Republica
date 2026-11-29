import { getPaymentUser } from '@/lib/payment-user'
import { pool } from '@/lib/db'
import { hash, json, proofPattern, randomToken, readJson } from '@/lib/mobile/server'
import { requestLimit } from '@/lib/request-limits'
export const dynamic = 'force-dynamic'
export async function POST(req: Request) {
  // Requires an existing same-origin web session and an explicit user confirmation.
  const origin = req.headers.get('origin')
  const forwardedHost = req.headers.get('x-forwarded-host') || req.headers.get('host')
  const allowed = origin && (origin === new URL(req.url).origin ||
    origin === `https://${forwardedHost}`)
  if (!allowed || req.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return json(req, { error: 'Same-origin confirmation required.' }, 403)
  const limited = requestLimit(req, 'native-authorize', 20)
  if (limited) return limited
  try {
    const user = await getPaymentUser()
    if (!user || !['artist', 'fan'].includes(user.role)) return json(req, { error: 'Sign in with an artist or fan account first.' }, 401)
    const b = await readJson(req)
    if (!proofPattern.test(b.challenge) || !proofPattern.test(b.state))
      return json(req, { error: 'Invalid sign-in request.' }, 400)
    const code = randomToken()
    await pool.query(`INSERT INTO native_auth_codes(code_hash,user_id,challenge,expires_at)
      VALUES($1,$2,$3,NOW()+INTERVAL '60 seconds')`, [hash(code), user.id, b.challenge])
    // The callback is fixed. No bearer credential is put in a URL.
    return json(req, { callback: `com.musicarepublica.app://auth?code=${code}&state=${b.state}` })
  } catch { return json(req, { error: 'Could not authorise this device.' }, 503) }
}
