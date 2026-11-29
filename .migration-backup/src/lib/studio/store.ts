import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import type { StudioAsset, StudioProject } from './types'

export const studioRoot = path.join(process.cwd(), '.local/studio-dev')
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function safeId(id: string) {
  if (!uuidPattern.test(id)) throw new Error('NOT_FOUND')
  return id
}
export async function studioEnabled() {
  // Deliberately fail closed even if production NODE_ENV is misconfigured.
  if (process.env.NODE_ENV === 'production' || process.env.REPLIT_DEPLOYMENT) return false
  try { await fs.access(path.join(studioRoot, 'enabled')); return true } catch { return false }
}
export function projectDir(id: string) { return path.join(studioRoot, 'projects', safeId(id)) }
export function assetDir(id: string) { return path.join(studioRoot, 'assets', safeId(id)) }
export async function atomicJson(file: string, value: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temp = `${file}.${randomUUID()}.tmp`
  try { await fs.writeFile(temp, JSON.stringify(value), { mode: 0o600 }); await fs.rename(temp, file) }
  finally { await fs.rm(temp, { force: true }) }
}
export async function getProject(id: string): Promise<StudioProject & { deletedAt?: string }> {
  return JSON.parse(await fs.readFile(path.join(projectDir(id), 'project.json'), 'utf8'))
}
export async function saveProject(project: StudioProject) {
  project.updatedAt = new Date().toISOString()
  await atomicJson(path.join(projectDir(project.id), 'project.json'), project)
}
export async function listProjects(includeDeleted = false): Promise<StudioProject[]> {
  const names = await fs.readdir(path.join(studioRoot, 'projects')).catch(() => [])
  const projects = await Promise.all(names.filter(n => uuidPattern.test(n)).map(id => getProject(id).catch(() => null)))
  return projects.filter((p): p is StudioProject => !!p && (includeDeleted || !p.deletedAt)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
export async function ownedProject(id: string, ownerId: string) {
  const p = await getProject(id).catch(() => null)
  if (!p || p.ownerId !== ownerId || p.deletedAt) throw new Error('NOT_FOUND')
  return p
}
export async function getAsset(id: string): Promise<StudioAsset> {
  return JSON.parse(await fs.readFile(path.join(assetDir(id), 'asset.json'), 'utf8'))
}
export async function workerOnline() {
  try {
    const heartbeat = JSON.parse(await fs.readFile(path.join(studioRoot, 'heartbeat.json'), 'utf8'))
    return Date.now() - heartbeat.at < 20000
  } catch { return false }
}
// Short-lived per-owner mutation lock: prevents concurrent creates bypassing quotas.
export async function ownerLock<T>(owner: string, fn: () => Promise<T>): Promise<T> {
  const dir = path.join(studioRoot, 'locks', safeId(owner))
  await fs.mkdir(path.dirname(dir), { recursive: true })
  try { await fs.mkdir(dir) } catch { throw new Error('Another Studio action is processing. Please retry shortly.') }
  try { return await fn() } finally { await fs.rmdir(dir) }
}
