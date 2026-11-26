# Device-based Studio — implementation and current release blocker

The owner chose device-based video creation to avoid additional paid rendering and storage services. Existing normal website hosting/data transfer charges still apply. No production hosting change, new storage service or publication was performed.

## Implemented

- The existing Studio routes now have a local-file/browser-rendering workflow, rather than a server upload/render queue.
- Local files stay in the browser. No Studio mutation request or output upload is made by this flow.
- The read-only `/api/studio/device` endpoint uses the authenticated database role and owned artist record to list songs and retrieve an owned protected source. It rejects external source URLs, other artists' tracks and sources over 30 MiB.
- Browser support detection, local prompt interpretation, four rights confirmations, source/segment validation, cancellation, progress, current-session preview and format-labelled direct downloads are wired up.
- Sources are limited to 15 seconds–5 minutes and 30 MiB, with a decoded-audio memory check, to bound device work. Clips are 15, 20 or 30 seconds. MP4 is used only if the browser advertises it; WebM is the fallback.
- The obsolete automatically running development worker was removed. Its benchmark and prototype code remain for reference; existing private prototype files were not deleted.

## Not ready for publication

`DEVICE_EXPORT_VERIFIED` is false. The device endpoint rejects production/deployment requests while this release gate remains false. Development UI prominently warns that export timing verification is incomplete.

The new real browser suite successfully checked normal fixture login, anonymous/fan restrictions, catalogue privacy, cross-artist source denial, exact owned-source retrieval, desktop overflow, the rights gate, cancellation, editing lock, actual download and landscape dimensions with audio/video streams.

**The timing check failed repeatedly.** A nominal 15-second WebM export had an initial audio packet around 0.85–1.55 seconds, while its video began at zero; the output was correspondingly longer than selected. The most recent inspected output began audio at 1.552 seconds and ended near 16.57 seconds. Audio/video end alignment alone therefore is not adequate proof of a correct clip.

Attempts included starting capture after media-element playback, switching to a scheduled AudioBufferSource with a suspended decoding context, and preparing decoded audio before opening a fresh recording context. These have not yet resolved the observed browser timestamp lead-in. Do not weaken the check to call this passed.

The remainder of the suite—portrait/square, 20/30-second output, full decode/audible-source verification, WebM fallback, phone layout, background interruption and unsupported-browser cases—has been written but has **not completed**, because the suite stops at the first failed export timing assertion. MP4 and physical iPhone/Safari compatibility have not been verified.

Run `npm run test:studio` with the website running to reproduce. It uses disposable `.invalid` accounts, synthetic sine-wave source audio and normal credential login; it removes only its own database fixtures afterward. Generated test outputs remain in ignored `generated-artifacts/device-studio/`. No real payments are opened.

Do not publish or enable the production release gate until the timing issue and the remaining checks pass. `docs/STUDIO_DEVELOPMENT.md` describes the superseded local server-worker prototype, not acceptance of this new device exporter.
