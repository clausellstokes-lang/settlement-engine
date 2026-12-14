# DOORS 18 — STATE (lane/doors-debts-2026-12-08)

STATE: base d455697c1a431b32e858c163dbf573a754710f18 (the fourth join's tip when seated: D-cures merged
after the start file's 21297794ce, which is its ancestor). Part 1 BUILT (fb672be739), Part 2 BUILT (783ef8626b),
Part 3 BUILT (88c69e0d7a); first close DOORS 18 BUILT 88c69e0d7a (accepted). Part 4 (the chair's third unit,
16:57 UTC) BUILT after merging the join's tip 58358e2b8b (merge c7b202ed53); second close f5fb5ef27c (accepted).
Part 5 (the chair's fourth unit, the square door) BUILT on 1aeee92d6a in 5f76ca8e8f; third close DOORS 18 BUILT 5f76ca8e8f (accepted).
Part 6 (the chair's fifth unit, T-31) BUILT in b4238f51c5; fourth close DOORS 18 BUILT b4238f51c5.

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

## Part 5 — the square door (the chair's fourth unit, 17:23 UTC, on the owner's word; BUILT, CONFIRMED)

The owner (the chair's chat, 2026-12-08 about 17:20 UTC) answered the question T-23 kept for him: the door's panel
is squared with the rest of the rebuilt site. So the "Under development" panel has no rounded corner, on all four
doors (this overrules W-140's accepted corner and T-4 (c) on that one point only).

Base: fast-forward to the join's tip 1aeee92d6a89164e7519ff5687c34e28f90cf152 (it holds both earlier merges of
this lane); `git rev-parse HEAD` = 1aeee92d6a.

Measure: the panel's inline style carries no radius (`background: INK`, `color: GOLD`, padding, centring); its one
corner came from `src/styles/underDevelopment.css` (one rule: `[data-under-development] { border-radius:
var(--radius-sm); }`), imported at `UnderDevelopment.jsx:34`. Search of src, tests, e2e, scripts: only the
component (its header lines 9-10 and 25-26, and the import) and the stylesheet itself name it. No test pins the
door's chunk, the stylesheet's name, or a count of stylesheets. (SurveyorDoor's corner comments are another door.)

THE GUARD (`tests/components/underDevelopmentDoors.test.jsx`, one arm, "the door is square (the owner, 2026-12-08)"):
(i) the rendered panel of each of the four doors has no `radius` in its own style (helper-anchored by its
`background`); (ii) no `.css` under src (comments blanked) has a rule whose selector names `data-under-development`
(not the mark's `-mark`) and sets any `border…radius`, the detector first shown to bite on three probes; files
walked asserted > 0: **7 at the base, 6 after**; (iii) `UnderDevelopment.jsx` imports no stylesheet (its imports
shown read: `./theme.js` among them).
RED FIRST at the base: `AssertionError: a stylesheet under src rounds the door's panel (7 walked)` listing
`src/styles/underDevelopment.css: [data-under-development]`, at underDevelopmentDoors.test.jsx:312.

THE CHANGE: `src/styles/underDevelopment.css` deleted; its import removed; the header now says "flag and the
lettering's outlines only" (was "… and its own stylesheet only") and "The panel is square, no rounded corner, by the
owner's word of 2026-12-08 (squared with the rest of the rebuilt site)." (was "Its corner is the theme's small
radius token, set by the door's own stylesheet …"). Nothing else of the panel moved (ground, padding, lettering,
hairlines). The token `radius.sm` untouched.

PLANT M-47 (`plants.py M-47a M-47b M-47c`), each restored sha256-equal:
- a: the rule put back in ANOTHER stylesheet (`src/styles/a11y.css`, inside an `@media`, a longhand
  `border-top-left-radius`): red `a stylesheet under src rounds the door's panel (6 walked)` at :312.
- b: `borderRadius: 4` inline on the panel: red `EXCLUSION [the realm panel's own style]` at :301.
- c: a stylesheet import put back on the door: red `the door imports a stylesheet: expected [ '../styles/a11y.css' ]` at :317.

GATES by name (after): underDevelopmentDoors 26 passed; doorMounts.walker 9 passed; doorSites.walker 4 passed;
deepCraftKillList 4 passed; anchor walker 9 passed (list empty); `VERIFY_DIST=1` firstPaintNonJs 8 passed on the
fresh build. Re-cast: NOTHING (no test pinned the chunk, the stylesheet's name or a count).

THE KILL LIST's four (they assert equality with their ceilings, so passing = the figure): borderRadius 82,
boxShadow 59, rgbaLiterals 158, tintedCallouts 160, before and after.

SIZES (`sh docs/chair/2026-12-08/seventeenth/doors-debts/tools/door-sizes.sh <out>`, one production build each side;
the owner's sizes list, not this seat's to sign):

| | before (1aeee92d6a) | after |
|---|---|---|
| index.html | 8,345 | 8,345 |
| render-blocking CSS (index-CgM5Al90.css, same hash) | 19,742 raw / 4,994 gz | 19,742 / 4,994 |
| entry JS (index-*.js) | 490,007 raw / 155,924 gz | 489,956 / 155,928 |
| the door's JS chunk (UnderDevelopment-*.js) | 30,711 raw / 10,166 gz | 30,711 / 10,168 |
| the door's own lazy CSS (UnderDevelopment-*.css) | 57 raw / 99 gz | gone |

First paint's non-JS terms are unchanged: the door's stylesheet was a lazy file of the door's chunk, never
render-blocking; the entry JS falls 51 B raw (its dependency map loses that file's path; gzip +4, hash jitter).
DOORS 14's "+152 B raw to first paint" is therefore NOT reproduced by this measure as a render-blocking term.

Census (the owner's figure; already red): live after = files 4159 / parked 561 / credited 3598 / titles 33743 /
suiteTitles 9525 (the new arm is one test title and one suite title in a credited file); not measured on this
base before the change (UNVERIFIED delta).

## Part 6 — the join's presumed-things red, banked by hand (the chair's fifth unit, T-31; BUILT, CONFIRMED)

On my tip (f33dfe5604) `node scripts/presumed-things-door.mjs --check` exited 1 with ONE fresh hit and nothing
stale: `src/components/generate/PlaceInRegionCard.jsx  house: library  22832a6b59d97ed1  "No campaigns yet. Create
one in the Library, then return here."` (the draw lane's line, 7a0b0c124; it names the site's own Library page).

Banked BY HAND in `tests/lint/presumedThings.widened.register.json`, `arm1` (a new file key, in the keys' sorted
order): `["house: library", "after-base: site-library-2026-12", "No campaigns yet. Create one in the Library, then
return here.", "22832a6b59d97ed1"]`. The three reasons of T-31 (`after-base: words-2026-12`, `after-base:
site-library-2026-12`, `after-base: site-verb-2026-12`) appended as the last three keys of `reasons`, texts byte for
byte from the chair's message. Written as the door writes it (`JSON.stringify(register, null, 1)` + newline; the
file was first shown to round-trip byte for byte); `git diff`: the three reasons, the comma on the line above,
the one row with its file key, nothing else. The walker's matcher untouched; the line not reworded.

After: `--check` exit 0 (fresh 0 · stale 0 · banked 4629); `tests/lint/presumedThings.walker.test.js` 43 passed.
Plant M-48 (`plants.py M-48`; the row's hash ...d1 -> ...d2): red in ARM 1's "every source literal … has its row"
(:455, the fresh hit) and "no stale row" (:459); restored, sha256 equal (c4fac956…).

## Left red, and whose

- (At the first close) anchor walker: doorMounts.walker (3); park arm 107 > 106 by its one `test.each` — the
  doors lane's; D-doors cleared the anchor list (Part 4: the anchor walker is green on the merge). The park arm
  was not re-run after the merge (not asked).
- Census: already red before this seat (+124/+17/+107/+558/+159 against the register) — the owner's figure.

## LEFT, AND WHY

- deityAssignmentPanel 100, 160, 181, 193: banked debt older than the draw lane, under the file's frozen row of 4 (the chair's ruling of 16:40 UTC: the file back to its row, no lower); their cure comes with the row's lowering on a later ticket.

## NEXT

Nothing. The one report sent to the chair at the close.
