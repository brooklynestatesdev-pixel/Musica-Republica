# Artist video hosting and storage recommendation

Reviewed: **2026-11-29**. Decision paper only; no infrastructure approval is implied.

## Recommendation

**Keep the existing Autoscale website and the owner-approved device-based Studio. Do not buy a rendering worker or cloud video storage now.** This adds **$0/month in worker and exported-video storage services**, not zero total website cost. Artists must keep the tab visible, use a supported device/browser and download before leaving; there is no permanent online video history or guaranteed MP4 support.

If the owner later requires unattended server MP4 creation or cloud history, the preferred conditional design is **the existing Autoscale web app plus a separate Replit project with a dedicated Reserved VM worker**, with **private App Storage owned by the web project** and an authenticated web gateway between them. Budget roughly **$61/month incremental infrastructure at the illustrative usage below, before extra web/database compute**, potentially **about $178/month plus web compute** if queue polling keeps a Replit production database active continuously. These are planning figures in USD, not an account-specific quote or permission to spend.

This recommendation respects the later device-based approval recorded in `STUDIO_DEVICE.md` and the Studio scope memory. The older audit's worker/storage blocker applies to a future **server-rendered** product; it is not a requirement to buy services for device exports.

## Verified current state and remaining unknowns

Deployment service metadata retrieved during this review:

| Field | Observed value |
| --- | --- |
| Published | Yes |
| Production address | https://musicarepublica.com |
| Additional address | https://musica-republica.replit.app |
| Deployment type | Autoscale |
| Current build status | Successful |
| Visibility | Public |

Success metadata does not establish playback, uptime, worker capacity or which workspace changes are live. The checked-in deployment configuration also targets Autoscale. No production HTTP load test was performed.

- `STUDIO_AUDIT.md` establishes the original persistence/queue risks. `STUDIO_BENCHMARK.md` records a real five-second Node/Skia/FFmpeg MP4, not a browser or production benchmark.
- The newer `STUDIO_CAPACITY_REPORT.md` records repeated 15/30-second, three-format renders: about **3.88–9.83 seconds** encoding/rendering and **5.71–14.12 seconds** setup-through-verification, before separate strict decode. Development limits were **4 CPU-equivalents / 8 GiB**. Individual Node and encoder peaks were at most approximately 228 and 242 MiB; adding those peaks is not a measured container peak. Only sequential jobs and a simple procedural scene were tested.
- No App Storage client integration or configured Studio bucket reference was found in the inspected manifest/application/scripts. **No bucket inventory, bucket permissions, production worker, storage round-trip or production scratch capacity was verified.** Absence of an adapter does not prove the account has no buckets. No bucket was created or accessed.
- Metadata does **not** expose the live machine size, region, subscription, remaining credits, negotiated rates, database provider/size/baseline bill or available account-specific VM choices. `replit.md` calls the database Replit-managed, but this review did not independently verify the production provider or access its connection information. Database estimates below are conditional on Replit-managed production pricing.
- No credentials or secret values are needed for this recommendation. No application code, dependency, production data, deployment configuration, plan or resource was changed.

## What the platform documentation supports

1. **Autoscale serves requests and can scale to zero.** A child process or development workflow is not independent always-on production capacity. A worker must survive lack of browser requests through its own deployment.
2. **Reserved VM supports continuous background work.** Use a separate project/deployment for independent lifecycle and resources; another artifact in the web project shares its backend and deployment. A single VM is not redundant or an SLA: restarts, upgrades and outages must be handled by a durable queue.
3. **Published local disk is not durable**, including on Reserved VM. Use it only as bounded scratch. The documented 8 GB application-size limit is not a promise of 8 GB usable render scratch.
4. **App Storage is persistent GCS-backed storage, always private with public access prevention.** The project authenticates with the supported client libraries. The browser still needs application authorization; private buckets do not prevent a public application endpoint from leaking files.
5. **A bucket belongs to one project and cannot be attached to another project.** Development and production within that project share storage. Do not promise a second worker project's SDK can simply open the website's bucket. Use separate environment buckets/prefixes and prevent development from operating on production media.
6. **App Storage does not support lifecycle rules, object versioning or retention policies.** Cleanup must be implemented in the application/approved worker or a separately approved scheduled deployment. Durable storage is not a verified backup or accidental-deletion recovery policy.
7. Geography is selected at publishing and cannot subsequently be changed for the published project. The existing region was not returned by metadata. Verify it and the media location before selecting any new worker project's region; do not infer EU residency from the audience.

