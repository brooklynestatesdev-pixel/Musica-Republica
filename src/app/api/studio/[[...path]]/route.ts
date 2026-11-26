import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import fs from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { randomUUID } from 'node:crypto'
import { getPaymentUser } from '@/lib/payment-user'
import { pool } from '@/lib/db'
import { requestLimit } from '@/lib/request-limits'
import { interpretPrompt } from '@/lib/studio/interpret'
import { probeAudio } from '@/lib/studio/process'
import { uploadStudioAudio } from '@/lib/studio/upload'
import { assetDir, atomicJson, getAsset, listProjects, ownedProject, ownerLock, projectDir, saveProject, studioEnabled, studioRoot, workerOnline } from '@/lib/studio/store'
import type { StudioProject } from '@/lib/studio/types'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const createSchema = z.object({
  title: z.string().trim().min(1).max(100),
  prompt: z.string().max(1000), trackId: z.string().uuid().optional(), assetId: z.string().uuid().optional(),
  startSeconds: z.number().finite().min(0).max(900),
  durationSeconds: z.union([z.literal(15), z.literal(20), z.literal(30)]),
  aspect: z.enum(['landscape', 'portrait', 'square']),
  rights: z.tuple([z.literal(true), z.literal(true), z.literal(true), z.literal(true)]),
}).refine(p => !!p.trackId !== !!p.assetId, 'Choose one song source.')

