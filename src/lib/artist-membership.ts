import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists, users } from '@/lib/db/schema'
import { isUuid, hasPaidArtistAccess, ARTIST_MEMBERSHIP_FEE_PENCE } from '@/lib/payments'
import { PaymentError } from '@/lib/payment-errors'
import { reserveTideReference } from '@/lib/tide-receipts'

export async function submitArtistMembershipReceipt(userId: string, reference: string) {
  if (typeof reference !== 'string' || reference.trim().length < 3 || reference.trim().length > 120) {
    throw new PaymentError('Enter the Tide transaction reference (3–120 characters).')
  }
  return db.transaction(async tx => {
    const [user] = await tx.select().from(users).where(eq(users.id, userId))
    if (user?.role !== 'artist') throw new PaymentError('Artist sign-in required.', 401)
    const [artist] = await tx.select().from(artists).where(eq(artists.userId, userId)).for('update')
    if (!artist) throw new PaymentError('Artist profile not found.', 404)
    if (hasPaidArtistAccess(artist)) throw new PaymentError('Your artist payment has already been verified.', 409)
    await reserveTideReference(tx, reference, { artistId: artist.id })
    await tx.update(artists).set({
      membershipReceiptReference: reference.trim(), membershipPaymentStatus: 'pending',
      membershipVerifiedBy: null, membershipVerifiedAt: null,
    }).where(eq(artists.id, artist.id))
  })
}

export async function reviewArtistMembership(adminId: string, artistId: string, approve: boolean, amountPence?: number) {
  if (!isUuid(artistId)) throw new PaymentError('Invalid artist ID.')
  return db.transaction(async tx => {
    const [admin] = await tx.select().from(users).where(eq(users.id, adminId))
    if (admin?.role !== 'admin') throw new PaymentError('Administrator access required.', 403)
    const [artist] = await tx.select().from(artists).where(eq(artists.id, artistId)).for('update')
    if (!artist) throw new PaymentError('Artist profile not found.', 404)
    if (hasPaidArtistAccess(artist)) {
      if (approve) return
      throw new PaymentError('This payment is already verified. Rejection cannot revoke a verified membership.', 409)
    }
    if (artist.membershipPaymentStatus !== 'pending' || !artist.membershipReceiptReference) {
      throw new PaymentError('The artist must submit a payment reference before review.', 409)
    }
    if (approve && amountPence !== ARTIST_MEMBERSHIP_FEE_PENCE) {
      throw new PaymentError('Verify a successful £25 GBP artist membership payment in Tide.', 400)
    }
    await reserveTideReference(tx, artist.membershipReceiptReference, { artistId })
    await tx.update(artists).set({
      membershipPaymentStatus: approve ? 'paid' : 'rejected',
      membershipVerifiedBy: approve ? adminId : null,
      membershipVerifiedAt: approve ? new Date() : null,
    }).where(eq(artists.id, artistId))
  })
}
