# RENAME 1: STATE (lane/rename-cure-2026-12-21)

Written 09:42 UTC on 2026-12-21. Lists alone. The findings (S1 to S10) were sent by the chair's second message and are
named here by label only.

## BASE

- lane made at 9dfdb81e17 (the tip of lane/fifth-join-2026-12-13), the checkout clean
- lane/powers-served-2026-12-21 at 94fc769deb taken by a plain merge: 53aad904c4 (no files met)

## RED ON THE BASE, BEFORE ANYTHING WAS TOUCHED (run by name on 53aad904c4)

- none: tests/ui/townPowersHides, townPowersPage, townPowersFreshRow, renameHidesChain, renameHidesWhole,
  powersPageClosed, tests/security/renameRoadsHiddenName, servedPowerRowKeys: 8 files, 73 cases run, 73 green
- none: tests/ui/renameHidesServed.pglite (one worker): 4 cases run, 4 green
- tests/build/vendorPdfLazy.test.js: 2 red on the base and the same 2 on the lane (the goods roster names
  src/domain/townEdit/weightWorking.js; a chains-half table in first paint); not mine, not touched; 32 skipped there
  (they need a build)
- e2e/town-powers-rename.spec.js: red while the page is closed (ruled; not run here, not skipped)

## BY LABEL

| label | state |
| --- | --- |
| S4 | b7944a98ab: settled by a run at 08:37 UTC (tests/ui/renameCarryServed.pglite, on the chain, both roads, after a press): on the base the guarantee did NOT hold (1 of 2 cases red); cured on the page's side in this commit (the carry closes the card at every id it has after the step); 2 of 2 green after. The particulars were the chair's own message |
| S2 | 33a499412a: a failed record write leaves nothing of the record behind (the library's row, the open town and the working copy's mark laid back; the waiting write withdrawn from the outbox), the next press writes afresh; a saved row that already holds the record this copy writes is not refused; a row that differs while a write of this device has not landed answers the could-not-save sentence. Cases: tests/store/townEditSaveFails (5), tests/ui/townPowersSaveFails (4), red first |
| S3 | 1b25a1cfff: on the page's side as far as it can be made: where an eye's write fails part way, the eyes that press asked closed are asked open again through the same door, so the row's hides stand as before the press; the next press carries them all. Cases: tests/ui/townPowersEyeFails (3), red first. The 16 files under tests/security that read the kit's state: 301 cases run, 301 green |
| S7 | 4720c54ef7 (the page's side) and 32a238a69b (the pins re-aimed): a Save asks closed only the addresses its carried cards have in the town it writes; a name held only between two steps is closed nowhere. Cases: tests/ui/renameHidesFinal (3), red first. NOT CURED HERE, by decision: taking the old address's hide away. The page cannot know when no served copy still holds the old address, so the taking away belongs to the database's press (row below); the particulars went to the chair by message |
| S6 | ef980be7cc: the saved row as read at the press is asked whether it is canon; a canon town is refused in place with the canon sentence, nothing written. Cases: tests/ui/townPowersCanonElsewhere (2), red first |
| S1 | ad619584b7 (the page's side) and 802987b8b2 (two counts moved): once the record has landed the saved row is read again and a hide written at a card's old address since the first read is carried before the page closes; where that cannot be done the page stays, says the could-not-save sentence, and the next press does the carry alone. With S2 no write waits after a failure, so the time between a read and its record is one press's. Cases: tests/ui/townPowersLateHide (3), red first. NOT CURABLE HERE: a tab closed while the record is on its way (row below) |
| S5 | e3d317a073: the check reads one move for each card, so a hide at an address two cards shared is closed at each card's address after the rename. Cases: tests/ui/renameHidesTwoCards (4), red first. Whether a real town holds two such cards was NOT settled (no stored town was searched); the cure does not depend on it |
| S9 | 41a6551d3a: three parts, on the page's side: (1) a record written to a row no longer there is not told as saved (the read after the record finds no row: the page stays with the could-not-save sentence; the library's writer itself is unchanged, its answer for a row that is gone serves other callers); (2) a refused Save lays nothing on the library's row, its hides too; (3) the new name is asked again of the saved row's own narrative copy as read at the press. Cases: tests/ui/townPowersSmallTruths (4), the three red on the base |
| S10 | cfb4a1e74b: measured first, on the chain (tests/security/servedBacksArticle.pglite, ADDED, 4 cases, both roads): the guarantee for readers HELD on the base; kept as a pin. Then cured in this commit: the store's guard reads each name by the one reading every road that names a power asks (src/domain/powerNameHidden.js). Case: tests/security/storeBacksLineArticle (ADDED, 3 cases, 1 red on the base). No existing case under tests/security was changed. src/store/settlementSlice.js rides first paint and now imports that leaf: the byte ratchet was NOT run here |
| S8 | settled by a run at 09:38 UTC, on the chain, both roads (a scratch case, not pushed: it would stand red): the guarantee did NOT hold between a rename's Save and the next press; it held after the press. NOT CURED: no cure stays on the page's and the store's side (the kit keeps no memory of a card's earlier address, and none may be stored); a row below. The particulars were the chair's own message |

