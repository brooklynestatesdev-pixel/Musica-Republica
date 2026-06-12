# MUSICA REPUBLICA — REPLIT AI IMPLEMENTATION PROMPT
### (Paste this entire document into Replit AI / Replit Agent as your build instruction)

---

## 0. CONTEXT — READ THIS FIRST

You are working on an **existing platform called Musica Republica**. This is NOT a new build. You are extending and enhancing the current codebase.

**Strict rules for this session:**
- Do NOT rebuild, redesign, or restructure the existing platform from scratch.
- Do NOT change the existing logo, branding, color scheme, layout structure, or navigation unless explicitly instructed below.
- Do NOT remove any existing functionality, pages, routes, database tables, or components.
- Preserve mobile responsiveness on every page you touch or create.
- Every new page must match the existing visual identity (fonts, spacing, button styles, header/footer).
- Before making changes, scan the existing project structure, database schema, and routing so new features integrate cleanly rather than duplicating logic.
- If a required existing component/table/route is missing, create it in a way that's consistent with the existing patterns in the codebase — do not introduce a competing pattern.

**Tech assumptions (adjust only if the existing project differs):**
- Backend: Node.js / Express (or existing framework already in repo)
- Database: PostgreSQL (use the existing connection/config; do not spin up a second database)
- Payments: Stripe (Stripe Connect for artist payouts + Stripe for referral commission tracking)
- Frontend: existing framework already in repo (React, EJS, etc.) — match it
- Auth: extend existing auth system (do not replace it)
- File storage: use existing file storage approach for images/audio; if none exists, use a simple, low-cost solution (e.g., local disk + later migration path to S3-compatible storage, or Replit's object storage)

---

## 1. PLATFORM POSITIONING & MESSAGING (apply across the whole site)

Musica Republica is **"One Platform. Every Opportunity."** — an artist-owned ecosystem combining the best of Spotify (listening), YouTube (video), Facebook (community), Eventbrite (ticketing), and Patreon (fan support) into a single account, without trying to directly compete with or rebuild any of them individually.

**Primary tagline:** "One Platform. Every Opportunity."

**Supporting taglines (use across homepage, marketing pages, emails):**
- "Linktree for Musicians on Steroids."
- "Built for the Future of Music."
- "Artist-Owned. Community-Powered."
- "Now Accepting Founding Artists."

**Core ownership message (must appear on homepage, artist signup, and About/Why pages):**
- Artists keep **up to 80% of income**
- Artists retain **100% of their royalties**
- Musica Republica is built to be a **global artist-owned music ecosystem** — artists who join early are helping build it and are rewarded for that with the Founding Artist Programme and referral earnings.

**Homepage must clearly explain (in plain language, scannable sections, not walls of text):**
1. What Musica Republica is (one account for everything)
2. Why it's different from Spotify/YouTube/Patreon/etc. (it combines them, artist-owned)
3. What artists keep (80% income / 100% royalties)
4. The Founding Artist Programme + urgency ("Now Accepting Founding Artists — limited to 1,000")
5. The referral/earning opportunity
6. Clear calls to action: "Become a Founding Artist", "Join as a Fan"

Implement this messaging using the EXISTING homepage layout — update copy, hero sections, and add new sections/cards as needed, but do not rebuild the homepage template.

---

## 2. PRIORITY 1 — ARTIST REGISTRATION & PROFILE SYSTEM

Extend the existing registration/profile system (or build it if it doesn't exist yet) so artists can:

- Create an account (extend existing auth — email/password, and social login if already supported)
- Upload a profile photo (with image resize/compression on upload)
- Add a biography (rich text or plain text field, character limit ~1000)
- Select one or more music genres (multi-select from a predefined genre list — store as array or join table)
- Add social media links: Instagram, Facebook, X/Twitter, TikTok
- Add YouTube channel/video link(s)
- Add Spotify artist profile link
- Add Apple Music artist profile link
- Add TikTok profile link

**Profile page requirements:**
- Clean, professional artist profile page (existing template, updated with new fields)
- All links open in new tabs, with platform icons
- Profile completeness indicator (percentage) shown to the artist — this feeds into the Founding Artist Dashboard (Priority 2)
- Genre tags displayed visibly on profile for future discovery features

**Database:**
- Add columns/tables as needed to the existing `artists`/`users` table (e.g., `bio`, `genres`, `profile_photo_url`, `social_instagram`, `social_facebook`, `social_twitter`, `social_tiktok`, `youtube_url`, `spotify_url`, `apple_music_url`, `tiktok_url`)
- Do not duplicate existing user/profile tables — extend them

---

## 3. PRIORITY 2 — FOUNDING ARTIST PROGRAMME

**Programme rules:**
- Limited to the **first 1,000 artists** who register
- Assign a `founding_artist = true` flag and a sequential `founding_artist_number` (1–1000) at signup, once
- Once 1,000 is reached, new signups get `founding_artist = false` and see standard onboarding (no badge)

**Founding Artist benefits to implement:**
- **Founding Artist badge** — visible on profile, displayed near artist name (e.g., a small gold/branded badge icon + "Founding Artist #042")
- **Priority placement** — founding artists appear first/higher in any artist listing, search, or directory pages (sort order: founding artists first, by founding number, then others)
- **Enhanced visibility** — a "Founding Artists" showcase section/page that highlights these artists
- **Early access features** — a flag/system so founding artists can be granted access to beta features before general rollout (build a simple feature-flag check tied to `founding_artist = true`)
- **Lifetime recognition** — the badge and founding number are permanent and never removed

**Founding Artist Dashboard (new dashboard page, accessible only to founding artists, linked from their main artist dashboard):**

Display the following sections:
1. **Founding Artist Status** — badge, founding number, date joined, "Founding Artist" benefits summary
2. **Referral Statistics** — total referrals, direct (Level 1) referrals, Level 2 referrals, Level 3 referrals
3. **Referral Earnings** — pending commissions, paid commissions, total lifetime referral earnings
4. **Commission History** — table/list of individual commission events (date, referred user, level, amount, status)
5. **Growth Metrics** — simple stats such as profile views, follower count, music plays (use existing analytics if available; otherwise stub with "Coming Soon" sub-widgets where data isn't yet tracked)
6. **Profile Completeness** — progress bar / percentage from Priority 1, with a checklist of missing fields and a CTA to complete profile

Build this as a new dashboard route/page reusing the existing dashboard layout/navigation shell.

---

## 4. PRIORITY 3 — STRIPE-POWERED AFFILIATE / REFERRAL SYSTEM (HIGH PRIORITY)

This is one of the most important growth systems on the platform.

**There is ONE referral system on the platform, and it is focused entirely on artist acquisition.** Its sole objective is to help Musica Republica reach its first 1,000 artists (and continue growing the artist network beyond that) as quickly as possible — by rewarding existing artists for bringing new artists onto the platform. Build it to be secure, accurate, and scalable.

**Out of scope / explicitly NOT part of this system:**
- There is no separate referral/commission system for fans.
- Fan purchases of music (e.g., track/album sales) follow the **normal platform revenue-sharing model only**: the artist receives **up to 80%** of the sale, and the platform retains its commission. Fan purchases do **not** generate any referral commission, regardless of whether the fan arrived via a referral link.
- Do not build any commission logic, dashboard widgets, or database fields tied to fan purchases as part of this referral system. If a "sales/revenue" dashboard for artist music sales is needed, that is a separate feature outside the scope of this referral system and outside the current build — treat it as a future "Coming Soon" item (Section 8) unless it already exists in the platform.

### 4.1 Referral Links
- On signup (or first dashboard visit), every artist automatically receives a unique referral link:
  `musicarepublica.com/ref/{username}`
- The link should be displayed prominently in the dashboard with a one-click "Copy Link" button and simple share buttons (email, social).
- The link routes any visitor to the artist signup flow (Section 2), pre-filling/tagging the referral so it can be attributed at registration.
- When a new artist account is created via `/ref/{username}`, store the referring artist's ID against the new artist's account permanently (e.g., `referred_by_user_id` field, set once, immutable). This attribution is what powers the commission logic in 4.2.

### 4.2 Multi-Level Referral Structure
Implement a 3-level referral commission structure (artist-to-artist only):
- **Level 1 Artist Referral = £15** — the new artist signed up using the referrer's link
- **Level 2 Artist Referral = £5** — an artist referred by someone the original artist referred
- **Level 3 Artist Referral = £2** — an artist referred by a Level 2 artist

**Qualifying event (defined, non-configurable for launch):** A referral commission is triggered the moment the referred user **successfully completes artist registration and becomes a valid artist account** — i.e., they finish the artist signup flow from Section 2 (account created, required profile fields submitted, account marked as an active artist record). No email verification step, payment, or additional milestone is required to trigger the commission. This is intentional: the entire purpose of this referral system is **artist acquisition and growth toward the first 1,000 artists** (and beyond), so the reward should fire as soon as a genuine new artist account exists on the platform.

Build a recursive/relational lookup so that when a new artist account is created via a referral link, the system:
1. Identifies the referral chain up to 3 levels deep (the new artist's referrer = Level 1 recipient, that referrer's referrer = Level 2 recipient, and so on)
2. Immediately creates a commission record for each eligible level in the chain, with the correct amount, status `pending`, and tied to the new artist account as the triggering event
3. Runs this as part of the same transaction as artist account creation, so commission records and the new artist record are created atomically — no separate background job required for the "pending" creation step (a separate process can later handle approval/payout)

### 4.3 Stripe Integration
- Integrate **Stripe Connect** so artists can link a Stripe account to receive referral commission payouts (in addition to any existing Stripe setup for music/royalty payments — do not duplicate Stripe config, extend it)
- Commissions accrue as `pending` in the database
- Build an admin-triggered (or scheduled) payout process that, when commissions are approved, creates Stripe transfers to the artist's connected Stripe account and updates commission status to `paid`
- Store Stripe transfer IDs against commission records for audit/reconciliation

### 4.4 Database Schema (PostgreSQL) — extend existing DB
Create new tables (names indicative, match existing naming conventions):
- `referrals` — id, referrer_user_id, referred_user_id, level (1/2/3), created_at
- `referral_commissions` — id, recipient_user_id, referral_id, level, amount, currency (GBP), status (`pending`/`approved`/`paid`/`rejected`), stripe_transfer_id, created_at, paid_at
- Add `referral_code` (or use `username`) and `referred_by_user_id` to the existing `users`/`artists` table

### 4.5 Referral Dashboard
On the artist dashboard (and surfaced in the Founding Artist Dashboard for founding artists), display:
- Referral link + copy/share buttons
- Total referrals (all levels combined)
- Direct referrals (Level 1) count
- Level 2 referrals count
- Level 3 referrals count
- Pending commissions (£ total)
- Paid commissions (£ total)
- Total referral earnings (£ lifetime, pending + paid)
- Commission history table: date, level, referred user (display name only), amount, status

### 4.6 Security & Scalability Notes
- Validate referral codes server-side; reject self-referrals
- Use database transactions when creating multi-level commission records to avoid partial writes
- Index `referrals` and `referral_commissions` on `recipient_user_id` and `status` for fast dashboard queries
- Design queries to scale to tens of thousands of users — avoid N+1 queries when calculating multi-level chains (precompute/store the referral level directly on each `referrals` row rather than recalculating on every page load)
- **Fraud prevention:** Because commissions trigger immediately on artist registration (Section 4.2), apply basic abuse safeguards so the £15/£5/£2 rewards can't be farmed with fake accounts:
  - Rate-limit registrations per IP address and per email domain
  - Flag accounts with duplicate/near-duplicate profile data (same email pattern, same IP, empty profile fields) for admin review rather than blocking automatically
  - Add an admin view of recent commission-triggering registrations so the team can spot and reverse suspicious patterns before payouts are approved (the `approved` status step in commission lifecycle acts as this checkpoint — commissions go `pending` → `approved` → `paid`, and only `approved` commissions are eligible for Stripe payout)

---

## 5. PRIORITY 4 — MUSIC UPLOAD SYSTEM

Build/extend an artist music management system allowing artists to:
- Upload MP3 files (validate file type/size; store file and metadata)
- Upload album/track artwork (image, resized for consistent display)
- Add a song title and description/notes
- Add associated YouTube link
- Add associated Spotify link
- Add associated Apple Music link
- Add associated TikTok link

**Music Management Dashboard:**
- List view of all uploaded tracks with artwork thumbnail, title, upload date, and quick edit/delete actions
- Upload form with progress indicator
- Edit existing track details

**Public display:**
- Tracks display professionally on the artist's public profile (artwork grid or list, with embedded audio player for MP3s using existing or a lightweight HTML5 audio player component)
- External links (YouTube/Spotify/Apple Music/TikTok) shown as icon buttons per track, opening in new tabs

**Database:**
- New table `tracks` (or extend if one exists): id, artist_id, title, description, mp3_url, artwork_url, youtube_url, spotify_url, apple_music_url, tiktok_url, created_at, updated_at

---

## 6. PRIORITY 5 — FAN FOLLOW SYSTEM

Build a fan-side following/notification system:

**Follow/Unfollow:**
- Fans (registered users with a "fan" role, or any logged-in user) can follow/unfollow any artist from the artist's profile page (simple follow button with follower count)
- Followed artists appear in a "Following" list on the fan's dashboard/profile

**Favourites:**
- Fans can save favourite tracks/artists separately from "following" (a lightweight bookmark system)

**Notifications:**
- Build a notifications table and in-app notification center (bell icon + dropdown/page, matching existing UI patterns)
- Trigger notifications to followers when an artist:
  - Uploads new music (Priority 4 event)
  - Updates their profile (significant updates only — e.g., new bio, new release announcement field, not every minor edit)
  - Posts an announcement (add a simple "Announcements" feature for artists if one doesn't exist — short text posts shown on their profile and pushed to followers)

**Database:**
- `follows` — id, fan_user_id, artist_user_id, created_at
- `favourites` — id, fan_user_id, item_type (`track`/`artist`), item_id, created_at
- `notifications` — id, recipient_user_id, type, message, related_url, is_read, created_at
- `announcements` — id, artist_id, content, created_at (if not existing)

Email notifications are out of scope for this priority (handled by mailing list in Priority 6); in-app notifications only here.

---

## 7. PRIORITY 6 — MAILING LIST SYSTEM

- Every artist AND fan signup must automatically be captured into a mailing list table (do not rely on a third-party form — capture directly at registration)
- New table: `mailing_list` — id, user_id (nullable if capturing pre-signup leads too), email, user_type (`artist`/`fan`), source (`signup`/`referral`/`other`), subscribed (boolean, default true), created_at
- Add an unsubscribe mechanism (simple token-based unsubscribe link + status flag) for compliance
- This is for future email marketing campaigns — no campaign-sending functionality needs to be built now, just reliable capture and storage
- Ensure no duplicate entries (unique constraint on email)

---

## 8. "COMING SOON" PAGES (NEVER LEAVE BLANK PAGES)

Create professional, branded "Coming Soon" pages for each of the following — these must use the existing site header/footer/navigation and match the visual identity:

- Live Events
- Ticketing
- Merchandise
- Artist Marketplace
- Promoter Dashboard
- Distribution Network
- AI Collaboration Tools
- Advanced Analytics

**Each page should include:**
- Page title and short description of what the feature will offer
- Status label using professional wording: "Coming Soon", "In Development", or "Launching Shortly" (vary appropriately per feature based on roadmap priority — e.g., Ticketing might say "Launching Shortly", Distribution Network might say "In Development")
- A relevant icon or simple illustration consistent with site branding
- A call-to-action: "Join the mailing list to be notified" (hooks into Priority 6 mailing list — capture email even if user isn't registered, with `source = 'coming_soon_{feature}'`)
- Link back to the main dashboard/homepage

Add navigation entries for these pages where appropriate (e.g., in a "Marketplace" or "More" menu) so they're discoverable but clearly marked as upcoming — do not present them as live features.

---

## 9. AI MUSIC POSITIONING

Create dedicated sections/pages that position Musica Republica as inclusive of AI and human+AI music:

- **AI Music Republic** — a landing/section page introducing the concept and what's coming
- **Human + AI Collaborations** — a showcase/section for artists blending human and AI-created work
- **Future Sounds** — a forward-looking section highlighting experimental/emerging music
- **Experimental AI Artists** — a directory/section for AI-driven artist projects

These can initially be built as "Coming Soon"-style pages (per Section 8 styling) if no functional system exists yet, but the messaging must be clear and welcoming:

> "Musica Republica welcomes human-created music, AI-created music, and human + AI collaborations. Whether you make music with a guitar, a DAW, or an AI model — there's a place for you here."

Add a small navigation entry or homepage section linking to these (e.g., under a "Future of Music" or "AI Music" menu item).

---

## 10. VIDEO STRATEGY (NO NATIVE VIDEO HOSTING)

- Do NOT build native video upload/hosting/streaming infrastructure
- Support **embeds only** for: YouTube, TikTok, Vimeo
- On artist profiles and track pages, allow artists to paste a YouTube/TikTok/Vimeo URL, and render the embed using each platform's standard embed iframe
- Store only the URL/embed code in the database (a `video_links` field on `tracks` or a separate `videos` table: id, artist_id, platform (`youtube`/`tiktok`/`vimeo`), url, title, created_at)
- Validate URLs server-side to ensure they match expected patterns for each platform before rendering an embed

---

## 11. HOMEPAGE UPDATES

Update the existing homepage (do not rebuild structure) to include/communicate:

1. Hero section with primary tagline **"One Platform. Every Opportunity."** and a sub-line rotating or combining: "Built for the Future of Music." / "Artist-Owned. Community-Powered."
2. Prominent **"Now Accepting Founding Artists"** banner/section with a counter if feasible (e.g., "X of 1,000 Founding Artist spots remaining" — pull live count from the `founding_artist_number` sequence)
3. A clear "Why Musica Republica?" section explaining the all-in-one positioning: Music, Video, Community, Promotion, Referrals, Fan Engagement, Future Monetisation — presented as a clean grid/icon section (use existing card/grid components)
4. An "Artist Ownership" section stating: artists keep up to 80% of income and 100% of royalties, and emphasizing community ownership and long-term participation
5. Referral/earn-as-you-grow teaser section linking to signup
6. Clear, prominent CTAs: "Become a Founding Artist" (artist signup) and "Join as a Fan" (fan signup)

Ensure text has strong contrast over any background images (use existing overlay/contrast utilities, or add a semi-transparent dark overlay behind text blocks if needed for readability) — do not change background imagery unless contrast is genuinely insufficient.

---

## 12. DESIGN & QUALITY REQUIREMENTS (apply to ALL new pages/features)

- Keep the current logo, branding, color palette, fonts, and overall visual identity
- Reuse existing layout components (header, footer, nav, dashboard shell, cards, buttons, forms) — do not introduce a new design system
- All new pages must be fully mobile responsive
- Ensure text contrast meets readability standards (especially over images/hero sections)
- Maintain professional, modern styling consistent with existing pages
- Do not break or remove any existing functionality — test existing core flows (login, existing dashboards, existing pages) after each major change

---

## 13. SUGGESTED BUILD ORDER / ROADMAP (for Replit AI to follow sequentially)

**Phase 1 — Foundation & Acquisition Readiness**
1. Extend artist registration/profile system (Section 2) — genres, bios, social/platform links, profile photo, completeness %
2. Implement Founding Artist Programme logic (Section 3) — numbering, flag, badge, priority sort, showcase page
3. Build Founding Artist Dashboard shell (sections can show placeholder/zero data initially where dependent systems aren't built yet)

**Phase 2 — Growth Engine**
4. Build the referral system end-to-end (Section 4) — referral links, multi-level tracking, commission tables, dashboard widgets
5. Integrate Stripe Connect for commission payouts
6. Implement mailing list capture across all signup flows (Section 6)

**Phase 3 — Content & Engagement**
7. Build the music upload system (Section 5) and update artist profiles to display tracks professionally
8. Add YouTube/TikTok/Vimeo embed support (Section 10)
9. Build fan follow system, favourites, and in-app notifications (Section 6)
10. Add artist announcements feature feeding notifications

**Phase 4 — Platform Completeness & Positioning**
11. Build all "Coming Soon" pages with mailing list capture (Section 8)
12. Build AI Music positioning sections (Section 9)
13. Update homepage messaging and sections (Section 11)
14. Full QA pass: mobile responsiveness, contrast/readability, regression test of existing features

**Phase 5 — Launch Prep**
15. Verify Founding Artist counter accuracy and 1,000-artist cutoff logic
16. Verify referral commission calculations end-to-end with test accounts (simulate 3-level referral chain)
17. Final review of all copy against the messaging in Section 1

---

## 14. FINAL INSTRUCTION TO REPLIT AI

Work through the phases above in order. After completing each numbered item, briefly summarize what was changed/added and which existing files/tables were touched, before moving to the next item. If you encounter an existing implementation that partially covers a requirement, extend it rather than duplicating it, and note that you did so. Do not skip the "Coming Soon" pages — every linked page in navigation must resolve to real, branded content, never a 404 or blank page. Preserve all existing functionality, branding, and layout throughout.
