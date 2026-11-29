import { pool } from '../../src/lib/db'

export async function cleanupLaunchFixtures(ids?: string[]) {
  if (!ids) ids = (await pool.query("SELECT id FROM users WHERE email ~ '^launch-[a-f0-9-]{36}-[0-9]+@example[.]invalid$'")).rows.map(row => row.id)
  if (!ids.length) return
  const artistIds = (await pool.query('SELECT id FROM artists WHERE user_id=ANY($1::uuid[])', [ids])).rows.map(row => row.id)
  await pool.query('DELETE FROM purchases WHERE buyer_user_id=ANY($1::uuid[]) OR track_id IN (SELECT id FROM tracks WHERE artist_id=ANY($2::uuid[]))', [ids, artistIds])
  await pool.query('DELETE FROM tracks WHERE artist_id=ANY($1::uuid[])', [artistIds])
  await pool.query('DELETE FROM file_blobs WHERE owner_user_id=ANY($1::uuid[])', [ids])
  await pool.query('DELETE FROM follows WHERE fan_user_id=ANY($1::uuid[]) OR artist_id=ANY($2::uuid[])', [ids, artistIds])
  await pool.query('DELETE FROM notifications WHERE recipient_user_id=ANY($1::uuid[])', [ids])
  await pool.query('DELETE FROM referral_commissions WHERE recipient_artist_id=ANY($1::uuid[]) OR triggering_user_id=ANY($2::uuid[])', [artistIds, ids])
  await pool.query('DELETE FROM referrals WHERE referrer_artist_id=ANY($1::uuid[]) OR referred_user_id=ANY($2::uuid[])', [artistIds, ids])
  await pool.query('DELETE FROM contact_messages WHERE email IN (SELECT email FROM users WHERE id=ANY($1::uuid[]))', [ids])
  await pool.query('DELETE FROM mailing_list WHERE user_id=ANY($1::uuid[]) OR email IN (SELECT email FROM users WHERE id=ANY($1::uuid[]))', [ids])
  await pool.query('DELETE FROM password_reset_tokens WHERE user_id=ANY($1::uuid[])', [ids])
  await pool.query('DELETE FROM artists WHERE id=ANY($1::uuid[])', [artistIds])
  await pool.query('DELETE FROM users WHERE id=ANY($1::uuid[])', [ids])
}
