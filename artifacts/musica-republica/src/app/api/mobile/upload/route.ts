import { NextRequest } from 'next/server'
import { existingOperation, json, limitedBody, nativeCors, nativeUser } from '@/lib/mobile/server'
export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  try {
    const user = await nativeUser(req)
    if (!user) return json(req, { error: 'Please sign in again.' }, 401)
    if (user.role !== 'artist') return json(req, { error: 'An artist account is required.' }, 403)
    const type = req.headers.get('content-type') || ''
    if (!type.startsWith('multipart/form-data;')) return json(req, { error: 'Choose a file.' }, 400)
    const body = await limitedBody(req, 20 * 1024 * 1024)
    const response = await existingOperation(req, '/upload', 'POST', user, body, type)
    return json(req, await response.json(), response.status)
  } catch (e) {
    return json(req, { error: 'Upload failed. iPhone uploads are limited to 20 MB including form data.' },
      e instanceof Error && e.message === 'REQUEST_TOO_LARGE' ? 413 : 503)
  }
}
export function OPTIONS(req: Request) { return new Response(null, { status: nativeCors(req).allowed ? 204 : 403, headers: nativeCors(req).headers }) }
