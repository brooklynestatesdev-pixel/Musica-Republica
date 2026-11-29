import { NextRequest } from 'next/server'
import { existingOperation, json, nativeCors, nativeUser, readJson } from '@/lib/mobile/server'
import { nativeOperation, withoutCheckout } from '@/lib/mobile/policy'
import { requestLimit } from '@/lib/request-limits'
export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  const limited = requestLimit(req, 'mobile-request', 500)
  if (limited) return limited
  try {
    const b = await readJson(req)
    const op = nativeOperation(b.path, b.method || 'GET')
    if (!op) return json(req, { error: 'This operation is not available in the iPhone app.' }, 403)
    const user = await nativeUser(req)
    if (op.authenticated && !user) return json(req, { error: 'Please sign in again.' }, 401)
    if (op.path.split('?')[0] === '/follow' && b.body?.artistId &&
        !/^[a-f0-9-]{36}$/i.test(b.body.artistId)) return json(req, { error: 'Invalid artist.' }, 400)
    const response = await existingOperation(req, op.path, op.method, user,
      op.method === 'GET' ? undefined : JSON.stringify(b.body || {}), 'application/json')
    if (response.status >= 300 && response.status < 400) return json(req, { error: 'This operation requires a separate web flow.' }, 409)
    const payload = await response.json()
    return json(req, withoutCheckout(payload), response.status)
  } catch (e) {
    return json(req, { error: e instanceof Error && e.message === 'REQUEST_TOO_LARGE' ? 'Request is too large.' : 'Could not complete this request. Please retry.' },
      e instanceof SyntaxError ? 400 : e instanceof Error && e.message === 'REQUEST_TOO_LARGE' ? 413 : 503)
  }
}
export function OPTIONS(req: Request) { return new Response(null, { status: nativeCors(req).allowed ? 204 : 403, headers: nativeCors(req).headers }) }
