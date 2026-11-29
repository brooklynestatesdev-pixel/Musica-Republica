// Development-only end-to-end smoke checks with disposable .invalid accounts.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { execFileSync } = require('node:child_process')
const { createRequire } = require('node:module')
const appRequire = createRequire(path.resolve('artifacts/musica-republica/package.json'))
const { Pool } = appRequire('pg')
if (process.env.REPLIT_DEPLOYMENT || process.env.NODE_ENV === 'production') throw Error('Development fixtures only')
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
})
const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
const run = randomUUID()
const emails = ['artist', 'fan'].map(role => `migration-${role}-${run}@example.invalid`)
const password = randomUUID()
const { verifyBrowser } = require('./migration-browser.cjs')
let checks = 0
function check(condition, message) { assert(condition, message); checks++; console.log(`PASS ${message}`) }
class Client {
  cookies = new Map()
  capture(response) {
    for (const cookie of response.headers.getSetCookie()) {
      const first = cookie.split(';')[0], index = first.indexOf('=')
      this.cookies.set(first.slice(0, index), first.slice(index + 1))
    }
  }
  async request(url, method = 'GET', body) {
    const form = body instanceof FormData
    const response = await fetch(base + url, {
      method, redirect: 'manual', signal: AbortSignal.timeout(120000),
      headers: { Cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; '),
        ...(body && !form ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? form ? body : JSON.stringify(body) : undefined,
    })
    this.capture(response)
    return response
  }
  async json(url, method, body) {
    const response = await this.request(url, method, body)
    return { status: response.status, data: await response.json() }
  }
  async login(email) {
    const csrf = await this.json('/api/auth/csrf')
    const response = await fetch(base + '/api/auth/callback/credentials', {
      method: 'POST', redirect: 'manual',
      headers: { Cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; '),
        'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrfToken: csrf.data.csrfToken, email, password, json: 'true', callbackUrl: base }),
    })
    this.capture(response)
    check((await this.json('/api/auth/session')).data.user?.email === email, 'Normal credentials callback establishes the correct session')
  }
}
async function main() {
  const artist = new Client(), fan = new Client(), anonymous = new Client()
  const folder = 'generated-artifacts/migration'
  fs.mkdirSync(folder, { recursive: true })
  try {
    for (const [index, role] of ['artist', 'fan'].entries()) {
      const response = await anonymous.json('/api/signup', 'POST', {
        role, email: emails[index], password, fullName: 'Disposable Migration QA',
        artistName: `Migration QA ${run}`, marketingConsent: false,
      })
      check(response.status === 200 && response.data.success, `${role} registration succeeds without payment or marketing consent`)
    }
    await artist.login(emails[0]); await fan.login(emails[1])
    check((await artist.json('/api/auth/session')).data.user.role === 'artist', 'Artist role is preserved')
    check((await fan.json('/api/auth/session')).data.user.role === 'fan', 'Fan role is preserved')
    const profile = await artist.json('/api/artist/me')
    const artistId = profile.data.artist.id
    check(profile.status === 200, 'Artist dashboard loads the owned profile')
    const updated = await artist.json('/api/artist/me', 'PATCH', { bio: 'Disposable migration biography', location: 'Test location' })
    check(updated.status === 200, 'Artist can save a profile change')
    const publicProfile = await anonymous.json(`/api/artist/${profile.data.artist.slug}`)
    check(publicProfile.data.artist.bio === 'Disposable migration biography', 'Saved biography is visible to another session')
    check(!JSON.stringify(publicProfile.data).includes('membershipReceiptReference'), 'Public profile does not reveal payment evidence')
    const followed = await fan.json('/api/follow', 'POST', { artistId })
    check(followed.status === 200 && followed.data.following, 'Fan can follow the disposable artist')
    check((await fan.json(`/api/follow?artistId=${artistId}`)).data.isFollowing, 'Following survives a fresh request')
    check(!(await fan.json('/api/follow', 'POST', { artistId })).data.following, 'Fan can unfollow')
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=523:duration=36', '-q:a', '7', `${folder}/fixture.mp3`])
    const form = new FormData()
    form.set('type', 'audio')
    form.set('file', new Blob([fs.readFileSync(`${folder}/fixture.mp3`)], { type: 'audio/mpeg' }), 'fixture.mp3')
    const uploaded = await artist.json('/api/upload', 'POST', form)
    check(uploaded.status === 200 && uploaded.data.url && uploaded.data.previewUrl, 'MP3 upload creates a protected original and separate preview')
    const created = await artist.json('/api/tracks', 'POST', {
      title: `Disposable migration track ${run}`, fileUrl: uploaded.data.url, priceCents: 500, currency: 'GBP', genre: 'Rock',
    })
    check(created.status === 200 && created.data.id, 'Artist can publish the protected upload at its original GBP minimum')
    const id = created.data.id
    check((await anonymous.json(`/api/tracks?search=${encodeURIComponent(run)}`)).data.some(track => track.id === id), 'Discovery can find the published disposable recording')
    check((await anonymous.request(uploaded.data.url)).status === 403, 'Anonymous callers cannot read the original upload')
    check((await fan.request(`/api/tracks/${id}/audio?download=1`)).status === 403, 'Unpaid fan cannot download the full recording')
    const preview = await anonymous.request(`/api/tracks/${id}/audio?preview=1`)
    check(preview.status === 200 && preview.headers.get('content-type')?.includes('audio/'), 'Public preview plays through the original audio gateway')
    const previewBytes = Buffer.from(await preview.arrayBuffer())
    fs.writeFileSync(`${folder}/preview.mp3`, previewBytes)
    const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', `${folder}/preview.mp3`]).toString())
    check(duration >= 29 && duration < 31, 'Public preview is physically limited to 30 seconds')
    const ownerAudio = await artist.request(`/api/tracks/${id}/audio?download=1`)
    check(ownerAudio.status === 200, 'Owner can download the original')
    check((await fan.json('/api/fan/library')).data.length === 0, 'Unpaid fan library does not inherit paid music')
    const studio = await artist.json('/api/studio/device')
    check(studio.status === 200 && studio.data.tracks.some(track => track.id === id), 'Studio sees the owned protected upload')
    const assistant = await artist.json('/api/assistant', 'POST', { message: 'How do I upload music?', page: '/artist/dashboard/upload' })
    check(assistant.status === 200 && assistant.data.answer && assistant.data.actions.length, 'Assistant answers from the preserved knowledge and actions')
    for (const url of ['/legal', '/promoters', '/promoters-and-investors', '/coming-soon/merchandise']) {
      check((await fan.request(url)).status === 200, `${url} keeps its existing informational surface`)
    }
    checks += await verifyBrowser({ base, jars: [[...artist.cookies], [...fan.cookies]], phase: process.argv[2] === 'baseline' ? 'baseline' : 'ported' })
    const deleted = await artist.request(`/api/tracks/${id}`, 'DELETE')
    check(deleted.status === 200, 'Artist can remove the disposable recording')
    check((await anonymous.request(`/api/tracks/${id}`)).status === 404, 'Removed recording no longer resolves')
    console.log(`PASS ${checks} signup, login, profile, follow, upload, discovery, playback, privacy and assistant checks`)
  } finally {
    const users = (await pool.query('SELECT id FROM users WHERE email=ANY($1::text[])', [emails])).rows.map(row => row.id)
    const artists = (await pool.query('SELECT id FROM artists WHERE user_id=ANY($1::uuid[])', [users])).rows.map(row => row.id)
    await pool.query('DELETE FROM tracks WHERE artist_id=ANY($1::uuid[])', [artists])
    await pool.query('DELETE FROM file_blobs WHERE owner_user_id=ANY($1::uuid[])', [users])
    await pool.query('DELETE FROM membership_events WHERE artist_id=ANY($1::uuid[]) OR actor_id=ANY($2::uuid[])', [artists, users])
    await pool.query('DELETE FROM referrals WHERE referrer_artist_id=ANY($1::uuid[]) OR referred_user_id=ANY($2::uuid[])', [artists, users])
    await pool.query('DELETE FROM notifications WHERE recipient_user_id=ANY($1::uuid[])', [users])
    await pool.query('DELETE FROM artists WHERE id=ANY($1::uuid[])', [artists])
    await pool.query('DELETE FROM users WHERE id=ANY($1::uuid[])', [users])
    await pool.end()
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
