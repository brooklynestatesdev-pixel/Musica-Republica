# First iOS release: initial audit

Reviewed 2026-11-28. This is a read-only architectural assessment and implementation proposal, not a completed iOS build or full compliance certification.

## Scope correction

The owner's latest uploaded brief explicitly states that neither iOS nor Android has been published. Treat this as preparation for the **first Apple App Store release**, superseding the earlier published-app assumption. The owner has no Mac or Apple Developer membership and wants a cloud Mac workflow usable from Windows.

## Observed project

| Area | Evidence and implications |
|---|---|
| Frontend/server | Next.js 15.5.28 dependency, React 18, TypeScript, App Router; 46 page files and 42 API route files. This is not a standalone static website. |
| Backend | Next route handlers and server-side application code live alongside pages. Preserve their existing contracts and SSR behavior. |
| Database | PostgreSQL through `pg` and Drizzle. Do not replace, export customer data into a client, or run destructive migrations. |
| Authentication | NextAuth v4 credentials; Google and Facebook providers are conditionally configured when their credentials exist. Their imports do not prove either provider is enabled in production. Native login/session/OAuth needs separate design and testing. |
| Payments | Existing Tide order, artist membership, founder checkout and administrator verification routes. Preserve web purchases and balances. Native digital purchase eligibility cannot be inferred from working web checkout. |
| Hosting | Deployment service confirms a public, successful Autoscale deployment at https://musicarepublica.com with https://musica-republica.replit.app as an additional URL. No deployment was changed. |
| Release process | Build uses production Next build; start uses production Next server, preceded by the existing database migration script. Inspect migration safety before any future publishing. |
| Existing native files | An Android Gradle project and Android Studio ZIP exist. The targeted workspace search found no iOS Xcode project or Capacitor config. Source presence is not publication evidence. |
| Video Studio | Browser-based procedural creation; preserve explicit media timestamps. WebCodecs and downloads need separate WKWebView/device capability verification. |

## Architecture recommendation

Capacitor is a reasonable candidate because the product already uses React/web technologies, **provided the iOS interface is bundled locally** and useful mobile functionality is implemented. It is not sufficient to point a production `server.url` at the website.

Keep SSR, database, email, payments and privileged application logic on the existing secure server. Supply a separate bundled React client with mobile navigation, safe-area/keyboard handling and narrowly scoped authenticated API access. Native origin, cookie/session boundaries, CSRF, OAuth redirects and token storage must be designed explicitly. Never include database credentials or server secrets in the app.

The workspace currently uses a single-app structure. Adding another supported client requires approval for multi-app restructuring. The generic migration recipe assumes Vite/Express; this project instead needs a Next.js-aware preservation plan. **Do not blindly convert the website to a client-only replacement or run schema-push commands.** Stop if the target structure cannot preserve SSR and existing routes safely.

## Apple review priorities

- **Digital purchases:** Review guideline 3.1, storefront rules and any entitlements before exposing Tide links. Default to withholding external digital purchase calls to action in iOS until a compliant route is implemented. Do not assume US exceptions apply globally, or that this mixed artist/creator platform automatically qualifies as a reader app.
- **Entitlements:** Preserve existing legitimate account entitlements. If StoreKit products are offered, verify transactions on the server, support restore and subscription lifecycle changes, prevent duplicate rewards and reconcile with existing membership logic.
- **Social login:** Check actual enabled providers and guideline 4.8. Implement a compliant equivalent option, including Sign in with Apple when required; do not remove working web providers casually.
- **UGC:** Music uploads require an audit of filtering, reports, blocking, timely moderation, copyright complaints and contact information. Those flows were not exercised in this initial assessment.
- **Account deletion/privacy:** Verify in-app initiation of deletion, retention exceptions, privacy disclosures, data collection inventory and SDK privacy manifests. Existing privacy pages alone do not prove compliance.
- **Native value:** Address guideline 4.2 minimum functionality with a genuine bundled mobile experience, not just navigation to the remote website.

## Toolchain verification

Official Capacitor documentation currently identifies **v8** as stable and states iOS 15+ and Xcode 26+. The v9 documentation is explicitly unreleased; do not adopt it accidentally.

Apple's current upcoming-requirements page states that, since April 28, 2026, uploads require **Xcode 26 or later with the iOS 26 SDK or later**. Recheck at implementation/submission time, choose a supported stable macOS runner, and pin the actual toolchain used.

No macOS runner has been provisioned or executed. No simulator build, signed archive, IPA, TestFlight upload or submission has occurred.

## Baseline and checkpoint status

Code baseline observed: `4ce86e4e141e0e574e4db786923d4ae99b055451`.

This reference identifies code only; it is **not** a database backup or proof that a new Replit checkpoint was manually created. Official Replit documentation describes automatic checkpoints at logical milestones. No manual checkpoint-creation control was available in this audit. Confirm a recoverable platform checkpoint before any structural migration. Only audit/plan documents and corrected project context were written here; application code, database, deployment and payment configuration were not modified.

## Release blockers and costs

- Multi-app restructuring and website regression verification need approval before implementation.
- No iOS source/client, native build, payment compliance implementation or device acceptance is delivered by this audit.
- Apple Developer enrollment and App Store Connect access are needed for the normal TestFlight/App Store distribution path.
- A cloud Mac is needed to compile/archive from Windows; provider minutes may cost money. Do not purchase or start paid builds without approval.
- Signing identity, team and bundle ID ownership, product configuration, reviewer access and final privacy/legal statements require owner participation.
- The implementation report must distinguish tested features, explicit blockers, account-dependent steps and optional costs. Do not label the project “iOS-ready” merely because the web client compiles.

## Sources

- https://capacitorjs.com/docs/ios
- https://developer.apple.com/news/upcoming-requirements
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/support/offering-account-deletion-in-your-app/
- https://docs.replit.com/features/version-control/checkpoints-and-rollbacks
