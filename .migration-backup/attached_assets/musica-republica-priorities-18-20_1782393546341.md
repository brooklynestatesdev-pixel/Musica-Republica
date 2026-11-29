# MUSICA REPUBLICA — PRODUCTION IMPLEMENTATION PROMPT
## Priorities 18, 19, and 20 — For Replit AI
### Architect-Level, Full-Stack, Production-Ready

---

> **Context for Replit AI:**
> Musica Republica is a professional music platform — the Artist's Digital Headquarters. It connects artists, fans, promoters, and investors in one ecosystem. This is not a prototype. Every implementation below must be production-quality: secure, scalable, performant, and consistent with an artist-first brand. Read all three priorities before writing a single line of code. They are interconnected. The messaging from Priority 20 must appear inside the UI built for Priorities 18 and 19.

---

## ═══════════════════════════════════════════════
## PRIORITY 18 — MUSIC PREVIEW PLAYBACK BEFORE PURCHASE
## ═══════════════════════════════════════════════

### PROBLEM DIAGNOSIS (Read First)

Before making any changes, audit the current audio preview system by answering these questions in code comments:

1. Where is the preview audio URL stored in the database? (track table column name)
2. Is the preview URL being passed to the frontend track card component?
3. Is the HTML5 `<audio>` element being constructed with a valid `src`?
4. Is there a CORS or signed-URL issue blocking playback?
5. Is there a missing `preload="metadata"` attribute causing 0:00 display?
6. Is the preview clip a separate file, or is it a time-capped slice of the full file?

Document findings as `// AUDIT:` comments before modifying anything.

---

### DATABASE LAYER

Ensure the `tracks` table has the following columns. Add any that are missing via a migration:

```sql
ALTER TABLE tracks ADD COLUMN IF NOT EXISTS preview_url TEXT;
ALTER TABLE tracks ADD COLUMN IF NOT EXISTS preview_duration_seconds INTEGER DEFAULT 60;
ALTER TABLE tracks ADD COLUMN IF NOT EXISTS is_demo BOOLEAN DEFAULT FALSE;
ALTER TABLE tracks ADD COLUMN IF NOT EXISTS full_audio_url TEXT;
```

- `preview_url`: points to a 60-second or shorter clip (separate file, CDN-hosted)
- `full_audio_url`: the full track, served only after payment verification
- `preview_duration_seconds`: max seconds to allow preview (default 60, hard cap 60)
- `is_demo`: if TRUE, full playback is allowed without payment

**Migration must be non-destructive.** Do not drop or rename existing columns.

---

### BACKEND API LAYER

#### Endpoint: `GET /api/tracks/:id/preview`

This endpoint is **public** (no auth required). It returns:

```json
{
  "track_id": "uuid",
  "title": "Song Title",
  "artist_name": "Artist Name",
  "artist_slug": "artist-slug",
  "artwork_url": "https://cdn.../artwork.jpg",
  "preview_url": "https://cdn.../preview.mp3",
  "preview_duration_seconds": 60,
  "is_demo": false,
  "requires_purchase": true
}
```

**Security rules for this endpoint:**
- NEVER return `full_audio_url` from this endpoint
- NEVER return payment-gated content from this endpoint
- If `preview_url` is null and `is_demo` is false, return `preview_available: false`
- Rate-limit this endpoint: 100 requests per IP per minute
- Add cache headers: `Cache-Control: public, max-age=300`

#### Endpoint: `GET /api/tracks/:id/stream` (authenticated + purchased)

- Verify JWT token
- Verify purchase record exists for this user + track
- Return a short-lived signed URL (15 minutes TTL) to the full audio file
- Never expose the raw storage URL directly

---

### FRONTEND — UNIVERSAL PREVIEW PLAYER COMPONENT

Create a single reusable component: `PreviewPlayer` (or equivalent in your framework).

This component must be used **everywhere** — track cards, artist profiles, Browse Music, Discover Music, track detail pages. Do not build separate players for each page. One component, used everywhere.

**Component props/inputs:**
```
trackId: string
previewUrl: string | null
previewDurationSeconds: number (default: 60)
isDemo: boolean
artworkUrl: string
title: string
artistName: string
isPurchased: boolean
onPurchaseClick: () => void
```

