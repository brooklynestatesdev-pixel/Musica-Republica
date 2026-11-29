import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Music Charts',
  description: 'Explore the Musica Republica music charts and curated Audius selections. Discover tracks and artists across electronic, hip-hop, indie and more.',
  path: '/charts',
})
export default function ChartsPage() { return <PageClient /> }
