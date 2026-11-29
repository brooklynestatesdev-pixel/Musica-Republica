import { createHash, randomBytes } from 'node:crypto'
import { pool } from '@/lib/db'
import { escapeHtml, sendMail } from '@/lib/email'

export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex')
export function appBaseUrl() {
  return process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.NODE_ENV !== 'production' && process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://musicarepublica.com')
}
export async function issueEmailVerification(userId: string) {
  const result = await pool.query('SELECT email,email_verified_at FROM users WHERE id=$1', [userId])
  const user = result.rows[0]
  if (!user || user.email_verified_at) return { sent: false, alreadyVerified: !!user?.email_verified_at }
  const token = randomBytes(32).toString('hex')
  await pool.query(`INSERT INTO email_verification_tokens(user_id,token_hash,expires_at) VALUES($1,$2,NOW()+INTERVAL '24 hours')
    ON CONFLICT(user_id) DO UPDATE SET token_hash=EXCLUDED.token_hash, expires_at=EXCLUDED.expires_at`, [userId, tokenHash(token)])
  const url = `${appBaseUrl()}/verify-email?token=${token}`
  const sent = await sendMail({ to: user.email, subject: 'Verify your Musica Republica email',
    html: `<h1>Confirm your email</h1><p>Use this link within 24 hours to verify your email:</p><p><a href="${escapeHtml(url)}">Verify email</a></p><p>If you did not create this account, do not use the link; contact support. Verification never charges a payment.</p>` })
  return { sent, alreadyVerified: false }
}
