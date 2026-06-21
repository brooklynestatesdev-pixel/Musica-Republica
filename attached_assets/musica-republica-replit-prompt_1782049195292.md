# MUSICA REPUBLICA — PRE-LAUNCH IMPLEMENTATION PROMPT FOR REPLIT AI

## ROLE AND CONTEXT FOR REPLIT AI

You are acting as senior full-stack engineer, QA tester, and technical lead for **Musica Republica**, a platform currently in pre-launch state. This document is the complete, prioritized implementation roadmap. Work through it in priority order. Do not skip ahead to lower-priority items while higher-priority items remain broken or unverified. Do not remove, simplify, or silently drop any requirement listed below — if something genuinely cannot be implemented as specified, flag it explicitly rather than omitting it.

---

## PROJECT VISION

Musica Republica is **not** trying to become Spotify, YouTube, Facebook, Eventbrite, Patreon, TikTok, or Linktree all at once.

Musica Republica is becoming:

> **"The Artist's Digital Headquarters"**

**One Profile. One Login. One Public Page. Everything Connected.**

It is the central hub where independent artists manage their entire online presence — uploading music and video, connecting their social platforms, building a community of fans, earning referral income, promoting their brand, finding promoters, and (in future) selling tickets and merchandise.

### Artist Value Proposition

When someone asks an artist *"Where can I find you?"*, the answer should become:

> "Just go to my Musica Republica page."

### Core Marketing Messages (must appear consistently across the platform)

- **"Connect Your Entire Music World In One Place."**
- **"The Artist's Digital Headquarters"**

These two messages must be clearly and visibly placed on:
- Homepage Hero section
- Artist public profile pages
- Founding Artist pages
- Marketing/promotional sections
- Site footer

### Core Launch Principle

**The biggest risk is not technology — it's trying to build too much before launch.** Speed of launch matters more than perfection. Focus all effort on shipping a working core, not on polishing future features.

**Growth targets, in order:** first 25–50 beta artists → then first 1,000 artists.

---

## IMPLEMENTATION ROADMAP — IN PRIORITY ORDER

---

### PRIORITY 1 — CORE FUNCTIONALITY (MUST WORK BEFORE ANY ARTIST RECRUITING)

Nothing else matters if this layer is broken. Verify and fix all of the following end to end:

**Artist Registration & Account**
- Sign up
- Email verification
- Login
- Logout
- Password reset

**Artist Profile**
- Edit profile
- Upload profile image
- Upload banner image
- Save biography
- Save genre
- Save location

**Music Upload**
- Upload MP3
- Save track metadata
- Display track on profile
- Play track
- Purchase track

**Fan Features**
- Fan registration
- Fan login
- Follow artists
- Share artists
- Receive emails

Every one of these flows must function with no errors before moving to recruitment or further feature work.

---

### PRIORITY 2 — MUSIC PLAYBACK BUG (LAUNCH-BLOCKING)

**Symptom:** Tracks appear on the platform, but playback does not function correctly.

This is a launch blocker. Investigate and fix the full pipeline:

- MP3 upload path
- Cloudflare R2 storage path
- Supabase file path storage
- Audio player URL mapping
- File permissions
- Streaming permissions
- URL generation
- Storage bucket configuration

**Diagnostic questions to explicitly answer during the fix:**
1. Is the MP3 actually uploaded to storage?
2. Is the uploaded file linked correctly to the track record?
3. Is Cloudflare R2 actually serving the file (test the raw URL directly)?
4. Is Supabase storing the correct file path/reference?
5. Is the front-end player pointing to the correct, resolvable URL?

**Definition of done:** Every uploaded track must **display**, **play**, and be **purchasable** with zero errors, verified across multiple test uploads.

---

### PRIORITY 3 — COMPLETE TEST CHECKLIST

Before declaring Priorities 1–2 complete, create dedicated test accounts and run a full manual pass:

- **Artist Test Account 1**
- **Artist Test Account 2**
- **Fan Test Account**

For each relevant account, test and confirm **pass/fail** on:

- Register
- Verify email
- Login
- Upload song
- Play song
- Buy song
- Follow artist
- Share artist
- Receive email

**Every single item must pass** before this phase is considered closed. Document results.

---

