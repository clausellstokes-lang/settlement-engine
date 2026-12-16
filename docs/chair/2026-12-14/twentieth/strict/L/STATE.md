# STRICT L 1: STATE (the site's own mails; part two, two lines on pricing)

Seat: STRICT L 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/strict-l-2026-12-16`, made at `a22f00d47ab828099adefa4de806af634cf121b8` (the sixth merge), checked
equal at seating. The unit file is point 5 of the seating message (to stand on the record as
`docs/chair/2026-12-15/twenty-first/prompts/START-STRICT-L-1.txt`).

## STATUS at 09:44 UTC on 2026-12-16: PART ONE AND PART TWO BUILT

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

PICTURES (section I, for the chair's look): `pricing-1440.jpg` and `pricing-390.jpg` beside this file, the plans'
page at this lane's tip, signed out, default flags: the head holds "Pricing" alone; Cartographer's line reads "Forge a
settlement, then run the region for years." with its mark. The mails are plain text and have no picture. NOTED FOR THE
CHAIR: on that page "Forge a settlement" now stands twice side by side (the Wanderer's button and the start of
Cartographer's line); both are ruled words, and neither is changed.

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
2. A HELD row of `TABLE.md` is built only on the chair's ruling of that row by name: the line and its pins
   (`tests/lib/emailTemplates.test.js` pins rows 4, 19, 22, 26) moved in one commit, in BOTH copies (the parity case
   holds them equal), the placeholders unchanged.
3. Gates: the hook's own; the named tests of this file; `tests/lint/appVoice.walker.test.js`; `npm run check:tail`
   (it stops at `validate:packets` on the base, not this seat's).
