# SERVED 1: STATE (lane/powers-served-2026-12-21, made at 1cf18ff30)

## BUILT, BY SHA
- G2 7bbb4cae5: a house's line of pushes is served to a reader on no road. Case tests/security/servedBacksPushLine.test.js.
- G4 2743e53e7: no power is renamed onto a hidden power's name, in any form. Case tests/security/renameOntoHiddenName.test.js.
- G5 67e933277: the store's write of a house's backs line is guarded as the door's. Case tests/security/storeBacksLineHidden.test.js.
- G1 221385eaa: a reader's row of a shown power is built from a list of keys. Case tests/security/servedPowerRowKeys.test.js.
- G1, the place-line case 9fc414ef5 (PUSHED): the line of the ruler's place is the same with and without a hidden power. Green from the start: no finding.
- G3 def06babc: a reader's sums at the door and in the twin. Case tests/security/servedBacksSums.test.js.
- F3 (the commit before this file's last): every road that names a power refuses a hidden power's name alike. Case tests/security/renameRoadsHiddenName.test.js (red first, plant yes).
- F6 (test only, the commit that carries this line): the G1 case's listed set is whole and the carried figure's key is looked for in the whole served copy.

## WHERE EACH CURE SITS
- G1: src/domain/display/publicSafe.js, publicVeilPass (door and twin), READER_POWER_KEYS; the whole share: withoutCarriedShift.
- G2: src/domain/display/publicSafe.js, withoutPushLines (toPublicSafe in both modes, publicVeiledRecordOf).
- G3: no cure written; the door and the twin held the whole on the base. The case pins it.
- G4 and F3: src/domain/powerNameHidden.js, readsAsHiddenPowerName (one reading); asked first by powerNameHeld.js :: powerNameHeldBy, and by the door in src/domain/townEdit/powerRename.js.
- G5: src/store/settlementSlice.js, applyUserEditAction, backsLineNamesHidden.

## RED AND WHY
- tests/security/ledgerLeakCriminalIncome.test.js: 2 of 24 red on the base 1cf18ff30 itself. Not this lane's. Said to the chair.
- tests/security/playerFilesAtRest.test.js: 1 of 9 red (the census with its count pin). No file this lane changed is in its census. Said to the chair.
- No existing security case is red by this lane's change: tests/security/gallerySanitizer.pglite.test.js 36 of 36, tests/security/servedVeilWhole.pglite.test.jsx 73 of 73.

- tests/store/deadOperationRatchet.test.js: 1 of 10 red (the scanner's premise); it names two pages under src/components/townPages this lane did not change.
- NO WHOLE SECURITY RUN WAS FINISHED HERE (memory): only the files named in this file were run by name.
- Client equals server only for rows of listed keys, until the server builds a reader's row from the same list.
- G3: the sum above the whole was measured on the maker's own record, not on a reader's road; the reading of support stays as it is.

## NOT FOUND
- A place figure on a power's row: none. The figure sits in the legitimacy's breakdown. Left served by the chair's word; pinned by K5.
- G3 red at the door or in the twin: none. A finding on the whole share was sent to the chair.

## NOT BUILT
- G3 on the whole share: ruled outside this lane (the chair's word of 06:01 UTC); the reading of support is left alone.
- The server's half of all five: another chair's.

## FOR STRIKING
- none.

## SIGNED BY THE SEAT
- none. No existing test was changed.

## CHOICES NOT BUILT
- READER_POWER_KEYS holds `goals`, `seats` and `vacancy`: keys the rows of existing security cases carry and no writer under src writes; kept so those cases stand unchanged. The chair may strike them.

## RESUME PLAN
1. Fetch lane/powers-served-2026-12-21; the five guarantees and the place-line case are built and pushed, by the shas above.
2. A first reading looks at: READER_POWER_KEYS, readerPowerRow, withoutCarriedShift and withoutPushLines in src/domain/display/publicSafe.js; readsAsHiddenPowerName in src/domain/powerNameHidden.js and its two callers; backsLineNamesHidden in src/store/settlementSlice.js.
3. Then the list's three keys under CHOICES NOT BUILT, and whether the server's half builds rows from the same list.
4. Run the whole security run on the joined copy: none was finished here. By name first: the five cases, tests/security/gallerySanitizer.pglite.test.js, tests/security/servedVeilWhole.pglite.test.jsx.
5. tests/security/playerFilesAtRest.test.js (1 of 9 red here) was not measured on the base: measure it there before reading it as this lane's.
6. If the word comes back to withhold the place line: one line in publicVeilPass, and the K5 case moves with it.
7. If the chair strikes `goals`, `seats` or `vacancy`: take them off the list; the existing cases that carry them are then the chair's to move.
8. The store's guard and the door's differ in one form of name, sent by message.
9. Three row keys the print reads are not on the list, sent by message.
10. Push by `git push origin HEAD:refs/heads/lane/powers-served-2026-12-21`, hooks on, no pull request.
