#!/usr/bin/env node
'use strict'

// Read-only source inventory. Never reads .env, signing files or credentials,
// runs a migration, contacts a service, or claims to compile an iOS app.
const fs = require('node:fs')
const path = require('node:path')

function inventory(root) {
  const files = []
  const ignored = new Set(['node_modules', '.git', '.next', '.cache', '.local',
    '.agents', 'attached_assets', 'generated-artifacts', '.migration-backup', 'Pods', 'build'])
  function walk(directory, depth) {
    if (depth > 14) return
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.isSymbolicLink() || ignored.has(entry.name) || entry.name.startsWith('.env')) continue
      const absolute = path.join(directory, entry.name)
      if (entry.isDirectory()) walk(absolute, depth + 1)
      else if (entry.isFile()) files.push(path.relative(root, absolute).split(path.sep).join('/'))
    }
  }
  walk(root, 0)
  return files.sort()
}

function createReport(root) {
  const files = inventory(root)
  const routes = files.filter(file => /(?:^|\/)app\/api\/.+\/route\.(?:ts|js)$/.test(file))
  const evidence = pattern => files.filter(file => pattern.test(file))
  const nativeProjects = evidence(/(?:^|\/)ios\/.*\.xcodeproj\/project\.pbxproj$/)
  const capacitorConfigs = evidence(/(?:^|\/)capacitor\.config\.(?:ts|js|json)$/)
  const deletionCandidates = routes.filter(file => /\/(?:account|users?|profile)\/.*(?:delet|close)|\/(?:delete-account|account-deletion)\//i.test(file))
  const reportCandidates = routes.filter(file => /\/(?:reports?|moderation|copyright|abuse)\//i.test(file))
  const blockCandidates = routes.filter(file => /\/(?:blocks?|blocked-users)\//i.test(file))
  const appleCandidates = evidence(/(?:storekit|app-store|apple-transaction|apple-notification)/i)
    .filter(file => /\.(?:ts|js|swift|storekit)$/.test(file))
  const checks = [
    {
      id: 'native-project', state: nativeProjects.length ? 'requires_review' : 'blocked',
      evidence: nativeProjects,
      detail: nativeProjects.length
        ? 'Native source exists; compilation, signing and execution are not verified.'
        : 'No iOS Xcode project found in the inspected source tree.',
    },
    {
      id: 'bundled-capacitor-client', state: capacitorConfigs.length ? 'requires_review' : 'blocked',
      evidence: capacitorConfigs,
      detail: 'Confirm locally bundled assets and a working API connection; a remote server.url is not an acceptable substitute.',
    },
    {
      id: 'account-deletion', state: deletionCandidates.length ? 'requires_review' : 'blocked',
      evidence: deletionCandidates,
      detail: 'Filename inventory only: prove in-app initiation, reauthentication, session revocation and deletion/retention behavior. Existing routes may implement this under other names.',
    },
    {
      id: 'content-reporting', state: reportCandidates.length ? 'requires_review' : 'blocked',
      evidence: reportCandidates,
      detail: 'Prove track/artist reporting, copyright handling, moderation and user-visible outcomes; a filename or contact email is not proof.',
    },
    {
      id: 'user-blocking', state: blockCandidates.length ? 'requires_review' : 'blocked',
      evidence: blockCandidates,
      detail: 'Prove block/unblock and actual content filtering for the signed-in user.',
    },
    {
      id: 'apple-payments', state: appleCandidates.length ? 'requires_review' : 'blocked',
      evidence: appleCandidates,
      detail: 'Classify products and storefront rules; verify purchase, restore, transaction validation and entitlement lifecycle, or document an applicable compliant alternative. Never treat a Tide return as proof.',
    },
    {
      id: 'social-login', state: 'requires_review', evidence: [],
      detail: 'Check enabled providers in the target environment and applicable Sign in with Apple rules. Test native OAuth and callbacks; provider imports alone do not establish configuration.',
    },
    {
      id: 'privacy-assets-permissions', state: 'requires_review',
      evidence: evidence(/(?:PrivacyInfo\.xcprivacy|Assets\.xcassets\/AppIcon\.appiconset\/Contents\.json|Info\.plist)$/),
      detail: 'Audit SDK data use, permission purpose strings, age rating, branded icon/launch assets and App Store privacy disclosures.',
    },
    {
      id: 'macos-build-and-device-tests', state: 'requires_review', evidence: [],
      detail: 'Requires an actual compatible macOS/Xcode build and iOS tests. This script does not run Xcode, create an archive or submit anything.',
    },
  ]
  return {
    schemaVersion: 1,
    kind: 'source-inventory-not-ios-certification',
    scope: 'Read-only filename inspection; findings require source, behavior and device verification.',
    routesInspected: routes.length,
    blocked: checks.filter(check => check.state === 'blocked').length,
    requiresReview: checks.filter(check => check.state === 'requires_review').length,
    appStoreReady: false,
    checks,
  }
}

if (require.main === module) {
  const root = path.resolve(process.argv[2] || process.cwd())
  try {
    const report = createReport(root)
    console.log(JSON.stringify(report, null, 2))
    // No success exit: source presence never establishes App Store readiness.
    process.exitCode = report.blocked ? 2 : 3
  } catch (error) {
    console.error(`iOS inventory could not run: ${error.code || error.name || 'unknown error'}`)
    process.exitCode = 1
  }
}

module.exports = { createReport }
