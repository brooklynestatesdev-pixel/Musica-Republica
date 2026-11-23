# Musica Republica

Independent artist music platform. Artists can sign up, upload tracks, and set GBP prices. Tide checkout is available for tracks with an admin-configured, price-matched reusable payment link. Built with Next.js 15, PostgreSQL, and NextAuth.

## Architecture

- **Framework**: Next.js 15 App Router (TypeScript)
- **Styling**: Tailwind CSS with custom design tokens (`mr-bg`, `mr-surface`, `mr-border`, `mr-purple`, etc.)
- **Database**: PostgreSQL (Replit built-in via `DATABASE_URL`)
- **ORM**: Drizzle ORM (`src/lib/db/`)
- **Auth**: NextAuth.js v4 with credentials provider
- **Payments**: Tide only. New/explicitly repriced tracks use GBP (£5–£3,000). Admins configure separate reusable Tide links and verify payment before music unlocks. Founding Artist fees use the owner's separate link. Existing USD prices, orders and earnings are preserved without conversion; GBP income is reported separately. No automatic payouts or refunds.
- **File Uploads**: Local filesystem under `public/uploads/`

## Key Pages

| Route | Description |
|-------|-------------|
| `/` | Public landing page |
| `/browse` | Browse/search all tracks and artists |
| `/signup/artist` | Artist registration (supports `?ref=CODE` for referrals) |
| `/signup/fan` | Fan registration |
| `/login` | Login (both roles) |
| `/artist/[slug]` | Public artist profile + track list |
| `/track/[id]` | Track detail page with audio preview + purchase |
| `/artist/dashboard` | Artist overview (stats, track list, referral link) |
| `/artist/dashboard/upload` | Upload a new track |
| `/artist/dashboard/earnings` | Earnings breakdown |
| `/artist/dashboard/referrals` | Referral program + invited artists |
| `/charts` | Top tracks leaderboard |
| `/promoters` | Promoter info page |
| `/fan/library` | Fan's purchased tracks |
| `/admin` | Admin dashboard |
| `/legal` | Terms / legal page |
| `/founding-artists` | Founding Artists programme page |
| `/roadmap` | Development roadmap with status badges |
| `/artist-apply` | Artist application form (name + email + bio → /api/contact) |
| `/discover` | Curated discovery page with tabbed YouTube embeds |

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/signup` | POST | Create artist or fan account |
| `/api/tracks` | GET/POST | List all tracks / create track |
| `/api/tracks/[id]` | GET/DELETE | Get/delete a specific track |
| `/api/upload` | POST | Upload audio or cover image |
| `/api/purchase` | POST | Create/reuse a pending Tide music order; authenticated buyer only |
| `/api/webhooks/stripe` | POST | Retired webhook endpoint; returns 410 without processing events |
| `/api/artist/me` | GET/PATCH | Current artist profile + stats |
| `/api/artist/[slug]` | GET | Public artist profile |
| `/api/fan/library` | GET | Fan's purchased tracks |
| `/api/admin` | GET/POST | Admin operations |
| `/api/leaderboard` | GET | Top tracks by plays |
| `/api/contact` | POST | Contact form submission |

## Database Schema

- `users` — Auth accounts (artist or fan role)
- `artists` — Artist profiles with slug, referral code, earnings
- `tracks` — Music tracks with pricing and file URLs
- `purchases` — Completed and pending purchases
- `referrals` — Referral tracking between artists

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection (auto-provided by Replit)
- `NEXTAUTH_SECRET` — JWT signing secret (auto-generated)
- `NEXTAUTH_URL` — App base URL

## Business Logic

- Artists keep **90%** of each sale; platform takes 10%
- Each artist gets a unique **referral code** — shareable as `?ref=CODE` on signup
- Referrals are tracked in the `referrals` table with `completed` status
- Track metadata reads do not increment plays. Historical playback/page-request counts are retained and must not be presented as verified listener statistics.
- `/artist/dashboard/pricing` lets artists explicitly reprice their tracks in GBP. Price changes invalidate prior checkout configuration.
- `/admin/payments` configures price-matched links and verifies receipt references against Tide. `/payments` lists a buyer's own orders. Payment admin authority is checked against the database, not client-updatable token roles.
- Never grant paid founder or song entitlements on a redirect, button click, or receipt submission alone. Confirmation is a transaction-safe admin action after checking Tide. A single receipt cannot be reused.
- New normal artists receive one durable seven-day trial, then normal membership is €10 EUR monthly. Founding Artist membership is £25 GBP once with no founder renewal fee. Existing artists retain access until migration and feature restrictions are explicitly approved; account, billing and referral views are never behind a universal payment gate.
- `/artist/payment` accepts optional upgrade references; database-backed admins verify them in `/admin/payments`. Status polling reflects manual verification, not an automatic Tide confirmation. There is no payment webhook or recurring billing configured. Do not assume a payment frequency or guaranteed benefits without founder approval.
- Verified founder memberships receive separate unique numbers capped at 1,000. Preserve historical registration recognition/numbers, but never count them as payment proof; reconcile ambiguous claims without asking already-paying artists to pay again.
- Paid originals use server-authorised media gateways; public previews are physically separate 30-second MP3 files. Never restore a full-audio preview fallback. Legacy external originals require protected re-upload before a new music checkout.
- The owner approved one-time £15/£5/£2 GBP referral rewards on genuinely verified £25 paid-founder memberships, and explicitly confirmed quoted GBP-to-EUR internal-credit conversion. Registration alone, historical pending rows and monthly €10 renewals do not qualify. No cash withdrawals are approved; historical claims require individual evidence review.
- Monthly EUR invoices, approved referral rewards, reservations, conversions and recovery use separate currency-aware records. Never relabel legacy GBP/USD amounts or use the GBP founder Tide link for EUR monthly billing. New installations default off; authorised workspace activation is audited separately from production publishing. External EUR cash checkout and access enforcement remain disabled.
- Artist-confirmed ten-minute quotes disclose the Frankfurter/ECB daily reference date/rate, exact GBP debit/EUR credit, zero added fee and downward-cent rounding. Conversion is internal-credit valuation, not executable bank FX. Reversed funding unwinds wholly unspent conversions or holds all spending pending original-GBP recovery. Preserve historical evidence and founder recognition; recording a refund does not execute a bank transfer.
- `/admin/memberships` records versioned approvals, exact-amount manual reviews and verified reversal evidence. `membership:reminders` is a durable, deduplicated reminder/outbox job, not an installed production schedule. Configure an approved hourly scheduler before promising automatic reminders; SMTP retries are at-least-once and inbox delivery is not guaranteed.
- Membership payment references are private and cannot be reused for another membership or a music purchase. Public artist profiles exclude membership verification data.
- Legacy payment fields are retained for historical records only. Database migrations run before production startup and in the post-merge script.

## Build Notes (Next.js 15)

All App Router pages use `export const dynamic = 'force-dynamic'` to prevent static generation at build time.

`src/components/Providers.tsx` wraps `MiniPlayer` and `PlayerSpacer` with `dynamic({ ssr: false })` to avoid React context errors during SSR.

`src/pages/_document.tsx` is a minimal stub (plain `<html>/<body>`) to satisfy the Pages Router's `_error` page generation without importing Next.js document components (`Html`, `Head`, `Main`, `NextScript`). Those components require `HtmlContext`/`StylesContext` that are only provided by the Pages Router renderer, which isn't set up during App Router hybrid builds — using plain HTML elements avoids this Next.js 14 limitation. Warning about missing subcomponents is non-fatal.

## Running Locally

```bash
npm run dev       # Start dev server on port 5000
npm run build     # Production build (exits 0)
npm run db:migrate  # Re-run schema migration (idempotent)
```
