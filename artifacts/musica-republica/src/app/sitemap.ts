import type { MetadataRoute } from 'next'
import { db } from '@/lib/db'
import { artists, tracks } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { COMING_SOON_FEATURES, SITE_URL } from '@/lib/site'

const baseUrl = SITE_URL

// Read current public content at request time, not once during the build.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    // No fabricated modification dates for pages without persisted timestamps.
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/ai-music`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/browse`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/charts`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/discover`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/founding-artists`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/promoters`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/promoters-and-investors`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/music-video`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/roadmap`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/artist-apply`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/legal`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const [allArtists, publishedTracks] = await Promise.all([
    db
      .select({ slug: artists.slug, createdAt: artists.createdAt })
      .from(artists),
    db
      .select({ id: tracks.id, createdAt: tracks.createdAt })
      .from(tracks)
      .where(eq(tracks.isPublished, true)),
  ])

  // Let database failures return an error instead of a misleading partial sitemap.
  return [
    ...staticPages,
    ...COMING_SOON_FEATURES.map(feature => ({
      url: `${baseUrl}/coming-soon/${feature}`,
    })),
    ...allArtists.flatMap(artist => [
      {
        url: `${baseUrl}/artist/${encodeURIComponent(artist.slug)}`,
        lastModified: artist.createdAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      },
      { url: `${baseUrl}/ref/${encodeURIComponent(artist.slug)}` },
    ]),
    ...publishedTracks.map(track => ({
      url: `${baseUrl}/track/${encodeURIComponent(track.id)}`,
      lastModified: track.createdAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ]
}
