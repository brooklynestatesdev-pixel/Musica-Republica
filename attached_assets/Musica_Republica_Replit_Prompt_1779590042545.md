# Musica Republica — Replit AI Implementation Prompt

---

## PROJECT OVERVIEW

Build the landing page and core site structure for **Musica Republica** — an independent music platform positioning itself not as a standard upload site, but as *the beginning of a new independent music movement*. The platform serves artists, AI musicians, fans, promoters, and venues.

The site must communicate three things immediately and powerfully:

1. **Something historic is starting** — visitors are early
2. **This is a community, not just a platform** — they belong here
3. **Action is required now** — join before the first 1,000 slots are gone

---

## BRAND POSITIONING (STRICT — DO NOT DEVIATE)

The core positioning statement to carry through every page element:

> *"An independent music republic where artists, creators, AI musicians, fans, venues, and promoters become part of the future infrastructure of music."*

**Do not** position this as a streaming service, a SoundCloud alternative, or a social network. Position it as a **movement** and an **ecosystem**.

---

## DESIGN DIRECTION

- **Aesthetic:** Dark, editorial, high-impact — think independent music zine meets manifesto. Bold typography. High contrast. A sense of urgency and cultural weight.
- **Colour Palette:** Deep black or near-black background. A single strong accent colour (electric red, gold, or stark white). No gradients. No pastel. No corporate blue.
- **Typography:** Use a strong, distinctive display font for headlines (e.g. something with weight and attitude — not Inter, not Roboto). Pair with a clean, readable body font.
- **Motion:** Subtle entrance animations on scroll. A live or animated counter for the Founding 1,000 slots. Urgency-driving micro-interactions.
- **Tone:** Bold. Direct. Revolutionary. Not corporate. Not soft.

---

## PAGES TO BUILD

### 1. HOMEPAGE (`/`)

**Hero Section**
- Full-width, immersive hero
- Primary headline (use one of the approved slogans — see below)
- Sub-headline communicating the movement concept
- Two CTAs side by side:
  - `Apply As A Founding Artist` (primary — bold, high contrast)
  - `Learn More` (secondary — ghost/outline style)
- An animated or live counter: **"X of 1,000 Founding Artist Slots Remaining"**

**Mission Statement Strip**
- Short, punchy statement: *"Not Just A Platform — A Music Republic."*
- Brief supporting paragraph explaining the vision: local-to-global artist promotion, AI music integration, fan participation, and the artist-promoter-venue ecosystem — all drawn directly from the strategy document.

**The Five Pillars Section**
Five clearly labelled blocks (grid or card layout), each with a short description. Content must come strictly from the document:

| Pillar | Description |
|---|---|
| Local-To-Global Promotion | Help local artists escape small Facebook communities and become globally discoverable |
| AI Music Integration | Openly embracing AI-generated music, human+AI collaboration, and experimental creation |
| Founding Artist Status | Exclusivity, limited early access, historical participation, and community recognition |
| Artist + Promoter Ecosystem | Artists find promoters. Promoters discover artists. Venues find performers. Fans find local scenes. |
| Fan Participation | Fan-supported journeys, VIP access, exclusive content, crowdfunding, community rewards |

**Coming Soon Sections**
- Show clearly labelled placeholder blocks for features not yet live (artist profiles, venue directory, promoter hub, merchandise, etc.)
- Each block must display: `Coming Soon — Be Part Of Building This`
- Do **not** show empty, broken, or blank pages — every unfinished area must have intentional Coming Soon treatment

**Founding Artist CTA Section**
- Bold, full-width call-to-action section
- Headline: *"The First 1,000 Will Shape The Future Of Independent Music"*
- List the Founding Artist benefits (from the document, verbatim in intent):
  - Lifetime Founder Badge
  - Enhanced Visibility
  - Priority Placement
  - Reduced Future Fees
  - Early Access Tools
  - Recognition As Platform Pioneers
- CTA button: `Secure Your Founding Artist Spot`

**Activity / Community Strip**
- Show visible platform activity (can be placeholder/dummy at launch): recent artist signups, recent tracks added, community growth indicator
- Purpose: make the homepage feel *alive*, not empty

---

### 2. FOUNDING ARTIST APPLICATION PAGE (`/founding-artists`)

