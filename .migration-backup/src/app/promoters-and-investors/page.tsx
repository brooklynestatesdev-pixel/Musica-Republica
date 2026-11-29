import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Promoters, Investors and Partners',
  description: 'Start a conversation with Musica Republica about promotion, investment, technology, venue or brand partnerships in independent music.',
  path: '/promoters-and-investors',
})
export default function PartnersPage() { return <PageClient /> }
