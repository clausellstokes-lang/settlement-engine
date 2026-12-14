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

## UNIT 3, A PRESET'S WORDS AGAINST WHAT IT FORGES (the reader's row 5, FALSE; N-134 point 2 (c)) (11:00 to 11:13 UTC)

RULED: THE WORDS MOVE, THE BIRTHS DO NOT. No generator, no priority value, no threat changes (`archetypePatch` and
every value byte for byte; its case "byte-identical config mapping" green). NO BIRTH MOVES.

THE MEASURE (one sitting, N-96 (e)): all seventeen presets, each forged at every size (thorp 18, hamlet 60, village
240, town 1,500, city 8,000, metropolis 30,000), five seeds each, 510 forges, through the pipeline with the Create
page's own config (the preset's priorities and threat, random sliders off). Read: the governing house and its kind,
the strongest house. A preset writes five priorities and a threat and nothing else; at the thorp and the hamlet every
preset's town is governed by a household, an elder council, a headman or a steward; above that the governing house
follows the house of government the town drew.

OLD BESIDE NEW, the chip's line (its title on the Create page), the owner's to veto. Only the lines that did not hold:

| preset | old line | the measure | new line |
|---|---|---|---|
| Theocracy | Church controls civic life | the church governed 10 of 30 (none at thorp, hamlet, metropolis) | Faith first, above trade and arms |
| Criminal Haven | The guild is the government | crime governed 8 of 30 (none below the town) | Crime first, trade close behind |
| Lawless Frontier | Criminal networks fill the vacuum | crime governed 8 of 30 (none below the town) | Crime first, arms second, on the frontier |
| Merchant Republic | Trade hub; guild security | trade governed 13 of 30 (none below the town); a thorp is no hub | Trade first, above arms and faith |
| Trade Crossroads | Major overland hub; active guilds | the preset sets no road (trade access drawn at random); a thorp is no hub | Trade first by a wide margin |
| Frontier Outpost | Small post on edge of civilisation | the preset forges at every size: 10 of 30 forges a city or a metropolis | Arms first, on the frontier |
| Holy Sanctuary | Peaceful pilgrimage centre | faith governed 6 of 30; a thorp is no centre | Faith first; little crime and few arms |
| Mage City | Arcane research centre | magic governed 4 of 30; a thorp is no centre | Magic first, trade second |
| Safe Province Capital | Peaceful administrative centre | the preset forges at every size: 15 of 30 forges a thorp, hamlet or village | Trade first, in the settled heartland |

Each new line says only what the preset sets: which priority leads, which follows, the threat ("frontier",
"heartland"). STAND, not rewritten (they state the preset's own values or threat): Balanced, Mining Colony's "high
military" half, Military Fortress, Besieged Holdout, Embattled: Creature Threat, Crusader Chapter, Arcane Academy,
Monster Hunters' Lodge. NOT MEASURED, named: Mining Colony's "Resource extraction" (the resources are drawn at random)
and Military Fortress's "Heavily garrisoned" (a garrison is not read here); both are a resource's or a force's claim,
not who governs.

THE NAMES: every name stays in this unit. Three names say who governs or what a place is, and their measure goes to
the chair by message, PROPOSED, NOT BUILT: "Theocracy" (the church governed 10 of 30), "Merchant Republic" (trade
governed 13 of 30, none below the town), "Safe Province Capital" (15 of 30 forges below the town).

(d) THE CREATE PAGE'S SUMMARY WORD: the presets' file has one importer, `CharacterPresetCard.jsx`: the name is the
chip's label, the line its title. No other surface prints a preset's name or line (searched by the file's readers).

THE GUARD: `tests/components/characterPresetLines.test.js` (new): (1) no preset line names a government, a ruler or
a seat; (2) each rewritten line's claim holds against the preset's own values (the named priority leads strictly,
the second is second, the named lowest are lowest, the threat is the one named). Words, so red first and the plant
are released (N-96 (c)); the old lines fail both arms by construction. 28 cases green with `characterPresetCard`.
THE REGISTER: `tests/lint/presumedThings.widened.register.json` loses its one row for the cured line ("temple",
"Church controls civic life"); the walker after: ARM 1 red with twelve rows, THE SAME twelve as the base's own run of
it in a scratch worktree (the compendium's and three "Forge a settlement" lines); the stale-row arm green. The shape
readers' baseline already held an older sha of the presets' file at the base (a base red), so nothing moves there.

FILES: `src/components/generate/characterPresets.js` (nine lines and its header note), `tests/components/
characterPresetLines.test.js` (new), `tests/lint/presumedThings.widened.register.json` (one row out), this STATE.

## SIGNED BY THE SEAT (N-96)

- The cure's choice (N-96 (b)): the wrapper stops being a frame, not a portal per layer; one stylesheet word twice and
  one style key, against a portal in every layer of the class.
- `tests/lint/presumedThings.widened.register.json`: the row ("temple", "root", "Church controls civic life",
  `998aa473ab88a1ca`) out, old 1 row, new 0, cause: the line it banked is cured by unit 3.
- Unit 3's scope (N-96 (b)): "what a town is" read as a claim of size or of a road the preset does not set; a
  resource's or a force's claim named, not measured.
- Unit 3's words (N-96 (b), (e)): nine lines of the place's own terms (trade, arms, faith, magic, crime), shown old
  beside new above.

## FOR THE OWNER'S SIGNING

Nothing.

## NAMED, NOT BUILT

- A preset that also fixes the form of government (N-134 point 2 (c)).
- A layer opened during the arrival's first 1.6 seconds is still framed while the arrival plays (the brief's cure:
  "once the arrival has played"); a portal for the sheet would close that window too.

## FOR THE JOINER

- `src/components/GenerateWizard.jsx`: one line at the arrival's wrapper (the style object) and one comment line
  above it.
- `src/styles/organic.css`: THE ARRIVAL's two rules and its header comment.
- `e2e/tonight-sheet-pinned.spec.js`: new.
- `src/components/TableView.jsx`: one import and the header's size line; `tests/components/tableView.test.jsx`: one
  case.
- `src/components/generate/characterPresets.js`: nine `desc` values and the header note;
  `tests/components/characterPresetLines.test.js`: new; `tests/lint/presumedThings.widened.register.json`: one row
  of the presets' file out (an only-shrinks register: keep the other lanes' removals beside it).
- None of these is a file of the cures' lane, the last plain seat's lane or the pairing's lane, by this seat's
  knowledge at 10:50 UTC.

## RESUME PLAN (a successor on another account starts here alone)

1. A full clone; `git fetch origin lane/first-screens-cures-2026-12-14`; check out its tip; `npm ci`.
2. Read COMMON-NINETEENTH.md and the start file on `lane/chair-2026-11-08`, then the chair's entries after N-134 that
   name this seat.
3. Units 1, 2 and 3 are pushed. Next: the start file's point 5 (read the reader's table as it then stands, send
   the chair the FALSE or BROKEN rows no builder holds, each with its file; build none before the chair's word). Was:
   unit 3
   (presets' words, `src/data/characterPresets.js` or wherever the preset lines live: measure first, every size, a
   few seeds; rewrite only what does not hold; no birth moves).
4. A browser case runs through a scratch config (never committed) pointing at `/opt/pw-browsers/chromium`, with
   `npm run dev -- --mode e2e` on 5173.
