---
name: Controlled form input in browser tests
description: Distinguishing headless input/hydration mistakes from a broken membership flow.
---

When filling controlled React number inputs through the existing headless CDP setup, do not assume a select-all shortcut worked before inserting text.

**Why:** Keyboard insertion can append to the pre-existing value. A resulting value above the HTML maximum prevents form submission through native validation, even if the app's computed/clamped amount enables its button. That can look like an API failure although no request was made.

**How to apply:** Check the field's actual value and validity. If headless focus/selection is unreliable, use the native input value setter and dispatch a bubbling input event, then wait for the React-controlled state before clicking. Wait on real stable selectors and hydrated data rather than guessed copy.

Server-rendered text alone is not proof that an interactive control is ready.

**Why:** Regression runs saw valid catalogue markup before React attached tab
handlers, so a synthetic click did nothing. Navigation can also briefly have no
body. These failures looked like unrelated product regressions.

**How to apply:** Wait for the document and verify the resulting interactive
state. An idempotent action may be retried within a bounded wait; never repeatedly
submit a payment, toggle, or other non-idempotent mutation.
