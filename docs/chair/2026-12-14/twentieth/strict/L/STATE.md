# STRICT L 1: STATE (the site's own mails; part two, two lines on pricing)

Seat: STRICT L 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/strict-l-2026-12-16`, made at `a22f00d47ab828099adefa4de806af634cf121b8` (the sixth merge), checked
equal at seating. The unit file is point 5 of the seating message (to stand on the record as
`docs/chair/2026-12-15/twenty-first/prompts/START-STRICT-L-1.txt`).

## STATUS at 11:19 UTC on 2026-12-16: BUILT WHOLE; ACCEPTED FOR THE NINTH MERGE AT ea09eb3f; ROW 32 RE-RULED AT 11:19 UTC
in both copies, the parity case green. Old / new:
- welcome: "The free plan holds three saves. Cartographer has unlimited saves." / "A free account keeps three saved
  settlements. Cartographer keeps any number."; "Narrative refinement (the optional prose layer) costs credits per
  pass. Cartographer subscriptions include a monthly allowance; credit packs top you up." / "The Surveyor's tasks cost
  credits. Cartographer includes credits each month, and packs add more."
- credit_low: subject "Narrative credits running low" / "Your credits are low"; "Your narrative credit balance has
  dropped to {balance}. Each narrative refinement pass costs {narrativeCost} credits; each daily-life pass costs
  {dailyLifeCost}." / "You have {balance} credits left. Narrating a settlement costs {narrativeCost} credits; its daily
  life costs {dailyLifeCost}."; "Top up here:" / "Buy credits:"; "Reminder: settlements themselves never use credits;
  only the optional narrative refinement layer does." / "Forging a settlement never costs credits."
- founder_thank_you: subject "Welcome, Founder" / "Your Founder chair"; "You are one of the first 30 supporters." / "You
  hold one of the 30 Founder chairs."; "Your Founder Lifetime seat is permanent: Cartographer-tier access, unlimited
  saves, all current and future expansion packs." / "The chair is permanent: everything in Cartographer, any number of
  saved settlements, and every expansion pack, now and later."; "You also get the Founder badge on every dossier you
  publish." / GONE.
- cap_warning (row 32, re-ruled): "Without an account, you have used {capUsed} of today's {capTotal} forges." (as built
  at `e2408b01`) / "Without an account, you can forge {capTotal} times a day. Today you have forged {capUsed} times."
- retention_warning: subject "Your retained settlements expire soon" / "Some of your saved settlements will be
  deleted"; "Your account has returned to the free tier, so settlements beyond your free slots are held in read-only
  retention. They will be permanently removed after {retentionUntil} unless you act." / "Your account is back on the
  free plan, which keeps three saved settlements; the others can be read but not changed. They will be deleted after
  {retentionUntil}."; "To keep them, you can:" / "To keep them:"; "Reactivate or export a retained settlement from your
  library:" / "In your Library, export them, or reactivate one if fewer than three are active:"; "Resubscribe to
  restore full access to every retained settlement:" / "Subscribe to Cartographer again to keep them all:".
Words of the seven mails: 249 before, 229 after. No placeholder added, removed or renamed; links unchanged.
PINS MOVED WITH THEIR RULED LINES (N-96 (a), `tests/lib/emailTemplates.test.js`): the welcome's saves line (row 4); "balance
has dropped to 4" / "You have 4 credits left." (row 19); /narrative refinement/i / "Narrating a settlement costs" and
"Forging a settlement never costs credits." (rows 19, 22); "first ${FOUNDER_SEAT_CAP} supporters" / "one of the
${FOUNDER_SEAT_CAP} Founder chairs", on both sides (row 26). No pin read row 28.

PART TWO BUILT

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

TO FIX AFTERWARDS, ruled by the chair: when credit_low's sender is built, it passes the live catalogue's costs.

TO FIX AFTERWARDS (reds not this seat's, read on this lane's base tree): `tests/lint/negativeAssertionAnchor.walker.test.js`
("no NEW un-anchored negative assertion", 31 rows, none in a file of this seat);
`tests/lint/contractTestAntiVacuity.walker.test.js` (Rule 2, `tests/security/simulationRailReadsThePage.test.jsx`);
`npm run check:tail` stops at its third step, `validate:packets` (four required symbols missing: DA-A4 in
`src/components/settlement/VersionsTab.jsx` twice, DOM-3 in `src/copy/pricingPage.js`, EM-D0c in
`src/components/primitives/BottomSheet.jsx`), so its later steps did not run in that gate; `npm run validate:edge` run
alone after it: green (82 files).

PART TWO BUILT (STRICT B 1's rows 5 and 20, ruled by the owner by name; no "STRUCK: PART TWO" on the record or by
message at 09:40 UTC):
- P5, the plans' page's opening line, flag off and on: "Generate a town in seconds. Then run the region for years." /
  GONE, with its paragraph and its under-development mark (`src/components/PricingPage.jsx`: the `<p className="sg-deck">`,
  the `pageSubtitle` it read, and the two imports only it used). The page's head holds its title alone. Keys deleted,
  read by nothing since: `pricing.pageSubtitle`, `pricing.variant.pageSubtitle` (`src/copy/en.js`, in place).
- P20, Cartographer's line, flag on (`pricing.variant.tiers.cartographer.tagline`): "Generate a town in seconds, then
  run the region for years." / "Forge a settlement, then run the region for years." Its mark kept:
  `src/components/pricing/closedLines.js` keys the new words.
- `tests/lint/appVoice.register.json`: three entries out (the two lines' own: `closedLines.js` 1, `en.js` the subtitle 2,
  `en.js` the tagline 1), none in.
RED FIRST: the four moved pins were run red on the uncured source (3 files, 4 tests), then cured.

RE-RULED AT 10:01 UTC (the chair, by message; part two accepted at `4afe7ac2`, the door-site row's removal confirmed,
the anchor ceiling's lowering standing):
- P20, Cartographer's line: "Forge a settlement, then run the region for years." / "For a DM running a region for
  years." Its mark kept (`closedLines.js` keys the new words, D1). Pins moved with it: `tests/copy/pricingP9.test.js`
  (the tagline's exact words), `tests/components/sellingDoors.test.jsx` (the marked lines' list),
  `tests/ui/pricingPageVariant.test.jsx` (flag on: "forge a settlement, then run the region for years" / "for a dm
  running a region for years").
- The ops alert's sign-off, both copies: "[long dash] SettlementForge ops" / "SettlementForge ops". No mail now holds a
  long dash.
The pictures below show P20 as it stood before this re-ruling.

RE-RULED AT 11:19 UTC (the chair, by message, after the owner's word that a signed-out visitor gets one forge a day):
- cap_warning, row 32, both copies: "Without an account, you can forge {capTotal} times a day. Today you have forged
  {capUsed} times." / "You have reached today's limit without an account." The two placeholders are no longer printed
  by this mail; the hosted function's rules for them stay, as the client still sends the counters. No test read the
  counters in this mail, so no pin moved; the parity case holds the two copies equal.

PICTURES (section I, for the chair's look): `pricing-1440.jpg` and `pricing-390.jpg` beside this file, the plans'
page at this lane's tip, signed out, default flags: the head holds "Pricing" alone; Cartographer's line reads "Forge a
settlement, then run the region for years." with its mark. The mails are plain text and have no picture. The repetition of
"Forge a settlement" they show (the Wanderer's button beside Cartographer's line) is cured by the re-ruling above.

SIGNED BY THE SEAT (N-96), each a pin moved with its line or a count moved by exactly this unit's change:
- `tests/components/sellingDoors.test.jsx`: the marked lines' list, "Generate a town in seconds, then run the region
  for years." / "Forge a settlement, then run the region for years." (P20).
- `tests/components/sellingDoorsPricingPage.test.jsx`: "the subtitle ends with the two words" (door closed) and "the
  subtitle reads with no mark" (door open) / "the page's head holds its title alone" in both states (P5); the service
  line's pins unchanged.
- `tests/copy/pricingP9.test.js`: "the variant page subtitle is the simulation thesis" / "the simulation thesis is
  Cartographer's line, and the page has no subtitle in either form" (P5, P20).
- `tests/ui/pricingPageVariant.test.jsx`: flag off, "run the region for years" (the subtitle) / the head reads "Pricing"
  alone; flag on, "run the region for years" / "forge a settlement, then run the region for years".
- `tests/helpers/doorSites/selling.js`: the row for `src/components/PricingPage.jsx` ("the price page's subtitle")
  out: the file no longer mounts a mark or asks the registry, and the walker's other case still binds it the moment
  it does again. FOR THE CHAIR TO CONFIRM: this shrinks a register; it lets no line off its mark.
- `tests/lint/negativeAssertionAnchor.walker.test.js`: `tests/copy/pricingP9.test.js` ceiling 8 / 7 (the moved case
  had one un-anchored negative; the ratchet asks the row lowered).
- The parity case of part one is a new case, not a moved pin.

TO FIX AFTERWARDS, added at part two (red on the base `a22f00d47a` too, read in a worktree of it):
`tests/components/doorSites.walker.test.js` ("every file under src/ that asks the registry ... is in a table":
`src/lib/aboutMapping.js`, `src/lib/underDevelopmentOperations.js`).

## RESUME PLAN (for a successor on another account)

The unit is BUILT: part one and part two stand on this lane's tip. What is left is the chair's, not a builder's:
1. `git fetch origin lane/strict-l-2026-12-16`, stand at its tip, `npm ci`; read the end of
   `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` on `lane/chair-2026-11-08` for entries naming
   STRICT L 1.
2. Every held row is ruled and built. A later change to a mail moves it in BOTH copies in one commit (the parity
   case holds them equal), its pins with it, the placeholders unchanged.
3. Gates: the hook's own; the named tests of this file; `tests/lint/appVoice.walker.test.js`; `npm run check:tail`
   (it stops at `validate:packets` on the base, not this seat's).
