---
name: Checkpoint recovery
description: Verifying task changes after recovery from an unfinished history update.
---

After checkpoint or history recovery, verify the actual task implementation and test files before trusting earlier completion reports or a clean working tree.

**Why:** Recovery left a clean checkout containing an older implementation and missing regression tests, despite earlier successful checks. Generated build types also referred to a source file absent from that checkout.

**How to apply:** Inspect current source, synchronize installed dependencies to the incoming lockfile, regenerate route types, run the task's regression and TypeScript checks, and verify live endpoints before retrying completion. Recovery can bring in a newer framework with different route parameter types. Keep regenerable build output out of checkpoints so normal development does not continually dirty saved source.
