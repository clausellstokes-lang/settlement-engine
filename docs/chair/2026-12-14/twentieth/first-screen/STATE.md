# FIRST SCREEN 1: STATE (lane `lane/first-screen-2026-12-14`)

Seat: FIRST SCREEN 1, a builder of the twentieth chair. Start file
`docs/chair/2026-12-14/twentieth/prompts/START-FIRST-SCREEN-1.txt` on the chair's record at
`409936cddce69580496197116d9b0ab45f386126` (sha256 `d326058f0d9ab9e2b0ef006aef307a1efe983feed93dfefd6a2b058294007aaf`,
matched at seating). Ruling that seats it: T-20 point 7 (b) of `CHAIR-HANDOFF-TWENTIETH.md`.

## WHERE THE LANE STANDS (21:38 UTC on 2026-12-14)
- STEP 1, THE BASE: DONE. The lane made at `374158f6fdf0435e7119eb3b8fb4c33cf9fa9328` (the fifth join's tip, read by name).
- UNIT 2 (a visible "Skip" on the forging screen): STOPPED, a measure that refutes the start file (below). Sent to the chair.
- UNIT 1 (the empty margin), UNIT 3 (the phone measure), UNIT 4 (the pictures): NOT BEGUN.

## THE BASE (21:28 to 21:37 UTC)
| What | Result |
|---|---|
| `npm ci` | exit 0 |
| `typecheck:ratchet` | exit 0 |
| `typecheck:domain:strict` | exit 0 |
| `lint` | exit 0 |
| `tests/ui/sectionListLive.test.jsx`, `tests/ui/dossierFrameSwitch.test.jsx`, `tests/ui/dossierRailLive.test.jsx`, `tests/design/organicSectionList.test.jsx`, `tests/components/pipelineRevealSteps.test.jsx`, `tests/components/generateWizardFocus.test.jsx`, `tests/components/postGenCoach.test.jsx` | 7 files, 114 tests, all green |
No red at the base.

## THE MEASURE THAT REFUTES UNIT 2 (21:33 to 21:37 UTC)
The start file says the Escape key skips the forging screen. MEASURED, on this base, by the container's own browser at 1366 by
768 as a signed-out visitor (the e2e dev server's local data; "Forge your first settlement", then "Forge a town"): the forging
screen ("Forging <name>...", its ten steps) stands; Escape pressed with the focus on the page's body, on the screen's own card,
and on the first link a Tab reaches: IN EVERY CASE THE SCREEN STAYS, and leaves only at the end of its own window (about 7 s
after it showed, with or without the key).
THE SOURCE AGREES: `src/components/generate/PipelineReveal.jsx` holds no key handler, and its header says the reveal has no
Skip and no Escape fast path, owner-signed. THE OWNER'S OWN COMMIT `a52a88b1c9c4aebf59443ec509e34ece48a6ae37` (2026-06-22,
"loading reveal plays through"), point 1: "The pipeline reveal no longer has a Skip button or Escape fast-path: it plays to
completion so the first dossier view is the finished settlement." It removed both the Escape handler and a visible "Skip".
So the unit as worded ("Skip", doing what Escape does there today) has nothing to copy, and a "Skip" would reverse the
owner's own decision. NOTHING OF UNIT 2 IS BUILT. The chair rules.

## FOR THE OWNER
Nothing yet.

## FOR THE JOINER
No file outside `docs/` is changed yet.

## SIGNED BY THE SEAT (N-96)
None yet.

## FOR THE ONE SIGNING
None yet.

## NOT BUILT, BY NAME
Unit 2, by the stop above.

## RESUME PLAN (a successor on another account starts here alone)
1. Read `docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md`, the start file above and T-20 point 7 (b) on the chair's record
   (`lane/chair-2026-11-08`), then the chair's entries newer than T-20 that name FIRST SCREEN or this lane: the ruling on
   unit 2's stop is there.
2. Fetch this lane by name, deepen it, `npm ci`. The base figures above are this tree's (COMMON point 16 (d)).
3. UNIT 1, THE EMPTY MARGIN (not begun). The seat's reading so far, unexecuted: the rail (`src/components/organic/DossierRail.jsx`)
   hands no actions on a page with no save (`owner = !!save && !!handlers`), and `SectionList.jsx` then renders no rail at all
   (`stands = listed || !!more`), yet the sheet's desk rule in `sectionList.css` (`.lk-sl-sheet` grid, a 13rem margin) keeps the
   margin. A tab of the new look prints the kit's page, an element of class `lk-page` (every twin under
   `src/components/organic/proving/`; no live tab outside `src/components/organic/` prints it). A cure by the sheet alone:
   inside the rail's desk query, a sheet that holds no rail and whose column holds no `.lk-page` is drawn as a block. The
   list's sheet test forbids the text `.lk-page` in `sectionList.css`, so the rule would sit in `dossierRail.css`. jsdom
   evaluates `:not(:has(> a, > b c))` correctly (probed). Measure the faces first in a browser, then tests red, then cure.
4. Units 3 and 4 as the start file words them.
