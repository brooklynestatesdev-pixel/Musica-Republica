# Musica Republica workspace port: parity report

## Recovery and scope

The owner confirmed a recoverable platform checkpoint before structural changes.
Code baselines recorded before the port:

- Workspace scaffold: `91b2f75eb94562aaaf93a586c11334c51eb4b7b0`.
- Pre-scaffold website: `55075c4` (`Finish device Studio handover, mobile access and safe production gate`).

These references cover code, **not** database rows or uploaded-media recovery.
The original source remains in `.migration-backup/`. No database replacement,
schema push, legacy migration, hosting purchase or production publish is part
of this work. Checks run against development only, with disposable `.invalid`
accounts; no existing user's credentials or signed-in sessions are used.

## Migration approach

The automatic detector identifies no Express route tree and incorrectly infers
Tailwind 4 because this Next.js app keeps its Tailwind 3 CSS/config elsewhere.
Both copy scripts were reviewed and intentionally **not executed**: they would
rewrite imports/schema/Zod and omit or alter Next.js server behavior.

A dedicated **web** artifact was registered at `/` using the required
`react-vite` template, then adapted to run the original Next.js server. NextAuth,
SSR, metadata, all product API routes and media gateways remain in that same
Next.js artifact. The API scaffold keeps its independent health endpoint only,
so it cannot intercept `/api/auth`, uploads, payments or other product handlers.
The production service is dynamic Next.js, not static HTML with an SPA rewrite.

The original frontend fetch layer was retained. Replacing dozens of handlers
with generated OpenAPI hooks is outside a parity port. No API-client/schema
rewrite or database push was performed.

The original FFmpeg system dependency was restored in the workspace configuration,
in addition to retaining the application's Node dependencies. Protected MP3
preview generation must not depend only on tools incidentally available in an
editing session.

The scaffold's automatic post-merge schema-push command was removed to protect
the existing database from the unused, empty shared scaffold schema. The original
migration source remains available for separately reviewed work, but is not
invoked automatically by the website or post-merge setup.

## Baseline collection

Before copying application source, the original Next.js app was run directly
from `.migration-backup/` through the new website's managed workflow. Its
dependencies were installed separately from the React 19/Tailwind 4 scaffold.
The original source/configs were not edited.

An old generated Next.js cache was moved to the ignored evidence directory
and rebuilt before accepting the visual baseline. This avoids mistaking cached,
unstyled output for the original Tailwind 3 design.

Evidence is kept locally under `generated-artifacts/migration/` (ignored by Git
and deployment):

- Desktop and 390px phone baseline captures.
- `baseline.json`: source/config/asset hashes and route/status/metadata captures.
- `data-before.json`: row counts and one-way table digests only; **not a backup**.
- Original regression test results, including real disposable-account sessions.

## Verification commands

The baseline commands below were run **before copying source, while the original
app was served from the backup directory**. Do not overwrite that baseline by
running them against the ported server:

```sh
node scripts/src/migration-parity.cjs baseline
node scripts/src/migration-data-check.cjs before
```

Post-port commands, from the workspace root (comparison commands require the
saved local baseline evidence):

```sh
node scripts/src/migration-parity.cjs ported
node scripts/src/migration-flows.cjs ported
pnpm --filter @workspace/musica-republica run test:studio
node scripts/src/migration-data-check.cjs after
```

The route capture only performs anonymous GETs, empty validation POSTs, and one
assistant question. Missing media IDs are used for binary endpoints to avoid
generating previews or modifying any real recording. Disposable-account smoke
checks separately exercise real upload, preview and owner-only media behavior.

The legacy membership, Tide and Studio regression suites use their own isolated
records and clean up those records. They do not open an external checkout, move
money, activate live billing or send email to real recipients.

## Verification results

- **99 route/status/metadata cases matched**, with no differences. This includes
  all 45 App Router pages, all 43 route-handler files (including the referral
  route), extra public metadata/PWA files, missing-page behavior and harmless
  validation/assistant POSTs. See [the route matrix](migration-route-matrix.md).
