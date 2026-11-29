import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { eq, inArray } from 'drizzle-orm'
import { db } from '../src/lib/db'
import { users, artists, tracks, purchases, tideTrackCheckouts } from '../src/lib/db/schema'

// Full HTTP/session test with disposable records. No external checkout is visited.
async function main() {
  const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
  const suffix = randomUUID()
  const ids = Array.from({ length: 4 }, () => randomUUID())
  const [adminId, artistUserId, buyerId, otherId] = ids
  const artistId = randomUUID(), trackId = randomUUID(), legacyId = randomUUID()
  const url = `https://pay.tide.co/${randomUUID()}`
  const password = randomUUID()
  const email = (i: number) => `tide-http-${suffix}-${i}@example.invalid`
  let checks = 0
  const check = (condition: unknown, label: string) => { assert(condition, label); checks++ }
  class Client {
    cookies = new Map<string, string>()
    async request(path: string, method = 'GET', body?: unknown) {
      const r = await fetch(`${base}${path}`, {
        method, redirect: 'manual', headers: {
          ...(this.cookies.size ? { Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ') } : {}),
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        }, body: body === undefined ? undefined : JSON.stringify(body),
      })
      for (const cookie of r.headers.getSetCookie()) {
        const first = cookie.split(';')[0], index = first.indexOf('=')
        this.cookies.set(first.slice(0, index), first.slice(index + 1))
      }
      const data = await r.json()
      return { status: r.status, data }
    }
    async login(i: number) {
      const csrf = await this.request('/api/auth/csrf')
      const r = await fetch(`${base}/api/auth/callback/credentials`, {
        method: 'POST', redirect: 'manual', headers: {
          Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '),
          'Content-Type': 'application/x-www-form-urlencoded',
        }, body: new URLSearchParams({ csrfToken: csrf.data.csrfToken, email: email(i), password, json: 'true', callbackUrl: base }),
      })
      for (const cookie of r.headers.getSetCookie()) {
        const first = cookie.split(';')[0], index = first.indexOf('=')
        this.cookies.set(first.slice(0, index), first.slice(index + 1))
      }
      const session = await this.request('/api/auth/session')
      check(session.data.user?.id === ids[i], 'real credentials login succeeds for disposable fixture')
    }
  }
  try {
    const hash = await bcrypt.hash(password, 10)
    await db.insert(users).values(ids.map((id, i) => ({ id, email: email(i), fullName: 'Tide HTTP synthetic test',
      role: i === 0 ? 'admin' : i === 1 ? 'artist' : 'fan', passwordHash: hash })))
    await db.insert(artists).values({ id: artistId, userId: artistUserId, artistName: 'Tide HTTP test',
      slug: `tide-http-${suffix}`, referralCode: `http-${suffix}`, totalEarnings: 1234,
      membershipPaymentStatus: 'paid', membershipVerifiedBy: adminId, membershipVerifiedAt: new Date() })
    await db.insert(tracks).values([
      { id: trackId, artistId, title: `Tide HTTP ${suffix}`, priceCents: 500, currency: 'GBP', fileUrl: `/api/files/${randomUUID()}` },
      { id: legacyId, artistId, title: `Legacy HTTP ${suffix}`, priceCents: 300, currency: 'USD', fileUrl: '/offline.html' },
    ])
    const admin = new Client(), artist = new Client(), buyer = new Client(), other = new Client(), anonymous = new Client()
    await Promise.all([admin.login(0), artist.login(1), buyer.login(2), other.login(3)])
    check((await anonymous.request('/api/payments/orders')).status === 401, 'anonymous orders blocked')
    check((await anonymous.request('/api/purchase', 'POST', { trackId })).status === 401, 'anonymous purchase blocked')
    check((await buyer.request('/api/admin/tide')).status === 403, 'buyer cannot view payment administration')
    check((await buyer.request('/api/admin/tide', 'PATCH', { action: 'approve' })).status === 403, 'buyer cannot approve')
    check((await buyer.request(`/api/tracks/${trackId}`, 'PATCH', { priceCents: 500, currency: 'GBP' })).status === 401, 'fan cannot change prices')
    check((await artist.request(`/api/tracks/${trackId}`, 'PATCH', { priceCents: 499, currency: 'GBP' })).status === 400, 'API rejects sub-minimum GBP price')
    check((await artist.request('/api/tracks', 'POST', { title: 'invalid synthetic', fileUrl: '/offline.html', priceCents: 499, currency: 'GBP' })).status === 400, 'upload API enforces minimum')
    check((await artist.request(`/api/tracks/${trackId}`, 'PATCH', { priceCents: 550, currency: 'GBP' })).status === 200, 'owner explicitly sets eligible GBP price')
    check((await buyer.request('/api/purchase', 'POST', { trackId: legacyId })).status === 409, 'legacy USD is not charged or relabelled')
    check((await buyer.request('/api/purchase', 'POST', { trackId })).status === 409, 'missing checkout blocks purchases')
    const config = { action: 'configure', trackId, url, amountPence: 550, verified: true }
    check((await admin.request('/api/admin/tide', 'PATCH', { ...config, amountPence: 500 })).status === 400, 'admin cannot attach a mismatched amount')
    check((await admin.request('/api/admin/tide', 'PATCH', config)).status === 200, 'admin configures verified price-matched checkout')
    const publicTrack = await anonymous.request(`/api/tracks/${trackId}`)
    check(publicTrack.data.checkoutReady && publicTrack.data.priceCents === 550 && publicTrack.data.currency === 'GBP', 'public track exposes correct GBP checkout eligibility')
    const started = await buyer.request('/api/purchase', 'POST', { trackId })
    check(started.status === 200 && started.data.orderId, 'authenticated purchase creates pending order')
    const orderId = started.data.orderId
    check((await buyer.request('/api/purchase', 'POST', { trackId })).data.orderId === orderId, 'repeated click reuses order')
    const order = await buyer.request(`/api/payments/orders?id=${orderId}`)
    check(order.data.canPay && order.data.checkoutUrl === url && order.data.amountCents === 550, 'only verified snapshot URL and amount used')
    check((await other.request(`/api/payments/orders?id=${orderId}`)).status === 404, 'other buyer cannot read order')
    check((await other.request('/api/payments/orders', 'PATCH', { orderId, reference: `HTTP-${suffix}` })).status === 404, 'other buyer cannot submit payment')
    check((await buyer.request('/api/payments/orders', 'PATCH', { orderId, status: 'completed' })).status === 400, 'client cannot fulfill an order')
    check((await buyer.request('/api/payments/orders', 'PATCH', { orderId, reference: `HTTP-${suffix}` })).status === 200, 'buyer submits transaction reference')
    const before = await buyer.request('/api/fan/library')
    check(!before.data.some((row: any) => row.track.id === trackId), 'unverified reference does not grant library access')
    check((await admin.request('/api/admin/tide', 'PATCH', { action: 'approve', orderId, verified: false })).status === 400, 'admin must explicitly verify in Tide')
    check((await admin.request('/api/admin/tide', 'PATCH', { action: 'approve', orderId, verified: true })).status === 200, 'verified simulated order approved')
    const after = await buyer.request('/api/fan/library')
    check(after.data.some((row: any) => row.track.id === trackId && row.currency === 'GBP'), 'verified order unlocks library entry')
    check((await buyer.request(`/api/payments/orders?id=${orderId}`)).data.status === 'completed', 'buyer sees confirmed payment status')
    check((await admin.request('/api/admin/tide', 'PATCH', { action: 'approve', orderId, verified: true })).status === 200, 'duplicate approval is safe')
    const second = await other.request('/api/purchase', 'POST', { trackId })
    check((await other.request('/api/payments/orders', 'PATCH', { orderId: second.data.orderId, reference: `http-${suffix}` })).status === 409, 'same receipt cannot pay a second order')
    const earnings = await artist.request('/api/artist/me')
    check(earnings.data.stats.totalEarnings === 1234 && earnings.data.stats.totalEarningsGbp === 440, 'GBP income kept separate from legacy USD')
    const [sold] = await db.select().from(tracks).where(eq(tracks.id, trackId))
    check(sold.salesCount === 1, 'duplicate approval records only one sale')
    check((await artist.request(`/api/tracks/${trackId}`, 'PATCH', { priceCents: 600, currency: 'GBP' })).status === 200, 'owner can change GBP price')
    check(!(await anonymous.request(`/api/tracks/${trackId}`)).data.checkoutReady, 'price change disables previous checkout')
    check(!(await other.request(`/api/payments/orders?id=${second.data.orderId}`)).data.canPay, 'pending order cannot use stale checkout')
    check((await other.request('/api/payments/orders', 'PATCH', { orderId: second.data.orderId, action: 'cancel' })).status === 200, 'unpaid stale order can be cancelled')
    console.log(`PASS ${checks} authenticated HTTP/session checks; no external checkout opened or real payment made.`)
  } finally {
    await db.delete(purchases).where(inArray(purchases.trackId, [trackId, legacyId]))
    await db.delete(tideTrackCheckouts).where(inArray(tideTrackCheckouts.trackId, [trackId, legacyId]))
    await db.delete(tracks).where(inArray(tracks.id, [trackId, legacyId]))
    await db.delete(artists).where(eq(artists.id, artistId))
    await db.delete(users).where(inArray(users.id, ids))
  }
}
main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1) })
