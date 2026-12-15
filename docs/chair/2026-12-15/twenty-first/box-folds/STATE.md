# BOX FOLDS 1: STATE

Seat: BOX FOLDS 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Lane: `lane/box-folds-2026-12-15`,
made at `d148a982c7c6cda9d21f3ce27ed877ca293ef924` (the tip of `lane/draft-actions-2026-12-15` at seating). Start file: point 5 of
the seating message (to stand as `docs/chair/2026-12-15/twenty-first/prompts/START-BOX-FOLDS-1.txt` on the record). Written
2026-12-15 17:54 UTC and after.

## THE BASE (a)

`npm ci` clean. The three gates on the base, each through `scripts/gate-tail.sh`: `typecheck:ratchet` exit 0,
`typecheck:domain:strict` exit 0, `lint` exit 0. A JOIN RED FOUND ON THE BASE, NOT THIS UNIT'S: `tests/design/organicSamples.test.js`,
"each committed fixture is byte-identical to a fresh SSR render", reds on `dossier-desk.html` over the arrival's animation fill
(`.oc-arrival`, `backwards` in the fixture, `both` in the render); run on a clean worktree at the base, red there too.

## THE FOLDS (b), BUILT, red first

Files: `src/components/organic/DossierRail.jsx`, `src/components/organic/dossierRail.css`.

