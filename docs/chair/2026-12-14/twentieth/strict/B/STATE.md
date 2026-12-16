STRICT B 1 <the build accepted by the chair; row 39 put back and pushed> | lane `lane/strict-b-2026-12-16`, made at `eafdbfab9d96666a04d208396e4716a8e28afa3b` (THE THIRD MERGE, the tip of `lane/fifth-join-2026-12-13`).

# STRICT B 1: STATE

The twenty-first chair's builder of the strict pass's unit B: the plans' page (`/pricing`), the purchase dialog, the
page after a purchase. The chair is session_019yED1Q88q87QZZumdG6rAK. The seating message stands in
`docs/chair/2026-12-15/twenty-first/seats/` on the chair's record; its overrides (i) to (ix) govern the unit's file
`prompts/STRICT-B-PLANS.txt` (sha256 `9099617605eedc61c1cd0bd3260ea6eee8a75d30f741b3a2518b098db351fdd5`, matched at
seating) and `prompts/START-STRICT-PASS.txt`, both read whole at the record's `ba3514f5d92ee48b9aa4b66b66f85b15f93d45c8`.
Also read whole: `COMMON-TWENTIETH.md`, `COMMON-TWENTY-FIRST.md`, T-48 and T-49 of the twentieth chair's file, X-7 to
X-9 of the twenty-first chair's file (the record at `c90bd9497b0d48d5ce445a856160293ae1fb49d4`).

## UNIT 1: THE TABLE, pushed at `99025a55d2c1037571d9e3e927230f7acc32fdee` (2026-12-16, 03:35Z to 04:05Z by `date -u`)

