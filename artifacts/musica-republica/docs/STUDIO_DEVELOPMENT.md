# Music Video Studio — working development version

> Historical server-worker prototype. The owner subsequently chose a device-based approach without new paid rendering/storage services. See `STUDIO_DEVICE.md` for the current implementation and unresolved release checks. The worker described below is no longer started automatically.

## What now works

Visit `/music-video` in the running development preview. It is linked from the main navigation. Existing artist accounts can sign in and use the Studio; anonymous visitors see an honest explainer and a sign-in link. Artists can also open `/artist/dashboard/studio` from the dashboard sidebar.

The development flow supports:

- Selecting an owned protected catalogue recording or streaming an authorized audio upload (MP3, WAV, M4A/AAC, FLAC, OGG; 30 MiB cap; one audio stream; 15 seconds to 15 minutes).
- Choosing the segment start and a 15-, 20- or 30-second clip in landscape, portrait or square.
- Local rule-based prompt interpretation with three scene families, supported/approximated/unsupported reporting and four persisted rights confirmations.
- A separate worker and renderer child producing genuine 720p-class H.264 High/yuv420p/AAC MP4s, with loudness-reactive visuals from decoded audio, real frame progress and post-encode verification.
- Authenticated output playback, seeking/ranges, download and thumbnail delivery.
- Private saved project lists, cancellation, one manual retry, soft deletion and visibility across fresh sign-ins.

No paid AI API is used. No existing payment, membership, referral, founder or original music records are changed by Studio requests.

## Run and disable

The `Start application` workflow runs the website as before. The additional **Studio development worker** workflow runs `npm run studio:worker` (equivalently its configured Node command).

On local worker start, a marker is created under `.local/studio-dev/enabled`. API access requires this marker, a non-production process and no deployment marker. Production is rejected regardless of the marker. `.local/studio-dev/` is excluded from both Git and deployment.

To disable development access, stop the Studio development worker and remove only the `enabled` marker; retain other project files. No database restoration is needed for this version because no Studio database migrations were run. Reverting code changes is separate from restoring any data.

The renderer is not launched inside an HTTP handler. The worker polls the local queue once per second, runs one render globally at a time and enforces a two-minute render timeout by terminating the renderer's process group, including FFmpeg. The renderer has a 512 MiB V8 heap limit; this is **not** a total native-memory/container limit.

## Development storage and security boundary

Projects, source copies, attestations, output metadata, images and videos live under private `.local/studio-dev/`. Files are served only through authenticated ownership-checked endpoints, never public URLs. Access uses the existing session user id and a database role lookup, not client-supplied owner/role fields.

This is private local **development storage**, not durable production storage. It is not App Storage and is not a Postgres job queue. Workspace deletion or loss can remove these projects; restarting just the web server or signing out does not intentionally remove them. Do not promise production retention.

Original tracks are selected through an ownership-scoped query. Only existing internal protected blob sources are accepted; arbitrary external URLs are not fetched. Studio upload files have generated keys, server-inspected signatures and ffprobe validation; multipart file limits are enforced while streaming. Failed uploads are removed.

Project creation uses a short owner mutation lock and permits one active project per artist. Limits are 10 projects per UTC day and 12 uploaded assets per artist. Deleted projects still count toward the day's create quota. The existing per-process request limiter is an additional best-effort control, not distributed rate limiting. Output/asset disk use is not a production billing or quota implementation.

Worker startup marks interrupted jobs failed with a retry message. A local lock prevents two development workers from claiming the same queue. This is not a leased, distributed queue, an automatic-retry system or a guarantee under hard container/OOM death. Do not run multiple replicas of this development backend.

## Preview and rendering limits

The canvas is explicitly a **style preview, not song-synchronised**. Final MP4 intensity follows measured RMS loudness from the chosen audio segment. This version does not perform the master brief's beat, BPM, spectral-band or section analysis, highest-energy segment suggestion or waveform picking.

The prompt interpreter is deterministic local vocabulary/rules, not an LLM. It chooses one of city, sunset road or rings/particles plus a palette. Unsupported people, dancers and lip-sync are reported honestly. Basic prompt filtering is not comprehensive semantic moderation; public production use needs stronger abuse review and controls. It does not create real footage or clear copyrights.

Image/lyrics/logo uploads, scene timelines and version undo, partial regeneration, monthly usage accounting, advanced camera movements, production storage, Postgres leased jobs and production activation are **not implemented**. The original Phase 2–3 contract is therefore not fully complete; this is the working development creation flow the owner requested while infrastructure approval remains outstanding. Phases 4–6 remain unapproved.

Fonts use locally available DejaVu Sans in the renderer with its distribution licence copied into the private development directory. Browser rendering can differ due to fonts and native canvas implementation.

## Checks and reproduction

Run `npm run test:studio` with the website and development worker running. The suite:

- Uses newly created disposable `.invalid` artist/fan accounts and normal credential login, not auth bypasses.
- Checks anonymous/fan denial, source ownership, rights requirements, invalid audio/segments, cross-artist private resources, real worker output, range responses, downloads, new-session persistence, cancellation and soft deletion.
- Uses Chromium to exercise the actual visible upload → interpretation → rights → Generate flow and waits for a genuine downloadable output. It also decodes/advances generated MP4 playback and checks desktop/390px widths.
- Removes only its own accounts, catalogue fixture and Studio files after the run.

Generated screenshots stay under ignored `generated-artifacts/`. Physical Safari/iPhone playback, production resource capacity, multi-replica queue recovery, whole-container failure and production data/storage were not tested. No publishing or new paid infrastructure was activated.

Latest verification: 36 Studio checks passed, including the real visible form-to-video journey; the existing 75 account/payment/media regression checks passed; TypeScript and the production build passed. Production/deployment gate tests rejected access even with the local enable marker present. Existing non-fatal framework configuration warnings remain outside this change.
