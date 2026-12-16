# STRICT L 1: STATE (the site's own mails; part two, two lines on pricing)

Seat: STRICT L 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/strict-l-2026-12-16`, made at `a22f00d47ab828099adefa4de806af634cf121b8` (the sixth merge), checked
equal at seating. The unit file is point 5 of the seating message (to stand on the record as
`docs/chair/2026-12-15/twenty-first/prompts/START-STRICT-L-1.txt`).

## STATUS at 09:43 UTC on 2026-12-16: THE TABLE PUSHED; THE BUILD NEXT

The STOP of 09:06 UTC (the mails' second copy in `supabase/functions/send-email/index.ts`, no test holding the two
equal, four lines already differing) was RULED by the chair by message at 09:23 UTC: (1) a parity case, red first on
the four lines, then the cure, the hosted file's `TEMPLATES` words alone changing; (2) links take the canonical path of
`src/lib/routes.js` in both copies, and no long dash in any mail (a colon where it stood); (3) seven mails in scope,
`ops_error_alert` out of the pass but under the parity case. The measure's facts stand in the table's head.

`TABLE.md` beside this file: 49 rows; KEPT 23, REWRITTEN 8, GONE 1, HELD 17 (16 held kinds drafted, unbuilt; one out
of the pass). The second pen's 22 marks answered in the table (18 taken, 1 in part, 3 kept with reasons).

PART ONE BUILT (the build commit after `2213c9c02178ec5d01fda162bccdb5435f6e12e4`, the parity case pushed red first):
rows 1, 3, 10, 15, 31, 32, 35 in both copies; rows 11 and 21 (links) and the two long dashes (Founder, ops alert) in
the hosted copy. Old beside new, every changed line a reader sees:
- welcome subject: "Welcome to SettlementForge" / "Your SettlementForge account is ready"
- welcome: "Your SettlementForge account is live." / (gone, with its blank line)
- save: "{settlementName} ({tier}) is saved in your Library:" / "{settlementName} ({tier}) is in your Library:"
- export: "Your {settlementName} ({tier}) dossier export is ready." / "{settlementName} ({tier}) is exported as a dossier."
- cap_warning: "Hello," / "Hello there,"
- cap_warning: "You have reached today's limit without an account ({capUsed} of {capTotal})." / "Without an account, you
  have used {capUsed} of today's {capTotal} forges."
- cap_warning: "Sign in: https://settlementforge.com/?view=signin" / "Sign in: https://settlementforge.com/signin"
- hosted copy only: the save and low-credits links `/?view=settlements`, `/?view=pricing` / `/settlements`, `/pricing`;
  the Founder line's and the ops alert's long dash / a colon (as the template already printed).
No placeholder added, removed or renamed. Words of the seven mails: 249 before, 246 after.
A changed mail reaches a reader only at the owner's next deploy of the hosted functions.

FOR THE CHAIR: the ops alert's sign-off still opens with a long dash ("[long dash] SettlementForge ops") in both copies;
the ruling moved its one line alone, so it stands. Row 34 ("A free account has no daily limit.") is NOT PROVEN from the
code this seat may read: held, unchanged.

TESTS, by name, green at the build: `tests/lib/emailTemplates.test.js` (the parity case included),
`tests/lib/retentionWarningEmail.test.js`, `tests/edgeFunctions/retentionWarningPlaceholders.contract.test.js`,
`tests/config/tierFacts.contract.test.js`, `tests/lib/ticketEmailLifecycle.test.js`, `tests/lib/routes.test.js`,
`tests/lint/appVoice.walker.test.js`: 7 files, 97 tests.

TO FIX AFTERWARDS (reds not this seat's, read on this lane's base tree): `tests/lint/negativeAssertionAnchor.walker.test.js`
("no NEW un-anchored negative assertion", 31 rows, none in a file of this seat);
`tests/lint/contractTestAntiVacuity.walker.test.js` (Rule 2, `tests/security/simulationRailReadsThePage.test.jsx`);
`npm run check:tail` stops at its third step, `validate:packets` (four required symbols missing: DA-A4 in
`src/components/settlement/VersionsTab.jsx` twice, DOM-3 in `src/copy/pricingPage.js`, EM-D0c in
`src/components/primitives/BottomSheet.jsx`), so its later steps did not run in that gate; `npm run validate:edge` run
alone after it: green (82 files).

SIGNED BY THE SEAT (N-96): none. The parity case is a new case, not a moved pin.

## RESUME PLAN (for a successor on another account)

1. `git fetch origin lane/strict-l-2026-12-16` and stand at its tip; `npm ci`.
2. The STOP is ruled (above). Fetch the record (`lane/chair-2026-11-08`) and read the end of
   `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` for newer entries naming this seat.
3. `TABLE.md` stands; if its second pen section is empty, run it (section G). Then build: the parity case red first
   (one commit), then the cure (rows REWRITTEN and GONE, the hosted copy equal); see the table and below. The table, every line of all eight mails (subject and text, each
   placeholder filled and empty), per `docs/chair/2026-12-14/twentieth/prompts/START-STRICT-PASS.txt` sections B to
   H; the held kinds (money, credits, a plan, consent, what is kept of an account, a Founder's promise) drafted, never
   built. Push it, one line to the chair, then build the rest of part one, then part two (STRICT B 1's rows 5 and 20,
   on this lane), unless the chair has sent "STRUCK: PART TWO".
4. Gates: the hook's own; `tests/lib/emailTemplates.test.js`, `tests/lib/retentionWarningEmail.test.js`,
   `tests/edgeFunctions/retentionWarningPlaceholders.contract.test.js`, `tests/config/tierFacts.contract.test.js` by
   name; `tests/lint/appVoice.walker.test.js`; `npm run check:tail` once before the build's push.
