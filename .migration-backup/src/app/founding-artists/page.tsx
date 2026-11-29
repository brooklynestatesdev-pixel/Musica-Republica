import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Founding Artists',
  description: 'Explore the Musica Republica Founding Artist programme: a one-time £25 membership supporting the early community, with no founder renewal fee.',
  path: '/founding-artists',
})
export default function FoundingArtistsPage() { return <PageClient /> }