**Component behavior:**

1. **On mount:** Call `GET /api/tracks/:id/preview` if `previewUrl` is not already passed as a prop. Show a loading skeleton, not a broken player.

2. **Audio element construction:**
```html
<audio
  id="preview-{trackId}"
  preload="metadata"
  src="{previewUrl}"
  crossorigin="anonymous"
/>
```
The `preload="metadata"` attribute is **mandatory** — this is what loads duration and prevents 0:00 display.

3. **Play button states:**
   - `idle`: Show play icon. Label: "Preview"
   - `loading`: Show spinner. Label: "Loading..."
   - `playing`: Show pause icon. Label: "Playing Preview"
   - `paused`: Show play icon. Label: "Resume Preview"
   - `ended`: Show replay icon. Label: "Replay Preview"
   - `error`: Show warning icon. Label: "Preview Unavailable"

4. **Time display:** Always show `elapsed / total` format:
   - Example: `0:23 / 1:00`
   - Use `timeupdate` event on the audio element to update elapsed
   - Use `loadedmetadata` event to set total duration
   - Do NOT hard-code 0:00. If metadata hasn't loaded, show `--:-- / --:--`

5. **Preview time enforcement:**
```javascript
audioElement.addEventListener('timeupdate', () => {
  if (audioElement.currentTime >= previewDurationSeconds) {
    audioElement.pause();
    audioElement.currentTime = previewDurationSeconds;
    setPlayerState('ended');
    showPurchasePrompt(); // trigger purchase CTA
  }
});
```

6. **Progress bar:** Clickable/draggable scrubber showing preview progress. The scrubber range is 0 to `previewDurationSeconds`, not the full track length.

7. **After preview ends — Purchase CTA overlay:**
```
"You've heard the preview."
[Buy Full Track — $X.XX]   [Add to Wishlist]
```
This overlay must not block the rest of the page. It should appear inline below or over the player.

8. **Demo tracks:** If `isDemo === true`, show full playback with no time cap and no purchase CTA. Label the track clearly: `"Free Demo Track"` badge.

9. **Already purchased:** If `isPurchased === true`, call `GET /api/tracks/:id/stream` to get the signed URL and play the full track with no time cap.

10. **No preview available:** If `previewUrl` is null and `isDemo` is false:
    - Show a greyed-out player
    - Message: `"No preview available — purchase to listen"`
    - Do NOT show a broken player or 0:00

---

### WHERE TO INTEGRATE THE PREVIEW PLAYER

Replace or update the audio player in every location below. Do not leave any page using the old broken player:

| Location | Action |
|---|---|
| Artist Profile Page — track list | Replace existing player with `PreviewPlayer` component |
| Browse Music Page — track cards | Replace existing player with `PreviewPlayer` component |
| Discover Music Page — track cards | Replace existing player with `PreviewPlayer` component |
| Track Detail Page | Replace existing player with `PreviewPlayer` component |
| Search Results — track results | Replace existing player with `PreviewPlayer` component |

---

### GLOBAL AUDIO MANAGEMENT (Critical for UX)

Only one track should play at a time across the entire page.

Implement a singleton audio manager:

```javascript
// audioManager.js (singleton)
class AudioManager {
  constructor() {
    this.currentPlayer = null;
  }
  play(playerId) {
    if (this.currentPlayer && this.currentPlayer !== playerId) {
      this.pause(this.currentPlayer);
    }
    this.currentPlayer = playerId;
  }
  pause(playerId) {
    const el = document.getElementById(`preview-${playerId}`);
    if (el) el.pause();
  }
}
export const audioManager = new AudioManager();
```

Every `PreviewPlayer` instance must register with `audioManager` before playing.

---

### ERROR HANDLING AND EDGE CASES

Handle every error state gracefully. Never show a broken UI:

| Error | UI Response |
|---|---|
| `preview_url` is null or empty | Show "No preview available" message |
| Audio fails to load (network error) | Show "Preview temporarily unavailable" |
| Audio loads but has 0-second duration | Show "Preview unavailable" — do not show 0:00 |
| Preview URL returns 403/404 | Show "Preview temporarily unavailable" |
| User is on mobile with autoplay blocked | Show play button — do not auto-play on page load |
| Slow connection | Show loading spinner, not a frozen player |

