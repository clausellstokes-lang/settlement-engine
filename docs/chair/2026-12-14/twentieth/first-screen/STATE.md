# FIRST SCREEN 1: STATE (lane `lane/first-screen-2026-12-14`)

Seat: FIRST SCREEN 1, a builder of the twentieth chair. Start file
`docs/chair/2026-12-14/twentieth/prompts/START-FIRST-SCREEN-1.txt` on the chair's record at
`409936cddce69580496197116d9b0ab45f386126` (sha256 `d326058f0d9ab9e2b0ef006aef307a1efe983feed93dfefd6a2b058294007aaf`,
matched at seating). Rulings that bind it: T-20 point 7 (b); T-21 points 1 and 2 (the owner's word re-aiming unit 1); T-22
point 4 (the floating list's rule SIGNED) and point 5 (unit 2 WITHDRAWN; unit 3 made last, only if the line holds).

## WHERE THE LANE STANDS (22:40 UTC on 2026-12-14): CLOSED AT THE SEAT'S LINE
- STEP 1, THE BASE: DONE. The lane made at `374158f6fdf0435e7119eb3b8fb4c33cf9fa9328` (the fifth join's tip).
- UNIT 1, THE FLOATING PANEL (re-aimed by the owner): BUILT, red first, six plants, pushed at `849824bbf57f4ff29c2e6ecb18ae5062ad61deef`.
- UNIT 2 (a visible "Skip"): WITHDRAWN by T-22 point 5 on this seat's measure. Nothing built.
- UNIT 4 (the pictures, owed by T-22 point 4): DONE, nine pairs under `pictures/` with `OLD-NEW.md`, each looked at: no fault of
  this unit shown (the dev server's own "flags" button sits over words at the bottom left, old and new alike, in no served page).
- UNIT 3 (the phone measure): NOT MADE, the seat's line reached (T-22 point 5: last, only if the line holds).

## THE BASE (21:28 to 21:37 UTC)
| What | Result |
|---|---|
| `npm ci` | exit 0 |
| `typecheck:ratchet`, `typecheck:domain:strict`, `lint` | exit 0 each |
| `tests/ui/sectionListLive.test.jsx`, `tests/ui/dossierFrameSwitch.test.jsx`, `tests/ui/dossierRailLive.test.jsx`, `tests/design/organicSectionList.test.jsx`, `tests/components/pipelineRevealSteps.test.jsx`, `tests/components/generateWizardFocus.test.jsx`, `tests/components/postGenCoach.test.jsx` | 7 files, 114 tests, all green |
REDS OF THE BASE FOUND LATER, classed by name and left: `tests/design/dossierDeviceCeilings.test.jsx` ("no cell rose above
its record": the tabs' own counts move, rumors, relationships, economics and others; red with this unit's five source files
put back to the base, the same moves); `e2e/frame-ribbon-shut.spec.js` (its first step's locator,
`section[aria-label*="generator"]` on `/create`, finds nothing on this tree, before any frame logic runs).

## UNIT 1, THE FLOATING PANEL (CONFIRMED, 21:43 to 22:20 UTC)
THE OWNER'S WORD (T-21 point 1 (a)): "that left blank column should not be a column at all but a floating section list". THE
LAW NOW: THE FRAME KEEPS NO MARGIN AND NO COLUMN FOR THE LIST OR THE RAIL, ON ANY FACE. On a desk (the frame's own container
60rem or wider) the rail and the list in it are ONE FLOATING PANEL: a pin of no width (a float the page's lines do not run
round) at the head of the sheet, pinned under the site's header, the panel standing in it over the page at the frame's left.
THE ONE RULE (signed, T-22 point 4): open at rest only where the ground at the left of the frame's own box holds the open panel
whole WHERE IT CAN BE SEEN; else shut at rest to today's ribbon, a press opening it over the page with the sheet's ground and one
hairline round it, shut again by a pick of an entry, a press outside it, or Escape (focus back to the ribbon). The memory key
is read and written only where the panel stands open at rest. A reader's page with no list and no action draws nothing.
Narrower than 60rem the docked row is unchanged.
THE MEASURE (sent to the chair before building): free ground at the frame's left, in px.
| Face | 1366 | 1440 | 1600 | 1920 |
|---|---|---|---|---|
| A signed-out visitor's draft (sheet 1198 wide, centred) | 84 | 121 | 201 | 361 |
| The maker's saved page (the sheet spans the window) | 25 | 25 | 25 | 25 |
TWO FINDS MADE WHILE BUILDING, both measured in the container's browser:
- (a) THE DOSSIER'S CARD CLIPPED AS A SCROLL CONTAINER. `src/components/OutputContainer.jsx` (the card round the whole dossier)
  had `overflow: 'hidden'`, which made the card the scroll container of every sticky part inside it: the rail's pin (today's,
  at the base, too) and the phone's "Jump to" row never docked under the header. Opened and scrolled 700 px at 1366 the panel's
  top stood at -249 px; with `overflow: 'clip'` (which paints the same, and is no scroll container) it stands at 41 px, the
  header's foot. CURED: that one word.
- (b) THE CARD'S CLIP HIDES THE GROUND. Anything standing outside the card is clipped, so a panel in the free ground at the
  sheet's left could never be seen; the card's sideways clip cannot be opened (three tabs hold a span that runs 220 px past the
  card's right edge, a phone's sideways scroll if unclipped). So the ground is counted only up to the nearest clipping box's
  edge: WITH THE CARD AS IT IS, THE PANEL RESTS SHUT ON EVERY FACE AT EVERY DESK WIDTH, a reader's page with a list included
  (T-22 point 4 expected it open on a wide window). Should the card's clip ever open on its left, the same rule stands it open.
THE TESTS, red first at the base (21:46 to 21:49 UTC): `tests/ui/frameFloatingPanel.test.jsx` (new, 13 cases; 6 red at the
base, the rest guarding what must not move) and `e2e/frame-floating-panel.spec.js` (new, 2 cases, both red at the base: the
visitor's column 990 of 1198 px, the maker's 1108 of 1316). Green after the cure: the new file and the frame's four guards, 5
files 76 tests; the e2e 2 of 2 (run through a scratch config pointing at `/opt/pw-browsers/chromium`, never committed).
THE PLANTS, each taken out and the file's sha256 shown equal: the margin's grid put back (`sectionList.css`); the rail drawn
where nothing stands (`SectionList.jsx`); the rule made always open (`DossierRail.jsx`); Escape unheard (`DossierRail.jsx`); the
clipping edge ignored (`DossierRail.jsx`); the card back to `hidden` (`OutputContainer.jsx`, red in the e2e: top -249, foot 41).
Also green by name: `tests/ui/dossierBarLive.test.jsx`, `tests/components/pageCensus.walker.test.jsx`,
`tests/ui/dossierTabGroups.walker.test.js`, `tests/lint/dossierMountRegistry.walker.test.js`, `tests/ui/versionsMount.test.jsx`.

## FOR THE OWNER
- The blank column is gone on every face: the page's column takes the frame's whole width (the visitor's draft at 1366: 990 px
  wide before, 1198 now; the maker's page: 1108 before, 1316 now).
- On the maker's page the list and the actions now rest as the ribbon at the dossier's left edge; one press opens them over the
  page, and they stay pinned under the site's header as the page scrolls; Escape, a press elsewhere or a pick shuts them.
- Because the dossier's card clips at its edge, the panel never stands open at rest in the ground beside the dossier, on any
  face. THE OTHER WAY, his to choose (T-22 point 4): the panel open at rest on the maker's page with the page's words moved
  aside while it stands open.
- NO WORD WAS WRITTEN OR CHANGED: every line the panel prints is the rail's own.

## FOR THE JOINER
FILES OUTSIDE `docs/`: `src/components/OutputContainer.jsx` (ONE LINE, the dossier card's style: `overflow: 'hidden'` to
`'clip'`, with its reason in a comment; no line added; the switch lanes edit this file's router, far from that line);
`src/components/organic/DossierRail.jsx`, `dossierRail.css`, `SectionList.jsx` (its R3 comment only), `sectionList.css`;
`tests/ui/sectionListLive.test.jsx` and `tests/ui/dossierRailLive.test.jsx` (the R3 guard cases re-aimed, below);
`tests/ui/frameFloatingPanel.test.jsx` and `e2e/frame-floating-panel.spec.js` (new). `tests/ui/dossierFrameSwitch.test.jsx` is
NOT changed (JOIN CURES 13 holds it) and stays green. THE TWO SWITCH LANES AND THIS ONE MEET in `OutputContainer.jsx` only if a
switch lane edits the card's line; none of the tabs' files, view files or sheets is touched here.

## SIGNED BY THE SEAT (N-96), and the R3 cases re-aimed under T-21's advance signing
| File | Old | New | Cause |
|---|---|---|---|
| `tests/ui/sectionListLive.test.jsx`, R3 case | the sheet a grid, `--lk-sl-margin` then the column; the column `grid-column: 2`; title "the margin is kept" | the sheet's desk rule sets `--lk-sl-panel` and `--lk-sl-gutter` alone; no `grid` in the sheet; no desk rule places the column; title "NO MARGIN AND NO COLUMN IS KEPT" | R3 struck by the owner (T-21 point 2) |
| `tests/ui/dossierRailLive.test.jsx`, the shut form in the sheet | shut, the sheet's tracks `0 minmax(0, 1fr)` and the column `grid-column: 1 / -1` | no `grid` in the rail's sheet; shut, the column `padding-left: 2.75rem` (the ribbon's clearance, as before) | the same |
| `--lk-sl-margin` renamed `--lk-sl-panel` | the margin's width | the open panel's width | no margin is kept |
COMMON point 16 (b), the cheaper of two honest readings, each named: THE STANDALONE LIST (mounted by no page, only by its own
tests) stands at the head of the column on a desk; WHERE THE FRAME IS NOT LAID OUT (no width: jsdom) the rail keeps the
default it had (open, the memory read), so the rail's memory cases stand unchanged; THE COLUMN KEEPS THE RIBBON'S 2.75rem
CLEARANCE while the panel rests shut and while it is opened over the page, so the page never moves under it.

## FOR THE ONE SIGNING
The look's sample pages are not minted by this seat: the samples that mount the live rail (`LookRailMount.jsx`) now draw the
floating panel; any stored picture of them is listed here for re-minting by the one who signs, not re-recorded.

## NOT BUILT, BY NAME
Unit 2 (withdrawn, T-22 point 5). Opening the card's clip on its left (it would let the panel stand in the ground; three tabs
spill to the right). OPTIONAL FOLLOW-UP, named and not built: the ribbon could stand wholly in the ground where 54 px of it is
free, so the column would need no clearance.

## RESUME PLAN (a successor on another account starts here alone)
1. Read `docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md`, the start file, then T-20 point 7 (b), T-21 point 2 and T-22
   points 4 and 5 in `CHAIR-HANDOFF-TWENTIETH.md` on the chair's record (`lane/chair-2026-11-08`), then any newer entry naming
   FIRST SCREEN: the chair's ruling on the two finds of unit 1 (the card's clip; the panel resting shut on every face) is there.
2. Fetch this lane by name, deepen it, `npm ci`. Base figures above are this tree's (COMMON point 16 (d)).
3. FIRST, THE CHAIR'S CURE OF 22:30 UTC (not begun; the seat's line reached): `overflow: 'clip'` as an inline style is dropped
   whole by a browser that does not know the value, so the card would clip nothing there. Give the card a class instead of the
   inline word, its rule in a sheet the first paint already loads holding `overflow: hidden; overflow: clip;` (hidden first), NO
   LINE ADDED to `src/components/OutputContainer.jsx` (the card is its line 841) and no first-paint figure risen (a rise is a
   stop: measure the eager sheet's size pin first). One case red first in `tests/ui/frameFloatingPanel.test.jsx` (the rule holds
   both declarations, hidden first), one plant. Push it alone and send its sha in one line: the joiner (FIFTH JOIN 11) takes the
   lane when it is pushed and read. Then rerun `e2e/frame-floating-panel.spec.js` (its pin case must stay green).
4. UNIT 3, THE MEASURE THAT BUILDS NOTHING (only if the chair still wants it), by message, one table: as a signed-out visitor at
   390 wide, the front page, the forging and the town's first page (what is cut off, what overlaps, what cannot be reached by
   touch); the sign-in step from "Save with a free account"; a second forging and a reroll; the screen at the day's limit and
   what it tells a person to do. Each fault in a person's words with the file that draws it; nothing cured without the chair's
   word. The way: `npx vite --mode e2e --port 5173` in the background and a scratch Playwright script outside the repository.
5. Close: this file whole; the line `FIRST SCREEN 1 BUILT <sha>`.
