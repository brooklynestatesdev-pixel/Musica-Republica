// Hashes only; no row content, credentials, or media bytes are exported.
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw Error('Use before or after')
const appRequire = createRequire(path.resolve('artifacts/musica-republica/package.json'))
const { Pool } = appRequire('pg')
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
})
async function main() {
  const names = (await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name")).rows.map(row => row.table_name)
  const tables = {}
  for (const name of names) {
    if (!/^[a-z_]+$/.test(name)) throw Error('Unexpected table identifier')
    tables[name] = (await pool.query(`SELECT count(*)::int AS count, md5(coalesce(string_agg(digest, ',' ORDER BY digest), '')) AS digest FROM (SELECT md5(row_to_json(t)::text) AS digest FROM "${name}" t) rows`)).rows[0]
  }
  const folder = 'generated-artifacts/migration'
  fs.mkdirSync(folder, { recursive: true })
  fs.writeFileSync(`${folder}/data-${phase}.json`, JSON.stringify(tables, null, 2))
  if (phase === 'after') {
    const before = JSON.parse(fs.readFileSync(`${folder}/data-before.json`))
    const changed = names.filter(name => JSON.stringify(before[name]) !== JSON.stringify(tables[name]))
    if (changed.length) throw Error(`Data changed in: ${changed.join(', ')}`)
    console.log(`PASS all rows and media bytes in ${names.length} development tables unchanged`)
  } else console.log(`Captured row-count and digest baseline for ${names.length} development tables; not a database backup`)
}
main().catch(error => { console.error(error.message); process.exitCode = 1 }).finally(() => pool.end())