---

### UPLOAD FLOW — PREVIEW FILE REQUIREMENT

In the artist track upload form, make the preview clip field more prominent:

- Label: **"Preview Clip (Required for fan discovery)"**
- Helper text: `"Upload a 15–60 second sample. This is what fans hear before buying. MP3 or WAV, max 10MB."`
- If artist uploads only a full track with no preview clip, **auto-generate a preview** by serving the first 60 seconds using server-side audio processing (ffmpeg or equivalent)
- Store the auto-generated preview at `preview_url` and flag it: `preview_auto_generated: true`
- Show a badge in the artist dashboard: `"Auto-preview generated"` with option to replace

---

### QA CHECKLIST — PRIORITY 18

Before marking complete, verify every item:

- [ ] Preview plays audio on artist profile page
- [ ] Preview plays audio on Browse Music page
- [ ] Preview plays audio on Discover Music page
- [ ] Preview plays audio on track detail page
- [ ] Time display shows elapsed / total (not 0:00 / 0:00)
- [ ] Preview stops automatically at 60 seconds
- [ ] Purchase CTA appears after preview ends
- [ ] Only one track plays at a time across the page
- [ ] Demo tracks play fully without purchase prompt
- [ ] Purchased tracks play fully without time cap
- [ ] No preview available state shows gracefully
- [ ] Mobile playback works (no autoplay violation)
- [ ] Audio errors are caught and displayed gracefully
- [ ] Upload form prompts for preview clip
- [ ] Auto-preview generation works if no clip uploaded

---

## ═══════════════════════════════════════════════
## PRIORITY 19 — PROMOTERS AND INVESTORS PAGE
## ═══════════════════════════════════════════════

### ROUTE AND FILE

- **Route:** `/promoters-and-investors` (also alias: `/invest`, `/partners`)
- **Page title:** `Invest In The Future of Music — Musica Republica`
- **Meta description:** `Musica Republica is the artist's digital headquarters. One platform connecting the entire music world. Learn how to partner, promote, or invest.`
- **Linked from:** Footer (under "Company"), main navigation (optional dropdown), Homepage CTA section

---

### PAGE ARCHITECTURE

The page is divided into the following sections, in this order. Each section must be a named anchor (`id="section-name"`) for deep linking:

1. **Hero** — `id="hero"`
2. **What Is Musica Republica** — `id="platform"`
3. **Why Now** — `id="opportunity"`
4. **For Promoters** — `id="promoters"`
5. **For Investors** — `id="investors"`
6. **For Partners** — `id="partners"`
7. **Revenue Streams** — `id="revenue"`
8. **Artist Community Impact** — `id="impact"`
9. **Why Musica Republica Stands Out** — `id="differentiation"`
10. **Get In Touch (CTA)** — `id="contact"`

---

### SECTION 1 — HERO

**Headline:**
> Connect Your Entire Music World In One Place.

**Sub-headline:**
> Musica Republica is not another streaming platform.
> It is the Artist's Digital Headquarters — a complete music ecosystem built for artists, fans, promoters, and investors.

**CTA Buttons:**
- Primary: `Explore Partnership Opportunities` → scrolls to `#promoters`
- Secondary: `Learn About Investment` → scrolls to `#investors`

**Visual direction:**
- Dark background (near black, `#0A0A0F`)
- Gold or amber accent (`#C9A84C` or similar) — this is the platform's premium signal
- Full-width, cinematic — conveys scale and ambition
- Optional: subtle animated waveform or equalizer bars as background texture
- Include the platform taglines as visual design elements, not afterthoughts

---

### SECTION 2 — WHAT IS MUSICA REPUBLICA

Three columns or icon cards. Each card has an icon, a bold label, and 2–3 sentences.

**Card 1 — The Artist's Headquarters**
Artists get one profile, one public page, one login — connecting their music, merch, bookings, social links, and fan relationships in one place.

**Card 2 — The Fan's Discovery Hub**
Fans discover, preview, purchase, and follow artists directly. No algorithmic gatekeeping. Direct artist-to-fan connection.

**Card 3 — The Music Ecosystem**
Promoters, labels, venues, and partners connect with independent artists at scale — with tools built for the modern music industry.

