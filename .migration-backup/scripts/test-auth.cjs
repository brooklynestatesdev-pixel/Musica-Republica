const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { createRequire } = require('node:module')
const { transformSync } = require('esbuild')
const bcrypt = require('bcryptjs')

// Run the real NextAuth callbacks with an isolated, query-aware database double.
// No real accounts, OAuth providers, database writes or auth bypasses are needed.
function setup() {
  const tables = {
    users: { id: 'users.id', email: 'users.email' },
    artists: { userId: 'artists.userId' },
    pendingFoundingArtists: {},
  }
  const records = new Map([
    [tables.users, [
      { id: 'fan', email: 'fan@example.invalid', fullName: 'Fan', role: 'fan', needsProfileComplete: true },
      { id: 'artist-user', email: 'artist@example.invalid', fullName: 'Artist', role: 'artist', needsProfileComplete: false },
      { id: 'admin', email: 'admin@example.invalid', fullName: 'Admin', role: 'admin', needsProfileComplete: false },
    ]],
    [tables.artists, [{ id: 'owned-artist', userId: 'artist-user', slug: 'owned-slug' }]],
  ])
  let failure
  const db = {
    select() {
      return { from(table) {
        return { where({ column, value }) {
          return { async limit(count) {
            if (failure) throw failure
            const key = column.split('.')[1]
            return records.get(table).filter(row => row[key] === value).slice(0, count)
          } }
        } }
      } }
    },
  }
  const filename = resolve('src/lib/auth.ts')
  const source = transformSync(readFileSync(filename, 'utf8'), {
    loader: 'ts', format: 'cjs', target: 'node20',
  }).code
  const module = { exports: {} }
  const localRequire = createRequire(filename)
  const mocks = {
    '@/lib/db': { db },
    '@/lib/db/schema': tables,
    'drizzle-orm': { eq: (column, value) => ({ column, value }) },
  }
  new Function('require', 'module', 'exports', source)(
    name => Object.hasOwn(mocks, name) ? mocks[name] : localRequire(name),
    module, module.exports,
  )
  const options = module.exports.authOptions
  return {
    options,
    callbacks: options.callbacks,
    users: records.get(tables.users),
    artists: records.get(tables.artists),
    fail(error) { failure = error },
  }
}

async function publicUser(callbacks, token) {
  const session = await callbacks.session({ session: { user: {} }, token })
  return session.user
}

for (const role of ['artist', 'admin']) {
  test(`a fan cannot claim ${role} permissions or another artist identity`, async () => {
    const { callbacks } = setup()
    const token = await callbacks.jwt({
      token: { id: 'fan', role: 'fan', email: 'fan@example.invalid' },
      trigger: 'update',
      session: {
        id: 'artist-user', sub: 'admin', email: 'admin@example.invalid',
        role, artistId: 'owned-artist', artistSlug: 'owned-slug',
        needsProfileComplete: false,
        user: { id: 'admin', role: 'admin' },
      },
    })
    const user = await publicUser(callbacks, token)
    assert.equal(user.id, 'fan')
    assert.equal(user.role, 'fan')
    assert.equal(user.artistId, undefined)
    assert.equal(user.artistSlug, undefined)
    assert.equal(user.needsProfileComplete, true)
  })
}

test('artist updates use only their database-linked identity and current slug', async () => {
  const { callbacks, artists } = setup()
  artists[0].slug = 'renamed-slug'
  const token = await callbacks.jwt({
    token: { id: 'artist-user', role: 'artist', artistId: 'old-id', artistSlug: 'old-slug' },
    trigger: 'update',
    session: { role: 'admin', artistId: 'another-artist', artistSlug: 'another-slug' },
  })
  const user = await publicUser(callbacks, token)
  assert.equal(user.role, 'artist')
  assert.equal(user.artistId, 'owned-artist')
  assert.equal(user.artistSlug, 'renamed-slug')
})

test('completed artist profiles refresh from saved records without trusting the payload', async () => {
  const { callbacks, users, artists } = setup()
  users[0].role = 'artist'
  users[0].needsProfileComplete = false
  artists.push({ id: 'new-artist', userId: 'fan', slug: 'new-slug' })
  const token = await callbacks.jwt({
    token: { id: 'fan', role: 'fan', needsProfileComplete: true },
    trigger: 'update',
    session: { role: 'artist', artistId: 'wrong-id', artistSlug: 'wrong-slug', needsProfileComplete: true },
  })
  const user = await publicUser(callbacks, token)
  assert.equal(user.role, 'artist')
  assert.equal(user.artistId, 'new-artist')
  assert.equal(user.artistSlug, 'new-slug')
  assert.equal(user.needsProfileComplete, false)
})

