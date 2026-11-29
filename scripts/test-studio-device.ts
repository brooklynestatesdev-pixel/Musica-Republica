import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import { pool } from '../src/lib/db'

const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
const ids: string[] = [randomUUID(), randomUUID(), randomUUID()]
const suffix = randomUUID(), password = randomUUID(), blobId = randomUUID(), trackId = randomUUID()
const emails = ids.map((_, i) => `studio-device-${suffix}-${i}@example.invalid`)
let checks = 0
function check(value: unknown, reason: string) { assert(value, reason); checks++; console.log(`PASS ${reason}`) }
class Client {
  cookies = new Map<string, string>()
  headers() { return { Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ') } }
  capture(r: Response) { for (const item of r.headers.getSetCookie()) { const first = item.split(';')[0], i = first.indexOf('='); this.cookies.set(first.slice(0, i), first.slice(i + 1)) } }
  async get(url: string) {
    const r = await fetch(base + url, { headers: this.headers(), signal: AbortSignal.timeout(60000) })
    this.capture(r); return r
  }
  async login(email: string) {
    const csrf = await (await this.get('/api/auth/csrf')).json()
    const r = await fetch(base + '/api/auth/callback/credentials', { method: 'POST', redirect: 'manual',
      headers: { ...this.headers(), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrfToken: csrf.csrfToken, email, password, json: 'true', callbackUrl: base }) })
    this.capture(r)
    check((await (await this.get('/api/auth/session')).json()).user?.email === email, 'Disposable account signs in through normal credentials')
  }
}
async function main() {
  try {
    const hash = await bcrypt.hash(password, 10)
    for (let i = 0; i < ids.length; i++) {
      await pool.query('INSERT INTO users(id,email,password_hash,full_name,role) VALUES($1,$2,$3,$4,$5)', [ids[i], emails[i], hash, 'Device Studio QA', i === 2 ? 'fan' : 'artist'])
      if (i < 2) await pool.query('INSERT INTO artists(user_id,artist_name,slug,referral_code) VALUES($1,$2,$3,$4)', [ids[i], 'Device Studio QA', `device-${suffix}-${i}`, `device-${suffix}-${i}`])
    }
    await fs.mkdir('generated-artifacts/device-studio', { recursive: true })
    const audioPath = path.resolve('generated-artifacts/device-studio/authorized-source.wav')
    // Distinct intro makes a wrong segment start detectable in the actual file.
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
      'aevalsrc=0.125*sin(2*PI*if(lt(t\\,2)\\,220\\,523.25)*t):s=44100:d=36', audioPath])
    const wav = await fs.readFile(audioPath)
    await pool.query("INSERT INTO file_blobs(id,data,mime_type,original_name,size_bytes,owner_user_id,purpose) VALUES($1,$2,'audio/wav','device-source.wav',$3,$4,'audio')", [blobId, wav, wav.length, ids[0]])
    const artistId = (await pool.query('SELECT id FROM artists WHERE user_id=$1', [ids[0]])).rows[0].id
    await pool.query('INSERT INTO tracks(id,artist_id,title,file_url,duration) VALUES($1,$2,$3,$4,36)', [trackId, artistId, 'Device QA owned song', `/api/files/${blobId}`])
    const [artist, other, fan, anon] = Array.from({ length: 4 }, () => new Client())
    await artist.login(emails[0]); await other.login(emails[1]); await fan.login(emails[2])
    check((await anon.get('/api/studio/device')).status === 401, 'Anonymous callers cannot read artist Studio data')
    check((await fan.get('/api/studio/device')).status === 403, 'Fan accounts cannot read artist Studio data')
    const result = await artist.get('/api/studio/device'), data = await result.json()
    check(result.status === 200 && data.user.id === ids[0] && data.tracks.some((t: any) => t.id === trackId && t.available), 'Device endpoint works without a server render worker')
    check(result.headers.get('cache-control')?.includes('no-store'), 'Artist catalogue response is private and uncached')
    check((await other.get(`/api/studio/device?trackId=${trackId}`)).status === 404, 'Another artist cannot download the source song')
    check((await artist.get('/api/studio/device?trackId=not-a-uuid')).status === 404, 'Malformed source identifiers rejected')
    const source = await artist.get(`/api/studio/device?trackId=${trackId}`)
    check(source.status === 200 && Buffer.from(await source.arrayBuffer()).equals(wav), 'Only the owning artist can read exact original audio bytes')
    check((await (await other.get('/api/studio/device')).json()).tracks.length === 0, 'Artist catalogue does not disclose other artists’ tracks')
    const { deviceStudioBrowser } = require('./lib/device-studio-browser.cjs')
    checks += await deviceStudioBrowser({ base, cookies: [...artist.cookies], audioPath, trackId, onlyUnsupported: process.argv.includes('--unsupported-only'), onlyCartoon: process.argv.includes('--cartoon-only') })
    console.log(`PASS ${checks} device Studio checks; no paid API, upload, server rendering or new storage`)
  } finally {
    await pool.query('DELETE FROM tracks WHERE id=$1', [trackId])
    await pool.query('DELETE FROM file_blobs WHERE id=$1', [blobId])
    // The existing dashboard initializes a fixture membership; remove only
    // fixture events before the artist row cascades its membership record.
    await pool.query('DELETE FROM membership_events WHERE artist_id IN (SELECT id FROM artists WHERE user_id=ANY($1::uuid[]))', [ids])
    await pool.query('DELETE FROM artists WHERE user_id=ANY($1::uuid[])', [ids])
    await pool.query('DELETE FROM users WHERE id=ANY($1::uuid[])', [ids])
    await pool.end()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
