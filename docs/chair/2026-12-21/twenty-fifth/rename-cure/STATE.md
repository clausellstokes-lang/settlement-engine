# RENAME: STATE (lane/rename-cure-2026-12-21)

Lists alone. Every finding is named by its label alone (S1 to S10, N1 to N5); its substance is in the chair's private
messages and nowhere in this repository. Each row says what is guaranteed, never how or where a withheld thing could
be seen. RENAME 1 closed at 92efa587bc; RENAME 2 took the lane up at that tip (12:52 UTC on 2026-12-21). RENAME 3 took it up at
ad46957d89 (14:50 UTC on 2026-12-21).

## BASE

- lane made at 9dfdb81e17 (the tip of lane/fifth-join-2026-12-13), the checkout clean
- lane/powers-served-2026-12-21 at 94fc769deb taken by a plain merge: 53aad904c4 (no files met)
- RENAME 2's base: 92efa587bc

## RED ON THE BASE, BEFORE ANYTHING WAS TOUCHED

- RENAME 1, on 53aad904c4: none of the 8 named powers files (73 cases) nor tests/ui/renameHidesServed.pglite (4 cases)
- tests/build/vendorPdfLazy.test.js: 2 red on the base and on the lane; not this lane's; 32 skipped (need a build)
- e2e/town-powers-rename.spec.js: red while the page is closed (ruled; not run here, not skipped)
- RENAME 2, on 92efa587bc: none of the 16 named files of the shared Save and the three live pages (61 cases): tests/store/
  townEditSession, townEditSessionPayloads, townEditSaveFails; tests/ui/townPowersSaveFails, townBacksPage,
  townPagesAddingSearch, townPagesNewPersonOrder, townPagesChanged, townPagesPersonDice, townPagesPersonGoalLine,
  townPagesRailActions, townPagesWeightWarn, townBacksSliders, townBacksProjectionPage; tests/security/townPagesOneDoor,
  townPagesPersonOneDoor

## RENAME 3, ORDER (c): RUN BY NAME AT 49f063af8 (the lane's base: 53aad904c4)

- the renaming page, the adding, backs and person pages and the shared Save: 35 files, 171 cases, all green
- tests/security, the 155 non-chain files: 151 green, 1 skipped; 3 red:
  - houseDescReadCensus (the pinned total): red on the base alike; known to the chair, left
  - playerFilesAtRest (f) (the feed census): red on the base alike; known to the chair, left
  - printedFiguresOnPlayersPage, the guard of a hidden power's one writer: green on the base, red from ad46957d (the lane's).
    STOP sent; RULED by the chair (a named change): d0b823700, one line added to the case's list, alone, HELD for the fresh
    reader; red before, green after, a plant reds it, taken out byte for byte
