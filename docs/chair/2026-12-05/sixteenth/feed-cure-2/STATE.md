# FEED-CURE 2 — state (a builder seat of the sixteenth chair; branch `lane/feed-cure-2026-12-06`)

HEAD at the start: `git rev-parse HEAD` = 3657fb82b2 (FEED-CURE's close; it pushes nothing more). CONFIRMED = executed in
this seat; PLAUSIBLE otherwise. Hours from `date -u`. Particulars that reached this seat by message go into no pushed file
(rule 13); the figures of a failure go only in the seat's final message. Written 2026-12-06 16:29 UTC.

Seeds (scratch only, outside the tree, never committed): 12 campaigns with settlement politics by SHARE's committed
`docs/chair/2026-12-05/sixteenth/share/tools/gen.scratch.test.js.txt` (GEN_U4=1, GEN_FROM=24, GEN_TO=36: seeds of this
seat's own, not FEED-CURE's 12..23); one scratch measurement script run on a detached worktree of 3657fb82b2 (the parent)
and on this tree.

## C0, PLANT #171 RE-RUN ON HEAD (CONFIRMED, 2026-12-06 16:20 UTC)
| item | proof |
|---|---|
| plant | #171's perl anchor applied to `composers.js` at 3657fb82b2 |
| red | `tests/security/playersPoliticsAtRest.test.js`: 2 failed of 2 |
| restored | by copy; sha256 c57abdf1738454e1e1bb50ed30b4c5d2812840dd5a2bf1a3a3efd3625ed9c83d checked OK; then 2 passed of 2 |

## C1, A PLAYERS' BLOC NAMES NO HIDDEN MEMBER IN ANY FORM: BUILT (CONFIRMED)
| item | proof |
|---|---|
| measure first: the readers | by scan and reading, every reader of a bloc's fields on a players' face and wire: the briefs (`composers.js :: playerSafeBrief`, `:: factionBrief` player) hand the blocs whole into their sections; `briefs/citations.js :: assembleBrief` reads a section's source and its items' count, no item's field; `ai/stateSlicers.js :: selectSlices` keys a slice by kind and section (`kind:section`, `kind@sid:section`) and carries the items whole as grounding data to `lib/aiAnalyst.js`, `lib/interview.js`, `lib/surveyorWrite.js` (their citations resolve slice ids, never an item's field); the Power tab's desk (`stateProse/powerStateProse.js`) reads the blocs' count, `covert` and the DM-only `truth`. NO reader on a players' face or wire resolves a bloc's field against the store: no STOP. |
| measure first: the guarantee | on the 12 campaigns the parent does NOT hold C1 on any of the players' roads (`playerSafeBrief` per member, `factionBrief` player, the player slices of three questions in both scopes); the figures: the final message |
| the cure, by rule | `domain/display/playersPoliticsAtRest.js` (new): the one helper `playersPolitics`, moved out of `composers.js` unchanged in what it does and joined by ONE list, `PLAYERS_BLOC_FIELDS`, each field with the reader that needs it beside it; a players' bloc carries those fields and no other (a field a bloc gains tomorrow does not ride). No reader needs a key, so none rides. `publicSafe.js` and the server's side unchanged; no new form of the mask. `composers.js` imports the helper; its two calls unchanged. |
| the matcher widens | `tests/fixtures/hiddenNameForms.js` (new): a hidden name in any letter case and in the forms an identifier gives it (lowercased; each run of other characters as a hyphen, an underscore, or dropped; Unicode and ASCII-only runs). Used by `playersPoliticsAtRest.test.js` (its players' arm and its new list arm) and by `playerViewChronicleAtRest.test.jsx` (its absolute arm, hidden powers) |
| red on the parent | `playersPoliticsAtRest.test.js` with the widened matcher on 3657fb82b2: THE PLAYERS' arm red on its assertion (every players' case named); the DM's arm green |
| green | 3 of 3 (the players' arm; the DM's arm; NEW: "a players' bloc carries only the fields its one list names: a field a bloc gains tomorrow does not ride", which plants a field naming the hidden powers on the projection and finds it on no players' bloc while the DM's blocs keep it) |
| on the seeds after | 0 hits on every players' road, in any form; the players' blocs carry exactly the listed fields |
| what else the wider matcher finds | on the roads these tests read (the briefs, the slices, the player view's Chronicle): nothing beyond the bloc's field. `playerViewChronicleAtRest.test.jsx` with the wider matcher: 4 of 4 green |
| plant #174 (new) | `scripts/mutation-sweep.sh` #174, the helper hands every field on past its list: executed by its perl anchor: 2 red (the players' arm, the list arm); restored by copy, sha256 c644f460a6eb… checked |
| plant #171 (re-anchored) | the helper moved, so #171 follows it to `playersPoliticsAtRest.js` (`MUTATED_FILES` gains it): executed: 3 red; restored, sha256 checked |
| the DM's faces (G3) | by hash, parent against cure, on the 12 campaigns: `settlementBrief`, `dramaticIronyBrief`, `sessionPrep` and the dm slices of six questions per member; `factionBrief` dm, `weeklyDigest`, `regionalBrief` and the campaign-scope dm slices per campaign: 60 of 60 identical. The owner's Power tab desk (readings and prose): 48 of 48 identical |
| census arm (f) | the composers row follows the moved helper at equal strength: composers imports it and defines none; the module's `playersPolitics` returns the players' feed of views mapped to players' blocs; `through` admits a call of `playersPolitics(`. Green; rows 17, through 6 (unchanged) |

## C2, THE POWER TAB'S DESK HOLDS THE PLAYERS' POLITICS: BUILT (CONFIRMED; written 2026-12-06 16:35 UTC)
| item | proof |
|---|---|
| measure first | on the 12 campaigns, the desk in the player view (`components/new/powerDeskRead.js :: powerDeskReadings`, the Power tab's derivation) does NOT hold C2's guarantee on the parent and on C1's tree; its printed prose names no hidden power (it routes pool keys); the figures: the final message |
| the cure | `powerDeskReadings`, player view: the desk holds `playersPolitics([view], [{ id, settlement }])[0]`, the players' composers' one helper over this record (imported from `display/playersPoliticsAtRest.js`; one function, no copy). The owner's view holds its own projection, unchanged. The public composer passes no world: null, as before |
| red on C1's tree | new arm "the Power tab's desk in the player view holds the politics the players' composers hold, and no other" (on what it HOLDS: the desk's blocs equal `playerSafeBrief`'s for the same record, and name no hidden power in any form): with HEAD's `powerDeskRead.js` put back, 1 red of 4, on its assertions; restored by copy, sha256 checked |
| green | 4 of 4 |
| plant #175 (new) | the desk's player branch holds the view past the helper: executed by its perl anchor: 1 red of 4 (the desk's arm); restored, sha256 df9fd01198fc… checked. `MUTATED_FILES` gains `powerDeskRead.js` |
| on the seeds after | the desk holds 0 hidden names in any form; its blocs carry exactly the listed fields; its bloc count unchanged (the same blocs, masked) |
| the owner's own Power tab | by hash, the desk's readings and prose with the player view off, parent against cure: 48 of 48 members identical. The DM's faces: 60 of 60 identical |

## C3, THE CENSUS SEES TWO MORE KINDS: BUILT (CONFIRMED; written 2026-12-06 16:44 UTC)
| item | proof |
|---|---|
| measure first | on the census's surface, the readers of a save's own event log that read no realm feed (scan, then reading): `utils/generateSettlementPDF.js`, `pdf/SettlementPDF.jsx`, `pdf/sections/Timeline.jsx`, `pdf/lib/viewModel.js`, `foundry/generateFoundryModule.js`, `foundry/journalPages.js`, each the owner's (proofs below); `OutputContainer.jsx` reads one too and was already a row, through the players' feed. A reader under another import name: `components/new/powerDeskRead.js` (the Power tab's desk) imports a politics reader under an alias; it joins the surface (C2 made it read through the players' helper) |
| (i) a save's own log | arm (f)'s feed gains `eventLog`. `OWNERS_LOG` lists the six, each with the line that proves the owner's audience: `generateSettlementPDF.js` prints `printRecordOf(..., { audience: 'owner' })`; `SettlementPDF.jsx` builds its view model with `dmView: true`; `Timeline.jsx` is mounted by `SettlementPDF.jsx` alone (scanned); `viewModel.js`'s two callers are that document and the Foundry module; the Foundry module and its journal pages: their one caller (`SettlementDetail.jsx`) hands the module `printRecordOf(settlement, { audience: 'owner' })`. An `OWNERS_LOG` row that reads a realm feed fails (its excuse covers a save's own log alone). A new reader fails the census until it is listed with its proof or reads through the players' feed |
| (ii) any import name | the scan follows the binding: an import under an alias, a namespace import, and a module's re-export (`export { a as b } from`, `export * from`, the export of an imported binding), to the reader it names (the readers are one list, `READERS`, from which the feed pattern is built) |
| plants, before the widening | #173a (a tab reads a save's `campaignState.eventLog` bare), #176 (a tab reads `settlementBlocs` under an alias), #177 (a tab reads `realmPolitics` through a namespace import of a module re-exporting it under another name): all three GREEN on the unchanged census |
| plants, after | each RED, the planted file named; removed, no planted file left; the census green. #177 also executed in its sweep form (the tab re-exports the reader itself and imports its own namespace): red, named. In `scripts/mutation-sweep.sh` as three `check_caught_planted` entries |
| the census's rows | before 17, after 24 (+ `powerDeskRead.js`, + the six readers of a save's own log). `through` 6 -> 7 (+ `powerDeskRead.js`). The count pin RISES 17 -> 24: NAMED for the chair; it is the census widened by C3's ruling, set in the test so the arm reads green; if the chair reads the pin as a figure to be signed, the pin is one line and the rest stands |

## GATES (CONFIRMED; written 2026-12-06 17:37 UTC)
- `tests/security` whole: 203 files, 2,602 passed, 1 skipped, 0 red.
- `tests/lint` whole: 24 red in 11 files. MINE, CURED: `mutationCoverageManifest` LABEL JOIN (the five new sweep labels gain `meta:` claims) and DIRTY-GUARD TOTALITY (`composers.js` leaves `MUTATED_FILES`: no plant targets it now); after: TOTALITY alone, the figures lane's two files, KNOWN and red on the parent. RED ON 3657fb82b2 TOO, run there by name, failure diffs compared line for line: `observedShapeReaders.walker` (3, identical), `writerReach.walker` (1), `proseWiringCensus.walker` (9), `ruinFilterRoster.walker` (1), `siteCoherenceRatchet` (1), `tuningRegister.walker` (2), `proseComposed.walker` (1), `proseCorpusBytes` (2): identical; `sovereigntyLightingContract.walker` (1): the estate's file count, pinned 3,996, reads 4,090 on both trees (NOT re-recorded); `ledgerCitationIntegrity` fails before its assertions (the ledger branch ref absent in this checkout), as FEED-CURE recorded.
- Named: every test file importing a changed module by scan (`briefs/composers`, `briefs` index, `ai/stateSlicers`, `new/powerDeskRead`, `display/playersPoliticsAtRest`, `publicProseCompose`, `tabs/PowerTab`, the new fixture): 116 files; outside `tests/security` and `tests/lint`, 83 named, 80 run: 5 red in 3 files, the same 5 titles red on 3657fb82b2: `dossierPhoneFloorAllViews` (2), `pdfCureIncomeMixServed` (2), `saves.smoke` (1). Not mine.
- ESLint on every touched file: clean. NOT RUN (the next seat's): `tests/domain` whole; the build and its byte ceilings (C1 and C2 add `playersPoliticsAtRest.js` to the briefs' chunk and the Power tab's; no size figure read; a rise is the owner's to sign).
- NAMED, NOT SIGNED: census arm (f)'s row pin 17 -> 24 (C3).

## WHAT CHANGED, FILE BY FILE
- `src/domain/display/playersPoliticsAtRest.js` (new): `PLAYERS_BLOC_FIELDS`, `playersPolitics` (moved from `composers.js`), `memberRecordOf`, `playersBloc`, `playersView`.
- `src/domain/briefs/composers.js`: the helper and its two private helpers leave; one import.
- `src/components/new/powerDeskRead.js`: `powerDeskReadings` holds the players' politics in the player view; one import.
- `tests/fixtures/hiddenNameForms.js` (new); `tests/security/playersPoliticsAtRest.test.js` (the wider matcher; two new arms); `tests/security/playerViewChronicleAtRest.test.jsx` (the wider matcher); `tests/security/playerFilesAtRest.test.js` (arm (f): the helper's move, `eventLog`, `OWNERS_LOG`, the binding scan, the desk module, the pins).
- `scripts/mutation-sweep.sh` (#171 re-anchored, #174, #175, #173a, #176, #177; `MUTATED_FILES`), `scripts/mutation-coverage-manifest.json` (five `meta:` claims).

## NEXT: C4 IS NOT BUILT (this seat stopped at its context line)
C4, the preview prints no entry the page does not. Measured by reading only (PLAUSIBLE until executed): the page caps the raw
log in `lib/gallery.js :: sanitizeChronicle` by the module-private `CHRONICLE_LIMIT` before its veil; the preview's
`OutputContainer.jsx :: collectChronicle` takes the newest 60 after. The cure must take the cap from the page's own code (an
export of the constant or of the sanitizer), red first on a constructed save whose log passes the cap, and keep
`OutputContainer.jsx` under its line ceiling (read the file whole first). Then the gates not run (above).
