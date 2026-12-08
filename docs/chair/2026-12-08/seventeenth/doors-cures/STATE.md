# DOORS 19 (the doors' cures): STATE

STATE: base `git rev-parse HEAD` = 42626583b7535db1098c9b16f2c7da27aa54f4ef (the tip of `lane/doors-debts-2026-12-08`,
as the seating prompt gives). Branch `lane/doors-cures-2026-12-08`. Start file:
`docs/chair/2026-12-08/seventeenth/prompts/START-DOORS-19.txt` on `lane/chair-2026-11-08`. No pull request.

The steps of what the reader found are by message only and are not in this file. This file says what is guaranteed.

ORDER OF UNITS (seating prompt): UNIT 2, UNIT 1, UNIT 3, UNIT 5, UNIT 4's measure. One commit a unit.

| unit | status | commit |
|---|---|---|
| 2 (no stage of the workshop starts or prices the compile while custom content is closed) | BUILT, CONFIRMED | 62591fc291 |
| 1 (the share pages ask for nothing of the share while a share door is closed) | STOP, sent to the chair by message; awaits the ruling | |
| 3 (an account import makes no custom content while it is closed) | BUILT, CONFIRMED | this commit |
| 5 (census rows D10, D11, D12, the DM Screen's empty line, SB3) | NEXT | |
| 4 (measure: the signed-in load's reads) | not started | |

## UNIT 2: BUILT

GUARANTEE: while custom content is closed, the workshop's Corpus stage (whose draft compiles custom content) keeps its
tab and shows the custom content door in its body's place, as the Content stage does: no draft control, no price, no
request to the compile's function. The workshop still opens on its first open stage (Build). With the door opened by
the helper, the stage mounts its body as before, and its draft asks the compile's function.

- CURE: `src/components/surveyor/SurveyorWorkshop.jsx` `stageDoor`: one row (`corpus` asks `doorClosed(DOOR.CUSTOM_CONTENT)`),
  and the header's sentence on which stage takes which door. W-145's "left" for this stage is withdrawn (T-35).
- RED FIRST (CONFIRMED): `tests/components/doorsCuresCorpusCompile.test.jsx`, the real Corpus body, a recording double for
  the client's function transport and for every fetch. At the base: 2 failed, 2 passed of 4 (the two closed arms red: no
  door; the door-open arm green: the draft asks `custom-content`). At the tip: 4 of 4.
- PLANT (CONFIRMED): the new `stageDoor` row deleted: 2 failed of 4; restored, sha256 equal (f22b517d393cdbe4).
- RE-CAST, to the ruling (T-35 withdraws W-145's "left"): `tests/components/doorsWorksSurveyor.test.jsx`, the closed
  arm that read "Build in its settlement scope, Apply and Corpus mount their bodies as before" now holds Build and Apply
  mounting and Corpus showing the custom content door with its body never imported. Nothing dropped; it asserts more.
- TABLE ROW: `tests/helpers/doorSites/works.js`, the workshop row's `what` names the Corpus stage.
- GATES (CONFIRMED): the doors' tests and walkers and every test reading the changed file, 53 files by name
  (`grep -rl underDevelopment tests` plus `surveyorDoor`, `bottomAnchoredChrome.walker`, `surveyorPanelsLazy`,
  `campaignRuntimeRouteGate`, `doorRouter`): 53 of 53 files, 453 passed, 2 skipped.
- WALKERS for the added test file: `tests/lint/negativeAssertionAnchor.walker.test.js` green at base and tip (the file has
  no `not.toContain`, `not.toMatch` or `not.toHaveProperty`). `tests/lint/sovereigntyLightingContract.walker.test.js`:
  ITS CENSUS IS RED ON THE BASE, not this lane's: the estate's file count is 4159 at the base against its recorded 3996;
  4160 at the tip (+1, this file). Nothing re-recorded; named for the chair.
- `tests/lint/presumedThings.walker.test.js` with `tests/lint/styleLaw.walker.test.js`, by name: 63 of 63 at the base
  (exit 0) and 63 of 63 at this unit's tip (exit 0). (The base's commit subject names the presumed walker alone 43 of
  43; not re-run alone.)
- WORDS: none changed in this unit.

## UNIT 3: BUILT

GUARANTEE: while custom content is closed, an import of an account's export writes no custom content (neither the
archive writer nor the pack writer is called) and says so in one sentence, in place of the tier's line; no line of the
result names the paid tier. An export that holds no custom content imports as before, with no notice. With the door
opened by the helper, the import is what it was.

