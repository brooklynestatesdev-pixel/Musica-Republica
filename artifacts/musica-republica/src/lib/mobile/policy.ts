// This is an explicit native capability boundary, not user-agent detection.
const uuid = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'
const publicRules: [RegExp, string[]][] = [
  [/^\/tracks$/, ['GET']],
  [new RegExp(`^/tracks/${uuid}$`), ['GET']],
  [/^\/artist\/[a-z0-9][a-z0-9-]{0,199}$/, ['GET']],
  [/^\/curated$/, ['GET']],
  [/^\/leaderboard$/, ['GET']],
  [/^\/founding-artist\/stats$/, ['GET']],
  [/^\/signup$/, ['POST']],
  [/^\/auth\/forgot-password$/, ['POST']],
  [/^\/assistant$/, ['POST']],
]
const memberRules: [RegExp, string[]][] = [
  [/^\/artist\/me$/, ['GET', 'PATCH']],
  [/^\/artist\/membership$/, ['GET']],
  [/^\/fan\/library$/, ['GET']],
  [/^\/follow$/, ['GET', 'POST']],
  [/^\/notifications$/, ['GET', 'PATCH']],
  [/^\/tracks$/, ['POST']],
  [new RegExp(`^/tracks/${uuid}$`), ['PATCH', 'DELETE']],
]
export function nativeOperation(path: unknown, method: unknown) {
  if (typeof path !== 'string' || typeof method !== 'string' || path.length > 1200 ||
      /[%\\#\s]/.test(path) || !path.startsWith('/') || path.startsWith('//')) return null
  const parsed = new URL(path, 'https://native.invalid')
  if (`${parsed.pathname}${parsed.search}` !== path) return null
  // This route is private even though it matches the public artist slug pattern.
  if (parsed.pathname !== '/artist/me' &&
      publicRules.some(([re, methods]) => re.test(parsed.pathname) && methods.includes(method))) return { path, method, authenticated: false }
  if (memberRules.some(([re, methods]) => re.test(parsed.pathname) && methods.includes(method))) return { path, method, authenticated: true }
  return null
}
export function withoutCheckout(value: unknown): any {
  if (Array.isArray(value)) return value.map(withoutCheckout)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([key]) =>
      !/checkout|receiptReference|paymentUrl|stripe|password|autoLoginToken|providerAccountId/i.test(key)
    ).map(([key, child]) => [key, withoutCheckout(child)]))
  }
  if (typeof value === 'string' && /(?:pay\.tide\.co|checkout\.stripe\.com)/i.test(value)) return ''
  return value
}
export const releaseBlockers = [
  'A macOS Xcode simulator build and real-iPhone acceptance have not been completed.',
  'App Store digital purchases and restore are disabled; StoreKit products and verified entitlements are not implemented.',
  'In-app account deletion, content reporting, blocking and moderation require implementation before release.',
  'Production login-provider configuration and Sign in with Apple requirements require verification.',
  'Apple Developer membership, signing and App Store Connect configuration are owner-dependent.',
]
