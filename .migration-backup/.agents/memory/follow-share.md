---
name: Follow & Share system
description: Fan follow/unfollow, social sharing, and follower notifications architecture
---

## Follow system
- `follows` table: `fan_user_id UUID`, `artist_id UUID`, UNIQUE(fan_user_id, artist_id) — already in schema and migrate.ts
- `POST /api/follow` — toggles follow/unfollow, returns `{ following, followerCount }`; returns `{ loginRequired: true }` for unauthenticated users
- `GET /api/follow?artistId=X` — returns `{ followerCount, isFollowing }` (no auth required for count)
- `FollowButton` component: fetches live state on mount, handles unauthenticated → redirect to login, shows spinner during toggle

## notifyFollowers helper
- `src/lib/notifyFollowers.ts` — `notifyFollowers(artistId, type, message, relatedUrl)` — queries all follows for artistId, bulk-inserts notifications rows
- Called fire-and-forget (.catch(() => {})) from: track upload POST, artist PATCH (profile update), announcements POST

## Notification triggers
- Track uploaded: type='new_track', message='🎵 {artistName} just released "{title}" — listen now!', url=/track/{id}
- Profile updated: type='profile_update', message='✨ {artistName} updated their profile.', url=/artist/{slug}
- Announcement: type='announcement', message='📢 {artistName}: "{content…}"', url=/artist/{slug}

## Social sharing
- `ShareButtons` component: compact (row of icon buttons) and full (card with labels) modes
- Direct share: Facebook, X/Twitter, WhatsApp, LinkedIn, Telegram — all open in popup window
- Copy-only platforms (no web share URL): Instagram, TikTok — copy profile URL to clipboard, user pastes into their app
- Share text template: "🎵 Listen to {artistName} on Musica Republica — independent artists, direct to fans."

## Dashboard pages added
- `/artist/dashboard/followers` — follower count, new followers (30d), growth rate, recent followers list
- `/artist/dashboard/announcements` — post announcement (notifies followers instantly), view past announcements
- Both accessible from sidebar nav (FollowersIcon, AnnouncementIcon functions in layout.tsx)

**Why:** notifyFollowers must stay fire-and-forget in API routes — it runs after the response is returned to avoid adding latency to track uploads and profile saves.
