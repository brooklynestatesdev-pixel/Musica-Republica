import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { artists } from '@/lib/db/schema'
import { getPaymentUser } from '@/lib/payment-user'

export async function getArtistAccess() {
  const user = await getPaymentUser()
  if (user?.role !== 'artist') return { user, artist: null }
  const [artist] = await db.select().from(artists).where(eq(artists.userId, user.id)).limit(1)
  return { user, artist: artist || null }
}

export function artistAccessError(access: Awaited<ReturnType<typeof getArtistAccess>>) {
  if (!access.user || access.user.role !== 'artist') {
    return NextResponse.json({ error: 'Artist sign-in required.' }, { status: 401 })
  }
  if (!access.artist) return NextResponse.json({ error: 'Artist profile not found.' }, { status: 403 })
  // Ordinary artist access is free. Payment is required only for the optional
  // Founding Artist upgrade, never for managing an artist's own account/music.
  return null
}
