'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { createReport } = require('./ios-readiness.cjs')

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'musica-ios-inventory-'))
let checks = 0
function check(value, label) { assert(value, label); checks++; console.log(`PASS ${label}`) }
function fixture(name, content = '') {
  const target = path.join(root, name)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
}
try {
  fixture('src/app/api/artist/membership/route.ts', 'export async function GET() {}')
  fixture('.env', 'INVENTORY_MUST_NOT_READ_SECRETS=true')
  fixture('node_modules/fake/ios/Fake.xcodeproj/project.pbxproj')
  fixture('generated-artifacts/old/ios/Old.xcodeproj/project.pbxproj')
  fixture('.migration-backup/ios/Old.xcodeproj/project.pbxproj')
  const empty = createReport(root)
  check(empty.routesInspected === 1, 'Only application API routes are inventoried')
  check(empty.blocked === 6, 'Missing native client and compliance source candidates remain blockers')
  check(empty.appStoreReady === false, 'Source inventory cannot declare App Store readiness')
  check(!JSON.stringify(empty).includes('INVENTORY_MUST_NOT_READ'), 'Environment file content is never included')
  check(!JSON.stringify(empty).includes('Fake.xcodeproj'), 'Dependencies and historical outputs do not count as native source')
  fixture('artifacts/ios-client/ios/App/App.xcodeproj/project.pbxproj')
  fixture('artifacts/ios-client/capacitor.config.ts', 'export default {}')
  fixture('src/app/api/account/delete/route.ts')
  fixture('src/app/api/reports/route.ts')
  fixture('src/app/api/blocks/route.ts')
  fixture('src/lib/apple-transactions.ts')
  const populated = createReport(root)
  check(populated.blocked === 0, 'Native and compliance filename candidates are found in a multi-app structure')
  check(populated.requiresReview === 9, 'Present source still requires all behavior and native build reviews')
  check(populated.appStoreReady === false, 'Adding empty source files cannot produce a ready result')
  const cli = spawnSync(process.execPath, [path.join(__dirname, 'ios-readiness.cjs'), root], { encoding: 'utf8' })
  check(cli.status === 3, 'Review-required CLI result never exits as a successful release gate')
  check(JSON.parse(cli.stdout).kind === 'source-inventory-not-ios-certification', 'CLI output is machine-readable and explicitly limited')
  check(!cli.stdout.includes(root), 'Report contains relative evidence paths, not workstation directories')
} finally {
  fs.rmSync(root, { recursive: true, force: true })
}
console.log(`PASS ${checks} iOS inventory checks`)
