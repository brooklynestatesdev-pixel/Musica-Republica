import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(
    { status: 'unavailable', error: 'This payment flow has been removed. Contact support about a previous payment.' },
    { status: 410 },
  )
}
