import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists } from '@/lib/db/schema'
import { getPaymentUser } from '@/lib/payment-user'
import { ensureMembership } from '@/lib/membership/store'
import { featureAllowed } from '@/lib/membership/read'

export async function getArtistAccess() {
  const user = await getPaymentUser()
  if (user?.role !== 'artist') return { user, artist: null }
  const [artist] = await db.select().from(artists).where(eq(artists.userId, user.id)).limit(1)
  if (artist) await ensureMembership(artist.id)
  return { user, artist: artist || null }
}

export function artistAccessError(access: Awaited<ReturnType<typeof getArtistAccess>>) {
  if (!access.user || access.user.role !== 'artist') {
    return NextResponse.json({ error: 'Artist sign-in required.' }, { status: 401 })
  }
  if (!access.artist) return NextResponse.json({ error: 'Artist profile not found.' }, { status: 403 })
  // Identity/account access is never a payment gate. Only explicitly approved
  // feature restrictions are checked separately by the relevant write routes.
  return null
}

export async function memberFeatureError(artistId: string, feature: string) {
  if (await featureAllowed(artistId, feature)) return null
  return NextResponse.json({ error: 'This membership feature requires an active trial or subscription. Open Manage Subscription; your account and music are preserved.', code: 'MEMBERSHIP_REQUIRED' }, { status: 403 })
}
