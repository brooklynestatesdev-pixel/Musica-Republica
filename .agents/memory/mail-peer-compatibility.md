---
name: Mail peer compatibility
description: Why the security-patched mail library needs a scoped NextAuth peer override
---

Keep mail dependency compatibility changes scoped to NextAuth rather than disabling peer-dependency checks globally.

**Why:** Stable NextAuth declares an optional Nodemailer 7 peer, but no security-patched Nodemailer 7 release was available. The app uses credentials and OAuth, not NextAuth's EmailProvider. A scoped override allowed the patched Nodemailer major to install normally; production compilation and local, network-free message composition passed.

**How to apply:** Re-evaluate this exception during auth/mail upgrades, especially before adding EmailProvider. The override is not an upstream guarantee of EmailProvider compatibility; test that flow before enabling it. Do not replace the scoped exception with force-install or global legacy-peer-deps.
