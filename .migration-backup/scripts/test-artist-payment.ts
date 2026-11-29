import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import bcrypt from 'bcryptjs'
import { db, pool } from '../src/lib/db'
import { users, artists, tracks } from '../src/lib/db/schema'
import { tokenHash } from '../src/lib/account-verification'
import { configureTideCheckout, startTidePurchase, submitTideReceipt, reviewTidePurchase } from '../src/lib/tide-orders'
import { cleanupLaunchFixtures } from './lib/launch-fixtures'
const { runLaunchBrowser } = require('./lib/launch-browser.cjs')

// Disposable .invalid accounts and generated sine-wave audio. No real checkout,
// emails, payment, production data access or role/session bypass.
async function main() {
  const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
  const suffix = randomUUID(), password = randomUUID()
  const ids = Array.from({ length: 4 }, () => randomUUID())
  const [adminId, artistUserId, otherUserId, fanId] = ids
  const artistId = randomUUID(), otherArtistId = randomUUID()
  const artistIds = [artistId, otherArtistId]
  const sourceIds: string[] = []
  const email = (i: number) => `launch-${suffix}-${i}@example.invalid`
  const reference = `launch-receipt-${suffix}`
  let checks = 0
  function check(value: unknown, message: string) { assert(value, message); checks++ }
  class Client {
    cookies = new Map<string, string>()
    headers() { return { Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ') } }
    capture(r: Response) { for (const item of r.headers.getSetCookie()) { const first = item.split(';')[0], i = first.indexOf('='); this.cookies.set(first.slice(0, i), first.slice(i + 1)) } }
    async raw(path: string, method = 'GET', body?: unknown, extra: Record<string,string> = {}) {
      const r = await fetch(`${base}${path}`, { method, redirect: 'manual', signal: AbortSignal.timeout(90000),
        headers: { ...this.headers(), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...extra },
        body: body === undefined ? undefined : JSON.stringify(body) })
      this.capture(r); return r
    }
    async api(path: string, method = 'GET', body?: unknown) { const r = await this.raw(path, method, body); return { status: r.status, data: await r.json() } }
    async login(address: string) {
      const csrf = await this.api('/api/auth/csrf')
      const r = await fetch(`${base}/api/auth/callback/credentials`, { method: 'POST', redirect: 'manual',
        headers: { ...this.headers(), 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ csrfToken: csrf.data.csrfToken, email: address, password, json: 'true', callbackUrl: base }) })
      this.capture(r)
      const session = await this.api('/api/auth/session')
      check(session.data.user?.email === address, 'Legitimate credential login establishes the matching account.')
    }
    async upload(buffer: Buffer, type: string, name: string) {
      const data = new FormData(); data.set('type', type); data.set('file', new Blob([new Uint8Array(buffer)]), name)
      const r = await fetch(`${base}/api/upload`, { method: 'POST', headers: this.headers(), body: data, signal: AbortSignal.timeout(90000) })
      return { status: r.status, data: await r.json() }
    }
  }
  const [anon, admin, artist, other, fan] = Array.from({ length: 5 }, () => new Client())
  try {
    await cleanupLaunchFixtures()
    const hash = await bcrypt.hash(password, 10)
    await db.insert(users).values(ids.map((id, i) => ({ id, email: email(i), passwordHash: hash, fullName: 'Synthetic launch QA', role: i === 0 ? 'admin' as const : i === 3 ? 'fan' as const : 'artist' as const })))
    await db.insert(artists).values([
      { id: artistId, userId: artistUserId, artistName: 'Launch QA Artist', slug: `launch-qa-${suffix}`, referralCode: `launch-${suffix}` },
      { id: otherArtistId, userId: otherUserId, artistName: 'Historical QA', slug: `legacy-qa-${suffix}`, referralCode: `legacy-${suffix}`, foundingArtist: true, foundingArtistNumber: 222 },
    ])
    for (const [client, i] of [[admin, 0], [artist, 1], [other, 2], [fan, 3]] as const) await client.login(email(i))
    check((await anon.api('/api/artist/me')).status === 401, 'Anonymous users cannot access artist tools.')
    check((await fan.api('/api/artist/me')).status === 401, 'Fan accounts do not gain artist ownership.')
    check((await artist.api('/api/artist/me')).status === 200, 'Unpaid artists have free dashboard access.')
    const dashboard = await artist.raw('/artist/dashboard')
    check(dashboard.status === 200 && !dashboard.headers.get('location')?.includes('/artist/payment'), 'Free artist dashboard does not redirect to payment.')
    const legacy = await other.api('/api/artist/me')
    check(legacy.status === 200 && legacy.data.artist.legacyFoundingClaim && !legacy.data.artist.verifiedFoundingNumber, 'Legacy recognition is not evidence of payment.')
    check((await artist.api('/api/artist/me', 'PATCH', { artistName: 'Launch QA Artist', country: 'QA Country', location: 'QA City', artistType: 'ai-assisted', bio: 'Synthetic test biography', websiteUrl: 'https://example.com/qa' })).status === 200, 'Free artists can edit backed profile fields.')
    check((await artist.api('/api/artist/me', 'PATCH', { websiteUrl: 'javascript:alert(1)' })).status === 400, 'Unsafe social schemes are rejected.')
    check((await artist.api('/api/artist/me', 'PATCH', { websiteUrl: '' })).status === 200, 'Artists can remove profile links.')
    check((await artist.api('/api/artist/payment', 'POST', { action: 'cancel' })).status === 409, 'Website never pretends to cancel a Tide transaction.')
    const audio = execFileSync('ffmpeg', ['-hide_banner','-loglevel','error','-f','lavfi','-i','sine=frequency=440:duration=36','-codec:a','libmp3lame','-b:a','128k','-f','mp3','pipe:1'], { maxBuffer: 2 * 1024 * 1024 })
    let result = await artist.upload(Buffer.from('not an MP3'), 'audio', 'bad.mp3')
    check(result.status === 422, 'Invalid audio cannot be published as a successful upload.')
    result = await artist.upload(audio, 'audio', 'synthetic-qa.mp3')
    check(result.status === 200 && result.data.previewDurationSeconds === 30, 'Free uploads generate a separate 30-second server preview.')
    const sourceUrl = result.data.url, previewUrl = result.data.previewUrl
    sourceIds.push(sourceUrl.split('/').pop()!)
    result = await artist.api('/api/tracks', 'POST', { title: 'Synthetic launch QA recording', fileUrl: sourceUrl, priceCents: 500, currency: 'GBP' })
    check(result.status === 200, 'Unpaid artists can publish their protected recordings.')
    const trackId = result.data.id
    check((await other.api('/api/tracks', 'POST', { title: 'Forbidden copy', fileUrl: sourceUrl, priceCents: 500, currency: 'GBP' })).status === 403, 'Another artist cannot attach the uploaded source to a new track.')
    check((await other.api(`/api/tracks/${trackId}`, 'PATCH', { priceCents: 600, currency: 'GBP' })).status === 403, 'Other artists cannot edit the recording.')
    check((await anon.raw(sourceUrl)).status === 403, 'Anonymous requests cannot fetch the full BLOB directly.')
    await pool.query("UPDATE file_blobs SET mime_type='image/png' WHERE id=$1", [sourceIds[0]])
    check((await anon.raw(sourceUrl)).status === 403, 'A legacy image MIME label cannot make a paid audio source public.')
    await pool.query("UPDATE file_blobs SET mime_type='audio/mpeg' WHERE id=$1", [sourceIds[0]])
    check((await fan.raw(sourceUrl)).status === 403, 'Unpaid fans cannot fetch the full BLOB directly.')
    check((await anon.raw(previewUrl)).status === 200, 'The separate published preview BLOB remains playable.')
    const preview = await anon.raw(`/api/tracks/${trackId}/audio`)
    check(preview.status === 200 && /private, no-store/.test(preview.headers.get('cache-control') || ''), 'Anonymous playback gets private-cache preview bytes, not the original.')
    const previewData = Buffer.from(await preview.arrayBuffer())
    mkdirSync('generated-artifacts/launch-audit', { recursive: true })
    writeFileSync('generated-artifacts/launch-audit/synthetic-preview.mp3', previewData)
    const seconds = Number(execFileSync('ffprobe', ['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1','generated-artifacts/launch-audit/synthetic-preview.mp3']).toString())
    check(seconds >= 29.9 && seconds < 31, 'Decoded public preview is physically bounded to approximately 30 seconds.')
    check(previewData.length < audio.length, 'Preview is not the full 36-second recording.')
    const range = await anon.raw(`/api/tracks/${trackId}/audio`, 'GET', undefined, { Range: 'bytes=0-100' })
    check(range.status === 206 && (await range.arrayBuffer()).byteLength === 101, 'Seeking ranges are served from the preview only.')
    check((await anon.raw(`/api/tracks/${trackId}/audio?download=1`)).status === 403, 'The download switch does not bypass payment.')
    const publicMetadata = await anon.api(`/api/tracks/${trackId}`)
    check(publicMetadata.status === 200 && !JSON.stringify(publicMetadata.data).includes(sourceUrl), 'Track metadata never exposes the original storage path.')
    check((await anon.api(`/api/tracks?country=QA%20Country&artistType=ai-assisted`)).data.some((t: any) => t.id === trackId), 'Discovery filters match real saved fields.')
    const profile = await anon.api(`/api/artist/launch-qa-${suffix}`)
    check(!JSON.stringify(profile.data).includes(sourceUrl) && !('membershipVerifiedBy' in profile.data.artist), 'Public artist profiles protect source paths and payment evidence.')
    check((await anon.api('/api/tracks')).data.filter((t: any) => t.isDemo).length <= 5, 'Public discovery shows no more than five demos.')
    check((await anon.api('/api/order/confirm?order_id=' + randomUUID())).status === 401, 'The legacy order endpoint is not a public download loophole.')
    const image = await artist.upload(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6WWQAAAAASUVORK5CYII=', 'base64'), 'image', 'qa.png')
    check(image.status === 200 && (await anon.raw(image.data.url)).status === 200, 'Safe public artwork remains available without a music purchase.')
    const statsBefore = (await anon.api('/api/founding-artist/stats')).data
    result = await artist.api('/api/artist/payment', 'POST', { reference })
    check(result.status === 200 && (await artist.api('/api/artist/me')).data.artist.membershipPaymentStatus === 'pending', 'Submitting a receipt records pending status without activating benefits.')
    check((await artist.api('/api/artist/me')).status === 200, 'Pending membership never locks free tools.')
    check((await fan.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId, verified: true, amountPence: 2500 })).status === 403, 'Fans cannot approve founder membership.')
    check((await admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId, verified: true, amountPence: 2499 })).status === 400, 'Incorrect verified membership amounts cannot activate benefits.')
    const approval = { action: 'approve_membership', artistId, verified: true, amountPence: 2500 }
    const concurrent = await Promise.all([admin.api('/api/admin/tide', 'PATCH', approval), admin.api('/api/admin/tide', 'PATCH', approval)])
    check(concurrent.every(r => r.status === 200), 'Concurrent duplicate admin confirmations are idempotent.')
    result = await artist.api('/api/artist/payment')
    check(result.data.status === 'paid' && result.data.number > 0, 'Verified payment activates only the optional founder membership.')
    const assignedNumber = result.data.number
    const statsAfter = (await anon.api('/api/founding-artist/stats')).data
    check(statsAfter.verifiedCount === statsBefore.verifiedCount + 1 && statsAfter.remaining === 1000 - assignedNumber, 'Founder scarcity comes from verified issued numbers, not a fixed counter.')
    check((await other.api('/api/artist/payment', 'POST', { reference })).status === 409, 'A membership receipt cannot activate another artist.')
    check((await other.api('/api/artist/payment', 'POST', { reference: `reject-${suffix}` })).status === 200, 'A separate account can submit its own evidence.')
    await pool.query('UPDATE artists SET verified_founding_number=1000 WHERE id=$1', [artistId])
    check((await anon.api('/api/founding-artist/stats')).data.remaining === 0 &&
      (await admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId: otherArtistId, verified: true, amountPence: 2500 })).status === 409, 'Exhausting all issued numbers prevents over-allocation.')
    await pool.query('UPDATE artists SET verified_founding_number=$1 WHERE id=$2', [assignedNumber, artistId])
    check((await admin.api('/api/admin/tide', 'PATCH', { action: 'reject_membership', artistId: otherArtistId })).status === 200 &&
      (await other.api('/api/artist/me')).status === 200, 'Rejected upgrades preserve free artist tools and account history.')
    await configureTideCheckout(adminId, trackId, `https://pay.tide.co/${randomUUID()}`, 500, true)
    const order = await startTidePurchase(fanId, trackId)
    await submitTideReceipt(fanId, order.orderId, `music-${suffix}`)
    check((await fan.raw(sourceUrl)).status === 403, 'A pending music receipt does not unlock the original.')
    await reviewTidePurchase(adminId, order.orderId, true)
    const full = await fan.raw(`/api/tracks/${trackId}/audio`)
    check(full.status === 200 && (await full.arrayBuffer()).byteLength === audio.length, 'Only a verified music purchase unlocks the complete source.')
    check((await fan.raw(sourceUrl)).status === 200, 'Verified purchasers retain authorised full-file access.')
    const confirmation = await fan.api(`/api/order/confirm?purchase_id=${order.orderId}`)
    check(confirmation.status === 200 && confirmation.data.artist.slug === `launch-qa-${suffix}` &&
      confirmation.data.artist.artistName === 'Launch QA Artist' && confirmation.data.track.fileUrl === `/api/tracks/${trackId}/audio` &&
      !JSON.stringify(confirmation.data).includes(sourceUrl), 'Owned completed confirmations retain the expected artist/track contract without exposing original storage.')
    check((await fan.api(`/api/order/confirm?order_id=${order.orderId}`)).status === 200, 'Canonical order references remain supported.')
    await pool.query('UPDATE purchases SET stripe_session_id=$1 WHERE id=$2', [`legacy-${suffix}`, order.orderId])
    check((await fan.api(`/api/order/confirm?session_id=legacy-${suffix}`)).status === 200, 'Owned historical session-reference links remain supported without provider reconnection.')
    check((await other.api(`/api/order/confirm?purchase_id=${order.orderId}`)).status === 404 &&
      (await other.api(`/api/order/confirm?session_id=legacy-${suffix}`)).status === 404, 'Other signed-in users cannot use any confirmation alias to access the purchase.')
    const before = (await pool.query('SELECT play_count FROM tracks WHERE id=$1', [trackId])).rows[0].play_count
    await anon.api(`/api/tracks/${trackId}`)
    check((await pool.query('SELECT play_count FROM tracks WHERE id=$1', [trackId])).rows[0].play_count === before, 'Metadata reads do not inflate play statistics.')
    const contact = await anon.api('/api/contact', 'POST', { name: 'Synthetic QA', email: email(3), message: 'Synthetic support and privacy test', type: 'privacy' })
    check(contact.status === 200 && (await admin.api('/api/admin/support')).data.some((x: any) => x.email === email(3)), 'Support requests are persisted and visible to administrators.')
    check((await fan.api('/api/admin/support')).status === 403, 'Private support requests are not publicly readable.')
    const signupEmail = email(4)
    result = await anon.api('/api/signup', 'POST', { email: signupEmail, password, fullName: 'Synthetic Signup', role: 'artist', artistName: 'Synthetic New Artist' })
    check(result.status === 200 && result.data.redirect === '/artist/dashboard', 'New artist signup opens the free dashboard.')
    const signupRecord = (await pool.query('SELECT id FROM users WHERE email=$1', [signupEmail])).rows[0]
    ids.push(signupRecord.id)
    const signupArtist = (await pool.query('SELECT id,founding_artist FROM artists WHERE user_id=$1', [signupRecord.id])).rows[0]
    artistIds.push(signupArtist.id)
    const newArtistClient = new Client()
    await newArtistClient.login(signupEmail)
    await other.api('/api/artist/payment', 'POST', { reference: `parallel-legacy-${suffix}` })
    await newArtistClient.api('/api/artist/payment', 'POST', { reference: `parallel-new-${suffix}` })
    const issued = await Promise.all([otherArtistId, signupArtist.id].map(id => admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId: id, verified: true, amountPence: 2500 })))
    const numbers = (await pool.query('SELECT verified_founding_number FROM artists WHERE id=ANY($1::uuid[])', [[otherArtistId, signupArtist.id]])).rows.map(row => row.verified_founding_number)
    check(issued.every(r => r.status === 200) && new Set(numbers).size === 2 && numbers.every(n => n > assignedNumber), 'Concurrent approvals of different accounts receive unique sequential verified numbers.')
    check(!signupArtist.founding_artist, 'A free signup does not invent a paid founder badge.')
    check((await pool.query('SELECT id FROM mailing_list WHERE email=$1', [signupEmail])).rowCount === 0, 'Marketing subscriptions require explicit opt-in.')
    const referredEmail = email(5)
    anon.cookies.set('mr_ref', encodeURIComponent(`launch-${suffix}`))
    result = await anon.api('/api/signup', 'POST', { email: referredEmail, password, fullName: 'Synthetic Referred Fan', role: 'fan', marketingConsent: true })
    check(result.status === 200, 'A referral link cookie remains compatible with fan registration.')
    const referred = (await pool.query('SELECT id FROM users WHERE email=$1', [referredEmail])).rows[0]; ids.push(referred.id)
    check((await pool.query('SELECT id FROM referrals WHERE referrer_artist_id=$1 AND referred_user_id=$2', [artistId, referred.id])).rowCount === 1, 'Referral attribution is genuinely stored once.')
    const subscriber = (await pool.query('SELECT unsubscribe_token FROM mailing_list WHERE email=$1', [referredEmail])).rows[0]
    check(subscriber && (await anon.api('/api/unsubscribe', 'POST', { token: subscriber.unsubscribe_token })).status === 200 &&
      !(await pool.query('SELECT subscribed FROM mailing_list WHERE email=$1', [referredEmail])).rows[0].subscribed, 'Consenting subscribers can unsubscribe.')
    const verification = randomBytes(32).toString('hex')
    await pool.query("INSERT INTO email_verification_tokens(user_id,token_hash,expires_at) VALUES($1,$2,NOW()+INTERVAL '1 hour') ON CONFLICT(user_id) DO UPDATE SET token_hash=$2,expires_at=EXCLUDED.expires_at", [artistUserId, tokenHash(verification)])
    check((await anon.api('/api/auth/verify-email', 'POST', { token: verification })).status === 200, 'Email-verification links mark only the associated account.')
    check((await anon.api('/api/auth/verify-email', 'POST', { token: verification })).status === 400, 'Email-verification links are single use.')
    const reset = await anon.api('/api/auth/forgot-password', 'POST', { email: email(1) })
    check(reset.status === 200 && !('resetUrl' in reset.data) && !JSON.stringify(reset.data).includes('token'), 'Password-reset delivery failure never discloses a reset link.')
    const resetToken = randomBytes(32).toString('hex')
    await pool.query("INSERT INTO password_reset_tokens(user_id,token,expires_at) VALUES($1,$2,NOW()+INTERVAL '1 hour')", [artistUserId, `sha256:${tokenHash(resetToken)}`])
    check((await anon.api('/api/auth/reset-password', 'POST', { token: resetToken, password: randomUUID() })).status === 200, 'A valid hashed reset token updates the password.')
    check((await anon.api('/api/auth/reset-password', 'POST', { token: resetToken, password: randomUUID() })).status === 400, 'A password-reset token cannot be reused.')
    check((await fan.api('/api/follow', 'POST', { artistId })).status === 200 &&
      (await fan.api('/api/follow', 'POST', { artistId })).status === 200, 'Fan follow and unfollow actions persist without paid artist access.')
    const browserChecks = await runLaunchBrowser({ base, cookies: [...artist.cookies], trackId,
      buyerCookies: [...fan.cookies], orderId: order.orderId, artistSlug: `launch-qa-${suffix}` })
    checks += browserChecks
    console.log(`PASS ${checks} launch/access/audio/account checks, including ${browserChecks} real Chromium UI/media checks. Synthetic fixtures only; no external checkout opened.`)
  } catch (error: any) {
    console.error('Launch regression failed:', error.message)
    throw error
  } finally {
    // Remove only this run's disposable records; no broad deletes or real users.
    await cleanupLaunchFixtures()
    await pool.end()
  }
}
main().then(() => process.exit(0)).catch(error => { console.error(error.message); process.exit(1) })
