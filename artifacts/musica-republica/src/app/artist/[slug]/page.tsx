import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PageClient from './PageClient'
import { getArtistMetadata } from '@/lib/public-metadata'
import { metadataDescription, pageMetadata } from '@/lib/metadata'
import { getPublicArtist } from '@/lib/public-catalog'
import JsonLd from '@/components/JsonLd'
import { artistSchema } from '@/lib/structured-data'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const artist = await getArtistMetadata((await params).slug)
  if (!artist) notFound()
  return pageMetadata({
    title: artist.artistName,
    description: metadataDescription(artist.bio, `Listen to ${artist.artistName} on Musica Republica. Explore their music and follow their artist profile.`),
    path: `/artist/${encodeURIComponent(artist.slug)}`,
    image: artist.avatarUrl,
    imageAlt: artist.artistName,
  })
}

export default async function ArtistPage({ params }: Props) {
  const data = await getPublicArtist((await params).slug)
  if (!data) notFound()
  return <><JsonLd data={artistSchema(data.artist)} /><PageClient data={data} /></>
}
