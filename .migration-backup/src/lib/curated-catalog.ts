const APP = 'MusicaRepublica'
const BASE = 'https://discoveryprovider.audius.co/v1'

function formatPlays(n?: number | null): string {
  if (!n) return '—'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

async function audiusFetch(genre: string | null, limit: number) {
  const qs = new URLSearchParams({ app_name: APP, limit: String(limit) })
  if (genre) qs.set('genre', genre)
  const res = await fetch(`${BASE}/tracks/trending?${qs}`, {
    next: { revalidate: 300 },
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) throw new Error(`Audius returned ${res.status}`)
  const json = await res.json()
  return (json.data ?? []).filter((t: any) => t.id && t.title).map((t: any) => ({
    id: `aud-${t.id}`,
    title: (t.title ?? 'Untitled').slice(0, 60),
    artist: (t.user?.name ?? 'Independent Artist').slice(0, 50),
    artistSlug: (t.user?.handle ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    genre: (t.genre ?? genre ?? 'Independent').slice(0, 30),
    plays: formatPlays(t.play_count),
    coverUrl: t.artwork?.['480x480'] ?? t.artwork?.['150x150'] ?? '',
    fileUrl: `${BASE}/tracks/${t.id}/stream?app_name=${APP}`,
  }))
}

export async function getCuratedCatalog() {
  const results = await Promise.allSettled([
    audiusFetch(null, 10), audiusFetch('Electronic', 6), audiusFetch('Hip-Hop/Rap', 6),
    audiusFetch('R&B/Soul', 6), audiusFetch('Experimental', 5), audiusFetch('Indie Pop', 6),
  ])
  const [trending, electronic, hiphop, rb, experimental, indie] = results.map(r => {
    if (r.status === 'fulfilled') return r.value
    console.warn('Audius discovery section unavailable:', r.reason instanceof Error ? r.reason.message : 'Request failed')
    return []
  })
  return { trending, electronic, hiphop, rb, experimental, indie }
}
