# Longer video rendering tests

Latest run: 2026-11-29. Supersedes the earlier 2026-11-26 measurements; the original five-second test remains in `STUDIO_BENCHMARK.md`.

## Results

**PASS: 12 actual renders, 3 intentional failure/cleanup cases and 4 invalid-configuration checks.** Each format/duration was rendered twice in a separate Node process, sequentially, using the existing local benchmark scene. These are development measurements, not production capacity guarantees.

| Format | Dimensions | Clip length | Measured render times | Effective FPS range |
| --- | --- | --- | --- | --- |
| Landscape | 1280×720 | 15s | 5.66s, 5.99s | 75.2–79.4 |
| Portrait | 720×1280 | 15s | 5.28s, 5.45s | 82.6–85.3 |
| Square | 720×720 | 15s | 3.92s, 3.88s | 114.7–115.9 |
| Landscape | 1280×720 | 30s | 9.36s, 9.83s | 91.6–96.2 |
| Portrait | 720×1280 | 30s | 9.20s, 9.33s | 96.4–97.8 |
| Square | 720×720 | 30s | 7.11s, 7.11s | 126.6–126.7 |

Timing above covers encoder startup, frame production, streaming and encode completion, not audio/font setup or verification. Total setup-through-verification time was 5.71–14.12s; the separate strict decode step took 0.51–1.35s. These totals exclude the small final report writes and cleanup. Two repeats are not a latency percentile estimate or a sustained soak test. This did not involve parallel renders or testing other website traffic under load.

Environment: Node v20.20.0, `@napi-rs/canvas` 1.2.1, FFmpeg/ffprobe 7.1.1 on Linux. Observed cgroup limits were 4 CPU-equivalents and 8 GiB memory; these are workspace limits, not production allocations. Encoder settings remain libx264 veryfast, CRF 23, High profile, yuv420p, two encoding threads and AAC 192 kbps.

## Verification and resources

- All 12 outputs contained exactly one H.264 High video and one AAC audio stream, yuv420p, 30 fps, and 450 or 900 frames at the requested dimensions. `ffprobe -count_frames` independently decoded and counted the video frames, matching the container's frame count.
- Requested duration and audio/video durations matched; all measured A/V duration deltas were 0 ms.
- Each file passed a complete FFmpeg decode of explicitly mapped video and audio with `-xerror -err_detect explode` and no reported errors.
- Node process peak RSS ranged from 160.10 to 228.43 MiB; encoder peak RSS ranged from 132.06 to 241.62 MiB. These are individual process peaks, not simultaneous combined or container peaks. Node RSS is read after verification; encoder RSS comes from FFmpeg's benchmark log and must be present and positive.
- Temporary WAV size measured with filesystem `stat` was 1,440,044 bytes for 15s and 2,880,044 bytes for 30s. Frames were streamed directly; no raw frame files were written. This scratch measurement describes the exact logical size of the sole scratch file, not allocated disk blocks or a sampled filesystem/OS cache peak.
- MP4 sizes were approximately 4.17–5.38 MB for 15s and 7.88–10.14 MB for 30s. Final outputs/font copies/diagnostics are retained separately from scratch and use additional disk.
- Per-run scratch directories were absent after every successful render and all three injected failures.
- A deliberately unavailable encoder caused a real nonzero FFmpeg exit. A midstream SIGKILL after 30 written frames left a real 48-byte partial MP4, which was then removed. A 1ms deadline killed the encoder and rejected the render. All three cases removed temporary audio and output; the harness checked that the encoder had closed and its PID no longer existed.
- Failure runs were seeded with stale MP4, thumbnail, ffprobe and success-result files. None remained after failure. Failure diagnostics and encoder logs are deliberately retained; scratch and media are not. A suite watchdog kills the benchmark's process group if it hangs and fails the check rather than claiming cleanup passed.
- Invalid duration, aspect ratio, output name traversal and zero timeout were rejected.
- A portrait thumbnail was visually inspected. No physical-device, Safari or browser MP4-playback test was performed in this pass; decoding is not equivalent to that coverage.

## Reproduce

Run `node scripts/test-studio-capacity.cjs`.

It runs the benchmark twice for each of the six format/duration combinations and then verifies encoder-startup failure, encoder-midstream failure, timeout cleanup and invalid configuration rejection. Inputs are a seeded procedural scene with gradients, 300 glow particles, grid, ring and titles, plus original synthetic 120 BPM audio. Beat response uses the known synthetic envelope; audio analysis from arbitrary uploaded music is not implemented or certified by this test.

Per-run media, ffprobe evidence, logs and measurements are stored in ignored `generated-artifacts/studio-benchmark/<run-name>/`. Failures retain `failure.json` with exit/signal, frame progress, partial size and encoder-close evidence. Combined results are in `capacity-results.json`; a new suite removes the previous combined report first and only writes it again after all checks pass. Failures exit nonzero; this suite is not invoked during web requests. Reusing a run name replaces its generated results; do not run suites concurrently. Both `.gitignore` and `.replitignore` exclude `generated-artifacts`.

Example single run:

`node scripts/benchmark-studio.cjs --duration=30 --aspect=portrait --name=portrait-manual`

Font availability and licensing requirements remain those in `STUDIO_BENCHMARK.md`. New runs use temporary audio and clean it after completion; the original five-second benchmark's earlier output files are historical.

## Boundaries and next prerequisite

Only standalone benchmark/test scripts and documentation changed. No application route, database, payment, production hosting setting or new service was changed; nothing was published.

This provides stronger evidence that the simple 720p procedural scene is feasible locally for 15–30-second outputs. It does not implement the Studio UI, prompt interpreter, general audio analysis, private project storage, leased worker queue, cross-user security, global quotas or whole-process-crash recovery. More complex scenes may cost substantially more.

The current owner direction is device-based creation without new paid rendering/storage services. This native Node/FFmpeg benchmark is isolated evidence for its procedural workload, **not validation of browser/device export** or permission to change the live Studio. Browser encoding, source-audio timing and physical-device reliability require their own checks. The separately queued hosting/storage review must respect that direction and is not permission to provision paid capacity or publish.
