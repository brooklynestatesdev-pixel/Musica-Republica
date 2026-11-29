const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { createRequire } = require('node:module')
const { transformSync } = require('esbuild')

function load(file, mocks = {}) {
  const filename = resolve(file)
  const source = transformSync(readFileSync(filename, 'utf8'), {
    loader: filename.endsWith('tsx') ? 'tsx' : 'ts', format: 'cjs', target: 'node20',
  }).code
  const module = { exports: {} }
  const localRequire = createRequire(filename)
  new Function('require', 'module', 'exports', source)((name) => {
    if (Object.hasOwn(mocks, name)) return mocks[name]
    if (name.startsWith('@/')) return load(`src/${name.slice(2)}.ts`, mocks)
    return localRequire(name)
  }, module, module.exports)
  return module.exports
}

const helpers = load('src/lib/metadata.ts')

test('route metadata keeps canonical, Open Graph and Twitter content aligned', () => {
  const meta = helpers.pageMetadata({ title: 'About Us', description: 'Our story.', path: '/about' })
  assert.equal(meta.title, 'About Us')
  assert.equal(meta.alternates.canonical, '/about')
  assert.equal(meta.openGraph.url, '/about')
  assert.equal(meta.openGraph.title, 'About Us | Musica Republica')
  assert.equal(meta.twitter.title, meta.openGraph.title)
  assert.equal(meta.twitter.description, meta.description)
  assert.equal(meta.twitter.card, 'summary_large_image')
  assert.equal(meta.openGraph.images[0].url, '/og/default')
  assert.equal(meta.openGraph.images[0].width, 1200)
})

test('entity descriptions normalize whitespace, remove markup and handle empty bios', () => {
  assert.equal(helpers.metadataDescription(' <p>Hello</p>\n world ', 'Fallback'), 'Hello world')
  assert.equal(helpers.metadataDescription('   ', 'Fallback'), 'Fallback')
  assert.equal(helpers.metadataDescription(null, 'Fallback'), 'Fallback')
  assert.equal(helpers.metadataDescription('x'.repeat(300), 'Fallback').length, 155)
})

test('sharing images resolve locally and reject unsupported URLs', () => {
  assert.equal(helpers.socialImageUrl('/uploads/cover.jpg'), 'https://musicarepublica.com/uploads/cover.jpg')
  assert.equal(helpers.socialImageUrl('https://cdn.example.com/cover.jpg'), 'https://cdn.example.com/cover.jpg')
  for (const value of [null, '', ' ', 'javascript:alert(1)', 'data:image/png;base64,a', 'https://user:pass@example.com/a']) {
    assert.equal(helpers.socialImageUrl(value), '/og/default')
  }
})

test('all coming-soon routes have shared content and unknown keys are rejected', () => {
  const { COMING_SOON_FEATURES } = load('src/lib/site.ts')
  const { getComingSoonFeature } = load('src/lib/coming-soon.ts')
  for (const key of COMING_SOON_FEATURES) assert.ok(getComingSoonFeature(key)?.description)
  for (const key of ['unknown', 'constructor', '__proto__', 'toString']) {
    assert.equal(getComingSoonFeature(key), null)
  }
})

function entityRoute(file, lookupName, entity) {
  let calls = 0
  const result = load(file, {
    './PageClient': { default() {} },
    'next/navigation': { notFound() { throw new Error('NOT_FOUND') } },
    '@/lib/public-metadata': {
      async [lookupName]() { calls++; return entity },
    },
    '@/lib/public-catalog': {
      async getPublicArtist() { return entity ? { artist: entity, tracks: [] } : null },
      async getPublicTrack() { return entity },
    },
    'next-auth': { async getServerSession() { return null } },
    '@/lib/auth': { authOptions: {} },
  })
  return { ...result, calls: () => calls }
}

test('artist metadata uses the profile identity and artwork', async () => {
  const route = entityRoute('src/app/artist/[slug]/page.tsx', 'getArtistMetadata', {
    slug: 'test-artist', artistName: 'Test Artist', bio: 'Artist biography.', avatarUrl: '/avatar.png',
  })
  const meta = await route.generateMetadata({ params: Promise.resolve({ slug: 'test-artist' }) })
  assert.equal(meta.title, 'Test Artist')
  assert.equal(meta.description, 'Artist biography.')
  assert.equal(meta.alternates.canonical, '/artist/test-artist')
  assert.equal(meta.openGraph.images[0].url, 'https://musicarepublica.com/avatar.png')
})

test('track metadata includes artist, description fallback and cover', async () => {
  const route = entityRoute('src/app/track/[id]/page.tsx', 'getTrackMetadata', {
    id: 'track-id', title: 'The Song', artistName: 'The Artist', description: '', coverUrl: '/cover.png',
  })
  const meta = await route.generateMetadata({ params: Promise.resolve({ id: 'track-id' }) })
  assert.equal(meta.title, 'The Song by The Artist')
  assert.match(meta.description, /Listen to The Song by The Artist/)
  assert.equal(meta.alternates.canonical, '/track/track-id')
  assert.equal(meta.twitter.images[0].url, 'https://musicarepublica.com/cover.png')
})

test('missing entity pages and metadata both return not found', async () => {
  for (const [file, lookup, params] of [
    ['src/app/artist/[slug]/page.tsx', 'getArtistMetadata', { slug: 'missing' }],
    ['src/app/track/[id]/page.tsx', 'getTrackMetadata', { id: 'missing' }],
  ]) {
    const route = entityRoute(file, lookup, null)
    await assert.rejects(route.generateMetadata({ params: Promise.resolve(params) }), /NOT_FOUND/)
    await assert.rejects(route.default({ params: Promise.resolve(params) }), /NOT_FOUND/)
  }
})

test('public track metadata validates IDs and filters unpublished tracks without side effects', async () => {
  let selects = 0
  let condition
  const query = {
    from() { return this }, innerJoin() { return this },
    where(value) { condition = value; return this },
    async limit() { return [] },
  }
  const { getTrackMetadata } = load('src/lib/public-metadata.ts', {
    react: { cache: (fn) => fn },
    '@/lib/db': { db: { select(fields) {
      selects++
      assert.deepEqual(Object.keys(fields).sort(), ['artistName', 'coverUrl', 'description', 'id', 'title'])
      return query
    } } },
    '@/lib/db/schema': {
      tracks: { id: 'id', isPublished: 'published' }, artists: {},
    },
    'drizzle-orm': { eq: (a, b) => [a, b], and: (...args) => args },
  })
  assert.equal(await getTrackMetadata('bad-id'), null)
  assert.equal(selects, 0)
  assert.equal(await getTrackMetadata('00000000-0000-0000-0000-000000000001'), null)
  assert.equal(selects, 1)
  assert.deepEqual(condition[1], ['published', true])
})
