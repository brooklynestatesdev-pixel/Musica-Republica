---
name: Browser identity switching during tests
description: Avoid false ownership failures when a browser is reused for different authenticated accounts.
---

Use isolated browser contexts for different users, or stop the old page's requests and clear its cookie jar before loading another account's session.

**Why:** An authenticated purchase API can pass for its buyer while the same buyer appears unauthorised in a reused browser: an in-flight authentication response from the previous page can restore the previous account's cookie after the test overwrites it.

**How to apply:** Prefer independent contexts. When reusing a disposable browser, navigate to a blank page, wait for that navigation, clear cookies, then set the next legitimate session and navigate. Never remove application authentication to work around this testing race.
