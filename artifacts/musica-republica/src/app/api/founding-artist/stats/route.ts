import { NextResponse } from 'next/server'
import { foundingArtistStats } from '@/lib/founding-stats'
import {publicFoundingStats} from '@/lib/founder-public-count'

export const dynamic = 'force-dynamic'
export async function GET() {
  return NextResponse.json(publicFoundingStats(await foundingArtistStats()), { headers: { 'Cache-Control': 'no-store' } })
}