Below the cards, include the full-width tagline bar:
> **One Platform. Every Opportunity.**

---

### SECTION 3 — WHY NOW

Headline: `The Independent Music Market Has Never Been Bigger.`

Use 3–4 data-style stat blocks. Use real music industry statistics where possible, or clearly framed projections. Example format:

```
[ $43B+ ]              [ 11M+ ]               [ 56% ]
Global recorded        Independent artists    of music consumers
music market (2024)    worldwide              prefer direct
                                              artist connection
```

Below stats, one paragraph:
> The music industry is fragmenting. Artists are leaving major platforms to own their audiences directly. Musica Republica is built for this moment — the infrastructure for the independent music economy.

---

### SECTION 4 — FOR PROMOTERS

**Headline:** `Reach Artists Where They Work.`

**Sub-headline:** `Musica Republica gives promoters direct access to a curated network of independent artists — all in one place.`

**Benefits list (styled as feature cards, not bullet points):**

1. **Direct Artist Discovery** — Browse and filter artists by genre, location, audience size, and activity level. No middlemen.
2. **Platform Visibility** — Promote events, showcases, and opportunities directly to artist profiles and fan feeds.
3. **Early Ecosystem Access** — Join now as a founding promoter partner and establish your presence before the platform scales.
4. **Artist-Verified Profiles** — Every artist on the platform has completed a profile with music, bio, and contact info.
5. **Performance Insights** — See which artists are trending, which tracks are most previewed, and which genres are growing.

**CTA:** `Apply as a Promoter Partner` → opens a modal or form (see Section 10)

---

### SECTION 5 — FOR INVESTORS

**Headline:** `An Ecosystem, Not Just a Platform.`

**Sub-headline:** `Musica Republica is building the infrastructure layer for independent music — a sticky, multi-revenue platform with network effects built in.`

**Why invest — styled as a two-column layout:**

**Left column — The Opportunity:**
- Independent music is a $X billion addressable market
- Artist tools and monetization platforms are growing 3x faster than streaming
- Musica Republica has direct monetization (music sales, merch, bookings) not ad-dependent revenue
- Network effects: every new artist brings fans; every new fan drives artist retention

**Right column — Platform Strengths:**
- Artist-first design with low churn incentive (their entire HQ is here)
- Multiple revenue streams: transaction fees, subscriptions, featured placement, partner integrations
- Founding Artist momentum creates supply-side lock-in
- Global independent music market with local-first community strategy

**Traction signals block** (update with real numbers as available):
> `[X] Artists onboarded` · `[X] Tracks published` · `[X] Fan accounts` · `[X] Countries represented`

**CTA:** `Request an Investor Brief` → opens contact modal/form

---

### SECTION 6 — FOR PARTNERS

**Headline:** `Build With the Music Ecosystem.`

Three partnership tiers, styled as cards with a border or badge:

**Technology Partners**
Integrate your tools — distribution, mastering, licensing, sync — directly into the artist workflow.

**Venue & Event Partners**
Connect your venue or festival to artists on the platform. Direct booking inquiry from artist profiles.

**Brand & Sponsorship Partners**
Associate your brand with a fast-growing, artist-first community. Ethical, non-intrusive sponsorship opportunities.

**CTA:** `Explore Partnership Options` → contact modal

---

### SECTION 7 — REVENUE STREAMS

**Headline:** `Multiple Revenue Engines. One Platform.`

Display as a visual grid or table. Each item has an icon, name, and one-line description:

| Revenue Stream | Description |
|---|---|
| Music Sales Commission | Platform fee on every track and album sold |
| Artist Subscriptions | Monthly/annual plans for premium artist tools |
| Fan Subscriptions | Fan club and exclusive content tiers |
| Featured Placement | Promoted spots in Browse, Discover, and Homepage |
| Merch Transaction Fees | Commission on physical and digital merch sales |
| Booking Facilitation | Fee on confirmed bookings through the platform |
| Partner Integrations | Revenue share with technology and service partners |
| Licensing & Sync | Platform-facilitated sync licensing for TV, film, and ads |

Below the table:
> Musica Republica is not dependent on advertising. Every revenue stream is tied to artist and fan value — making the business model resilient and scalable.

---

### SECTION 8 — ARTIST COMMUNITY IMPACT

