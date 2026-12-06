# FEED-CURE — state (a builder seat of the sixteenth chair; branch `lane/feed-cure-2026-12-06`)

HEAD at the start: `git rev-parse HEAD` = b7f14556207a5fede388367115122e213f05be26 (the tip of `lane/share-2026-12-06` when
its first seat closed; the branch already stood there, clean). CONFIRMED = executed in this seat; PLAUSIBLE otherwise.
Hours from `date -u`. The particulars that reached this seat by message go into no pushed file (rule 13); the figures of
a failure go only in the seat's final message.

Two cures, nothing else: (a) the owner's player view of a save reads what a player would; (b) a brief or a slice made
for players names no power its settlement's record hides.

## MEASURE FIRST (CONFIRMED on the parent b7f1455620; written 2026-12-06 14:49 UTC)
- SEEDS (scratch only, outside the tree): 16 births `feedcure-birth-0..15` (tiers village to metropolis in turn, the
  criminal dial 80 and the infiltrated stress, the product's events applied to each hidden house and power and a riot,
  a plague and a raid, each event's log entry kept as a save keeps it); 11 of the 16 hide a power, a house or a title.
  12 campaigns run forward with settlement politics by SHARE's `gen.scratch.test.js` (GEN_U4=1, GEN_FROM=12,
  GEN_TO=24: seeds `share-u4-12..23`, not SHARE's own 0..11), 71 open blocs.
- (a) THE GUARANTEE MEASURED: the players' feed (`playersFeedAtRest.js :: playersFeedAtRest`, over the save's own
  record) applied to the Chronicle feed the owner's player view builds prints the SAME entries, in the same order, as
  the players' page at rest of the same record (`lib/gallery.js :: atRestDossier`, its chronicle read through
  `OutputContainer.jsx :: collectChronicle` as the page reads it): 16 of 16 births, entry for entry. The parent does not
  hold G1 (the figures: the final message).
- (b) THE GUARANTEE MEASURED: on the 12 campaigns the parent does not hold G2 on any of the three players' roads
  (`composers.js :: playerSafeBrief`, `composers.js :: factionBrief` for the player, the player slices of
  `stateSlicers.js :: selectSlices`; the figures: the final message). Of the 71 open blocs, none has every member
  hidden. One field beside the presence line: see G2's STOP part below (the particulars by message, rule 13).
- THE DM'S FACES (G3), hashed on the parent for the comparison after the cure: per campaign, `settlementBrief`,
  `dramaticIronyBrief`, `sessionPrep` for each member, `factionBrief` (dm), `weeklyDigest`, `regionalBrief`, and the
  dm slices of six questions in both scopes.

## THE SCAN OF CALLERS (CONFIRMED by grep; the audience by reading, PLAUSIBLE unless marked executed)
| reader | reads | audience | fate |
|---|---|---|---|
| `composers.js :: playerSafeBrief` | `settlementBlocs` (open blocs) | players (the analyst, the interview, the Surveyor's write, as player slices) | cure (b) |
| `composers.js :: factionBrief`, audience player | `realmPolitics` (open blocs) | players (the same wires) | cure (b) |
| `stateSlicers.js :: selectSlices`, player audience | the two above | players' wire (`lib/aiAnalyst.js`, `lib/interview.js`, `lib/surveyorWrite.js`) | covered by cure (b) at the composers |
| `OutputContainer.jsx`, `playerView` on with a save | the save's event log (and the realm's pulse rows for it) | the table, through the owner's screen | cure (a) |
| `composers.js`: `settlementBrief`, `factionBrief` (dm), `weeklyDigest`, `dramaticIronyBrief` | blocs with conspiracies | the DM | left (G3) |
| `components/map/RealmIntrigue.jsx` | `realmPolitics`, covert included | the DM (the realm inspector) | left |
| `components/new/powerDeskRead.js :: powerDeskReadings` (the Power tab; `publicProseCompose.js` hands it no world) | `settlementBlocs` (imported under another name), open blocs in the player view | players (the player view) | a reader the census does not see: STOP part, below |
| `OutputContainer.jsx`, no save (a public dossier) | the page's own `publicChronicle` | players | already the page's own; unchanged |
| `pdf/sections/Timeline.jsx` (through `pdf/lib/viewModel.js`), `foundry/journalPages.js` | a save's `eventLog` | the owner's PDF (`SettlementPDF.jsx` sets `dmView: true`), the owner's Foundry module | left; seen by no census pattern (below) |
| `components/map/heraldRegister.js`, `components/session/SessionMode.jsx`, `components/settlement/Timeline.jsx`, `SettlementDetail.jsx`, `NarrativeArchivePanel.jsx`, `ExportSheet.jsx`, `ExportDraftButton.jsx`, the region panels | a save's or the store's `eventLog` | the owner's own screens | left |

