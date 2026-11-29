import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NextRequest, NextResponse } from 'next/server'
import { audioResponse } from '@/lib/media'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const AUDIO_PATH = join(process.cwd(), 'public', 'media', 'padraig-hudges-make-me-roar.mp3')

export async function GET(req: NextRequest) {
  try {
    const audio = await readFile(AUDIO_PATH)
    return audioResponse(req, audio, 'audio/mpeg')
  } catch {
    return new NextResponse('This promotional recording is temporarily unavailable. Please try again later.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    })
  }
}
