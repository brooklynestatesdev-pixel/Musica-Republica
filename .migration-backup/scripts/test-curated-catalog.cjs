const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { transformSync } = require('esbuild')

async function main() {
  const code = transformSync(fs.readFileSync('src/lib/curated-catalog.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code
  const module = { exports: {} }
  let calls = 0
  const warnings = []
  vm.runInNewContext(code, {
    module, exports: module.exports, URLSearchParams, AbortSignal,
    console: { warn: (...args) => warnings.push(args) },
    fetch: async (url, options) => {
      calls++
      assert.equal(options.next.revalidate, 300)
      assert.ok(options.signal, 'Every external request must have a bounded timeout')
      const genre = new URL(url).searchParams.get('genre')
      if (genre === 'Electronic') throw new Error('Unavailable')
      if (genre === 'Hip-Hop/Rap') return { ok: false, status: 503 }
      return { ok: true, json: async () => ({ data: [
        { id: 'fixture', title: 'Server rendered song', user: { name: 'Independent Artist', handle: 'Artist' }, play_count: 1500 },
        { title: 'Missing ID is excluded' },
      ] }) }
    },
  })
  const data = await module.exports.getCuratedCatalog()
  assert.equal(calls, 6)
  assert.equal(data.trending[0].title, 'Server rendered song')
  assert.equal(data.trending[0].plays, '2K')
  assert.equal(data.trending.length, 1)
  assert.equal(data.electronic.length, 0)
  assert.equal(data.hiphop.length, 0)
  assert.equal(data.indie.length, 1, 'One failed section must not hide successful sections')
  assert.equal(warnings.length, 2, 'External failures must be reported')
  console.log('PASS curated caching, bounded requests, formatting and partial-outage handling')
}

main().catch(error => { console.error(error); process.exitCode = 1 })
