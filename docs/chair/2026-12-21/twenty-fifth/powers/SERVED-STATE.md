# SERVED 1 and SERVED 2: STATE (lane/powers-served-2026-12-21, made at 1cf18ff30; SERVED 2 from 94fc769deb)

## BUILT, BY SHA
- G2 7bbb4cae5: a house's line of pushes is served to a reader on no road. Case tests/security/servedBacksPushLine.test.js.
- G4 2743e53e7: no power is renamed onto a hidden power's name, in any form. Case tests/security/renameOntoHiddenName.test.js.
- G5 67e933277: the store's write of a house's backs line is guarded as the door's. Case tests/security/storeBacksLineHidden.test.js.
- G1 221385eaa: a reader's row of a shown power is built from a list of keys. Case tests/security/servedPowerRowKeys.test.js.
- G1, the place-line case 9fc414ef5 (PUSHED): the line of the ruler's place is the same with and without a hidden power. Green from the start: no finding.
- G3 def06babc: a reader's sums at the door and in the twin. Case tests/security/servedBacksSums.test.js.
- F3 (the commit before this file's last): every road that names a power refuses a hidden power's name alike. Case tests/security/renameRoadsHiddenName.test.js (red first, plant yes).
- F6 (test only, 94fc769deb): the G1 case's listed set is whole and the carried figure's key is looked for in the whole served copy.
- SERVED 2, F3 (fold), the chair's named added check c53138f7bf: one more form in W1 to W4 of tests/security/renameRoadsHiddenName.test.js. Red on the base 94fc769deb on W1, W2, W3, W4 (W5 green). Finding sent by message only.
- SERVED 2, F3 (fold), the cure 67e3786f02: src/domain/powerNameHidden.js reads a name by the veil's case fold as well as its own; a match by either refuses. The check green, 5 of 5; a plant (the second fold out) reds W1 to W4; restored byte for byte.

## WHERE EACH CURE SITS
- G1: src/domain/display/publicSafe.js, publicVeilPass (door and twin), READER_POWER_KEYS; the whole share: withoutCarriedShift.
- G2: src/domain/display/publicSafe.js, withoutPushLines (toPublicSafe in both modes, publicVeiledRecordOf).
- G3: no cure written; the door and the twin held the whole on the base. The case pins it.
- G4 and F3: src/domain/powerNameHidden.js, readsAsHiddenPowerName (one reading); asked first by powerNameHeld.js :: powerNameHeldBy, and by the door in src/domain/townEdit/powerRename.js.
- G5: src/store/settlementSlice.js, applyUserEditAction, backsLineNamesHidden.

## RED AND WHY
- tests/security/ledgerLeakCriminalIncome.test.js: 2 of 24 red on the base 1cf18ff30 itself. Not this lane's. Said to the chair.
- tests/security/playerFilesAtRest.test.js: 1 of 9 red (the census with its count pin). No file this lane changed is in its census. Said to the chair.
- SERVED 2, a whole run of every tests/security file by name on c53138f7bf (one test line beyond the base 94fc769deb), so each red below stands on the base and is not this lane's: ledgerLeakCriminalIncome 2 of 24; playerFilesAtRest 1 of 9; allegianceVeil.pglite 1 of 8; playerExportFeedAtRest 1 of 4; houseDescReadCensus 1 of 2; editKitPage 1 of 8; editTabsGuidance 1 of 7; editModeSharedCopy.pglite, a worker that timed out (the run ran short of memory once). Said to the chair.
- SERVED 2, every tests/security file run ONE AT A TIME by name with one worker on 67e3786f02 (the cure): 302 files; the same seven files red with the same counts as above, all on the base; renameRoadsHiddenName green; editModeSharedCopy.pglite green alone.
- SERVED 2, the base reds on join 27 (9dfdb81e17) and at b504221abd (this lane's last commit inside join 27), each file alone, one worker:

| file | lane 67e3786f02 | b504221abd | join 27 | whose |
|---|---|---|---|---|
| ledgerLeakCriminalIncome | 2 of 24 red | 2 of 24 red | green | cured by join 27's other commits; not F3 or F6 |
| allegianceVeil.pglite | 1 of 8 red | 1 of 8 red | green | the same |
| playerExportFeedAtRest | 1 of 4 red | 1 of 4 red | green | the same |
| editKitPage | 1 of 8 red | 1 of 8 red | green | the same |
| editTabsGuidance | 1 of 7 red | 1 of 7 red | green | the same |
| playerFilesAtRest | 1 of 9 red | not run | 1 of 9 red | drift of the combined copy |
| houseDescReadCensus | 1 of 2 red | not run | 1 of 2 red | drift of the combined copy |
| editModeSharedCopy.pglite | green alone | not run | 163 of 163 | a worker timeout in a whole run, no red |

- No commit of this lane turns a file red that join 27 holds green: the five are red at b504221abd, which join 27 contains, and join 27's later commits cure them. No cure is owed here.
- No existing security case is red by this lane's change: tests/security/gallerySanitizer.pglite.test.js 36 of 36, tests/security/servedVeilWhole.pglite.test.jsx 73 of 73.

- tests/store/deadOperationRatchet.test.js: 1 of 10 red (the scanner's premise); it names two pages under src/components/townPages this lane did not change.
- SUPERSEDED on 2026-12-21 by SERVED 2's run of all 302 files above (kept as history): NO WHOLE SECURITY RUN WAS FINISHED HERE (memory): only the files named in this file were run by name.
- Client equals server only for rows of listed keys, until the server builds a reader's row from the same list.
- G3: the sum above the whole was measured on the maker's own record, not on a reader's road; the reading of support stays as it is.

## FIRST PAINT (tests/build/vendorPdfLazy.test.js, a fresh build each; the base already over budget)

| tree | raw | gzip | Brotli |
|---|---|---|---|
| before the cure, c53138f7bf | 4,911,187 | 1,442,349 | 1,173,060 |
| the cure, 67e3786f02 | 4,911,199 (+12) | 1,442,375 (+26) | 1,172,566 (-494) |
| the cure with the fold in a leaf of its own, not committed | 4,911,248 (+61) | 1,442,385 (+36) | 1,172,926 (-134) |

- The leaf grew first paint more (publicSafe.js is already in first paint); the chair ruled 67e3786f02 kept as it is, no leaf.

## NOT FOUND
- A place figure on a power's row: none. The figure sits in the legitimacy's breakdown. Left served by the chair's word; pinned by K5.
- G3 red at the door or in the twin: none. A finding on the whole share was sent to the chair.

## NOT BUILT
- G3 on the whole share: ruled outside this lane (the chair's word of 06:01 UTC); the reading of support is left alone.
- The server's half of all five: another chair's.

- RESIDUE, by the chair's ruling: look-alike forms of a hidden power's name that every road refuses or lets through alike, and the veil reads alike, are left as built (a maker's own deliberate act reveals nothing the maker did not type). No cure.

## FOR STRIKING
- none.

## SIGNED BY THE SEAT
- none. No existing test was changed.

## CHOICES NOT BUILT
- READER_POWER_KEYS holds `goals`, `seats` and `vacancy`: keys the rows of existing security cases carry and no writer under src writes; kept so those cases stand unchanged. The chair may strike them.

## RESUME PLAN
1. Fetch lane/powers-served-2026-12-21; the five guarantees, F6 (94fc769deb) and F3 (fold) (c53138f7bf, 67e3786f02) are pushed.
2. F3 (fold) STANDS by the second reader (c53138f7bf, 67e3786f02). SEAT CLOSED: SERVED 2 closed on 2026-12-21 with its whole order done; nothing is half made.
3. The security files are run ONE AT A TIME by name with one worker, each log to a file (a whole run ran short of memory); a red also red on the base is named, not this lane's.
4. A first reading looks at: READER_POWER_KEYS, readerPowerRow, withoutCarriedShift and withoutPushLines in src/domain/display/publicSafe.js; readsAsHiddenPowerName in src/domain/powerNameHidden.js and its two callers; backsLineNamesHidden in src/store/settlementSlice.js.
5. If the chair strikes `goals`, `seats` or `vacancy`: take them off the list; the existing cases that carry them are then the chair's to move.
6. If the word comes back to withhold the place line: one line in publicVeilPass, and the K5 case moves with it.
7. The store's guard and the door's differ in one form of name, sent by message (SERVED 1's; not F3 (fold)).
8. Three row keys the print reads are not on the list, sent by message.
9. Push by `git push origin HEAD:refs/heads/lane/powers-served-2026-12-21`, hooks on, no pull request.
