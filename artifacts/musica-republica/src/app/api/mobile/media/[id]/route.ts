import { NextRequest } from 'next/server'
import { existingOperation, json, nativeCors, nativeUser } from '@/lib/mobile/server'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  const { id } = await params
  if (!/^[a-f0-9-]{36}$/i.test(id)) return json(req, { error: 'Invalid track.' }, 400)
  try {
    const user = await nativeUser(req)
    if (!user) return json(req, { error: 'Please sign in again.' }, 401)
    const response = await existingOperation(req, `/tracks/${id}/audio`, 'GET', user)
    if (!response.ok) return json(req, { error: 'This recording is not available to this account.' }, response.status)
    const headers = nativeCors(req).headers
    headers.set('Content-Type', response.headers.get('content-type') || 'audio/mpeg')
    // Whole-file native fetch only; range seeking is deliberately not proxied.
    return new Response(response.body, { status: 200, headers })
  } catch { return json(req, { error: 'Audio is temporarily unavailable.' }, 503) }
}
export function OPTIONS(req: Request) { return new Response(null, { status: nativeCors(req).allowed ? 204 : 403, headers: nativeCors(req).headers }) }
