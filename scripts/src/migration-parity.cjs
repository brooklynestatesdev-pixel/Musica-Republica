/* Read-only route and source parity capture. Does not create sessions or write DB rows. */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const phase = process.argv[2]
if (!['baseline', 'ported'].includes(phase)) throw new Error('Use baseline or ported')
const root = process.cwd()
const app = path.join(root, phase === 'baseline' ? '.migration-backup' : 'artifacts/musica-republica')
const out = path.join(root, 'generated-artifacts/migration')
const base = 'http://localhost:80'
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? files(file) : entry.isFile() ? [file] : []
  })
}
function sourceInventory() {
  const inventory = {}
  for (const folder of ['src', 'public', 'scripts', 'docs']) {
    if (!fs.existsSync(path.join(app, folder))) continue
    for (const file of files(path.join(app, folder))) {
      inventory[path.relative(app, file)] = hash(fs.readFileSync(file))
    }
  }
  for (const name of ['next.config.js', 'postcss.config.js', 'tailwind.config.ts', 'tsconfig.json']) {
    inventory[name] = hash(fs.readFileSync(path.join(app, name)))
  }
  return inventory
}
const unescape = text => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
async function capture(url, method = 'GET', body) {
  const response = await fetch(base + url, {
    method, redirect: 'manual', signal: AbortSignal.timeout(120000),
    ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  })
  const text = await response.text()
  const html = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
  const attribute = name => unescape(html.match(new RegExp(`<meta[^>]*(?:name|property)="${name}"[^>]*content="([^"]*)"`, 'i'))?.[1] || '')
  return {
    url, method, status: response.status,
    type: response.headers.get('content-type')?.split(';')[0],
    location: response.headers.get('location')?.replace(/^https?:\/\/[^/]+/, ''),
    title: unescape(html.match(/<title>([^<]*)<\/title>/)?.[1] || ''),
    description: attribute('description'),
    ogTitle: attribute('og:title'),
    canonical: html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1] || '',
    h1: (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(),
  }
}
async function main() {
  fs.mkdirSync(out, { recursive: true })
  const published = await (await fetch(base + '/api/tracks')).json()
  const track = published[0]
  let slug = '__migration_missing__'
  if (track) {
    const detail = await (await fetch(`${base}/api/tracks/${track.id}`)).json()
    slug = detail.artist.slug
  }
  const routes = files(path.join(app, 'src/app')).filter(f => /\/(?:page\.tsx|route\.ts)$/.test(f)).map(file => {
    let url = '/' + path.relative(path.join(app, 'src/app'), path.dirname(file)).split(path.sep).join('/')
    url = url.replace('[[...path]]', 'projects').replace('[...nextauth]', 'session')
      .replace('[slug]', slug).replace('[feature]', 'merchandise')
      .replace('[code]', '__migration_missing__').replace('[token]', '__migration_missing__')
    // Use a real published ID only for read-only track routes; no purchases or plays.
    url = url.replace('[id]', (url.startsWith('/track') || url === '/api/tracks/[id]') ? (track?.id || '00000000-0000-4000-8000-000000000000') : '00000000-0000-4000-8000-000000000000')
    return url
  })
  routes.push('/robots.txt', '/sitemap.xml', '/llms.txt', '/manifest.webmanifest', '/missing-migration-page', '/api/auth/providers', '/api/auth/csrf')
  const results = []
  for (const url of [...new Set(routes)].sort()) {
    results.push(await capture(url))
  }
  // Harmless public validation only: no emails, accounts, purchases or provider requests.
  for (const url of ['/api/signup', '/api/contact', '/api/partner-inquiry']) {
    results.push(await capture(url, 'POST', {}))
  }
  results.push(await capture('/api/assistant', 'POST', { message: 'How do I join as an artist?', page: '/' }))
  const report = { phase, source: sourceInventory(), routes: results }
  fs.writeFileSync(path.join(out, `${phase}.json`), JSON.stringify(report, null, 2))
  if (phase === 'ported') {
    const baseline = JSON.parse(fs.readFileSync(path.join(out, 'baseline.json')))
    const changedFiles = Object.entries(baseline.source).filter(([file, digest]) => report.source[file] !== digest).map(([file]) => file)
    const differences = results.filter((result, index) => JSON.stringify(result) !== JSON.stringify(baseline.routes[index]))
    fs.writeFileSync(path.join(out, 'comparison.json'), JSON.stringify({ changedFiles, differences }, null, 2))
    if (changedFiles.length || differences.length) {
      console.error(JSON.stringify({ changedFiles, differences }, null, 2))
      process.exitCode = 1
    } else console.log(`PASS ${results.length} route/status/metadata checks and ${Object.keys(report.source).length} unchanged source/config/asset files`)
  } else console.log(`Captured ${results.length} baseline route/status/metadata checks and ${Object.keys(report.source).length} file hashes`)
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
