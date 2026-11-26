# Longer video rendering tests

Date: 2026-11-26. Owner requested that these tests be performed directly in this chat rather than waiting for background-task availability.

## Results

**PASS: 12 actual renders, 2 intentional failure/cleanup cases and 4 invalid-configuration checks.** Each format/duration was rendered twice in a separate Node process, sequentially, using the existing local benchmark scene. These are development measurements, not production capacity guarantees.

| Format | Dimensions | Clip length | Measured render times | Effective FPS range |
| --- | --- | --- | --- | --- |
| Landscape | 1280×720 | 15s | 13.08s, 4.65s | 34.4–96.8 |
| Portrait | 720×1280 | 15s | 4.73s, 4.38s | 95.2–102.7 |
| Square | 720×720 | 15s | 3.10s, 3.11s | 144.8–145.1 |
| Landscape | 1280×720 | 30s | 8.94s, 8.77s | 100.6–102.7 |
| Portrait | 720×1280 | 30s | 8.83s, 7.93s | 101.9–113.6 |
| Square | 720×720 | 30s | 5.76s, 5.63s | 156.1–160.0 |

The first landscape run was substantially slower. No cause was established; report the measured variability rather than promising the fastest rate. This did not involve parallel renders or testing other website traffic under load.

## Verification and resources

- All 12 outputs contained exactly one H.264 video and one AAC audio stream, yuv420p, 30 fps, and 450 or 900 frames at the requested dimensions.
- Requested duration and audio/video durations matched; all measured A/V duration deltas were 0 ms.
- Each file passed a complete FFmpeg decode with no reported errors.
- Node process peak RSS ranged from 161.30 to 205.04 MiB; encoder peak RSS ranged from 120.70 to 244.97 MiB. These are individual process peaks, not simultaneous combined or container peaks.
- Temporary WAV size was 1,440,044 bytes for 15s and 2,880,044 bytes for 30s. Frames were streamed directly; no raw frame files were written. This scratch measurement describes the single known file, not a sampled filesystem/OS cache peak.
- MP4 sizes were approximately 4.17–5.38 MB for 15s and 7.88–10.14 MB for 30s. Final outputs/font copies/diagnostics are retained separately from scratch and use additional disk.
- Per-run scratch directories were absent after every successful render and both injected failures.
- A deliberately unavailable encoder caused a real nonzero FFmpeg exit and removal of partial output. A 1ms deadline killed the encoder, rejected the render and removed temporary audio and partial output.
- Invalid duration, aspect ratio, output name traversal and zero timeout were rejected.
- One development homepage request during the tests returned HTTP 200 in 0.80s. This is only a spot check, not a responsiveness or concurrency benchmark.
- A portrait thumbnail was visually inspected. No physical-device, Safari or browser MP4-playback test was performed in this pass; decoding is not equivalent to that coverage.

## Reproduce

Run `node scripts/test-studio-capacity.cjs`.

It runs the benchmark twice for each of the six format/duration combinations and then verifies encoder failure and timeout cleanup. Inputs are a seeded procedural scene with gradients, 300 glow particles, grid, ring and titles, plus original synthetic 120 BPM audio. Beat response uses the known synthetic envelope; audio analysis from arbitrary uploaded music is not implemented or certified by this test.

Per-run media, ffprobe evidence, logs and measurements are stored in ignored `generated-artifacts/studio-benchmark/<run-name>/`. Combined results are in `capacity-results.json`. Failures exit nonzero; this suite is not invoked during web requests.

Example single run:

`node scripts/benchmark-studio.cjs --duration=30 --aspect=portrait --name=portrait-manual`

Font availability and licensing requirements remain those in `STUDIO_BENCHMARK.md`. New runs use temporary audio and clean it after completion; the original five-second benchmark's earlier output files are historical.

## Boundaries and next prerequisite

Only standalone benchmark/test scripts and documentation changed. No application route, database, payment, production hosting setting or new service was changed; nothing was published.

This provides stronger evidence that the simple 720p procedural scene is feasible locally for 15–30-second outputs. It does not implement the Studio UI, prompt interpreter, general audio analysis, private project storage, leased worker queue, cross-user security, global quotas or whole-process-crash recovery. More complex scenes may cost substantially more.

The separately accepted hosting/storage review remains necessary. Its recommendation must not be treated as permission to provision paid capacity or publish. Keep production Studio activation disabled until the owner approves the actual arrangement.
