import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Browse Music and Artists',
  description: 'Browse independent tracks and artist profiles, explore genres and hear music previews. Find your next favourite artist on Musica Republica.',
  path: '/browse',
})
export default function BrowsePage() { return <PageClient /> }