## Options compared

| Option | Reliability and isolation | Cost direction | Approval |
| --- | --- | --- | --- |
| **A. Existing Autoscale + device exports — recommended now** | Encoding runs on the artist's device, not beside website/payment requests. Closing the page, unsupported codecs or device limits can interrupt it. No cloud recovery/history. | **$0 added worker/output storage**; existing web/database/source-download charges remain. | Delivery approach already approved; no new infrastructure. Publishing remains a separate owner action. |
| **B. Keep Autoscale + separate dedicated VM worker — conditional cloud recommendation** | Dedicated worker VM isolates render CPU, native memory, crashes and release cycle from web containers. Web app still handles bounded storage streams and queue transactions. Shared database, account billing, provider and gateway remain dependencies. | Dedicated 2 vCPU/8 GiB: published **$50/month**, or **$49.97–51.63** at the separately published hourly rate for 720–744 hours; storage/transfer/operations/web/database extra. | **Not approved.** Requires separate project, budget and acceptance checks. |
| **C. Move website and worker together to one Reserved VM** | Always on and same-project bucket access is simpler, but renderer and website share CPU/RAM, disk, deployment and failure domain. Process separation/V8 limits do not provide hard isolation. Loses Autoscale elasticity. | 2 vCPU/8 GiB starts around **$50/month total VM compute**, replacing unknown current Autoscale compute; a 4 vCPU/16 GiB reference is **$130/month** (hourly equivalent varies). Storage/database/transfer extra. Not a proven saving. | **Not approved; not recommended** for protecting the existing site/payments. |
| **D. Render in Autoscale handlers/child processes, or use workspace/local disk as production storage** | No independent lifetime or resource isolation; disk loss and interrupted jobs remain. | Apparently cheap but not a reliable equivalent. | Reject as a production design. |

Scheduled deployments are suitable for periodic cleanup/reconciliation, not a continuous interactive worker guarantee. External worker/object-store providers are not approved alternatives here; no external account, product or pricing assumption is necessary to retain the approved device approach.

### Conditional cloud design: an implementable access boundary

Keep App Storage in the **web project**, not a supposedly shared cross-project bucket:

1. The web app validates the authenticated artist, owned source, rights and quota using existing identity records read-only. A future **additive Studio-only** database change records jobs, owner, object references, retention and lease state; no billing/account-table changes.
2. A separate worker service receives authenticated wake hints and claims jobs through a narrow, authenticated HTTPS web API. The web API alone performs transactional database lease/heartbeat/completion operations. The worker does not receive the website's full database, session or payment credentials.
3. The worker obtains only the claimed job's source through a job-scoped HTTPS gateway. The web project streams from its bucket or existing protected source; no arbitrary URL fetch, bucket listing, public original or whole-catalogue credential.
4. The worker streams frames into FFmpeg using bounded scratch, initially **one job at a time**. Stream the verified output back through a size-limited authenticated upload API into a private immutable attempt object in the web project's bucket.
5. Publish the completed object reference only after media verification, successful durable upload and a valid lease/fencing check. On interruption, leases expire; bounded retries use distinct attempts so an old worker cannot overwrite a newer success. The worker must not delete originals.
6. Serve artist downloads through the authorized same-origin gateway. The render process must be supervised independently of the worker's lightweight service/heartbeat process.

The worker's HTTP surface would require application service authentication and scoped, expiring job grants. If platform deployment privacy is enabled, production external access authorization is an additional prerequisite, not a substitute for job authorization. Secrets must be configured through the workspace secret flow after approval, never placed in code or chat.

