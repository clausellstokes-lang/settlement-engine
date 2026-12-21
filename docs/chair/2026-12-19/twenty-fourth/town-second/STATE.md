# TOWN SECOND: STATE (TOWN SECOND 1, 2 and 3, then TOWN SECOND 4, then TOWN SECOND 5, then TOWN SECOND 6, then TOWN SECOND 7, then TOWN SECOND 8)

## TOWN SECOND 8 (seated 2026-12-21 at about 04:45 UTC on the tip `1c54802f61afc26e87cb1d753448c34572adbb4e`; the chair is the powers chair, by its seating message)

BUILT, BY SHA
- STOP 1, `39ac34d50`: `src/components/editKit/editKitState.js` (one exported function, `closeCardEyes`), `src/components/townPages/TownPowersPage.jsx` (calls it; names the eye's writer nowhere). `tests/security/editKitPage.test.jsx` red on the base (1 of 8), green after; the scan not widened, the file not written. Two plants, each red, each taken out.
- UNIT 7 (c), `d47166450`: `src/lib/saves.js` (`saves.read(id)`: the one saved row, the list's table, columns and entry; null where there is none; a failure throws), `src/components/townPages/TownPowersPage.jsx` (Save reads the row fresh at every press, before its check; a read that fails or finds no row refuses with `save_failed`, the words that stand), `tests/ui/savedRowRead.test.js` (6 cases), `tests/ui/townPowersFreshRow.test.jsx` (6 cases), `tests/ui/townPowersHides.test.jsx` and `tests/ui/townPowersPage.test.jsx` (each given the read's mock, no case changed). 12 cases red first; six plants, each red, each taken out.
- UNIT 7 (c), THE SECOND READER'S FINDING (the chair's ruling of 05:44 UTC, reversing its own of 05:40), `72357128d`: `src/components/townPages/TownPowersPage.jsx` (at the press, after the fresh read and before the check, the fresh row's record is compared with the record this working copy was opened on, keys in any order, the row's clocks not compared; a saved town that has moved refuses with `saved_town_moved`, the words that stand, nothing written, the working copy kept), `tests/ui/townPowersFreshRow.test.jsx` (3 cases: two red first, one not vacuous). Two plants, each red, each taken out.
- THE SAFER READING OF THE CHECK (two low notes of the second reading, sent by message; the chair's ruling of 05:56 UTC), `df778f2c8`: `src/components/townPages/renameHides.js` (a rename step that leaves a list of cards with another length, or a card with no id on either side, refuses with `shared_details`, the words that stand; the cards of a list held under another record are read as the plain lists' are), `tests/ui/renameHidesWhole.test.js` (8 cases: 7 red first; 18 made towns, every power renamed, none refused). Three plants, each red, each taken out.
- ONE WORD (the chair's word of 05:49 UTC, ruled from above), the commit after it: `src/copy/townPages.js` (`name_held_carried` ends "Choose another." where it ended "Pick another."), its pin in `tests/ui/townPowersPage.test.jsx` (the sentence had no pin; one added to the case that meets it).
- UNIT 7 (a) `ba8627b4` and 7 (b) `ad6a5ef1`: as TOWN SECOND 7 left them.

RUN BY NAME
- The rename cases (`townPowersPage`, `townPowersHides`, `townPowersFreshRow`, `renameHidesChain`, `renameHidesServed.pglite`, `savedRowRead`) and `tests/security/editKitPage.test.jsx`: green.
- Every case file that names a changed file (271 files): red in 10 files, each red the same on the base (listed below).

RED, AND WHY (none by this seat; each equal on a clean copy of the base `1c54802f`)
- `tests/security/playerFilesAtRest.test.js` (1 case, the census of feeds): red on the base, named to the chair.
- `tests/store/lifecycleRoundTrip.test.js` (2), `tests/joins/crisisTripleSync.test.js` (2), `tests/store/personRenameHeldForms.test.js` (1), `tests/components/handlerNotCrossed.test.jsx` (2), `tests/components/shareToGalleryReloadSeed.test.jsx` (1), `tests/components/versionDiffView.test.jsx` (1): red on the base, the same cases.
- `tests/store/personRenameAiCopyBar.test.js`, `tests/store/personRenameAiCopyServerBar.test.js`, `tests/ui/dossierWordsHold.test.jsx` (2, 1 and 1 cases; slow, about ten minutes each): red on the base, the same count.

NOT BUILT
- Nothing ordered is left unbuilt.

FOR STRIKING
- The refusal a moved saved town takes at the press: `saved_town_moved`, "<town> was changed somewhere else. Cancel and open it again." (stood already; old: said only by the record's own write).
- The refusal a failed read takes: `save_failed`, "Could not save this. Try again." (old: no read, no refusal; new: this line, which stood already).

THE TESTS RE-AIMED: none (one pin of a sentence added, `tests/ui/townPowersPage.test.jsx`, old: none; new: "This name is already used in Orderby. Choose another."; the cause: the chair's word of 05:49 UTC). SIGNED BY THE SEAT: none.

RESUME PLAN (TOWN SECOND 8)
1. Rulebook: the seating message and `docs/chair/2026-12-21/twenty-fifth/COMMON-TWENTY-FIFTH.md` on `lane/chair-2026-11-08`; report to the powers chair alone.
2. Stand at the lane's tip; `npm ci`; push only `git push origin HEAD:refs/heads/lane/town-second-2026-12-20`, with the hooks. No pull request.
3. DONE AND PUSHED: stop 1, unit 7 (c), the cure of the second reader's one finding, the safer reading of the check and the one word (shas above). 7 (a), 7 (b), stop 1 and `saves.read` STAND by the second reading.
4. NEXT: nothing in hand; stand for the chair's word. NOT THIS SEAT'S: `powerNameHeld.js` and `powerRename.js` (another seat tightens the name guard).
5. No merge is taken unless the chair names one; a merging seat takes this lane into the family's lane.
6. NOT THIS SEAT'S: the server's part of a rename; any file under `supabase/`; the base powers' simpler names; the sliders' strength.
7. The page's Save joins the combined copy only with 7 (a), (b), (c) and the cure read by the chair and a second reader.

TOWN SECOND 7 SEATED at about 18:40 UTC on 2026-12-20 on the tip `4d4b452627ba3150dd5e4062d51c795927a5fee7` (equal, read by name), by the
chair's seating message; the record at `b17e8460`; `START-SUCCESSOR.txt` sha256 `53f5e946...47f2`, equal. TOWN SECOND 6 closed with unit 5 whole.

TOWN SECOND 6 SEATED at about 17:30 UTC on 2026-12-20 on the tip `cdd1776885089afb42a08d44ecc774130eed973a` (equal, read by name), by the
chair's seating message; `START-SUCCESSOR.txt` sha256 `53f5e946...47f2`, equal. TOWN SECOND 5 closed at its context line at that tip.

TOWN SECOND 5 SEATED at about 14:46 UTC on 2026-12-20 on the tip `1fd415e073a80ff941e3089d3186f7af121e3dc7` (equal, read by name), by
the chair's seating message stamped 14:45 UTC; start file `docs/chair/2026-12-19/twenty-fourth/prompts/START-TOWN-SECOND-5.txt` on the
record at `ad09aa35`, sha256 `b45061a0...ab20`, equal. TOWN SECOND 4 closed at its context line at that tip.

TOWN SECOND 3 CLOSED AT ITS CONTEXT LINE after STEP 5 (2026-12-20, at 10:29 UTC). TOWN SECOND 4 SEATED at about 10:35 UTC on the tip
`0e378fc33903b5e716d17c30ce37466eb55d3cb8` (equal, read by name), by the chair's seating message (filed on the record when the chair files it);
`START-SUCCESSOR.txt` sha256 equal.

The town editor's second round (the twenty-fourth chair's AA-7 point 5 and AA-8 point 9; start file
`docs/chair/2026-12-19/twenty-fourth/prompts/START-TOWN-SECOND-1.txt` on `lane/chair-2026-11-08` at `60ba965f`, sha256
`b77ecef6...d434`, equal). Lane `lane/town-second-2026-12-20`, made at `9ba59548ee643c7d70ff034a61b32255bb25b89f` (the
combined copy: the town merge with its STATE). Seated 2026-12-20 at about 04:42 UTC. TOWN SECOND 1 closed at
`5f4af360abc7e4feb1c85fcb0b5b6171d6ea9275`. TOWN SECOND 2 seated at about 06:08 UTC on the same lane at that tip, by the
twenty-fourth chair's seating message of 06:05 UTC (the chair's rulings R1 to R7, summed below), start file
`START-SUCCESSOR.txt` (sha256 `53f5e946...47f2`, equal) with its predecessor's. TOWN SECOND 2 closed at its context line at
`8f812e5632b4db21e46184372bb7f679cc2d129a`. TOWN SECOND 3 seated at about 08:52 UTC on that tip (equal, read by name), by the chair's
seating message of 08:49 UTC (its point 5 is the work list below, RESUME PLAN point 4); `START-SUCCESSOR.txt` sha256 equal.

## Pushes

| Step | Commit | State |
|---|---|---|
| STEP 0, the search joins: one plain merge of `lane/search-words-2026-12-19` at `fa5a342b435534b360e58d67730cb85ba01298ea` | `09fb2dbda48368d2a6e9ca24c0b40dd6d49a06d9`, tree `260e0f4f7debbd81e9e5159880e14ef073c63981` | PUSHED; merge-base one line, `c8a56b8e`; no file met; sent to the chair |
| STEP 1 (M-MARK), the trade mark's case re-aimed | `f40930177` | PUSHED; READ BY THE CHAIR AT 05:25 UTC: IT STANDS |
| STEP 1 (M-SEAM) | none | STOPPED, two ways sent; RULED BY THE CHAIR AT 05:25 UTC: way (1), narrowed |
| STEP 0 (b), the chair's addition of 04:50 UTC: one plain merge of `lane/cures-after-2026-12-17` at `372634f44d9ba6e7f030aee7baaba8a39245946e` | `79151423ee8986cf7a2d42178f8e40576eae1534`, tree `a18be4bc76404ab388d2731cccf8385f4b00e582` | PUSHED; the tree equals the chair's trial |
| M-SEAM CURED, the chair's way (1), narrowed (one commit, pushed alone, for the chair's read) | `75a13c415` | PUSHED |
| The chair's point 5: one plain merge of `lane/cures-after-2026-12-17` at `2055506c7b3c8162a816e8ead80253da4bed30d8` | `1e85df22e14f0677e103bd0bb550772c6f3f9a53`, tree `8db2980cc16a38d2dde2b26e3b9519a733448352` | PUSHED |
| T9, a ruined house does not count for a new person | `cb26af812` | PUSHED; READ BY THE CHAIR: IT STANDS |
| STEP 3 (TP-P) | none | STOPPED by TOWN SECOND 1; RULED (R3: way (a)); built again by TOWN SECOND 2 after R1 and R2 |
| TOWN SECOND 2, R1 and R2: the adding actions in the bookmark; every plus leaves; the Crisis page with no crisis | `6c8999da271513a3381a80c7915933708190d378`, STATE `02c5f675495c7f8657c321fdf7936db87b887514` | PUSHED; sent to the chair |
| TOWN SECOND 2, STEP 3 by R3 and R4: the page; then the security file's own commit | page `7e0c78b1aea7be04638ffb8c126d4c13e51e6db4`, security `fb92b5463cc5ab67f6572afb1d3c4e28b230d2b4` | PUSHED; sent to the chair |
| TOWN SECOND 2, STEP 2 by R5: the adding pages' search fields | `3b3d04374391e27908a169a940702a2500d6e03a` | PUSHED; sent to the chair |
| TOWN SECOND 2, STEP 4 (i): the die on a person's page | `dee0c2a445c8f64bdd138afc0b254b70c0df5d25` | PUSHED |
| TOWN SECOND 2, the chair's note of 06:57 UTC (AA-11 point 4 (e)): `.tp-warn` loses its side bar and indent, style only | `d4a20432ad3f3cdab1d0134f7f06eecfd079f93a` | PUSHED; READ BY THE CHAIR: IT STANDS |
| TOWN SECOND 3, (1) the warning's case and picture | `4e78ddb116038f96d86980890cfe4a6ddeba8bb0` | PUSHED; sent to the chair |
| TOWN SECOND 3, (2) the labels "Search institutions", "Search trade goods", with three pictures | `45825bcb096928ba75a5e8b2c3dd6f48ae35c29e` | PUSHED; sent to the chair |
| TOWN SECOND 3, (3) STEP 4 (ii) and (iii): the die in the People page's head row and History's sheet head | `d50802d30804c065827077cf1763418f0e57dd15` | PUSHED; sent to the chair |
| TOWN SECOND 3, the merge of the later merge's first part `a2c8ea8b7c12` (the chair's 09:35 and 09:47 UTC) | `ff16bc164e3f99d26af8ea219b0d5c724d5188ce` | PUSHED; sent to the chair |
| TOWN SECOND 3, the search field draws no label (the chair's 09:13 UTC) | `0615439098272d28a883cc01d507463e33182de9` | PUSHED; sent to the chair |
| TOWN SECOND 3, (4) T8, way (a) granted at 09:47 UTC | `007ebb15b2af35b1ce348279f4fb9168a9909d22` | PUSHED; sent to the chair |
| TOWN SECOND 3, the die's outline at the edge (the chair's 09:47 UTC, point 4) | `0fe9c50caa473afe4a3367ce2a12a3bf93a89bee` | PUSHED; sent to the chair |
| TOWN SECOND 3, STEP 5 (T1, T2, T3), style | `97c56972ff45393f17ddeea193303a18af7d5a68` | PUSHED (this push) |
| TOWN SECOND 3, STEP 5 (T6), words | `f4631bbe48a1ba6ec6a9edb529e87946d97b4853` | PUSHED (this push) |

## STEP 1, THE TWO MEASURES

### (M-MARK) `tests/ui/townPagesTradeMark.test.jsx`: THE CASE WAS AT FAULT, THE PRODUCT IS RIGHT

- Lines 76 and 91 (a null where the fold is looked for): the case asked `head.closest('details')`. CURES AFTER 12 (C7,
  `bc20ce693`, "a settlement's sections do not fold") made `SectionFold` (`src/components/organic/Devices.jsx`) a plain
  `div.lk-secfold`: there is no `details` on the page. The plus stands first in the section, above the two rolls, as
  ordered. RE-AIMED to `.lk-secfold`, with a note.