- F1. Two parts, each folding by itself: the sections ("Jump to" over the list) and the actions ("Actions" over its lines); where
  one part stands (a visitor's page; a tab with no list) it folds the same way. Each head line is a native disclosure holding its
  line alone; the part's body is the disclosure's next sibling, which the sheet folds (the list; every line after "Actions").
- F2. The line whole is the one press target (the sections' 44 px, the kit's own; the actions' 24 px), no other control inside.
  Its state is the disclosure's own. ITS NAME IS ITS WORDS: MEASURED in Chromium's accessibility tree, a summary counts the kit's
  drawn mark into its name ("Jump to ▴", "Actions ▴" with no label, open, under the mark of that hour), so each line carries `aria-label` equal to its words; with
  it, the tree reads DisclosureTriangle "Jump to" expanded true or false, and "Actions" likewise. THE MARK IS THE KIT'S, SHARED
  AND NOT COPIED: each part carries the kit's two classes (`lk-secfold`, `lk-secfold__summary`), so
  `src/styles/organicDevices.css` (`.lk-secfold__summary::after` and `.lk-secfold[open] > .lk-secfold__summary::after`) draws it:
  12.5 px, ink rgb(107, 83, 64), read computed in the browser; THE WAY ROUND as unit F2 turned it (below): down open, up folded. ONE PLACE TURNS BOTH OF THE BOX'S MARKS:
  that one rule, which also turns the dossier's section heads, so the two folds never contradict. The box's sheet takes off the
  kit fold's own rule and room, and places the mark at the box's right inner edge; it draws no glyph. The part imports the kit's
  sheet itself (it was loaded on every face already, by the bar and the tabs).
- F3. Folded, a part is its one line. The line under "Jump to" stands only while the sections are open, so folded the box keeps
  one hairline between the parts (measured: "Jump to" border 1 px open, 0 folded; the actions' rule 1 px always). The box's
  height at 1,440 with five entries: 481 open, 325 sections folded, 245 actions folded, 89 both folded. Nothing of the sheet is
  keyed to a fold; the column's left stood at 225 in every state.
- F4. "Hide", the ribbon, its layers, its three spoken names and their rules are removed from the part and its sheet (the right
  side's hidden form and flipped ribbon with them). The owner's picture files are NOT deleted and NO LONGER DRAWN BY ANYTHING OF
  THE APP: `public/brand/ribbon/ribbon-body.png` and `public/brand/ribbon/ribbon-shadow.png`, with their two rows in
  `scripts/ai-media-provenance.json`. No guard requires a registered picture to be drawn: `tests/build/aiMediaProvenance.test.js`
  stays green, and the rail's guard still holds the two files byte for byte.
- F5. One key, `sf:dossier:folds`, the word naming the folded parts (`sections`, `actions`, `both`) or absent; absent, any other
  value and an unreadable store read both open; `sf:dossier:rail` is read no more (a stored `shut` reads both open). One guarded
  read when the box first stands, one guarded write a press; a press keeps the remembered fold of a part the tab does not draw.
  A saved page and a made draft's page remember (the made draft since unit F2's third commit, below); a visitor's page (no save and
  no made draft) folds the same way and reads and writes no key. The draft's lead opens the actions part and writes nothing.
  THE KEY'S NAME AND WORDS ARE THIS SEAT'S CHOICE under F5 (N-96 (b)); the chair may rename them at the close.
- F6. The phone and the docked row: no change (the rail is hidden by its own container; the key neither read nor written; at
  390 the row stands and no box).
- F7. The entries, the actions' lines, their words and form, the box's spot and pin, the bar: untouched. My hunks of the sheet:
  the head lines' rules, the two fold rules at the sheet's head, the actions' head line in place of its label, and the ribbon's
  removal.

RED FIRST: the fold arms of `tests/ui/dossierRailLive.test.jsx`, written before the cure, red on the base (9 red, the phone's
arm green as "nothing changes"). THE PLANTS: (1) a press folding both parts at once; (2) the old key read as `both`. Run: three
arms red (each folds by itself; the memory; a press writes once). Taken out, the file's sha256 shown equal
(`8c6001d4b056036521e3f1528800f6cee5e11946b2bfab1069d2788a0f49fd1d` before and after). The name cure (`aria-label`) was added
after, on the browser's measure, with its arm.

## THE PINS (c), RE-AIMED under the chair's signature for this unit (N-96)

Old beside new, case by case, in `OLD-NEW.md` beside this file: `tests/ui/dossierRailLive.test.jsx`,
`tests/ui/dossierBookmarks.test.jsx`, `tests/ui/dossierBookmarksSide.test.jsx`, `tests/ui/frameFloatingPanel.test.jsx`,
`tests/components/draftActionsInTheBox.test.jsx` (the lead case only), `e2e/dossier-bookmarks-box.spec.js`,
`e2e/frame-ribbon-shut.spec.js`. No guard weakened, no ceiling raised, no test skipped, nothing under `tests/security`.

RUN BY NAME, green: the seven jsdom files above with `tests/ui/sectionListLive.test.jsx`, `tests/build/aiMediaProvenance.test.js`,
`tests/design/organicVoice.test.jsx`, `tests/ui/dossierBarLive.test.jsx` (9 files, 143 cases). The two browser specs through a
scratch config on the container's own browser, traces off: 11 cases, green (one case's own expectation corrected on measure: on
this tree the opening tab prints no list, so folding every part there writes `actions`, not `both`; the case now reads the parts
drawn).

## SIGNED BY THE SEAT (N-96)

- The key's name and words (F5): `sf:dossier:folds`, `sections` / `actions` / `both`. Cause: F5 orders per-part memory and names
  no key.
- The actions' head line's height: 24 px (the press target's floor of F2) where its label stood; the sections' line keeps the
  kit's 44 px. Cause: the cheaper reading that keeps the box's open form as it was.
- A box with the actions alone draws its "Actions" line as in the two-part box (24 px, no line under it), where the old one head
  line drew 44 px with a line under it. Cause: F1, one part folds the same way.
- `aria-label` on each head line equal to its words. Cause: F2, measured above.
- `e2e/frame-ribbon-shut.spec.js` keeps its file name. Cause: no churn of a path other lanes may name.

## WORDS

Old beside new in `OLD-NEW.md`: "Hide" cut; the three spoken names cut; "Jump to" and "Actions" now spoken as the lines' names.

## FOR THE OWNER'S SIGNING

Nothing.

## PICTURES (d), for the seat's own eye, not pushed

Taken at 1,440 by 900 on the maker's saved page, four section heads laid into the opening tab (no tab of this tree prints a list):
both open, the sections folded, the actions folded, both folded; 1,920 both open; 390 by 844 (the docked row, no box). A
VISITOR'S PAGE WAS NOT PICTURED: no route of the local-data server mounts a page with no save and a list; its behaviour is held by
the jsdom arms (F1, F5 visitor). The chair takes the owner's pictures on its own build.

## FINDINGS FOR OTHER LANES (named, not built)

- The kit's own section heads (`Devices.jsx`, `lk-secfold`) very likely speak their mark in their names in Chromium, by the same
  mechanism measured for F2 (INFERRED, not measured on a section head). The kit's lane's to measure and cure, by the same means
  or by the kit rule's alternative text.
- The look samples (`samples/look/LookRailMount.jsx`, `registry.jsx`) seed `sf:dossier:rail` = `shut` and press the first head
  line for their "ribbon" pages; those pages now draw the open box (the owner's page) or the sections folded (the visitor's). The
  look's lane's to rename or retire; their guards stay green.
- NEXT STEPS 2 removes the corner card: the lead case of `draftActionsInTheBox.test.jsx` re-aimed here may go with it.

## THE CLOSE (e), 2026-12-15 18:33 UTC, on the tip `0daadd81356605ebc9151697d4c6b31e97ad1c9b`

- THE FILES TOUCHED: `src/components/organic/DossierRail.jsx`, `src/components/organic/dossierRail.css`,
  `tests/ui/dossierRailLive.test.jsx`, `tests/ui/dossierBookmarks.test.jsx`, `tests/ui/dossierBookmarksSide.test.jsx`,
  `tests/ui/frameFloatingPanel.test.jsx`, `tests/components/draftActionsInTheBox.test.jsx`, `e2e/dossier-bookmarks-box.spec.js`,
  `e2e/frame-ribbon-shut.spec.js`, and this folder's `STATE.md` and `OLD-NEW.md`.
- `tests/lint` WHOLE: 57 red cases in 25 files, 3,417 green, 16 skipped. The same 25 files run on a clean worktree at the base:
  the same 57 red cases, name for name. None is this unit's.
- `tests/design` WHOLE: 8 red cases in 5 files (`deepCraftKillList` borderRadius 79 over 77 and boxShadow 62 over 59;
  `dossierDeviceCeilings`; `organicHousesTowns` two; `organicPeopleTowns` two; `organicSamples` the drift guard), 406 green. The
  same 5 files on the base: the same 8, name for name; the two kill-list figures equal; the device ceilings' 21 cells (ROSE and
  FELL) equal line for line. None is this unit's.
- THE FIRST PAINT, a fresh `npm run build` of the base and of the tip, the entry's static closure read as
  `tests/build/vendorPdfLazy.test.js` reads it (8 files each): raw 1,308,367 and 1,308,367 (equal); gzip -9 411,582 and 411,567
  (falls 15); Brotli q11 344,579 and 344,525 (falls 54). `index.html` 8,060 both; the render-blocking stylesheet 19,991 both.

## UNIT F2, THE CHAIR'S CORRECTION OF ITS OWN ORDER (its message of 18:41 UTC), BUILT in three commits pushed together

- COMMIT 1, THE KIT'S FLIP, alone for the cherry-pick: `src/styles/organicDevices.css` and `tests/ui/sectionFoldKit.test.js` only
  (both byte-equal to `lane/look-panels-2026-12-14` before it). The two glyphs swapped in each of the two pairs: open shows the
  down-pointing small triangle, folded the up-pointing one (`.lk-secfold` and `.lk-fold` alike); 4 bytes of the sheet differ, its
  length equal. Red first: the kit test's two expectations moved and seen red, then the sheet.
- COMMIT 2, THIS LANE'S PINS: `tests/ui/dossierRailLive.test.jsx` (the kit's two rules as read) and
  `e2e/dossier-bookmarks-box.spec.js` (the computed mark at rest and folded), with `DossierRail.jsx`'s own words of the way round.
  MEASURED: no other case of this lane reads a fold's glyph (`git grep` of the two glyphs and of the two `::after` rules over
  tests and e2e).
