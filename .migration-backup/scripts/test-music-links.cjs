const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { createRequire } = require('node:module')
const { transformSync } = require('esbuild')

// Execute real route handlers with isolated database/auth doubles. No accounts,
// database writes, purchased recordings, or running server are needed.
function load(path, mocks = {}) {
  const filename = resolve(path)
  const source = transformSync(readFileSync(filename, 'utf8'), {
    loader: 'ts', format: 'cjs', target: 'node20',
  }).code
  const module = { exports: {} }
  const localRequire = createRequire(filename)
  new Function('require', 'module', 'exports', source)(
    name => Object.hasOwn(mocks, name) ? mocks[name] : localRequire(name),
    module, module.exports,
  )
  return module.exports
}

const payments = load('src/lib/payments.ts')
const id = 'a1234567-89ab-4cde-8fab-0123456789ab'
const sourceId = 'b1234567-89ab-4cde-8fab-0123456789ab'
const context = value => ({ params: Promise.resolve({ id: value }) })
const request = (headers = {}) => new Request('https://example.invalid/music', { headers })

function setup({ rows = [], queryRows = [], publicTrack = null, user = null } = {}) {
  const calls = []
  const db = {
    select() {
      calls.push('select')
      const chain = {
        from() { return chain }, innerJoin() { return chain },
        where() { return chain }, limit() { return chain },
        then(yes, no) { return Promise.resolve(rows).then(yes, no) },
      }
      return chain
    },
    transaction() { throw new Error('Unexpected write') },
    delete() { throw new Error('Unexpected write') },
  }
  const pool = { async query(sql, values) {
    calls.push({ sql, values })
    assert(queryRows.length, `Unexpected query: ${sql}`)
    return { rows: queryRows.shift() }
  } }
  const mocks = {
    '@/lib/db': { db, pool },
    '@/lib/db/schema': { tracks: { id: 'track.id' }, artists: {}, purchases: {}, tideTrackCheckouts: {} },
    'drizzle-orm': { eq: (column, value) => ({ column, value }), and: (...args) => args },
    '@/lib/payments': payments,
    '@/lib/payment-user': { async getPaymentUser() { calls.push('payment-user'); return user } },
    '@/lib/audio-preview': { createAudioPreview() { throw new Error('Unexpected preview generation') } },
    'next-auth': { async getServerSession() { calls.push('session'); return user ? { user } : null } },
    '@/lib/auth': { authOptions: {} },
    '@/lib/artist-access': {
      async getArtistAccess() { calls.push('artist-access'); return {} },
      artistAccessError() { return new Response('Unauthorized', { status: 401 }) },
    },
    '@/lib/public-catalog': { async getPublicTrack(...args) { calls.push({ catalog: args }); return publicTrack } },
  }
  mocks['@/lib/media'] = load('src/lib/media.ts', mocks)
  return {
    calls,
    preview: load('src/app/api/tracks/[id]/preview/route.ts', mocks),
    track: load('src/app/api/tracks/[id]/route.ts', mocks),
    file: load('src/app/api/files/[id]/route.ts', mocks),
  }
}

const invalidIds = [
  undefined, null, '', 'undefined', 'null', 'not-a-uuid', '123',
  `${id}x`, ` ${id}`, `${id}\n`, id.replace('a', 'g'),
  id.replaceAll('-', ''), "' OR 1=1--", '../files', '%00', 123, {},
]
for (const value of invalidIds) {
  test(`invalid/missing ID ${JSON.stringify(value)} is rejected without database or auth access`, async () => {
    const app = setup()
    for (const handler of [app.preview.GET, app.track.GET, app.track.PATCH, app.track.DELETE]) {
      const response = await handler(request(), context(value))
      assert.equal(response.status, 400)
      assert.deepEqual(await response.json(), { error: 'Invalid track ID.' })
    }
    const response = await app.file.GET(request(), context(value))
    assert.equal(response.status, 404)
    assert.equal(await response.text(), 'Not found')
    assert.deepEqual(app.calls, [])
  })
}

