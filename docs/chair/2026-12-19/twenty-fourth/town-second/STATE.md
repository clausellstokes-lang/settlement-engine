# TOWN SECOND 1: STATE

The town editor's second round (the twenty-fourth chair's AA-7 point 5 and AA-8 point 9; start file
`docs/chair/2026-12-19/twenty-fourth/prompts/START-TOWN-SECOND-1.txt` on `lane/chair-2026-11-08` at `60ba965f`, sha256
`b77ecef6...d434`, equal). Lane `lane/town-second-2026-12-20`, made at `9ba59548ee643c7d70ff034a61b32255bb25b89f` (the
combined copy: the town merge with its STATE). Seated 2026-12-20 at about 04:42 UTC.

## Pushes

| Step | Commit | State |
|---|---|---|
| STEP 0, the search joins: one plain merge of `lane/search-words-2026-12-19` at `fa5a342b435534b360e58d67730cb85ba01298ea` | `09fb2dbda48368d2a6e9ca24c0b40dd6d49a06d9`, tree `260e0f4f7debbd81e9e5159880e14ef073c63981` | PUSHED; merge-base one line, `c8a56b8e`; no file met; sent to the chair |
| STEP 1 (M-MARK), the trade mark's case re-aimed | `f40930177` | PUSHED; READ BY THE CHAIR AT 05:25 UTC: IT STANDS |
| STEP 1 (M-SEAM) | none | STOPPED, two ways sent; RULED BY THE CHAIR AT 05:25 UTC: way (1), narrowed |
| STEP 0 (b), the chair's addition of 04:50 UTC: one plain merge of `lane/cures-after-2026-12-17` at `372634f44d9ba6e7f030aee7baaba8a39245946e` | `79151423ee8986cf7a2d42178f8e40576eae1534`, tree `a18be4bc76404ab388d2731cccf8385f4b00e582` | PUSHED; the tree equals the chair's trial |
| M-SEAM CURED, the chair's way (1), narrowed (one commit, pushed alone, for the chair's read) | `75a13c415` | PUSHED |
| The chair's point 5: one plain merge of `lane/cures-after-2026-12-17` at `2055506c7b3c8162a816e8ead80253da4bed30d8` | `1e85df22e14f0677e103bd0bb550772c6f3f9a53`, tree `8db2980cc16a38d2dde2b26e3b9519a733448352` | PUSHED |
| T9, a ruined house does not count for a new person | `cb26af812` | this push |
| STEP 3 (TP-P) | none | STOPPED: the order meets a security case's pin (below) |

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

## CHOICES MADE, FOR STRIKING

- (M-MARK) the lazy page's wait given 15 s (the case's own helper, every case of the file).
- (T9) no walker row for the three files (they are COMPLIANT by the import); the name look-up's reason stands in no row.

## SIGNED BY THE SEAT (N-96)

- none yet.

## FOR THE OWNER'S SIGNING

- none yet.

## RESUME PLAN

TOWN SECOND 1 CLOSES HERE, near its line (about 05:58 UTC on 2026-12-20). FOR A BUILDER ON ANOTHER ACCOUNT, starting alone:
1. Read COMMON-TWENTIETH.md and the four later COMMON files, the start file named at the head, the chair's file
   `docs/chair/2026-12-19/twenty-fourth/CHAIR-HANDOFF-TWENTY-FOURTH.md` (AA-7 point 5, AA-8 point 9, AA-9 and every later entry
   naming TOWN SECOND), all on `lane/chair-2026-11-08`; then this STATE whole. The chair's messages of 05:25, 05:35, 05:41 and
   05:44 UTC are summed above and stand in AA-9.
2. `git fetch origin lane/town-second-2026-12-20`, stand at its tip, `npm ci` (the hook: `git config core.hooksPath` reads
   `.husky/_`). Push only `git push origin HEAD:refs/heads/lane/town-second-2026-12-20`. Never force, never `--no-verify`,
   never a pull request, never master. One heavy run at a time; gates through `sh scripts/gate-tail.sh`.
3. DONE AND PUSHED: STEP 0 (two merges); STEP 1 (M-MARK re-aimed; M-SEAM cured, read and standing); the merge of the chair's
   point 5; T9. THE MEASURES of the plus marks' move and of the Crisis page with no crisis (above).
4. WAITING ON THE CHAIR: STEP 3's STOP (sent about 05:50 UTC): `tests/security/townPagesPersonOneDoor.test.jsx` lines 171 and
   180 pin the new person's sections in the old order; way (a), re-aim those two lists and the case's steps to the new order in
   a commit of its own, was recommended. Look for the chair's answer in its file before building STEP 3.
5. STEP 3 AS BUILT IN THE CLOSING SEAT'S TREE, NOT PUSHED (rebuild it): in `TownPersonPage.jsx` the new person's form in the
   owner's order: (1) NAME, its line with the die beside it (`DieMark`, new `src/components/townPages/DieMark.jsx` and
   `dieMark.css`: a square outline with five pips on the 24 grid, stroke 2, no fill, 2.75rem target, spoken name
   "Regenerate name"); a press writes the next of the town's free names (`namePoolOf(town, {})` less the names carried) into
   the line; (2) AFFILIATION, a `select`, "Unaffiliated" first, then the standing houses (`isLiveInstitution`) grouped as the
   Institutions page groups them (`institutionsView.js :: housesAndFabricOf`, each run by `tokenCase(category)`, an `optgroup`
   each), a change clearing the role; (3) ROLE, its line and, filtered to the affiliation, the house's own face
   (`faceOfInstitution`, the catalogue gives each house one) or every role when unaffiliated, filtered further as one types; a
   face a person of the town holds (same role, same house) shows "Held by {name}" and is disabled; under the line "A typed
   role still takes its rank from the affiliation." (true: `addPerson.js :: landMemberships` takes the rank from the house
   alone); then "Add"; after the add, the name's section is the card's own (with its roll) and the traits follow in the
   page's order. Words in `src/copy/townPages.js`: affiliation, unaffiliated, typedRoleRank, regenerateName, heldByLine. The
   ui case `tests/ui/townPagesPersonQuill.test.jsx` line 143 (mine) is re-aimed to ['Name', 'Affiliation', 'Role'].
6. NEXT, IN THE CHAIR'S ORDER: the plus marks' move to the bookmark with the Crisis page's line (one build; red first with
   browser cases at 1440 by 900 and 820 by 1180; pictures old beside new); STEP 3 on the chair's word; STEP 2 with the
   temporary texts; STEP 4 (the die everywhere, `NPCsTab.jsx` and `HistoryTab.jsx` the control's own lines in a commit of
   their own) with T8; STEP 5 (T1, T2, T3, T6; a fault only at a phone's width on a page the phone no longer draws is
   DROPPED and named); STEP 6 by message alone. Desk and tablet only; nothing phone-specific; no explaining line beyond the
   orders.
7. Cases to run by name: `tests/ui/townPages*`, `tests/security/townPages*` (the four of STEP 3), `tests/domain/townEdit/*`,
   `tests/lint/ruinFilterRoster.walker.test.js`.
