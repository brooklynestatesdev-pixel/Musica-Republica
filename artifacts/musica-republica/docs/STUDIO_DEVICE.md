# Device-based Music Video Studio

## Production design

The owner chose device-based video creation to avoid additional paid rendering and storage services. The existing website remains on its existing hosting; normal website hosting/data-transfer charges still apply. No new paid service or production hosting change is required.

The public `/music-video` page and `/artist/dashboard/studio` use the same device Studio. Artists sign in through the existing login, select an owned catalogue song or a local audio file, choose a visual style, clip and frame shape, confirm four rights statements, encode, preview and download. Motion uses the interpreted prompt; the prepared cartoon and lyric styles can be used without a prompt.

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
- The canvas is a style preview, not a song preview. Actual export visuals respond to the selected audio's measured amplitude. Motion interprets abstract scenes, Lyrics uses a palette, and Cartoon follows the limited instructions below. None produces unrestricted AI footage or a real-person likeness.

## 2D visual styles

- **Motion:** the original procedural rings/city/road scenes, unchanged as the default.
- **Cartoon:** reusable illustrated performers controlled by a limited English prompt grammar. Supports nine shirt colours; guitar playing, singing into a microphone, dancing, waving, walking or jumping; stage/city/sunset/forest/beach; day/night except sunset; one or two performers sharing the same outfit and action. Forest and beach have layered scenery and animated leaves/surf. Characters have articulated poses and additional facial/hair/clothing detail. Prompt setting overrides the default selector. Blank prompts show explicit defaults: one blue-shirted guitarist in the selected setting (city defaults to night). Lyrics are optional.
- For example: `A person wearing a white shirt walking in a forest, then jumping on a beach, then waving in a city at night, slow zoom in`. Supports up to three evenly timed shots separated by `then`, with fixed camera, `slow zoom in` or `slow camera pan` applied to each shot. Later shots inherit the prior outfit, action and performer count unless explicitly changed; a new setting uses default lighting. Shot cuts have a brief dip-to-dark, while titles and lyrics remain stable. The UI shows each shot's timing and resolved details.
- The same parsed parameters drive preview and download. Any unknown words, conflicting details or negative instructions block creation; the preview stops instead of showing a misleading approximation. Non-empty prompts must be checked before export, and the encoder independently revalidates the original prompt. Named people, additional props, unsupported clothing/actions, more than three shots, unsupported camera moves and arbitrary stories are not supported. Singing is an illustrated action, not voice or phoneme lip sync.
- **Lyrics:** artist-supplied text with animated entry, wrapping and line progress, optionally over a locally selected artwork background with gentle pan/zoom. Without artwork, the background uses the chosen palette.
- Lyrics allow 2,000 characters, at most 24 non-empty lines, each up to 120 Unicode code points. Each line gets an equal share of the selected clip; this is not transcription, beat detection, manual timestamp editing or word-perfect singing sync.
- Artwork accepts genuine JPEG/PNG/WebP raster files up to 5 MiB, 16 megapixels and 8,192 pixels per side. MIME and file signatures are checked before decoding; decoded dimensions are checked before a bounded canvas copy (longest side 1,280 pixels). No SVG, GIF, remote URL, output upload or saved cloud history.
- Mode/prompt/lyric/artwork changes discard the old output preview. Inputs are locked during rendering; account changes invalidate pending local image reads and clear selected content. Rights confirmation includes lyrics and artwork.

## Timing issue resolved

The earlier MediaRecorder approach produced a valid file with a 0.85–1.55-second silent lead-in. Scheduling changes did not reliably remove browser capture-clock differences. It was replaced rather than weakening the quality check.

The timestamped encoder produced 15/20/30-second WebM files with approximately 20 ms of normal audio-container padding. The first encoded audio packet was −7 ms (Opus priming), not a one-second delay. Checks require the first audio packet within 150 ms, video duration within 100 ms, and audio/video ends within 100 ms. Full decoding and audible PCM are checked separately.

`DEVICE_EXPORT_VERIFIED` records tested encoder readiness; it does not by itself enable production. Production or deployment-marked instances additionally require exact `STUDIO_ENABLED=true` after explicit owner approval. The default is off. `STUDIO_ENABLED=false` also disables development. No production activation or publishing was performed in the completion pass. See `STUDIO_OPERATIONS.md`.

## Verification

