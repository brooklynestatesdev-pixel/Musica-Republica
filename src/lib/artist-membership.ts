import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists, users } from '@/lib/db/schema'
import { isUuid, hasPaidArtistAccess, ARTIST_MEMBERSHIP_FEE_PENCE } from '@/lib/payments'
import { PaymentError } from '@/lib/payment-errors'
import { reserveTideReference } from '@/lib/tide-receipts'
import { queueMembershipReminders, dispatchMembershipOutbox } from '@/lib/membership/jobs'
import { pool } from '@/lib/db'

export async function submitArtistMembershipReceipt(userId: string, reference: string) {
  if (typeof reference !== 'string' || reference.trim().length < 3 || reference.trim().length > 120) {
    throw new PaymentError('Enter the Tide transaction reference (3–120 characters).')
  }
  return db.transaction(async tx => {
    const [user] = await tx.select().from(users).where(eq(users.id, userId))
    if (user?.role !== 'artist') throw new PaymentError('Artist sign-in required.', 401)
    const [artist] = await tx.select().from(artists).where(eq(artists.userId, userId)).for('update')
    if (!artist) throw new PaymentError('Artist profile not found.', 404)
    if (hasPaidArtistAccess(artist)) throw new PaymentError('Your Founding Artist payment has already been verified. Do not pay again.', 409)
    await reserveTideReference(tx, reference, { artistId: artist.id })
    await tx.update(artists).set({
      membershipReceiptReference: reference.trim(), membershipPaymentStatus: 'pending',
      membershipVerifiedBy: null, membershipVerifiedAt: null,
    }).where(eq(artists.id, artist.id))
  })
}

export async function reviewArtistMembership(adminId: string, artistId: string, approve: boolean, amountPence?: number) {
  if (!isUuid(artistId)) throw new PaymentError('Invalid artist ID.')
  const result = await db.transaction(async tx => {
    // Global allocation lock must precede per-artist locks. Serialises the
    // first-1,000 allocation across different artists and concurrent reviewers.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(24861025)`)
    const [admin] = await tx.select().from(users).where(eq(users.id, adminId))
    if (admin?.role !== 'admin') throw new PaymentError('Administrator access required.', 403)
    const [artist] = await tx.select().from(artists).where(eq(artists.id, artistId)).for('update')
    if (!artist) throw new PaymentError('Artist profile not found.', 404)
    if (hasPaidArtistAccess(artist)) {
      if (approve) return { activated: false, number: artist.verifiedFoundingNumber }
      throw new PaymentError('This payment is already verified. Rejection cannot revoke a verified membership.', 409)
    }
    if (artist.membershipPaymentStatus !== 'pending' || !artist.membershipReceiptReference) {
      throw new PaymentError('The artist must submit a payment reference before review.', 409)
    }
    if (approve && amountPence !== ARTIST_MEMBERSHIP_FEE_PENCE) {
      throw new PaymentError('Verify a successful £25 GBP artist membership payment in Tide.', 400)
    }
    await reserveTideReference(tx, artist.membershipReceiptReference, { artistId })
    let number = artist.verifiedFoundingNumber
    if (approve && !number) {
      const [last] = await tx.select({ number: sql<number>`coalesce(max(${artists.verifiedFoundingNumber}),0)::integer` }).from(artists)
      if (last.number >= 1000) throw new PaymentError('All 1,000 verified memberships are allocated. Reconcile this payment and any required refund manually in Tide.', 409)
      number = last.number + 1
    }
    await tx.update(artists).set({
      membershipPaymentStatus: approve ? 'paid' : 'rejected',
      membershipVerifiedBy: approve ? adminId : null,
      membershipVerifiedAt: approve ? new Date() : null,
      ...(approve ? { verifiedFoundingNumber: number, foundingArtistStatus: 'verified' } : {}),
    }).where(eq(artists.id, artistId))
    const [owner] = await tx.select({ email: users.email }).from(users).where(eq(users.id, artist.userId))
    return { activated: approve, number, email: owner.email, artistName: artist.artistName }
  })
  let emailSent = false
  if (result.activated && result.email) {
    try {
      await queueMembershipReminders([artistId])
      const owner = (await pool.query('SELECT user_id FROM artists WHERE id=$1', [artistId])).rows[0]
      await dispatchMembershipOutbox(10, [owner.user_id])
      emailSent = !!(await pool.query('SELECT email_sent_at FROM membership_outbox WHERE event_key=$1', [`founder-active:${artistId}`])).rows[0]?.email_sent_at
    } catch {
      console.error('Founder membership is verified; its notification will be reconciled by the reminder job.')
    }
  }
  return { ...result, emailSent }
}
