---
name: Next.js migration verification
description: Avoiding false visual baselines and interrupted browser tests while verifying a Next.js workspace port.
---

When comparing a Next.js app before and after a workspace move, run its server
with the application's own directory as the process working directory, not
merely a project-directory argument to `next dev`.

**Why:** Tailwind 3/PostCSS resolved its content configuration relative to the
working directory during the baseline run. Starting from a scaffold directory
produced missing utility styles, and the generated Next.js cache kept that
incorrect CSS after correcting the launch directory.

**How to apply:** Establish the correct working directory before accepting
screenshots. If a deliberately corrected baseline remains unstyled, preserve
or discard only regenerable Next.js build/cache output, restart, and compare
again. Never “fix” the product's original theme to match an invalid baseline.

Run long browser export acceptance separately from a broad cold route-compilation
sweep when Next.js development logs report a memory-threshold restart.

**Why:** Compiling all public, admin and API routes followed by multiple
authenticated browser suites triggered Next.js's own development restart during
Studio navigation. The browser received a transient proxy 502 rather than an
application response.

**How to apply:** Inspect the workflow logs first; do not hide a failing app
behind unlimited retries. Once an explicit development restart is confirmed,
restart the managed website workflow and run the affected export checks with
fresh disposable accounts. Leave production activation gates and application
behavior unchanged, and verify fixture cleanup afterward.
