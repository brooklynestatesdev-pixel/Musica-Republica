import { NextRequest, NextResponse } from 'next/server'
import { getPublicArtist } from '@/lib/public-catalog'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const data = await getPublicArtist((await params).slug)
  return data ? NextResponse.json(data) : NextResponse.json({ error: 'Not found' }, { status: 404 })
}