**Headline:** `Building a Fairer Music Industry.`

Two columns:

**Left — The Problem:**
> Independent artists lose up to 70% of their earnings to intermediaries. They are forced to manage 8–12 different platforms just to run their career. Discovery is gated by algorithms they cannot control.

**Right — The Musica Republica Approach:**
> One profile. One login. One public page. Artists keep more of what they earn. Fans connect directly. The platform amplifies, not extracts.

Include a quote block styled as a testimonial placeholder:
> *"Musica Republica gave me a real home for my music — not just a link in a bio."*
> — [Artist Name], [City]

(Use a real artist testimonial when available, or a clearly labelled placeholder)

---

### SECTION 9 — WHY MUSICA REPUBLICA STANDS OUT

**Headline:** `Not Another Streaming Platform.`

Comparison table — Musica Republica vs the fragmented alternative:

| What Artists Need | Fragmented Today | Musica Republica |
|---|---|---|
| Music distribution & sales | Separate platform | ✓ Built in |
| Fan following & messaging | Separate platform | ✓ Built in |
| Merch storefront | Separate platform | ✓ Built in |
| Booking & events | Separate platform | ✓ Built in |
| Public artist profile | Scattered across platforms | ✓ One profile |
| Analytics & insights | Fragmented data | ✓ Unified dashboard |
| Direct fan payment | Middleman dependent | ✓ Direct |

Below table:
> **One Platform. Every Opportunity.** This is not a feature list. It is a philosophy.

---

### SECTION 10 — GET IN TOUCH CTA

**Headline:** `Ready to Connect?`

Three contact option cards:

1. **Promoters** — `promoters@musicarepublica.com` + form link
2. **Investors** — `investors@musicarepublica.com` + form link
3. **Partners** — `partners@musicarepublica.com` + form link

**Inquiry Form (modal or inline):**

Fields:
- Full Name (required)
- Company / Organisation (required)
- Email Address (required)
- Type: [Promoter] [Investor] [Technology Partner] [Venue/Event Partner] [Brand Partner] [Other]
- Message (required, min 50 characters)
- How did you hear about us? (optional dropdown)
- [Submit Inquiry] button

**Backend handling:**
- Store all submissions in a `partner_inquiries` table with: `id`, `name`, `company`, `email`, `type`, `message`, `source`, `created_at`, `status` (default: `new`)
- Send confirmation email to submitter
- Send notification email to platform admin
- Show confirmation message: `"Thank you. We'll be in touch within 3 business days."`
- Rate limit: 3 submissions per email per 24 hours

---

### QA CHECKLIST — PRIORITY 19

- [ ] Page loads at `/promoters-and-investors`
- [ ] All 10 sections render correctly
- [ ] Anchor links scroll to correct sections
- [ ] Contact form submits and stores to database
- [ ] Confirmation email sent on form submit
- [ ] Admin notification email sent on form submit
- [ ] All CTAs link to correct destinations
- [ ] Page is mobile-responsive
- [ ] Meta title and description are set correctly
- [ ] Footer links to this page
- [ ] Stat blocks display correctly on all screen sizes
- [ ] Comparison table is readable on mobile (horizontal scroll or stacked)

---

## ═══════════════════════════════════════════════
## PRIORITY 20 — PLATFORM MESSAGE EMPHASIS
## ═══════════════════════════════════════════════

### THE CORE MESSAGES

These are not taglines. They are the platform's strategic identity. They must be treated with the same care as a brand's visual identity. Every instance should feel intentional, not copy-pasted.

**Primary Message:**
> Connect Your Entire Music World In One Place.

**Supporting Messages:**
> One Platform. Every Opportunity.
> The Artist's Digital Headquarters.
> One Profile. One Login. One Public Page. Everything Connected.

---

### IMPLEMENTATION MAP

For each location below, implement the message as described. Do not use the same visual treatment twice in a row on the same page — vary weight, size, and format to keep the message feeling fresh.

---

#### LOCATION 1 — HOMEPAGE HERO SECTION

**Current state:** Likely has a generic headline.
**Required change:**

Replace the hero headline with:
```
Connect Your Entire Music World
In One Place.
```

Sub-headline (smaller, below):
```
The Artist's Digital Headquarters.
One Profile. One Login. One Public Page. Everything Connected.
```

