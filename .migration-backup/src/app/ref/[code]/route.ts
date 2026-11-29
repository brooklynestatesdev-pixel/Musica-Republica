import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const input = code.toLowerCase().trim()
  const [bySlug] = await db
    .select({ referralCode: artists.referralCode })
    .from(artists)
    .where(eq(artists.slug, input))
    .limit(1)

  let artist = bySlug
  if (!artist) {
    const [byCode] = await db
      .select({ referralCode: artists.referralCode })
      .from(artists)
      .where(eq(artists.referralCode, input))
      .limit(1)
    artist = byCode
  }

  const destination = artist?.referralCode
    ? `/signup/artist?ref=${encodeURIComponent(artist.referralCode)}`
    : '/signup/artist'

  // Relative Location works behind the preview proxy and without JavaScript.
  const response = new NextResponse(null, {
    status: 307,
    headers: {
      Location: destination,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
  if (artist?.referralCode) {
    response.cookies.set('mr_ref', artist.referralCode, {
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      // Signup screens read and clear this attribution cookie in the browser.
      httpOnly: false,
    })
  }
  return response
}
