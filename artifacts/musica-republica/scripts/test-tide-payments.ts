import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { and, eq, inArray } from 'drizzle-orm'
import { db } from '../src/lib/db'
import { users, artists, tracks, purchases, tideTrackCheckouts } from '../src/lib/db/schema'
import { configureTideCheckout, startTidePurchase, submitTideReceipt, reviewTidePurchase, PaymentError } from '../src/lib/tide-orders'
import { isEligibleTidePrice, isTideCheckoutUrl, FOUNDING_ARTIST_PAYMENT_URL } from '../src/lib/payments'

// Uses only isolated synthetic records; no checkout is opened and no money is sent.
async function main() {
  let checks = 0
  function check(ok: unknown, message: string) { assert(ok, message); checks++ }
  async function rejects(fn: () => Promise<unknown>, status: number) {
    await assert.rejects(fn, (e: unknown) => e instanceof PaymentError && e.status === status); checks++
  }
  for (const value of [500, 501, 300000]) check(isEligibleTidePrice(value), `valid pence ${value}`)
  for (const value of [499, 300001, 500.5, NaN, Infinity, '500', null]) check(!isEligibleTidePrice(value), 'invalid amount')
  check(isTideCheckoutUrl(FOUNDING_ARTIST_PAYMENT_URL), 'valid Tide URL')
  for (const value of ['https://pay.tide.co.evil.test/abc', 'https://evil.test', 'javascript:alert(1)',
    `${FOUNDING_ARTIST_PAYMENT_URL}?amount=5`, FOUNDING_ARTIST_PAYMENT_URL.replace('https:', 'http:')]) {
    check(!isTideCheckoutUrl(value), 'unsafe checkout URL')
  }
  const userIds = Array.from({ length: 4 }, () => randomUUID())
  const [adminId, artistUserId, buyerId, otherId] = userIds
  const artistId = randomUUID()
  const trackId = randomUUID()
  const suffix = randomUUID()
  const url = `https://pay.tide.co/${randomUUID()}`
  try {
    await db.insert(users).values(userIds.map((id, i) => ({
      id, email: `tide-test-${suffix}-${i}@example.invalid`, fullName: 'Tide synthetic test',
      role: i === 0 ? 'admin' : i === 1 ? 'artist' : 'fan',
    })))
    await db.insert(artists).values({ id: artistId, userId: artistUserId, artistName: 'Tide synthetic artist',
      slug: `tide-test-${suffix}`, referralCode: `test-${suffix}`, totalEarnings: 1234 })
    await db.insert(tracks).values({ id: trackId, artistId, title: 'Tide isolated test', fileUrl: `/api/files/${randomUUID()}`, priceCents: 300, currency: 'USD' })
    await rejects(() => startTidePurchase(buyerId, 'invalid-id'), 400)
    await rejects(() => startTidePurchase(buyerId, trackId), 409)
    await rejects(() => configureTideCheckout(buyerId, trackId, url, 500, true), 403)
    await rejects(() => configureTideCheckout(adminId, trackId, url, 300, true), 400)
    let [track] = await db.select().from(tracks).where(eq(tracks.id, trackId))
    check(track.currency === 'USD' && track.priceCents === 300, 'legacy amount must not be converted')
    await db.update(tracks).set({ currency: 'GBP', priceCents: 500 }).where(eq(tracks.id, trackId))
    await rejects(() => configureTideCheckout(adminId, trackId, url, 501, true), 400)
    await rejects(() => configureTideCheckout(adminId, trackId, url, 500, false), 400)
    await rejects(() => configureTideCheckout(adminId, trackId, FOUNDING_ARTIST_PAYMENT_URL, 500, true), 400)
    await rejects(() => startTidePurchase(buyerId, trackId), 409)
    await configureTideCheckout(adminId, trackId, url, 500, true)
    const first = await startTidePurchase(buyerId, trackId)
    const repeated = await startTidePurchase(buyerId, trackId)
    check(first.orderId === repeated.orderId, 'repeated clicks reuse pending order')
    const active = await db.select().from(purchases).where(eq(purchases.trackId, trackId))
    check(active.length === 1 && active[0].status === 'pending', 'checkout does not fulfill or duplicate')
    check(active[0].currency === 'GBP' && active[0].amountCents === 500 && active[0].artistPayoutCents === 400, 'snapshot correct GBP price and split')
    await rejects(() => submitTideReceipt(otherId, first.orderId, 'TEST-RECEIPT'), 404)
    await rejects(() => reviewTidePurchase(adminId, first.orderId, true), 409)
    await submitTideReceipt(buyerId, first.orderId, `TEST-${suffix}`)
    const [unverified] = await db.select().from(purchases).where(eq(purchases.id, first.orderId))
    check(unverified.status === 'submitted', 'submitting reference cannot unlock music')
    await rejects(() => reviewTidePurchase(buyerId, first.orderId, true), 403)
    const second = await startTidePurchase(otherId, trackId)
    await rejects(() => submitTideReceipt(otherId, second.orderId, `test-${suffix}`), 409)
    await Promise.all(Array.from({ length: 3 }, () => reviewTidePurchase(adminId, first.orderId, true)))
    ;[track] = await db.select().from(tracks).where(eq(tracks.id, trackId))
    check(track.salesCount === 1, 'concurrent repeated approvals count one sale')
    const [paid] = await db.select().from(purchases).where(eq(purchases.id, first.orderId))
    check(paid.status === 'completed' && paid.reviewedBy === adminId, 'paid order records verified reviewer')
    const [artist] = await db.select().from(artists).where(eq(artists.id, artistId))
    check(artist.totalEarnings === 1234, 'GBP sales never added to legacy USD earnings')
    check((await startTidePurchase(buyerId, trackId)).alreadyPurchased, 'existing owner never prompted to repay')
    await reviewTidePurchase(adminId, second.orderId, false)
    await rejects(() => reviewTidePurchase(adminId, second.orderId, true), 409)
    await configureTideCheckout(adminId, trackId, '', 500, false)
    check((await db.select().from(tideTrackCheckouts).where(eq(tideTrackCheckouts.trackId, trackId))).length === 0, 'checkout can be disabled')
    await rejects(() => startTidePurchase(otherId, trackId), 409)
    const completed = await db.select().from(purchases).where(and(eq(purchases.trackId, trackId), eq(purchases.status, 'completed')))
    check(completed.length === 1, 'only explicitly verified order is fulfilled')
    console.log(`PASS ${checks} Tide pricing, checkout, ownership, receipt, concurrency and currency checks (no real payment made).`)
  } finally {
    await db.delete(purchases).where(eq(purchases.trackId, trackId))
    await db.delete(tideTrackCheckouts).where(eq(tideTrackCheckouts.trackId, trackId))
    await db.delete(tracks).where(eq(tracks.id, trackId))
    await db.delete(artists).where(eq(artists.id, artistId))
    await db.delete(users).where(inArray(users.id, userIds))
  }
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1) })
