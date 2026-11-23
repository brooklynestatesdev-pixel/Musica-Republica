import { and, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists, purchases } from '@/lib/db/schema'
import { PaymentError } from '@/lib/payment-errors'

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

// One real payment must never unlock both a membership and a song.
export async function reserveTideReference(tx: Transaction, reference: string, allowed: { artistId?: string; orderId?: string }) {
  const normalized = reference.trim().toLowerCase()
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${normalized}))`)
  const [membership] = await tx.select({ id: artists.id }).from(artists)
    .where(sql`lower(${artists.membershipReceiptReference}) = ${normalized}`).limit(1)
  const [order] = await tx.select({ id: purchases.id }).from(purchases)
    .where(and(eq(purchases.paymentProvider, 'tide'), sql`lower(${purchases.receiptReference}) = ${normalized}`)).limit(1)
  const invoice = await tx.execute(sql`SELECT id FROM membership_invoices WHERE lower(receipt_reference)=${normalized} LIMIT 1`)
  if (invoice.rows.length || (membership && membership.id !== allowed.artistId) || (order && order.id !== allowed.orderId)) {
    throw new PaymentError('That Tide payment reference is already assigned to another payment.', 409)
  }
}