- THE SAMPLE FIXTURES inline the kit's sheet (`docs/samples/organic-craft/look-*.html`). Counted with a scratch copy of the
  drift guard's loop (not committed): 72 of 72 fixtures stale on the base before the flip, 72 of 72 after; the guard's red is
  the join's, and no fixture is re-recorded here.
- COMMIT 3, A FAULT OF THE UNIT, CURED: a made draft's page read and wrote no folds' key (the part remembered only where a save
  stood), where F5 orders each part's fold remembered and a visitor's page alone writing none. Now a saved page and a made
  draft's page remember by the one key. Red first: the new case of `dossierRailLive.test.jsx` ("A MADE DRAFT'S PAGE remembers its
  folds") red on the uncured part (the remembered fold not read), green with the cure; the plant (the cure taken out) red again,
  the file's sha256 equal after (`2dd4796922c24624b33e24340f3de6c263e9e6665e6e957b6bcd1aff0dc59f18`).

## RESUME PLAN

A successor on another account starts here alone. (1) `git fetch origin lane/box-folds-2026-12-15` and stand at its tip; `npm ci`.
(2) Read this file, `OLD-NEW.md`, the seating message (in `seats/` on the chair's record) and COMMON. (3) The unit is BUILT at
the tip this file is pushed in, and CLOSED (the section above). Nothing remains of the unit; a further unit comes from the chair. (4) Read the chair's
file `docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` for entries naming BOX FOLDS before any further work.
