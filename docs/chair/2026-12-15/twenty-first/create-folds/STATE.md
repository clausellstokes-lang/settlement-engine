# CREATE FOLDS 1: STATE

Seat: CREATE FOLDS 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK), seated 23:53 UTC on
2026-12-15. Branch `lane/create-folds-2026-12-15`, made at `485cf28e978ad089b517fd3aa19ac9a6a4096063` (THE ONE MERGE,
the tip of `lane/fifth-join-2026-12-13` read by name at seating). The seating message is the start file (it stands on
the record as `docs/chair/2026-12-15/twenty-first/prompts/START-CREATE-FOLDS-1.txt` once the chair writes it). The
ruling: X-7 point 2 (k) of `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md`, on the fast track
(X-7 points 2 (c) to (i)).

## UNIT 1: Create's Services' and Trade's heads take the ruled pair

THE RULED PAIR: open is the large down-pointing triangle, folded the large up-pointing one, at the head's right end,
never sideways (as LOOK PANELS 8 gave Create's category heads, X-7 point 4 (d)).

- `src/components/ServicesTogglePanel.jsx` line 265: a house head under Available Services now prints the
  up-pointing mark while folded and the down-pointing mark while open (it printed the reverse).
- `src/components/TradeDynamicsPanel.jsx` line 79: Trade's two list heads, the same.
- No word changed; no behaviour changed: a head folds and unfolds as before, its aria-expanded and aria-label as before.
- THE SEARCH FOR OTHER FOLD HEADS ON CREATE'S PAGES (every component GenerateWizard imports, followed through its
  imports, 48 files, read for each triangle, chevron and fold mark):
  - Institutions' category heads (`InstitutionalGrid.jsx` line 319): the pair already, by LOOK PANELS 8.
  - The section folds of the Advanced form and the constraint sections (`primitives/Disclosure.jsx`, `sheet` form):
    the site's small pair already (folded up, open down); its lucide chevron draws only where icons are on, the Realm
    map, not on Create.
  - `InstitutionalGrid.jsx` `OutOfTierSection` (lines 41 to 95) draws a sideways mark and the old pair beside
    "hide" and "show", BUT IT IS NOT RENDERED: the file marks it unused ("render path bypasses it"). Left untouched; see
    CHOICES MADE (2).
  - No other fold head found.
- THE STORED CENSUS (`tests/components/createAdvancedCensus.expected.json`) recorded again in the same commit, through
  the census's own `takeAdvanced` (tests/helpers/createCensus.js) on this tree, both tiers, by a scratch file never
  committed, written with the old file's key order and form. THE PROOF THAT IT MOVES BY THE MARKS ALONE (signed in
  advance by the chair): a script compared the old and new records line by line with the two marks masked: 55,863
  lines each, 766 lines differ, 0 differ in anything but the marks; 1,666,410 characters each, 766 characters differ.
- THE GUARD of LOOK PANELS 8 (`tests/components/lookPanelsCreateFoldMark.test.jsx`) extended by two cases: every
  Services house head folded shows the up mark, one opened shows the down mark and the rest stay up; Trade's two list
  heads the same.
- PINS RE-AIMED TO THE PAIR (the old open mark was pinned): `tests/components/createFormFrame.test.jsx` line 408
  (Services' open heads end with the down mark); `tests/components/sectionSearch.test.jsx` line 238 (the request walk
  under a text maps an open head's name to the shut head's name: now down to up, which also squares Institutions'
  heads, left the other way by LOOK PANELS 8 in this env-gated case), lines 440 and 795 (Trade's list open = ends with
  the down mark); `e2e/create-search-echo.spec.js` line 109 (Trade's open heads, the same).
- RUN on this tree: `lookPanelsCreateFoldMark`, `sectionSearch`, `createFormFrame`, `createAdvancedCensus`: 4 files,
  93 passed, 4 skipped (the env-gated request walks). The census's request walk is the record itself. AFTER THE PUSH
  of `0bd2d0b3878545f3b640993156ad4c8cbf7254f8`: `sectionSearch` with CREATE_ADVANCED_REQUESTS=1, 57 passed of 57
  (the request walks under a text included). NOT RUN: the browser case `e2e/create-search-echo.spec.js` (fast track:
  no walker run).

## CHOICES MADE, FOR STRIKING

1. Create's pages read as the configuration of Create (GenerateWizard and what it imports); the made draft's dossier,
   lazy-loaded below it, is the dossier's and not searched as Create's: its folds (SummaryTab, npcComponents,
   neighbourComponents, PowerStrata, NarrativeNote) still print the old pair, open up and folded down. Named for the
   chair; not built.
2. The unrendered `OutOfTierSection` in `InstitutionalGrid.jsx` is left as it is: it draws nothing on any page.

## SIGNED BY THE SEAT (N-96)

- `tests/components/createAdvancedCensus.expected.json`: 766 marks swapped, nothing else (the chair's advance signing).
- The five pins listed above, each re-aimed from the old open mark to the ruled one.

## TO FIX AFTERWARDS

- None found in the cases run.

## RESUME PLAN

For a successor on another account: read COMMON-TWENTIETH.md and COMMON-TWENTY-FIRST.md on `lane/chair-2026-11-08`,
then X-7 and newer of the chair's file, then this STATE. Unit 1 is pushed (see the lane's tip). LEFT: (a) when the
chair's message (or the chair's file, X-8 or newer) says THE SECOND MERGE is pushed, merge `lane/fifth-join-2026-12-13` at the sha it names into this lane
(a merge, never a rebase), settle any meeting in this unit's files keeping both sides' intent (a moved census: record
it again through `takeAdvanced` and show the marks-only proof again), run the four test files named above, push by
`git push origin HEAD:refs/heads/lane/create-folds-2026-12-15`, one line to the chair. (b) Unit 1 is otherwise
whole; the chair was told UNIT 1 BUILT at `0bd2d0b3878545f3b640993156ad4c8cbf7254f8`.
