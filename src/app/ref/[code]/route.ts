import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  const input = params.code.toLowerCase()
  const baseUrl = req.nextUrl.origin

  // Try slug first (the pretty URL format: /ref/artistname)
  const [bySlug] = await db
    .select({ referralCode: artists.referralCode, slug: artists.slug, artistName: artists.artistName })
    .from(artists)
    .where(eq(artists.slug, input))
    .limit(1)

  const artist = bySlug ?? null

  // Fallback: try treating the input as a raw referral code
  let finalArtist = artist
  if (!finalArtist) {
    const [byCode] = await db
      .select({ referralCode: artists.referralCode, slug: artists.slug, artistName: artists.artistName })
      .from(artists)
      .where(eq(artists.referralCode, input))
      .limit(1)
    finalArtist = byCode ?? null
  }

  if (!finalArtist) {
    return NextResponse.redirect(`${baseUrl}/signup/artist`)
  }

  const signupUrl = `${baseUrl}/signup/artist?ref=${finalArtist.referralCode}`
  const res = NextResponse.redirect(signupUrl)

  res.cookies.set('mr_ref', finalArtist.referralCode, {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    httpOnly: false,
  })

  return res
}
