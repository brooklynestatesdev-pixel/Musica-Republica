import assert from 'node:assert/strict'
import { artistSchema, browseSchema, chartsSchema, publicUrl, recordingEntity, serializeJsonLd, siteSchema } from '../src/lib/structured-data'

const artist = { artistName: 'A & B </script><script>alert(1)</script>', slug: 'a b/folk', bio: 'Artist biography', genre: 'Folk', avatarUrl: '/uploads/avatar.png' }
const track = { id: 'track-1', title: 'Song "One"', artist, description: 'A song', genre: 'Folk', coverUrl: '/uploads/cover.png', checkoutReady: true, priceCents: 1234, currency: 'GBP', featured: true, createdAt: new Date(), playCount: 2, isDemo: false }
const serialized = serializeJsonLd(artistSchema(artist))
assert.ok(!serialized.includes('<'))
assert.equal(JSON.parse(serialized)['@graph'][1].name, artist.artistName)
assert.equal(publicUrl('javascript:alert(1)'), undefined)
assert.equal(publicUrl('https://user:password@example.com'), undefined)
assert.equal(publicUrl(''), undefined)
assert.equal(publicUrl('/uploads/cover.png'), 'https://musicarepublica.com/uploads/cover.png')
const profile = artistSchema({ ...artist, spotifyUrl: 'https://open.spotify.com/artist/example', websiteUrl: 'javascript:alert(1)' })['@graph']
assert.equal(profile[0].mainEntity && (profile[0].mainEntity as any)['@id'], profile[1]['@id'])
assert.deepEqual(profile[1].sameAs, ['https://open.spotify.com/artist/example'])
assert.equal(profile[1].url, 'https://musicarepublica.com/artist/a%20b%2Ffolk')
const recording = recordingEntity(track)
assert.equal((recording.offers as any).price, '12.34')
assert.equal((recording.offers as any).priceCurrency, 'GBP')
for (const overrides of [{ isDemo: true }, { checkoutReady: false }, { currency: 'USD' }, { priceCents: -1 }, { priceCents: NaN }]) {
  assert.equal(recordingEntity({ ...track, ...overrides }).offers, undefined)
}
assert.equal(recording.fileUrl, undefined)
assert.equal(recording.isPurchased, undefined)
const browse = browseSchema([track, { ...track, id: 'track-2', featured: false, playCount: 10 }, { ...track, id: 'demo', isDemo: true }])['@graph'] as any[]
assert.equal(browse[0].numberOfItems, 1)
assert.equal(browse[2].itemListElement[0].item.name, track.title)
assert.equal(browse[2].itemListElement[0].item.url, 'https://musicarepublica.com/track/track-2')
assert.equal(browse[2].itemListElement[1].position, 2)
assert.equal(browse[3].numberOfItems, 1)
assert.equal(browse[3].itemListElement[0].item.offers, undefined)
assert.ok(browseSchema([])['@graph'].every(list => list.numberOfItems === 0))
const charts = chartsSchema([track], [{ title: 'External', artist: 'External Artist', genre: 'Pop', coverUrl: '' }])['@graph'] as any[]
assert.equal(charts[0].itemListElement[0].item['@id'], recording['@id'])
assert.equal(charts[1].itemListElement[0].item.url, undefined)
assert.equal(charts[1].itemListElement[0].item.byArtist.url, undefined)
assert.equal(siteSchema()['@graph'][0]['@type'], 'WebSite')
assert.equal(siteSchema()['@graph'][1]['@type'], 'Organization')
console.log('PASS structured data builders, stable identifiers, list ordering, safe serialization and conservative offers')
