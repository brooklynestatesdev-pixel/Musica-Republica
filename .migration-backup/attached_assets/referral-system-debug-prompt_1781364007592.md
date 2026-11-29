# REFERRAL SYSTEM DEBUGGING & REPAIR PROMPT FOR REPLIT AI

## CONTEXT
The referral system on this platform has already been built, but it is **not functioning end-to-end**. This is **not a UI/styling issue** — this is a backend data flow problem involving referral attribution, database persistence, dashboard queries, and notification triggers.

Do **not** redesign the referral system. Your job is to **trace the existing data flow from referral link click → signup → database → dashboard**, find the exact point(s) where it breaks, fix them, and prove it works with a real end-to-end test.

---

## TEST CASE THAT IS CURRENTLY FAILING

1. Artist A signs up and receives a referral link/code.
2. Artist B opens Artist A's referral link.
3. Artist B signs up and creates an artist account.

### Expected Result
On Artist A's dashboard, immediately after Artist B finishes signup:
- Direct Referrals = 1
- Total Referrals = 1
- Referral History shows a new entry for Artist B
- A notification appears: "New Artist Referral Joined" (or similar)
- A commission record is created for Artist A (Level 1)

### Actual Result
- Direct Referrals = 0
- Total Referrals = 0
- Referral History is empty
- No notification
- No referral attribution record
- No commission record

---

## YOUR TASK: STEP-BY-STEP AUDIT (DO THESE IN ORDER)

### STEP 1 — Audit Referral Link Capture (Frontend)
- Find the code that generates referral links (e.g., `?ref=ARTISTA_CODE` or `/signup/ref/CODE`).
- Confirm the referral code is actually appended to the URL when a referral link is shared/copied.
- Trace what happens when Artist B's browser loads that URL:
  - Is the `ref` query parameter being read on page load?
  - Is it being stored (localStorage, sessionStorage, cookie, or hidden form field)?
  - Does the referral code **survive page navigation** (e.g., from landing page → signup form)?
  - Does it survive a page refresh?
- Log/print the referral code at each stage (URL load, storage, signup form submission) to confirm it's not being lost.

### STEP 2 — Audit Signup Form Submission (Frontend → Backend)
- Confirm the signup form/API request actually includes the referral code in its payload (check network request body, not just frontend state).
- If the referral code is stored in localStorage/sessionStorage/cookie but **not included in the signup API call**, this is a primary bug — fix the signup submission to attach the stored referral code.

### STEP 3 — Audit Signup Endpoint / Account Creation Logic (Backend)
- Find the backend route/controller that handles artist account creation.
- Confirm it:
  - Receives the referral code from the request.
  - Looks up the referring artist (Artist A) by that code in the database.
  - If found, writes the relationship to the new artist's record — e.g., `referred_by` or `referrer_id` set to Artist A's user ID.
- Check for silent failures:
  - Is the referral code lookup failing silently (e.g., wrapped in try/catch that swallows errors)?
  - Is the referral code being validated against the wrong table/column?
  - Is the field name mismatched between frontend payload and backend model (e.g., frontend sends `referralCode`, backend expects `ref_code`)?

### STEP 4 — Audit PostgreSQL Schema & Data
- Inspect the relevant tables (likely `users`/`artists`, `referrals`, `referral_history`, `commissions`, `notifications`).
- Confirm:
  - The `users`/`artists` table has a `referred_by` or `referrer_id` column.
  - That column is nullable but correctly populated on insert when a referral code is present.
  - Run a manual query after a test signup to check if the column is actually being written:
    ```sql
    SELECT id, username, referred_by, referrer_id, created_at FROM artists ORDER BY created_at DESC LIMIT 5;
    ```
  - Check the `referrals` (or equivalent) table — is a row being inserted at all when a referred signup occurs?
  - Check for foreign key constraint issues that might be causing silent insert failures (check server logs for constraint errors during signup).

### STEP 5 — Audit Referral Count Calculation Logic
- Find where "Direct Referrals" and "Total Referrals" counts are calculated.
- Determine if these are:
  - Calculated live via a `COUNT()` query against `referred_by`/`referrer_id`, OR
  - Stored as a cached/denormalized counter field on the artist record (e.g., `direct_referral_count`, `total_referral_count`).
