// Development-only local queue. No HTTP rendering and no production services.
import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn, ChildProcess } from 'node:child_process'
import { atomicJson, getProject, listProjects, projectDir, saveProject, studioRoot } from '../src/lib/studio/store'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
let stopping = false, render: ChildProcess | undefined
function killRender() {
  if (render?.pid) { try { process.kill(-render.pid, 'SIGKILL') } catch {} }
}
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => { stopping = true; killRender() })
async function main() {
  if (process.env.REPLIT_DEPLOYMENT || process.env.NODE_ENV === 'production') throw new Error('This worker is development only.')
  await fs.mkdir(studioRoot, { recursive: true })
  const lock = path.join(studioRoot, 'worker.lock')
  try {
    const old = JSON.parse(await fs.readFile(lock, 'utf8'))
    try { process.kill(old.pid, 0); throw new Error('A Studio worker is already running.') }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ESRCH') throw error }
    await fs.rm(lock)
  } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error }
  await fs.writeFile(lock, JSON.stringify({ pid: process.pid }), { flag: 'wx' })
  const fontDir = path.join(studioRoot, 'fonts')
  try {
    await fs.mkdir(fontDir, { recursive: true })
    await fs.copyFile('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', path.join(fontDir, 'DejaVuSans.ttf'))
    await fs.copyFile('/usr/share/doc/fonts-dejavu-core/copyright', path.join(fontDir, 'LICENSE.txt'))
    await fs.writeFile(path.join(studioRoot, 'enabled'), 'Development workspace only\n')
    for (const p of await listProjects()) if (p.status === 'running') {
      // A lost local worker never leaves a render looking permanently active.
      p.status = 'failed'; p.stage = 'Worker interrupted'; p.error = 'The development worker stopped. Retry this render.'
      await saveProject(p)
      for (const name of ['output.partial.mp4', 'output.mp4', 'thumbnail.jpg']) await fs.rm(path.join(projectDir(p.id), name), { force: true })
    }
    console.log('Studio development worker ready. One render at a time; private workspace storage.')
    while (!stopping) {
      await atomicJson(path.join(studioRoot, 'heartbeat.json'), { at: Date.now() })
      const p = (await listProjects()).filter(p => p.status === 'queued').sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]
      if (!p) { await delay(1000); continue }
      if (await fs.stat(path.join(projectDir(p.id), 'cancel')).then(() => true, () => false)) {
        p.status = 'cancelled'; p.stage = 'Cancelled'; await saveProject(p); continue
      }
      p.status = 'running'; p.stage = 'Starting renderer'; p.attempt++; await saveProject(p)
      console.log(JSON.stringify({ jobId: p.id, event: 'render_started' }))
      const start = Date.now()
      render = spawn(process.execPath, ['--max-old-space-size=512', '-r', 'esbuild-register', 'scripts/studio-render.ts', p.id],
        { cwd: process.cwd(), detached: true, stdio: ['ignore', 'ignore', 'pipe'] })
      render.stderr?.resume()
      let cancelled = false, timedOut = false
      const monitor = setInterval(async () => {
        await atomicJson(path.join(studioRoot, 'heartbeat.json'), { at: Date.now() }).catch(() => {})
        cancelled = await fs.stat(path.join(projectDir(p.id), 'cancel')).then(() => true, () => false)
        timedOut = Date.now() - start > 120000
        if (cancelled || timedOut || stopping) killRender()
      }, 500)
      const code = await new Promise<number | null>(resolve => {
        render!.once('error', () => resolve(-1)); render!.once('close', resolve)
      })
      clearInterval(monitor); render = undefined
      const latest = await getProject(p.id)
      cancelled = cancelled || await fs.stat(path.join(projectDir(p.id), 'cancel')).then(() => true, () => false)
      if (code !== 0 || latest.status !== 'succeeded' || cancelled) {
        latest.status = cancelled ? 'cancelled' : 'failed'
        latest.stage = cancelled ? 'Cancelled' : timedOut ? 'Timed out' : 'Render failed'
        latest.error = cancelled ? undefined : timedOut ? 'The development render exceeded two minutes. Try a shorter segment.' : 'Rendering was interrupted or exceeded available capacity. Try a shorter segment and retry.'
        delete latest.output
        for (const name of ['output.partial.mp4', 'output.mp4', 'thumbnail.jpg']) await fs.rm(path.join(projectDir(p.id), name), { force: true })
        await saveProject(latest)
      }
      console.log(JSON.stringify({ jobId: p.id, event: (await getProject(p.id)).status, seconds: (Date.now() - start) / 1000 }))
    }
  } finally {
    killRender()
    await fs.rm(lock, { force: true })
    await fs.rm(path.join(studioRoot, 'heartbeat.json'), { force: true })
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
