# FIRST SCREENS CURES 1: STATE

Seat: FIRST SCREENS CURES 1, a builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
Branch `lane/first-screens-cures-2026-12-14`, made at `00f72954dc9a6b5e1a3e31919796aa85172bc835` (the joined tree
after merge 35, `lane/fifth-join-2026-12-13`; an ancestor of that lane's tip, read at seating). Start file
`docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-SCREENS-CURES-1.txt` on the record at `ced86aba69f7`, sha256
`81987fa785dd1d53b75b8844495fd4a329d49c36a640c4bcbe16654e3abed452`, matched. The reader's table read at
`efa710996ca4` of `lane/first-screens-read-2026-12-14`.

## FIRST SCREENS CURES 2 (the successor, seated before 11:48 UTC on 2026-12-14)

Seated on the predecessor's start file (sha256 `81987fa7...ed452`, matched) and on the chair's seating message, whose
order after its point 10 (units 6 and 7) is newer than the start file. THE BASE: the lane's tip read by name at
seating was `47058f7ea16c2e8e17de02f4a0ebe6a196771918`, one commit newer than the seating message's
`0029b2f5b8fb`; stopped and said so; the chair ruled it the base (11:49 UTC: the predecessor's last push, read by the
chair, stands). By N-96 (d) the base figures are the predecessor's. `npm ci` exit 0.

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
chip's label, the line its title. The summary the reader quotes ("Religion-led") is the close-out's focal line
(`src/components/generate/WizardCloseout.jsx` line 201, `summary.emphasis.join(' · ')` + "-led"), made from the
priorities set at or above the emphasis threshold, not from the preset. READ AGAINST THE MEASURE: religion leads the
settings in all 30 forges of the Theocracy (it names what was set); it does not name who governs. STANDS, SIGNED BY
THE SEAT (N-96 (b)), named to the chair, who may rule it rewritten (say "Religion first").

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

## UNIT 4, THE COACH NAMES NO STEP ITS READER CANNOT TAKE (the reader's row 16, FALSE; N-136 point 2 (a)) (11:15 to 11:20 UTC)

THE GUARANTEE: every step the card of next steps names has an action its reader can take now.

THE CAUSE: `buildNextSteps` named "Export PDF" to every reader. Until launch an export works only for a staff account
(`exportLaunchGate.js` `exportsOpenFor`), and a draft exports in place only for the export tiers (`canExport()` or
`isElevated()`, the gate `ExportDraftButton.jsx` asks); a visitor's one road, "Buy this dossier", is shut until
launch.

THE CURE: `src/components/generate/nextSteps.js` takes `canExportNow` (fails closed: a caller that says nothing names
no export) and names the export step only where it is true. `src/components/PostGenCoach.jsx` asks the two gates the
draft's own export button asks and passes the answer. NO SECOND RULE OF WHO MAY EXPORT (the chair's brief of 10:40
UTC, which reached this seat at 11:40 UTC, after its close; built at 11:42 UTC): the draft's gate is one selector,
`selectCanExportFreely` in `src/components/primitives/exportLaunchGate.js` beside `selectExportStaff`, read by
`ExportDraftButton.jsx` (its inline copy gone, the same truthiness) and by the coach. The step count follows ("1 of
2"). No step is added. NAMED, NOT BUILT: a step that names "Open Tonight". OLD BESIDE NEW, the coach's steps (the owner's to veto): a
visitor or a signed-in reader whose export is shut, before: Save, Export PDF, Refine the details; after: Save, Refine
the details. A staff reader (and, after launch, an export tier): unchanged. No sentence changes.

THE PROOF, RED FIRST: `tests/components/wizardNextSteps.test.js` one case (the export step only where the reader can
export now; a caller that says nothing names none) and `tests/components/postGenCoach.test.jsx` one case (a visitor's
walk through every step never reads "Export PDF"). ON THE BASE (both source files at the base's bytes): 4 red (the two
new cases and the two re-aimed pins below). WITH THE CURE: green. THE PLANT, the coach ignoring the gates
(`canExportNow = true`): 2 red (the coach's walk and the re-aimed panel pin). Restored; sha256 of both files equal.
The edge guard by name: GREEN, 3 of 3, NO EDGE ADDED (the coach's new import is `./primitives/exportLaunchGate.js`,
which imports `lib/launchGate.js` alone). The tests that read the coach or the steps, by name (14 files with the
three above): all green.

NOT BUILT, FOR THE CHAIR: "Refine the details". Measured in the browser (dev server, no account and the free double):
at the dossier's seven top tabs no control a visitor with no account can press reads reroll, regenerate, refine or
edit; the one Reroll in the code (`NPCsTab.jsx`) is passed only where `npcAuthoringAllowed`. So the refine step may
name no action for that reader. The sub-tabs were not walked. Brought to the chair; not built.

FILES: `src/components/generate/nextSteps.js`, `src/components/PostGenCoach.jsx`, `tests/components/
wizardNextSteps.test.js`, `tests/components/postGenCoach.test.jsx`, `tests/components/doorsWorksRows.test.jsx`, this
STATE.

## UNIT 5, ONE WORD FOR ONE THING ON THE SHEET'S PEOPLE (the reader's row 23; N-136 point 2 (a)) (11:21 to 11:36 UTC)

THE GUARANTEE: the line under a voiced person's name says each thing once. The reader saw "the senior priest · Senior
cleric": the cleric's office, then the reason the sheet voices them, which the office already says.

OLD BESIDE NEW, on the sheet, the PDF's Tonight section and the Foundry journal alike (the owner's to veto):

| person | old | new |
|---|---|---|
| a cleric whose office already names a senior cleric ("the senior priest", "High Priestess", "Archbishop") | the senior priest · Senior cleric | the senior priest |
| a cleric of any other office ("Priest", "temple scribe") | Priest · Senior cleric | unchanged: the second word says more |
| a cleric whose record gives no office | Senior cleric | Senior cleric |
| the seat-holder, the secret's keeper, the crisis cast | unchanged | unchanged |

NARROWED BY THE CHAIR'S BRIEF of 10:40 UTC (reached this seat at 11:40 UTC; built at 11:42 UTC): the second word goes
only where it says the role again, and stays wherever it says more. The first push (`0029b2f5b8`) dropped it beside
every office; this commit keeps it beside an office that does not itself name a senior cleric (a word of rank beside a
word of the clergy, or an arch- office of the clergy).

THE CURE: one helper, `personTagOf` in `src/domain/summary/tonightSheet.js` beside `TONIGHT_COPY`, is the line;
`src/components/TonightSheet.jsx`, `src/pdf/sections/TonightAtTheTable.jsx` and `src/foundry/journalPages.js` each
print through it and lose their own copy of the join. THE PROOF: `tests/domain/tonightPersonTag.test.js` (new): the
helper's cases and each of the three printers reading through it. Words, so red first and the plant are released
(N-96 (c)). The edge guard by name: GREEN, 3 of 3, NO EDGE ADDED (the three printers already import that module).
The 97 test files that read the sheet, its PDF section or the journal, by name: 16 cases red in 7 files, and the same
7 files run alone at this lane's unit 4 tip and at the base, in a scratch worktree: THE SAME 16 CASES, THE BODIES
EQUAL LINE FOR LINE (3,500 lines): THE BASE'S (`voiceMechanics`, `proseNumerics`, `tuningRegister.walker`,
`journalForceNoProvenance`, `pdfCureChainVenture`, `safetyReaderBytes`, `tonightOwnGoal`). No red of this unit or of
units 1 to 4 among them.

