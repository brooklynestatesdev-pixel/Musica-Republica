# Local Studio renderer benchmark

Date: 2026-11-26. Owner authorized this local test after the audit.

Follow-up: the 15/30-second, three-format repeated tests and failure cleanup results, rerun on 2026-11-29, are in `STUDIO_CAPACITY_REPORT.md`. Reproduce the full suite with `node scripts/test-studio-capacity.cjs`. Measurements below preserve the original five-second run; its limitations and production recommendations are historical, not the current owner-approved device-based delivery direction.

## Result

**PASS for this local feasibility test.** A real 5-second MP4 was rendered with Skia Canvas and FFmpeg. This is not a completed Video Studio or certification of production capacity.

| Measurement | Result |
| --- | --- |
| Resolution | 1280 × 720 |
| Frame rate / frame count | 30 fps / 150 |
| Scene workload | Gradient background, moving perspective grid, 300 glow particles, layered beat-pulsing ring and bundled-font text |
| Encoding | libx264 veryfast, CRF 23, High profile, yuv420p, 2 encoding threads, faststart |
| Audio | Locally synthesized 120 BPM pulses and tone, encoded as AAC |
| Render/encode elapsed time | 3.617 seconds |
| Effective rendering rate | 41.47 frames/second |
| Drawing time within render loop | 0.219 seconds; excludes pixel extraction, piping, encoding and setup |
| Node peak RSS | 173.76 MiB |
| FFmpeg peak RSS | 197.98 MiB |
| MP4 file size | 1,812,002 bytes |
| Video / audio / container duration | 5.000 / 5.000 / 5.000 seconds |
| A/V duration difference | 0 ms |

Memory numbers are separate process peak resident sizes, **not** a simultaneous combined or container-wide peak. Timing covers encoder startup, frame production, streaming and encode completion; font setup, WAV generation, probing and thumbnail creation are outside that interval. This was one warm-environment run, not a distribution of repeat measurements.

## Reproduce and inspect

Run `node scripts/benchmark-studio.cjs` on Linux with FFmpeg/ffprobe, the installed `@napi-rs/canvas` dependency, and the DejaVu font/licence paths named in the script. The script fails explicitly if a required font or licence is missing.

Outputs are in ignored `generated-artifacts/studio-benchmark/`:

- `musica-studio-benchmark.mp4`: real generated video.
- `thumbnail.jpg`: extracted frame at 1.5 seconds, visually inspected.
- `results.json`: raw benchmark measurements and verification summary.
- `ffprobe.json`: complete media metadata.
- `encoder.log`: FFmpeg output including its peak memory measurement.
- `synthetic-original.wav`: original generated test audio, not a third-party recording.
- `DejaVuSans.ttf` and `FONT-LICENSE.txt`: exact local test font and distribution licence.

The scene uses a seeded PRNG and frame time, not wall-clock animation randomness. The visuals respond to the same known synthetic pulse envelope used to generate the audio; **this does not implement or validate audio analysis from an artist's recording**. It does not validate a prompt interpreter.

Verification asserted exactly one H.264 stream and one AAC stream, yuv420p, 1280×720, 30 fps, 150 frames, requested duration within 100 ms, and A/V duration delta at most 40 ms. A subsequent full-file FFmpeg decode completed without errors. Container durations alone are not a perceptual synchronization test or proof of physical-device playback.

## Changes and limits

Installed `@napi-rs/canvas` 1.2.1 through the project package manager, updating the manifest and lockfile. Added a standalone benchmark script and this report. The test font is bundled only with ignored benchmark outputs; the final product still needs retained licensed font assets.

No website pages, user accounts, database schema/rows, membership/payment behavior, production hosting, storage buckets or publishing settings were changed. No paid AI API or new production service was activated. Running local compute is not a claim of zero workspace resource usage.

The current workspace has an observed 4 CPU-equivalent limit and 8 GiB memory limit; these are not production allocations. This test supports further development of a bounded 720p procedural renderer. It does not establish reliable 15–30-second rendering, 1080p support, concurrent job capacity, Safari playback, cross-user authorization, crash recovery, queue durability or output retention.

The production blockers from the audit remain: approve a continuous worker arrangement and private durable video storage with current costs before production activation. Keep the current live website and payments unchanged.
