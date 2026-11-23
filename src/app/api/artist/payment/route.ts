import { NextRequest, NextResponse } from 'next/server'
import { getArtistAccess } from '@/lib/artist-access'
import { submitArtistMembershipReceipt } from '@/lib/artist-membership'
import { PaymentError } from '@/lib/payment-errors'
import { ARTIST_MEMBERSHIP_FEE_PENCE, FOUNDING_ARTIST_PAYMENT_URL, hasPaidArtistAccess } from '@/lib/payments'
import { foundingArtistStats } from '@/lib/founding-stats'

export const dynamic = 'force-dynamic'

export async function GET() {
  const { user, artist } = await getArtistAccess()
  if (!user) return NextResponse.json({ error: 'Please sign in to your artist account.' }, { status: 401 })
  if (user.role !== 'artist' || !artist) return NextResponse.json({ error: 'An artist account is required.' }, { status: 403 })
  const stats = await foundingArtistStats()
  return NextResponse.json({
    artistName: artist.artistName, status: artist.membershipPaymentStatus,
    reference: artist.membershipReceiptReference || '', paid: hasPaidArtistAccess(artist),
    amountPence: ARTIST_MEMBERSHIP_FEE_PENCE, currency: 'GBP',
    checkoutUrl: FOUNDING_ARTIST_PAYMENT_URL,
    number: artist.verifiedFoundingNumber, ...stats,
  }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: NextRequest) {
  const { user, artist } = await getArtistAccess()
  if (!user) return NextResponse.json({ error: 'Artist sign-in required.' }, { status: 401 })
  if (user.role !== 'artist' || !artist) return NextResponse.json({ error: 'An artist account is required.' }, { status: 403 })
  try {
    const { reference, action } = await req.json()
    if (action === 'cancel') {
      return NextResponse.json({ error: 'No payment has been cancelled in Tide. You may leave this optional upgrade without paying. Submitted or paid transactions need support review; do not pay again.' }, { status: 409 })
    }
    await submitArtistMembershipReceipt(user.id, reference)
    return NextResponse.json({ success: true, status: 'pending', paid: false })
  } catch (error) {
    if (error instanceof PaymentError) return NextResponse.json({ error: error.message }, { status: error.status })
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    console.error('Artist payment reference submission failed', error)
    return NextResponse.json({ error: 'Could not submit your payment reference.' }, { status: 500 })
  }
}
