const assert = require('node:assert/strict')
const base = process.env.RENDERING_TEST_URL || `https://${process.env.REPLIT_DEV_DOMAIN}`
async function get(path, json = false) {
  const response = await fetch(`${base}${path}`, {
    headers: { 'User-Agent': 'Twitterbot/1.0' }, signal: AbortSignal.timeout(120000),
  })
  assert.equal(response.status, 200, path)
  return json ? response.json() : response.text()
}
async function entities(path) {
  const html = await get(path)
  const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  assert.ok(scripts.length, `${path}: JSON-LD required in initial HTML`)
  return scripts.flatMap(([, json]) => {
    const data = JSON.parse(json)
    assert.equal(data['@context'], 'https://schema.org')
    return data['@graph'] || [data]
  })
}
async function main() {
  const catalog = await get('/api/tracks', true)
  assert.ok(catalog.length, 'Published track fixture required')
  const track = await get(`/api/tracks/${catalog[0].id}`, true)
  for (const path of ['/', '/browse', '/charts', `/artist/${track.artist.slug}`, `/track/${track.id}`]) {
    const graph = await entities(path)
    assert.equal(graph.filter(e => e['@type'] === 'WebSite').length, 1)
    assert.equal(graph.filter(e => e['@type'] === 'Organization').length, 1)
    for (const list of graph.filter(e => e['@type'] === 'ItemList')) {
      assert.equal(list.itemListElement.length, list.numberOfItems)
      list.itemListElement.forEach((entry, index) => {
        assert.equal(entry.position, index + 1)
        assert.equal(entry.item['@type'], 'MusicRecording')
      })
    }
    if (path === '/browse') {
      const newest = graph.find(e => e['@id']?.endsWith('#newest'))
      assert.deepEqual(newest.itemListElement.map(e => e.item.name), catalog.filter(t => !t.isDemo).slice(0, 10).map(t => t.title))
    }
    if (path === '/charts') {
      const leaderboard = await get('/api/leaderboard', true)
      assert.deepEqual(graph.find(e => e['@id']?.endsWith('#platform')).itemListElement.map(e => e.item.name), leaderboard.topTracks.map(t => t.title))
    }
    if (path.startsWith('/artist/')) {
      const entity = graph.find(e => e['@type'] === 'MusicGroup')
      assert.equal(entity.name, track.artist.artistName)
      assert.equal(graph.find(e => e['@type'] === 'ProfilePage').mainEntity['@id'], entity['@id'])
    }
    if (path.startsWith('/track/')) {
      const entity = graph.find(e => e['@type'] === 'MusicRecording')
      assert.equal(entity.name, track.title)
      assert.equal(entity.byArtist.name, track.artist.artistName)
      assert.equal(entity.url, `https://musicarepublica.com/track/${track.id}`)
      if (track.isDemo || !track.checkoutReady) assert.equal(entity.offers, undefined)
      assert.ok(!JSON.stringify(entity).includes('isPurchased'))
    }
    console.log(`PASS initial HTML JSON-LD: ${path}`)
  }
  for (const path of ['/track/not-a-uuid', '/artist/no-such-schema-test-artist']) {
    const response = await fetch(`${base}${path}`, { headers: { 'User-Agent': 'Twitterbot/1.0' }, signal: AbortSignal.timeout(120000) })
    assert.equal(response.status, 404)
    const html = await response.text()
    const graphs = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, value]) => JSON.parse(value)['@graph'] || [])
    assert.ok(graphs.every(e => !['MusicGroup', 'MusicRecording'].includes(e['@type'])))
  }
  console.log('PASS missing pages do not emit catalog entity schema')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
