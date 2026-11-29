# iOS login, payments and account-safety review

Reviewed 2026-11-28 in the main chat. This is preparatory work for the first iOS release, not execution of the queued project migration or a completed iOS client.

## What was actually checked

- Read the current NextAuth configuration, public signup validation, artist membership/payment routes, music-order routes and upload handler.
- Searched API/page source for account deletion, user blocking, content reports, privacy and copyright handling.
- Called six development GET endpoints, without authenticating or changing data.
- No real accounts, payments, database rows, checkout sessions, emails or deployments were changed.

### Development HTTP results

| Endpoint | Result | What this establishes |
|---|---|---|
| `/api/auth/providers` | 200; `credentials` only | Email/password is the enabled development provider at review time. This does not establish production configuration. |
| `/api/artist/membership` | 401 | Anonymous callers cannot read that membership response. |
| `/api/artist/payment` | 401 | Anonymous callers cannot read that founder payment response. |
| `/api/payments/orders` | 401 | Anonymous callers cannot read purchase orders. |
| `/api/fan/library` | 401 | Anonymous callers cannot read a fan's library. |
| `/api/studio/device` | 401 | Anonymous callers cannot access the device Studio catalogue. |

These are narrow anonymous-access checks, **not** proof of cross-account isolation, valid signed-in behavior, native OAuth, receipt security or complete penetration testing. Raw status-only evidence is stored in the ignored generated-artifacts directory.

## Priority 1: native authentication and authorisation

The web app uses cookie-based NextAuth JWT sessions. A locally bundled Capacitor origin is not the website's origin: do not assume the existing browser session will automatically authenticate native requests.

Define and test the mobile authentication boundary before building dashboards:

1. Use a system authentication browser for configured OAuth providers, with state/PKCE and exact allowed callbacks as appropriate to the chosen protocol.
2. Do not share passwords, bearer tokens or session cookies through deep-link query strings, logs or persistent web storage.
3. Use platform-protected storage for any native credential material, short-lived access and revocable refresh sessions if a separate mobile token protocol is introduced.
4. Resolve role, artist ownership and entitlements from server-side records on protected operations. Do not trust editable client-session fields.
5. Retest existing web credentials, OAuth, profile completion, password reset, sign-out and membership gates after any shared auth change.

**Existing risk requiring resolution before mobile release:** the current NextAuth JWT update branch copies `role`, `artistId` and `artistSlug` from supplied session-update data. Task #11 already covers preventing users changing account permissions; do not create a duplicate fix. This source observation is not a completed exploit test, but native clients must not inherit that trust assumption.

Google and Facebook are conditionally available in source, but neither was enabled in the checked development provider response. Check the intended release environment separately. Review guideline 4.8 and add Sign in with Apple if required by the actual login choices; no Apple sign-in implementation was found in this review.

## Priority 2: digital payments

Current web routes return Tide checkout information and accept payment-reference submissions:

- Artist payment GET includes the founder checkout URL; its POST records a pending reference, not verified payment.
- Music-order GET includes checkout URLs and payment eligibility; PATCH submits a reference or cancels an unpaid pending order.
- Normal artist membership POST can start an order and submit/cancel invoices.

These are **web workflows**. Do not expose these responses or purchase screens unfiltered in the iOS client, or consider hiding a button sufficient protection against unintended redirects.

### Native policy boundary

| Product/function | Safe implementation direction |
|---|---|
| Paid digital music | Assess StoreKit/IAP requirements and any applicable storefront-specific exception before enabling purchase. Existing verified library access still needs its own eligibility assessment. |
| Normal artist digital membership | Map to an approved Apple product if sold through IAP; verify trial eligibility, product pricing and entitlements server-side. Preserve the web's seven-day commercial trial and €10/month rule without claiming an identical App Store price is already configured. |
| Founder digital benefits | Assess non-consumable IAP or an applicable compliant alternative; preserve legitimate existing founder status and do not award referrals twice. |
| Referral credits | Preserve balances and the distinction between cash and internal credits. Assess native redemption against Apple policy; do not use credits to bypass required IAP. |
| Physical merchandise | Assess separately from digital content; do not apply a blanket digital checkout rule to shipped goods. |
| Promoter enquiries | Preserve working enquiries, but classify any paid service before adding native checkout. |

Default native digital checkout to unavailable until the chosen path is implemented and reviewed. A regional exception is not global permission. Do not introduce Stripe, change web Tide behavior, activate billing, or purchase services as part of preparation.

If IAP is implemented, release acceptance includes server transaction verification, bundle/environment/product ownership checks, idempotency, restore, refunds/revocations, renewal/expiry, account association and duplicate referral prevention. A native “success” callback alone must not grant access.

## Priority 3: account deletion

The current legal page instructs users to email for deletion. The targeted route/page search did not find a dedicated self-service account-deletion flow. A support inbox is not proof of an end-to-end deletion implementation.

Required delivery:

- In-app account settings with initiation, clear consequences, confirmation and appropriate reauthentication.
- Idempotent server-side handling that revokes active sessions and prevents new account use where applicable.
- Deliberate treatment of public artist profiles/tracks, owned blobs, previews, follows, notifications, marketing subscriptions, referral relationships and legally retained payment evidence.
- Transaction-safe processing and retry/failure visibility; no blanket cascading deletion without analysing dependencies and retention requirements.
- Apple token revocation when Sign in with Apple is used; subscription-management guidance without implying account deletion automatically cancels a separately managed subscription.
- Tests using disposable development accounts only. Never delete real users to demonstrate the feature.

## Priority 4: user-generated music safeguards

The legal page prohibits infringing material and provides copyright/privacy contact information. The inspected upload handler validates ownership/membership, file sizes, supported image signatures and decodable MP3 audio. Those checks are useful but do **not** filter objectionable content or establish a moderation process.

The targeted source inventory did not identify complete user-facing report/block flows. Before release, prove:

- Track and artist reporting with abuse-resistant submission, identifiers and user-visible acknowledgement.
- Copyright/takedown intake and an actionable moderation queue with decisions and audit history.
- Block/unblock controls with actual content/interaction filtering, not just a saved flag.
- A published response process, contact method, age-rating review and relevant age restrictions.
- Moderator access based on trusted server records, not client-supplied roles.

## Reusable readiness inventory

Run:

```sh
node scripts/ios-readiness.cjs
node scripts/test-ios-readiness.cjs
```

The inventory reads filenames, not secret files or user records. It does not run a migration, access the network, install packages, generate a signed archive or submit an app.

Exit codes: **1** means the inventory failed; **2** means source candidates are missing; **3** means source exists but mandatory manual/behavior/native reviews remain. It deliberately never declares App Store readiness. A candidate filename does not prove that a feature works, and an implementation under a different name needs manual review.

## Still blocked or unverified

- Project restructuring remains queued separately; no duplicated migration was started here.
- No bundled iOS client or native source was created during this review.
- No macOS/Xcode, simulator, iPhone, signing, archive or TestFlight checks were run.
- Full applicable feature preservation, privacy manifests, icon/launch preparation and cloud build configuration remain implementation work.
- Apple account, product configuration, signing and paid cloud execution require the owner's participation/approval.

## Official references

- https://developer.apple.com/app-store/review/guidelines/ — review 1.2, 3.1, 4.2, 4.8 and 5.1.1(v).
- https://developer.apple.com/support/offering-account-deletion-in-your-app/
- https://developer.apple.com/news/upcoming-requirements
- https://capacitorjs.com/docs/ios