## FOR THE SECOND CHAIN FILE

- S1: the record's write made to hold only where the row's hides are the ones read (or the carry made with the record in
  one call); the page's second read cannot run in a tab that has closed
- S3: one call of the database that closes several addresses or none (the page's taking back can itself fail and is
  then left)
- S8: an eye closed between a rename's Save and the next press reaches the served copy's card (the database knows both
  addresses; the page does not)
- S7: at the press, a hide whose address names no card of the pressed record is taken away (the old address after a
  rename), with what the finding names as following from it
- S4, second part (no rename at all): the database's side of the same guarantee, for a card eye written by the kit; not
  cured here, no migration written

## QUESTIONS, BY LABEL

- S4, the chair's word on a new name that holds another power's name: PROPOSED AND BUILT, the smallest cure: no name is
  refused; the carry closes every id of the card instead (src/components/townPages/renameHides.js). For the chair's
  ruling at its reading

## FOR STRIKING

- S2 changes the working copy's Save for every town page that shares it (src/store/townEditSession.js :: saveTownEdit):
  old, a failed write stayed in the library's row and in the outbox; new, it is laid back and withdrawn. The pinned case
  "a failed write keeps the working copy, and Save can be pressed again" stands green, unchanged
- S2 adds to the store: outbox.js :: withdraw, campaignSliceShared.js :: withdrawSaveUpdate and saveWriteWaiting (both
  files ride first paint: the byte ratchet of tests/build was NOT run here, it needs a build; for the chair's whole run)

## THE TESTS RE-AIMED

- S7, one kind (the name between two steps is closed nowhere), one commit: tests/ui/renameHidesChain.test.js, four cases:
  old, the close list held every step's address (B and C; B, C and D; B and A; the quarrel's two); new, it is exactly the
  last step's (C; D; A; the quarrel's last). tests/ui/townPowersHides.test.jsx, one case (A to B, then B to A): old, B
  reads closed; new, B reads not closed. Cause: S7's cure
- S1, a count moved by exactly the one read the cure adds, one commit: tests/ui/townPowersFreshRow.test.jsx, two
  cases: the reads of two presses, old 2, new 3; the calls of one Save, old read then record, new read, record, read

## CHOICES NOT BUILT

- none

## RESUME PLAN

1. Every label is done as far as this seat's side reaches: S4, S2, S3, S7, S6, S1, S5, S9, S10 cured by the shas in the
   table; S8 settled by a run and not cured (no page-side cure). POWERS_PAGE_OPEN is false and was not touched.
2. Nothing is unpushed. The tip of lane/rename-cure-2026-12-21 is the commit that carries this line.
3. For a fresh reader, in this order: src/components/townPages/renameHides.js (S4, S7, S5), TownPowersPage.jsx (S2, S6,
   S1, S9), src/store/townEditSession.js with outbox.js :: withdraw and campaignSliceShared.js (S2),
   src/components/editKit/editKitState.js :: closeCardEyes (S3), src/store/settlementSlice.js (S10).
4. For the chair's ruling: the row under QUESTIONS (S4), the two rows under FOR STRIKING (S2), the two lists of re-aimed
   tests (S7, S1), the five rows FOR THE SECOND CHAIN FILE.
5. NOT RUN HERE: the first-paint byte ratchet (needs a build; S2 and S10 add a little to first-paint files), the whole
   suite, the whole security run, any browser case. Run by name here: every case file this lane added or touched, the 16
   files under tests/security that read the kit's state, the four hidden-name cases.
6. If the page is to open: the chair's own commit, after that reading; e2e/town-powers-rename.spec.js then runs.
7. The findings' substance is in the chair's second message alone; ask the chair for it again if it is needed.
