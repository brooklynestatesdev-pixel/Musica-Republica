import PageClient from './PageClient'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'About Us',
  description: 'Meet Musica Republica, an independent music platform connecting artists and fans. Learn about our team and our approach to supporting creators.',
  path: '/about',
})
export default function AboutPage() { return <PageClient /> }