Visual treatment:
- Primary headline: Large display type, high contrast, gold or white on dark
- Sub-headline: Medium weight, slightly muted — lets the headline breathe
- Do NOT use both messages at equal visual weight — the primary must dominate

Below the hero CTA buttons, add a secondary tagline bar:
```
One Platform. Every Opportunity.
```
Style: centered, small caps or tracked-out type, subtle — reads as a founding principle, not marketing copy.

---

#### LOCATION 2 — ARTIST PROFILE PAGES

On each artist's public profile page, below their profile header and above their track list, add a subtle platform attribution strip:

```
Powered by Musica Republica — The Artist's Digital Headquarters
Connect Your Entire Music World In One Place.
```

Style: compact, one line, muted — should feel like a platform watermark, not an ad. Include the Musica Republica logo mark (small). This is both brand reinforcement and SEO value.

This strip must NOT be removable by artists in the current phase (it is the platform brand on public pages).

---

#### LOCATION 3 — BROWSE MUSIC PAGE

At the top of the Browse Music page, above the filter/search bar, add a page header section:

```
[Headline] Discover Independent Music
[Sub]      Browse, preview, and support artists directly.
           Musica Republica — One Platform. Every Opportunity.
```

Style: compact header, not a full hero. Should occupy no more than 120px height on desktop. The message is present but does not dominate a browsing experience.

---

#### LOCATION 4 — DISCOVER MUSIC PAGE

Same treatment as Browse Music, but with distinct copy:

```
[Headline] Your Next Favourite Artist Is Here
[Sub]      The Artist's Digital Headquarters — where real music meets real fans.
```

The two pages (Browse and Discover) should feel related but not identical.

---

#### LOCATION 5 — FOUNDING ARTIST SECTION

This section (on the homepage or a dedicated page) should carry the strongest version of the platform vision message, since Founding Artists are the earliest believers.

Add a dedicated message block within this section:

```
Be part of something bigger than a platform.
Musica Republica is the Artist's Digital Headquarters —
a complete music ecosystem where your entire career lives in one place.

One Profile. One Login. One Public Page. Everything Connected.
```

Style: larger type, centred, with visual weight. This is a manifesto moment for the founding cohort.

---

#### LOCATION 6 — PROMOTERS AND INVESTORS PAGE

Already covered in Priority 19. Every section of that page should reinforce the core messages. Specifically:

- Hero: `Connect Your Entire Music World In One Place.`
- Section 9 (Differentiation): `One Platform. Every Opportunity.`
- Section 2 (What Is MR): `The Artist's Digital Headquarters`
- Footer of page: `One Profile. One Login. One Public Page. Everything Connected.`

---

#### LOCATION 7 — FOOTER (SITE-WIDE)

In the site footer, add a dedicated tagline row above the copyright line:

```
Musica Republica — Connect Your Entire Music World In One Place.
The Artist's Digital Headquarters.
```

Style: centred, smaller than body text, muted color — gold on dark or white at 60% opacity. This is the last thing every page visitor reads.

---

### MESSAGE CONSISTENCY RULES

Enforce these rules across the entire codebase. Create a shared constants file:

```javascript
// constants/platformMessages.js

export const PLATFORM_MESSAGES = {
  primary: "Connect Your Entire Music World In One Place.",
  tagline1: "One Platform. Every Opportunity.",
  tagline2: "The Artist's Digital Headquarters.",
  tagline3: "One Profile. One Login. One Public Page. Everything Connected.",
  shortName: "Musica Republica",
  missionStatement: "A complete music ecosystem built for artists, fans, promoters, and investors.",
};
```

Every place in the UI that displays these messages must import from this file — never hard-code the strings in individual components. This ensures:
- Global updates require a single change
- No typos across pages
- Consistent capitalisation and punctuation

---

### SEO INTEGRATION

The platform messages must also appear in structured data and meta tags:

**Homepage `<head>`:**
```html
<title>Musica Republica — Connect Your Entire Music World In One Place</title>
<meta name="description" content="The Artist's Digital Headquarters. One Profile. One Login. One Public Page. Music sales, fan connections, merch, bookings — everything connected." />
<meta property="og:title" content="Musica Republica — The Artist's Digital Headquarters" />
<meta property="og:description" content="Connect Your Entire Music World In One Place. One Platform. Every Opportunity." />
```

