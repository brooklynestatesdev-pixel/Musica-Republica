import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Apply as an Artist',
  description: 'Introduce yourself and your music to Musica Republica. Submit your artist application to connect with our independent music community.',
  path: '/artist-apply',
})
export default function ArtistApplyPage() { return <PageClient /> }
