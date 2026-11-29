import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'This checkout has been retired. Use the Tide payment link on the Founding Artists page.', code: 'CHECKOUT_RETIRED' },
    { status: 410 },
  )
}