FILES: `src/domain/summary/tonightSheet.js`, `src/components/TonightSheet.jsx`, `src/pdf/sections/
TonightAtTheTable.jsx`, `src/foundry/journalPages.js`, `tests/domain/tonightPersonTag.test.js` (new), this STATE.

## UNIT 6, TWO PRESETS' NAMES (the chair's order at FIRST SCREENS CURES 2's seating) (11:49 to 11:55 UTC)

THE RULING: a preset writes five priorities and a threat and nothing else; a name that states a form of government is
a promise the preset does not keep, since the dossier prints who governs as a fact of its own. The chair's signed
words, the owner's to strike. "Safe Province Capital" STANDS, as every other name does.

OLD BESIDE NEW, the chip's label on the Create page (Basic and Advanced), the owner's to veto:

| key (does not move) | old name | new name |
|---|---|---|
| `theocracy` | Theocracy | Devout Community |
| `merchant_republic` | Merchant Republic | Merchants' Haven |

NO BIRTH MOVES: the name is read by the chip alone (`CharacterPresetCard.jsx`, its label; "The archetype label feeds
nothing in the generator"). Nothing that makes or narrates a settlement reads it: the founding seeds and every store
read the KEY; `archetypePatch` and every value are byte for byte. No id, no stored thing moves.

WHERE THE NAMES PRINT, searched over the tree: the chip, and the tests that pin it. No help, no pill, no landing line,
no Guide line names either preset (the Guide is the last plain seat's; nothing to send). NOT A PRESET, LEFT AS THEY
ARE: the compendium's archetype catalog ("Merchant Republic", "Theocracy", "Mage Theocracy": `catalogData.js`, its
generated data, `CatalogTabs.jsx`, `seoCompendium.js`'s list of the compendium's archetypes) names what the GENERATOR
derives from the sliders, a different thing; and every government named "Theocracy" or "Merchant Republic" in the
domain and its tests. No stored sample page reddens (the samples print no preset).

THE GUARD: `tests/components/characterPresetLines.test.js` gains one case: no preset name states a form of government
(theocracy, republic, monarchy, kingdom, oligarchy, council and their kin). Words, so red first and the plant are
released (N-96 (c)).

THE TESTS, by name (7 files: the guard, `characterPresetCard`, `layeredConfigurationPanel`, `createBasicCensus`,
`createAdvancedCensus`, `foundingSeeds`, `foundingSeeds.probe`): 77 passed, 2 skipped, green. The two walkers that
read the presets' file: `presumedThings.walker` red by the base's own twelve rows (none of this file);
`observedShapeReaders.walker` 6 red, THE SAME 6 with the same figures (reads 2223 against 2197; files 55 against 49)
run alone at the base `47058f7` in a scratch worktree: the base's. No import changed (the edge guard is not owed).

FILES: `src/components/generate/characterPresets.js` (two names, two header lines), `tests/components/
characterPresetLines.test.js` (one case), `tests/components/characterPresetCard.test.jsx` (two pins),
`tests/components/layeredConfigurationPanel.test.jsx` (one pin), `tests/components/createBasicCensus.expected.json`
and `createAdvancedCensus.expected.json` (the two names wherever they stand), this STATE.

## UNIT 7, THE REFINE STEP (N-136 point 2 (a); N-139 point 4 (b)) (11:58 to 12:02 UTC)

THE GUARANTEE: every step the card of next steps names has an action its reader can take now. "Refine the details" is
named only where its reader holds at least one control now that changes the settlement's details, asked through the
controls' own gate; it fails closed.

THE MEASURE, IN THE REAL BROWSER (the dev server in its e2e mode, the container's own chromium, every request off the
machine aborted; desk 1440x900): a fresh town forged on the page that makes a settlement (the coach's one page), then
every top tab (Summary, Systems, World, Notes) and every sub-tab (25: Overview, Crisis, Foundations, Plot Hooks;
Institutions, Services, Economics, Resources, Power, Defense, Magic, Outlook; NPCs, Relationships, Daily Life,
Traditions, History, Rumors & News, War, Faith; DM Notes, AI Notes, Chronicle) opened, and every visible control read.

| reader | controls that change the details (edit, rename, reroll, regenerate) | the gate they ask |
|---|---|---|
| a visitor with no account | NONE | |
| a signed-in reader on the free plan (the suite's local session double) | NONE | |
| a signed-in reader on the paid plan (the same double, tier premium) | "↺ Regenerate" on NPCs and on History | `npcAuthoringAllowed` in `OutputContainer.jsx`, which on this page is `viewerCanAuthor` (`src/lib/viewerAuthority.js`) |

READ IN THE CODE, BESIDE THE WALK: every lever on this page that changes the details asks the same one gate: the two
rerolls (`npcAuthoringAllowed`), the change dock and its inspector (`SettlementWorkbenchMount.jsx`, `canAuthor =
viewerCanAuthor`), a crisis's and a house's "Edit who ..." (`canAuthor && editMode`). The settlement's own rename is
not on this page (its header row is hidden here; the rename lives on a saved dossier's page). NOT COUNTED as changing
the details, SIGNED BY THE SEAT (N-96 (b)): the DM Notes and Campaign Context boxes (the reader's own notes beside the
town), "Forge again" and "New Draft" (a new town), "Ask the Surveyor" (a question), the disclosures and the "Go to"
links.

THE CURE: `src/components/generate/nextSteps.js` takes `canRefineNow` (fails closed: a caller that says nothing names
no refine step) and names the refine step only where it is true. `src/components/PostGenCoach.jsx` asks
`useStore(viewerCanAuthor)`, the one authoring gate the levers ask: no second table. OLD BESIDE NEW, the coach's steps
(the owner's to veto), the realm door closed as it ships: a visitor, before: Save with a free account, Refine the
details; after: Save with a free account (one step). A free reader, before: Save to Library, Refine the details;
after: Save to Library. A paid reader or staff: unchanged. No sentence changes.

THE PROOF, RED FIRST: `tests/components/wizardNextSteps.test.js` one case (the refine step only where the reader holds
such a control; a caller that says nothing names none) and `tests/components/postGenCoach.test.jsx` one case (a
visitor's and a free reader's walk through every step never reads "Refine the details"; a paid reader's does). ON THE
BASE (both source files at the base's bytes): 4 red (the two new cases and the two re-aimed pins below). WITH THE
CURE: 68 green in the three files. THE PLANT, the coach ignoring the gate (`useStore(viewerCanAuthor) || true`): 2 red
(the coach's walk and the re-aimed panel pin). Restored; sha256 of both files equal to the cured bytes. THE EDGE GUARD
`tests/architecture/engineCoreLazyEdge.test.js` by name: GREEN, NO EDGE ADDED (the coach's new import is
`../lib/viewerAuthority.js`, which imports nothing). The tests that read the coach, the steps or the authoring gate, by
name (17 files with the guard: `premiumGateSingleSource`, `guidanceRegistry.walker`, `settlementWorkbenchMount`,
`staffUnlockEntitlements` among them): all green but one case, `settlementWorkbenchMount` M1, RED THE SAME run alone
at the base `47058f7` in a scratch worktree: the base's.

FILES: `src/components/generate/nextSteps.js`, `src/components/PostGenCoach.jsx`, `tests/components/
wizardNextSteps.test.js`, `tests/components/postGenCoach.test.jsx`, `tests/components/doorsWorksRows.test.jsx`, this
STATE.

SEEN, NOT BUILT (one line, for the chair): on this page a paid reader is shown the draft's "Export PDF" control while
the coach, by unit 4's gate (exports open to staff alone until launch), names no export to that reader; which of the two
is right is unit 4's gate, not this unit's.

## POINT 5: THE READER'S ROWS NO BUILDER HOLDS (the table at `ac6ee44f4f`, read 11:14 UTC)

FALSE or BROKEN rows of the reader's table that no builder named in N-133, N-134 or N-135 holds, each with the file
this seat would change. NONE IS BUILT BEFORE THE CHAIR'S WORD.

| row | kind | what | the file |
|---|---|---|---|
| 16 | FALSE | the coach's step "Export PDF" for a visitor with no account, whose only PDF road is shut | `src/components/generate/nextSteps.js` (line 68) |
| 17 | BROKEN | the coach's card lies over the dossier (and over the open drawer) until closed | `src/components/PostGenCoach.jsx` |
| 25 | FALSE | "My Custom Content" says "Available at launch"; its page and Pricing say "Under development" | `src/components/compendium/CustomContentGate.jsx`, `CompendiumDashboard.jsx` |
| 26 | FALSE | a gone settlement link says "Shared maps and campaigns are under development" | `src/hooks/useGalleryPageState.js` (226 to 231): a share's words, so a kept stop for this seat |
| 27 | BROKEN | "AI-prose research. This switch is off and controls nothing." | `src/components/PrivacySettings.jsx` (201) |

Row 24 (the Guide's "Narrative AI Prompt") falls to PLAIN LAST 2, which holds the Guide's rewrite (N-135 point 3 (d)).
SPENT BEFORE IT WAS SENT: N-136 (10:56 UTC) ruled every row above (16 this seat's unit 4; 17 and 27 stand; 25 and 26
FIRST SCREENS WORDS 1's), and gave this seat unit 5 (row 23, the sheet's doubled role). The list was not sent as a
question.

## SIGNED BY THE SEAT (N-96)

- The cure's choice (N-96 (b)): the wrapper stops being a frame, not a portal per layer; one stylesheet word twice and
  one style key, against a portal in every layer of the class.
- `tests/lint/presumedThings.widened.register.json`: the row ("temple", "root", "Church controls civic life",
  `998aa473ab88a1ca`) out, old 1 row, new 0, cause: the line it banked is cured by unit 3.
- Unit 3's scope (N-96 (b)): "what a town is" read as a claim of size or of a road the preset does not set; a
  resource's or a force's claim named, not measured.
- `tests/components/wizardNextSteps.test.js`: "defends against missing args" `toHaveLength(4)` to `(3)`, cause: the
  export step fails closed (unit 4 takes out exactly that row); the four-step order case passes `canExportNow: true`.
- `tests/components/doorsWorksRows.test.jsx` (two pins of the map door) and `tests/components/postGenCoach.test.jsx`
  ("renders each forward move": a staff reader): pass a reader who can export, so their lists stand as they were;
  "one idea per panel" re-aimed from "Export PDF" to "Refine the details", the second step for its reader.
- Unit 4's scope (N-96 (b)): the export step's gate is the draft's own (launch gate and export tier); a visitor's
  purchase road after launch is not named by the step.
- Unit 3 (d): the close-out's "Religion-led" stands as a report of the settings (above).
- Unit 3's words (N-96 (b), (e)): nine lines of the place's own terms (trade, arms, faith, magic, crime), shown old
  beside new above.

- Unit 6 (N-96 (a)): the census pins `tests/components/createBasicCensus.expected.json` (8 lines) and
  `createAdvancedCensus.expected.json` (20 lines), each spoken name, text and "button ... pressed" act: "Theocracy" to
  "Devout Community", "Merchant Republic" to "Merchants' Haven", cause: the names the chair ruled; no control, order or
  count moves (37 and 43 stand). `characterPresetCard.test.jsx` (two `getByText`) and
  `layeredConfigurationPanel.test.jsx` (one `getAllByText`) re-aimed the same way.

- Unit 7 (N-96 (a)): `tests/components/wizardNextSteps.test.js` "defends against missing args" `toHaveLength(3)` to
  `(2)`, cause: the refine step fails closed (unit 7 takes out exactly that row); the four-step order case passes
  `canRefineNow: true`. `tests/components/doorsWorksRows.test.jsx` (two pins of the map door) pass `canRefineNow:
  true`, so their lists stand as they were. `tests/components/postGenCoach.test.jsx` "one idea per panel" re-aimed
  from "Refine the details" to "Place it on your world map", the second step for its reader (a visitor, the realm
  door opened for that file); "renders each forward move" stands (its staff reader holds the authoring gate).
- Unit 7 (N-96 (b)): what "changes the details" counts: an edit, a rename, a reroll, a regenerate; the reader's own
  notes, a new town and a question do not.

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
- `src/domain/summary/tonightSheet.js` (a new helper beside `printsAsWant`), `src/components/TonightSheet.jsx`,
  `src/pdf/sections/TonightAtTheTable.jsx`, `src/foundry/journalPages.js` (unit 5: each one line and one import name);
  `tests/domain/tonightPersonTag.test.js`: new.
- `src/components/generate/nextSteps.js` and `src/components/PostGenCoach.jsx` (unit 4), with
  `tests/components/wizardNextSteps.test.js`, `postGenCoach.test.jsx`, `doorsWorksRows.test.jsx`.
- `src/components/generate/characterPresets.js`: nine `desc` values and the header note;
  `tests/components/characterPresetLines.test.js`: new; `tests/lint/presumedThings.widened.register.json`: one row
  of the presets' file out (an only-shrinks register: keep the other lanes' removals beside it).
- Unit 6: `src/components/generate/characterPresets.js` (two `name` values, two header lines; unit 3 changed its
  `desc` values), `tests/components/characterPresetLines.test.js`, `characterPresetCard.test.jsx`,
  `layeredConfigurationPanel.test.jsx`, `createBasicCensus.expected.json`, `createAdvancedCensus.expected.json`: if
  another lane moves a Create control, its census lines meet these by line.
- Unit 7: `src/components/generate/nextSteps.js` and `src/components/PostGenCoach.jsx` again (one parameter and one
  step; one import and one gate read), with `tests/components/wizardNextSteps.test.js`, `postGenCoach.test.jsx`,
  `doorsWorksRows.test.jsx` again.
- None of these is a file of the cures' lane, the last plain seat's lane or the pairing's lane, by this seat's
  knowledge at 10:50 UTC.

## RESUME PLAN (a successor on another account starts here alone)

1. A full clone; `git fetch origin lane/first-screens-cures-2026-12-14`; check out its tip; `npm ci`.
2. Read COMMON-NINETEENTH.md and the start file on `lane/chair-2026-11-08`, then the chair's entries after N-134 that
   name this seat.
3. Units 1 to 5 are pushed (FIRST SCREENS CURES 1), units 4 and 5 brought to the chair's brief of 10:40 UTC. FIRST
   SCREENS CURES 2: unit 6 (two presets' names) and unit 7 (the refine step) pushed; the seat CLOSED BUILT. Next:
   only what the chair rules after N-139 for this lane (by message or on the record). Named for the chair, not
   built: the paid reader's "Export PDF" control against the coach's silence on export (unit 7, SEEN, NOT BUILT).
4. A browser case runs through a scratch config (never committed) pointing at `/opt/pw-browsers/chromium`, with
   `npm run dev -- --mode e2e` on 5173.