async function jsonBody(req: Request) {
  const reader = req.body?.getReader()
  if (!reader) throw new Error('A request body is required.')
  const parts: Buffer[] = []; let bytes = 0
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      bytes += chunk.value.length
      if (bytes > 8192) { await reader.cancel(); throw new Error('Request is too large.') }
      parts.push(Buffer.from(chunk.value))
    }
    return JSON.parse(Buffer.concat(parts).toString())
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Invalid request JSON.')
    throw error
  }
}
function cleanProject(project: StudioProject) {
  const { ownerId, sourceId, ...safe } = project
  return safe
}
async function serveFile(req: Request, file: string, mime: string, filename?: string) {
  const stat = await fs.stat(file).catch(() => null)
  if (!stat) return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  const headers = new Headers({ 'Content-Type': mime, 'Cache-Control': 'private, no-store', 'Vary': 'Cookie', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' })
  if (filename) headers.set('Content-Disposition', `attachment; filename="${filename.replace(/[^a-zA-Z0-9_. -]/g, '_').slice(0, 100)}.mp4"`)
  let start = 0, end = stat.size - 1, status = 200
  const range = req.headers.get('range')
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match || (!match[1] && !match[2])) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } })
    start = match[1] ? Number(match[1]) : Math.max(0, stat.size - Number(match[2]))
    end = match[1] && match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= stat.size || start < 0 || end < start) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } })
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${stat.size}`); status = 206
  }
  headers.set('Content-Length', String(end - start + 1))
  return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, { status, headers })
}
type Context = { params: Promise<{ path?: string[] }> }
async function handle(req: NextRequest, context: Context) {
  try {
    if (!(await studioEnabled())) return NextResponse.json({ error: 'Studio is disabled here. This development feature has not been enabled for production.' }, { status: 503 })
    const user = await getPaymentUser()
    if (!user) return NextResponse.json({ error: 'Sign in as an artist to use the Studio.' }, { status: 401 })
    if (user.role !== 'artist') return NextResponse.json({ error: 'An artist account is required.' }, { status: 403 })
    const artist = (await pool.query('SELECT id,artist_name FROM artists WHERE user_id=$1', [user.id])).rows[0]
    if (!artist) return NextResponse.json({ error: 'Complete your artist profile first.' }, { status: 403 })
    if (req.method !== 'GET') {
      const origin = req.headers.get('origin')
      const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl.host
      if (req.headers.get('sec-fetch-site') === 'cross-site' || (origin && new URL(origin).host !== host)) {
        return NextResponse.json({ error: 'Use the Studio from this website.' }, { status: 403 })
      }
      const limited = requestLimit(req, `studio-${user.id}`, 40)
      if (limited) return limited
    }
    const segments = (await context.params).path || []
    if (!segments.length && req.method === 'GET') {
      const tracks = (await pool.query('SELECT id,title,duration FROM tracks WHERE artist_id=$1 ORDER BY created_at DESC LIMIT 100', [artist.id])).rows
      return NextResponse.json({
        enabled: true, user: { name: artist.artist_name }, tracks,
        projects: (await listProjects()).filter(p => p.ownerId === user.id).map(cleanProject),
        workerOnline: await workerOnline(), storage: 'Private workspace storage — development only',
      }, { headers: { 'Cache-Control': 'private, no-store' } })
    }
    if (segments[0] === 'interpret' && segments.length === 1 && req.method === 'POST') {
      const { prompt } = z.object({ prompt: z.string().max(1000) }).parse(await jsonBody(req))
      return NextResponse.json(interpretPrompt(prompt))
    }
    if (segments[0] === 'assets' && segments.length === 1 && req.method === 'POST') {
      return await ownerLock(user.id, async () => {
        const dirs = await fs.readdir(path.join(studioRoot, 'assets')).catch(() => [])
        let count = 0
        for (const id of dirs) { const asset = await getAsset(id).catch(() => null); if (asset?.ownerId === user.id) count++ }
        if (count >= 12) throw new Error('Development storage limit reached: 12 uploaded sources per artist.')
        const { ownerId, ...asset } = await uploadStudioAudio(req, user.id)
        return NextResponse.json(asset)
      })
    }
    if (segments[0] === 'projects' && segments.length === 1 && req.method === 'POST') {
      const input = createSchema.parse(await jsonBody(req)), spec = interpretPrompt(input.prompt)
      return await ownerLock(user.id, async () => {
        const all = (await listProjects(true)).filter(p => p.ownerId === user.id)
        if (all.some(p => p.status === 'queued' || p.status === 'running')) throw new Error('Your previous render is still processing.')
        if (all.filter(p => p.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10)).length >= 10) throw new Error('The development limit is 10 projects per day.')
        let sourceId = input.assetId
        if (input.trackId) {
          const track = (await pool.query(`SELECT coalesce(nullif(full_audio_url,''),file_url) AS source FROM tracks WHERE id=$1 AND artist_id=$2`, [input.trackId, artist.id])).rows[0]
          const blobId = /^\/api\/files\/([0-9a-f-]{36})$/i.exec(track?.source || '')?.[1]
          if (!blobId) throw new Error('This song needs a protected upload. Upload an authorized audio file in the Studio instead.')
          const blob = (await pool.query('SELECT data,owner_user_id FROM file_blobs WHERE id=$1', [blobId])).rows[0]
          if (!blob || (blob.owner_user_id && blob.owner_user_id !== user.id) || blob.data.length > 30 * 1024 * 1024) throw new Error('The selected song source is unavailable.')
          sourceId = randomUUID()
          await fs.mkdir(assetDir(sourceId), { recursive: true })
          try {
            await fs.writeFile(path.join(assetDir(sourceId), 'audio'), blob.data, { mode: 0o600 })
            const duration = await probeAudio(path.join(assetDir(sourceId), 'audio'))
            await atomicJson(path.join(assetDir(sourceId), 'asset.json'), { id: sourceId, ownerId: user.id, duration, bytes: blob.data.length, name: input.title })
          } catch (error) { await fs.rm(assetDir(sourceId), { recursive: true, force: true }); throw error }
        }
        const asset = await getAsset(sourceId!).catch(() => null)
        if (!asset || asset.ownerId !== user.id) throw new Error('NOT_FOUND')
        if (input.startSeconds + input.durationSeconds > asset.duration + 0.01) throw new Error('The selected segment extends beyond the song. Choose an earlier start or shorter duration.')
        const now = new Date().toISOString()
        const project: StudioProject = {
          id: randomUUID(), ownerId: user.id, artistName: artist.artist_name, title: input.title,
          prompt: input.prompt, sourceId: sourceId!, startSeconds: input.startSeconds,
          durationSeconds: input.durationSeconds, aspect: input.aspect, status: 'queued', stage: 'Queued',
          progress: 0, createdAt: now, updatedAt: now, rights: input.rights, spec, attempt: 0,
        }
        await saveProject(project)
        return NextResponse.json(cleanProject(project), { status: 201 })
      })
    }
    if (segments[0] === 'projects' && segments[1]) {
      const p = await ownedProject(segments[1], user.id)
      if (segments.length === 2 && req.method === 'GET') return NextResponse.json(cleanProject(p), { headers: { 'Cache-Control': 'private, no-store' } })
      if (segments[2] === 'video' && segments.length === 3 && req.method === 'GET' && p.status === 'succeeded') {
        return serveFile(req, path.join(projectDir(p.id), 'output.mp4'), 'video/mp4', req.nextUrl.searchParams.get('download') === '1' ? p.title : undefined)
      }
      if (segments[2] === 'thumbnail' && segments.length === 3 && req.method === 'GET' && p.status === 'succeeded') {
        return serveFile(req, path.join(projectDir(p.id), 'thumbnail.jpg'), 'image/jpeg')
      }
      if (segments[2] === 'cancel' && segments.length === 3 && req.method === 'POST') {
        if (!['queued', 'running'].includes(p.status)) throw new Error('Only queued or running renders can be cancelled.')
        await fs.writeFile(path.join(projectDir(p.id), 'cancel'), '')
        if (p.status === 'queued') { p.status = 'cancelled'; p.stage = 'Cancelled'; await saveProject(p) }
        return NextResponse.json(cleanProject({ ...p, cancelRequested: true }))
      }
      if (segments[2] === 'retry' && segments.length === 3 && req.method === 'POST') {
        return await ownerLock(user.id, async () => {
          if (!['failed', 'cancelled'].includes(p.status) || p.attempt >= 2) throw new Error('This project cannot be retried. Create a new project.')
          if ((await listProjects()).some(q => q.ownerId === user.id && ['queued', 'running'].includes(q.status))) throw new Error('A render is already queued for your account.')
          await fs.rm(path.join(projectDir(p.id), 'cancel'), { force: true })
          p.status = 'queued'; p.stage = 'Queued'; p.progress = 0; delete p.error; delete p.output
          await saveProject(p); return NextResponse.json(cleanProject(p))
        })
      }
      if (segments.length === 2 && req.method === 'DELETE') {
        if (['running', 'queued'].includes(p.status)) throw new Error('Cancel the render and wait for it to stop before deleting.')
        await atomicJson(path.join(projectDir(p.id), 'project.json'), { ...p, deletedAt: new Date().toISOString() })
        return NextResponse.json({ ok: true })
      }
    }
    return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Studio request failed.'
    if (message === 'NOT_FOUND' || (error as NodeJS.ErrnoException)?.code === 'ENOENT') return NextResponse.json({ error: 'Not found.' }, { status: 404 })
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Check the form values, source, segment and all four rights confirmations.' }, { status: 400 })
    if (/^(E[A-Z]+:|permission denied|Unexpected end)/i.test(message)) return NextResponse.json({ error: 'The Studio could not process this request. Please try again.' }, { status: 400 })
    return NextResponse.json({ error: message.slice(0, 220) }, { status: 400 })
  }
}
export const GET = handle
export const POST = handle
export const DELETE = handle
