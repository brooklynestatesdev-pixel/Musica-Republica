import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { eq, inArray } from 'drizzle-orm'
import { db } from '../src/lib/db'
import { artists, users, tracks, purchases } from '../src/lib/db/schema'
import { hasPaidArtistAccess } from '../src/lib/payments'
import { startTidePurchase, configureTideCheckout, submitTideReceipt } from '../src/lib/tide-orders'

// Disposable synthetic records only. No real payment, checkout or registration email.
async function main() {
  const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
  const suffix = randomUUID(), password = randomUUID()
  const ids = Array.from({ length: 4 }, () => randomUUID())
  const [adminId, artistUserId, otherArtistUserId, fanId] = ids
  const artistId = randomUUID(), otherArtistId = randomUUID(), trackId = randomUUID()
  const slug = `membership-test-${suffix}`, reference = `membership-receipt-${suffix}`
  const email = (i: number) => `membership-${suffix}-${i}@example.invalid`
  let checks = 0
  function check(value: unknown, message: string) { assert(value, message); checks++ }
  class Client {
    cookies = new Map<string, string>()
    headers() { return { Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ') } }
    capture(r: Response) {
      for (const cookie of r.headers.getSetCookie()) {
        const first = cookie.split(';')[0], split = first.indexOf('=')
        this.cookies.set(first.slice(0, split), first.slice(split + 1))
      }
    }
    async raw(path: string, method = 'GET', body?: unknown) {
      const r = await fetch(`${base}${path}`, {
        method, redirect: 'manual',
        headers: { ...this.headers(), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      this.capture(r); return r
    }
    async api(path: string, method = 'GET', body?: unknown) {
      const r = await this.raw(path, method, body)
      return { status: r.status, data: await r.json() }
    }
    async login(i: number) {
      const csrf = await this.api('/api/auth/csrf')
      const r = await fetch(`${base}/api/auth/callback/credentials`, {
        method: 'POST', redirect: 'manual',
        headers: { ...this.headers(), 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ csrfToken: csrf.data.csrfToken, email: email(i), password, json: 'true', callbackUrl: base }),
      })
      this.capture(r)
      const session = await this.api('/api/auth/session')
      check(session.data.user?.id === ids[i], 'disposable account signs in through real credentials authentication')
    }
    async updateClaims(role: string) {
      const csrf = await this.api('/api/auth/csrf')
      await this.api('/api/auth/session', 'POST', {
        csrfToken: csrf.data.csrfToken, data: { role, artistId: otherArtistId, paid: true, membershipPaymentStatus: 'paid' },
      })
    }
  }
  try {
    check(!hasPaidArtistAccess(null), 'missing artist is unpaid')
    check(!hasPaidArtistAccess({ membershipPaymentStatus: 'paid' }), 'status without verification is insufficient')
    check(!hasPaidArtistAccess({ membershipPaymentStatus: 'pending', membershipVerifiedBy: adminId, membershipVerifiedAt: new Date() }), 'pending status remains locked')
    const hash = await bcrypt.hash(password, 10)
    await db.insert(users).values(ids.map((id, i) => ({
      id, email: email(i), fullName: 'Synthetic artist membership test', passwordHash: hash,
      role: i === 0 ? 'admin' : i < 3 ? 'artist' : 'fan',
    })))
    await db.insert(artists).values([
      { id: artistId, userId: artistUserId, artistName: 'Synthetic unpaid founder', slug, referralCode: suffix,
        foundingArtist: true, foundingArtistStatus: 'paid' },
      { id: otherArtistId, userId: otherArtistUserId, artistName: 'Synthetic second artist',
        slug: `second-${slug}`, referralCode: `other-${suffix}` },
    ])
    await db.insert(tracks).values({
      id: trackId, artistId, title: 'Synthetic membership regression track', priceCents: 500, currency: 'GBP', fileUrl: '/offline.html',
    })
    const admin = new Client(), artist = new Client(), other = new Client(), fan = new Client(), anon = new Client()
    await Promise.all([admin.login(0), artist.login(1), other.login(2), fan.login(3)])
    let result = await anon.api('/api/artist/payment')
    check(result.status === 401, 'anonymous membership status blocked')
    result = await fan.api('/api/artist/payment')
    check(result.status === 403, 'fan cannot submit artist membership')
    result = await anon.api('/api/signup', 'POST', { email: email(9), fullName: 'Invalid role test', password, role: 'admin' })
    check(result.status === 400, 'public signup cannot create a payment-approving administrator')
    result = await artist.api('/api/artist/payment')
    check(result.status === 200 && result.data.status === 'unpaid' && !result.data.paid && result.data.amountPence === 2500, 'founder badge and legacy status never imply paid membership')
    const dashboardPaths = ['', '/upload', '/pricing', '/profile', '/earnings', '/followers', '/announcements', '/referrals', '/founding']
    for (const path of dashboardPaths) {
      const r = await artist.raw(`/artist/dashboard${path}`)
      const body = await r.text()
      check((r.headers.get('location') || '').includes('/artist/payment') ||
        (body.includes('NEXT_REDIRECT') && body.includes('/artist/payment')) ||
        body.includes('content="0;url=/artist/payment"'), `unpaid dashboard route ${path || '/'} redirects to payment`)
    }
    for (const [path, method, body] of [
      ['/api/artist/me', 'GET', undefined], ['/api/artist/me', 'PATCH', { membershipPaymentStatus: 'paid' }],
      ['/api/upload', 'POST', {}], ['/api/tracks', 'POST', {}],
      [`/api/tracks/${trackId}`, 'PATCH', { currency: 'GBP', priceCents: 550 }],
      [`/api/tracks/${trackId}`, 'DELETE', undefined],
      ['/api/announcements', 'GET', undefined], ['/api/announcements', 'POST', { content: 'Should not publish' }],
    ] as const) {
      result = await artist.api(path, method, body)
      check(result.status === 402 && result.data.code === 'ARTIST_PAYMENT_REQUIRED', `unpaid management request ${method} ${path} blocked before any mutation`)
    }
    result = await artist.api('/api/artist/payment', 'POST', { reference: 'x' })
    check(result.status === 400, 'short receipt rejected')
    result = await artist.api('/api/artist/payment', 'POST', { reference, paid: true, status: 'paid', verified: true })
    check(result.status === 200 && !result.data.paid, 'reference submission cannot self-activate membership')
    result = await artist.api('/api/artist/payment')
    check(result.data.status === 'pending' && !result.data.paid, 'submitted receipt remains pending')
    result = await artist.api('/api/artist/me')
    check(result.status === 402, 'receipt alone does not unlock dashboard API')
    await artist.updateClaims('admin')
    for (const path of ['/api/admin/tide', '/api/admin']) {
      result = await artist.api(path)
      check(result.status === 403 || result.status === 401, 'client-provided admin claim cannot access payment administration')
    }
    result = await artist.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId, verified: true, amountPence: 2500 })
    check(result.status === 403, 'spoofed admin role cannot approve own membership')
    result = await artist.api('/api/artist/me')
    check(result.status === 402, 'spoofed paid and artist claims cannot bypass database payment gate')
    await artist.updateClaims('artist')
    result = await other.api('/api/artist/payment', 'POST', { reference: reference.toUpperCase() })
    check(result.status === 409, 'one reference cannot fund multiple artist memberships, regardless of letter case')
    result = await admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId, amountPence: 2500 })
    check(result.status === 400, 'approval requires explicit Tide verification')
    result = await admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId, verified: true, amountPence: 500 })
    check(result.status === 400, 'incorrect membership amount cannot be approved')
    result = await admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId: otherArtistId, verified: true, amountPence: 2500 })
    check(result.status === 409, 'admin cannot approve missing payment evidence')
    result = await admin.api('/api/admin/tide', 'PATCH', { action: 'reject_membership', artistId })
    check(result.status === 200, 'admin can reject unverified evidence')
    result = await artist.api('/api/artist/me')
    check(result.status === 402, 'rejected payment keeps access locked')
    result = await artist.api('/api/artist/payment', 'POST', { reference })
    check(result.status === 200, 'artist can resubmit a rejected reference for correction')
    await configureTideCheckout(adminId, trackId, `https://pay.tide.co/${randomUUID()}`, 500, true)
    const songOrder = await startTidePurchase(fanId, trackId)
    assert(songOrder.orderId)
    await assert.rejects(submitTideReceipt(fanId, songOrder.orderId, reference), /already assigned/)
    checks++
    const songReference = `song-reference-${suffix}`
    await submitTideReceipt(fanId, songOrder.orderId, songReference)
    result = await other.api('/api/artist/payment', 'POST', { reference: songReference })
    check(result.status === 409, 'a song receipt cannot also fund an artist membership')
    const approvals = await Promise.all(Array.from({ length: 3 }, () =>
      admin.api('/api/admin/tide', 'PATCH', { action: 'approve_membership', artistId, verified: true, amountPence: 2500 })))
    check(approvals.every(a => a.status === 200), 'concurrent approval is idempotent')
    result = await artist.api('/api/artist/payment')
    check(result.data.paid === true && result.data.status === 'paid', 'verified payment is detected using existing signed-in session')
    result = await artist.api('/api/artist/me')
    check(result.status === 200, 'verified artist can access dashboard API')
    const r = await artist.raw('/artist/dashboard')
    const html = await r.text()
    check(r.status === 200 && !(r.headers.get('location') || '').includes('/artist/payment') &&
      !html.includes('NEXT_REDIRECT;replace;/artist/payment'), 'verified artist dashboard no longer redirects to payment')
    result = await artist.api(`/api/tracks/${trackId}`, 'PATCH', { currency: 'GBP', priceCents: 600 })
    check(result.status === 200, 'verified artist can manage own track prices')
    result = await artist.api(`/api/tracks/${trackId}`, 'PATCH', { currency: 'GBP', priceCents: 499 })
    check(result.status === 400, 'paid access does not bypass valid GBP price restrictions')
    result = await other.api('/api/artist/me')
    check(result.status === 402, 'approval unlocks only the matching artist account')
    result = await anon.api(`/api/artist/${slug}`)
    check(result.status === 200 && !JSON.stringify(result.data).includes(reference) &&
      !('membershipVerifiedBy' in result.data.artist) && !('membershipPaymentStatus' in result.data.artist), 'membership evidence never leaks through public artist profiles')
    const [record] = await db.select().from(artists).where(eq(artists.id, artistId))
    check(hasPaidArtistAccess(record) && record.membershipVerifiedBy === adminId, 'payment activation stores trusted reviewer and timestamp')
    const [untouched] = await db.select().from(tracks).where(eq(tracks.id, trackId))
    check(!!untouched, 'blocked delete preserves existing music')
    console.log(`PASS ${checks} artist payment checks; no real payment or external checkout opened.`)
  } finally {
    await db.delete(purchases).where(eq(purchases.trackId, trackId))
    await db.delete(tracks).where(eq(tracks.id, trackId))
    await db.delete(artists).where(inArray(artists.id, [artistId, otherArtistId]))
    await db.delete(users).where(inArray(users.id, ids))
  }
}
main().then(() => process.exit(0)).catch(error => { console.error(error.message); process.exit(1) })
