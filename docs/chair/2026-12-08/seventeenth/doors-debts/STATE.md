# DOORS 18 — STATE (lane/doors-debts-2026-12-08)

STATE: base d455697c1a431b32e858c163dbf573a754710f18 (the fourth join's tip when seated: D-cures merged
after the start file's 21297794ce, which is its ancestor). Part 1 BUILT (fb672be739), Part 2 BUILT (783ef8626b),
Part 3 BUILT (88c69e0d7a); first close DOORS 18 BUILT 88c69e0d7a (accepted). Part 4 (the chair's third unit,
16:57 UTC) BUILT after merging the join's tip 58358e2b8b (merge c7b202ed53); closed again at the head of the
last commit's subject.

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

## THE SURPRISE, AND MY CALL (sent to the chair at once; the chair's word of 16:40 UTC: the call stands)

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

## Part 2 — the park (BUILT, CONFIRMED)

`tests/store/customContentDrawRuntime.test.js`: the two `it.each(STATES)` are now two plain parameterless
tests, each looping over the 36 rows in its body and awaiting each row in turn. Each row starts as it did
under `it.each`: the pristine store (`useStore.setState(pristine, true)`) and the door closed (the afterEach
before each row), then the arm's own steps unchanged, in the same order (the opened arm's module import kept
after the answer, as it was). Every assertion carries its row's label (`closed: <label>` / `opened: <label>`);
a throw that is not an assertion of its own (a property read of a null answer) is relabelled with the row by a
module-level `named`, so any red names the row as the `$label` title did. No new `each`, no row parameter.

