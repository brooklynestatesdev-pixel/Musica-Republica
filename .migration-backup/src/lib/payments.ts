// Owner-provided hosted checkout. This is not a payment-verification API.
export const FOUNDING_ARTIST_PAYMENT_URL = 'https://pay.tide.co/1dd0bf1a-eac8-44d8-8d8d-a40d3b597068'
export const ARTIST_MEMBERSHIP_FEE_PENCE = 2500

export function hasPaidArtistAccess(artist: {
  membershipPaymentStatus?: string
  membershipVerifiedBy?: string | null
  membershipVerifiedAt?: Date | string | null
} | null | undefined): boolean {
  return !!artist && artist.membershipPaymentStatus === 'paid' &&
    !!artist.membershipVerifiedBy && !!artist.membershipVerifiedAt
}

export const TIDE_MIN_PENCE = 500
export const TIDE_MAX_PENCE = 300000

export function isEligibleTidePrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) &&
    value >= TIDE_MIN_PENCE && value <= TIDE_MAX_PENCE
}

export function isTideCheckoutUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 250) return false
  // No arbitrary redirects, credentials, query overrides, or lookalike domains.
  return /^https:\/\/pay\.tide\.co\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\/?$/i.test(value)
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value)
}
