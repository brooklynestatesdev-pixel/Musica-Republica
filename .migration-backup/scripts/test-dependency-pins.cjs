const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

// Prune before traversal, including untracked nested projects.
const prune = new Set([
  'node_modules', '.git', 'vendor', '.venv', 'venv', 'target',
  'dist', 'build', '.next', '.cache',
])
const manifests = /^(package\.json|package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lock|pyproject\.toml|requirements.*\.txt|Pipfile(\.lock)?|poetry\.lock|uv\.lock|Gemfile(\.lock)?|go\.(mod|sum)|Cargo\.(toml|lock)|composer\.(json|lock)|pom\.xml|build\.gradle(\.kts)?|packages\.config|mix\.exs)$/
const reported = new Map(Object.entries({
  next: ['14.2.35'],
  'next-auth': ['4.24.14'],
  nodemailer: ['7.0.13'],
  postcss: ['8.4.31', '8.5.15'],
  'source-map-js': ['1.2.1'],
  nanoid: ['3.3.12'],
  browserslist: ['4.28.2'],
  'postcss-selector-parser': ['6.1.2'],
  'baseline-browser-mapping': ['2.10.27'],
  qs: ['6.15.2'],
}))

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return prune.has(entry.name) ? [] : walk(file)
    return entry.isFile() && (manifests.test(entry.name) || entry.name.endsWith('.csproj'))
      ? [file] : []
  })
}

const files = walk('.')
const failures = []
let exceptions = 0

function check(name, version, file) {
  if (typeof version !== 'string') return
  // Match exact versions and ranges whose lower bound still pins the old version.
  const versions = version.match(/\d+\.\d+\.\d+(?:-[\w.-]+)?/g) || []
  if (versions.some(v => (reported.get(name) || []).includes(v))) {
    failures.push(`${file}: ${name}@${version}`)
  }
  if (name === 'braces' && versions.includes('3.0.3')) {
    exceptions++
    console.log(`WITHDRAWN: ${file}: braces@${version} (GHSA-vfj7-8cjw-p6xm)`)
  }
}

for (const file of files) {
  console.log(`Checking ${file}`)
  if (file.endsWith('.json')) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (data.packages) {
      // Parent dependency declarations are upstream metadata, not installed
      // pins: npm overrides can deliberately replace those requested versions.
      for (const [location, pkg] of Object.entries(data.packages)) {
        if (location) check(pkg.name || location.split('node_modules/').pop(), pkg.version, file)
      }
      continue
    }
    function visit(value, key = '') {
      if (!value || typeof value !== 'object') return
      const name = key.split('node_modules/').pop()
      if (value.version) check(value.name || name, value.version, file)
      for (const [k, v] of Object.entries(value)) {
        if (typeof v === 'string') check(k, v, file)
        else visit(v, k)
      }
    }
    visit(data)
  } else {
    // These ecosystems cannot install npm packages directly. Still catch copied
    // npm-style pins in nested text lockfiles or embedded package definitions.
    const text = fs.readFileSync(file, 'utf8')
    for (const [name, versions] of reported) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      for (const version of versions) {
        const pin = new RegExp(`${escaped}[^\\n\\r]*?${version.replaceAll('.', '\\.')}(?![\\d.])`)
        if (pin.test(text)) failures.push(`${file}: ${name}@${version}`)
      }
    }
  }
}
assert.deepEqual(failures, [], `Reported vulnerable pins remain:\n${failures.join('\n')}`)
console.log(`PASS: ${files.length} manifests/lockfiles checked; ${exceptions} withdrawn braces exception(s).`)