test('fan profile completion works with an empty update payload', async () => {
  const { callbacks, users } = setup()
  users[0].needsProfileComplete = false
  const token = await callbacks.jwt({
    token: { id: 'fan', role: 'fan', needsProfileComplete: true },
    trigger: 'update', session: {},
  })
  assert.equal((await publicUser(callbacks, token)).needsProfileComplete, false)
})

test('refresh clears stale artist claims after a downgrade or a deleted artist profile', async () => {
  for (const downgrade of [true, false]) {
    const { callbacks, users, artists } = setup()
    if (downgrade) users[1].role = 'fan'
    else artists.length = 0
    const token = await callbacks.jwt({
      token: { id: 'artist-user', role: 'artist', artistId: 'owned-artist', artistSlug: 'owned-slug' },
      trigger: 'update', session: { artistId: 'owned-artist' },
    })
    assert.equal(token.role, downgrade ? 'fan' : 'artist')
    assert.equal(token.artistId, undefined)
    assert.equal(token.artistSlug, undefined)
  }
})

test('payload-free updates still reload claims and preserve legitimate admin access', async () => {
  const { callbacks } = setup()
  const token = await callbacks.jwt({
    token: { id: 'admin', role: 'fan', artistId: 'stale-id' },
    trigger: 'update',
  })
  assert.equal(token.role, 'admin')
  assert.equal(token.artistId, undefined)
})

test('missing accounts and database failures reject updates rather than keep privileged claims', async () => {
  const { callbacks, fail } = setup()
  for (const id of [undefined, 'deleted-user']) {
    await assert.rejects(callbacks.jwt({
      token: { id, role: 'admin' }, trigger: 'update', session: { id: 'admin' },
    }), /Cannot refresh session/)
  }
  fail(new Error('Database unavailable'))
  await assert.rejects(callbacks.jwt({
    token: { id: 'fan', role: 'admin' }, trigger: 'update', session: {},
  }), /Database unavailable/)
})

test('normal session reads preserve the signed token without a database lookup', async () => {
  const { callbacks, fail } = setup()
  fail(new Error('Unexpected query'))
  const token = { id: 'fan', role: 'fan' }
  assert.equal(await callbacks.jwt({ token }), token)
})

test('valid credential logins retain fan, artist and admin permissions', async () => {
  const { options, callbacks, users } = setup()
  const hash = await bcrypt.hash('test-password', 4)
  for (const row of users) {
    row.passwordHash = hash
    row.needsProfileComplete = false
    const user = await options.providers[0].options.authorize({
      email: row.email.toUpperCase(), password: 'test-password',
    })
    assert.ok(user)
    const token = await callbacks.jwt({ token: {}, user, account: { provider: 'credentials' } })
    const sessionUser = await publicUser(callbacks, token)
    assert.equal(sessionUser.id, row.id)
    assert.equal(sessionUser.role, row.role)
    assert.equal(sessionUser.needsProfileComplete, false)
    assert.equal(sessionUser.artistId, row.role === 'artist' ? 'owned-artist' : undefined)
    assert.equal(sessionUser.artistSlug, row.role === 'artist' ? 'owned-slug' : undefined)
  }
  assert.equal(await options.providers[0].options.authorize({
    email: users[0].email, password: 'wrong-password',
  }), null)
})

test('OAuth login uses database claims rather than provider-supplied roles', async () => {
  const { callbacks, users } = setup()
  for (const row of users) {
    const token = await callbacks.jwt({
      token: {}, account: { provider: 'google' },
      user: { id: 'provider-id', email: row.email.toUpperCase(), role: 'admin', artistId: 'forged-id' },
    })
    const user = await publicUser(callbacks, token)
    assert.equal(user.id, row.id)
    assert.equal(user.role, row.role)
    assert.equal(user.needsProfileComplete, row.needsProfileComplete)
    assert.equal(user.artistId, row.role === 'artist' ? 'owned-artist' : undefined)
  }
})