- If live query: confirm the query is filtering on the correct column and correct artist ID.
- If cached counter: confirm there is an increment step that runs on successful referred signup, and that it's actually being called. This is a common failure point — the counter exists but nothing increments it.

### STEP 6 — Audit Referral History Table
- Confirm a `referral_history` (or similarly named) table exists.
- Confirm a row is inserted into it at the moment Artist B completes signup, containing at minimum: referrer_id, referred_user_id, timestamp, status.
- Confirm the dashboard's "Referral History" component queries this table by the correct referrer_id (i.e., the currently logged-in artist's ID, not a hardcoded or session-mismatched ID).

### STEP 7 — Audit Notification System
- Find the notification creation logic.
- Confirm there is a trigger that fires on successful referred signup that creates a notification row targeted at Artist A (referrer), with message text like "New Artist Referral Joined".
- Confirm the notifications table/query on the dashboard pulls notifications by the correct `user_id`/`recipient_id`.
- Check whether this trigger exists at all — if Step 3 (referral attribution) is broken, this trigger likely never fires because it depends on a successful referrer lookup.

### STEP 8 — Audit Commission Record Creation
- ONLY after Steps 1–7 are confirmed working: find the commission creation logic.
- Confirm a commission record is created for Artist A with:
  - level = 1
  - amount = £15
  - status = pending (or appropriate initial status)
  - linked to the referral_history entry and Artist B's user ID
- Do not attempt to fix or test Level 2 (£5) / Level 3 (£2) logic until Level 1 direct referral commission creation is confirmed working, since multi-level depends on the direct referral chain being correctly stored.

### STEP 9 — Audit Dashboard Data Fetching & Caching
- Confirm the dashboard's referral stats components fetch fresh data on load (and ideally on a refresh/poll interval or after relevant events).
- Check for:
  - Hardcoded/mock data still being displayed instead of live query results.
  - Frontend caching (e.g., SWR/React Query stale cache, or `useEffect` with empty dependency array that never refetches).
  - API endpoint returning correct data in Postman/curl but frontend not reflecting it — if so, the issue is frontend data binding, not backend.
- Test the dashboard's referral API endpoint directly (e.g., via curl or browser devtools network tab) while logged in as Artist A, AFTER a test referral signup, to isolate whether the backend returns correct data independent of frontend rendering.

---

## DEBUGGING METHODOLOGY

For each step above:
1. Add temporary `console.log`/server-side logging at each handoff point (URL → storage → signup payload → backend receipt → DB write → DB read → dashboard render).
2. Run the full test scenario (Artist A signs up, generates link, Artist B uses link and signs up).
3. Trace the logs to find the **exact point where the referral code or relationship is lost**.
4. Fix only that point first. Re-test before moving to the next step.
5. Do not fix multiple layers simultaneously — this makes it impossible to know what actually solved the issue.

---

## DELIVERABLES — WHAT YOU MUST PROVIDE AFTER FIXES

1. **Root cause report**: A clear written explanation of exactly where in the flow (link capture, signup payload, backend write, DB schema, count query, dashboard query, notification trigger, etc.) the breakage occurred, and why.
2. **List of files/functions changed**, with a short description of each fix.
3. **End-to-end test results** for the following, run AFTER fixes:
   - Confirm via direct SQL query that Artist B's record has `referred_by`/`referrer_id` = Artist A's user ID.
   - Confirm Artist A's dashboard shows Direct Referrals = 1 and Total Referrals = 1.
   - Confirm Referral History on Artist A's dashboard shows an entry for Artist B with correct timestamp.
   - Confirm a notification "New Artist Referral Joined" (or equivalent) appears for Artist A.
   - Confirm a Level 1 commission record (£15) exists for Artist A linked to Artist B's signup.
4. Confirm whether multi-level referral logic (Level 2 = £5, Level 3 = £2) is structurally wired correctly now that direct referrals work — but full multi-level testing can be a follow-up task once Level 1 is confirmed solid.

---

## IMPORTANT CONSTRAINTS

- Do not rebuild the referral system from scratch.
- Do not change the referral commission amounts (£15 / £5 / £2).
- Do not focus on UI styling, layout, or visual polish — this is purely a data flow and persistence fix.
- Prioritize fixing referral link capture → signup attribution → database storage → dashboard read, in that order, before touching commission logic.
- If you find multiple bugs, fix and verify them one at a time, and document each one separately in the final report.
