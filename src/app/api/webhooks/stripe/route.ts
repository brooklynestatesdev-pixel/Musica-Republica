import { NextResponse } from 'next/server'

// Retired endpoint: never process events or change payment/account records.
export async function POST() {
  return NextResponse.json({ error: 'This payment integration has been removed.' }, { status: 410 })
}
