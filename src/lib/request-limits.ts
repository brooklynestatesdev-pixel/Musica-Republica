import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'

const attempts = new Map<string, { count: number; until: number }>()
// Best-effort per-process abuse protection; not a substitute for shared edge limits.
export function requestLimit(req: Request, category: string, limit = 10) {
  const now = Date.now()
  if (attempts.size > 5000) for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key)
  if (attempts.size > 10000) return NextResponse.json({ error: 'Please try again later.' }, { status: 429 })
  const source = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const key = createHash('sha256').update(`${category}:${source}`).digest('hex')
  const entry = attempts.get(key)
  if (!entry || entry.until <= now) attempts.set(key, { count: 1, until: now + 15 * 60 * 1000 })
  else {
    entry.count++
    if (entry.count > limit) return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429, headers: { 'Retry-After': '900' } })
  }
  return null
}
