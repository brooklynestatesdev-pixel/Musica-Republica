# Music Video Studio architecture

## Delivery decision

The original master brief describes private cloud projects and a Postgres/FFmpeg
worker. The owner subsequently selected device-based creation without new paid
rendering/storage services. When asked which version to finish, the owner asked
for “the best”; the recommendation was to finish that existing device approach.
This document describes that implementation, **not a claim that the original
cloud-project Phase 2–3 contract has been fulfilled**.

Both `/music-video` and `/artist/dashboard/studio` use the same Studio component.
The artist dashboard exposes a desktop sidebar link and a mobile Studio tab.

## Boundaries and data flow

1. Existing NextAuth authentication identifies the caller. The read-only
   `/api/studio/device` endpoint re-reads the user role and linked artist from
   PostgreSQL, rather than trusting client role or owner fields.
2. The catalogue query selects only that artist's tracks. Selecting a song
   resolves only an internal protected blob, checks its owner and byte count,
   and returns private, uncached audio. It never fetches an arbitrary URL.
   Another artist receives 404 for the source.
3. Alternatively, the artist selects local audio. That file remains in the
   browser; it is not uploaded to the website or another provider.
4. Browser decoding validates duration, mono/stereo channel count and decoded
   memory size. A WeakMap caches prepared audio for the selected Blob.
5. Local deterministic interpretation selects supported procedural scenes and
   reports approximations/unsupported requests. Motion uses city, road and rings.
   Existing cartoon and artist-supplied lyric/artwork modes remain available.
   There is no LLM, generated footage, transcription or likeness model.
6. Four explicit rights confirmations gate encoding. They are session-only,
   **not persisted attestations or copyright clearance**.
7. The shared canvas renderer drives preview and exported frames. The preview is
   explicitly labelled a style preview, not song-synchronised. Exports use
   measured segment RMS amplitude; there is no BPM/beat/section analysis.
8. WebCodecs plus Mediabunny encode explicit frame timestamps and precisely
   trimmed audio starting at zero. AVC/AAC MP4 is preferred only when both actual
   configurations are supported; otherwise supported VP8/VP9 + Opus WebM is
   honestly named and downloaded.
9. The finished Blob is played and downloaded locally. Object URLs are revoked
   on replacement/unmount. Account changes clear source, output, artwork and
   rights state and abort pending work.

## Resource and release controls

The artist's device performs rendering; HTTP handlers never run an encoder.
Progress counts completed frames, not elapsed-time animation. Cancellation,
hidden-tab interruption, a two-minute deadline and a 60 MiB output ceiling prevent
an incomplete file being offered as successful.

`DEVICE_EXPORT_VERIFIED` records tested encoder readiness. It is not permission
to enable production. `STUDIO_ENABLED=true` is additionally required for device
API access in production or whenever a deployment marker is present. Production
defaults off. Explicit `STUDIO_ENABLED=false` also disables development access.
No activation setting was changed during this work.

## Persistence and historical code

There is no new schema or database migration. The database is used for existing
identity and catalogue reads; disposable authorized test fixtures are removed
after tests. Existing dashboard membership initialization remains unchanged.

The earlier private local worker prototype remains under `src/lib/studio`,
`scripts/studio-worker.ts`, `scripts/studio-render.ts` and
`/api/studio/[[...path]]`. Its production gate remains closed. Its workspace
files are not cloud durability, a leased Postgres queue, or the current UI's
history. It is not started automatically. See `STUDIO_DEVELOPMENT.md`.

Saved cloud projects, spec versions, job leases, persistent attestations, output
storage and authenticated server-output downloads are absent from the device
approach. They require a separately approved architecture and acceptance run,
not simply turning on the device release switch. See the existing
`STUDIO_HOSTING_RECOMMENDATION.md`; no paid resources were provisioned.
