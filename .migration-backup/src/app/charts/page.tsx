import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'
import { getPublicLeaderboard } from '@/lib/public-catalog'
import { getCuratedCatalog } from '@/lib/curated-catalog'
import JsonLd from '@/components/JsonLd'
import { chartsSchema } from '@/lib/structured-data'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Music Charts',
  description: 'Explore the Musica Republica music charts and curated Audius selections. Discover tracks and artists across electronic, hip-hop, indie and more.',
  path: '/charts',
})
export default async function ChartsPage() {
  const [leaderboard, curated] = await Promise.all([getPublicLeaderboard(), getCuratedCatalog()])
  return <><JsonLd data={chartsSchema(leaderboard.topTracks, curated.trending)} /><PageClient dbData={leaderboard} curated={curated} /></>
}