Counts (tool: `count-assertions.py`, vitest's own assertionCalls per test):

| | tests | rows run | assertions |
|---|---|---|---|
| before (base) | 74 (2 plain + 36 closed + 36 opened) | 72 | 195 (3 + 84 + 108) |
| after | 4 (2 plain + 1 closed + 1 opened) | 72 | 195 (3 + 84 + 108) |

Plant M-44 (`plants.py M-44`; in the test's `put`, the switch flipped off for the one row "library held ·
environment env-account · switch true · campaign pinned"): red in BOTH arms naming that row —
`AssertionError: closed: library held · environment env-account · switch true · campaign pinned: expected
{ customContent: {}, …(3) } to strictly equal …` and `TypeError: opened: library held · environment env-account ·
switch true · campaign pinned: Cannot read properties of null (reading 'scope')`. Restored, sha256 equal. (Its
first run showed the opened arm's TypeError WITHOUT the row; `named` was added for that, and the plant re-run.)

Park arm after: `expected 107 to be less than or equal to 106`; the full list no longer names the runtime
file; the one above the ceiling is `tests/components/doorMounts.walker.test.js` (the doors lane's; named, not moved).

Census (the owner's figure; already red; re-pinned NOTHING; read by `CENSUS_STASIS=1`):

| | files | parked | credited | titles | suiteTitles |
|---|---|---|---|---|---|
| frozen register | 3996 | 541 | 3455 | 33093 | 9326 |
| live, base | 4120 | 559 | 3561 | 33646 | 9484 |
| live, after | 4120 | 558 | 3562 | 33651 | 9485 |

The runtime file left the park: parked -1, credited +1, titles +5, suiteTitles +1. The file now has 4 `it` and
1 `describe`; how the walker's title count reaches +5 from it was NOT traced (UNVERIFIED; the figures are executed).

## Part 3 — the guide's test pins the mark's old golds (the chair's second unit, T-23; BUILT, CONFIRMED)

Base: d455697c1a already holds both lanes (the guide test came with D-guide 149b642c5c, the re-coloured mark with
D-cures a3e45a3512), so nothing was merged. (The join's tip has since moved to 5783ac411b, wave 0; not needed here.)

Measure: `src/components/UnderDevelopmentMark.jsx` sets `color: ground === 'dark' ? GOLD_B : GOLD_TXT_PAINTED`,
both imported from `./theme.js` (GOLD_B #D9B566 = L.GOLD_B; GOLD_TXT_PAINTED #5C461B, re-exported from
`design/tokens.js`); `ground` defaults to 'light'. The test pinned GOLD (#C9A24C) and GOLD_TXT (#6A511F).

Red first on the base: `doorsGuideLivingWorld.test.jsx:61` `expected 'rgb(217, 181, 102)' to be 'rgb(201, 162, 76)'`.
Cure: the test imports GOLD_B and GOLD_TXT_PAINTED from `src/components/theme.js` (where the mark imports them),
with a comment naming the mark as their source; the dark-ground pin reads GOLD_B, the light-ground pin
GOLD_TXT_PAINTED. Every assertion kept (the mark present twice, its place, its colour per ground, both buttons
withheld, nothing navigated). After: 2 tests passed.

Plant M-45 (`plants.py M-45`; the mark's dark-ground colour set to GOLD_TXT_PAINTED in the component): red at
doorsGuideLivingWorld.test.jsx:63 `expected 'rgb(92, 70, 27)' to be 'rgb(217, 181, 102)'`. Restored, sha256 equal.

The guide lane's other nine test files by name (aboutCurrent, doorsGuideAboutManifesto, doorsGuideCatalogFaith,
doorsGuideDecreeRung, doorsGuideHowToUse, doorsGuideRegistryHubs, doorsGuideShareCanon, doorsGuideSites,
underDevelopmentMark): 9 files, 34 tests passed before and after. No other file reads the guide test.
Anchor walker after Part 3: unchanged (red only by doorMounts.walker).

## Part 4 — the wave-0 negative (the chair's third unit; BUILT, CONFIRMED)

Merged `lane/fourth-join-2026-12-06` at 58358e2b8beed66b42e357d8f35ade40cb975d9f (FOURTH JOIN DOORS 5: D-doors
clean) into this lane: clean, merge commit c7b202ed53; package files unchanged.

Red first, the anchor walker by name on the merge: 1 failed | 8 passed, its list ONE file:
`tests/components/surveyorDoorPress.test.js: 1 un-anchored negative assertion(s) at line(s) 34 (frozen ceiling 0)`
(SITE-DEFECTS B, dfbe334d1e). No other wave-0 file listed; the mounts walker has left the list (D-doors).

Cure: MARKER, on the assertion's own line. The negative is a regex with metacharacters
(`/(^|[;\s])transform\s*:/`), which `toContain` cannot express, so the helper does not fit; its subject `door`
(the `.sf-door-tab` rule body) is proven present on the line above (`toBeTruthy`, 'anchor: the door has its rule')
and matched for `translate` on the line below. The assertion is unchanged.

Plant M-46 (`plants.py M-46`; `transform: translateY(-50%)` added to `.sf-door-tab` in src/index.css): red at
surveyorDoorPress.test.js:34 `expected '\n  position: fixed;\n  transform: tr…' not to match /(^|[;\s])transform\s*:/`.
Restored, sha256 equal. The file by name: 2 passed. No other file reads it.

The anchor walker by name after: 9 passed (exit 0); its list is EMPTY.

## Left red, and whose

- (At the first close) anchor walker: doorMounts.walker (3); park arm 107 > 106 by its one `test.each` — the
  doors lane's; D-doors cleared the anchor list (Part 4: the anchor walker is green on the merge). The park arm
  was not re-run after the merge (not asked).
- Census: already red before this seat (+124/+17/+107/+558/+159 against the register) — the owner's figure.

## LEFT, AND WHY

- deityAssignmentPanel 100, 160, 181, 193: banked debt older than the draw lane, under the file's frozen row of 4 (the chair's ruling of 16:40 UTC: the file back to its row, no lower); their cure comes with the row's lowering on a later ticket.

## NEXT

Nothing. The one report sent to the chair at the close.