**Queue cost/recovery trade-off:** do not copy the historical one-second development poller into production. Every database poll can extend the documented five-minute active billing window. Submission wake hints plus durable leases and backoff reduce this, but missed wake hints need a recovery sweep with a stated delay. For example an hourly sweep can take up to an hour to notice a missed hint and by itself may keep the database active roughly 5/60 of idle time (about **$9.73/month** at 730 hours), before real jobs and other queries. Continuous polling can keep it active all month (**$116.80**). Fast unattended recovery and minimum idle cost cannot both be assumed free; choose the recovery target explicitly.

### Resource and failure limits

The 2 vCPU/8 GiB worker is a **provisional single-job sizing candidate**, not benchmark-certified. It has fewer CPU resources than the measured workspace, so do not promise the development timings. A 4 vCPU/16 GiB option is costed as a higher-capacity reference, not a proven requirement.

Apply whole-process-tree timeouts, bounded encoder threads, stream backpressure, decoded-pixel/audio limits, output/scratch caps, cancellation and cleanup on all exits. A Node heap flag limits neither FFmpeg nor native Skia allocations. Verify platform/container memory enforcement and actual peak aggregate usage on the intended machine before setting production limits. Worker overload must queue/reject rather than fall back to rendering in the website.

Even with independent compute, cap gateway streams and database connections, avoid buffering full videos, and load-test normal website traffic during renders/downloads. One worker outage should delay videos, not break sign-in, music purchases or existing playback. No availability percentage or jobs-per-hour guarantee is established by this paper.

## Private delivery, retention and recovery

- Resolve ownership from authenticated database identity for **every** status/source/thumbnail/download/delete request. Never trust an artist ID or object key supplied by the browser. Cross-artist resources return no data.
- Default to an authenticated streaming gateway with byte ranges for seeking, bounded `Range` parsing, `206`/`416`, content length/type and a safe download filename. GCS documents range reads; the actual application adapter/proxy path still needs verification. Use private/no-store caching for protected responses and never expose originals through public asset paths.
- Time-limited GCS signed URLs are documented, but **signing capability for this project's managed identity is unverified**. They are an optional optimization only after a real permission/CORS/range test, not assumed working. Issue them only after ownership checks, for a specific object and short expiry. Anyone holding one can use it until expiry; logout/permission changes alone do not revoke it. Do not log URL tokens.
- Retention proposal for the cost example: uploaded Studio sources and outputs expire after **30 days**, with user deletion supported. This is **not an approved product promise**. Existing music originals remain under their existing storage/access policy and must not be swept.
- Cleanup should run in the already-approved future worker if one is bought, using authoritative expiry/deletion state, idempotency, bounded batches and orphan-attempt reconciliation. Do not silently add a second paid scheduler. Seven-day minimum storage billing still applies to short-lived objects.
- Persist job/ownership metadata separately from blobs. Verify database recovery and decide whether recreatable videos need an independently retained backup before promising recovery; extra copies/transfer are additional costs. Do not treat a code checkpoint or GCS durability as an object backup.

## Current published rates and quotation limits

All prices below are **USD, before tax, subscription, credits and account-specific allowances**. No GBP/EUR conversion or membership price change is implied. The live invoice/Publishing quote was not accessible to this read-only review.

| Component | Official published rate used |
| --- | --- |
| Dedicated VM 1 vCPU/4 GiB | $35/month reference; $0.0486/hour in August update |
| Dedicated VM 2 vCPU/8 GiB | $50/month reference; $0.0694/hour in August update |
| Dedicated VM 4 vCPU/16 GiB | $130/month reference; $0.1806/hour in August update |
| Shared VM 0.5 vCPU/2 GiB | $15/month reference; $0.0208/hour; not recommended as the initial renderer |
| Autoscale compute | $0.60/million compute units; 18 units/CPU-second + 2 units/RAM GB-second |
| Autoscale requests | $0.40/million |
| Autoscale base fee | **Conflicting official pages: $2/month on deployment pricing; $1/month on August update. Reserve $2 until account quote confirms.** Already part of existing hosting, not a second charge in B. |
| Deployment outbound transfer | $0.05/GiB before applicable allowance |
| App Storage | $0.015/GiB-month; **minimum seven-day billing per object** |
| App Storage transfer | $0.05/GiB; billing page describes uploaded **and** downloaded data |
| App Storage basic / advanced operations | $0.0004 / $0.005 per 1,000 requests, respectively, using Replit's category names |
| Replit production database, if applicable | $0.16/active hour; $0.35/GiB stored; active until five minutes after last query |