**Artist Profile Pages:**
```html
<title>{Artist Name} on Musica Republica — The Artist's Digital Headquarters</title>
<meta name="description" content="Listen to {Artist Name}'s music, follow their journey, and support them directly on Musica Republica — where artists connect their entire music world in one place." />
```

**Browse/Discover Pages:**
```html
<title>Browse Independent Music — Musica Republica</title>
<meta name="description" content="Discover and preview independent artists. One Platform. Every Opportunity." />
```

---

### QA CHECKLIST — PRIORITY 20

- [ ] Homepage hero headline reads: "Connect Your Entire Music World In One Place."
- [ ] Homepage hero sub-headline includes "The Artist's Digital Headquarters"
- [ ] Homepage footer tagline is present
- [ ] Artist profile pages show platform attribution strip
- [ ] Browse Music page shows compact header with tagline
- [ ] Discover Music page shows distinct but consistent header with tagline
- [ ] Founding Artist section contains the manifesto message block
- [ ] Promoters and Investors page uses all four core messages
- [ ] Footer on every page includes the primary message
- [ ] `platformMessages.js` constants file created and imported everywhere
- [ ] Homepage meta title and description are updated
- [ ] Artist profile meta title and description are updated
- [ ] Browse/Discover meta titles and descriptions are updated
- [ ] No page uses the same visual treatment for the message twice in a row
- [ ] No message is hard-coded — all imported from constants

---

## ═══════════════════════════════════════════════
## CROSS-CUTTING REQUIREMENTS (Apply to All Three)
## ═══════════════════════════════════════════════

### PERFORMANCE

- All new pages must achieve Lighthouse Performance score ≥ 85 on mobile
- Audio files must be served from CDN with range request support (for seeking)
- The Promoters/Investors page must lazy-load images and stat animations
- No blocking JavaScript in `<head>` — use `defer` or `async`

### ACCESSIBILITY

- All audio players must have keyboard controls (Space = play/pause, Arrow keys = seek)
- All audio players must have ARIA labels: `aria-label="Preview player for {track title}"`
- The progress bar must be a proper `<input type="range">` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- The Promoters/Investors page must meet WCAG 2.1 AA contrast requirements
- All form fields must have visible labels (not just placeholder text)

### MOBILE RESPONSIVENESS

- Every component built in these three priorities must work correctly on screens 375px wide and above
- The audio player must be touch-friendly: play button minimum 44×44px touch target
- The Promoters/Investors page comparison table must be horizontally scrollable on mobile, not broken
- Platform messages must reflow gracefully on mobile — no text overflow or truncation

### ERROR STATES

Every new feature must have a defined error state. No feature should silently fail:
- Audio preview error → friendly message, not broken player
- Form submission error → specific error message per field, not generic "something went wrong"
- Page load error → proper error boundary, not blank screen

### TESTING

Before marking any priority complete:
1. Test on Chrome, Firefox, Safari (desktop)
2. Test on iOS Safari and Android Chrome (mobile)
3. Test with a slow 3G connection simulation (Chrome DevTools)
4. Test with JavaScript disabled (graceful degradation)
5. Run through QA checklist for each priority

---

## IMPLEMENTATION ORDER

Work in this sequence to minimise breaking changes:

1. **Start with Priority 20** — create `platformMessages.js` constants file first. This file is referenced by Priority 19 (the new page) and must exist before that page is built.

2. **Build Priority 19** — the Promoters/Investors page is a new standalone page. It does not touch existing functionality. Build and test it in isolation.

3. **Audit Priority 18** — run the audio system audit before touching any code. Document findings. Then fix the database layer, then the API, then the frontend component, then integrate everywhere.

4. **Apply Priority 20 messages** — after Priority 19 is live and Priority 18 is fixed, do the final pass of message placement across all existing pages. The constants file makes this fast.

5. **Final QA pass** — run all three QA checklists in sequence. Fix any failures before marking priorities complete.

---

*End of prompt. This document covers Priorities 18, 19, and 20 for Musica Republica in full production-ready detail. Every feature described here connects to the platform's core vision: one place, everything connected.*
