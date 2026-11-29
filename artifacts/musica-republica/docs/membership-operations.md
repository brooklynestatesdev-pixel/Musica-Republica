# Approved founder credits and quoted GBP-to-EUR conversion

The owner approved £15 / £5 / £2 GBP once per genuinely verified £25 paid-founder referral, and conversion of approved GBP internal credit into EUR subscription credit. Do not award these rates on €10 monthly renewals or merely on registration.

The workspace-operator command `npm run membership:activate-founder-credits -- --confirm-project-owner-approval` records the owner's instruction with a NULL application actor (not an invented admin identity), appends a version and audit event, and leaves external checkout/access-enforcement settings unchanged. It is idempotent. It targets the **current workspace database**; execution is not proof of a production deployment. Do not run it without the owner's instruction.

Artists can request a ten-minute server quote in Membership or Referrals. Reference data comes from Frankfurter's commercially available ECB daily-rate API, not an executable bank exchange. The date/source, exact GBP debit, EUR credit, expiry, zero added fee, and downward cent rounding are shown before confirmation. Stale data (over seven calendar days), outages, changed terms, insufficient credit, unapproved balances and recovery holds fail without a financial debit. Confirmation posts both currencies in one locked transaction. Replay cannot spend twice.

Quotes also preserve both starting balances and show the exact resulting GBP/EUR balances before confirmation. A change to either balance requires a new quote; pre-upgrade unconfirmed quotes without balance snapshots also require refreshing. Historical consumed quotes and their original ledger evidence remain unchanged.

Admin Memberships provides individual historical-commission review and recording of independently verified founder-funding reversals. A pending historical row alone is never payment proof. Reconciliation preserves the original row and links it to the existing/new unique paid-founder reward; it cannot grant the same underlying reward twice. Review requires a real DB-authorised admin, explicit evidence confirmation and a recorded reason. There is no blanket historical approval.

Recording a funding reversal **does not execute a bank refund or revoke founder recognition**. It reverses the qualifying commissions, unwinds entirely unspent conversions, and places already-used/part-used converted funding into original-GBP recovery. All further conversion and subscription-credit spending is held while recovery remains; subsequent approved GBP rewards repay recovery before becoming newly available. Retained EUR credit is not spendable until its GBP funding is replenished. Original ledger entries and quote evidence are preserved.

The personal history download includes all currency entries, conversion records and legacy-review links, beyond recent-screen limits. No cash withdrawal, USD/EUR Tide checkout, automatic debit or automatic email schedule is enabled by this feature. A genuine EUR cash-checkout connection remains separate.

Regression: `npm run test:credit-conversion` uses isolated synthetic accounts/configuration, seven real Chromium UI checks, and no real bank charge/refund or email delivery. Never enable live financial settings just to satisfy a test.

# Membership billing and referral operations

## Current release defaults

- Normal membership: seven-day trial, then **€10 EUR monthly**; no annual plan or automatic debits.
- Paying before trial expiry, including entirely with referral credits, preserves the free days. The paid calendar month starts at trial expiry or after a later prepaid period, not immediately.
- Founders: **£25 GBP once**, no founder renewal fee. Verified historical membership remains recognised; a legacy registration badge alone is not payment evidence.
- Existing accounts are classified as the preserved cohort on first migration. Re-running the migration does not reset trials, change the cohort, charge anyone or delete customer rows.
- All live commercial switches default off. Current UK Tide checkout is GBP-only and cannot collect the EUR monthly price. The existing founder URL must not be reused for monthly payments or song purchases.
- The current schema has no separate priced Featured Artist membership. A featured recording/promotion flag is not a membership tier; do not turn it into a fee.

## Migration and release

1. Take an authorised database/customer-media backup with the existing infrastructure before a live schema change. Aggregate development row counts are preservation evidence, **not a backup**.
2. Run `npm run db:migrate` in the intended environment. The production `prestart` command also runs the additive migration. Do not copy development customer data over production.
3. Build and verify the existing app. No website publishing or store submission is performed by the membership tests.
4. Keep current artists' access intact until the owner approves terms, migration cohorts and the exact features that may be restricted.
5. Use `/admin/memberships` for explicitly authorised configuration versions and audited payment/reward decisions. Every save needs an approval and reason; configuration changes do not retroactively change invoice quotes.

## Before enabling EUR cash payments

### Access matrix

