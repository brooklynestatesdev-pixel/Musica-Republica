import { PaymentError } from '@/lib/payment-errors'

export const MONTHLY_AMOUNT_MINOR = 1000
export const MONTHLY_CURRENCY = 'EUR'
export type Settings = {
  conversion?: { enabled: boolean }
  terms: string
  creditsApproved: boolean
  enforcement: { newArtists: boolean; existingArtists: boolean; features: string[] }
  checkout: { enabled: boolean; provider: string; currency: string; minimumMinor: number; approval: string; links: { amountMinor: number; url: string }[] }
  referral: { enabled: boolean; accountingApproved: boolean; rules: { kind: 'monthly' | 'founder'; currency: 'EUR' | 'GBP'; rates: number[]; holdDays: number; minimumCashMinor: number; recurring: boolean }[] }
}
export const defaultSettings: Settings = {
  conversion: { enabled: false },
  terms: '', creditsApproved: false,
  enforcement: { newArtists: false, existingArtists: false, features: [] },
  checkout: { enabled: false, provider: 'tide', currency: 'GBP', minimumMinor: 500, approval: '', links: [] },
  referral: { enabled: false, accountingApproved: false, rules: [] },
}
export function money(value: unknown, max = 1000000): number {
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > max) throw new PaymentError('Use an integer amount in minor currency units.')
  return value as number
}
export function monthlyEnd(start: Date, anchor: number): Date {
  const result = new Date(start)
  result.setUTCDate(1)
  result.setUTCMonth(result.getUTCMonth() + 1)
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()
  result.setUTCDate(Math.min(anchor, lastDay))
  return result
}
export function validateSettings(input: unknown): Settings {
  const s = input as Settings
  if(s?.conversion!==undefined && typeof s.conversion?.enabled!=='boolean') throw new PaymentError('Invalid credit-conversion approval.')
  if(s?.conversion?.enabled && !s.creditsApproved) throw new PaymentError('Approve internal credits before enabling conversion.')
  if (!s || typeof s.terms !== 'string' || s.terms.length > 300 || typeof s.creditsApproved !== 'boolean' ||
      typeof s.enforcement?.newArtists !== 'boolean' || typeof s.enforcement.existingArtists !== 'boolean' ||
      !Array.isArray(s.enforcement.features) || s.enforcement.features.some(f => !['upload','profile','announcements'].includes(f)) ||
      typeof s.checkout?.enabled !== 'boolean' || typeof s.checkout.provider !== 'string' ||
      typeof s.checkout.currency !== 'string' || !Array.isArray(s.checkout.links) || s.checkout.links.length > 30 ||
      typeof s.checkout.approval !== 'string' || s.checkout.approval.length > 500 ||
      typeof s.referral?.enabled !== 'boolean' || typeof s.referral.accountingApproved !== 'boolean' ||
      !Array.isArray(s.referral.rules) || s.referral.rules.length > 2) throw new PaymentError('Invalid membership settings.')
  money(s.checkout.minimumMinor, 1000)
  const amounts = new Set<number>()
  for (const link of s.checkout.links) {
    if (!money(link.amountMinor, 1000) || amounts.has(link.amountMinor)) throw new PaymentError('Checkout amounts must be positive and unique.')
    amounts.add(link.amountMinor)
    let url: URL
    try { url = new URL(link.url) } catch { throw new PaymentError('Use a valid HTTPS checkout URL.') }
    if (url.protocol !== 'https:' || url.username || url.password || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) ||
        /(^|\.)(stripe\.com|localhost|tide\.co)$/.test(url.hostname) || link.url.length > 1000) {
      throw new PaymentError('EUR checkout must use an approved external HTTPS destination, not Stripe or GBP-only Tide.')
    }
  }
  if (s.checkout.enabled && (s.checkout.provider !== 'manual_external' || s.checkout.currency !== 'EUR' ||
      !s.checkout.approval.trim() || !s.checkout.links.length)) {
    throw new PaymentError('€10 billing requires explicit approval of a reusable, amount-matched EUR payment method. Tide UK is GBP-only.')
  }
  const kinds = new Set()
  for (const r of s.referral.rules) {
    if (!['monthly','founder'].includes(r.kind) || kinds.has(r.kind) || r.currency !== (r.kind === 'monthly' ? 'EUR' : 'GBP') ||
        !Array.isArray(r.rates) || !r.rates.length || r.rates.length > 3 || typeof r.recurring !== 'boolean') throw new PaymentError('Invalid referral qualification or currency.')
    kinds.add(r.kind)
    money(r.holdDays, 365); money(r.minimumCashMinor, r.kind === 'monthly' ? 1000 : 2500)
    const total = r.rates.reduce((sum, rate) => sum + money(rate, 2500), 0)
    if (!total || total > r.minimumCashMinor || (r.kind === 'founder' && r.recurring)) throw new PaymentError('Rewards must be covered by the qualifying cash amount; founder rewards are one-time.')
  }
  const approved = s.creditsApproved || s.referral.enabled || s.enforcement.newArtists || s.enforcement.existingArtists
  if (approved && !s.terms.trim()) throw new PaymentError('Record approved terms before enabling credits, referrals or restrictions.')
  if (s.referral.enabled && (!s.referral.accountingApproved || !s.referral.rules.length)) throw new PaymentError('Referral qualification, rates and accounting approval are required.')
  if ((s.enforcement.newArtists || s.enforcement.existingArtists) && (!s.checkout.enabled || !s.checkout.links.some(l=>l.amountMinor===1000))) throw new PaymentError('Do not restrict artists before a usable full-price EUR payment route is approved.')
  return JSON.parse(JSON.stringify(s))
}
