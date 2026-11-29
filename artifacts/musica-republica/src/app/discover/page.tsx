import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Discover Independent and AI Music',
  description: 'Explore curated independent artists, indie favourites and AI-assisted music. Watch featured performances and discover new sounds on Musica Republica.',
  path: '/discover',
})
export default function DiscoverPage() { return <PageClient /> }
