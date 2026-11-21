import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'Founding Artist payments are currently unavailable. No payment will be taken.', code: 'PAYMENTS_UNAVAILABLE' },
    { status: 410 },
  )
}