The final completion pass added the missing mobile dashboard tab, prevented floating launchers covering it, and passed **84 authenticated/device checks**, **169 visual/parser checks**, and **8 release/interpreter checks**. Login, account/media, Tide, founder-copy, membership/trial/referral and credit suites passed, as did TypeScript and a production build. The compiled production-mode endpoint returned 503 with the default-off gate. Current measured WebM A/V end deltas were 13ms. See `STUDIO_IMPLEMENTATION_REPORT.md` for exact files, results and the explicit differences from the original cloud-project contract.

The earlier 2D release passed its production build, 28 visual/validation checks and 77 authenticated device checks against that compiled server. The prompt-controlled cartoon update additionally passed **72 parser/actual-frame checks**, the original 28 visual checks, TypeScript, a production build, and **31 targeted authenticated device checks** in development. The targeted flow downloaded a genuine 15-second white-shirt/dancing video, verified the shirt pixels in the encoded file, checked audible audio, timestamps and full media decoding, and checked unsupported instructions and mobile layout. These results do not mean the owner has published the changes.

The richer cartoon/storyboard update passed **162 deterministic visual checks** (including 62 new shot/camera/background checks) and **32 targeted authenticated device checks**. An actual 15-second WebM contained the requested forest/walking → beach/jumping → city-night/waving sequence with a white shirt, zoom, audible audio, aligned stream timing and successful full decode/playback. Exported shot frames and signed-in desktop/phone storyboard screenshots were inspected. The renderer also passed a production build; the final fractional-time label adjustment was separately type-checked.

The subsequent character/interface polish passed **169 deterministic visual checks** and **32 authenticated device checks**, plus TypeScript and a production build. Characters now have shaded faces, ears and necks, eye highlights, deterministic staggered blinks, breathing and head movement. Background lighting and drifting light specks are drawn behind the performers, keeping exact requested shirt colours intact; ground shadows no longer cover the legs. The interface uses a focused prompt editor and numbered, timed storyboard cards, with responsive phone/laptop layouts and reduced-motion CSS transitions. The genuine 15-second download was decoded and played, its white shirt and three changing shots were checked, and signed-in phone/desktop screenshots were inspected. These are richer procedural illustrations, not unrestricted AI footage, and do not add paid services. Evidence: `polish-visual-checks.log`, `polish-browser-checks.log`, `polish-build.log` and the refreshed `Free-cartoon-story.webm` under the ignored evidence directory.

Build/start scripts explicitly select production mode so inherited development environment settings cannot change the publishing build or runtime. Development still uses `npm run dev`.

`npm run test:studio` runs the visual/validation suite and normal credential login with disposable `.invalid` accounts and synthetic audio. It covers artist ownership/privacy, rights, local-file and catalogue selection, cancellation, real downloads, landscape/portrait/square, 15/20/30-second timestamps, full media decode, audible source, browser playback, desktop/phone widths, reload clearing session-only output, WebM fallback, no Studio upload/render requests, background interruption and unsupported browsers. The visual suite checks animation, active lyric boundaries, actual artwork pixels and safe wrapping. Browser tests cover blank-prompt cartoons, lyric validation, invalid artwork, replacement/removal and stale-output clearing.

`npm run test:studio -- --unsupported-only` is a quicker capability/error-path check. The browser's Page domain must be enabled before installing new-document capability overrides; the test explicitly verifies the encoder really is unavailable instead of assuming injection worked.

`npm run test:studio:visuals` also runs `scripts/test-cartoon-direction.ts` and `scripts/test-cartoon-sequence.ts` (all shirt colours and performer counts at all three export sizes, supported actions, day/night, exact shot order/timing, camera transforms, conflicts and unsupported requests). `node -r esbuild-register scripts/test-studio-device.ts --cartoon-only` runs the targeted prompt/download flow with disposable accounts. Evidence includes `prompt-white-shirt-export.png`, `story-export-shot-1.png` through `story-export-shot-3.png` and phone/desktop prompt-control screenshots. Download checks wait for the completed local blob copy, not just initial file-path creation.

The tests remove their own database fixtures and leave evidence only under ignored `generated-artifacts/device-studio/`. No real checkout is opened.

Physical iPhone/Safari and MP4 hardware exports have not been verified in this environment. Tested browser exports were WebM in Chromium; capability checks and honest unsupported messages remain in place for other devices. Do not promise universal iOS support or universal MP4.

The original advanced Studio roadmap is not fully implemented: no logo editor, scene timeline, cloud project history, paid worker, native app update, advanced beat/BPM detection, full-song generation or automatic publishing. `STUDIO_DEVELOPMENT.md` is historical documentation of the superseded server-worker prototype.
