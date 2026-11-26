# Device-based Music Video Studio

## Production design

The owner chose device-based video creation to avoid additional paid rendering and storage services. The existing website remains on its existing hosting; normal website hosting/data-transfer charges still apply. No new paid service or production hosting change is required.

The public `/music-video` page and `/artist/dashboard/studio` use the same device Studio. Artists sign in through the existing login, select an owned catalogue song or a local audio file, choose the clip and frame shape, interpret the prompt, confirm four rights statements, encode, preview and download.

Local files are never uploaded. The read-only `/api/studio/device` endpoint returns the signed-in artist's catalogue and, on explicit selection, an owned protected source. It does not change accounts, memberships, founders, referrals or payments. It rejects external source URLs, cross-artist access and sources above 30 MiB.

The obsolete automatic development worker was removed. Existing prototype files and benchmark code were retained, not deleted. The legacy server-worker endpoints still reject production; enabling the device version does not enable those endpoints.

## Encoding and resource limits

- Local WebCodecs encoders and the open-source Mediabunny muxer create the file in browser memory. There is no paid API, server rendering, output upload or permanent cloud history.
- Input: mono/stereo audio, 15 seconds–5 minutes, up to 30 MiB. A decoded-PCM check limits device memory; source preparation happens locally. Only the selected segment is copied into the export buffer.
- Output: 15, 20 or 30 seconds at 30 fps. Landscape 1280×720, portrait 720×1280, square 720×720.
- Prefer AVC/AAC MP4 only if both encoders support the actual dimensions/audio configuration. Otherwise use supported VP8/VP9 + Opus WebM; show the real format and correct filename extension. Capability failure is an explicit error, never a paid or silent fallback.
- Both tracks start at timestamp zero, with explicit `frameIndex / 30` video timestamps and an audio buffer containing precisely the selected segment. Progress counts actual encoded frames, not a timer.
- Encoding respects backpressure and periodically yields to keep the UI/cancellation responsive. Encoders are cancelled on abort, hidden tab or a two-minute deadline. Output is capped at 60 MiB; no partial download is offered.
- Unsupported browsers receive an explanation. Device speed, memory and available codecs vary. Keep the tab visible and device awake; download before leaving.
- The canvas is a style preview, not a song preview. Actual export visuals respond to the selected audio's measured amplitude. The local prompt interpreter produces stylised procedural graphics, not people or realistic AI footage.

## Timing issue resolved

The earlier MediaRecorder approach produced a valid file with a 0.85–1.55-second silent lead-in. Scheduling changes did not reliably remove browser capture-clock differences. It was replaced rather than weakening the quality check.

The timestamped encoder produced 15/20/30-second WebM files with approximately 20 ms of normal audio-container padding. The first encoded audio packet was −7 ms (Opus priming), not a one-second delay. Checks require the first audio packet within 150 ms, video duration within 100 ms, and audio/video ends within 100 ms. Full decoding and audible PCM are checked separately.

`DEVICE_EXPORT_VERIFIED` enables the device API in production. It does not publish the project; the owner must publish the verified changes through Replit.

## Verification

The production build completed successfully. Against that compiled production server (using disposable development-database fixtures), all **52 device Studio checks** and the existing **75 account/payment/media regression checks** passed. This verifies the production enablement path, not just development-mode behavior. It does not mean the owner has published the changes.

Build/start scripts explicitly select production mode so inherited development environment settings cannot change the publishing build or runtime. Development still uses `npm run dev`.

`npm run test:studio` exercises normal credential login with disposable `.invalid` accounts and synthetic audio. It covers artist ownership/privacy, rights, local-file and catalogue selection, cancellation, real downloads, landscape/portrait/square, 15/20/30-second timestamps, full media decode, audible source, browser playback, desktop/phone widths, reload clearing session-only output, WebM fallback, no Studio upload/render requests, background interruption and unsupported browsers.

`npm run test:studio -- --unsupported-only` is a quicker capability/error-path check. The browser's Page domain must be enabled before installing new-document capability overrides; the test explicitly verifies the encoder really is unavailable instead of assuming injection worked.

The tests remove their own database fixtures and leave evidence only under ignored `generated-artifacts/device-studio/`. No real checkout is opened.

Physical iPhone/Safari and MP4 hardware exports have not been verified in this environment. Tested browser exports were WebM in Chromium; capability checks and honest unsupported messages remain in place for other devices. Do not promise universal iOS support or universal MP4.

The original advanced Studio roadmap is not fully implemented: no uploaded artwork/lyrics/logo editor, scene timeline, cloud project history, paid worker, native app update, advanced beat/BPM detection or automatic publishing. `STUDIO_DEVELOPMENT.md` is historical documentation of the superseded server-worker prototype.
