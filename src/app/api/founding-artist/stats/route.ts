import { NextResponse } from 'next/server'
import { foundingArtistStats } from '@/lib/founding-stats'

export const dynamic = 'force-dynamic'
export async function GET() {
  return NextResponse.json(await foundingArtistStats(), { headers: { 'Cache-Control': 'no-store' } })
}
