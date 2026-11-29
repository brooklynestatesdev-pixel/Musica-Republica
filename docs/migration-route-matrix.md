# Route-by-route migration checks

The status column records the original anonymous response. The automated parity
comparison requires **the same status, redirect destination, content type, title,
description, Open Graph title, canonical URL and first heading** after the port.
See `migration-parity.md` for the final run results and additional signed-in
mutation/browser tests.

**Result: all 99 cases matched after the port; no route or metadata differences
were reported.**

Dynamic artist/track paths use an existing public demo fixture. Missing file,
order, unsubscribe and referral identifiers are intentionally used to avoid
accessing private records or changing real user data. `405` is the original
response to GET on a POST-only endpoint, not a claim that its POST flow was
tested. Successful mutation coverage and untested external flows are listed in
the main report.

| Method | Route | Original status |
|---|---|---:|
| GET | `/` | 200 |
| GET | `/about` | 200 |
| GET | `/admin` | 307 |
| GET | `/admin/memberships` | 307 |
| GET | `/admin/payments` | 307 |
| GET | `/admin/support` | 307 |
| GET | `/ai-music` | 200 |
| GET | `/api/admin` | 401 |
| GET | `/api/admin/memberships` | 403 |
| GET | `/api/admin/support` | 403 |
| GET | `/api/admin/tide` | 403 |
| GET | `/api/announcements` | 401 |
| GET | `/api/artist/credit-conversion` | 401 |
| GET | `/api/artist/me` | 401 |
| GET | `/api/artist/membership` | 401 |
| GET | `/api/artist/payment` | 401 |
| GET | `/api/artist/[slug]` | 200 |
| GET | `/api/assistant` | 405 |
| GET | `/api/auth/complete-profile` | 405 |
| GET | `/api/auth/csrf` | 200 |
| GET | `/api/auth/forgot-password` | 405 |
| GET | `/api/auth/providers` | 200 |
| GET | `/api/auth/reset-password` | 405 |
| GET | `/api/auth/session` | 200 |
| GET | `/api/auth/verify-email` | 401 |
| GET | `/api/contact` | 405 |
| GET | `/api/curated` | 200 |
| GET | `/api/fan/library` | 401 |
| GET | `/api/files/[missing-id]` | 404 |
| GET | `/api/follow` | 400 |
| GET | `/api/founding-artist/checkout` | 405 |
| GET | `/api/founding-artist/stats` | 200 |
| GET | `/api/founding-artist/status` | 410 |
| GET | `/api/leaderboard` | 200 |
| GET | `/api/mailing-list` | 405 |
| GET | `/api/notifications` | 401 |
| GET | `/api/order/confirm` | 401 |
| GET | `/api/partner-inquiry` | 405 |
| GET | `/api/payments/orders` | 401 |
| GET | `/api/promotional/padraig-hudges/audio` | 200 |
| GET | `/api/purchase` | 405 |
| GET | `/api/signup` | 405 |
| GET | `/api/studio/device` | 401 |
| GET | `/api/studio/projects` | 503 |
| GET | `/api/tracks` | 200 |
| GET | `/api/tracks/[missing-id]/audio` | 404 |
| GET | `/api/tracks/[missing-id]/preview` | 404 |
| GET | `/api/tracks/[id]` | 200 |
| GET | `/api/unsubscribe` | 405 |
| GET | `/api/upload` | 405 |
| GET | `/api/webhooks/stripe` | 405 |
| GET | `/artist-apply` | 200 |
| GET | `/artist/dashboard` | 307 |
| GET | `/artist/dashboard/announcements` | 307 |
| GET | `/artist/dashboard/earnings` | 307 |
| GET | `/artist/dashboard/followers` | 307 |
| GET | `/artist/dashboard/founding` | 307 |
| GET | `/artist/dashboard/membership` | 307 |
| GET | `/artist/dashboard/pricing` | 307 |
| GET | `/artist/dashboard/profile` | 307 |
| GET | `/artist/dashboard/referrals` | 307 |
| GET | `/artist/dashboard/studio` | 307 |
| GET | `/artist/dashboard/upload` | 307 |
| GET | `/artist/payment` | 200 |
| GET | `/artist/[slug]` | 200 |
| GET | `/auth/complete-profile` | 200 |
| GET | `/browse` | 200 |
| GET | `/charts` | 200 |
| GET | `/coming-soon/merchandise` | 200 |
| GET | `/discover` | 200 |
| GET | `/fan/library` | 200 |
| GET | `/forgot-password` | 200 |
| GET | `/founding-artists` | 200 |
| GET | `/founding-artists/success` | 200 |
| GET | `/legal` | 200 |
| GET | `/llms.txt` | 200 |
| GET | `/login` | 200 |
| GET | `/manifest.webmanifest` | 200 |
| GET | `/missing-migration-page` | 404 |
| GET | `/music-video` | 200 |
| GET | `/order/confirm` | 200 |
| GET | `/payments` | 200 |
| GET | `/payments/[missing-id]` | 200 |
| GET | `/promoters` | 200 |
| GET | `/promoters-and-investors` | 200 |
| GET | `/ref/[missing-code]` | 307 |
| GET | `/reset-password` | 200 |
| GET | `/roadmap` | 200 |
| GET | `/robots.txt` | 200 |
| GET | `/signup/artist` | 200 |
| GET | `/signup/fan` | 200 |
| GET | `/sitemap.xml` | 200 |
| GET | `/track/[id]` | 200 |
| GET | `/unsubscribe/[missing-token]` | 200 |
| GET | `/verify-email` | 200 |
| POST | `/api/signup` with empty input | 400 |
| POST | `/api/contact` with empty input | 400 |
| POST | `/api/partner-inquiry` with empty input | 400 |
| POST | `/api/assistant` with an artist-signup question | 200 |

The old server-render-worker Studio endpoint is deliberately still disabled
(`503`). The active device-based Studio is tested separately with authorized
disposable artists and real local video/audio exports; this migration does not
activate the old worker.
