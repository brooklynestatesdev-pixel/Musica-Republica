import { sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists } from '@/lib/db/schema'

export async function foundingArtistStats() {
  const [row] = await db.select({
    count: sql<number>`count(*) filter (where ${artists.membershipPaymentStatus} = 'paid' and ${artists.membershipVerifiedBy} is not null and ${artists.membershipVerifiedAt} is not null and ${artists.verifiedFoundingNumber} between 1 and 1000)::integer`,
    last: sql<number>`coalesce(max(${artists.verifiedFoundingNumber}),0)::integer`,
  }).from(artists)
  // Numbers remain reserved once issued; never invent scarcity or reuse numbers.
  return { verifiedCount: row.count, remaining: Math.max(0, 1000 - row.last), limit: 1000 }
}
