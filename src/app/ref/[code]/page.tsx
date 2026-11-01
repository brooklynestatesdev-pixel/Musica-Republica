import { db } from '@/lib/db'
import { artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import RefRedirector from './RefRedirector'

export const dynamic = 'force-dynamic'

export default async function RefPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const input = code.toLowerCase().trim()

  let referralCode = ''
  let artistName = ''

  // First try by slug (the friendly URL: /ref/artist-slug)
  const [bySlug] = await db
    .select({ referralCode: artists.referralCode, artistName: artists.artistName })
    .from(artists)
    .where(eq(artists.slug, input))
    .limit(1)

  if (bySlug) {
    referralCode = bySlug.referralCode
    artistName = bySlug.artistName
  } else {
    // Fallback: try as a raw referral code
    const [byCode] = await db
      .select({ referralCode: artists.referralCode, artistName: artists.artistName })
      .from(artists)
      .where(eq(artists.referralCode, input))
      .limit(1)
    if (byCode) {
      referralCode = byCode.referralCode
      artistName = byCode.artistName
    }
  }

  return <RefRedirector referralCode={referralCode} artistName={artistName} />
}