### PRIORITY 4 — REMOVE OR LABEL DEMO / FAKE DATA

The platform currently contains demo activity and placeholder users that real artists should never see presented as real, for example:
- "New artist from Manchester"
- "New artist from São Paulo"
- "Promoter from Berlin"
- Other placeholder/demo activity

**Choose one approach and apply it consistently:**

- **Option A:** Clearly label all demo activity as DEMO, everywhere it appears.
- **Option B:** Remove all demo activity completely.

This applies to **all** demo artists, demo songs, demo users, demo promoters, demo notifications, demo referrals, and any other placeholder content. None of it should be presented to real users as genuine activity.

---

### PRIORITY 5 — REFERRAL SYSTEM REPAIR

This is one of the platform's most important growth mechanisms, and it is currently broken.

**Current broken behavior:**
- Artist A shares their referral link.
- Artist B signs up using that link.
- Artist B's signup succeeds.
- **But:** the dashboard does not update, and referral counts remain at zero.

**Expected behavior when a referral signup succeeds:**
- Direct referrals count: +1
- Total referrals count: +1
- Referral appears in referral history
- Notification is generated
- Commission record is created

**Required fix — audit and repair the entire referral pipeline:**
- Referral link tracking (how the referring artist's ID is captured on signup)
- Referral persistence (is it actually being saved?)
- Referral database storage (correct table/relations)
- Dashboard calculation logic (why aren't totals updating?)
- Referral history display
- Notification triggering
- Commission record creation

**Commission Structure (multi-level):**
| Level | Commission |
|-------|------------|
| Level 1 (direct referral) | £15 |
| Level 2 | £5 |
| Level 3 | £2 |

**Important scope note:** The referral system must be connected primarily to **standard Artist Registration**, not primarily to Founding Artist applications. Referral tracking should work for ordinary artist signups, with Founding Artist payment-triggered commissions as a related but secondary flow (see Priority 6).

---

### PRIORITY 6 — FOUNDING ARTIST PROGRAMME

**Application form fields:**
- Full Name
- Email
- Password
- Confirm Password
- Artist Name
- Biography
- Genre

**Fee:** £30 one-time payment.

**Required flow (no dead ends):**

```
Apply Now
   ↓
Stripe Checkout
   ↓
Successful Payment
   ↓
Artist Account Created
   ↓
Auto Login
   ↓
Artist Dashboard
   ↓
Founding Artist Status Displayed
```

The user must never be left on a dead-end confirmation page after payment. Successful payment must flow directly into an authenticated session and land on the artist's own dashboard.

**Founding Artist Dashboard must display:**
- Founding Artist badge
- Referral link
- Referral statistics
- Commission statistics
- Profile information
- Music uploads
- Followers

**Critical business rule:** Referral commissions must only be created/triggered **after Stripe payment confirmation succeeds** — never before, and never on form submission alone.

---

### PRIORITY 7 — SOCIAL LINKS SYSTEM

Artists must be able to add links to the following platforms, grouped by importance:

**Essential**
- YouTube
- Facebook
- Instagram
- TikTok
- Spotify
- Apple Music

**Highly Recommended**
- X (Twitter)
- SoundCloud
- Bandcamp
- Patreon
- Discord

**Optional**
- Twitch
- Mixcloud
- Beatport
- ReverbNation
- Website URL

**Display requirements:**
- Each added link renders as a clickable icon and clickable link on the artist's public profile.
- Visitors must be able to open each link directly (new tab) with no broken behavior.

---

### PRIORITY 8 — FAN FOLLOW SYSTEM

**Fan-side functionality:**
- Follow an artist
- Unfollow an artist
- View list of followed artists
- Receive notifications from followed artists (new uploads, updates, etc.)

**Artist-side dashboard must display:**
- Total follower count
- Recent followers (list/feed)

---

### PRIORITY 9 — FAN SHARE SYSTEM

Fans must be able to share an artist's profile directly to:
- Facebook
- Instagram
- X
- WhatsApp
- TikTok
- LinkedIn
- Email

**Placement requirement:** Share buttons/options must be visible on every artist profile page, not just some.

---

### PRIORITY 10 — EMAIL NOTIFICATIONS

**Admin notification recipients (send to both, every time):**
- padraig.winningedge@gmail.com
- wdesigner@gmail.com

**Admin notifications must fire for:**
- Artist registrations
- Fan registrations
- Founding Artist registrations
- Referral signups
- Founding Artist payments

**End-user transactional emails:**
- Welcome emails (on signup)
- Confirmation emails (e.g. email verification, payment confirmation)

---

### PRIORITY 11 — MOBILE RESPONSIVENESS

Current state: mobile experience is not equal to desktop. This must be brought to parity. Specifically fix:

- Cropped sections
- Cropped content
- Cropped buttons
- Overflow issues (horizontal scroll, clipped elements)
- Broken layouts
- Dashboard responsiveness
- Form responsiveness
- Navigation responsiveness
- Typography (readable sizing/line-height on small screens)
- Spacing (consistent padding/margins, no cramped or overlapping elements)

**Bar to meet:** mobile should feel premium — not like a stripped-down or broken afterthought of the desktop experience. Test across common breakpoints.

---

### PRIORITY 12 — HOMEPAGE FUNNEL

The homepage must clearly and simply direct visitors toward exactly these three paths, with no ambiguity:

- **Join As Artist**
- **Become Founding Artist**
- **Learn More**

Keep this funnel simple and uncluttered — resist adding additional competing calls-to-action at this stage.

---

### PRIORITY 13 — "COMING SOON" SECTIONS (DO NOT BUILD YET)

The following must remain clearly marked as **Coming Soon** placeholders. **No development time should be spent building out functionality for these before launch:**

- Merchandise
- Ticketing
- Events
- AI Collaboration
- Promoter Marketplace
- Advanced Analytics
- Native Video Hosting

---

### PRIORITY 14 — ARTIST DIGITAL HEADQUARTERS CONCEPT

Every artist's public profile page should function as **a super-powered Linktree built specifically for musicians** — a single page where a fan can:

- Play songs
- Watch videos
- Open YouTube
- Open Spotify
- Open Apple Music
- Open Facebook
- Open TikTok
- Open Instagram
- Open Website
- Follow the artist
- Share the artist

This profile page is the central identity layer of the entire platform — it is the one link an artist gives out for everything.

---

### PRIORITY 15 — SOFTWARE INFRASTRUCTURE VERIFICATION

Audit and confirm correct integration and functioning of all current third-party services:

- Supabase
- Cloudflare R2
- Cloudinary
- Mailchimp
- Stripe

For each, confirm credentials/config are correct, connections are live, and the integration is actually being used as intended (this overlaps directly with the Priority 2 playback investigation for Supabase/R2 specifically).

---

## FINAL PRE-LAUNCH SUCCESS TEST

Before launch, every single one of the following must be answerable with **YES**. Treat this as the final gate — do not launch until all items are true and verified, not assumed:

- [ ] Can artists register?
- [ ] Can artists verify email?
- [ ] Can artists login?
- [ ] Can artists reset passwords?
- [ ] Can artists upload music?
- [ ] Can artists play music?
- [ ] Can artists sell music?
- [ ] Can fans register?
- [ ] Can fans follow artists?
- [ ] Can fans share artists?
- [ ] Can artists add social links?
- [ ] Does referral tracking work?
- [ ] Does Stripe payment work?
- [ ] Do Founding Artist applications work end-to-end?
- [ ] Do email notifications work (admin + user)?
- [ ] Does mobile work properly across the platform?
- [ ] Has demo content been removed or clearly labelled?
- [ ] Is the core slogan ("Connect Your Entire Music World In One Place") visible across the platform?
- [ ] Does the platform feel like "The Artist's Digital Headquarters"?

---

## EXECUTION NOTES FOR REPLIT AI

1. Work top-down through the priorities above. Priority 1 and Priority 2 are launch blockers — nothing else matters until these are fully verified working.
2. Priority 3's test accounts and checklist should be run again after **every** major fix, not just once at the end.
3. Do not begin any work on Priority 13 "Coming Soon" items — these are explicitly out of scope for this implementation pass.
4. When fixing the referral system (Priority 5) and Founding Artist flow (Priority 6), pay close attention to the dependency between them: commissions must be tied to successful Stripe payment confirmation, not form submission.
5. Report back on the Final Pre-Launch Success Test checklist explicitly, item by item, with evidence/verification for each — not just a blanket "done."
