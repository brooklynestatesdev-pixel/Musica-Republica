const assert = require('node:assert/strict')

// Fetch raw HTML only: scripts and serialized React props cannot satisfy these checks.
const base = process.env.RENDERING_TEST_URL || `https://${process.env.REPLIT_DEV_DOMAIN}`
const decode = text => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const textOf = html => decode(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim()
const contentOf = html => html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
  .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '')

async function request(path, userAgent = 'Mozilla/5.0') {
  return fetch(`${base}${path}`, {
    headers: { 'User-Agent': userAgent },
    signal: AbortSignal.timeout(120000),
  })
}
async function json(path) {
  const response = await request(path)
  assert.equal(response.status, 200, path)
  return response.json()
}
async function page(path, userAgent) {
  const response = await request(path, userAgent)
  assert.equal(response.status, 200, path)
  const html = await response.text()
  assert.doesNotMatch(html, /membershipReceiptReference|membershipVerifiedBy|membershipPaymentStatus|membershipVerifiedAt/, path)
  const content = contentOf(html)
  assert.ok(!content.includes('animate-pulse space-y-4'), `${path}: artist loading shell`)
  return { content, text: textOf(content), html }
}
function includes(text, expected, label) {
  if (expected) assert.ok(text.includes(expected.replace(/\s+/g, ' ').trim()), label)
}

async function main() {
  const [catalog, leaderboard, curated] = await Promise.all([
    json('/api/tracks'), json('/api/leaderboard'), json('/api/curated'),
  ])
  assert.ok(catalog.length, 'A published track fixture is required')
  const track = await json(`/api/tracks/${catalog[0].id}`)
  const profile = await json(`/api/artist/${track.artist.slug}`)
  assert.equal(track.isPurchased, false, 'Anonymous readers must not inherit purchase state')
  const beforePlays = track.playCount

  for (const userAgent of ['Mozilla/5.0', 'GPTBot/1.0', 'Twitterbot/1.0']) {
    const artist = await page(`/artist/${profile.artist.slug}`, userAgent)
    assert.equal(textOf(artist.content.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || ''), profile.artist.artistName)
    includes(artist.text, profile.artist.bio, 'Artist bio must be HTML text')
    includes(artist.text, profile.artist.genre, 'Artist genre must be HTML text')
    for (const t of profile.tracks) {
      includes(artist.text, t.title, 'Published artist track must be HTML text')
      assert.ok(artist.content.includes(`href="/track/${t.id}"`), 'Artist catalog must contain crawlable track links')
    }
    const detail = await page(`/track/${track.id}`, userAgent)
    assert.equal(textOf(detail.content.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || ''), track.title)
    includes(detail.text, track.artist.artistName, 'Track artist must be HTML text')
    includes(detail.text, track.description, 'Track description must be HTML text')
    includes(detail.text, track.genre, 'Track genre must be HTML text')
    assert.ok(detail.content.includes(`href="/artist/${track.artist.slug}"`))
    console.log(`PASS artist and track content without JavaScript: ${userAgent}`)
  }

  const [browse, charts] = await Promise.all([page('/browse'), page('/charts')])
  const newest = catalog.filter(t => !t.isDemo).slice(0, 10)
  const initial = newest.length ? newest : catalog.filter(t => t.isDemo).slice(0, 5)
  for (const t of initial) {
    includes(browse.text, t.title, 'Discovery inventory must be HTML text')
    includes(browse.text, t.artist.artistName, 'Discovery artists must be HTML text')
    assert.ok(browse.content.includes(`href="/track/${t.id}"`))
  }
  assert.match(browse.content, /id="audius-showcase" hidden=""/, 'Optional showcase must stay collapsed, with HTML content')
  for (const t of leaderboard.topTracks) {
    includes(charts.text, t.title, 'Chart entries must be HTML text')
    includes(charts.text, t.artist.artistName, 'Chart artists must be HTML text')
    assert.ok(charts.content.includes(`href="/track/${t.id}"`))
  }
  // Third-party content can change or be unavailable; check entries returned by this snapshot when present.
  for (const t of curated.trending.slice(0, 1)) {
    includes(browse.text, t.title, 'Curated browse inventory must be HTML text')
    includes(charts.text, t.title, 'Curated chart inventory must be HTML text')
  }
  console.log('PASS discovery and chart inventory in initial HTML')

  for (const path of ['/artist/no-such-rendering-test-artist', '/track/not-a-uuid', '/track/00000000-0000-0000-0000-000000000001']) {
    const response = await request(path, 'Twitterbot/1.0')
    assert.equal(response.status, 404, path)
    assert.match(await response.text(), /noindex/, path)
  }
  assert.equal((await request('/api/tracks/not-a-uuid')).status, 400)
  const filtered = await json(`/api/tracks?q=${encodeURIComponent(track.title)}&artistId=${track.artist.id}`)
  assert.ok(filtered.some(t => t.id === track.id), 'API filtering must be preserved')
  assert.equal((await json(`/api/tracks/${track.id}`)).playCount, beforePlays, 'Rendering must not increment plays')
  console.log('PASS missing pages, API filtering, purchase isolation and unchanged play counts')
}

main().catch(error => { console.error(error); process.exitCode = 1 })
