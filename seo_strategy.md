# SEO Strategy

## In scope
- Public marketing pages (`/`, `/about`, `/founding-artists`, `/promoters`, `/roadmap`, `/legal`, `/artist-apply`, `/ai-music`, `/discover`, `/promoters-and-investors`, `/music-video`)
- Public discovery pages (`/browse`, `/charts`)
- Public content/entity pages (`/artist/[slug]`, `/track/[id]`, `/ref/[code]`, `/coming-soon/[feature]`)

## Out of scope
- Authenticated artist dashboard routes (`/artist/dashboard/**`)
- Fan library (`/fan/library`)
- Admin routes (`/admin/**`)
- Private payment, membership, and unsubscribe/verification flows (`/payments/**`, `/artist/payment`, `/founding-artists/success`, `/unsubscribe/**`, `/verify-email`)
- Authentication and account recovery flows as ranking targets (`/login`, `/signup/**`, `/forgot-password`, `/reset-password`, `/auth/**`, `/order/confirm`)

## Target audience
- Independent music artists selling directly to fans
- Fans discovering and buying independent music
- Promoters, venues, and music-industry partners

## Primary keywords
- independent music platform
- sell music directly to fans
- artist music marketplace
- independent artist platform
- music discovery platform

## Dismissed categories
- (None yet)

## Rendering and crawler assumptions
- Public routes use Next.js App Router dynamic SSR; client components can receive server-fetched catalog data and render primary text in the initial response.
- Canonical public origin in source is `https://musicarepublica.com`.
- Search, social preview, and AI retrieval visibility are in scope; crawler access must not weaken paid-media authorization.
