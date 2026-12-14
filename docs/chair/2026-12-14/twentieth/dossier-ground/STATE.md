# DOSSIER GROUND 1: STATE (lane `lane/dossier-ground-2026-12-14`)

Seat: DOSSIER GROUND 1, a builder of the twentieth chair. Brief: `docs/chair/2026-12-14/twentieth/prompts/START-DOSSIER-GROUND-1.txt`
on the chair's record (sha256 `df3bbf9bf57801c0fe52fd3183a6506455335c279ad6657feeae2801a270dcf8`), with T-30 points 1 to 4.

## UNIT 1: THE BASE (written 23:58 UTC on 2026-12-14)

- The lane is made at `6328c32ba4c18cf0c499605a215a82f5a90fd6a8`, the tip of `lane/fifth-join-2026-12-13` read by name
  at seating, letter for letter.
- `npm ci`: exit 0.
- The three gates once: `typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0.
- By name (8 files, 411 tests): 7 files green. `tests/config/viewGrounds.test.js`, `tests/config/viewPages.test.js`,
  `tests/build/washOutlines.test.js`, `tests/components/washWrapper.test.jsx`, `tests/design/siteGrammarSheet.test.js`,
  `tests/components/arrowHeader.test.jsx` (the header's own test, arms (f) and (g) re-cast by the seventeenth chair),
  `tests/ui/dossierFrameSwitch.test.jsx` green.
- RED AT THE BASE, classed and left: `tests/components/dossierPhoneFloorAllViews.test.jsx`, 2 cases ("every line in
  every tab clears its floor ... at phone width" and "desktop is untouched ... pinned to DESKTOP_BASELINE"), each
  `expected 17 to be greater than 100`: the walk finds 17 lines where it wants more than 100. Not this lane's: it is
  red on the join's tip before any change.

## RESUME PLAN

A successor on another account starts here alone:
1. `git fetch origin lane/dossier-ground-2026-12-14` and check out its tip; read COMMON-TWENTIETH, the start file and
   T-30 on the chair's record (`lane/chair-2026-11-08`), then this file.
2. Units 2 to 6 of the start file are open from here: the measure, the build red first, the pictures, the after-runs,
   the close.
