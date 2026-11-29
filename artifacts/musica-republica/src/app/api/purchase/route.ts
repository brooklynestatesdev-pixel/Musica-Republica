import { NextRequest, NextResponse } from 'next/server'
import { getPaymentUser } from '@/lib/payment-user'
import { PaymentError, startTidePurchase } from '@/lib/tide-orders'

export async function POST(req: NextRequest) {
  const user = await getPaymentUser()
  if (!user) return NextResponse.json({ error: 'Please sign in to purchase music.' }, { status: 401 })
  try {
    const { trackId } = await req.json()
    const result = await startTidePurchase(user.id, trackId)
    return NextResponse.json({ ...result, redirect: result.alreadyPurchased ? '/fan/library' : `/payments/${result.orderId}` })
  } catch (error) {
    if (error instanceof PaymentError) return NextResponse.json({ error: error.message }, { status: error.status })
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    console.error('Could not start Tide purchase', error)
    return NextResponse.json({ error: 'Could not start payment. Please try again.' }, { status: 500 })
  }
}
