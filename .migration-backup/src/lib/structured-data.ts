import { SITE_URL } from '@/lib/site'
import { SITE_NAME } from '@/lib/metadata'
import { SOCIAL_URL_FIELDS } from '@/lib/profile-validation'

type Entity = Record<string, unknown>
type Artist = { artistName: string; slug: string; bio?: string | null; genre?: string | null; avatarUrl?: string | null }
type Track = {
  id: string; title: string; artist: Artist; genre?: string | null
  description?: string | null; coverUrl?: string | null; isDemo?: boolean
  checkoutReady?: boolean; priceCents?: number; currency?: string
}

export function publicUrl(value?: string | null): string | undefined {
  if (!value?.trim()) return undefined
  try {
    const url = new URL(value, SITE_URL)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return undefined
    return url.href
  } catch { return undefined }
}

// Escaping "<" prevents artist-controlled text from terminating the script element.
export function serializeJsonLd(data: Entity): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
}

export function schemaGraph(entities: Entity[]) {
  return { '@context': 'https://schema.org', '@graph': entities }
}

export function siteSchema() {
  return schemaGraph([
    {
      '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME,
      url: SITE_URL, logo: `${SITE_URL}/logo.png`,
    },
  ])
}

export function artistEntity(artist: Artist): Entity {
  const url = `${SITE_URL}/artist/${encodeURIComponent(artist.slug)}`
  return {
    '@type': 'MusicGroup', '@id': `${url}#artist`, url, name: artist.artistName,
    description: artist.bio || undefined, genre: artist.genre || undefined,
    image: publicUrl(artist.avatarUrl),
  }
}

export function artistSchema(artist: Artist & Partial<Record<typeof SOCIAL_URL_FIELDS[number], string | null>>) {
  const entity = artistEntity(artist)
  const sameAs = [...new Set(SOCIAL_URL_FIELDS.map(field => artist[field])
    .filter((url): url is string => !!url && /^https?:\/\//i.test(url))
    .map(publicUrl).filter((url): url is string => !!url))]
  return schemaGraph([
    {
      '@type': 'ProfilePage', '@id': `${entity.url}#profile`, url: entity.url,
      name: artist.artistName, isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: { '@id': entity['@id'] },
    },
    { ...entity, ...(sameAs.length ? { sameAs } : {}) },
  ])
}

export function recordingEntity(track: Track): Entity {
  const url = `${SITE_URL}/track/${encodeURIComponent(track.id)}`
  return {
    '@type': 'MusicRecording', '@id': `${url}#recording`, url, name: track.title,
    mainEntityOfPage: url, byArtist: artistEntity(track.artist),
    description: track.description || undefined, genre: track.genre || undefined,
    image: publicUrl(track.coverUrl),
    // Do not advertise demo purchases, unconfigured checkouts, or converted legacy prices.
    ...(track.checkoutReady && !track.isDemo && track.currency === 'GBP' &&
      Number.isSafeInteger(track.priceCents) && track.priceCents! > 0 ? {
        offers: {
          '@type': 'Offer', url, price: (track.priceCents! / 100).toFixed(2),
          priceCurrency: 'GBP', seller: { '@id': `${SITE_URL}/#organization` },
        },
      } : {}),
  }
}

export function itemList(path: string, fragment: string, name: string, items: Entity[]): Entity {
  return {
    '@type': 'ItemList', '@id': `${SITE_URL}${path}#${fragment}`,
    url: `${SITE_URL}${path}`, name, numberOfItems: items.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item })),
  }
}

export function browseSchema(tracks: (Track & { featured: boolean; createdAt: Date; playCount: number })[]) {
  const real = tracks.filter(track => !track.isDemo)
  return schemaGraph([
    itemList('/browse', 'featured', 'Featured Independent Artists', real.filter(t => t.featured).slice(0, 8).map(recordingEntity)),
    itemList('/browse', 'newest', 'Newest Artist Uploads', [...real].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 10).map(recordingEntity)),
    itemList('/browse', 'highlights', 'Artist Catalogue Highlights', [...real].sort((a, b) => b.playCount - a.playCount).slice(0, 10).map(recordingEntity)),
    itemList('/browse', 'demos', 'Demo Music Library — sample tracks, not for sale', tracks.filter(t => t.isDemo).slice(0, 5).map(recordingEntity)),
  ])
}

export function chartsSchema(tracks: Track[], trending: { title: string; artist: string; genre: string; coverUrl: string }[]) {
  return schemaGraph([
    itemList('/charts', 'platform', 'Platform Top Sellers', tracks.map(recordingEntity)),
    itemList('/charts', 'audius', 'Trending on Audius', trending.map(track => ({
      '@type': 'MusicRecording', name: track.title, genre: track.genre,
      image: publicUrl(track.coverUrl), byArtist: { '@type': 'MusicGroup', name: track.artist },
      // External selections have no local artist/track page. Never invent one.
    }))),
  ])
}
