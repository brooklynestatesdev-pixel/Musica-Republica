# Musica Republica

Musica Republica is the existing independent-artist music platform, now housed in a pnpm workspace. This is a port, not a website redesign or a new mobile implementation.

## Run and operate

- Website workflow: `artifacts/musica-republica: web`. Next.js binds to the workflow's `PORT` at `/`.
- Workspace health service: `artifacts/api-server: API Server`, restricted to `/api/healthz`.
- Existing canvas: `artifacts/mockup-sandbox: Component Preview Server`, at `/__mockup`.
- Use the managed workflows, not `pnpm dev` at the workspace root.
- Run legacy tests from `artifacts/musica-republica` using its package scripts.
- `scripts/post-merge.sh` installs the frozen workspace dependencies only. It deliberately does not push a schema, run legacy migrations, or build the website.

## Preserve the existing server

The website remains Next.js 15 App Router with React 18, Tailwind 3, NextAuth v4 and its original PostgreSQL access layer. Its pages, API handlers, metadata, cookies, protected media and public URLs belong together in the website artifact. Do not replace it with a client-only Vite shell or move NextAuth handlers into Express.

The `react-vite` artifact template was used only to register the required **web** artifact. Its service was adapted to run Next.js dynamically, including in production. There is no static SPA rewrite.

The shared `lib/db`, API-spec/client packages and API-server are pre-existing scaffold packages, not replacement implementations of the product. In particular, the empty shared schema is **not** the product database schema and must not be pushed over it.

## Product locations

- `artifacts/musica-republica/src/`: unchanged original pages, components, APIs and server libraries.
- `artifacts/musica-republica/public/`: original branding, PWA files, knowledge base and promotional media.
- `artifacts/musica-republica/src/lib/db/`: original Drizzle schema, connection and retained legacy migration source.
- `artifacts/musica-republica/scripts/`: existing regression tests and operational scripts.
- `artifacts/musica-republica/docs/`: existing product/release documentation.
- `.migration-backup/`: retained pre-port source; not a database backup. Excluded from deployment.
- `generated-artifacts/`: ignored local parity reports, browser captures and generated tests.
- `.migration-backup/replit.md` and `.agents/memory/`: retained original product context and detailed approval history; use the workspace run paths above.

## Safety and business constraints

- Preserve all existing IDs, accounts, artist/fan roles, recordings, payment evidence, membership entitlements and referral balances. No replacement database, destructive schema push, automatic legacy migration, new hosting, purchases or publishing.
- The owner confirmed a recoverable platform checkpoint before the port. A code reference or copied source does not back up PostgreSQL rows or uploaded media.
- Artists retain 90% of music sales. Tide music checkout uses admin-verified, price-matched GBP links (£5–£3,000). Legacy USD prices, payments and earnings are preserved separately, never converted by relabeling.
- Normal artists receive one durable seven-day trial, then €10 EUR monthly membership. Founders pay £25 GBP once, without founder renewal fees. Never use the GBP founder link for EUR monthly payments.
- Paid access requires verified payment evidence, not redirects, button clicks or submitted references alone. Preserve the original receipt-reuse protections and transaction-safe verification.
- Historical founder recognition/numbers are not payment proof. Preserve them without asking already-paid artists to pay again.
- Referral rules, credit conversions, reservations, refunds and recovery remain currency-aware and evidence-based. Registration alone and historical pending proposals are not spendable credit. No cash withdrawal or automatic payouts are approved.
- The owner's approved one-time founder referral rewards are £15/£5/£2 GBP on genuinely verified £25 founder payments, not registrations or monthly renewals. Verified founder numbering remains separately capped at 1,000.
- GBP-to-EUR internal-credit conversions require artist-confirmed ten-minute quotes disclosing the Frankfurter/ECB reference date/rate, exact debit/credit, zero added fee and downward-cent rounding. They are not executable bank FX. Preserve original-GBP recovery when reversed funding has already been spent.
- Public audio previews must remain physically separate 30-second recordings, never full-original fallbacks. Original uploads require owner/purchase authorization.
- Device Studio must retain explicit-timestamp local exports, audible-source/selected-segment checks and honest WebM/browser limitations. Do not add paid rendering services, cloud history or a new worker. Preserve its existing production activation gate.
- Keep account, billing and referral views accessible according to the original gates. Do not activate new checkout providers, reminders, enforcement or paid features as part of this port.
- Reminder/outbox scripts are retained, not an installed production schedule. An approved scheduler and delivery checks are required before promising automatic reminders.
- Merchandise and expanded promoter tools retain their existing planned/informational status; do not represent them as launched.
- The owner must review website parity before the separate first-iOS-release work starts. Do not implement mobile work here.

## Verification

See `docs/migration-parity.md` for baseline, route-by-route results, test commands and explicit limitations. No production data or production hosting was changed.