test('valid nonexistent UUIDs retain 404 responses', async () => {
  const app = setup({ queryRows: [[]] })
  for (const handler of [app.preview.GET, app.track.GET, app.file.GET]) {
    assert.equal((await handler(request(), context(id))).status, 404)
  }
  assert(app.calls.includes('select'))
  assert.deepEqual(app.calls.find(c => c.catalog)?.catalog, [id, undefined])
  assert.deepEqual(app.calls.find(c => c.sql)?.values, [id])
})

test('unpublished previews stay hidden', async () => {
  const app = setup({ rows: [{ track: { isPublished: false } }] })
  assert.equal((await app.preview.GET(request(), context(id))).status, 404)
})

for (const [label, track, available, duration] of [
  ['demo', { isDemo: true }, true, null],
  ['protected original', { isDemo: false, fullAudioUrl: `/api/files/${sourceId}` }, true, 30],
  ['legacy original', { isDemo: false, fileUrl: 'https://example.invalid/song.mp3' }, false, 30],
]) {
  test(`valid ${label} preview retains its metadata without exposing originals`, async () => {
    const app = setup({ rows: [{ track: { title: 'Test song', coverUrl: '/cover.png', isPublished: true, ...track },
      artistName: 'Test artist', artistSlug: 'test-artist' }] })
    const response = await app.preview.GET(request(), context(id.toUpperCase()))
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await response.json(), {
      track_id: id.toUpperCase(), title: 'Test song', artist_name: 'Test artist', artist_slug: 'test-artist',
      artwork_url: '/cover.png', preview_url: available ? `/api/tracks/${id.toUpperCase()}/audio?preview=1` : null,
      preview_duration_seconds: duration, is_demo: track.isDemo, requires_purchase: !track.isDemo,
      preview_available: available,
    })
  })
}

test('valid track GET retains authenticated catalog response', async () => {
  const data = { id, title: 'Test song', isPurchased: true }
  const app = setup({ publicTrack: data, user: { id: 'buyer' } })
  const response = await app.track.GET(request(), context(id))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), data)
  assert.deepEqual(app.calls, ['session', { catalog: [id, 'buyer'] }])
})

test('valid track mutations still require artist authorization', async () => {
  const app = setup()
  for (const handler of [app.track.PATCH, app.track.DELETE]) {
    assert.equal((await handler(request(), context(id))).status, 401)
  }
  assert.deepEqual(app.calls, ['artist-access', 'artist-access'])
})

for (const [label, file, related] of [
  ['artwork', { mime_type: 'image/png' }, []],
  ['published preview', { mime_type: 'audio/mpeg', purpose: 'preview', source_blob_id: sourceId }, [{ is_published: true, is_demo: false }]],
  ['published demo', { mime_type: 'audio/mpeg' }, [{ is_published: true, is_demo: true }]],
]) {
  for (const ranged of [false, true]) {
    test(`valid ${label} serves ${ranged ? 'byte ranges' : 'full bytes'}`, async () => {
      const app = setup({ queryRows: [[{ id, ...file }], related, [{ data: Buffer.from('0123456789') }]] })
      const response = await app.file.GET(request(ranged ? { Range: 'bytes=2-5' } : {}), context(id))
      assert.equal(response.status, ranged ? 206 : 200)
      assert.equal(await response.text(), ranged ? '2345' : '0123456789')
      assert.equal(response.headers.get('content-type'), file.mime_type)
      assert.equal(response.headers.get('cache-control'), 'private, no-store')
      if (ranged) assert.equal(response.headers.get('content-range'), 'bytes 2-5/10')
      assert(!app.calls.includes('payment-user'))
    })
  }
}

test('a valid paid original remains protected from anonymous users', async () => {
  const app = setup({ queryRows: [[{ id, mime_type: 'audio/mpeg' }],
    [{ id: sourceId, is_published: true, is_demo: false, full_audio_url: `/api/files/${id}` }]] })
  const response = await app.file.GET(request(), context(id))
  assert.equal(response.status, 403)
  assert.equal(response.headers.get('cache-control'), 'private, no-store')
  assert.equal(app.calls.filter(c => c.sql).length, 2, 'Original bytes must not be read')
})
