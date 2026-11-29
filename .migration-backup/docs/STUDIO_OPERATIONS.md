# Music Video Studio operations

## Development preview

Run the existing `Start application` workflow (`npm run dev`) on port 5000.
Open `/music-video` or, as an artist, `/artist/dashboard/studio`.
No worker, external API key, storage bucket or new database schema is needed
for the device version. Do not run the old worker to enable the current UI.

Use a current secure-context Chrome/Edge browser with audio/video WebCodecs
support. Device codec availability varies. Keep the tab visible and download the
result before leaving. Physical Safari/iPhone export is not certified.

## Configuration and activation

| Setting | Meaning |
| --- | --- |
| `DEVICE_EXPORT_VERIFIED` in `src/lib/studio/device-release.ts` | Code-level readiness check, not production approval |
| `STUDIO_ENABLED` unset | Device API available in development, unavailable in production/deployments |
| `STUDIO_ENABLED=false` | Device API disabled in all environments |
| `STUDIO_ENABLED=true` | Permits the verified device API in production; requires separate owner approval |

These settings do not activate the historical server worker. Deployment-marker
detection fails closed even if a published runtime inherits development mode.
Unknown production values (including `TRUE`) do not enable access.

No production settings, publishing configuration, paid resources or billing were
activated for this completion. Changing a setting/publishing still requires
explicit approval. Use the workspace's environment settings, not committed
credentials or a hardcoded production enable flag.

## Fixed device limits

- Audio: 30 MiB compressed input, 15 seconds–5 minutes, mono/stereo; decoded PCM
  cap 120 MiB. Browser audio decoding still has a transient allocation cost.
- Clip: 15, 20 or 30 seconds; start must leave enough source audio.
- Output: 30 fps; 1280×720, 720×1280 or 720×720; maximum 60 MiB.
- Encoding deadline: two minutes. Hidden tabs and explicit cancellation stop
  encoding and discard the partial output. Try again with a shorter clip.
- Artwork: local JPEG/PNG/WebP only, 5 MiB, 16 megapixels, 8,192px per side;
  prepared canvas longest side 1,280px.
- Lyrics: 2,000 characters, 24 nonempty lines, 120 Unicode code points per line;
  equal line timing, not automatic transcription or phoneme sync.
- Catalogue-source endpoint: existing per-process request limiter, 30 source
  requests per 15 minutes per user/source-IP combination. This is not a
  distributed render quota.

Native codec allocations and total browser memory are not hard container limits.
Do not promise completion on every phone or claim zero existing hosting/transfer
costs. No usage charges or credits are created by the Studio.

## Validation

With the development website running:

```sh
npm run test:studio
npm run test:auth
npm run test:tide
npm run test:tide:http
npm run test:artist-payment
node scripts/test-founder-copy.cjs
npm run test:credit-conversion
npm run test:memberships
```

Tests create disposable `.invalid` accounts and synthetic audio, use normal
credential login, and clean up their own rows. They do not execute real
checkouts. Do not point fixture-mutating suites at a production database.
Browser suites use separate debugging ports; do not run two copies of the same
suite concurrently.

Stop the development workflow before `npm run build`, since both use `.next`;
then run `npx tsc --noEmit` and restart the existing workflow. Do not create a
second website workflow. A direct local production-mode `next start` can prove
the default-off 503 response without invoking `npm prestart` or any migration.

Evidence is ignored under `generated-artifacts/device-studio/`; it is not
production output storage or a public download endpoint. See the implementation
report for the measured run. Earlier capacity and hosting reports are retained;
their benchmark was not duplicated.

## Disable and rollback

1. Set `STUDIO_ENABLED=false` using the approved environment-settings flow and
   restart the applicable runtime. No new catalogue/source requests will pass.
   A browser that already downloaded audio may finish its local work; this
   setting is not remote revocation of bytes already held by a device.
2. In an emergency, the code-level readiness flag can also fail closed. Do not
   remove authentication or ownership checks to diagnose a release.
3. No Studio schema or production data migration was made, so disabling this
   device version requires no data restoration. Do not drop existing tables,
   delete music blobs, or run the general migration script as a rollback.
4. If reverting code is necessary, select the known-good checkpoint. Download
   any wanted browser output first; reload/navigation clears session-only work.
5. If the historical local prototype was manually started, stop its process and
   remove only `.local/studio-dev/enabled` to disable it. Keep its other private
   files if recovery is needed; they are not the website's original uploads.

Production Postgres recovery coverage and managed/external migration procedures
must be verified before any future cloud-Studio schema changes. A code checkpoint
is not a database backup. No claim is made that those production recovery gates
were completed here, because no schema change or cloud migration was attempted.