`TABLE.md` beside this file. Measured on the base, built and served (`vite`, the container's browser) at 1,440 and
390 signed out; every other state read whole in its source. One line sent to the chair at the push.

## UNIT 2: THE SECOND PEN AND THE BUILD (04:05Z to 04:25Z)

THE SECOND PEN: one read-only helper, given the table and START-STRICT-PASS alone; 42 marks, each answered in the
table's part five (7 taken, the rest kept with a reason, the held drafts' marks carried to the chair's ruling).

A FINDING WHILE MOVING PINS: "Generate a town in seconds…" (the deck, row 5; Cartographer's flag-on line, row 20) is
recorded in `tests/lint/appVoice.register.json` as a line N-96 point 6 left to the owner (N-105 point 6 (d)). Both
are HELD for him, drafted, unbuilt; the deck and the line stand as on the base.

BUILT: every row REWRITTEN and GONE, and row 165 (ruled). As built: kept 93, rewritten 34, gone 4, held 85. The app's
own words on `/pricing` (signed out, 1,440): 885 before, 841 after. Pictures beside the table.
FILES: `src/copy/pricingPage.js`; this surface's keys in `src/copy/en.js` (`pricing.eyebrow` deleted, read by nothing
since; `pricing.tiers.heading`, `pricing.tiers.wanderer.cta`, `pricing.tiers.cartographer.features[4]`,
`pricing.variant.tiers.wanderer.tagline` and `features[2]`, `pricing.variant.tiers.cartographer.features[1]` and
`[6]`, `pricingPitch.wanderer` and `pricingPitch.cartographer` middle and worldbuilder lines, `purchase.title`,
`purchase.haveCode`, `purchase.referredByRecording`); `src/components/PricingPage.jsx` (the kicker out; a Founder's
button "Go to the Founders' Hall", its kind unchanged, as packet DOM-3 requires); `src/components/pricing/PricingBands.jsx` (a reader's own plan
printed as a state; the Hall's second button out; the Surveyor's "AI" label out; the charter's "revenue lane" line
out; the wait "Opening checkout…"); `src/components/pricing/closedLines.js` (the keys follow the words);
`src/components/PurchaseModal.jsx` ("Balance"; the saving worked from the two printed prices per credit, rounded
down: 16% and 33%, where config typed 17% and 34%).

THE PINS MOVED WITH THEIR STRINGS, old beside new, for the one signing:

| Test | Old | New |
|---|---|---|
| `tests/components/sellingDoors.test.jsx` | the FAQ's question "…my worlds…"; "Import settlements from the Gallery"; "The self-ending war layer: sieges, coalitions, conquest"; the closed-thing detector without the new war words | "…my settlements…"; "Copy settlements from the Gallery"; "Wars that resolve themselves: sieges, coalitions, conquest"; the detector also matches "wars that resolve" (wider) |
| `tests/components/launchLock.pricing.test.jsx` | no "Redirecting" in flight; "Current plan" a live button | no "Opening checkout" in flight; "Current plan" a `P`, and no button of that name |
| `tests/ui/pricingPageHydrationGate.test.jsx` | the same two | the same two, as above |
| `tests/ui/pricingPageBands.test.jsx` | the page contains the charter's "revenue lane" sentence; every action cell's first child a button | the page contains the charter's cap note; an action cell holding the reader's own plan holds its state and no control, every other cell as before |
| `tests/ui/pricingPageVariant.test.jsx` | contains "narrative credits every month", not "…, then" | contains "credits every month", not "narrative credits every month" (stricter) |
| `tests/design/pricingGround.test.jsx` | the row "The settlement export bundle" | "The settlement bundle" |
| `tests/copy/livingWorldClaim.test.js` | the 27-word sentence | "Set a realm to living. When you come back, time has passed: wars resolved, prices moved, chronicles written." |
| `tests/copy/copy.test.js` | `purchase.title` "Buy more credits" | "Buy credits" |
| `tests/components/purchaseReferralRedeem.test.jsx` | "Current Balance" (three waits); a comment's "Have a code?" | "Balance"; "Add a code" |
| `tests/components/copyRawKeyRender.test.jsx` | a real rendered text "Start free" | "Forge a settlement" |
| `tests/copy/landingClaimsParity.test.js` | the plans list "import settlements from the gallery" | "copy settlements from the gallery" (the landing card's own word, "Copy from the Gallery") |

GATES: `npm run check` stops on the base itself at `validate:packets` (DA-A4 and EM-D0c, the same two on `eafdbfab`), so
its later steps were run by name: below. The named tests (19 files, 180 cases) green; every test that names a changed file (205 files) run on the build
and on the base: the build's reds are exactly the base's 22 (below), none its own; `appVoice.walker` green, its
register unchanged. `npm run check` stopped on the base's packets (above); its later steps by name: `npm run
build` exit 0; `npm run verify:dist` exit 1 with EXACTLY the base's reds (the same failing cases on a build of
`eafdbfab`); `npm run test:ratchet` (a whole-suite run) stopped by the container's 30-minute limit for a background
run and not restarted (COMMON point 5: whole-directory runs are the joiner's). THE FIRST PAINT, base beside build:
raw 1,312,043 equal; gzip 412,705 to 412,685; Brotli 345,574 to 345,614. Every file of the entry's closure is byte
for byte the base's once hashed names are masked: the moves are the names of lazy chunks whose content changed.

## UNIT 3: ROW 61, RULED (the chair's order of 04:12 UTC on 2026-12-16, `orders/ORDER-0412-STRICT-B-1.txt`)

A plan's missing cell prints a hyphen in the secondary ink (`.pr-none`, `--oc-ink-secondary`; it takes the place of the
dead `.pr-ai` rule, whose label went in unit 2), hidden from a screen reader, which hears "Not included" from a
visually hidden span. The site's own missing mark (`EMPTY_VALUE`) is a long dash, which the ruling forbids. Pin moved:
`tests/ui/pricingPageBands.test.jsx`, the credits row's cells, old `["Not included", "30"]`, new `["-Not included",
"30"]` with the hyphen hidden and the words spoken (red on the cure, green with the move). The 22 files that name the
cell or the page's styles: green but the kill list's four ceilings, the base's own figures (45, 51, 125, 138).
Rows 5 and 20 HELD: agreed by the same order.

## UNIT 4: THE CHAIR'S READ (05:11 UTC on 2026-12-16): THE BUILD ACCEPTED, ROW 39 SENT BACK

Row 39 returns to "Import settlements from the Gallery" in both lists (`pricing.tiers.cartographer.features[4]`,
`pricing.variant.tiers.cartographer.features[6]`): the owner's word for taking a Gallery settlement. Its pins return
with it: `tests/components/sellingDoors.test.jsx` (the unmarked line) and `tests/copy/landingClaimsParity.test.js`
(the plans' list). The held rows stay held; the reds go TO FIX AFTERWARDS.

## SIGNED BY THE SEAT (N-96)

- The readings of unit 1: `PurchaseModal.jsx` tabled whole as this surface's, though `/pricing` opens no dialog; the
  flag-off and teaser keys drafted for their owner, unbuilt; the flag-on keys and `pricingPitch.*` built.
- Row 27's cure takes the existing small-print class `pr-terms` for the state; no new style.
- Row 165's saving is worked in the dialog's own code; `config/pricing.js` (not this unit's) keeps its typed labels,
  read by nothing on this surface now.

## FOR THE OWNER'S SIGNING

- Rows 5 and 20 (his lines, drafted). Every HELD row's draft (the chair's ruling, row by row).
- THE FIRST PAINT's Brotli, 345,574 to 345,614 (+40), gzip 412,705 to 412,685 (-20), raw equal; cause: renamed lazy
  chunks' names in the entry, no content (above); both over the base's budgets already (`vendorPdfLazy`).

## TO FIX AFTERWARDS (reds not this unit's; each red identically on the base `eafdbfab`)

`verify:dist`'s build reds (`vendorPdfLazy` first-paint budgets, `tableClerkLazy`, `washOutlines`, and the rest of its
list, the same on the base); `tests/components/doorSites.walker.test.js` (two files of `src/lib/` not in a table), `arrowHeader`,
`lookPanelsFoldMarks`, `lookPanelsPageHead`, `sectionRerollBoundary`, `washWrapper`, `copy/voiceMechanics`,
`design/deepCraftKillList` (four ceilings), `joins/crisisTripleSync`, `lint/negativeAssertionAnchor.walker` (the same
25 offenders on both trees), `lint/rawButtonBaseline`, `lint/sovereigntyLightingContract.walker`; `validate:packets` (DA-A4 in `VersionsTab.jsx`,
EM-D0c in `BottomSheet.jsx`), which stops `npm run check` on the base.

## RESUME PLAN (a successor on another account starts here alone)

1. Read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the seating message in `seats/`, the unit's file and START-STRICT-PASS
   on the record, and the chair's entries after X-9 that name STRICT B.
2. `git fetch origin lane/strict-b-2026-12-16`; the tip holds the build. `npm ci`.
3. WHAT IS LEFT is the chair's: each HELD row's ruling. Build a held row only on the ruling of that line by name, its
   pins moved in the same commit (grep the tests for the old string), the gates as in unit 2, pushed by
   `git push origin HEAD:refs/heads/lane/strict-b-2026-12-16`, one line to the chair.