- Headline: *"Join The First 1,000 Founding Artists"*
- Short positioning paragraph explaining the significance of early membership
- Slot counter: animated, prominent
- Application form with fields:
  - Artist / Band Name
  - Genre(s)
  - Location
  - Music Type (Human / AI / Human+AI Collaboration)
  - Short Bio or Description
  - Links (existing music, social, website — optional)
  - Email Address
  - Checkbox: I understand this is an early-access founding application
- Submit CTA: `Apply For Founding Status`
- **Legal note beneath the form (mandatory):** *"Musica Republica is a creator-first ecosystem. Founding status grants community participation and early access benefits. No specific financial returns are promised or implied."*

---

### 3. DEVELOPMENT ROADMAP PAGE (`/roadmap`)

- Headline: *"Where We Are Going — Built Openly, Built With You"*
- A visual timeline or phased list showing the platform's development stages
- Phases must reflect what the document describes (do not invent features outside the document):
  - **Phase 1 — Launch:** Founding Artist signups, homepage activity, artist application forms, Coming Soon notices
  - **Phase 2 — Artist Tools:** Artist profiles, music uploads, global discoverability features
  - **Phase 3 — Ecosystem:** Promoter hub, venue discovery, fan participation tools
  - **Phase 4 — Expansion:** Crowdfunding, merchandise, VIP fan access, community rewards
- Each phase should show status clearly: `In Progress`, `Coming Soon`, `Planned`
- Closing statement: *"We are building this with the first 1,000. Your presence shapes what comes next."*

---

### 4. ABOUT PAGE (`/about`)

- Headline: *"The Beginning Of A New Independent Music Movement"*
- Written in movement language — not corporate language
- Must convey:
  - Why independent music needs a new kind of home
  - What Musica Republica is (the republic concept — artists, fans, promoters, venues, AI musicians all united)
  - Why now matters — being early is historically significant
  - What the platform will become across artist, fan, promoter, and venue dimensions
- Close with CTA to the Founding Artist application

---

### 5. NAVIGATION

Persistent top navigation with:
- Logo / Wordmark: **MUSICA REPUBLICA**
- Nav links: `Home` | `Founding Artists` | `Roadmap` | `About`
- Persistent CTA button in nav: `Join The First 1,000`

---

## APPROVED SLOGANS (USE THESE — DO NOT INVENT NEW ONES)

Only use slogans from this approved list drawn from the strategic document:

- *"Not Just A Platform — A Music Republic."*
- *"The Future Of Independent Music Starts Here."*
- *"Join The First 1,000 Founding Artists."*
- *"Where Independent Music Becomes Global."*
- *"Built For Artists. Built For The Future."*
- *"The Revolution Starts With The First 1,000."*
- *"More Than Streaming — A Music Ecosystem."*
- *"Artists. Fans. Promoters. Venues. United."*
- *"Be Early. Be Seen. Be Part Of History."*
- *"A New Home For Independent And AI Music."*

---

## TECHNICAL REQUIREMENTS

- **Framework:** React (preferred) or plain HTML/CSS/JS — whichever Replit supports cleanly for this project scope
- **Routing:** React Router or equivalent for multi-page navigation
- **Form handling:** Basic controlled form with validation; store submissions to local state or a simple backend endpoint if available
- **Responsive:** Fully mobile-responsive across all pages
- **Performance:** Fast load — no heavy libraries unless necessary
- **Accessibility:** Semantic HTML, proper heading hierarchy, accessible form labels

---

## WHAT MUST NOT APPEAR ON THIS SITE

- Empty or broken pages — every page must have content or a clear Coming Soon notice
- Promises of financial returns or investment language — use only the approved positioning: *"creator-first ecosystem," "community participation," "future ecosystem rewards," "artist-first platform structure"*
- Generic streaming platform language (do not compare to Spotify, SoundCloud, etc.)
- Features or concepts not described in this document

---

## SUMMARY DIRECTIVE

Every design and copy decision should make the visitor feel one of the following:

> *"I am joining early."*
> *"I am becoming part of something historic."*
> *"I am helping shape the future of independent music."*
> *"I may benefit significantly from being here first."*

Build with that emotional intention as the north star.

---

*Prepared for Musica Republica Development — Based on Strategic Document dated 22 May 2026*
