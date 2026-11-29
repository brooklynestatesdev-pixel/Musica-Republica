const assert = require('node:assert/strict')

// Uses the workspace proxy; METADATA_TEST_URL may target a local production build.
const base = process.env.METADATA_TEST_URL || `https://${process.env.REPLIT_DEV_DOMAIN}`
const origin = 'https://musicarepublica.com'
const userAgent = 'Twitterbot/1.0'
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], decode(m[2])]))
async function request(path) {
  return fetch(`${base}${path}`, { headers: { 'User-Agent': userAgent }, signal: AbortSignal.timeout(120000) })
}

async function main() {
  const sitemap = await (await request('/sitemap.xml')).text()
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  // Referral URLs redirect to signup and do not have their own document head.
  const staticPaths = paths.filter(p => !/^\/(artist|track|ref)\//.test(p))
  const entityPaths = ['artist', 'track'].map(kind => paths.find(p => p.startsWith(`/${kind}/`))).filter(Boolean)
  assert.equal(entityPaths.length, 2, 'Need a public artist and track fixture in the sitemap')
  const titles = new Set()
  const descriptions = new Set()
  for (const path of [...staticPaths, ...entityPaths]) {
    const res = await request(`${path}?utm_source=metadata-test`)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    const head = html.split('</head>')[0]
    const title = head.match(/<title>(.*?)<\/title>/)?.[1]
    const tags = [...head.matchAll(/<meta\b[^>]*>/g)].map(m => attrs(m[0]))
    const meta = (key) => tags.find(t => t.name === key || t.property === key)?.content
    const canonicals = [...head.matchAll(/<link\b[^>]*>/g)].map(m => attrs(m[0])).filter(t => t.rel === 'canonical')
    assert.ok(title, `${path}: title must exist in the head without JavaScript`)
    assert.ok(!titles.has(title), `${path}: duplicate title`)
    assert.ok(!descriptions.has(meta('description')), `${path}: duplicate description`)
    titles.add(title); descriptions.add(meta('description'))
    assert.deepEqual(canonicals.map(t => new URL(t.href).href), [`${origin}${path}`])
    assert.equal(new URL(meta('og:url')).href, `${origin}${path}`)
    assert.equal(meta('og:description'), meta('description'))
    assert.equal(meta('twitter:description'), meta('description'))
    assert.equal(meta('twitter:title'), meta('og:title'))
    assert.equal(meta('twitter:card'), 'summary_large_image')
    assert.match(meta('og:image'), /^https?:\/\//)
    assert.equal(meta('twitter:image'), meta('og:image'))
    assert.ok(meta('description').length > 10)
    console.log(`PASS metadata in server head: ${path}`)
  }
  for (const path of ['/artist/no-such-metadata-test-artist', '/track/not-a-uuid',
    '/track/00000000-0000-0000-0000-000000000001', '/coming-soon/unknown', '/coming-soon/constructor']) {
    const res = await request(path)
    assert.equal(res.status, 404, path)
    assert.match(await res.text(), /noindex/)
    console.log(`PASS missing page: ${path}`)
  }
  const image = await request('/og/default')
  assert.equal(image.status, 200)
  assert.match(image.headers.get('content-type'), /^image\/png/)
  const bytes = Buffer.from(await image.arrayBuffer())
  assert.equal(bytes.readUInt32BE(16), 1200)
  assert.equal(bytes.readUInt32BE(20), 630)
  console.log(`PASS default social image: 1200×630 (${bytes.length} bytes)`)
}

main().catch(error => { console.error(error); process.exitCode = 1 })
