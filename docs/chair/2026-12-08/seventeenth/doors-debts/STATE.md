# DOORS 18 — STATE (lane/doors-debts-2026-12-08)

STATE: base d455697c1a431b32e858c163dbf573a754710f18 (the fourth join's tip when seated: D-cures merged
after the start file's 21297794ce, which is its ancestor). Part 1 BUILT; Part 2 next (see the foot).

Seat: DOORS 18 of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Start file:
`docs/chair/2026-12-08/seventeenth/prompts/START-DOORS-18.txt` on `lane/chair-2026-11-08`.
Scope: five test files only, no product file, no walker, no register.
Every figure below was EXECUTED by this seat (CONFIRMED) unless marked otherwise. Times from `date -u`.

## Measure first, red first (on the base, before any edit; CONFIRMED 2026-12-08 16:37 UTC)

- Anchor walker (`npx vitest run tests/lint/negativeAssertionAnchor.walker.test.js`): 1 failed | 8 passed;
  "no NEW un-anchored negative" red by five files: customContentDrawComposer 5 (116, 117, 118, 124, 125;
  ceiling 0), deityAssignmentPanel 5 (100, 160, 181, 193, 221; **frozen ceiling 4**), doorMounts.walker 3
  (not mine), doorsWorksRows 2 (143, 158; ceiling 0), customContentDrawRemote 3 (104, 105, 106; ceiling 0).
- Park arm (`-t "EACH-FAMILY PARK DEBT"`): `expected 108 to be less than or equal to 106`; the full list
  (tool below) names `tests/store/customContentDrawRuntime.test.js` and `tests/components/doorMounts.walker.test.js`.
- Census (the walker's own read-only `CENSUS_STASIS=1` switch): live files=4120 parked=559 credited=3561
  titles=33646 suiteTitles=9484; frozen 3996/541/3455/33093/9326 (already red, the owner's figure; re-pinned NOTHING).

## THE SURPRISE, AND MY CALL (sent to the chair at once, vetoable)

deityAssignmentPanel carries a frozen row of 4 in FROZEN_UNANCHORED_NEGATIVES. Only line 221 is debt (added by
28a86f5feb, the draw lane); 100/160/181/193 are the row's legacy four. Anchoring all five drops the file to 0 and
reds the walker's "inventory honesty" arm (actual < ceiling: "LOWER the row"), a register not mine to move. So
ELEVEN sites are cured, not fifteen; the legacy four go with a later lowering of the row by the chair's signing.

## Part 1 — the un-anchored negatives (BUILT, CONFIRMED)

| file | site (base line) | cure | anchor / proof |
|---|---|---|---|
| customContentDrawComposer | 116 | helper | `expectAbsentWithAnchor(o.institutions, 'Ashen Chapter House', 'Access to parish church')` |
| customContentDrawComposer | 117 | helper | anchor `'The Faithful Assembly'` (a catalog religious faction) |
| customContentDrawComposer | 118 | helper | anchor `'religious'` (the custom faction's own category, from the catalog) |
| customContentDrawComposer | 124 | helper | `'Compendium'` absent, anchor `'Every catalogued power is already present.'` (same render) |
| customContentDrawComposer | 125 | helper | `'incl. custom'` absent, anchor `'Pick from the full catalog'` (same render) |
| deityAssignmentPanel | 221 | marker | same-line: the same textContent matches /Aurelion/ two lines up (regex is `/i`; toContain would narrow it) |
| customContentDrawRemote | 104, 105, 106 | marker + new proof | new line above: `expect(born).toHaveProperty('settType', 'town')`; each negative keeps its matcher with a same-line marker |
| doorsWorksRows | 143 | helper | `'Awaken'` absent, anchor `'Faith'` (the teaser's heading, same container) |
| doorsWorksRows | 158 | helper | `'Charter a road'` absent, anchor `'Link as Neighbour'` |

Seven by the helper, four by a marker. The helper sites were regexes with no flags and no metacharacter but
`\.`, so `toContain` of the literal is the same test; no assertion was removed or loosened.

After: anchor walker 1 failed | 8 passed, the one red naming ONLY `tests/components/doorMounts.walker.test.js`
(the doors lane's; named, not moved). Inventory honesty green.

Plants (tool: `python3 docs/chair/2026-12-08/seventeenth/doors-debts/tools/plants.py M-40 M-41 M-42 M-43`):
- M-40 (test: the door opened in the composer's closed arm): red `EXCLUSION [closed: catalog institutions offered]`. Restored, sha256 equal.
- M-41 (src DeityAssignmentPanel: "Upgrade to premium" rendered beside the carried patron): red at deityAssignmentPanel:221 `not to match /Upgrade to premium/i` (also a legacy positive arm at 180). Restored, sha256 equal.
- M-42 (test: the door opened in the remote's closed deity arm): red `expected { settType: 'town', …} to not have property "primaryDeityRef"`. Restored, sha256 equal.
- M-43 (src LinkNeighbourCard: "Charter a road" in its heading): red `EXCLUSION [row 19: the link card]`. Restored, sha256 equal.

## Gates run (T-2; CONFIRMED)

- The five files by name: 5 files, 42 tests passed (exit 0).
- Files that name the five (comments only, none reads them): launchLock.upsells, postGenCoach,
  customContentTunablesRuntime: 3 files, 53 tests passed (exit 0). The readers are the two walkers.
- Anchor walker: as above. Park arm and census: below (after Part 2).

## Tools (committed; run from the repository root)

- `sh docs/chair/2026-12-08/seventeenth/doors-debts/tools/park-list.sh <outfile>` — the park arm's FULL name list
  (a throwaway copy of the walker, deleted on exit) and the live census by the walker's own `CENSUS_STASIS=1`.
- `python3 docs/chair/2026-12-08/seventeenth/doors-debts/tools/plants.py [M-40 … M-44]` — the plants, restored sha-equal.
- `python3 docs/chair/2026-12-08/seventeenth/doors-debts/tools/count-assertions.py <test file>` — tests and
  assertions made, per arm, by vitest's own assertionCalls (the file restored sha-equal).

## NEXT

Part 2: `tests/store/customContentDrawRuntime.test.js`, the two `it.each(STATES)` to plain parameterless tests.