| Artist state | Account, billing and referrals | Selected write features |
| --- | --- | --- |
| Preserved existing artist | Available | Available unless an explicit existing-cohort policy is approved and usable payment capability exists |
| New normal artist during the seven-day trial | Available | Available |
| New normal artist after trial, billing/policy unapproved | Available | Preserved; no surprise lockout |
| New normal artist after trial, usable billing and selected policy approved | Available | Only the approved features are restricted until a paid period covers the date |
| Normal artist with a covering paid period | Available | Available, subject to any separately reviewed financial hold |
| Verified founder | Available | Founder recognition/access preserved; no monthly founder purchase |
| Unverified historical founder recognition | Available | Existing access preserved pending manual evidence reconciliation; recognition is not payment proof |

Financial holds are visible and require review; they never create cash withdrawals or negative spendable balances. Authentication and ownership still apply in every row.

- Obtain explicit owner approval and an actual EUR-capable merchant checkout. No new provider is connected by the code. Stripe must not be restored.
- An approved operator may configure `manual_external` only after independently verifying merchant identity, reusable checkout behaviour, EUR charge/settlement currency, minimum amount and each exact amount-matched URL. This is a hosted checkout with human verification, not a fabricated payment API or webhook.
- Register an exact €10/1000-cent route before enabling normal cash access or restrictions. Register separate remainder links before accepting split payments. Unsupported remainders fail without reserving/spending credits; do not round up or overcharge.
- Verify the actual bank/provider receipt, payer, EUR currency and exact cash amount before approval. A return URL, submitted reference or screenshot alone is not settlement evidence.
- Review current Apple/Google payment rules for the existing apps before exposing purchase paths in those apps. Website changes can affect embedded apps. The existing iOS update is separate work; this release does not establish store compliance.

## Referral approval and accounting

The former £15/£5/£2 rows are preserved history, not active rates or funded balances. The owner and appropriate professional advisers must approve qualification, currencies, once/recurring rules, holding periods, refunds and internal-credit accounting before enabling the programme.

Only verified qualifying external payments can generate rewards. Trial registration and internal-credit spending do not create cash revenue or a new reward. Reward approval after its holding period makes credit available once. GBP and EUR balances stay separate. Cash withdrawals are not implemented; historical paid statuses remain in their original records and are not new withdrawal proof.

Reserve credit when creating a split invoice. Completion consumes that reservation; rejection or cancellation releases it once. Submitted receipts require administrator review before cancellation. A refund/reversal action records independently verified evidence—it does not send money through a provider.

Reversed unspent rewards are removed. Already-used portions become explicit recovery records rather than negative spendable balances. Future approved rewards repay recovery before increasing availability. Submitted split invoices must first be reviewed before reversing their funding reward. Full history is downloadable from the artist membership page.

## Reminder scheduling and delivery

`npm run membership:reminders` is a bounded-dispatch, one-shot worker. It scans real trial/period dates, queues unique events, then attempts up to 100 messages. Use an approved **external hourly scheduler on trusted infrastructure** with the intended database and SMTP environment. Do not assume an autoscaled web process stays awake, and do not add a process-local timer as a substitute.

No production schedule has been installed or published as part of this task. Until an authorised operator configures one, periodic reminders will not run automatically. New-account trial delivery is attempted immediately; manual admin operations can queue reminders and dispatch due messages.

The database outbox deduplicates dashboard notifications and leases email work for concurrent workers. Failed email stays queued with hourly retry; abandoned work becomes available after a five-minute lease. SMTP can deliver at least once after a worker crashes between sending and recording success, so duplicate email is possible in that failure window. SMTP acceptance is not proof of inbox delivery.

Transactional membership notifications do not subscribe an artist to marketing.

## Verification and limitations

- `npm run test:memberships`: scoped synthetic approvals only; does not change live programme configuration or contact a checkout.
- `npm run test:tide`, `npm run test:tide:http`, `npm run test:artist-payment`: existing payment, ownership, audio and authenticated confirmation regression suites.
- Synthetic `.invalid` addresses never receive real mail. Notification retries use a mock transport in membership tests; real SMTP/inbox delivery and bank settlement still need authorised verification.
- No automatic external refunds, marketplace settlement or artist cash payouts are supplied.

## Mobile release context

The owner confirms both Android and iOS apps were previously developed and published. Google Play reflects website changes automatically. The existing iOS application needs updating/redeploying after infrastructure and subscription changes, not developing from scratch. Its existing source/build pipeline, authorised distribution access and current payment-policy checks are required for that separate release.