The August rates took effect from the first billing cycle beginning on/after 2026-08-01. The deployment pricing page also gives rounded monthly VM prices, while the August page gives hourly rates; **do not present their small differences as an exact account quote**. At 730 hours the 2-vCPU hourly calculation is **$50.66**, and the 4-vCPU calculation is **$131.84**. For a 31-day/744-hour conservative budget these are **$51.63** and **$134.37**.

### Reproducible monthly cloud example

Illustration, not a usage prediction: **1,000 exports/month**, one **30 MiB** Studio source and one **10 MiB** final video per export, **two complete artist downloads**, full-month retention of one cohort, one worker, no duplicate renders or backups. 10 MiB is a rounded output assumption informed by the measured 30-second outputs (~7.88–10.14 decimal MB); arbitrary inputs/scenes can differ. Reusing catalogue audio avoids a new source upload/storage copy but still incurs source delivery costs.

The conservative gateway model counts deployment egress for transfers to App Storage too; no unverified internal-transfer exemption or free allowance is assumed. No client video upload is part of the approved device option.

| Incremental item, option B | Arithmetic | USD/month |
| --- | --- | --- |
| Dedicated 2-vCPU worker, 31-day budget | 744 × $0.0694 | $51.63 |
| Source + output storage | 1,000 × 40 / 1,024 = 39.0625 GiB × $0.015 | $0.59 |
| Storage traffic | 30 source write + 30 worker source read + 10 output write + 20 artist reads = 90 MiB/job; 87.890625 GiB × $0.05 | $4.39 |
| Web deployment egress | 40 MiB/job storage writes + 30 worker source delivery + 20 artist downloads; 87.890625 GiB × $0.05 | $4.39 |
| Worker egress to web upload API | 1,000 × 10 / 1,024 GiB × $0.05 | $0.49 |
| Illustrative operation allowance | 10,000 basic + 50,000 advanced operations at rates above | $0.25 |
| **Infrastructure subtotal** | Unrounded calculation: $61.75088125 | **$61.75** |

This is approximately **$60.12/month** with the published $50 flat monthly VM reference, or **$61.75** using the conservative 31-day hourly budget. The 730-hour equivalent is **$60.78**. The operation counts are budget assumptions, not a measured SDK request trace. Retrying, verification rereads, thumbnails, logs and cleanup may add usage.

Add, rather than hide:

- **Web API compute/requests:** `0.60 × extra_compute_units / 1,000,000 + 0.40 × extra_requests / 1,000,000`. Streaming duration and simultaneous downloads matter. For illustration only, one million additional units plus 100,000 requests is **$0.64**, not a gateway capacity measurement.
- **Database:** incremental active hours × $0.16 plus incremental stored GiB × $0.35 if Replit-managed. A queue that changes an otherwise fully idle database to always active costs up to **$119.04 for 744 hours** (**$116.80 for 730 hours**), excluding storage; if already always active, that compute increment may be zero. A new 1 GiB metadata allocation adds $0.35. Do not charge the same existing hours twice.
- **Continuous-polling scenario:** at 730 hours, $60.78 infrastructure + $116.80 database = **$177.58/month**, before additional web compute/database storage. Matching 744 hours gives **$180.79**. Neither number is a firm maximum.
- **Extra capacity:** the 4-vCPU candidate adds about **$82.73/month** over the 2-vCPU hourly candidate for 744 hours, before any changed throughput or usage. A second worker adds another worker's compute; it is not included in the single-worker figure.
- Existing hosting, existing music/database usage, subscription, taxes, any excess retention, backup copies and operational monitoring remain outside this incremental scenario. Credits may reduce cash charged but do not make usage free or establish an approved budget.

