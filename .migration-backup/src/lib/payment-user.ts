import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

// Never trust client-updatable JWT role/artist claims for financial actions.
export async function getPaymentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  const [user] = await db.select({ id: users.id, role: users.role, email: users.email })
    .from(users).where(eq(users.id, session.user.id)).limit(1)
  return user || null
}
