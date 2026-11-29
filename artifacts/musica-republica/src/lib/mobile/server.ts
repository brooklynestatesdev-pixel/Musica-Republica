import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { encode } from 'next-auth/jwt'
import { pool } from '@/lib/db'
import { authOptions } from '@/lib/auth'

export const hash = (s: string) => createHash('sha256').update(s).digest('hex')
export const randomToken = () => randomBytes(32).toString('hex')
export const challengeFor = (s: string) => createHash('sha256').update(s).digest('base64url')
export const proofPattern = /^[A-Za-z0-9_-]{43}$/
export function nativeCors(req: Request) {
  const origin = req.headers.get('origin')
  const ownOrigin = new URL(req.url).origin
  const allowed = !origin || origin === ownOrigin || origin === 'capacitor://localhost'
  const headers = new Headers({ 'Cache-Control': 'private, no-store', Vary: 'Origin' })
  if (origin && allowed) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type, Range')
    headers.set('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
  }
  return { allowed, headers }
}
export function json(req: Request, body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: nativeCors(req).headers })
}
export async function limitedBody(req: Request, maximum = 65536) {
  if (Number(req.headers.get('content-length')) > maximum) throw new Error('REQUEST_TOO_LARGE')
  const reader = req.body?.getReader()
  if (!reader) return new Uint8Array()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > maximum) { await reader.cancel(); throw new Error('REQUEST_TOO_LARGE') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  return Buffer.concat(chunks)
}
export async function readJson(req: Request) {
  return JSON.parse(Buffer.from(await limitedBody(req)).toString('utf8'))
}
export async function nativeUser(req: Request) {
  const bearer = req.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
  if (!bearer) return null
  const result = await pool.query(`SELECT u.id,u.email,u.full_name AS name,u.role,u.password_hash,
      s.password_version,a.id AS artist_id,a.slug AS artist_slug
    FROM native_sessions s JOIN users u ON u.id=s.user_id
    LEFT JOIN artists a ON a.user_id=u.id
    WHERE s.token_hash=$1 AND s.expires_at>NOW()`, [hash(bearer)])
  const u = result.rows[0]
  if (!u || !['fan', 'artist'].includes(u.role)) return null
  const actual = Buffer.from(hash(u.password_hash))
  const expected = Buffer.from(u.password_version)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null
  return { id: u.id, name: u.name, email: u.email, role: u.role, artistId: u.artist_id, artistSlug: u.artist_slug }
}
export async function webCookie(user: NonNullable<Awaited<ReturnType<typeof nativeUser>>>) {
  if (!authOptions.secret || typeof authOptions.secret !== 'string') throw new Error('AUTH_NOT_CONFIGURED')
  const token = await encode({ secret: authOptions.secret, maxAge: 60,
    token: { sub: user.id, id: user.id, name: user.name, email: user.email, role: user.role,
      artistId: user.artistId, artistSlug: user.artistSlug, needsProfileComplete: false } })
  // This short-lived credential never leaves the server.
  return `next-auth.session-token=${token}; __Secure-next-auth.session-token=${token}`
}
export async function existingOperation(req: NextRequest, path: string, method: string, user: Awaited<ReturnType<typeof nativeUser>>, body?: BodyInit, contentType?: string) {
  const headers = new Headers()
  if (user) headers.set('cookie', await webCookie(user))
  if (contentType) headers.set('content-type', contentType)
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded && /^[0-9a-fA-F:., ]{1,200}$/.test(forwarded)) headers.set('x-forwarded-for', forwarded)
  // Fixed shared-proxy destination, never a client-supplied host.
  // Native allowlisting is checked before this function.
  const response = await fetch(`http://localhost:80/api${path}`, {
    method, headers, body, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(90000),
  })
  return response
}
