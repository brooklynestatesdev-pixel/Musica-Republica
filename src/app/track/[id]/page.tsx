import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageClient from './PageClient'
import { getTrackMetadata } from '@/lib/public-metadata'
import { metadataDescription, pageMetadata } from '@/lib/metadata'
import { getPublicTrack } from '@/lib/public-catalog'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import JsonLd from '@/components/JsonLd'
import { recordingEntity, schemaGraph } from '@/lib/structured-data'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const track = await getTrackMetadata((await params).id)
  if (!track) notFound()
  return pageMetadata({
    title: `${track.title} by ${track.artistName}`,
    description: metadataDescription(track.description, `Listen to ${track.title} by ${track.artistName} on Musica Republica. Preview the track and support independent music.`),
    path: `/track/${track.id}`,
    image: track.coverUrl,
    imageAlt: `${track.title} by ${track.artistName}`,
  })
}

export default async function TrackPage({ params }: Props) {
  const session = await getServerSession(authOptions)
  const track = await getPublicTrack((await params).id, session?.user?.id)
  if (!track) notFound()
  return <><JsonLd data={schemaGraph([recordingEntity(track)])} /><PageClient key={track.id} track={track} /></>
}
