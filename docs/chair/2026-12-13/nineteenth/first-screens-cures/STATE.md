# FIRST SCREENS CURES 1: STATE

Seat: FIRST SCREENS CURES 1, a builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
Branch `lane/first-screens-cures-2026-12-14`, made at `00f72954dc9a6b5e1a3e31919796aa85172bc835` (the joined tree
after merge 35, `lane/fifth-join-2026-12-13`; an ancestor of that lane's tip, read at seating). Start file
`docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-SCREENS-CURES-1.txt` on the record at `ced86aba69f7`, sha256
`81987fa785dd1d53b75b8844495fd4a329d49c36a640c4bcbe16654e3abed452`, matched. The reader's table read at
`efa710996ca4` of `lane/first-screens-read-2026-12-14`.

## STEP 1, THE BASE (10:35 to 10:38 UTC on 2026-12-14)

The checkout unshallowed whole; `npm ci` exit 0. By COMMON point 16 (d) the base figures are the joined tree's
(`docs/chair/2026-12-13/nineteenth/fifth-join/STATE.md`, STEP 1): ratchet 167 / 167, strict 1,113 / 1,113, lint 0
errors and 40 warnings. The three gates run again in the hook at this lane's first push.

## UNIT 1, THE SHEET IS PINNED (the reader's row 2, BROKEN; N-134 point 2 (b)) (10:38 to 10:50 UTC)

THE GUARANTEE: a layer the dossier opens over the page takes the screen and stays on it, in both windows, wherever
the dossier is mounted: its panel lies inside the window when it opens and after the page is scrolled.

THE CAUSE, MEASURED IN THE REAL BROWSER (the dev server in its e2e mode, the container's own chromium): on the page
that makes a settlement, after the arrival had played, the frames inside and around the dossier were the wrapper
`.oc-arrival` (`will-change: transform`, and `transform: matrix(1, 0, 0, 1, 0, 0)` kept by the lay-down's fill
`both`) and the four top-level blocks of the dossier (each `matrix(1, 0, 0, 1, 0, 0)`, the unfold's fill `both`).
Each is the frame of any fixed layer inside it. The sheet's panel at base: desk 1440x900, top 336, foot 1096 at
open, top -211 after a scroll; phone 390x844, top 386, foot 1145 at open (the page jumped to scrollY 432), top -214
after a scroll.

THE CLASS: every fixed layer the dossier opens from inside that wrapper (the sheet, a dialog, a drawer, a pop-up)
had the wrapper as its frame, and those mounted inside one of the four blocks had that block as well. After the cure
NO element inside the wrapper is a frame at rest (desk and phone: no transform, no will-change, no filter, no
contain), so every such layer is laid against the window. The saved dossier's page (`/settlements/:id`) has no frame:
its sheet measured inside the window at base, in both windows. Nothing else of the class was opened one by one: the
measure is of the frames, which a layer cannot escape or meet but through its ancestors.

THE CURE (the first of the two honest cures the brief offers, the smaller): the wrapper and its blocks stop being a
fixed layer's frame once the arrival has played. `src/styles/organic.css`: the arrival's two rules fill `backwards`,
not `both` (the from-state still holds through each block's delay; at the end no transform is kept, and the end
state equals the element's own style). `src/components/GenerateWizard.jsx`: the wrapper's `willChange: 'transform'`
is gone. KEPT: the arrival still plays (its unfold animations read `running` at mount, desk and phone); the
reduced-motion rule is unchanged (duration and delay 0.001ms) and `tests/design/deepCraftArrival.test.js` green;
`OutputContainer.jsx` untouched (its ceiling does not move); no stored picture taken again. STACKING, READ: the frames
were also stacking contexts; inside the wrapper the highest z-index is 3 (the tab strip's scroll buttons 2, two help
marks 3), against the chrome's 35 and above, so nothing of the dossier paints over the sticky toolbar or a pinned bar.

THE PROOF, RED FIRST: `e2e/tonight-sheet-pinned.spec.js` (new), Chromium, four cases: desk 1440x900 and phone 390x844,
each on the page that makes a settlement (no account) and on a saved dossier's page (the suite's own local session
double, flow-c's seed). Each forges a fresh town, waits for the arrival's own animations to finish, opens the sheet,
and reads the panel's box at open and after `scrollBy(0, 600)` (the scroll asserted to have moved).
- ON THE BASE: 2 failed, 2 passed. Desk create: the foot at open past 901. Phone create: the foot at open 1145.47
  against 845. The two saved-page cases passed (no frame there).
- WITH THE CURE: 4 passed.
- THE PLANT, the cure undone whole (both files at the base's bytes): 2 failed (the create cases; the phone foot
  1480.48), 2 passed. Restored; sha256 of both files shown equal to the cured bytes.
- Run through a scratch config (the container's browser at `/opt/pw-browsers/chromium`, one worker, traces off,
  reusing the e2e dev server), never committed; the spec runs unchanged under the repository's own config.

THE TESTS THAT READ THE TWO CHANGED FILES, by name (40 files, 10:45 UTC): 36 green, 4 red (6 cases), and the same 4
files run alone on the base in a scratch worktree: THE SAME 6 CASES RED THERE, THE BASE'S: `deepCraftKillList`
borderRadius and boxShadow, `organicSamples` the fixtures' drift guard, `sectionSearch` 2 (Institutions),
`presumptionClasses.walker` 1 (a ViabilityTab line). No red of this unit.

FILES: `src/styles/organic.css`, `src/components/GenerateWizard.jsx`, `e2e/tonight-sheet-pinned.spec.js`, this STATE.
No import under `src` changed (the edge guard is not owed for this push).

## UNIT 2, THE SIZE'S ONE WORD ON THE SHEET (the sheet's half of the reader's row 8; N-134 point 2 (f)) (10:55 to 10:56 UTC)

THE GUARANTEE: the sheet prints the size by the one reader of a size's word a reader sees (`TIER_LABELS`,
`src/components/new/design.js`), so a thorp's sheet says "Thorpe".

OLD BESIDE NEW, the sheet's header line under the town's name (the owner's to veto):

| size | old | new |
|---|---|---|
| thorp | THORP · 14 pop | THORPE · 14 pop |
| hamlet, village, town, city, metropolis | the token in capitals | the same words (the table's word equals the token) |

THE CURE: `src/components/TableView.jsx` reads the size through `TIER_LABELS` (a token the table lacks prints as
before). THE PROOF: one case in `tests/components/tableView.test.jsx` (a thorp of 14 reads "THORPE · 14 pop", no
"THORP"): red on the base's TableView (1 failed, 6 passed), green with the cure. Words, so no plant is owed (N-96
(c)). The edge guard `tests/architecture/engineCoreLazyEdge.test.js` by name: GREEN, 3 of 3, NO EDGE ADDED (the new
import is `./new/design.js`). The tests that read TableView and the size word's census, by name (10 files): 9 green;
`deepCraftKillList` 2 red, the base's (the same two cases red on the base in unit 1's run).

FILES: `src/components/TableView.jsx`, `tests/components/tableView.test.jsx`, this STATE. The dossier's own header
row is not this seat's (the cures' builder's).

## UNIT 3, A PRESET'S WORDS AGAINST WHAT IT FORGES: NOT YET BUILT

## SIGNED BY THE SEAT (N-96)

- The cure's choice (N-96 (b)): the wrapper stops being a frame, not a portal per layer; one stylesheet word twice and
  one style key, against a portal in every layer of the class.

## FOR THE OWNER'S SIGNING

Nothing.

## NAMED, NOT BUILT

- A layer opened during the arrival's first 1.6 seconds is still framed while the arrival plays (the brief's cure:
  "once the arrival has played"); a portal for the sheet would close that window too.

## FOR THE JOINER

- `src/components/GenerateWizard.jsx`: one line at the arrival's wrapper (the style object) and one comment line
  above it.
- `src/styles/organic.css`: THE ARRIVAL's two rules and its header comment.
- `e2e/tonight-sheet-pinned.spec.js`: new.
- `src/components/TableView.jsx`: one import and the header's size line; `tests/components/tableView.test.jsx`: one
  case.
- None of these is a file of the cures' lane, the last plain seat's lane or the pairing's lane, by this seat's
  knowledge at 10:50 UTC.

## RESUME PLAN (a successor on another account starts here alone)

1. A full clone; `git fetch origin lane/first-screens-cures-2026-12-14`; check out its tip; `npm ci`.
2. Read COMMON-NINETEENTH.md and the start file on `lane/chair-2026-11-08`, then the chair's entries after N-134 that
   name this seat.
3. Units 1 and 2 are pushed. Next: unit 3
   (presets' words, `src/data/characterPresets.js` or wherever the preset lines live: measure first, every size, a
   few seeds; rewrite only what does not hold; no birth moves).
4. A browser case runs through a scratch config (never committed) pointing at `/opt/pw-browsers/chromium`, with
   `npm run dev -- --mode e2e` on 5173.