- "Not steady": once the first, the case went red at line 66 (the wait for the Economics page, a lazy part, kept
  `waitFor`'s default second, which a cold run outlasts); green in the three runs after. RE-AIMED: the same wait, 15 s,
  with a note. No assertion weakened.
- Before: 2 red of 12. After: 12 of 12, four runs. PLANT: the plus taken out of `EconomicsTab.jsx` line 149 reds the
  first case (1 red); file sha256 equal after (`9949cd14...a96a0`).
- The plus in a browser, on the sample town, as a maker: to be looked at with the pictures of STEP 2.

### (M-SEAM) `tests/domain/townEdit/weightSeam.test.js`: THE SEAM IS AT FAULT; ITS CURE IS IN A FILE NOT MINE: STOPPED

- Run on this tip: 2 red of 7 (line 72: the add of the institution's own power is listed with the cause
  `institution_added`, not `weighed`; line 101: 20 received, 18 expected), as the merger's STATE says.
- WHY. Since the weight's step (TOWN WEIGHT 2, (b2)), the simulator lays the rule itself (`src/generators/weightPass.js`
  `weighFinalRecord`, called in `generateSettlementPipeline.js`). The town editor's working copy is forged by that same
  pipeline (`houseWorking.js :: workTown`), and an added institution is seated `forcedByToggle: true`: so the working copy
  comes back ALREADY WEIGHED, with the institution's own power laid. The seam (`weightSeam.js :: simulatorsFigures`) takes
  the powers' shares from that working, drops the laid power, and asks the rule again: THE WEIGHT COUNTS TWICE (20, where
  the rule once gives 18), and the add of the own power is the kind's own line, not the seam's.
- PROOF: the seven cases run in a scratch copy with `weighFinalRecord` stubbed to hand the record back: 7 of 7 green.
- WHICH IS WRONG: the seam (its header's own promise, "weight never counts twice", fails); the case and the rule are
  right. NOT CURED: the smallest cure that keeps the seam's design needs the working copy forged without the simulator's
  pass, a switch in a generator file (not mine, and under the weight's guard Q1); the other way changes what the seam
  lists and re-aims two cases. Both sent to the chair; its word decides.

### M-SEAM, CURED (the chair's ruling of 05:25 UTC, point 2)

- `generateSettlementPipeline.js`: the one call of `weighFinalRecord` guarded by `options.unweighed !== true` (the same line,
  still marked TOWN WEIGHT 2); absent by default, so every forge runs as before. `houseWorking.js :: workTown` hands the option
  on; `pairedWorking` (the institution kinds alone) passes it, three workings; `weightSeam.js` passes it in its two askings.
- `weightSeam.test.js`: 7 of 7, untouched. NEW `weightSeamOtherKinds.test.js`: on a town holding a power of its own, a crisis,
  an export, an import and a new person each leave the rule once, the seam's way: 5 of 5 (the crisis red on the tree before).
  NEW `weightUnweighedCallers.scan.test.js`: every passer and the one reader by name; plant (the crisis kind passing it) reds it.
- The golden master, a scratch read: 525 new values equal before and after, row for row; nothing re-recorded.
- Q1 moved by one line (the call must carry the guard). Q1's first arm is broken on the base by TOWN PEOPLE 2's two generator
  files (`narrativeGenerator.js`, `people/poolMap.js`), not by this lane.

### T9, A RUINED HOUSE DOES NOT COUNT FOR A NEW PERSON (the chair's ruling of 05:25 UTC, point 5)

- In `addPerson.js`, `personAttribute.js`, `removePerson.js` alone, `drawTies` (and through it `getInstFlags`, `seatHouseOf`) is
  handed the standing houses alone (`liveInstitutions` at the call). No generator file. The look-up by name stays.
- NEW `ruinedHouseNewPerson.test.js`: 4 cases (a watch in ruins; a seat house in ruins; a tie set again and a person removed; the
  record keeps the ruined house). RED FIRST 3 of 4. Plants in addPerson.js (2 red) and removePerson.js (1 red), sha256 equal.
- The walker, untouched: both arms green. The three files are COMPLIANT by the accessor's import (the walker is file-granular),
  so they take no row; an EXEMPT row for the name look-up would red its own "exempt honesty" arm (FOR STRIKING, below).

### STEP 3 (TP-P): STOPPED

- `tests/security/townPagesPersonOneDoor.test.jsx` line 171 and line 180 pin the new person's sections in the OLD order
  (`['Role', 'Institution', 'Name']`). The owner's order changes exactly that order, and the start file keeps that case
  untouched: the two cannot both hold. Two ways sent to the chair. The page's change stands in the working tree, unpushed.

### THE CHAIR'S ORDERS OF 05:35, 05:41 AND 05:44 UTC (the owner's words of 05:29 to 05:38 UTC; AA-9 of the chair's file)

- 05:44: the M-SEAM commit `75a13c415f5d9550a846ec2682ab1217fb92b8f2` READ BY THE CHAIR, WHOLE: IT STANDS.
- 05:35 and 05:41 point 3, THE SEARCH BARS' TEMPORARY TEXT (STEP 2): "Search institutions, e.g. blacksmith", "Search trade
  goods, e.g. salt", "Search services, e.g. healing" (no adding page of a service is built: the chair's closing of AA-7 point
  5 (a) stands, so the third is not built); the ink `--oc-ink-secondary` at opacity 1, as the Library's field; the label stays
  printed; one case per page that the example finds a row of the kind's catalogue, with a plant; the contrast ratio said once.
  No temporary text on any typing field of a person's page. NOT BUILT YET.
- 05:41 point 1, THE PLUS MARKS LEAVE THE PAGES; the adding actions stand in the bookmark, at the foot of its list, with or without
  Edit mode, wherever the door would open for that reader. MEASURED, NOTHING BUILT:
  - THE BOOKMARK: `src/components/organic/DossierRail.jsx` (the box: "Jump to" over the list, then "Actions") and
    `src/components/organic/SectionList.jsx` (the list: `lk-sl-list`, at tablet width the opened list of the "Jump to" row).
    A page hands its LINKS through its own section heads (the list reads them); a page hands ACTIONS one way only,
    `useHandRailActions(acts)`, which REPLACES the bookmark's "Actions" while it stands (the adding pages' Save and Cancel).
    The one entry at the LIST's foot is `tail` (`{ href, words }`, a link; a Gallery visitor's page), drawn
    `li.lk-sl-list__tail` and, in the tablet's opened list, an `option`. An adding action at the list's foot is therefore a new
    entry of the list's own (a button, not a link): SectionList.jsx and DossierRail.jsx change, and OutputContainer.jsx hands it.
  - THE EDIT MODE QUESTION: no refusal of the door (`door.js`) or of the working copy (`store/townEditSession.js`) reads Edit mode;
    the plus's reading (`AddMark.jsx :: useAddMarkShown`) is where Edit mode is asked (`kit.editing`). No STOP.
  - OTHER LANES ON THOSE FILES SINCE THE TOWN MERGE: FIXES 7 (`lane/fixes-2026-12-19`, `e48141320`) changed
    `OutputContainer.jsx` by ONE line: the tab label "Rumours & News" to "Rumours & news" (with its merge of the town merge,
    `0ce0b4f3b`, the head of the function). DossierRail.jsx, SectionList.jsx, sectionList.css, dossierRail.css: unchanged on the
    paper, fixes, spelling, edit tabs, search and cures lanes since `9ba59548ee64`.
  - THE PLUSES TODAY: `InstitutionsTab.jsx` 237 (the head), `NPCsTab.jsx` 241 and 253, `EconomicsTab.jsx` 149 and
    `TradeMarkFold.jsx` (the trade fold), `CrisisTab.jsx` 199. THE SMALLEST WAY to take every plus out without touching the
    tab files of other lanes: `AddMark` (mine) draws nothing and `TradeMarkFold` (mine) draws nothing; the four tabs' calls then
    stand dead for the merger to clear.
- 05:41 point 2, THE CRISIS PAGE WITH NO CRISIS. MEASURED: `OutputContainer.jsx` 568 lists the Crisis page only for the maker's
  own views (never a player's page, never a shared page: `!playerView && !publicDossier`), and there only where a crisis
  stands or the plus is drawn; `CrisisTab.jsx` returns nothing with no crisis and no plus. So a reader's page (a player's, a
  shared one) never draws the Crisis page, with or without a crisis, held back or not: the guarantee holds by the page's absence.
  With the plus gone, the page must stay listed for the maker where the bookmark's "Add crisis" stands. NOT BUILT YET.
