import { NextResponse } from 'next/server'
import { getPublicLeaderboard } from '@/lib/public-catalog'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(await getPublicLeaderboard())
}
