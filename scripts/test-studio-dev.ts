import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import bcrypt from 'bcryptjs'
import { pool } from '../src/lib/db'
import { studioRoot, listProjects, assetDir, getAsset, projectDir } from '../src/lib/studio/store'

const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
const ids: string[] = [randomUUID(), randomUUID(), randomUUID()]
const password = randomUUID(), suffix = randomUUID()
const emails = ids.map((_, i) => `studio-${suffix}-${i}@example.invalid`)
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
let checks = 0
function check(value: unknown, why: string) { assert(value, why); checks++; console.log(`PASS ${why}`) }
class Client {
  cookies = new Map<string, string>()
  headers() { return { Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ') } }
  capture(r: Response) { for (const item of r.headers.getSetCookie()) { const first = item.split(';')[0], i = first.indexOf('='); this.cookies.set(first.slice(0, i), first.slice(i + 1)) } }
  async request(url: string, method = 'GET', body?: unknown, headers = {}) {
    const r = await fetch(base + url, { method, headers: { ...this.headers(), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined, redirect: 'manual', signal: AbortSignal.timeout(60000) })
    this.capture(r); return r
  }
  async json(url: string, method = 'GET', body?: unknown) {
    const r = await this.request(url, method, body); return { status: r.status, data: await r.json() }
  }
  async login(email: string) {
    const csrf = await this.json('/api/auth/csrf')
    const r = await fetch(base + '/api/auth/callback/credentials', { method: 'POST', redirect: 'manual',
      headers: { ...this.headers(), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrfToken: csrf.data.csrfToken, email, password, json: 'true', callbackUrl: base }) })
    this.capture(r)
    check((await this.json('/api/auth/session')).data.user?.email === email, 'Credential login matches the disposable test account')
  }
  async upload(buffer: Buffer, name: string) {
    const data = new FormData(); data.set('file', new Blob([new Uint8Array(buffer)]), name)
    const r = await fetch(base + '/api/studio/assets', { method: 'POST', headers: this.headers(), body: data })
    return { status: r.status, data: await r.json() }
  }
}
async function main() {
  const [artist, other, fan, anon] = Array.from({ length: 4 }, () => new Client())
  const blobId = randomUUID(), trackId = randomUUID()
  try {
    const hash = await bcrypt.hash(password, 10)
    for (let i = 0; i < ids.length; i++) {
      await pool.query('INSERT INTO users(id,email,password_hash,full_name,role) VALUES($1,$2,$3,$4,$5)', [ids[i], emails[i], hash, 'Studio QA', i === 2 ? 'fan' : 'artist'])
      if (i < 2) await pool.query('INSERT INTO artists(user_id,artist_name,slug,referral_code) VALUES($1,$2,$3,$4)', [ids[i], 'Studio QA Artist', `studio-${suffix}-${i}`, `studio-${suffix}-${i}`])
    }
    await artist.login(emails[0]); await other.login(emails[1]); await fan.login(emails[2])
    check((await anon.json('/api/studio')).status === 401, 'Anonymous visitors cannot read Studio data')
    check((await fan.json('/api/studio')).status === 403, 'Fans cannot use artist Studio endpoints')
    const initial = await artist.json('/api/studio')
    check(initial.status === 200 && initial.data.workerOnline, 'Artist Studio loads with a real worker online')
    check((await artist.upload(Buffer.from('not audio'), 'fake.mp3')).status === 400, 'Fake audio signature rejected')
    check((await artist.upload(Buffer.from('RIFFbadcorruptaudio'), 'corrupt.wav')).status === 400, 'Corrupt media with plausible signature rejected')
    const wav = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=220:sample_rate=22050:duration=18', '-f', 'wav', 'pipe:1'], { maxBuffer: 2 * 1024 * 1024 })
    await fs.mkdir('generated-artifacts', { recursive: true })
    const audioPath = path.resolve('generated-artifacts/studio-qa-audio.wav')
    await fs.writeFile(audioPath, wav)
    const uploaded = await artist.upload(wav, 'synthetic-authorized.wav')
    check(uploaded.status === 200 && uploaded.data.duration >= 18, `Valid streamed audio upload (${uploaded.status}; ${uploaded.data.error || 'accepted'})`)
    const input = { title: 'Studio QA real video', prompt: 'A futuristic African city at night, neon lights, dancers and moving cameras',
      assetId: uploaded.data.id, startSeconds: 1, durationSeconds: 15, aspect: 'landscape', rights: [true, true, true, true] }
    const interpreted = await artist.json('/api/studio/interpret', 'POST', { prompt: input.prompt })
    check(interpreted.status === 200 && interpreted.data.unsupported.length > 0 && interpreted.data.scene === 'city', 'Local interpretation honestly flags unsupported dancers')
    check((await artist.json('/api/studio/projects', 'POST', { ...input, rights: [false, true, true, true] })).status === 400, 'Rights gate rejects incomplete confirmation')
    check((await other.json('/api/studio/projects', 'POST', input)).status === 404, 'Another artist cannot render the source asset')
    check((await artist.json('/api/studio/projects', 'POST', { ...input, startSeconds: 10 })).status === 400, 'Out-of-bounds segment rejected')
    const created = await artist.json('/api/studio/projects', 'POST', input)
    check(created.status === 201, `Project created and genuinely queued (${created.status})`)
    const projectId = created.data.id
    for (const endpoint of ['', '/video', '/thumbnail']) check((await other.json(`/api/studio/projects/${projectId}${endpoint}`)).status === 404, `Cross-artist access denied for project${endpoint}`)
    let final
    for (let i = 0; i < 120; i++) {
      final = (await artist.json(`/api/studio/projects/${projectId}`)).data
      if (['failed', 'succeeded', 'cancelled'].includes(final.status)) break
      await sleep(1000)
    }
    check(final.status === 'succeeded' && final.output?.avDeltaMs <= 40, `Real worker produced verified MP4 (${final.stage})`)
    const range = await artist.request(`/api/studio/projects/${projectId}/video`, 'GET', undefined, { Range: 'bytes=0-1023' })
    check(range.status === 206 && (await range.arrayBuffer()).byteLength === 1024, 'Private video range response returns requested bytes')
    const badRange = await artist.request(`/api/studio/projects/${projectId}/video`, 'GET', undefined, { Range: 'bytes=999999999999-' })
    check(badRange.status === 416, 'Out-of-bounds video range rejected')
    const download = await artist.request(`/api/studio/projects/${projectId}/video?download=1`)
    check(download.status === 200 && download.headers.get('content-disposition')?.includes('attachment'), 'Owner can download the real MP4')
    await download.body?.cancel()
    const relogged = new Client(); await relogged.login(emails[0])
    check((await relogged.json('/api/studio')).data.projects.some((p: any) => p.id === projectId), 'Project survives a fresh authenticated session')
    // Browser helper uses this fixture only while accounts exist.
    const { studioBrowser } = require('./lib/studio-browser.cjs')
    checks += await studioBrowser({ base, cookies: [...artist.cookies], projectId, audioPath })
    const cancelled = await artist.json('/api/studio/projects', 'POST', { ...input, durationSeconds: 15 })
    check(cancelled.status === 201, 'Second real project can be queued after completion')
    check((await artist.json(`/api/studio/projects/${cancelled.data.id}/cancel`, 'POST')).status === 200, 'Cancel request accepted')
    for (let i = 0; i < 10; i++) {
      if ((await artist.json(`/api/studio/projects/${cancelled.data.id}`)).data.status === 'cancelled') break
      await sleep(500)
    }
    check((await artist.json(`/api/studio/projects/${cancelled.data.id}`)).data.status === 'cancelled', 'Queued/running render actually stops after cancellation')
    await pool.query("INSERT INTO file_blobs(id,data,mime_type,original_name,size_bytes,owner_user_id,purpose) VALUES($1,$2,'audio/wav','studio-fixture.wav',$3,$4,'audio')", [blobId, wav, wav.length, ids[0]])
    const artistId = (await pool.query('SELECT id FROM artists WHERE user_id=$1', [ids[0]])).rows[0].id
    await pool.query('INSERT INTO tracks(id,artist_id,title,file_url,duration) VALUES($1,$2,$3,$4,18)', [trackId, artistId, 'Studio owned catalogue song', `/api/files/${blobId}`])
    const catalogue = await artist.json('/api/studio/projects', 'POST', { ...input, assetId: undefined, trackId })
    check(catalogue.status === 201, 'Existing owned catalogue song can be selected without exposing its source')
    check((await other.json('/api/studio/projects', 'POST', { ...input, assetId: undefined, trackId })).status === 400, 'Another artist cannot select the catalogue song')
    await artist.json(`/api/studio/projects/${catalogue.data.id}/cancel`, 'POST')
    await sleep(1000)
    check((await artist.json(`/api/studio/projects/${projectId}`, 'DELETE')).status === 200, 'Owner can soft-delete completed project')
    check((await artist.json(`/api/studio/projects/${projectId}`)).status === 404, 'Deleted project no longer accessible')
    console.log(`PASS ${checks} development Studio checks; real artist sessions, worker-rendered MP4 and browser playback`)
  } finally {
    for (const p of await listProjects()) if (ids.includes(p.ownerId)) {
      await fs.writeFile(path.join(projectDir(p.id), 'cancel'), '').catch(() => {})
      await sleep(600)
      await fs.rm(projectDir(p.id), { recursive: true, force: true })
    }
    // Include soft-deleted fixtures in cleanup, without touching other owners.
    const dirs = await fs.readdir(path.join(studioRoot, 'projects')).catch(() => [])
    for (const dir of dirs) {
      const p = JSON.parse(await fs.readFile(path.join(studioRoot, 'projects', dir, 'project.json'), 'utf8').catch(() => '{}'))
      if (ids.includes(p.ownerId)) await fs.rm(projectDir(dir), { recursive: true, force: true })
    }
    for (const id of await fs.readdir(path.join(studioRoot, 'assets')).catch(() => [])) {
      const asset = await getAsset(id).catch(() => null)
      if (asset && ids.includes(asset.ownerId)) await fs.rm(assetDir(id), { recursive: true, force: true })
    }
    await pool.query('DELETE FROM tracks WHERE id=$1', [trackId])
    await pool.query('DELETE FROM file_blobs WHERE id=$1', [blobId])
    await pool.query('DELETE FROM artists WHERE user_id = ANY($1::uuid[])', [ids])
    await pool.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [ids])
    await pool.end()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