- FOR THE LIST TO FIX AFTERWARDS (the chair's word of 05:44 UTC): the weight's guard Q1
  (`docs/chair/2026-12-18/twenty-third/town-weight/scripts/q1-forging-untouched.sh`), its first arm broken on the base by two
  generator files of TOWN PEOPLE 2 (`src/generators/narrativeGenerator.js`, `src/generators/people/poolMap.js`). Repaired nothing.

## TOWN SECOND 2: THE CHAIR'S RULINGS OF 06:05 UTC (THE SEATING MESSAGE), IN SHORT

- R1: each adding action is ONE MORE LINE of the bookmark's "Actions", last, a little apart (`apart`), on its own page: "Add
  institution" (Institutions), "Add NPC" (NPCs), "Add crisis" (Crisis), "Add trade good" (Economics). Added, never replacing.
  Every plus leaves the pages by `AddMark` and `TradeMarkFold` drawing nothing; dead calls stay in files of other lanes. Drawn
  wherever the door would open for this reader, with or without Edit mode. Hook `data-town-add`. None at 600 px and under.
- R2: the Crisis page with no crisis prints one line, "No crisis at present.", listed wherever "Add crisis" stands.
- R3: STEP 3's stop by way (a): `tests/security/townPagesPersonOneDoor.test.jsx`, the one case's two lists and steps re-aimed
  to the new order in a commit of its own; every other assertion letter for letter.
- R4: the new person's page as TOWN SECOND 1 built it, without the line under the role; a held role disabled with "Held by
  {name}" only if the door refuses a second holder (measure first); affiliation a pick, "Unaffiliated" first; the die in the
  name's row, outline, no fill.
- R5: STEP 2's search fields: "Search institutions, e.g. blacksmith", "Search trade goods, e.g. salt"; one case each that the
  example finds a row, with a plant; the label stays printed; no adding page of a service.
- R6: FOR THE LIST TO FIX AFTERWARDS kept (below). R7: the order: (1) R1 with R2; (2) STEP 3 by R3, R4; (3) STEP 2 with R5;
  (4) STEP 4 with T8; (5) STEP 5; (6) STEP 6 by message alone. Desk and tablet only but R1 (d).

## TOWN SECOND 2, R1 AND R2: BUILT

- THE WAY THE TAB'S ADDING ACTION IS HANDED (R1, my choice, the smallest): a new prop of the bookmark, `adding` (one act or
  null), appended to the actions after the maker's lines are filtered and before a page's handed actions (which still replace
  all, so an adding page open shows its Save and Cancel alone). `src/components/organic/DossierRail.jsx`: the prop, the one
  append, and the hook `data-town-add` passed to the line (absent on every other line). The act is made by
  `AddMark.jsx :: addingActOf(tab, door)` (the page's kind and words; `apart: true`).
- `src/components/OutputContainer.jsx`, THREE LINES CHANGED, none moved: line 75 (the import gains `addingActOf`); line 245
  (`addingKind` no longer asks `editKit.editing`, and its comment says so); the `<DossierRail` call's last attribute line
  (`adding={addingKind ? null : addingActOf(selectedTab, crisisMarkShown ? townDoor : null)}`).
- `useAddMarkShown` no longer asks `kit.editing` (R1 (b)). MEASURED: on the maker's own saved page the kit's `editing` equals
  `owner` (`editKitState.js` line 250), so nothing a maker sees changes by it; the store's Edit mode (`editMode`, the paid
  editor's) was never read. No refusal of the door or the working copy rests on either. No STOP.
- R1 (d), THE PHONE: one rule in a sheet of my own, `src/components/townPages/addingActions.css` (imported by AddMark.jsx):
  `@media (max-width: 600px) { .lk-dr__act:has([data-town-add]) { display: none; } }`. Not in `dossierRail.css`: that sheet's
  look law (`tests/ui/dossierRailLive.test.jsx`, "asked by the one width, 80rem, and nowhere else") would have had to move.
- R2: `CrisisTab.jsx`: with no crisis, where the page is listed, one `p.lk-crisis-prose` (the page's own body type and ink, the
  kit's class), words `TOWN_PAGE_WORDS.noCrisis`; the plus's call gone. The listing (OutputContainer line 568) is unchanged
  and follows the reading, so the Crisis page is listed wherever "Add crisis" stands, at every width.
- NEW WORDS (old beside new): the plus's spoken names "Add an institution", "Add a person", "Add a crisis", "Add a trade good"
  (no longer drawn as a plus; the pages' headings keep them) beside the bookmark's lines "Add institution", "Add NPC", "Add
  crisis", "Add trade good"; the Crisis page with no crisis: nothing (an empty page with a plus) beside "No crisis at present.".
- SEEN IN THE BROWSER: on the maker's saved page in read mode, while purchases are closed, the bookmark held NO action (no
  "Actions" part at all); it now shows "Actions" with the adding line alone. In Edit mode the line follows Stop Editing and
  Mark Canon. At 390 the docked row draws no "Actions" control at all, before and after.

### The cases

- NEW `tests/ui/townPagesAddingActions.test.jsx`: 23 cases. RED FIRST on the base: 14 of 23 red (the four pages under three
  kits and Edit modes, the bookmark's own case, the Crisis page's line); the readers' cases green on the base too, as they must.
  GREEN: 23 of 23. PLANTS: the append taken out of DossierRail.jsx: 13 red; the Crisis page's line taken out: 1 red; each file's
  sha256 equal after.
- R2 (c), THE PIN: the same file's case "the players' page / a shared page lists no Crisis page: with a crisis, with none, with
  one held back" (2 cases). No such case stood before (the crisis plus's case pinned only the calm town's listing).
- NEW BROWSER CASE `e2e/town-adding-actions.spec.js` (4 cases: 1440 by 900 and 820 by 1180, Edit mode off and on, the four
  pages, pressed opens the adding page under its own heading, no plus; a made draft, a canon town and a visitor; 390 by 844).
  RED FIRST on the base: 3 of 4 (the readers' case green on the base, as it must). GREEN: 4 of 4. PLANT: the phone rule taken
  out: the 390 case red; sha256 equal after.
- RE-AIMED, each with a note naming R1 (every expectation kept or turned by the ruling, none weakened):
  `tests/ui/townPagesAddMark.test.jsx` (the plus draws nothing and opens nothing on the maker's page);
  `tests/ui/townPagesCrisisMark.test.jsx` (no plus on the page; "Add crisis" in the bookmark; the calm page's line; the row
  "the maker's page out of Edit mode" moved from the readers to the maker's cases, by R1 (b));
  `tests/ui/townPagesTradeMark.test.jsx` (likewise; with no trade no Trade Profile is drawn, as for every viewer);
  `tests/ui/townPagesPersonQuill.test.jsx` (two cases: every adding mark of the kind person and in the bookmark; "Add NPC" with
  people and with none, the people's head holding none);
  `tests/ui/dossierRailLive.test.jsx` (the part's one signature gains `adding`: SIGNED BY THE SEAT, below).
- THE SET BY NAME (the town pages' twelve ui files and four security files, the bookmark's `dossierRailLive`,
  `sectionListLive`, `organicSectionList`, and `editTabsCrisis`, `institutionProvenanceBadges`, `dossier.smoke`,
  `houseDescReadCensus`): BASE 157 of 158; MINE 180 of 181 (the new file's 23 added). The one red on both: `houseDescReadCensus`,
  its pinned total, ON THE OWNER'S ONE LIST already. The four security cases of the town pages green and untouched.
- THE BOOKMARK'S BROWSER CASES BY NAME (`dossier-bookmarks`, `dossier-bookmarks-box`, `bookmarks-one-spot`, `box-action-lines`,
  `edit-mode-verbs-in-the-box`, `bookmark-no-blot`; 26 cases): BASE 21 passed, 5 red; MINE 21 passed, 5 red, THE SAME FIVE
  BY NAME (`bookmarks-one-spot` "a short window"; `box-action-lines` at 1440 and at 1920 and its (R3); `dossier-bookmarks-box`
  "the right side"). None pinned the list of actions or a plus's place; none re-aimed.
- `tests/design/organicSectionList.test.jsx`, `tests/ui/sectionListLive.test.jsx`: green, unchanged. `SectionList.jsx`: no change.

### Pictures, old beside new

`docs/chair/2026-12-19/twenty-fourth/town-second/pictures/r1/`: `{institutions,npcs,crisis}-{1440,820}-{old,new}.jpg` (JPEG, quality 85), at 1440 by
900 and 820 by 1180, scale 2, the maker's own saved town (the same town old and new: its saved row carried from the old take to
the new), the dev server of each tree (old: the lane's tip `5f4af360`; new: this push). At 820 the docked row's "Actions" is
shown opened. The town holds a crisis (Wartime), so the Crisis page's no-crisis line is not in these pictures; the cases hold it.

## TOWN SECOND 2, STEP 3 (TP-P) BY R3 AND R4: BUILT

- `src/components/townPages/TownPersonPage.jsx`, a new person in the owner's order: (1) NAME, its line with THE DIE in the same
  row (new `src/components/townPages/DieMark.jsx`: an outline on the kit's 24 grid, stroke 2, `fill="none"`, five pips, the kit's
  mark class `ek-mark` and so its 2.75rem target; spoken and titled "Regenerate name"); a press writes the next of the town's free
  names (`typedWords.js :: namePoolOf(town, {})` less the names the town carries) into the line; (2) AFFILIATION, a `select`
  (never typed), "Unaffiliated" first, then the standing houses (`isLiveInstitution`) grouped as the Institutions page groups them
  (`institutionsView.js :: housesAndFabricOf`, houses then fabric, an `optgroup` per printed category, `tokenCase`); a change
  clears the role; (3) ROLE, its line and its options filtered to the house picked (the house's own face, `faceOfInstitution`;
  every role unaffiliated or where the catalogue gives the house no face), further as one types; "Add" under it. After the add:
  Name (the card's own roll), Affiliation, Role, then the traits in the page's order. Row style: `.tp-namerow` in `townPages.css`.
- R4 (a): NO line under the role, no `typedRoleRank` word. R4 (b), MEASURED: neither `addPerson.js` nor `door.js` holds a refusal
  for a second person in one role of one house; a domain case proves two adds of one house's face both pass. So a held role is
  offered as any other and nothing is said ("Held by" NOT built).
- NEW WORDS (old beside new): "Institution" beside "Affiliation"; "None" beside "Unaffiliated"; "Reroll" (not on the new form
  before) beside the die's spoken name "Regenerate name"; the line "A typed role still takes its rank from the affiliation."
  (TOWN SECOND 1's, never pushed) not printed.
- NEW `tests/ui/townPagesNewPersonOrder.test.jsx` (5): RED FIRST on `02c5f675` 4 of 5 (the domain measure green on both, as a
  measure). GREEN 5 of 5. PLANTS: the role's filter taken out reds its case; the die's write taken out reds its case; sha256 equal.
- RE-AIMED: `tests/ui/townPagesPersonQuill.test.jsx` (mine), the new page's sections, old ['Role', 'Institution', 'Name'], new
  ['Name', 'Affiliation', 'Role'], with a note.
- R3, ITS OWN COMMIT (after the page's): `tests/security/townPagesPersonOneDoor.test.jsx`, the case under "a new person is the
  same page": its two lists of sections (['Name', 'Affiliation', 'Role'], and the same three before the traits), its steps in the
  new order (the name typed, then the role chosen), its title; every other assertion letter for letter. Its sha is in the message.
- THE SET BY NAME (`tests/ui/townPages*`, `tests/security/townPages*`, `tests/domain/townEdit/*`,
  `tests/lint/ruinFilterRoster.walker.test.js`; 57 files): 753 of 753 green.
- PICTURES, old beside new: `pictures/step3/add-person-{1440,820}-{old,new}.jpg` (the same town as R1's; opened from the bookmark's
  "Add NPC").

## TOWN SECOND 2, STEP 2 (TP-S) BY R5: BUILT

- `src/components/townPages/TownAddingPage.jsx`: on "Add an institution" and "Add a trade good", ONE field at the head of the
  page's list, in the dossier's own field's look (the kit's `.lk-search`), its label printed above ("Find an institution", "Find a
  trade good"), its temporary text "Search institutions, e.g. blacksmith" and "Search trade goods, e.g. salt" (the ink
  `--oc-ink-secondary` at full strength, as the Library's; the ink FIXES 7 measured on the paper at 6.57 to 1). No `role="search"`
  on it: the bookmark aligns its box to the dossier's own search field by that role.
- THE RANKING: new `src/components/townPages/addingSearch.js :: rankAddingRows`, the search's own `rankDossierObjects` (its one
  matcher, its spelling twins, its table of common words, its order of relevance) over the page's rows: an institution by its
  printed name and catalogue name and by the services the catalogue gives it (`INSTITUTION_SERVICES`); a good by its label. Under
  two letters nothing is searched and the page is as it was. With words typed, an institution's rows stand as one list in order of
  relevance (no category heads); a good's rows stand under Exports and Imports, each in order of relevance, a side with none left out.
  "Nothing found." where neither finds any.
- THE HELD ROWS: the search's table holds back the rows `slave_market`, `slave_market_district`, `enslaved_people` (by catalogue
  id) and two more rows of the criminal class. MEASURED: through its services a common word reached one of those two rows on the
  adding page. So the held rows are matched by their own names alone, through the one matcher (`isHeldRow` in `addingSearch.js`).
- NEW `tests/ui/townPagesAddingSearch.test.jsx` (5): RED FIRST on `fb92b546` 5 of 5. GREEN 5 of 5. PLANTS: the ranking emptied: 4
  red (both examples, the common word, the held rows' own names); the held rows' list emptied: 1 red; sha256 equal after.
- No adding page of a service; "Add a crisis" has no field.
- The field is `type="text"` with `role="searchbox"`, as the dossier's own (a `type="search"` field drew the browser's blue clear mark).
- PICTURES, old beside new: `pictures/step2/{institution,trade}-{1440,820}-{old,new}.jpg` ("blacksmith" and "salt" typed on the new;
  the old page has no field). The same town as R1's.
- NEW WORDS: "Find an institution", "Find a trade good" (labels); "Search institutions, e.g. blacksmith", "Search trade goods, e.g.
  salt" (temporary text); "Nothing found.".

## TOWN SECOND 2, STEP 4 (TD), PART (i): THE DIE ON A PERSON'S PAGE, BUILT

- `TownPersonPage.jsx :: roll(...)`: the button "Reroll" under each rolling part is gone; `DieMark` stands in the same row as the
  part's line (`.tp-namerow`), spoken "Regenerate" and the part's heading in lower case ("Regenerate name", "Regenerate
  temperament", "Regenerate flaw", ...), its press `reroll(key)` as the button's. `W.reroll` left the copy; `W.regenerate` added.
- NEW `tests/ui/townPagesPersonDice.test.jsx` (1): RED FIRST on `a5394610` (the word "Reroll" printed). GREEN. PLANT: the die's
  press emptied reds it; sha256 equal.
- THE SET BY NAME (59 files): 759 of 759 green.
- NOT YET: parts (ii) and (iii) (`NPCsTab.jsx` line 255, `HistoryTab.jsx` line 234) in a commit of their own; T8.

## TOWN SECOND 3, (1) THE WARNING'S CASE AND PICTURE; (2) THE LABELS: BUILT

- (1) NEW CASE in `e2e/town-adding-actions.spec.js` (a browser case: "at 1440 by 900 an adding page's warning draws no border on
  any side and no ground"): on "Add an institution", the first row that carries a warning opened, `.tp-warn`'s computed style read.
  RED on `dee0c2a44`'s sheet (received: a border on the left), GREEN on the tip; the sheet's sha256 equal after (`eb16e81b...37ed`).
  A jsdom form (the sheet laid as a style in `townPagesWeightWarn.test.jsx`) was tried first and was green on both trees: jsdom drops a
  border shorthand that holds `var()`, so it could not show the old bar; not kept.
- (1) PICTURE, old beside new: `pictures/warn/institution-warning-1440-{old,new}.jpg` (the same town and row; old: `dee0c2a44`'s sheet).
- (2) `src/copy/townPages.js`: `findInstitution` "Find an institution" to "Search institutions"; `findTrade` "Find a trade good" to
  "Search trade goods" (keys kept). `tests/ui/townPagesAddingSearch.test.jsx`: its two expectations; 5 of 5. Temporary texts unchanged.
- (2) PICTURES at 1440 by 900, scale 2, old beside new: `pictures/labels/institution-empty-1440-{old,new}.jpg`,
  `institution-forger-1440-{old,new}.jpg` ("forger" typed: one row, Village scribe), `trade-empty-1440-{old,new}.jpg`.
- NEW WORDS (old beside new): "Find an institution" beside "Search institutions"; "Find a trade good" beside "Search trade goods".

## TOWN SECOND 3, (3) STEP 4 (ii) AND (iii): THE DIE IN THE PEOPLE PAGE'S HEAD AND HISTORY'S HEAD: BUILT

- `src/components/new/tabs/NPCsTab.jsx` line 255: `{onRerollNPCs && <DieMark label="Regenerate NPCs" onPress={onRerollNPCs} />}`;
  `src/components/new/tabs/HistoryTab.jsx` line 234: `controls={onReroll && <DieMark label="Regenerate history" onPress={onReroll} />} />`;
  one import line each, appended at the file's end. No other line of either file; none moved.
- RE-AIMED, each with a note: `tests/components/npcRowLockToggle.test.jsx` (the press found by its spoken name; the gated arm also
  checks that no spoken name stands); `tests/components/sectionRerollBoundary.test.jsx` (the spoken names; its anchor `/Key NPCs/` read
  without case, as the head prints "key NPCs" on the base: its NPCs arm was red on the base); `tests/components/libraryDetailNoApplyRegenerate.test.js`
  (the two source lines). The second header comment of `tests/ui/townPagesPersonDice.test.jsx` goes (it described another file's case).
- PLANT: the tip's two tab files put back: 5 red (the four re-aimed cases and the source case); sha256 equal after.
- THE SET BY NAME (every case file that mounts either tab, 55 files, 1011 cases): BASE 4 red, AFTER 4 red, THE SAME FOUR BY NAME:
  `peopleRollProves` (g) (boxes 0 to 63 and 0 to 1), `dossierWordsHold` (its stored record; the same cells moved by the same amounts on
  both trees), and two of `organicPeopleTowns`. None is this lane's.
- "Reroll" is now printed nowhere on a settlement's pages (one comment in `TownPersonPage.jsx` holds the word).
- PICTURES, old beside new, 1440 by 900, scale 2, on a made draft (the roll is drawn there; a saved town's page holds none for its
  maker, before and after): `pictures/heads/{people,history}-head-1440-{old,new}.jpg`.

## TOWN SECOND 3, (4) T8: MEASURED, STOPPED

- On the maker's saved town (the kit's Edit mode on, `data-edit-kit="on"`), the People page's marks stand absolutely at the row's right
  (`.ek-marks--edit`, `src/styles/editKit.css`), and the kit keeps words off them by `[data-edit-kit="on"] .lk-entry { padding-right:
  6.5rem }`. The People page's sheet sets `.lk-people-page .lk-people-person { padding: 0; }` (`src/styles/organicPeopleRoll.css` line
  26), of the same weight and later: the row's right padding computes to 0 and a long line runs under the marks.
- MEASURED (a town forged and saved as the maker): at 1440, 1 row of 20 with its words 4 px under the eye; at 1024, none; at 768, 6
  rows, up to 77 px under.
- THE SMALLEST CURE, TRIED AND TAKEN OUT (sha256 equal after): line 26 becomes `{ padding-block: 0; padding-left: 0; }`, so the kit's
  right padding (and its own phone rule) stand: at 1440, 1024 and 768 the right padding computes to 104 px and no row's words reach the
  marks. NOT BUILT: `organicPeopleRoll.css` is not this lane's; the chair's word decides (the stop names the file and two ways).

## TOWN SECOND 3: THE MERGE, THE LABEL, T8: BUILT

- THE MERGE (`ff16bc164e`): merge base `2055506c` alone; two files met, settled by the chair's one rule (the side that differs from the
  base is kept, line by line): `src/components/OutputContainer.jsx` (head line the first part's, first body line this lane's), sha256
  `28bc22a3...9245`; `src/components/new/tabs/HistoryTab.jsx` (`lines=` the first part's, `controls=` this lane's), sha256
  `dc7b67f9...f2e4`; both equal the chair's trial. Lock file the same. ESLint 0 errors (the one warning named). The named set (66 files:
  the lane's cases, the bookmark's, the three re-aimed, `dossier.smoke`): 843 of 843. `e2e/town-adding-actions.spec.js`: 5 of 5.
- THE LABEL (`0615439098`): `.tp-find__label` keeps its words, id and the input's aria-labelledby, takes `sr-only`; its rule left
  `townPages.css`. RED FIRST: `townPagesAddingSearch` 2 red then 5 of 5; browser case (the label's box no larger than 1 by 1 px) red
  before (551 by 22 px), green after; PLANT `sr-only` out: 2 red, sha256 equal. Pictures: `pictures/labels-unlabelled/` (merged copy,
  one town).
- T8 (`007ebb15b2`): `src/styles/organicPeopleRoll.css` line 26 alone (granted): `{ padding-block: 0; padding-left: 0; }`. RED FIRST:
  browser case at 1440 and 768 on the maker's saved town (rows ran 21 to 51 px under the marks at 1440), and on a reader's page (kit off)
  the row's right padding 0 px; PLANT the line put back: red; sha256 equal. `peopleRollProves` (g) red as on the base, figures equal
  with and without the line. Pictures at 768: `pictures/t8/people-rows-768-{old,new}.jpg`.

## TOWN SECOND 3, THE DIE AT THE EDGE (the chair's 09:47 UTC, point 4): BUILT

- New `src/components/townPages/dieMark.css` (imported by `DieMark.jsx`, one line): History's die overhangs left, the People head's die
  overhangs right, each by `calc(-0.75rem - 1.25rem * 2.5 / 24)` (the target's inset plus the outline's own inset), so the drawn
  outline (the stroke's outer edge) meets the name's left edge and the head row's end. The target keeps 2.75rem.
- RED FIRST: browser case on a made draft at 1440 (outline within 1 px; target 44 by 44): red before (14 px in), green after. PLANT: the
  import taken out: red; sha256 equal. `townPagesPersonDice`, `townPagesNewPersonOrder`, `npcRowLockToggle`: 13 of 13.
- THE FIRST PAINT (raw bytes of the js and css files `dist/index.html` names, 9 files): this step 1,349,656 before and after; STEP 4
  (ii)/(iii) measured likewise, 1,348,829 before and after. Not measured for the label step or T8 (style and attribute lines in lazy
  and existing sheets): OWED if the chair asks.
- Pictures: `pictures/heads-edge/{people,history}-head-1440-{old,new}.jpg` (one town, the merged copy, a made draft).

## TOWN SECOND 3, STEP 5 (T1, T2, T3, T6): BUILT

- MEASURED: (T1) the pale straight band behind an adding page's title is the kit's sticky strip `.ek-page__top` with its own ground
  (`src/styles/editKitPage.css`, the kit's); (T2) the small triangle on a row is the row's fold mark (`.tp-fold > summary::after`,
  this lane's sheet), which says nothing; (T3) the list used the left part of the sheet because the side panel `.tp-pick` kept its 20rem
  column and gap while empty (nothing picked); (T6) the crises' names are the stored labels of `STRESS_TYPE_MAP`, in title case.
- BUILT, in this lane's files only: `townPages.css` (T1: `.tp-page .ek-page__top { position: static; background-color: transparent; }`;
  T2: the mark's two rules leave; T3: `.tp-body:has(> .tp-pick:empty)` one column, the empty panel not drawn); `TownAddingPage.jsx` (T6:
  `sentenceCase` of `deviceChoices.js` at the page's print sites: `crisisName`, the row and its spoken name).
- RED FIRST: a browser case (1440 by 900, "Add an institution"): red before on T1; PLANTS: T3's rule out red (815 of 1175), T2's mark
  back red; sha256 equal. T6 is words (COMMON 16 (c)): `townPagesChanged` "Under Siege" to "Under siege".
- NO FAULT ONLY AT A PHONE'S WIDTH: none dropped. THE SET BY NAME: 843 of 843; the browser spec 9 of 9.
- NEW WORDS (old beside new): the fourteen crisis names, e.g. "Under Siege" beside "Under siege", "Beast & Raider Threat" beside
  "Beast & raider threat", "Indebted to Outside Power" beside "Indebted to outside power".
- Pictures: `pictures/step5/{institution,crisis}-1440-{old,new}.jpg` (one town, the merged copy).

## TOWN SECOND 4, (1) THE FIRST PAINT AGAINST THE FIRST PART; (2) STEP 6

- THE FIRST PAINT, raw (the js and css files `dist/index.html` names, 9 files, and the page): this lane's tip `0e378fc3` against the later
  merge's first part `a2c8ea8b`: 1,349,656 beside 1,349,656 (the page 7,257 beside 7,257; the first style sheet 22,963 beside 22,963; the
  entry 513,561 beside 513,561). NO RISE.
- STEP 6 measured, by message.
- STEP 6 (iii): measured and ruled by message.

## TOWN SECOND 4, STEP 6: WHO AN INSTITUTION BACKS, BUILT (the chair's rulings of 11:01 and 11:19 UTC on 2026-12-20)

A maker's list of whom a house backs never holds a power the town keeps hidden; the town's own hidden ties stay as the town made them.

- BUILT: the Backs line's "✎ Edit" verb is the kit's quill (`townPages/BacksQuill.jsx`), spoken "Edit who <house> backs", armed by
  today's Edit mode (the kit's `editing`) with `canAuthor` as before, where the town's door stands (the maker's own saved page), on a
  live house, wider than 600 px. It opens the house's page (`townPages/TownBacksPage.jsx`, routed by `TownAddingPage.jsx` as
  `backs:<house>`): the roster's powers as toggles A to Z (several may be chosen; none prints "nobody" on the line), a power stamped
  hidden not offered, "As recorded" where the house holds a maker's list, Save and Cancel the bookmark's. Each press is a step
  through the one door: a new kind `set-backs` (`domain/townEdit/houseBacks.js`, one line in `kindTable.js`), on the live roster,
  writing the house's `backs` edit record as before; it refuses a hidden power in any letter case. THE ONE READING
  (`powerSupport.js` :: `houseBacksOf`): a maker's list leaves out a hidden power and keeps the town's own tie to one beside it;
  `hiddenPowerFolds` and `backsLineHoldsHidden` stand there. The old inline editors' write (`InstitutionsTab.jsx`, both `onDone`s)
  passes the same refusal. Nothing of power's figures, ranks or legitimacy moves. The hint line is gone.
- `InstitutionsTab.jsx`, the Backs line's own lines only: the store's `editMode` read becomes `useBacksQuillShown()`; `mayEditBacks`
  reads `editing && backsQuill` in place of `editMode`; the verb's line draws `<BacksQuill>`; both `onDone`s pass the refusal; two
  imports at the end of the file.
- CASES: `tests/domain/townEdit/houseBacks.test.js` (6), `tests/domain/townEdit/houseBacksHiddenTie.test.jsx` (6),
  `tests/ui/townBacksPage.test.jsx` (3), `tests/components/institutionsInverted.test.jsx` (13, section 7 re-aimed). RED FIRST on
  `0ff12f41`: 9 red (the kind, the quill and the page absent). PLANTS, each red and restored with sha256 equal: the door's hidden
  refusal (two cases red), the page's hidden filter, the phone's rule, the kept hidden tie in the reading, the inline editors'
  refusal.
- THE RE-AIMS OF `institutionsInverted.test.jsx` section 7, case by case (none dropped, none weakened): (1) "no edit affordance
  without authoring rights": unchanged, now drawn under the kit and the door. (2) "toggles the roster": the verb is pressed as
  before and is the quill (asserted); the editor is the page; the hint's presence becomes its absence (the ruling: the hint goes),
  anchored on the page's "Backs"; the two pressed states as before; "Done" becomes the bookmark's Save; the stored line, the line,
  the mark and the Power web are read from the saved row as before. (3) "clearing every chip means nobody": the same, Save for Done;
  "outside edit mode" is the kit's `editing` off in place of the old switch; "As recorded" on the page, then Save.
- THE FIRST PAINT after the build: 1,349,656 beside 1,349,656 (the entry 513,561, the first style sheet 22,963, the page 7,257).
  NO RISE. (A first try that refused in the store rose by 600 raw bytes and was taken back; the refusal stands in the inline
  editors' calls, the store's only callers for this line.)
- THE PEOPLE PAGE, for the owner: a person's ranks in a power are dealt when the town is made; changing who a house backs does not
  move them until NPCs are regenerated.
- THE SET BY NAME (the lane's cases and every file that mounts the Institutions page or reads `powerSupport.js`, 150 files):
  1,727 run; red only where the lane's tip `0ff12f41` is red, file for file (the same 31, measured on that tip), after the one
  re-pin below.
- NOT YET: the pictures (point 2 (f) of the 11:01 ruling) and a browser case at 1440 and 820: owed, RESUME PLAN.


## TOWN SECOND 5: THE SLIDERS, THE PUSH, THE FEED (the owner's words of 2026-12-20, 13:14 to 14:18 UTC, in the start file)

- S1 measured, by message (message one, 14:51 UTC); ruled by the chair at 14:57 UTC.
- The edge bundle's reading of a backs line is older than its source; it is rebuilt at deploy (the owner's).
- THE CHAIR'S RULINGS OF 14:57 UTC, IN SHORT: the state factor (`houseStateFactor`) changes no list and no split; it is read in the feed's
  two sums alone, for every house alike (unit 4). The stored form "Merchant Council -40 · Town Council +40" is accepted; a line whose every
  part is a name the roster holds is an old line, whatever its names end in. The slider is the Create page's own markup
  (`PrioritySliders.jsx`) with its four rules repeated in `townPages.css`. The reading is one internal reading with a flag.
- UNIT 1, THE READING AS A BASE AND A PUSH: BUILT. `userEditLines.js`: `parseBacksPush` (names whole first, then the signed points),
  `formatBacksPush`, `backsNamesOf` (every name a line could be read to name, for the refusal), `rekeyBacksLine` keeps a pushed part's
  points with its power. `powerSupport.js`: `houseBacksOf` and `houseBaseOf` are one reading (`readBacks`) with the pushes laid or set
  aside; `houseBackPointsOf` (listed, base, push, split, in the page's order); `wholePoints` (the largest remainder, ties by order);
  `splitPoints`; `listedPowersOf` (the roster, a power stamped hidden left out, A to Z as the page prints them, by the look's own
  `orderByName`). A pushed house reads each listed power at its split's points, basis `authored`; a tie the base gives it to a power the
  town keeps hidden stands beside the hundred and the listed parts take the rest of the house. `backsLineHoldsHidden` reads both forms.
- CASES: `tests/domain/dossier/houseBacksPush.test.js` (12), RED FIRST on the tip (12 red: the functions absent). PLANTS, each red and
  restored with sha256 equal: the names-whole hardening (1 red); the base reading the push (5 red); the refusal on the old parser alone
  (1 red); the rename dropping a push (1 red); the hidden tie inside the hundred (1 red). One plant was green by construction (the clamp
  in `splitPoints` is also in `wholePoints`).
- A TOWN WITH NO PUSH READS EQUAL TO THE BYTE: the reading, the shown reading, the Power page's web and the balance ledger, hashed on 18
  made towns (three of each size, seeds `ts5-<size>-<n>`), equal before and after.
- UNIT 1 PUSHED at `da887fa8e6bb194df7d2d2b0c925864c6901c27a`. POWER LAW 1's two leaves MERGED at `0b8f7b1d` (plain, no meeting):
  `src/domain/factions/rulerPlace.js`, `src/domain/institutions/houseState.js`, their cases and that lane's STATE; merge commit `5402d71b`.
- UNIT 2, THE STEP: BUILT. `set-backs` takes `split` (`[name, share]` pairs, whole, 0 to 100, adding up to one hundred, a listed power left
  out at nought) and stores the push: the split less the base points as the base stands at that save (`houseBackPointsOf`, whose base is
  the town's own reckoning of the house, an old line of names being no base). A split equal to the base stores no push, and a line the
  house held is let go. Refusals: `bad_change` (a share not whole in 0 to 100, a sum not 100, a name twice, not a list), `unknown_power`,
  `hidden_power` (a hidden power named at any share, in any letter case). The `powers` change and every refusal of STEP 6 stand.
  CASES: `tests/domain/townEdit/houseBacks.test.js` +4 (10), red first (4 red), five plants each red, sha256 equal. The town editor's
  cases, the backs page's and the two leaves' (47 files, 684): green. The 18 towns' hashes: equal.
- UNIT 2 PUSHED at `554c91541849c8f8e2039b4b839defabf8a2f78d`. POWER LAW 1's tip MERGED at `b09b400bc1bcb16c641e93f137521f81b05bfb33`
  (the pure pass of the ruler's place, `src/domain/factions/legitimacyPlace.js`, descended from `c5fcbb98`; plain, no meeting; merge commit
  `c4e6d33d`), by the chair's word of 15:53 UTC. The chair read unit 1 whole: it stands, and the re-pin below is signed by the chair.
- UNIT 3, THE PAGE: BUILT. `townPages/TownBacksPage.jsx`: each listed power on one line, its name, one slider (the Create page's markup:
  `cr-sliders`, `cr-slider`, a native range 0 to 100 by 1, its spoken name the power's, its spoken value the share) and its share as a bare
  whole number, as the roster prints a share. It opens with the split as read now; the pressed blots left. A move follows
  `townPages/backsSliders.js` (`moveShare`: the others above nought give way or take up in proportion, by the largest remainder, ties by
  the page's order; a power at nought never moves by itself; the lone backer cannot be lowered by itself). Nothing is written until Save,
  which is one `set-backs` step with the split, then the save. "As recorded" stays. The slider's four rules repeated in `townPages.css`.
  CASES: `tests/ui/townBacksSliders.test.jsx` (6, new); `tests/ui/townBacksPage.test.jsx` (3) and `tests/components/institutionsInverted.test.jsx`
  section 7 RE-AIMED (named below). RED FIRST: the four page cases red on the old page (the rule's own cases were written after the rule;
  its red is shown by its plants). PLANTS, each red, sha256 equal: a power at nought moved (2 red); the lone backer lowered (2 red); the
  remainder's ties reversed (1 red); Save without the step (1 red). The town pages' cases, their four security cases and the look-law
  walkers that read these files (34 files): red only where the tip is red (six lint files, the same nine cases on the tip).
- UNIT 3 PUSHED at `01e9bd66371f6cc4582184d08a76c639247ab782`. The chair read units 2 and 3 whole (16:19 UTC): they stand; the three re-aims
  below are SIGNED BY THE CHAIR. THE LOOK'S CURE (the chair's 16:19 UTC, point 2), a commit of its own: the slider row's columns in
  `townPages.css` are "11rem 1fr 3rem" (name, slider, share); a name longer than the column still wraps; no case for a style line.
- MESSAGE TWO SENT (16:19 UTC), by message: the feed measured on a prototype in scratch, nothing of it built. The chair's 15:16 and 15:35
  UTC messages reached this seat only after it; held. The step's end has one order at one call site (the door's run of a change, after a
  kind succeeds): the seam of weight (inside its kinds), the feed, the pass (`withRulerPlaceCut`, POWER LAW 1's), then INCOME SHARES 1's
  reckoner, its place a comment and no call. No second figure of legitimacy is stored: the pass's `place` row is it.
- MESSAGE TWO RULED by the chair at 16:27 UTC. UNIT 4, THE FEED: BUILT. `src/domain/townEdit/backsFeed.js`: `BACKS_COUPLING` (one whole);
  `backsParts` (the two sums: a house with no push read the same in both; a pushed house at its base points in the sum without and at
  its split in the sum with, over the same part of the house, its weight times the share of it landing on the listed powers, so a lapsed
  share does not come back by a push; each weight scaled by `houseStateFactor` in both sums and nowhere else; the base and the pushes read
  once for the town); `feedBacks` (the shift is the difference of parts times the coupling; each listed share is its share less the shift
  it carries, plus the shift, held at nought, brought to the listed total by the largest remainder; the shift carried on the row as
  `backsShift`, whole, absent at nought; the word by `powerLabelOf` and the one Dominant by `keepOneDominant`, as the transfer ends; the
  feed reads the powers the page lists alone); `stepEnd`, the one call site's order, called once by `door.js` after a kind succeeds:
  the kind (the seam of weight inside its kinds), THE FEED, THE PASS (`withRulerPlaceCut`) where and only where the step moved a listed
  share, the governing row or public legitimacy, then the place of INCOME SHARES 1's reckoner (a comment, no call). Two rules of the
  step's end, each with its case: a kind that writes a listed share writes the roster afresh, so no row keeps the shift it carried (the
  seam of weight keeps a row's other fields); a kind that changes the score lays it afresh, so the `place` row it carried over is taken
  out before the pass (the crisis and institution steps lay legitimacy from the simulator's working by its parts).
  CASES: `tests/domain/townEdit/backsFeed.test.js` (12, new), red on the previous tip `321f3e54` (the module absent); PLANTS, each red,
  sha256 equal: the crisis's carried place row kept (1 red); the re-lay's carried shifts kept (1 red); the pass on every step (1 red);
  the hidden rows read (1 red); a pushed house weighed whole (1 red); the shift not carried (3 red); the state factor dropped (1 red).
  RE-AIMED: `tests/domain/townEdit/houseBacks.test.js` "a split is stored as the push": the powers' figures no longer stand still, by the
  owner's word; the listed total holds, the share moves toward the pushed power, the seat and the hidden row stand.
  THE RECEIPT (the town editor's R1): `stepEndLines` lists what the step's end changed (each power's row by its field, cause `maker_backs`;
  public legitimacy as a part of `powerStructure`, cause `ruler_place`); the door appends the lines the kind did not list. The same case's
  delta assertion RE-AIMED: the house's line first, then the powers the feed moved. A PLANT of the receipt reds `houseAbsorb`'s "removing
  the larger form" (1 red). The feed passes a house through `isLiveInstitution` (the ruin filter's walker); a house that is not live
  weighs nought by `houseStateFactor` besides, so no behaviour case reds without the check (named, not planted further).
  THE RUNS: the town editor's and the town pages' cases, their four security cases, `houseBacksHiddenTie`, the place pass's cases and the
  ruin filter's walker (67 files, 827): green. The 143 files of the set by name: red only where the tip is red, file for file, after the
  two signed rows below. The 18 towns' hashes of the reading: equal. THE FIRST PAINT: 1,349,656 beside 1,349,656 (the entry 513,561, the
  first style sheet 22,963), the page 7,257: NO RISE. No golden, snapshot or stored figure moves (no birth holds a push).
- FOR THE LIST TO FIX AFTERWARDS (the chair's ruling of 16:27 UTC, points 6 and 8), NOT BUILT: (1) the stored lines a moved share or a moved
  word of legitimacy can contradict stay as made: on the 18 made towns, 6 stored lines name a power beside a band's word (5 in
  `powerStructure.factionRelationships[].narrative`, 1 a person's long goal), and the clergy's lines (`factions/clergyLines.js`), which
  the making writes from the word, are not set again by the feed. (2) The rule of weight still reads the catalogue's rows where a maker
  has pushed a house (`townWeight.js`; 0 of 18 made towns, after an edit only); nothing is changed in `townWeight.js`, `weightWorking.js`,
  `weightSizes.js` or `weightSeam.js`. (3) The living world's passes re-lay neither the feed nor the cut.
  (4) NAMED BY THE CHAIR (17:23 UTC), NOT BUILT: a town made before the making lays the cut takes it at its first step that moves power,
  and keeps it after the push is taken back (told to the owner as strikeable). (5) NAMED BY THE CHAIR, NOT BUILT: `freshShares` sees a
  re-lay only by a moved share, so a re-lay that lands on the same figures keeps the carried shift; rare; a successor measures it first.
- UNIT 4 READ WHOLE BY THE CHAIR at `48571581` (17:23 UTC): it stands; the re-aims of `houseBacks.test.js` are signed by the chair. The
  chair's own three towns at that sha are told to the owner, the coupling for striking.
- THE RE-AIMS OF UNIT 3 (the owner's words: the blots became sliders, the list became a push; none dropped, none weakened):
  `townBacksPage.test.jsx` case 1: the offered powers read from the sliders' spoken names; the press is a move, nothing is written before
  Save, and the step at Save carries the split. `institutionsInverted.test.jsx` section 7 case 2: the chips' pressed states became the
  sliders' values (100 and 0); the toggle became a move to 50; the stored line became the push "Merchant Council -50 · Town Council +50";
  every other assertion stands. Case 3: a house backs nobody on the page never (the sliders always add up to a hundred), so the empty line
  is written through the one door's `powers: []` (as the old inline editors still write it); every assertion after it stands.
- THE SET BY NAME (every case file that reads `powerSupport.js`, `userEditLines.js`, the rename or the backs pages, 82 files, with the
  three domain ratchets): red only where the tip `1fd415e0` is red, file for file (the same 12 files, run on the tip by name) and case for
  case, after the one re-pin below. `domainAnyCastBaseline` stands red as at the tip: `powerSupport.js` holds the tip's own casts, none added.

## TOWN SECOND 6: UNIT 5, THE PROJECTION

- PART (a), THE PURE MODULE: BUILT. `src/components/townPages/backsProjection.js`: `backsProjection(before, after)` returns the lines,
  each a difference of the Power page's own readings of the two records (`derivePowerStrata`'s roster: `power`, `powerLabel`,
  `powerRole` 'contender' and `powerBound`; `rulerRiskOf`'s `label`; `outrankingRivalOf`; `powerStructure.publicLegitimacy`'s `score` and
  `label`), naming only the powers `listedPowersOf` gives. Its words in `src/copy/townPages.js` (`PROJECTION_WORDS` and six line makers).
  Nothing imports it yet (no first paint moves).
- CASES: `tests/ui/townBacksProjection.test.js` (6, new), RED FIRST (the module absent: the file red). PLANTS, each red, sha256 equal:
  the listed filter dropped (1 red); the one line where nothing changes dropped (1 red); the word printed where it did not change (2
  red); the risk printed where it did not change (3 red); the contend line dropped (1 red); rises and falls reversed (2 red).
- WHAT IT PRINTS on the three towns of message two (the ruler's weightiest house's whole share moved to the strongest rival):
  THE VILLAGE (`ts5-village-0`) SHOWS THE MOST LINES (six): "Elder Council: influence 47 to 41, now strong"; "Religious Authorities:
  influence 40 to 46, now dominant"; "Most influence: Religious Authorities"; "Risk to the seat: contested"; "Religious Authorities now
  outranks the ruler"; "Legitimacy falls". The town (four lines: two shares, most influence, the rival). The city (two shares).
  "Contends" was met on none of 18 made towns under that push; its case stands on a made town with its contenders' shares set to nought.
- THE RUNS: the projection's cases, the town pages' four security cases, `houseBacksHiddenTie`, `houseBacks`, `backsFeed`, the backs page
  and sliders, `townPagesChanged`, `goalPrintSites` and `ruinFilterRoster` walkers (14 files): green but `powerKindNameReads`, red as on
  the tip (five unlisted files, none of this unit's).
- PART (a) READ WHOLE BY THE CHAIR at `9224b12b` (17:45 UTC): IT STANDS. THE THREE TOWNS: this lane's cases make `ts5-<size>-0` with
  culture 'germanic' and monsterThreat 'moderate' (village Farmland, town Town hall, city Mint); the chair's 17:23 UTC figures were made
  by size alone under the same seeds, so they are other towns. Both sets stand; nothing to chase.
- PART (b), THE DRAWING ON THE PAGE: BUILT. `TownBacksPage.jsx` draws "What changes" in the page's aside (`.tp-changes`, its head
  `W.changes`, a list; `data-town-projection`): while a slider has moved, the pure module's lines for the working town against the one
  door's answer for the held split (nothing stored, nothing sent); after a step (As recorded), the saved town to the working town;
  nothing before a change. Its case `tests/ui/townBacksProjectionPage.test.jsx` (1, new), red on the tip; plants red (drawn before a
  change; the two records swapped), sha256 equal. It was held as a patch first (`unit5-part-b.patch` beside this file, now applied; the
  patch file is history).
- THE MEETING WITH GUARD (a), RULED BY THE CHAIR AT 17:52 UTC: the preview goes by the one door, no second road. RE-AIMED, SIGNED BY THE
  CHAIR AT 17:52 UTC: `tests/ui/townBacksPage.test.jsx`, guard (a), the page. OLD: `expect(watch.calls).toEqual([])` after the move
  ("nothing is written until Save"), and at Save `watch.calls` equal to the one step. NEW: after the move, no watched call carries `at`,
  the saved settlement is equal as JSON to what it was before the move, the house holds no `_userEdits`, and every watched call is
  kind `set-backs`, house `Granary`, its split naming exactly `Merchant Council` and `Town Council` (the power stamped hidden in no
  call); at Save, the calls that carry `at` equal the one step letter for letter. The comment kept, with one line added.
- THE RUNS: the set by name (69 files: `tests/ui/townPages*`, `tests/ui/townBacks*`, `tests/security/townPages*` (the four),
  `tests/domain/townEdit/*` (with `houseBacksHiddenTie`), `institutionsInverted`, the two walkers, `powerKindNameReads`): 823 of 824,
  red only in `powerKindNameReads`, as on the tip. THE FIRST PAINT: 1,349,656 beside 1,349,656 (the entry 513,561, the first style sheet
  22,963): EQUAL. The lazy adding page's chunk is 147,783 (not measured before; it is not first paint).
- PART (b) READ WHOLE AND RUN BY THE CHAIR at `2a68dae7` (18:08 UTC): IT STANDS.
- THE CHAIR'S MEASURE (17:54 UTC), on the e2e fixture village (Ashford: Elder Council 58, rules; Military Party 42; legitimacy 38,
  Contested): the house Farmland, its whole share moved to the Military Party, before Save, draws five lines: "Elder Council: influence
  58 to 41, now strong"; "Military Party: influence 42 to 59, now dominant"; "Most influence: Military Party"; "Military Party now
  outranks the ruler"; "Legitimacy falls". The store is unchanged after the move. THIS IS THE CHAIR'S MEASURE, not this seat's.
- PART (c), THE BROWSER CASE: BUILT. `e2e/town-backs-projection.spec.js` (2: at 1440 by 900 and at 820 by 1180): a forged town kept
  by the maker, its Institutions page, the first Backs line's quill; nothing under "What changes" before a move; a slider moved draws
  it, its head "What changes", at least one line, none with "leads"; the browser's saved towns equal before and after the move. Run
  through a scratch config outside the tree (`/opt/pw-browsers/chromium` by the installed Playwright, traces off, one dev server on
  5173, `--mode e2e`): 2 passed. PLANT: the drawing taken out (`false &&`): 2 red; sha256 equal.

## TOWN SECOND 7: UNIT 6, RENAMING A TOWN'S POWERS (the owner's words of 2026-12-20, about 18:41 and 18:44 UTC, in the seating message)

- THE MEASURE, NO BUILD, sent to the chair by one message (about 18:55 UTC). Where it touches what a shared copy or a player's page is
  sent: MEASURED, BY MESSAGE. The rest, on the record:
- (a) THE KEYS. The site's own cascade (`src/domain/factionRename.js :: applyFactionRenameToSettlement`, the maker's form with the
  stored kind and the former name, as the store's rename calls it) moves every stored key of a power's name in the one record: its
  declared list `FACTION_RENAME_SURFACES` (56 rows, 35 of them keys; pinned by `tests/domain/factionRename.test.js`), the maker's cast
  edits, and the backs pushes (the line re-keyed, its points kept). Read afresh and following by themselves: the search, the printed
  dossier, the Power page, the projection, the feed's joins. A power's KIND: the cascade stores the kind its old name read as before
  the name moves; `powerKindNameReads` lists no unrouted classifier. Outside the one record: the neighbour saves and the save's narrative
  copy (the door lists them, as the person's rename does).
- THE PROBE (scratch, not kept): 18 made towns (`ts5-<size>-<n>`, six sizes, three each), each plain and with one house pushed, every
  power renamed so that the A to Z order reverses, then the step's end: NO SHARE, WORD OR CARRIED SHIFT MOVED on any of 36.
- A FAULT OF THIS LANE'S OWN FILE, FOR THE CHAIR'S RULING: `backsFeed.js :: powerMoved` compares the rows by name, so a rename alone
  makes the step's end lay the ruler's place: on 4 of the 18 plain towns legitimacy fell (37 to 31, 9 to 3, 26 to 16, 37 to 34). The
  smallest cure proposed: compare by position, the governing row with its name fields set aside.
- (b) THE OLD EDITOR'S RENAMES (read at `918bfb8d`, not merged): its "Edit Names" row and the Workbench's field (behind its off flag)
  leave with it; the cascade, the guard `src/domain/powerNameHeld.js` and the store's rename stay.
- (c) THE CASES THAT PIN THE ABSENCE: named to the chair; NONE CHANGED.
- (d) THE DESIGN PROPOSED (by message): one kind through the one door carrying the page's renames together; the cascade on the door's
  copy; the guard and the typed name's refusals; the page and the quill as the seating message says. Awaiting the chair's ruling.
- (f) THE BASE POWERS' SIMPLER NAMES (the owner's words of about 18:46 UTC; the chair's message of 18:48 UTC): MEASURED, sent as a second
  message (about 19:05 UTC). Where each name is made and read by its letters; ROAD 1 (the making names anew) against ROAD 2 (a shown name
  over the stored one): only ROAD 1 leaves a town reading one name everywhere; its files are the power law's lane's, none of this lane's
  but `weightIncomeLines.js`. By letters, "Religion" and "Nobility" match no keyword of `inferFactionCategory`. Nothing built.

- THE CHAIR'S RULING OF 19:03 UTC (by message), IN SHORT: (1) the kind as proposed, built now, pushed alone; (2) the quill (one line and
  one import in `PowerTab.jsx`) and the page, built now, BUT THE PAGE'S SAVE IS PUSHED ONLY TOGETHER WITH THE HIDES' CARRY, in one commit;
  (3) the hides and the cure of `powerMoved` HELD for the chair's security reading: nothing changed in `backsFeed.js`, no carry written
  until its word; (4) G-T2 and `renameConsolidation` unchanged; (5) (f) is not this lane's.
- THE KIND, BUILT: `src/domain/townEdit/powerRename.js`, `rename-powers`, `renames` a list of `[from, to]` pairs, one line in
  `kindTable.js`. Each pair is the cascade on the door's copy with `storeKind` and `keepFormer`, in order, the guard asked of the town as
  the earlier pairs left it. Refusals: `bad_change`, `unknown_power`, `bad_name`, `name_too_long` (60), `name_refused`, `not_an_option`
  (nothing left, or the name it has; the person's code for the same), `name_held_<kind>`. Delta: one line a power renamed (cause
  `power_renamed`), one a part the cascade moved (`name_followed`). Left: where the record still names an old name outside the former
  names (a person rename's codes), the neighbour links (`neighbour_links_name_old`), the narrative copy (`leftOnRow`, `ai_copy_name_old`).
  CASES: `tests/domain/townEdit/powerRename.test.js` (8, new), RED FIRST on the tip (the module absent); on the 18 made towns, plain and
  pushed, every power renamed so the A to Z order reverses: no share, word, carried shift, seat or stamp moves, and a push keeps its
  points; the kind's own result equal to the store's cascade and its legitimacy unmoved. The door-level legitimacy is NOT asserted: it
  waits for the ruling on `powerMoved`. PLANTS, each red, sha256 equal: kind not stored, former name not kept, guard off, length off,
  civility off, the first pair alone (4 red), not trimmed (2 red), a power twice. THE SET BY NAME (the town editor's cases, the session's,
  `factionRename`, the four town pages security cases, the walkers and the lazy build case, 56 files, 782): red only in
  `powerKindNameReads`, the same five unlisted files as on the tip.

- THE KIND PUSHED at `9899eb4f0a64b55946c052560560c4eea48925f8`, its sha sent to the chair.
- THE PAGE AND THE QUILL, BUILT AND HELD IN THE SEAT'S CHECKOUT UNTIL THE CARRY WAS RULED (the chair's ruling of 19:03 UTC, point 2: the
  page's Save is pushed only in one commit with the hides' carry; it is, below). The files: `src/components/townPages/TownPowersPage.jsx` (new: every power of the
  roster, the hidden one too, A to Z, each in its own field as written, `maxLength` 60; Save is one `rename-powers` step with the changed
  fields together, then the save; Cancel; the leave question once; a refusal said in the aside), `src/components/townPages/PowersQuill.jsx`
  (new: the kit's quill, spoken "Rename the powers", drawn where the Backs line's quill is), one route line and one import in
  `TownAddingPage.jsx`, one line and one import in `PowerTab.jsx` (the first child of the roster's fold), and in `src/copy/townPages.js`
  the page's head and four refusal lines. CASES: `tests/ui/townPowersPage.test.jsx` (3); PLANTS, each red, sha256 equal: no quill on the
  tab (3 red), the phone draws it (1), the hidden power left out (1), Save without the step (2), the page not routed (2). THE SET BY NAME
  (every case file that reads `PowerTab`, the town pages or their copy, with the town pages' and `editTabsPower` security cases: 86 files,
  1,158): red only where the tip is red, case for case (16 cases in 9 files, the same on the tip `9899eb4f` run by name). THE BROWSER CASE
  `e2e/town-powers-rename.spec.js` (2: 1440 by 900, 820 by 1180; a forged town kept by the maker, the Power tab's one quill, every power in
  a field, nothing saved by typing, Save renames, the tab and the saved town carry the new name; at 820 the bookmark's fold is opened
  first): 2 passed through a scratch config outside the tree; PLANT (the quill not drawn) 2 red, sha256 equal.
- THE WORDS, FOR STRIKING (old: none; new): the quill's spoken name "Rename the powers"; the page's head "The Powers" (the Power tab's own
  head); "Another power in {town} already has this name."; "Someone in {town} already has this name." (a person's own line, again);
  "This name is already used in {town}. Pick another."; "This power is no longer in {town}.".
- CHOICES, FOR STRIKING: the page lists the powers A to Z (the edit pages' order since TOWN SECOND 5), not the Power tab's order by share;
  the quill stands as the first line inside the roster's fold, not in its head (a head is a string the fold cases); an empty field and
  a field equal to the name are `not_an_option` (a person's code).

- THE HIDES AND THE FEED: RULED, BY MESSAGE (the chair's 19:24 UTC, amended at 19:41 UTC). THE OWNER SIGNED EVERYTHING at 19:28:49
  UTC ("I pre-sign everything and sign everything now"): a test re-aimed or a stored figure moved by a rule the owner ordered is signed,
  each in a commit of its own, listed here old beside new; the chair reads each before the lane joins.
- THE FEED'S CURE, BUILT (its own commit, before the page's Save): `stepEnd(before, after, renamed)` reads `before` through the step's
  own renames (a copy with each pair laid by the same cascade, `throughRenames`), so `powerMoved` and `freshShares` compare by name with
  an old name read as its new one, no field set aside; the kind hands its pairs to the door (`renamed` on its result) and the door
  hands them to the step's end; a kind that hands none takes the old road, byte for byte. CASES (3 more in `powerRename.test.js`, 11):
  a rename alone moves no share, word or legitimacy on the four towns where it fell; a rival named in the ruler's description is renamed
  and the pass does not run; a step with no renames ends equal with and without the empty list. RED FIRST: 2 red on `d856acb8`. PLANTS,
  each red, sha256 equal: the door hands no renames (2 red), `before` read through another cascade (1 red), `powerMoved` reading the raw
  `before` (2 red); `freshShares` reading the raw `before` stays green BY CONSTRUCTION (a rename alone moves no share, so nothing is
  stripped). THE SET BY NAME (the town editor's step cases, the session's, `factionRename`, the backs page, sliders and projection cases,
  the four town pages security cases, the walkers, 60 files, 801): red only in `powerKindNameReads`, the same five files as on the tip.

- THE PAGE WITH ITS SAVE, THE HIDES' CARRY, THE GUARD BEFORE THE DOOR AND THE QUILL, BUILT IN ONE COMMIT (the chair's ruling of 19:24
  UTC as amended at 19:41 UTC, points 1, 3 and 6; ruled, by message). The page and the quill as listed above, and: the Save asks each new
  name of the name guard with the row's narrative copy BEFORE the door (`powerNameHeldBy(record, old, new, row.aiData)`, as the library's
  Edit Names row asks it) and refuses in place on a hold; then the one `rename-powers` step; then THE HIDES FIRST: the row's hides read
  as they stand at Save, carried over each rename step of the working copy in order (`townPages/renameHides.js :: hidesToCarry`, the veil's
  own `carryVeilAcrossRename`, each step with its own town before and after), each card address newly closed written through the eye's
  one door (`setDossierEye`) and awaited, its answer laid on the store's row; a write that fails, or answers no row, REFUSES the Save
  (`hides_not_carried`), the record unwritten and the working copy kept (a second Save carries again from the row as it then stands);
  THEN the record. With no hide to carry no eye is written (the browser case, local mode). The quill is drawn by the Backs line's quill's
  own hook (the town's door mounted, never at a phone's width). The Power tab's rule (m) comment restated (below).
  CASES: `tests/ui/townPowersPage.test.jsx` (5: the page, a power's name refused, the guard with the narrative copy before the door, the
  shared page and the players' page and a phone draw no quill, the widths and no door) and `tests/ui/townPowersHides.test.jsx` (5, new: a
  power hidden by its eye keeps its hide under its new name, the address the served record gives it closed, written before the record; a
  quarrel it is party to; two renames in one Save; a failed write refuses the Save, no record written, the working copy kept, the refusal
  said; an eye moved since the page opened kept). PLANTS, each red, sha256 equal: the carry out (5 red), the record before the hides (6),
  the quarrel skipped (1), a failed write let through (1), the guard before the door off (1); and the page's five of before. THE BROWSER
  CASE: 2 passed again at 1440 and 820.
  THE SET BY NAME (the 86 files of before with the two new case files, 88 files, 1,176): red only where the tip is red, case for case
  (the same 16 cases in 9 files).
- NAMED FOR A SEAT OF THE SECURITY CLASS, LATER: measured, by message to the chair.
- THE WORDS, FOR STRIKING, added: "A hidden power could not be kept hidden under its new name. Nothing was saved. Try again."
- FOR THE OWNER'S STRIKING (signed by the owner's word of 19:28:49 UTC; the chair reads it): the Power tab's rule (m) comment in
  `PowerTab.jsx`. OLD: "no quill (rule (m): its name stands everywhere; ...; its share is worked out)." NEW: "no quill on a power (rule
  (m): its name stands everywhere; ...; its share is worked out), but for THE ONE RENAME QUILL of the roster (TOWN SECOND 7), drawn only
  where the town's door is mounted, never at a phone's width." The security case G-T2 is unchanged and green.

- NO HIDE LEFT BEHIND: RULED, BY MESSAGE (the chair's 20:55 UTC), BUILT. Before the door, the page asks the pure door for the renames
  (nothing stored) and reads the row's hides as they stand: a hide whose address names the old id of a power being renamed, and which
  the carry does not close again under its new address, REFUSES the Save in place as a name hold does: no step, no eye written, no record
  written, the working copy kept (`townPages/renameHides.js :: hideLeftBehind`). A SHOWN EXCEPTION left behind does not refuse: it falls
  back to the default, which hides more, not less. THE ADDRESS FORMS THAT CAN NAME A POWER'S ID, EACH COVERED: (1) the power's own
  card, `card:faction:<its id>`: carried, not refused; (2) any field of the power's card, `field:faction:<its id>:<field>` (members,
  goals, conflicts, description, any other): refused; (3) a card whose id is compound of the power's name (a quarrel by its parties, and
  any other card kind a rename re-keys, found by the veil's own walk of the cards before and after, `veilKeysMovedBy`): its card address
  carried, a field address on it refused; (4) any address holding the old name's written forms (the power's id, its snake form, its slug)
  as a segment or inside a compound id: refused unless it is a re-keyed card's own address; (5) the older unmarked entries of the hides,
  read by their keys the same way. The words: "Show the hidden details of {power} before renaming it." (for striking).
  CASES (`tests/ui/townPowersHides.test.jsx`, 6 more, 11): a hide of the power's members, goals, conflicts and description field each
  refuses; a field hide on a quarrel the power is party to refuses; a shown exception alone saves; the card hide alone still saves and
  carries (as before). RED FIRST: the check off is the page at `c3c01c0f` (5 red). PLANTS, each red, sha256 equal: the check off (5 red),
  description only (3), card addresses only (5), every parsed address passed (5), an exception read as a hide (1). Run with the cases
  that read the page, the quill, the carry or the copy (20 files, 128): green.
- RE-AIMED, SIGNED BY THE OWNER'S WORD OF 19:28 UTC (the chair reads it), in this commit because the case and the code move together:
  `tests/ui/townPowersPage.test.jsx` case 1. OLD: one watched call of the door, the one step. NEW: the same one change asked twice (the
  pure door's answer first, nothing stored, then the step), and the record renamed once.
- NAMED FOR A SEAT OF THE SECURITY CLASS, LATER: the server's own part of a rename (by message to the chair).

- THE RULE AMENDED: RULED, BY MESSAGE (the chair's 21:02 and 21:13 UTC, replacing points (1) to (3) of 20:55): THE SAVE MOVES NO KEY
  THAT HOLDS A WRITING IT CANNOT MOVE WHOLE, AND LANDS ON NO WRITING THAT SHOWS. RED FIRST PUSHED at `e328972635ef096b2210dbe8fc73864ee9ed6c07`
  (17 red on `808a10f4`); THE CURE in the commit after it. `townPages/renameHides.js` (rewritten): `movedKeys` reads the keys from the
  RAW record (every card kind, each list the veil reads, by position; never a public projection), over EVERY rename step the working
  copy holds; `writingsOf` reads the row's writings (the veil's deltas, and the older unmarked entries by their keys); `renameSaveCheck`
  refuses where a moved key's OLD id holds any writing but a card hide (a field writing in either state, a shown card writing), or its
  NEW id holds a SHOWN writing (card or field); a hide at the new id is no refusal. A card hide at an old id is carried: its new address
  closed through the eye's one door, CARRIED AS JUDGED BY RESULT (every such address must read closed in the last answer, or the Save
  refuses with no record written; an address already closed is a no-op). PLACEMENT: the step is taken into the UNSAVED working copy
  (no dry run), then the check runs on EVERY press (the second press after a refusal included), before any eye is written and before the
  record. The writings read are the store's row with each answer of the door laid on it; A FRESH READ OF THE SERVER'S ROW AT SAVE IS NOT
  BUILT (it needs a read outside this lane's files): named as later work.
  THE ADDRESS FORMS THAT CAN HOLD A MOVED KEY, IN THIS SEAT'S READING, EACH COVERED: (1) `card:faction:<power id>`: carried if a hide,
  refused if shown; (2) `field:faction:<power id>:<field>`, any field (members, goals, conflicts, description, capture, a literal key):
  refused in either state; (3) `card:` and `field:` of every other card kind whose id is minted from names and moved by the rename (a
  quarrel by its parties, a tension, an event, a tie, found by the raw walk, never by the name's text): as (1) and (2); (4) any of these
  at a moved key's NEW id: refused if shown; (5) the older unmarked entries keyed by address: read as the same writings. NOT A MOVED KEY:
  a person's card under a power's members (its id is the person's own, never the power's name); a list whose length a step moved (no
  rename moves one).
  THE TWO FAIL-CLOSED HALF-STATES, LEFT AS THEY ARE (the chair's word): a later eye write that fails leaves the earlier ones written
  (each closes a new address and opens nothing); a record save that fails after the writes leaves the new addresses closed under names
  the record does not yet hold.
  THE WORDS, FOR STRIKING: "{power} cannot be renamed yet because of how its details are shared." (replacing the 20:55 line, which is
  gone).
  CASES (`tests/ui/townPowersHides.test.jsx`, 23): refused: a writing of the power's members, goals, conflicts, description, capture and a
  literal-key field; a quarrel's stakes, description and hooks; a shown card and a shown field writing at the old id; a shown card and a
  shown field writing at the new id; the second press after a refusal; a two-step chain (A to B, then B to C); a HIDDEN power holding a
  card hide and a field hide. Saved: a card hide alone (carried, reads closed), a quarrel's card hide, two renames, a hide already at the
  new address, A to B then B to A on a power with a card hide (closed at both addresses); a failed write refuses; an eye moved since kept.
  The 20:55 case "a shown exception alone saves" is REPLACED by 21:02 point (3)(a). `townPowersPage` case 1 RE-AIMED BACK to one watched
  call (no dry run). PLANTS, each red, sha256 equal: the check off (16 red); description only (9); card addresses only (14); this press's
  renames only (2, the chain); old ids only (2, the new-id cases); the check on the moved path only (1, the second press); the keys over
  the public projection (1, the hidden power). With the cases that read the page, the quill, the carry or the copy (20 files, 140): green.
- NAMED FOR A SEAT OF THE SECURITY CLASS, LATER: what the chair holds by message.

- UNIT 7 (a): RULED, BY MESSAGE (the chair's 22:23 UTC, after the second reading of `0e8964fa`), BUILT. THE GUARANTEE: A HIDE CARRIED BY
  ONE RENAME STEP STAYS CARRIED THROUGH EVERY LATER STEP. `renameSaveCheck` keeps each card hide a step carries as a writing at its new
  id for the steps after it, added after that step's moves (a step sees the writings that stood before it). With it, the page lays an
  eye's answer on the store's row only where the answer shows that address closed; any other answer refuses the Save
  (`hides_not_carried`), the working copy kept. CASES: `tests/ui/renameHidesChain.test.js` (6, new: a power's card and a quarrel's card
  through A to B to C; A to B to C to D closes B, C and D; A to B to A still saves; one step holding B to C and A to B with A alone
  hidden closes B alone; two renames in one step save) and `tests/ui/townPowersHides.test.jsx` (4 more, 27: the power's and the
  quarrel's chain at the page, the first eye write failing by a throw and by an answer that does not show it closed). RED FIRST on
  `ef618a41`: 4 of the 6 and the 4 at the page. PLANTS, each red, sha256 equal: the carried writings added inside the move loop (1 red,
  the same-step case); the carry not kept for later steps (8 red); the answer laid unchecked (2 red).
  With the cases that read the page, the quill, the carry or the copy, and the players' page's source scan (22 files, 175): green but one
  case of `townPagesPersonQuill` (the person page's "Add NPC"), red once under the three-worker run after the window was torn down and
  green alone twice; that file reads nothing this unit changed.
- UNIT 7 (a) READ BY THE CHAIR at `ba8627b4` (22:40 UTC): IT STANDS.
- UNIT 7 (b): RULED, BY MESSAGE (the chair's 22:40 UTC), BUILT. THE GUARANTEE: A CARD'S HIDE FOLLOWS THE CARD THROUGH EVERY RENAME, UNDER
  EVERY NAME THE CARD IS SHOWN BY. In `src/domain/display/unseenCaptureIds.js` (by the chair's word) the block of THE ONE RULE that builds
  its pairs moved UNCHANGED into `trueAndServedIds(record, hidden)` (`diff` of the block before and after: empty), `oneRuleAt` calling
  it, and `servedCardIdsOf(record)` exported (a card's true id to the id it is drawn under, where they differ). `movedKeys` counts a card
  as moved where its true id OR its drawn id changes; `renameSaveCheck` reads a writing at either old id as at the old key and at either
  new id as at the new key; (a) stands as it is. CASES: `tests/ui/renameHidesServed.pglite.test.jsx` (4, new, on both public roads of
  the migration chain), `tests/ui/townPowersHides.test.jsx` (1 more, 28, at the page). PLANTS, each red, sha256 equal: the drawn ids
  not compared (4 red: this is also the tip's behaviour, so it stands as the red first); the pairs' block changed in the move (3 red in
  the four security cases the chair named). EVERY CASE UNDER `tests/security` (296 files, 3,653) after the move: red only in 4 cases,
  each red on the tip `ba8627b4` run by name; one of them is this lane's own (below). The test walkers: red as on the tip, none of this
  lane's files listed.
- STOPPED, BY MESSAGE TO THE CHAIR: one case under `tests/security` red since `c3c01c0f` by this lane's page (measured; its cure is
  outside this lane's files). UNIT 7 (c): STOPPED, by message (its measure found what the ruling names as a stop).

## FOR THE MERGER (the chair's note of about 06:53 UTC, AA-11 point 4 (e))

- THE CRISIS PAGE'S LISTING, EXACTLY (`src/components/OutputContainer.jsx` line 568, unchanged by this lane): `hasCrisisTab =
  !playerView && !publicDossier && (crisisMarkShown || a stress entry with a type or a label)`, where `crisisMarkShown =
  useAddMarkShown(townDoor)` (`townPages/AddMark.jsx`: `kit.owner && door && !canon`, the saved row read from the store, a row
  the store does not hold read as canon) and `townDoor` (line 245) is `saveId != null && !playerView && editKit.owner`. It is keyed
  to the town's standing (the maker's own saved row, not canon), never to the width nor to what a page draws; the phone lane's
  flag does not reach it. A players' page and a shared page never list it.
- `src/components/OutputContainer.jsx`, the lines this lane changed (three, none moved): line 75 (the import of `addingActOf`),
  line 245 (`addingKind = townDoor ? townAdding : null`, and its comment), and the `<DossierRail` call's attribute line that ends
  `getCost={getCost}` (`adding={...}` appended).
- `src/components/organic/DossierRail.jsx`: the prop `adding`, its one append, the hook passed to the line, two comment lines.
- THE HELD ROWS' ONE LIST (the chair's word of 07:52 UTC, point 2): when the search lane's export of that list stands in this tree,
  `src/components/townPages/addingSearch.js` imports it and its two constants go, and `tests/ui/townPagesAddingSearch.test.jsx`
  reads the same export.

## FOR THE LIST TO FIX AFTERWARDS (R6; TOWN SECOND 2 repairs neither)

- (TOWN SECOND 4, STEP 6) CODE NO PAGE REACHES NOW, left and not deleted (the chair's ruling of 11:01 UTC, 2 (e)): in
  `InstitutionsTab.jsx`, `RollBacksEditor` and the `editingBacks` branch of the roll's house (nothing sets it since the verb became
  the quill); the old card's `BacksEditor` (`InstitutionCard`, which the search mounts) stays armed by the old switch, which no page
  sets.

- The weight's guard Q1 (`docs/chair/2026-12-18/twenty-third/town-weight/scripts/q1-forging-untouched.sh`), its first arm broken
  on the base by two generator files of TOWN PEOPLE 2 (`src/generators/narrativeGenerator.js`, `src/generators/people/poolMap.js`).
- THE DEAD CALLS OF R1 (a), each drawing nothing now (AddMark.jsx and TradeMarkFold.jsx return null), in files of other lanes:
  `src/components/new/tabs/InstitutionsTab.jsx` line 237 (`<AddMark kind="institution" ...>`) and its import, line 397;
  `src/components/new/tabs/NPCsTab.jsx` lines 241 and 253 (`<AddMark kind="person" ...>`) and its import, line 284;
  `src/components/new/tabs/EconomicsTab.jsx` line 149 (`<AddMark kind="trade" ...>`), line 329 (`<TradeMarkFold ...>`) and their
  import, line 434. `CrisisTab.jsx` (mine for R2) lost its call.
- `src/components/new/tabs/HistoryTab.jsx` line 7: `Verb` imported and no longer used since STEP 4 (iii) (a lint warning; the order
  allowed only the control's line and one import line in that file).

## CHOICES MADE, FOR STRIKING

- TOWN SECOND 6, THE PROJECTION'S PHRASES, EACH FOR STRIKING (old: none; new): "{power}: influence {a} to {b}" with ", now {word}" where
  the word changes; "Most influence: {power}" (none on a tie); "{power} now contends for the seat" / "{power} could now contend for the
  seat" / "{power} no longer contends for the seat"; "Risk to the seat: {word}"; "{power} now outranks the ruler" (printed only where a
  listed rival newly outranks; where none does any more, no line); "Legitimacy rises" / "Legitimacy falls" with ", now {word}"; "Nothing
  changes in the town's powers." The page's words in lower case after "now" and after "Risk to the seat:".

- TOWN SECOND 5: where no listed power stands above nought (a house the town ties to no one it lists, or an old line that cleared it), the
  slider moved up takes the hundred. The page's share is the bare whole number, as the Power page's roster prints one.

- (M-MARK) the lazy page's wait given 15 s (the case's own helper, every case of the file).
- (T9) no walker row for the three files (they are COMPLIANT by the import); the name look-up's reason stands in no row.
- (R1, TOWN SECOND 2) the tab's adding action handed by a new prop of the bookmark, `adding`, made by `addingActOf` in AddMark.jsx;
  old: none, new: one prop, one append.
- (R1) the line stands apart by the kit's own form `apart` (`.lk-dr__act--apart`, 0.7rem above); it served, no new form.
- (R1) while an adding page is open, no adding action is handed (its Save and Cancel replace all, as before).
- (R1) on the maker's read page, where no other action stands (purchases closed), "Actions" now shows with the adding line alone;
  old: no "Actions" part; new: "Actions" and one line.
- (R1 (d)) the phone's rule in a sheet of my own, `townPages/addingActions.css`, not in `dossierRail.css` (its one-width law).
- (R1) `useAddMarkShown` no longer asks `kit.editing`, and the adding page's opening (`addingKind`) no longer asks it: old, drawn
  and opened with the kit's Edit mode on; new, with or without it (on a maker's page the two are equal today).
- (STEP 3) the die is the kit's mark (`ek-mark`, its 1.25rem drawing in a 2.75rem target) beside the name's line; its pips are
  stroked dots (no fill anywhere).
- (STEP 3) the die on a new person's name writes the next free name of the simulator's pool (both given-name lists: the person has
  no gender before the add); presses walk the pool in order.
- (STEP 3) a house the catalogue gives no face offers every role.
- (STEP 2) the line "Nothing found." where no row is found. (The labels are the chair's words since TOWN SECOND 3's (2).)
- (STEP 2) with words typed, the institutions stand as one list in order of relevance without their category heads; the size
  buttons stay and still narrow the list.
- (STEP 2) while the field has the keyboard's focus the site's own focus ring (a gold rounded outline) stands round it, as on
  every field of the site; not changed.
- (STEP 2) the held rows' list copied into `addingSearch.js` (the chair's word of 07:52 UTC: it stands until the search lane's export joins).
- (R2) the line's element `p.lk-crisis-prose` (the page's own prose class), its words in `src/copy/townPages.js` (`noCrisis`).
- (R2 (c)) "one held back" in the pin's case is a crisis town drawn under a kit that answers every part hidden (the Crisis page
  holds no kit mark; no other road holds a crisis back that the case could stand up).
- (TOWN SECOND 3, (1)) the warning's case is a browser case (jsdom cannot read the old bar), on "Add an institution", the first row
  with a warning.
- (TOWN SECOND 3, (3)) the die stands where the word stood: at the People page's head row's end; in History's sheet head, in the
  head's row of controls under the town's lines (not beside its name: that would take lines of the shared head part). Its 2.75rem
  target makes the People head about 5 px taller and sets History's drawing about 12 px in from the text's edge.
- (TOWN SECOND 3, (3)) spoken "Regenerate NPCs" and "Regenerate history" (the chair's words), written in the tab files, not the copy file.
- (STEP 5, T1) the title strip is no longer held at the top while the list scrolls (it had a ground so it could be); old: sticky on a
  pale band, new: on the paper, scrolling with the page.
- (STEP 5, T2) the triangle goes (the other choice was a word saying what it does; the owner's steer leaves people to explore).
- (STEP 5, T3) when a row is picked the side panel returns and the list narrows beside it, as before.
- (TOWN SECOND 3, the die at the edge) the edge is the outline's ink (the stroke's outer edge), not the drawing's empty box.
- (TOWN SECOND 3, (2)) the copy keys `findInstitution` and `findTrade` keep their names.
- (R1 (f)) "another reader" is held in jsdom alone (a kit that is not the maker's): in the dev server's local mode every signed-in
  face on the same browser storage opens the town as its maker.

## SIGNED BY THE SEAT (N-96)

- TOWN SECOND 5, unit 4: `tests/lint/ruinFilterRoster.walker.test.js`, the pin of the raw roster's readers 139 to 140; cause: the feed's new
  file, compliant (`isLiveInstitution`). `tests/architecture/powerKindNameReads.test.js`, a row for `src/domain/townEdit/backsFeed.js` (7
  identity reads, the feed's join of the roster's rows to the listed powers and the two sums); cause: the feed's new file.

- TOWN SECOND 5: `tests/architecture/powerKindNameReads.test.js`, the row of `src/domain/dossier/powerSupport.js`: count 6 to 7, its reason
  extended; cause: the base's tie to a hidden power kept beside a maker's push is one more identity read of the hidden set.

- (TOWN SECOND 4) `tests/architecture/powerKindNameReads.test.js`, the row of `src/domain/dossier/powerSupport.js`: old `count: 5`, new
  `count: 6`, its reason gaining the one read: the town's own tie to a power it keeps hidden, kept beside a maker's list by the
  hidden rows' folded names (the reading of the chair's ruling of 11:19 UTC, 4 (c)). Exactly the one row this change adds.

- `tests/ui/dossierRailLive.test.jsx`, case (1) FIELD BY FIELD: the part's one signature, old `[..., 'visit']`, new
  `[..., 'visit', 'adding']`: the prop R1 adds.

## FOR THE OWNER'S SIGNING

- none yet.

## RESUME PLAN

TOWN SECOND 7 (18:40 UTC on 2026-12-20): UNIT 6, RENAMING A TOWN'S POWERS (seating message point 5 (3) and (4); section TOWN SECOND 7).
RULED 19:03, 19:24, 19:41, 20:55, 21:02 AND 21:13 UTC (section TOWN SECOND 7). THE KIND (`9899eb4f`), THE FEED'S CURE (`58226d5c`), THE
PAGE WITH ITS SAVE (`c3c01c0f`), NO HIDE LEFT BEHIND (`808a10f4`, superseded), THE AMENDED RULE'S RED CASES (`e3289726`) AND ITS CURE (the
commit after it) ARE PUSHED. UNIT 6 IS WHOLE. NEXT: nothing of unit 6 but the chair's reading. Named, not built: a fresh read of the
server's row at Save; the server's part of a rename (a seat of the security class, by message); (f) the base names.
TOWN SECOND 7 CLOSED at the chair's word of 23:14 UTC (the account's line). FOR A SUCCESSOR ON ANOTHER ACCOUNT, IN ORDER:
(1) UNIT 7 (a): built at `ba8627b4`, read by the chair: STANDS. (2) UNIT 7 (b): BUILT at `ad6a5ef111c9d5378a0632ba9ce1f027a5ed331d`, its
cases red first with their plants, every case under `tests/security` red only where `ba8627b4` is red; NOT YET READ by the chair and a
second reader. (3) ONE CASE UNDER `tests/security`, red since `c3c01c0f` by this lane's page and named to the chair by message, awaits
the chair's ruling on its cure (outside this lane's files); build nothing for it before that ruling. (4) UNIT 7 (c): LEFT as ordered at
22:40 UTC; its measure was sent by message and awaits the chair's ruling; build nothing of it before. (5) THE PAGE'S SAVE JOINS THE
COMBINED COPY ONLY WITH UNIT 7 (a), (b) AND (c) BUILT AND READ by the chair and a second reader. (6) THEN the plain merge of the combined
tip named below. THE PAGE'S SAVE JOINS THE COMBINED COPY ONLY WITH UNIT 7 (a) TO (c) BUILT and read by the chair and a second
reader. THE NEXT UNIT AFTER THAT (the chair's word of 21:35 UTC): AFTER THE SECOND READER'S VERDICT ON `0e8964fa`, a PLAIN MERGE of the next combined tip,
`2f669b080f5314cfabc5b0c053f389409bec07a0` on `lane/fifth-join-2026-12-13` (merge 21: the old paid editor's removal and the spelling lane),
not taken before that verdict. The page's Save joins the combined copy only with all three rulings built and read (19:24 as amended at
19:41; 20:55 as amended at 21:02 and 21:13; and the feed's cure).

TOWN SECOND 6 (17:30 UTC on 2026-12-20): UNIT 5 PART (a) BUILT, PUSHED (`9224b12b`) AND READ WHOLE BY THE CHAIR. PART (b) BUILT AND
PUSHED with the chair's re-aim of 17:52 UTC (section TOWN SECOND 6); (d) run; part (c), the browser case, BUILT AND PUSHED. UNIT 5 IS WHOLE. NEXT: nothing of unit 5; the
sliders' build joins a merge only at a sha the chair names. Named and not built stays as listed (the rule of weight's reading of a
pushed house, the living world's passes, the chair's two named items of 17:23 UTC). For history: the pure module and its cases stand. The chair's ruling of 16:27 UTC and its reading of unit 4 (17:23
UTC) come to the seat by message; until a successor holds them, point 4b and the TOWN SECOND 5 section are what of them is on the record.

TOWN SECOND 3 (seated about 08:52 UTC on 2026-12-20). FOR A BUILDER ON ANOTHER ACCOUNT, starting alone:
1. Read COMMON-TWENTIETH.md and the four later COMMON files, `START-SUCCESSOR.txt` and `START-TOWN-SECOND-1.txt`, the filed seating
   messages `seats/SEAT-TOWN-SECOND-2.txt` (R1 to R7) and, when filed, TOWN SECOND 3's, the chair's file
   `docs/chair/2026-12-19/twenty-fourth/CHAIR-HANDOFF-TWENTY-FOURTH.md` (AA-9 points 3, 5 and 6, AA-11 point 4, every later entry
   naming TOWN SECOND), all on `lane/chair-2026-11-08`; then this STATE whole.
2. `git fetch origin lane/town-second-2026-12-20`, stand at its tip, `npm ci` (the hook: `git config core.hooksPath` reads
   `.husky/_`). Push only `git push origin HEAD:refs/heads/lane/town-second-2026-12-20`. Never force, never `--no-verify`,
   never a pull request, never master. One heavy run at a time (vitest `--maxWorkers=3`); browser cases through a scratch
   config outside the tree (`/opt/pw-browsers/chromium`, traces off, `outputDir` in scratch, one dev server on 5173, `--mode e2e`).
3. DONE AND PUSHED: everything of TOWN SECOND 1 (STEP 0, STEP 1, T9); R1 and R2; STEP 3 by R3 and R4; STEP 2 by R5; STEP 4 (i);
   `.tp-warn`'s style; TOWN SECOND 3's (1) the warning's case and picture, (2) the labels, (3) STEP 4 (ii) and (iii) (sections above).
4. LEFT, IN THE CHAIR'S ORDER (its seating message of 08:49 UTC):
   DONE SINCE: the merge of the first part, the label step, T8, the die at the edge, STEP 5 (sections above).
   TOWN SECOND 4 (seated about 10:35 UTC): the first paint measured (no rise); STEP 6 measured, ruled (11:01 and 11:19 UTC) and BUILT
   (section above). NEXT: the pictures of the 11:01 ruling, 2 (f): old beside new on one town and one state, 1440 by 900 and 820 by
   1180, scale 2: the line with its quill; the editing page with two powers chosen; the line after Save; the Power page's "Backed by"
   after Save; and a browser case at 1440 and 820 (the quill, the page, Save) with its plant. Desk and tablet only.
   THE MERGE RULE OF THIS STEP (the chair's ruling of 11:19 UTC, point 5, letter for letter): "with point 4 whole I RULE THAT NO
   FURTHER CURE IS NEEDED BEFORE THE BUILD JOINS A MERGE. THE BUILD JOINS A MERGE ONLY AT A SHA I HAVE READ WHOLE AND NAMED. Until I
   name one, a merge takes your lane at `0ff12f411e24bbd90e0b843ca46d165a04cc2c8b` and nothing after it."
   WAS NEXT: (6) STEP 6, WHO AN INSTITUTION BACKS (TB, AA-7 point 5 (g)): A MEASURE BY MESSAGE ALONE, NO BUILD, NOTHING OF PART (3)
   IN A PUSHED FILE (START-TOWN-SECOND-1.txt STEP 6): (1) why the editor of an institution's "Backs" line (it exists in
   `src/components/new/tabs/InstitutionsTab.jsx`) shows on no page today: the switch that arms it, and what today's Edit mode sets;
   (2) whether the Power page follows a maker's change (`src/domain/dossier/powerSupport.js` and what reads it); (3) what a shared copy
   and a player's page are sent of a maker's choice, on each road, from the code and one fixture: BY MESSAGE ALONE; (4) the smallest
   build, as AA-7 plans it. Send it to the chair and END THE TURN: the chair rules on it.
   DESK AND TABLET ONLY. Push each commit when green and say its full sha.
   NEWER THAN THE STATE, from the 08:49 message: (A) the phone lane merges this lane at `a539461000637367df939a02acecfe9a6068c64c` and
   cures `addingKind` in `OutputContainer.jsx` (`&& !phone`); change nothing for it; if a step must touch that function's first body
   line or the `<DossierRail` call's `adding=` attribute, STOP first. (B) the search lane's export of the held rows
   (`eb14ecb0d910496eaa885abd50d9f8b93027f352`, pin `8568b034cd63618e6f6ae9a86eb049e4fb3dbac0`) is imported by the merger at the later
   merge's second part (FOR THE MERGER above); change no line for it now. (C) this lane joins no merge before the search lane's named
   sha. (D) WHEN THE CHAIR SENDS THE FIRST PART'S SHA: merge it at the next step's boundary (`git fetch --unshallow origin` first if
   shallow); `git merge-base --all HEAD <sha>` must print `2055506c7b3c8162a816e8ead80253da4bed30d8` alone; a plain merge, its own
   commit; a file this lane changed that meets: keep both sides' intent and name it here; any other meeting is a STOP. After it every
   word a person reads is spelt the British way. (E) noted for the one pass, change nothing: "Nothing found."; an adding action's
   words against its page's heading; "NPC" against "person". (F) the dead calls of R1 (a) and Q1 are the chair's to carry.
4b. TOWN SECOND 5 (seated about 14:46 UTC; start file `prompts/START-TOWN-SECOND-5.txt` on the record, and the chair's rulings of 14:57
   UTC summed in the TOWN SECOND 5 section above; read the chair's file for AA entries after AA-15 that name TOWN SECOND). ORDER: (S1)
   message one DONE and ruled; (S2) unit 1 THE READING: BUILT (section above), pushed alone, its full sha to the chair; THEN merge POWER
   LAW 1's two leaves at `0b8f7b1d46105d06aeef1d012c28db5373818a4e` (plain merge, no squash; a meeting is a STOP; call the leaves, re-spell
   nothing of them); unit 2 THE STEP (`set-backs` takes `split`, a share of each listed power summing to one hundred; stores the push =
   split less the base points at that save, nothing where it equals the base; refuses a share not whole in 0..100 or a sum not 100 by
   `bad_change`; every refusal of today stands); unit 3 THE PAGE (one slider per listed power, the Create page's `cr-slider` markup, the
   others give way in proportion by the largest remainder, a power at nought never moves by itself, the lone backer cannot be lowered
   by itself, nothing written until a move and Save); then MESSAGE TWO ((e) to (l) of the start file, with the chair's B3 and B5 asks)
   and END THE TURN; units 4 (the feed, with E5 and the state factor in its two sums) and 5 (the projection) only on the chair's ruling.
   AT 16:20 UTC: units 1 to 3 and the look's cure pushed; message two sent; RULED 16:27 UTC. UNIT 4 PUSHED at
   `4857158111a3d1865a565d0ae45b3c51d489b460`, its sha sent. TOWN SECOND 5 CLOSED AT ITS CONTEXT LINE after it (about 17:35 UTC).
   NEXT, UNIT 5, THE PROJECTION (the chair's ruling of 16:27 UTC, point 7, and 17:23 UTC: it states what Save would change and no more,
   no line that explains; push it as soon as its cases pass, before its browser case), NOT BEGUN:
   (a) A pure module `src/components/townPages/backsProjection.js`: `backsProjection(before, after)` returns the lines, each a DIFFERENCE OF
       THE POWER PAGE'S OWN READINGS of the two records, naming only the powers the page lists (`listedPowersOf`): from `derivePowerStrata`
       (`src/domain/dossier/powerStrata.js`: the roster's `power` and `powerLabel`; the `powers` with `role` 'contender' and `bound`), from
       `rulerRiskOf` (`src/components/new/tabs/power/PowerStrata.jsx`, its `label`) and `outrankingRivalOf` (powerStrata.js), and from
       `powerStructure.publicLegitimacy` (`score`, `label`). THE PHRASES, each FOR STRIKING, the words in `src/copy/townPages.js`:
       (1) "{power}: influence {a} to {b}", with ", now {word}" where the word changes; (2) "Most influence: {power}" where that changes;
       (3) "{power} now contends for the seat" / "{power} could now contend for the seat" (bound) / "{power} no longer contends for the seat";
       (4) "Risk to the seat: {word}" where the page prints one and it changes; (5) "{power} now outranks the ruler" where that changes;
       (6) "Legitimacy rises" / "Legitimacy falls", with ", now {word}" where the word changes; (7) where nothing changes, ONE line:
       "Nothing changes in the town's powers." Never "leads"; never a figure the Power page prints nowhere; the words in lower case
       after "now" (a choice FOR STRIKING).
   (b) Drawn on `TownBacksPage.jsx` where and as `TownAddingPage.jsx` draws "What changes" (lines 425 to 433: `.tp-changes`, its head
       `W.changes`, a list), in the page's aside: while a slider has moved, from the working town to the pure door's answer for the held
       split (`applyTownChange({ ...row, settlement: town }, { kind: 'set-backs', house, split })`, nothing stored, nothing sent); after
       "As recorded", from the saved town to the working town. Nothing drawn before a change.
   (c) CASES, red first, each with a plant: each phrase on the three towns of message two (`ts5-village-0`, `ts5-town-0`, `ts5-city-0`,
       the ruler's weightiest house's whole share moved to the strongest rival: helper `pushRulerHouse` in
       `tests/domain/townEdit/backsFeed.test.js`); the one line where nothing changes; each line equal to the difference of the page's own
       readings; silence about a power the page does not list. The village shows the most lines (shares, most influence, the rival
       outranking, legitimacy falls): say so in the push line, the chair takes the pictures.
   (d) Before the push: `houseBacksHiddenTie`, the town pages' four security cases and the set by name (the list is
       every file that reads `powerSupport.js`, `userEditLines.js`, the rename or the backs pages, plus `tests/domain/townEdit/*`,
       `tests/ui/townPages*`, `tests/ui/townBacks*`, `tests/security/townPages*`), red only where the tip is red; the first paint
       (the js and css `dist/index.html` names: 1,349,656, the page 7,257) does not rise.
   THEN the close line to the chair. The sliders' build joins a merge only at a sha the chair names. NEXT, ON THAT RULING: unit 4,
   the feed (one new file under `src/domain/townEdit/`, its call in `door.js` after a kind succeeds, in the ruled order; the base read
   once for the town; `houseStateFactor` in the two sums alone; the transfer's word ladder, `rulingPower.js` 645 to 656; the pass called,
   never re-spelt); then unit 5, the projection. The sliders' build joins a merge only at a sha the chair names.
5. Cases to run by name: `tests/ui/townPages*`, `tests/security/townPages*` (the four of STEP 3), `tests/domain/townEdit/*`,
   `tests/lint/ruinFilterRoster.walker.test.js`, `e2e/town-adding-actions.spec.js`.
