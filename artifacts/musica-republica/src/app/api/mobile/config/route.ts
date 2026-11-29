import { json, nativeCors } from '@/lib/mobile/server'
import { releaseBlockers } from '@/lib/mobile/policy'
export const dynamic = 'force-dynamic'
export function GET(req: Request) {
  if (!nativeCors(req).allowed) return json(req, { error: 'Origin not allowed.' }, 403)
  return json(req, { digitalPurchases: false, appStoreReady: false, authentication: 'system-browser-pkce', releaseBlockers })
}
export function OPTIONS(req: Request) { return new Response(null, { status: nativeCors(req).allowed ? 204 : 403, headers: nativeCors(req).headers }) }