## CURE (a), THE OWNER'S PLAYER VIEW READS WHAT A PLAYER WOULD: BUILT (CONFIRMED; section written 2026-12-06 16:10 UTC)
| item | proof |
|---|---|
| the guarantee, measured | the players' feed over the owner's player-view Chronicle prints the players' page at rest's entries in order, 16 of 16 births (above) |
| where the cure sits, and why there | `OutputContainer.jsx`, the one memo that makes the dossier's Chronicle feed (it feeds the Chronicle tab and the History tab's recent events, so both are covered). With `playerView` on and a save in hand, the feed is the save's log read as the players' page reads it (`collectChronicle(null, record, log)`: no realm pulse rows, which the page does not print) and then `playersFeedAtRest(feed, [{ id: saveId, settlement: record }])`, the one function the players' files read a feed with. No filter is written here. Every other road (the owner's own view; a public dossier, which reads its page's own chronicle) is the parent's expression, unchanged. Net zero effective lines (the file sits at its 600-line ceiling). |
| red on the parent | `tests/security/playerViewChronicleAtRest.test.jsx` (new; mounts `OutputContainer` over two births, `feedcure-birth-2` city and `-7` metropolis): on b7f1455620, 2 red of 4 (THE PLAYER VIEW arm; the absolute arm), on their assertions; the not-vacuous arm and THE OWNER'S VIEW arm green |
| green | 4 of 4 with the cure |
| plant #170 | `scripts/mutation-sweep.sh` #170 (the player view's Chronicle reads the owner's feed again): executed by its perl anchor in this checkout: 3 red (the two arms above and census arm (f), OutputContainer unlisted); restored by copy, sha256 checked. Manifest: a `mutation` entry; `MUTATED_FILES` gains `OutputContainer.jsx`. |
| G1, the owner's face | with `playerView` off the memo evaluates the parent's own expression with the parent's arguments: the owner's Chronicle and History are the parent's by construction; THE OWNER'S VIEW arm executes it (every entry of the owner's feed printed, the hidden houses' lines among them) |
| named limit | the page caps the raw log at its last 50 entries before its veil (`gallery.js :: sanitizeChronicle`); the preview caps the newest 60 after. On a save whose log passes 50 entries the preview can print older entries the page does not. Not met on the seeds (the longest log: 21). |