- **291 application source/config/asset files matched byte-for-byte**, including
  the original theme, Tailwind configuration, Next.js configuration, scripts and
  product docs. Separate directory comparisons also confirmed the retained
  Android source and uploaded asset library match the original.
- Desktop and 390px phone previews were captured after the port. The desktop
  layout, branding, fonts and colors match the original. Phone animation capture
  timing varies; no website styling or animation source was changed.
- Original baseline regressions passed: 11 auth tests, 95 membership/trial/
  referral/credit checks (including 7 Chromium UI checks), 37 Tide HTTP/session
  checks, 84 device Studio checks, 47 additional account/upload/media/browser
  checks, bot/no-JavaScript SSR checks and Studio visual/storyboard tests.
- The workspace API health endpoint and existing canvas both return `200`.

Final post-port results:

| Check | Result |
|---|---|
| Route/status/SSR metadata comparison | 99 cases matched |
| Original app/config/asset preservation | 291 files unchanged |
| Auth and protected-media unit tests | 42 passed |
| Disposable signup/login/profile/follow/upload/media/assistant flows | 47 checks passed |
| Membership, trials, referrals and credits | 95 checks passed, including 7 Chromium UI checks |
| Tide checkout evidence, permissions and purchase entitlements | 37 HTTP/session checks passed |
| Device Studio | 84 checks passed with actual downloadable, decodable local exports |
| Deterministic Studio visuals | 28 checks passed |
| Prompt-controlled cartoons | 72 checks passed |
| Cinematic cartoons and storyboards | 69 checks passed |
| Public artist/track/discovery SSR | Passed without JavaScript, including bot user agents |
| Development data preservation | All rows and media bytes in all 28 public tables unchanged |
| Workspace health and existing canvas | Both responded 200 |

The full Studio run verified landscape, portrait, square, cartoon and
lyrics/artwork exports, audible source audio, selected-segment frequency,
prompt audio onset (first audio about -0.007 seconds), aligned audio/video
timing, genuine WebM fallback, cancellation, interrupted-page handling and honest
unsupported-browser behavior. No cloud render/upload, paid provider or new
storage was introduced.

The final additional account/upload/browser run also passed after restoring the
FFmpeg dependency. Both artist and fan sessions rendered signed-in pages on
desktop and at 390px, with no uncaught browser JavaScript errors. All temporary
records were removed before comparing the development database digests.

The first combined post-port run passed route, account, upload, SSR, membership
and Tide checks, but Next.js logged its automatic development memory-threshold
restart during Studio navigation, producing a transient browser `502`. No app
source was changed to mask that result. Export acceptance subsequently passed
against a fresh managed website process, followed by fixture cleanup and the
successful data comparison above.

The isolated device-test invocation then passed real landscape/portrait/square
and cartoon exports but exposed missing artwork fixtures in the test setup.
Those fixtures are generated by the **existing** `test:studio:visuals` prerequisite;
calling the device script alone skips that step. Final acceptance uses the
original complete `test:studio` command, which generated its own fixtures before
running the browser test and passed. No artwork-validation behavior or test
assertion was changed.

## Boundaries requiring separate verification

- No real artist/fan account was used. Live users, live payment evidence and
  production data/hosting are intentionally not tested or changed.
- OAuth provider handshakes and delivery to real email inboxes are not exercised;
  original provider configuration, callbacks and mail behavior are preserved.
- Password-reset/email-verification link consumption and OAuth profile-completion
  round trips are not exercised end-to-end. Their original pages, handlers,
  anonymous statuses and source are retained unchanged.
- No external payment, refund, payout or EUR checkout is performed.
- Planned merchandise/promoter tools are not implemented; their existing public
  pages and inquiry validation remain the parity targets.
- Successful contact/promoter inquiry delivery, admin support edits and every
  optional announcement/account action are not individually exercised. No test
  sends messages to real recipients; the route matrix distinguishes GET gates
  and invalid-input checks from successful mutations.
- Actual iOS/Safari-device acceptance and native packaging remain separate work.
- No production build, release or production-only Studio activation was run.
- Website-owner visual acceptance is still required before mobile implementation.
