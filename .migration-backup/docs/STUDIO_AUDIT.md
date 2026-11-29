# Musica AI Video Studio — audit findings

Audit date: 2026-11-26. Scope: audit only, as explicitly approved by the owner.

## Decision

**Follow-up:** The owner subsequently approved a local renderer test. Its measurements and narrowly scoped dependency changes are recorded in `docs/STUDIO_BENCHMARK.md`; the original audit below describes the pre-benchmark state. Production worker/storage approval remains outstanding.

**Do not begin Studio implementation yet.** The existing application can support the proposed integration, and FFmpeg is available in development. Production worker/storage capacity is not approved or proven. The required Skia rendering benchmark remains unperformed because the renderer is not installed; this report is not a completed performance certification.

No application code, packages, environment settings, database records/schema, hosting settings or payment behavior were changed during this audit. No Studio routes, jobs or videos were created. Only audit documentation and project guidance were written.

## Evidence and confidence

| Area | Observed result | Limitation |
| --- | --- | --- |
| Live deployment | Deployment service reports public, successful Autoscale deployment at `https://musicarepublica.com` | Success metadata is not an end-to-end production health or capacity test |
| Runtime | Workspace Node v20.20.0; configured Node 20 | Published runtime not directly probed |
| Framework | Next.js 15.5 dependency range, React 18, TypeScript, App Router | No Studio subsystem exists |
| Package management | npm, package-lock.json | No dependencies installed or updated |
| Database | PostgreSQL with pg and Drizzle; read-only development metadata confirmed existing tables | Production data not queried; no migration executed |
| Media | Existing audio stored as database blobs; protected media endpoints support byte ranges | No reusable App Storage adapter found in inspected code |
| FFmpeg | Workspace FFmpeg/ffprobe 7.1.1; libx264 and AAC encoders listed; ffmpeg configured in Nix packages | Actual Studio encode and production codec availability not tested |
| Canvas | `@napi-rs/canvas` cannot be resolved | Installation, font rendering and performance not verified |
| Other packages | sharp resolves transitively; zod, fft.js and busboy do not resolve at project root | Needed packages must become explicit dependencies during approved work |
| Fonts | Inter/Syne currently fetched through Google Fonts CSS; no font files found in public assets | Licensed local font bundles must be supplied/added for deterministic offline rendering |

## Current application and branding

Reuse the existing artist dashboard route tree, not a second application or a new `/dashboard` tree. The appropriate entry is `/artist/dashboard/studio`, with one dashboard navigation entry and nested project routes as needed. Existing dashboard layout uses server-side artist access, a desktop sidebar and mobile tabs.

Tailwind and shared CSS/components provide the current UI system. Reuse Inter body text, Syne display text, existing logo assets, form fields, cards and buttons. Current tokens include background `#07091a`, surface `#0e1229`, border `#1e2445`, purple `#7c3aed`, blue `#2563eb`, green `#16a34a`, orange `#ea580c` and red `#e11d48`.

## Identity and entitlement

NextAuth v4 uses JWT sessions. Existing financial/access helpers resolve the session's user id against the database rather than trusting a client-updatable role claim. Studio must use that pattern and server-derived ownership for every resource.

Important integration constraint: the existing artist access helper calls membership initialization. It is not a strictly read-only entitlement lookup. Because the brief forbids Studio from writing payment/membership data, the Studio entitlement path should resolve identity and existing artist/membership status read-only, without initializing or updating membership.

The meaning of an “active account” needs an explicit Studio decision: existing membership behavior includes preserved access as well as trial/paid/founder states. Do not silently enable billing enforcement or treat Studio availability as authority to change existing account access. Include active trials and verified founders as requested; document how preserved/expired accounts are handled before implementation.

An existing JWT callback accepts some client-supplied role updates; the separate permissions-hardening task already covers this. Do not duplicate that project-wide change here. Studio must independently re-read identity/role and enforce ownership regardless.

## Database and migrations

Development metadata confirms these existing groups:

- Accounts/music: users, artists, tracks, file_blobs.
- Sales/founders: purchases, tide_track_checkouts, pending_founding_artists; founder fields also live on artists.
- Referrals: referrals, referral_commissions and membership reward/reversal/credit tables.
- Membership: artist_memberships, configuration versions, invoices, events, outbox, legacy reviews, credit ledger/recovery, FX quotes and rewards.
- Community/contact: follows, notifications, announcements, mailing list, contact messages, partner inquiries and account-token tables.

There are no Studio tables in the development metadata inspected. Keep every Studio migration additive and isolated. Do not modify existing schemas, uploads or balances.

The repository currently has a custom SQL migration script invoked by npm prestart. This is an observed existing arrangement, **not a recommendation to extend startup-time production DDL**. Before implementation, establish whether the live app uses managed versus external PostgreSQL. For Replit-managed production, use the supported publish-time schema flow; external production follows its provider-specific approved migration procedure. Do not execute migrations during this audit.

No database restore point, PITR setting or backup was verified. Before any approved migration, verify the applicable recovery point. A Git/code checkpoint is not a database backup. No manual checkpoint was created or claimed during this read-only application audit.

## Existing uploads and track reuse