## CURE (b), A BRIEF OR A SLICE MADE FOR PLAYERS NAMES NO POWER ITS RECORD HIDES: BUILT, ONE PART STOPPED (CONFIRMED; 2026-12-06 16:10 UTC)
| item | proof |
|---|---|
| the guarantee, measured | after the cure, on the 12 campaigns: the players' roads (`playerSafeBrief` as a save and as a record, `factionBrief` player, the player slices of six questions in both scopes) name no power the settlement's own record hides, in any letter case. Matched against the union of a campaign's hidden names instead, one string remains: a power a member's own record shows, which shares its generic name with a power a sibling hides (not a bloc line) |
| where the cure sits, and why there | `composers.js :: playersPolitics`, the one helper both players' composers call: the per-settlement views pass `playersFeedAtRest` over the members' records (the estate's one rule; no new matcher). The slices are made by these two composers, so the analyst, the interview and the Surveyor's write are covered with them. `playerSafeBrief` reads its own settlement through the same helper (a save's record, or a record carrying its power structure; a subject with neither keeps no bloc). `factionBrief` (player) reads the records it is handed: `members`, the anchored `settlement`, any entry of `settlements` carrying its record; `stateSlicers.js :: selectSlices` hands the campaign's member records to the realm brief in campaign scope (in settlement scope it already hands the anchored settlement). |
| what the rule does | a bloc with one hidden member: the bloc is kept, the member's name reads "an unseen interest" in the presence line (any case, at any depth of the projection). A bloc all of whose members are hidden: kept, each name masked ("an unseen interest and an unseen interest stand together as a bloc, ..."); none on the seeds, executed in the test on a planted record. JUDGMENT (vetoable): a settlement whose record is not in hand keeps no bloc on a players' face (its hidden powers cannot be read): in settlement scope the players' realm brief shows the anchored settlement's blocs only. The alternative: the analyst's and the interview's panels hand every saved record. |
| FIELDS BESIDE THE LINE: STOP ON ONE FIELD | `memberCount` tells no more than the masked line does (the line already says "an unseen interest" in the member's place). One other field of a players' bloc does NOT hold the guarantee under the estate's one rule (measured on the seeds; the field, the measurement and the chair's choices: the seat's final message, rule 13). NOT BUILT: the estate's one rule does not reach it, and a new form of the mask is the chair's. |
| red on the parent | `tests/security/playersPoliticsAtRest.test.js` (new; one birth `feedcure-birth-2` and the same record with a second hidden power, a ledger with a one-hidden bloc, an all-hidden bloc, a hidden name in capitals, an open control bloc and a covert bloc): on b7f1455620 2 red of 2, on their assertions |
| green | 2 of 2 |
| plant #171 | `scripts/mutation-sweep.sh` #171 (the helper hands the politics on past the feed): executed: 3 red (both arms and census arm (f), composers' row predicate); restored, sha256 checked. Executed BEFORE the last edit of `playerSafeBrief` (the own-subject read moved into the helper to clear the observed-shape scanner); the planted line is unchanged by it, so the re-run is PLAUSIBLE, not re-executed. Manifest: a `mutation` entry; `MUTATED_FILES` gains `composers.js`. |
| G3, the DM's faces | by hash on the 12 campaigns, parent against cure: `settlementBrief`, `dramaticIronyBrief`, `sessionPrep` per member, `factionBrief` (dm), `weeklyDigest`, `regionalBrief`, the dm slices of six questions in both scopes: 12 of 12 campaigns identical. And structurally (the test's second arm): replacing the players' feed moves the players' briefs and no DM brief or slice. |

## G4, THE CENSUS (CONFIRMED)
- Arm (f) green, rows 17 (unchanged), `through` 4 -> 6 (`OutputContainer.jsx`, `composers.js` join by their calls of the players' feed). `composers.js` keeps its READS_NONE row for its rumors (`!wizardNews`), its politics half now a structural pin of the cure (the helper returns the feed's result; both players' reads go through the helper), not the old "reads no politics".
- PLANTS on the cured scratch tree (planted files, removed, tree clean after): #172, a tab reading `settlementBlocs` with covert out: RED, the planted file named. #173b, a tab reading a save's log through `collectChronicle` with the page's prop: RED, named.
- STOP PART, A THIRD KIND THE CENSUS DOES NOT SEE (the chair rules whether it widens): #173a, a tab reading a save's `campaignState.eventLog` bare, skipping every feed: arm (f) stays GREEN (its feed pattern has no token for a save's event log). Two readers of that kind sit inside the census's surface today, both the owner's by reading (`pdf/sections/Timeline.jsx` under `SettlementPDF.jsx`'s `dmView: true`; `foundry/journalPages.js`). And a reader through a wrapper under another import name: `components/new/powerDeskRead.js :: powerDeskReadings` (the Power tab, in the player view) reads `settlementBlocs`, outside the surface. Executed on the 12 campaigns: the desk's printed prose names no hidden power (it routes pool keys, never a presence line); the rest by message. Not cured here; widening is the chair's.

## GATES (by name; written 2026-12-06 16:10 UTC)
- `tests/lint` whole (on the cure before the two late edits): 12 files, 23 tests red. MINE, CURED: `contractTestAntiVacuity.walker` (a new test's title said "every" over a fixed list; retitled, green). RED ON b7f1455620 TOO, the same tests (run there by name), NOT MINE: `ledgerCitationIntegrity` (on the scratch tree it fails earlier, the ledger branch ref absent there; on this tree its offenders cite lines this change does not move), `mutationCoverageManifest` TOTALITY (the figures lane's two files: KNOWN), `observedShapeReaders.walker` (3; after the late edit the live violations equal the parent's, one row in `publicSafe.js`; CONFIRMED on the scratch tree), `proseComposed.walker` (1), `proseCorpusBytes` (2), `proseWiringCensus.walker` (9), `ruinFilterRoster.walker` (1), `siteCoherenceRatchet` (1), `sovereigntyLightingContract.walker` (1), `tuningRegister.walker` (2), `writerReach.walker` (1). For `observedShapeReaders`, `ruinFilterRoster`, `siteCoherenceRatchet`, `writerReach` the failure diffs were compared: identical but for the one `observedShapeReaders` row cured above.
- `tests/security` whole: 1 red of 2,601: `mapShareSnapshotWithholds` PLANTED arm, a 20 s timeout under the suite's load; alone 4 of 4 on this tree and on b7f1455620. Not mine.
- Named (every test file importing a changed module, by scan, and every test naming `OutputContainer`: 71 files): 4 red in 3 files, the same 4 by title on b7f1455620: `dossierPhoneFloorAllViews` (2), `docCounts` (ARCHITECTURE.md's migration count), `safetyReaderBytes` (its pinned hashes). Not mine.
- After the late edit of `composers.js`: `playersPoliticsAtRest`, `playerFilesAtRest`, `briefs`, `aiAnalyst`, `interviewCampaignScope`, `interviewHistoryAudienceGate`, `dramaticIronyRumors`: 79 of 79. ESLint on every touched file: clean.
- NOT RUN: the whole suite; `tests/domain` whole; the build and its byte ceilings (the two cures add `playersFeedAtRest.js` to the chunks of `OutputContainer.jsx` and of the briefs; no size figure read; if a stored ceiling rises it is the owner's to sign).

## WHAT CHANGED, FILE BY FILE
- `src/components/OutputContainer.jsx`: the Chronicle memo (cure (a)); one import on an existing import's line.
- `src/domain/briefs/composers.js`: `isRecord`, `memberRecordOf`, `playersPolitics`; `playerSafeBrief` and `factionBrief` (player) read through it; `factionBrief` takes `settlement` and `members`.
- `src/domain/ai/stateSlicers.js`: the campaign-scope realm brief is handed the member records.
- `tests/security/playerViewChronicleAtRest.test.jsx`, `tests/security/playersPoliticsAtRest.test.js`: new.
- `tests/security/playerFilesAtRest.test.js`: arm (f): composers' row predicate, the `through` list.
- `scripts/mutation-sweep.sh` (#170, #171, `MUTATED_FILES`), `scripts/mutation-coverage-manifest.json` (two entries).

## Next
The chair's rulings: G2's one field (by message), the fail-closed realm brief (vetoable), whether the census widens to a
save's bare event log and to a reader under another import name. Then the gates not run (above).
