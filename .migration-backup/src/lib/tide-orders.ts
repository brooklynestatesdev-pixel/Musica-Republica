import { and, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { users, artists, tracks, purchases, tideTrackCheckouts } from '@/lib/db/schema'
import { FOUNDING_ARTIST_PAYMENT_URL, isEligibleTidePrice, isTideCheckoutUrl, isUuid } from '@/lib/payments'
import { PaymentError } from '@/lib/payment-errors'
import { reserveTideReference } from '@/lib/tide-receipts'
import { blobId } from '@/lib/media'
export { PaymentError } from '@/lib/payment-errors'

export async function configureTideCheckout(adminId: string, trackId: string, url: string, amount: number, verified: boolean) {
  if (!isUuid(trackId)) throw new PaymentError('Invalid track ID.')
  return db.transaction(async tx => {
    const [admin] = await tx.select().from(users).where(eq(users.id, adminId))
    if (admin?.role !== 'admin') throw new PaymentError('Administrator access required.', 403)
    const [track] = await tx.select().from(tracks).where(eq(tracks.id, trackId)).for('update')
    if (!track) throw new PaymentError('Track not found.', 404)
    if (!url) {
      await tx.delete(tideTrackCheckouts).where(eq(tideTrackCheckouts.trackId, trackId))
      return
    }
    if (!blobId(track.fullAudioUrl || track.fileUrl)) {
      throw new PaymentError('Upload this recording to protected storage before enabling a new music checkout. Legacy external full-recording URLs cannot be made private by the website.')
    }
    if (!verified || !isTideCheckoutUrl(url) || url.replace(/\/$/, '') === FOUNDING_ARTIST_PAYMENT_URL) {
      throw new PaymentError('Use a separate reusable Tide checkout for this track and verify its product and amount.')
    }
    if (track.isDemo || track.currency !== 'GBP' || !isEligibleTidePrice(amount) || amount !== track.priceCents) {
      throw new PaymentError('The Tide amount must match this non-demo track’s current GBP price (£5–£3,000).')
    }
    await tx.insert(tideTrackCheckouts).values({
      trackId, amountPence: amount, checkoutUrl: url, verifiedBy: adminId,
    }).onConflictDoUpdate({ target: tideTrackCheckouts.trackId, set: {
      amountPence: amount, checkoutUrl: url, verifiedBy: adminId, updatedAt: new Date(),
    } })
  })
}

export async function startTidePurchase(userId: string, trackId: string) {
  if (!isUuid(trackId)) throw new PaymentError('Invalid track ID.')
  return db.transaction(async tx => {
    const [buyer] = await tx.select().from(users).where(eq(users.id, userId))
    if (!buyer) throw new PaymentError('Please sign in.', 401)
    const [track] = await tx.select().from(tracks).where(eq(tracks.id, trackId)).for('update')
    if (!track?.isPublished || track.isDemo) throw new PaymentError('Track not available for purchase.', 404)
    const existing = await tx.select().from(purchases).where(and(
      eq(purchases.buyerUserId, userId), eq(purchases.trackId, trackId),
      inArray(purchases.status, ['completed', 'pending', 'submitted']),
    ))
    const completed = existing.find(p => p.status === 'completed')
    if (completed) return { alreadyPurchased: true, orderId: completed.id }
    if (!blobId(track.fullAudioUrl || track.fileUrl)) {
      throw new PaymentError('This legacy recording needs a protected audio upload before a new purchase can be started.', 409)
    }
    const active = existing.find(p => p.paymentProvider === 'tide')
    if (active) return { alreadyPurchased: false, orderId: active.id }
    const [checkout] = await tx.select().from(tideTrackCheckouts).where(eq(tideTrackCheckouts.trackId, trackId))
    if (track.currency !== 'GBP' || !isEligibleTidePrice(track.priceCents)) {
      throw new PaymentError('The artist must set a GBP price of at least £5 before this track can be purchased.', 409)
    }
    if (!checkout || checkout.amountPence !== track.priceCents || !isTideCheckoutUrl(checkout.checkoutUrl)) {
      throw new PaymentError('A price-matched Tide checkout is not configured for this track yet.', 409)
    }
    const fee = Math.floor(track.priceCents * 0.2)
    const [order] = await tx.insert(purchases).values({
      trackId, buyerUserId: userId, buyerEmail: buyer.email, amountCents: track.priceCents,
      currency: 'GBP', paymentProvider: 'tide', tideCheckoutUrl: checkout.checkoutUrl,
      platformFeeCents: fee, artistPayoutCents: track.priceCents - fee, status: 'pending',
    }).returning()
    return { alreadyPurchased: false, orderId: order.id }
  })
}

export async function submitTideReceipt(userId: string, orderId: string, reference: string) {
  if (!isUuid(orderId) || typeof reference !== 'string' || reference.trim().length < 3 || reference.trim().length > 120) {
    throw new PaymentError('Enter the Tide transaction reference (3–120 characters).')
  }
  try {
    return await db.transaction(async tx => {
      const [order] = await tx.select().from(purchases).where(and(
        eq(purchases.id, orderId), eq(purchases.buyerUserId, userId), eq(purchases.paymentProvider, 'tide'),
      )).for('update')
      if (!order) throw new PaymentError('Order not found.', 404)
      if (order.status !== 'pending' && order.status !== 'submitted') throw new PaymentError('This order is already closed.', 409)
      await reserveTideReference(tx, reference, { orderId })
      await tx.update(purchases).set({ receiptReference: reference.trim(), status: 'submitted' }).where(eq(purchases.id, orderId))
    })
  } catch (error: any) {
    if (error.code === '23505' || error.cause?.code === '23505') throw new PaymentError('That payment reference has already been submitted.', 409)
    throw error
  }
}

export async function reviewTidePurchase(adminId: string, orderId: string, approve: boolean) {
  if (!isUuid(orderId)) throw new PaymentError('Invalid order ID.')
  return db.transaction(async tx => {
    const [admin] = await tx.select().from(users).where(eq(users.id, adminId))
    if (admin?.role !== 'admin') throw new PaymentError('Administrator access required.', 403)
    const [order] = await tx.select().from(purchases).where(and(
      eq(purchases.id, orderId), eq(purchases.paymentProvider, 'tide'),
    )).for('update')
    if (!order) throw new PaymentError('Order not found.', 404)
    if (order.status === 'completed' && approve) return
    if (!['pending', 'submitted'].includes(order.status)) throw new PaymentError('This order is already closed.', 409)
    if (approve && (!order.receiptReference || order.status !== 'submitted')) {
      throw new PaymentError('A payment reference must be submitted and verified in Tide first.', 409)
    }
    if (approve) {
      const [track] = await tx.select().from(tracks).where(eq(tracks.id, order.trackId)).for('update')
      if (!track) throw new PaymentError('Track no longer exists.', 409)
      const [previous] = await tx.select().from(purchases).where(and(
        eq(purchases.trackId, order.trackId), eq(purchases.buyerUserId, order.buyerUserId!),
        eq(purchases.status, 'completed'),
      )).limit(1)
      if (previous) throw new PaymentError('This buyer already owns the track. Check for a duplicate payment before refunding.', 409)
      // GBP income is reported separately from legacy USD artist totals.
      await tx.update(tracks).set({ salesCount: sql`${tracks.salesCount} + 1` }).where(eq(tracks.id, track.id))
    }
    await tx.update(purchases).set({
      status: approve ? 'completed' : 'rejected', reviewedBy: adminId, reviewedAt: new Date(),
    }).where(eq(purchases.id, orderId))
  })
}
