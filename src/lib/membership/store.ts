import type { PoolClient } from 'pg'
import { pool } from '@/lib/db'
import { PaymentError } from '@/lib/payment-errors'
import { defaultSettings, type Settings } from './domain'
export type Tx = PoolClient
export async function financial<T>(run: (tx: Tx) => Promise<T>): Promise<T> {
  const tx = await pool.connect()
  try {
    await tx.query('BEGIN')
    await tx.query('SELECT pg_advisory_xact_lock(18261123)')
    const result = await run(tx)
    await tx.query('COMMIT')
    return result
  } catch (e) { await tx.query('ROLLBACK'); throw e } finally { tx.release() }
}
export async function admin(tx: Tx, id: string) {
  if ((await tx.query('SELECT role FROM users WHERE id=$1', [id])).rows[0]?.role !== 'admin') throw new PaymentError('Administrator access required.', 403)
}
export async function artistFor(tx: Tx, userId: string) {
  const a = (await tx.query("SELECT a.* FROM artists a JOIN users u ON u.id=a.user_id WHERE u.id=$1 AND u.role='artist'", [userId])).rows[0]
  if (!a) throw new PaymentError('Artist sign-in required.', 401)
  return a
}
export async function config(tx: Tx, scope = 'live'): Promise<{ id: string | null; settings: Settings }> {
  const row = (await tx.query('SELECT id,settings FROM membership_config_versions WHERE scope=$1 ORDER BY id DESC LIMIT 1', [scope])).rows[0]
  return row || { id: null, settings: structuredClone(defaultSettings) }
}
export async function event(tx: Tx, artistId: string | null, actorId: string | null, action: string, detail: object = {}) {
  await tx.query('INSERT INTO membership_events(artist_id,actor_id,action,detail) VALUES($1,$2,$3,$4)', [artistId, actorId, action, JSON.stringify(detail)])
}
export async function message(tx: Tx, userId: string, key: string, subject: string, text: string) {
  await tx.query('INSERT INTO membership_outbox(user_id,event_key,subject,message) VALUES($1,$2,$3,$4) ON CONFLICT(event_key) DO NOTHING', [userId,key,subject,text])
}
export async function ensureTx(tx: Tx, artistId: string) {
  const a = (await tx.query('SELECT * FROM artists WHERE id=$1', [artistId])).rows[0]
  if (!a) throw new PaymentError('Artist not found.',404)
  const inserted = (await tx.query(`INSERT INTO artist_memberships(artist_id,cohort,trial_started_at,trial_ends_at)
    VALUES($1,$2,CASE WHEN $2='new' THEN $3::timestamp AT TIME ZONE 'UTC' END,
     CASE WHEN $2='new' THEN ($3::timestamp AT TIME ZONE 'UTC')+interval '7 days' END)
    ON CONFLICT(artist_id) DO NOTHING RETURNING *`, [a.id,a.membership_cohort,a.created_at])).rows[0]
  if (inserted && a.membership_cohort === 'new') await message(tx,a.user_id,`trial:${a.id}`,'Your 7-Day Free Trial Is Active',
    `${a.artist_name}, your artist account and seven-day trial are active. Your trial ends on ${new Date(inserted.trial_ends_at).toISOString()}. Normal membership is €10 EUR monthly after the trial, not an automatic charge. Billing readiness and your current access are shown in Manage Subscription.`)
  return (await tx.query('SELECT * FROM artist_memberships WHERE artist_id=$1', [artistId])).rows[0]
}
export async function ensureMembership(artistId: string) { return financial(tx => ensureTx(tx, artistId)) }
export async function available(tx: Tx, artistId: string, currency: string): Promise<number> {
  return Number((await tx.query('SELECT coalesce(sum(amount_minor),0)::integer AS balance FROM membership_credit_ledger WHERE artist_id=$1 AND currency=$2',[artistId,currency])).rows[0].balance)
}
export async function ledger(tx: Tx, artistId: string, currency: string, amount: number, kind: string, key: string, invoiceId: string | null = null, rewardId: string | null = null, detail: object = {}) {
  await tx.query(`INSERT INTO membership_credit_ledger(artist_id,currency,amount_minor,kind,event_key,invoice_id,reward_id,detail)
   VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(event_key) DO NOTHING`,[artistId,currency,amount,kind,key,invoiceId,rewardId,JSON.stringify(detail)])
}
