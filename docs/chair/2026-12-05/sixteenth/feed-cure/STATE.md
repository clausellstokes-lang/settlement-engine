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
  hidden. A bloc's `id` is the joined slugs of its members' names (`settlementPolitics.js :: blocId`): see G2's STOP
  part below.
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

## Next
The cures, red first: (a) at `OutputContainer.jsx`'s chronicle; (b) at the two players' composers.
