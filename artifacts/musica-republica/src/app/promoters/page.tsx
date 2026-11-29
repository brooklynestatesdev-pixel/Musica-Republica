import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Music Promoters and Brand Partnerships',
  description: 'Connect with independent artists on Musica Republica. Explore music promotion and brand partnership opportunities, and contact our team.',
  path: '/promoters',
})
export default function PromotersPage() { return <PageClient /> }