- CURE: `src/store/accountImportBody.js`: the registry is asked before the tier in the archive branch and in the pack
  branch; an archive whose ledger holds nothing (no definition, revision, pack, pack version, pack entry or environment)
  is no custom content while the door is closed.
- MEASURED FIRST (CONFIRMED, executed): every account export calls the archive export, and an account with no custom
  content exports an archive whose ledger is EMPTY (`definitions:0 revisions:0 packs:0 packVersions:0
  packEntryDefinitions:0 packVersionEntries:0 environments:0 commandReceipts:0`). So a cure that skipped every archive
  would have stopped every import of a current export. Hence the empty-ledger rule.
- WHAT THE REST OF THE IMPORT DOES, named for the chair: an archive that HOLDS custom content stops the whole import,
  as the base does for any archive it cannot restore ("... No dependent settlements or campaigns were imported."): the
  base's own rule, since the settlements carry provenance receipts that need the archive's ids. An older envelope's
  pack is skipped with the sentence and the rest imports.
- FOUND ON THE BASE, NOT THIS LANE'S (CONFIRMED by the test's free arm at the base): an account the tier does not admit
  cannot import ANY current export, because the empty archive meets the tier's refusal and stops the import with
  "Custom-content import needs premium. No dependent settlements or campaigns were imported." While the door is closed
  the empty archive no longer meets that refusal, so the free account's import runs; with the door open the base's
  behaviour returns whole, this defect with it. The chair's to rule.
- RED FIRST (CONFIRMED): `tests/store/doorsCuresAccountImport.test.js`, the import EXECUTED on fixtures holding custom
  content (a full archive from `tests/fixtures/customContentArchiveFixtures.js`; a v2 envelope's pack from
  `buildContentPack`) and on an empty-ledger archive from the export's own writer, with recording doubles of the two
  writers. At the base: 4 failed, 3 passed of 7 (the four closed arms red; the three opened arms green). At the tip: 7
  of 7.
- PLANTS (CONFIRMED), each restored sha256 equal (f7368439bf0250f2): the archive branch's door row struck: 1 red; the
  empty-ledger rule struck: 2 red; the pack branch's door row struck: 1 red.
- RE-CAST: `tests/store/accountImportSlice.test.js` holds the import with custom content OPEN (archive restore, roster
  remap); it now opens the custom content door by the one helper's module double (`tests/helpers/openDoors.js`), no
  case or assertion changed. Its four archive cases were red at the cure without it; 40 of 40 with it (with the two
  door walkers).
- TABLE ROW: `tests/helpers/doorSites/customContent.js`, `src/store/accountImportBody.js`, cure `withheld`.
- READERS OF THE CHANGED FILE, by name (22 files; `grep -rl "accountImportBody|accountImportSlice|importAccountData"
  tests`): all green but the four re-cast cases above (green re-cast) and the sovereignty walker's census (the base's
  red: 4161 at this unit's tip against 3996 recorded, 4159 at the base; +2 this lane's two test files so far).
- GATES (CONFIRMED): the doors' tests and walkers by name, 54 files (UNIT 2's 53 and this unit's test): 54 of 54, 460
  passed, 2 skipped. `presumedThings.walker`, `styleLaw.walker`, `negativeAssertionAnchor.walker` by name: green (the
  four with the sovereignty walker: 105 passed, 1 failed, that census).

| row | where | old | new (while custom content is closed) |
|---|---|---|---|
| DA12 | `accountImportBody.js`, archive branch | "Custom-content import needs premium." | "Custom content in this export was not imported: that feature is under development." |
| DA12 | `accountImportBody.js`, pack branch | "Custom-content import needs premium." | the same sentence |

Opened, each line prints as on the base. The archive case's error line reads the sentence followed by the base's own
"No dependent settlements or campaigns were imported."

## UNIT 1: STOP

The page cannot know, before it asks the server, that an address under `/gallery/<slug>` or `/gallery?slug=` is a
campaign's or a map's share: the open settlement party link and the two closed shares use the same address forms and
slugs of one shape, made by one server function. As the start file says, no address form and no server call is
invented; the ways seen, each with its cost, went to the chair by message. Nothing of this unit is built.

## NEXT STEP

UNIT 5: the DM Screen's D10, D11, D12 withheld while the Realm is closed (each asks the registry; no door drawn inside
the page; the page closes over them with no gap); its empty line's closed form (the start file's sentence; STOP if
another lane changed the line); SB3 in `AccountSubscriptionSection.jsx` as two sentences, the mark (W-146) at the end
of the second while either door is closed. Then UNIT 4's measure. UNIT 1 waits for the chair's ruling.

## TOOLS

None yet beyond the tests named above (`npx vitest run <file>`).
