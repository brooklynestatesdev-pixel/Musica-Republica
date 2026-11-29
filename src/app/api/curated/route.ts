import { NextResponse } from 'next/server'
import { getCuratedCatalog } from '@/lib/curated-catalog'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(await getCuratedCatalog())
}