At 10,000 otherwise identical exports, the variable storage/transfer/operation subtotal grows from about **$10.12 to $101.17/month**, before web/database compute or worker expansion. Keeping all monthly cohorts forever grows storage indefinitely; the 30-day assumption is essential.

For device-only exports, even though output storage/worker costs are zero, fetching 1,000 catalogue sources of 30 MiB adds approximately **29.30 GiB** website egress, **$1.46** before allowances, plus current source-gateway/database usage. Local files avoid that catalogue download. This does not upload or store exported videos.

## Owner approval gate — no action taken

**No decision is required to retain the current approved device approach.** If cloud rendering/history becomes a requirement, obtain explicit owner approval for:

1. A separate worker project/deployment, exact machine quote, geography and gross monthly budget including polling/database and transfer.
2. Web-project private App Storage, 30-day retention or an alternative, deletion/backup policy and its costs.
3. Narrow service authentication, additive Studio queue/schema design and verified production database recovery before any approved migration.
4. A capped production-like single-worker benchmark, aggregate native-memory/scratch measurement, real private storage/range round-trip, cross-artist denial, hard-crash lease recovery and website-load isolation tests. Local benchmarks alone are insufficient.
5. A separately approved rollout/publication after those checks. No automatic fallback from device exports to a paid worker.

This review provisioned nothing, changed no plan, migrated no database and published nothing. Runtime tests/builds were not needed for this documentation-only recommendation; arithmetic and source consistency were checked separately.

## Official sources consulted on 2026-11-29

- [Deployment pricing](https://docs.replit.com/billing/deployment-pricing) — monthly VM references, current unit rates, compute conversion and conflicting $2 Autoscale base fee.
- [August 2026 cloud pricing update](https://docs.replit.com/billing/aug-cloud-billing-updates) — effective date, hourly VM rates, storage/database prices and conflicting $1 base fee.
- [App Storage](https://docs.replit.com/features/data-and-storage/object-storage) — private buckets, project exclusivity, supported libraries, shared dev/production and unsupported lifecycle/version/retention features.
- [App Storage billing](https://docs.replit.com/billing/object-storage-billing) — storage, transfer, operation rates and seven-day minimum.
- [Deployment types](https://docs.replit.com/features/publishing/deployment-types) — Autoscale, continuous VM work and scheduled jobs.
- [Multiple artifacts versus separate projects](https://docs.replit.com/features/projects-and-artifacts/multiple-artifacts-vs-projects) — shared backend/storage/deployment lifecycle.
- [Machine configuration](https://docs.replit.com/features/publishing/machine-configuration) — capacity/quote controls and changes requiring publication.
- [Publishing and database billing](https://docs.replit.com/billing/about-usage-based-billing) — database active-window billing and deployment transfer allowances.
- [Project geography](https://docs.replit.com/features/publishing/project-geography) — regions, placement and irreversible geography selection.
- [Publishing troubleshooting](https://docs.replit.com/build/troubleshooting) — nonpersistent deployment filesystem, size limits and process restart behavior.
- [Replit pricing](https://replit.com/pricing) — public subscription information; not evidence of this owner's plan or credits.
- [GCS signed URLs](https://cloud.google.com/storage/docs/access-control/signed-urls) and [object range reads](https://cloud.google.com/storage/docs/json_api/v1/objects/get) — bearer-link risks and underlying ranged-download support, not a verified project signing setup.

Repository evidence: `STUDIO_AUDIT.md`, `STUDIO_BENCHMARK.md`, `STUDIO_CAPACITY_REPORT.md`, `STUDIO_DEVICE.md`, historical `STUDIO_DEVELOPMENT.md`, filtered application/manifest searches, deployment target configuration and current deployment-service metadata. The old audit/benchmark are historical evidence, not authorization to replace device-based creation.
