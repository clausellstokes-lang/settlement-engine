# STRICT L 1: STATE (the site's own mails; part two, two lines on pricing)

Seat: STRICT L 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/strict-l-2026-12-16`, made at `a22f00d47ab828099adefa4de806af634cf121b8` (the sixth merge), checked
equal at seating. The unit file is point 5 of the seating message (to stand on the record as
`docs/chair/2026-12-15/twenty-first/prompts/START-STRICT-L-1.txt`).

## STATUS at 09:06 UTC on 2026-12-16: STOP, before the table

The seating message, part one: "If any other file holds a copy of these words (under `supabase/functions/` or
elsewhere), name its path in your table's first lines and change it only together with the template, by the test that
holds the two equal; if no test holds them equal, STOP and say so." The measure (COMMON point 4, measure first):

1. A SECOND COPY EXISTS: `supabase/functions/send-email/index.ts`, its `TEMPLATES` (lines 56 to 186 on the base). It is
   the copy the hosted function actually sends; `src/lib/emailTemplates.js` is read by tests and by nothing that
   mails.
2. NO TEST HOLDS THE TWO EQUAL. `tests/lib/emailTemplates.test.js` checks the keys only, by regex, and the Founder
   count ("first 30 supporters") on both sides. `tests/edgeFunctions/retentionWarningPlaceholders.contract.test.js`
   checks the retention mail's placeholder names on both sides. `tests/config/tierFacts.contract.test.js` names the
   parity scan and checks no mail word. No other test reads the edge copy's words.
3. THE TWO COPIES ALREADY DIFFER, read line by line on the base (four lines): `save_confirmation`'s Library link
   (`/settlements` here, `/?view=settlements` there); `credit_low`'s plans link (`/pricing` here, `/?view=pricing`
   there); `founder_thank_you`'s "permanent: Cartographer-tier" (a long dash there); `ops_error_alert`'s
   "signature(s): over" (a long dash there).
4. EIGHT TEMPLATES, NOT SIX: welcome, save_confirmation, export_confirmation, credit_low, founder_thank_you,
   cap_warning, retention_warning, ops_error_alert. The file's own head still says six.
5. NO HTML BODY EXISTS: every template's `html` is `null` here, and the edge copy has no html field; the send passes
   subject and text alone. "The plain text and the HTML say the same words" is met vacuously.
6. WHAT CAN BE SENT TODAY (read from the edge function, not changed): `cap_warning` on the open path; `welcome` alone
   on the signed-in path (`SESSION_TEMPLATES`); `retention_warning` on the nightly sweep's path. The other five names
   are refused on the signed-in path until their senders are built.

Nothing is changed. The table is not made. What the chair must rule: whether a parity test (the edge copy's subject
and text equal to the template's, line for line) is mine to add, red first on the four lines of item 3, and which
side's links and dashes win; or another way.

## RESUME PLAN (for a successor on another account)

1. `git fetch origin lane/strict-l-2026-12-16` and stand at its tip; `npm ci`.
2. Fetch the record (`lane/chair-2026-11-08`) and read the end of
   `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` for the ruling on this STOP. Without it, build
   nothing.
3. On the ruling: make `TABLE.md` beside this file, every line of all eight mails (subject and text, each
   placeholder filled and empty), per `docs/chair/2026-12-14/twentieth/prompts/START-STRICT-PASS.txt` sections B to
   H; the held kinds (money, credits, a plan, consent, what is kept of an account, a Founder's promise) drafted, never
   built. Push it, one line to the chair, then build the rest of part one, then part two (STRICT B 1's rows 5 and 20,
   on this lane), unless the chair has sent "STRUCK: PART TWO".
4. Gates: the hook's own; `tests/lib/emailTemplates.test.js`, `tests/lib/retentionWarningEmail.test.js`,
   `tests/edgeFunctions/retentionWarningPlaceholders.contract.test.js`, `tests/config/tierFacts.contract.test.js` by
   name; `tests/lint/appVoice.walker.test.js`; `npm run check:tail` once before the build's push.
