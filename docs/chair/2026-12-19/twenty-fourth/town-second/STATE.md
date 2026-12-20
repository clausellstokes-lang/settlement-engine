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

## CHOICES MADE, FOR STRIKING

- (M-MARK) the lazy page's wait given 15 s (the case's own helper, every case of the file).
- (T9) no walker row for the three files (they are COMPLIANT by the import); the name look-up's reason stands in no row.

## SIGNED BY THE SEAT (N-96)

- none yet.

## FOR THE OWNER'S SIGNING

- none yet.

## RESUME PLAN

FOR A BUILDER ON ANOTHER ACCOUNT, starting alone:
1. Read COMMON-TWENTIETH.md and the four later COMMON files, the start file named above, the chair's file
   `docs/chair/2026-12-19/twenty-fourth/CHAIR-HANDOFF-TWENTY-FOURTH.md` (AA-7 point 5, AA-8 point 9, every later entry
   naming TOWN SECOND), all on `lane/chair-2026-11-08`; then this STATE.
2. `git fetch origin lane/town-second-2026-12-20`, stand at its tip, `npm ci` (the hook: `git config core.hooksPath`
   reads `.husky/_`). Push only `git push origin HEAD:refs/heads/lane/town-second-2026-12-20`. Never force, never
   `--no-verify`, never a pull request, never master.
3. DONE: STEP 0 (both merges), STEP 1 (M-MARK; M-SEAM cured), the merge of the chair's point 5, T9. WAITING ON THE CHAIR:
   STEP 3's stop (the security case's pin of the old order). THE CHAIR'S ORDER OF 05:25 UTC binds: build for the desk and the
   tablet, nothing phone-specific; pictures at 1440 by 900 and 820 by 1180; no explaining line beyond the start file's; T8 (the
   People page's eye over a long line, a browser case, its own commit); T9's affiliation pick offers the standing houses alone.
4. NEXT, in order: STEP 3 (TP-P) on the chair's word, then STEP 2 (TP-S), STEP 4 (TD, the NPCsTab/HistoryTab lines in a commit of their own), STEP 5
   (T1, T2, T3, T6), STEP 6 (TB, by message alone). Any change to `door.js` or a file the door calls to decide what a change
   may be, and any new `tests/security/` file, in a commit of its own, its sha named to the chair.
5. Cases to run by name: `tests/ui/townPages*`, `tests/security/townPages*` (the four of STEP 3 untouched),
   `tests/domain/townEdit/weightSeam.test.js`.