The existing upload handler:

- Requires an artist and separately checks upload membership permission.
- Buffers multipart input with `formData()` and `arrayBuffer()`.
- Limits audio to MP3/30 MiB and images to 5 MiB.
- Detects common image headers, including GIF; generates a protected audio preview.
- Stores originals and previews in `file_blobs`, with owner, purpose and source relationships; tracks reference internal file/media URLs.

Reuse existing track selection by querying only tracks owned by the authenticated artist and resolving the protected source internally. Never fetch arbitrary client URLs or weaken paid-track access rules.

Do **not** reuse the current upload handler unchanged for Studio: it does not implement the requested streaming limits, wider audio-format allowlist, image re-encoding/metadata stripping or full Studio ffprobe policy. Implement an isolated upload pipeline when approved. Large video outputs should not be copied into the music blob table by default.

## Storage and production worker blocker

Official Replit guidance says published local filesystems must not be treated as durable storage, including on Reserved VM hosting. Use local disk for disposable render workspaces only. Existing database blobs provide current music persistence; App Storage availability/configuration for this project was not established, and no bucket was created or accessed.

The live app is Autoscale. Autoscale scales with requests and may scale to zero. A child process does not create an always-running worker guarantee, nor does it prevent a renderer from consuming its parent's container-wide memory/CPU.

Safest production direction for this brief: durable private object storage plus approved always-on worker capacity, with the web app retained separately where feasible and a Postgres leased queue coordinating work. Reserved VM is a candidate for the worker, not a change already made. Deployment arrangement, database connectivity, capacity and cost must be approved first.

Reserved VM compute and App Storage have costs even when no paid AI API is used. No-cost APIs do not mean no-cost rendering. No exact quotation was obtained; consult the project's current Publishing capacity/pricing before approval. No plan, deployment type, new service or charges were activated.

## Development resource measurements

| Measurement | Observed |
| --- | --- |
| Logical CPUs / Node available parallelism | 4 / 4 |
| Cgroup CPU quota | 400000 / 100000 = 4 CPU-equivalents |
| Cgroup memory limit | 8 GiB |
| OS-reported total memory | About 7.78 GiB |
| Workspace filesystem available | About 250 GiB on a shared 256 GiB filesystem |
| `/tmp` capacity | 4 GiB tmpfs |

These are workspace observations, not guaranteed production allocations or usable render budgets. `/tmp` is memory-backed here; storing raw frames there can consume the memory budget. Stream frames to the encoder with backpressure and bound scratch usage.

### Requested 150-frame benchmark

**Not run.** Skia canvas is absent and no local licensed font bundle was found. Installing packages would change the project's dependencies, contrary to the audit-only/no-application-code-change boundary. Do not substitute an FFmpeg test pattern and call it a Skia benchmark.

Before setting production defaults, approve a controlled dependency/benchmark step: install the renderer and licensed font assets, render 150 frames at 1280×720 with gradients, 300 particles and additive glow, stream RGBA to libx264 `veryfast`, then record elapsed time, FPS, peak memory and output verification. Run on intended worker capacity; separately measure 15–30-second outputs and portrait/square formats. No FPS, render-time estimate, safe 1080p promise or production concurrency guarantee is available yet.

## Validation, throttling and errors

The app has a best-effort per-process hashed-source request limiter and route-specific JSON errors. An assistant route also has its own in-memory limiter. Neither provides shared global quotas across Autoscale instances.

Studio needs persistent user quotas and transactional queue claims in addition to endpoint throttling, structured stage/job logging without raw prompts/files or personal details, strict schema validation, bounded subprocesses and friendly failure codes. No common structured logger or Studio job infrastructure was identified in the inspected paths. Keep rendering outside request handlers.

## Assumptions corrected

1. TypeScript/React/PostgreSQL/Drizzle: confirmed.
2. Durable object storage already integrated: not confirmed; current media uses PostgreSQL blobs.
3. A continuous worker can simply be added to current production: not a safe assumption on Autoscale.
4. FFmpeg can be installed: it is already available in the workspace and configured, but published execution still needs testing.
5. Canvas/native font rendering is ready: false; installation and benchmark pending.
6. Reusing artist access is read-only: false; existing helper can initialize membership.
7. “No paid APIs” means zero operating cost: false; compute, storage and transfers still matter.

## Next approval gate

The audit findings are delivered, but feasibility is **conditional**, not proven. Do not proceed into Phases 2–3, install dependencies, create storage, alter deployment settings, migrate data or publish without further authorization.

Recommended next step is a controlled local renderer/font benchmark with no production infrastructure changes. After measured results, present a concrete worker/storage arrangement and current cost for approval. Phase 4–6 remain out of scope until separate owner review.

## Sources

- Deployment service metadata obtained during this audit.
- Read-only development `information_schema.tables` query; no application rows retrieved.
- Repository: dashboard layout, global CSS, package manifest/lock presence, authentication/access helpers, upload/media handlers, schema/migration code, request limiter and filtered deployment/Nix configuration.
- https://docs.replit.com/features/publishing/deployment-types
- https://docs.replit.com/features/data-and-storage/object-storage
- https://docs.replit.com/billing/about-usage-based-billing
