const fs = require('node:fs')
const path = require('node:path')
async function main() {
  const base = `https://${process.env.REPLIT_DEV_DOMAIN}`
  const paths = []
  function walk(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name)
      if (item.isDirectory()) walk(file)
      else if (item.name === 'page.tsx') {
        const route = '/' + path.relative('src/app', dir).split(path.sep).join('/')
        if (!route.includes('[') && !/^\/(admin|fan|artist\/dashboard)(\/|$)/.test(route)) paths.push(route)
      }
    }
  }
  walk('src/app')
  paths.push('/api/founding-artist/stats', '/api/auth/providers', '/manifest.webmanifest', '/sw.js', '/offline.html',
    '/icons/mr-icon-192.png', '/icons/mr-icon-512.png', '/icons/mr-icon-maskable-512.png')
  const rows = []
  for (const route of [...new Set(paths)].sort()) {
    const start = Date.now()
    const r = await fetch(base + route, { redirect: 'manual', signal: AbortSignal.timeout(60000) })
    const type = r.headers.get('content-type') || ''
    const text = type.includes('text/html') ? await r.text() : ''
    rows.push({ route, status: r.status, milliseconds: Date.now() - start,
      buildError: /Failed to compile|Invariant: Expected to replace at least one import|<title>Application error/.test(text) })
  }
  const live = []
  for (const route of ['/', '/founding-artists', '/roadmap', '/legal', '/manifest.webmanifest']) {
    const r = await fetch('https://musicarepublica.com' + route, { redirect: 'manual', signal: AbortSignal.timeout(30000) })
    live.push({ route, status: r.status })
    await r.arrayBuffer()
  }
  fs.writeFileSync('generated-artifacts/launch-audit/public-route-checks.json',
    JSON.stringify({ checkedAt: new Date().toISOString(), preview: rows, productionReadOnly: live, note: 'HTTP smoke checks do not exercise every button or prove live/preview feature parity.' }, null, 2))
  const failed = rows.filter(r => r.status >= 400 || r.buildError)
  console.log(`Preview: ${rows.length} public/auth-entry route and PWA asset checks; ${failed.length} unexpected errors. Production: ${live.length} read-only public checks.`)
  if (failed.length) { console.log(JSON.stringify(failed)); process.exitCode = 1 }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