- tests/security, the 150 chain files (one worker): 149 green (2127 cases), 1 red:
  - pgliteHookTimeoutRatchet (every boot hook guarded): green on the base, red at ad46957d (the lane's): a file the lane ADDED
    under tests/security for S10 had one boot hook the ratchet reads as unguarded. STOP sent; RULED by the chair (a named
    change): 637eed50d, alone, HELD for the fresh reader; the ratchet red before, green after; the file's 4
    cases green

## BY LABEL: RENAME 1 (a second reader's verdict beside each)

| label | sha | guaranteed on the lane | second reader |
| --- | --- | --- | --- |
| S4 | b7944a98ab | settled by a run first (the guarantee did not hold on the base), then cured on the page's side | closed in the tested shape, not in one other |
| S2 | 33a499412a | a Save whose record write fails leaves nothing of it behind, and the next press is judged truly | not closed |
| S3 | 1b25a1cfff | a Save that fails part way leaves the row's hides as they stood before the press | closed as far as the page can |
| S7 | 4720c54ef7, 32a238a69b | a Save closes only what the town it writes holds | third part closed; the rest left by decision |
| S6 | ef980be7cc | a canon town is refused with the canon sentence, nothing written | closed as far as the page can |
| S1 | ad619584b7, 802987b8b2 | success is told only once the row as saved has been read again | narrowed, not closed |
| S5 | e3d317a073 | every card a rename parts is carried | closed as far as the page can |
| S9 | 41a6551d3a | three small truths of the Save told truly | closed as far as the page can |
| S10 | cfb4a1e74b | the store's guard reads a hidden power's name by the one shared reading; two case files ADDED under tests/security | closed as far as the page can |
| S8 | none | settled by a run: does not hold; no cure on the page's or the store's side | not closed |

## BY LABEL: RENAME 2

| label | order | state |
| --- | --- | --- |
| N2 | 1 | 11409670:  a write of the town made earlier on this device that waits to land still lands after a Save that fails. Case: tests/store/townEditSaveKeepsEarlier (2, red first, the real outbox). The three live pages' 16 named files: 62 cases green |
| N3 | 2 | a5265c71, re-aim d351a621: a Save whose record the server holds is told as saved, on the three live pages and the powers page alike; one it does not hold is not; a row that holds the record this device wrote is not called changed somewhere else. Cases: tests/store/townEditSaveLanded (3, red first; a server double that stamps the record), tests/ui/townPowersSaveFails (its double now stamps the record, by the chair's ruling; one case added, red first). 25 named files, 118 cases green, the old lost-answer case aside, then re-aimed: 5 of 5 green |
| N4 | 3 | held line 8e3cc3f5 (the chair's words); 4893f0af: once the record has landed and a hide is still owed, the page says so in that line, Cancel and leaving ask, the name fields are off; a read that finds no row still says could-not-save (true). Case added to tests/ui/townPowersLateHide, red first. 11 named files, 73 cases green |
| N1 | 4 | 2f867e8c: a carried hide is closed at every id its card has after the rename, where cards meet under one true id. Case: tests/ui/renameHidesMeetingCards (2, red first; a plant reds it again, taken out). 17 named files (104 cases) and the two chain cases (6, one worker) green |
| N5 | 5 | 7507f6e6: once the record has landed, a late carry that fails part way asks no address open. Case: tests/ui/townPowersLateHide, one case added (its double now takes two late hides and a failing eye), red first; a plant reds it again, taken out. 27 named files (235 cases, the 14 non-chain files under tests/security that read the kit's state among them) and the two chain files under tests/security (177 cases, one worker) green |
| S2 | 6 | its two open parts cured as N2 (11409670) and N3 (a5265c71); 8426f62e makes the Cancel case of tests/store/townEditSaveFails strict, by the chair's ruling: the outbox's retries wired and run, nothing written after (a plant that keeps the failed write waiting reds it, taken out). 3 named files, 10 cases green |
| S1 | 7 | leaving and Cancel while a carry is owed: cured with N4; a late field writing: the commit that carries this row (HELD, the chair's ruling): a field hidden since the first read is carried as a hide of its whole card, closed at its new addresses, and the carry is done. Case added to tests/ui/townPowersLateHide, red first; a plant reds it again, taken out. 8 named files, 62 cases green. NOT RUN: a chain case of what each audience is served for it; the rest is the database's (below) |
| S4, second part | 8 | 2853b75b, the page's side: the kit's card eye is written (closed all or none, opened each) at every id the card is shown by. Case: tests/ui/cardEyeDrawnServed.pglite (3, on the chain, both roads, the kit's own eye pressed; red first; a plant reds it again, taken out). 27 named files (235 cases, the 14 non-chain kit files under tests/security among them) and 4 chain files (183 cases, one worker; the 2 chain kit files under tests/security among them) green |

## QUESTIONS, BY LABEL

- N4: RULED (the chair's words, one word added); built

- S1, a late field writing at a card's old address once the record has landed: the late carry refuses it, so the carry stays
  owed for ever. RULED YES: the card is closed at its new addresses (hides more) and the carry is done

## THE MINOR ITEMS (the chair's ruling: after N1 to N5; labelled M1 to M4 here)

| label | state |
| --- | --- |
| M1 | d56854f8: a waiting write of another column of the save is not called a write of the town. Case added to tests/store/townEditSaveFails, red first. 6 named files, 29 cases green |
| M2 | RENAME 3, the commit that carries this row: a Save whose fresh row differs while a write of the town from this device waits first tries the waiting writes again; where nothing of the town waits after the try, the row is read again and the press judged on it (the stamp aside on both sides). Case: tests/ui/townPowersSaveRetries (2, the real outbox, a server double that stamps the record; the first red on ad46957d, the anchor green). 10 named powers files, 66 cases green |
| M3 | 2440635a: the lay-back after a failed Save leaves a change another writer made to the library's row (or the open town) meanwhile. Case added to tests/store/townEditSaveFails, red first. 18 named files (the shared Save, the three live pages and their two files under tests/security), 69 cases green |
| M4 | run after a build at 2440635a: tests/build/vendorPdfLazy 5 red (the engine and anchored-leaf chunks in the entry closure, a chains-half table, a consumer's flag, a prose leaf), the SAME 5 red on a build of the base 92efa587; its byte cases and tests/build/firstPaintNonJs, townEditSessionLazy green; the entry closure's chunks of the same sizes on both builds. Not this lane's; nothing changed |

## READER 3'S FAULTS (the chair's order of 2026-12-21; each red first, a commit of its own, HELD for READER 3)

| label | state |
| --- | --- |
| F1 (the kit, a live page) | a29f3f51: a show of a card drawn under more than one id lays each good answer on the row as it comes, so a show that fails part way leaves the page and the store reading what the row holds. Case: tests/ui/cardEyeShowFails (3; under two ids and under three, the door failing on its 2nd call; red on beb68193, the anchor green). 30 named files (415 cases; 3 chain files, one worker) green |
| F2 (the closed page) | 7211e47a: while a hide is owed (the record landed), Cancel and leaving ask in the chair's words (the town saved, the hide not), in the dialog's form of today; otherwise unchanged. Words and their pin in one commit. Case added to tests/ui/townPowersLateHide (red on a29f3f51). 19 named files (121 cases: the copy file's, the copy walkers', the powers page's) green; tests/lint/oneSpelling.walker: the same 3 red on the base, the same files |
| W1 (N1's case) | cba4342f: tests/ui/renameHidesMeetingCards checks the second card's own drawn id too (green); a plant that keeps only a card's first drawn id reds it, taken out byte for byte. A check added, none loosened |

## THE RECORD-FIRST SAVE (the chair's named change of 2026-12-21; HELD for READER 3)

- THE PAGE'S HIDING NOW RESTS ON 228'S CARRY IN THE RECORD'S OWN WRITE: the page opens only after 228 is applied
- 5cb1edd6: the renaming page's Save closes no hide before the record's write; the carry after it stays as it was. Case:
  tests/ui/townPowersHidesAfterRecord (1; an eye door that refuses an address the saved town does not hold; red on cba4342f)
- re-aims, one commit a file: 02b0bcc3 (townPowersHides), da2bb1ef (townPowersFreshRow), a917013b (townPowersEyeFails)
- run by name after: the 35 page files of (c), the two new cases' files, and four tests/security files that name the pages:
  41 files, 190 green; houseDescReadCensus red as on the base

## NOT THIS LANE'S (they wait on a database file)

- S8
- S4, the database's half
- S1, S3, S7: the database's half of each (RENAME 1's rows for the second chain file)

## FOR STRIKING

- NEW WORDS FOR THE OWNER (a held line, the chair's words of 2026-12-21, commit of its own): src/copy/townPages.js,
  code hides_owed: "Saved. A hidden power is not yet hidden under its new name. Press Save again to finish."
- NEW WORDS FOR THE OWNER (the chair's words of 2026-12-21, F2): src/copy/townPages.js, the leave dialog while a hide is owed:
  old, "Leave this edit?" / "This edit is not saved and will be lost." / "Keep editing" / "Discard edit"; new, "Leave before the
  hide is finished?" / "Your town is saved, but the power you hid is not yet hidden under its new name." / "Stay" / "Leave anyway"

- S2 changes the working copy's Save that every town page shares (src/store/townEditSession.js :: saveTownEdit): old, a
  failed write stayed in the library's row and in the outbox; new, it is laid back and withdrawn
- S2 adds to the store: outbox.js :: withdraw, campaignSliceShared.js :: withdrawSaveUpdate and saveWriteWaiting (first
  paint files; the byte ratchet was not run here)
- S4, second part, changes the edit kit's card eye on every live page (src/components/editKit/editKitState.js ::
  toggleHide, and the new cardEyeAddresses): old, one address written; new, every id the card is shown by, where it has more
  than one (a record that hides a power); elsewhere unchanged
- N5 adds to src/components/editKit/editKitState.js :: closeCardEyes the option takeBack (default true, as before)
- N1 adds src/domain/display/unseenCaptureIds.js :: servedCardIdSetsOf (servedCardIdsOf unchanged)
- N3: the shared Save reads the saved row once after a failed write (src/store/townEditSession.js); old, told not saved;
  new, told saved where the row holds the record
- N2 adds to the store: campaignSliceShared.js :: waitingSaveUpdate, and withdrawSaveUpdate takes the earlier write to
  put back
- S4: no name is refused; the carry closes every id of the card instead (src/components/townPages/renameHides.js)
- M2 (src/components/townPages/TownPowersPage.jsx onSave): the retry is the outbox's existing Retry (retryOutboxPersist), which tries
  every waiting write of the device, not this town's alone; old, the press refused at once; new, retried first, then judged
- the chair's named change d0b823700 (tests/security/printedFiguresOnPlayersPage.test.js): NOT_A_POWER gains the renaming page's one
  veil-delta line; old, the line counted as a power's writer; new, listed as not a power. HELD
- the chair's named change 637eed50d (tests/security/servedBacksArticle.pglite.test.js): the boot hook's second argument;
  old, PGLITE_BOOT_TIMEOUT_MS * 2; new, PGLITE_BOOT_TIMEOUT_MS (the ruling said to add the constant: it already stood, so only the
  argument moved). HELD
- M2: the fresh row is held to the working copy's base with the server's stamp aside on both sides (old, compared whole); without it a
  retried write that the server stamped reads as a town moved elsewhere (a probe reds the case)

## THE TESTS RE-AIMED

- S7, one commit (32a238a69b): tests/ui/renameHidesChain.test.js (four cases) and tests/ui/townPowersHides.test.jsx
  (one case): the close list moves to the last step's alone. Cause: S7's cure
- S1, one commit (802987b8b2): tests/ui/townPowersFreshRow.test.jsx, two cases: the reads of one Save move by the one
  read the cure adds (2 to 3; read, record becomes read, record, read). Cause: S1's cure

- N3, one commit (d351a621): tests/ui/townPowersSaveFails.test.jsx, the lost-answer case: old, the press was told
  could-not-save and the next press wrote; new, the press is told saved (the working copy closed, no fault line, one failed
  answer). Cause: N3's cure

- N4, in its cure's commit (the chair's ruling): tests/ui/townPowersLateHide.test.jsx, the third case: old, the fault
  save_failed and a title saying could-not-save; new, hides_owed and a title saying the hide is still owed. NOT moved,
  though the ruling named it: townPowersSmallTruths' first case (a row gone after the write): its could-not-save is true

- the record-first Save, by the chair's named change (each case: old truth; new truth):
  - townPowersHides, "the hides are written before the record": old, the last eye before the record; new, the first eye after it
    (its name says after)
  - townPowersFreshRow, the carried hide's case: old, read, eye, then record; new, read, record, then eye (its eye check waits for
    the eye, which now comes last)
  - townPowersHides, "a hides write that fails refuses the Save": old, refused, no record, the step kept; new, the record written,
    the hide owed and said, the next press carries it with no second record
  - townPowersEyeFails, "the second eye failing": old, refused, no record, the hides as before; new, the record written, the hide
    owed and said, the library's row holding what the server holds (3 closed), the working copy closed
  - townPowersEyeFails, "the press after it": old, the next press writes the record and carries 4; new, the next press carries 4
    and writes no second record
  - townPowersHides, "A to B, then B to A" and "STAYS CARRIED" x4: every step and assertion kept; the first press refused by a
    refused first press in place of the refused eye: the "throw" rows by the saved row's fresh read throwing (offline), refused before
    the record; the "empty" rows by the record write answering false (the double gains that refusal and a read that fails after it).
    The chair's ruling: a record write that throws is no road a maker reaches (its never-throws contract), so no page cure
  - townPowersHides, a case ADDED beside the refused-eye case: the eye answering empty after the record; the record written, the hide
    owed and said, the next press carrying it with no second record
  - measured, nothing built (the chair's ruling): while a hide is owed the name field is shut, so no second rename comes between

## CHOICES NOT BUILT

- none

## RESUME PLAN

1. POWERS_PAGE_OPEN stays false; e2e/town-powers-rename.spec.js stays red while it is closed. "Thieves' Guild" keeps its name.
2. Pushed and green by name: N1 to N5, S2, S1's page-side parts, S4's second part, M1, M2, M3, M4 (shas in the tables).
3. (a) to (c) DONE and pushed; both named changes pushed alone, HELD. READER 3's F1, F2, W1 DONE, HELD. The record-first Save and its re-aims DONE, HELD (its section); one line SENT to the chair.
   A lane red under tests/security: STOP, tell the chair.
4. townPowersSmallTruths' first case stays as RENAME 2 left it (above).
5. Owed for the chair's reading: the held lines (N4's, S1's field carry), FOR STRIKING, the re-aims.
6. SENT: the one line to the chair; the chair seats a fresh reader for the lane whole.
