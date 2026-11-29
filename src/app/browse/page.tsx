import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'
import { getPublicTracks } from '@/lib/public-catalog'
import { getCuratedCatalog } from '@/lib/curated-catalog'
import JsonLd from '@/components/JsonLd'
import { browseSchema } from '@/lib/structured-data'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Browse Music and Artists',
  description: 'Browse independent tracks and artist profiles, explore genres and hear music previews. Find your next favourite artist on Musica Republica.',
  path: '/browse',
})
export default async function BrowsePage() {
  const [tracks, curated] = await Promise.all([getPublicTracks(), getCuratedCatalog()])
  return <><JsonLd data={browseSchema(tracks)} /><PageClient platformTracks={tracks} curated={curated} /></>
}
