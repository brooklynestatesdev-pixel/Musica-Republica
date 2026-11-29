import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageClient from './PageClient'
import { getComingSoonFeature } from '@/lib/coming-soon'
import { metadataDescription, pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ feature: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { feature } = await params
  const info = getComingSoonFeature(feature)
  if (!info) notFound()
  return pageMetadata({
    title: `${info.title} — Coming Soon`,
    description: metadataDescription(`${info.status}: ${info.description}`, info.title),
    path: `/coming-soon/${feature}`,
  })
}

export default async function ComingSoonPage({ params }: Props) {
  if (!getComingSoonFeature((await params).feature)) notFound()
  return <PageClient />
}
