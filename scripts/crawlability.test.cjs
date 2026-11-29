const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { createRequire } = require('node:module')
const { transformSync } = require('esbuild')

// Load the actual TypeScript routes with database-only test doubles.
function load(file, mocks = {}) {
  const filename = resolve(file)
  const localRequire = createRequire(filename)
  const source = transformSync(readFileSync(filename, 'utf8'), {
    loader: 'ts', format: 'cjs', target: 'node20',
  }).code
  const module = { exports: {} }
  function requireModule(name) {
    if (Object.hasOwn(mocks, name)) return mocks[name]
    if (name.startsWith('@/')) return load(`src/${name.slice(2)}.ts`, mocks)
    return localRequire(name)
  }
  new Function('require', 'module', 'exports', source)(requireModule, module, module.exports)
  return module.exports
}

function database(results) {
  const calls = []
  return {
    calls,
    db: {
      select() {
        const result = results.shift()
        const query = {
          from(table) { calls.push({ table }); return query },
          where(condition) { calls.at(-1).condition = condition; return query },
          limit() { return Promise.resolve(result) },
          then(resolve, reject) {
            return (result instanceof Error ? Promise.reject(result) : Promise.resolve(result))
              .then(resolve, reject)
          },
        }
        return query
      },
    },
  }
}

test('robots allows public content and applies private exclusions to all crawlers', () => {
  const robots = load('src/app/robots.ts').default()
  assert.equal(robots.sitemap, 'https://musicarepublica.com/sitemap.xml')
  assert.equal(robots.rules[0].userAgent, '*')
  for (const name of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Applebot']) {
    assert.ok(robots.rules[1].userAgent.includes(name))
  }
  for (const rule of robots.rules) {
    assert.equal(rule.allow, '/')
    assert.ok(rule.disallow.includes('/artist/dashboard'))
    assert.ok(rule.disallow.includes('/api/'))
    assert.ok(rule.disallow.includes('/payments'))
    assert.deepEqual(rule.disallow, robots.rules[0].disallow)
    assert.ok(!rule.disallow.includes('/ref/'), 'redirects must remain crawlable')
  }
})

test('sitemap covers public sections and filters tracks with stable dates', async () => {
  const createdAt = new Date('2026-01-01T00:00:00Z')
  const store = database([[{ slug: 'test artist', createdAt }], [{ id: 'track-id', createdAt }]])
  const sitemap = load('src/app/sitemap.ts', {
    '@/lib/db': store,
    'drizzle-orm': { eq: (column, value) => ({ column, value }) },
  })
  assert.equal(sitemap.dynamic, 'force-dynamic')
  const entries = await sitemap.default()
  const paths = entries.map(entry => {
    assert.equal(new URL(entry.url).origin, 'https://musicarepublica.com')
    return new URL(entry.url).pathname
  })
  for (const path of ['/', '/about', '/ai-music', '/browse', '/charts', '/discover',
    '/founding-artists', '/promoters', '/promoters-and-investors', '/music-video',
    '/roadmap', '/artist-apply', '/legal',
    '/artist/test%20artist', '/ref/test%20artist', '/track/track-id']) {
    assert.ok(paths.includes(path), path)
  }
  assert.equal(paths.filter(path => path.startsWith('/coming-soon/')).length, 8)
  assert.equal(new Set(paths).size, paths.length)
  assert.ok(!paths.some(path => /^\/(artist\/dashboard|login|fan\/library|api)(\/|$)/.test(path)))
  assert.equal(entries.find(entry => entry.url.endsWith('/track/track-id')).lastModified, createdAt)
  assert.equal(entries[0].lastModified, undefined)
  assert.equal(store.calls[1].condition.column.name, 'is_published')
  assert.equal(store.calls[1].condition.value, true)
})

test('sitemap does not silently return incomplete results during database failures', async () => {
  const store = database([new Error('database unavailable'), []])
  await assert.rejects(load('src/app/sitemap.ts', { '@/lib/db': store }).default(), /database unavailable/)
})

test('feature URLs match the public coming-soon page keys', () => {
  const { getComingSoonFeature } = load('src/lib/coming-soon.ts')
  for (const key of load('src/lib/site.ts').COMING_SOON_FEATURES) {
    assert.ok(getComingSoonFeature(key)?.title, `Missing feature content for ${key}`)
  }
  assert.equal(getComingSoonFeature('unknown-feature'), null)
})

for (const [label, results, expected, count] of [
  ['artist slug', [[{ referralCode: 'artist-code' }]], 'artist-code', 1],
  ['raw referral code', [[], [{ referralCode: 'raw-code' }]], 'raw-code', 2],
  ['unknown referral', [[], []], null, 2],
  ['encoded referral', [[{ referralCode: 'a&b' }]], 'a&b', 1],
]) {
  test(`referral sends an HTTP redirect for ${label}`, async () => {
    const store = database(results)
    const { GET } = load('src/app/ref/[code]/route.ts', { '@/lib/db': store })
    const response = await GET({}, { params: Promise.resolve({ code: ' SOME-INPUT ' }) })
    assert.equal(response.status, 307)
    assert.equal(response.headers.get('location'),
      expected ? `/signup/artist?ref=${encodeURIComponent(expected)}` : '/signup/artist')
    assert.equal(response.headers.get('cache-control'), 'private, no-store')
    assert.equal(response.headers.get('x-robots-tag'), 'noindex')
    assert.equal(store.calls.length, count)
    if (expected) {
      assert.equal(response.cookies.get('mr_ref').value, expected)
      assert.match(response.headers.get('set-cookie'), /Max-Age=604800/i)
      assert.match(response.headers.get('set-cookie'), /Path=\//i)
      assert.match(response.headers.get('set-cookie'), /SameSite=lax/i)
    } else {
      assert.equal(response.headers.get('set-cookie'), null)
    }
    assert.equal(await response.text(), '')
  })
}

test('AI guidance describes authoritative public URLs on the canonical domain', () => {
  const text = readFileSync('public/llms.txt', 'utf8')
  assert.match(text, /Preferred name: Musica Republica/)
  for (const group of ['/about', '/artist/{slug}', '/track/{id}', '/sitemap.xml']) {
    assert.ok(text.includes(`https://musicarepublica.com${group}`))
  }
  assert.ok(!text.includes('replit.dev'))
  assert.ok(!text.includes('www.musicarepublica.com'))
})
