# GOVERNMENT 4: STATE

Lane `lane/government-4-2026-12-22`, base cb1d721e76 (THE GROUND). Order: `seats/SEAT-GOVERNMENT-4.txt` on the record branch. Merged in: GOVERNMENT 1 at e23158df10, GOVERNMENT 2 at 11c394720d.

## BUILT
- A, B: f2504fb396, rows 1079 to 1081, 1083 to 1094, 1097 to 1100 of sheet 10; LISTS row 36.
- A, C: b926f99573, the head (1082, 1096, 1101), the rules and the line length (1102, 1103), the government's name as a door, the old link, the search. New: `src/domain/dossier/seatHead.js`, `governmentNames.js`.
- c1161495b6 HELD (share): row 1095, on Power and Daily life.

## FOR THE OTHER SEATS
- `seatHeadOf(settlement, { reader })` is the whole head as data, for the print (GOVERNMENT 6). It prints `whyLineOf` as soon as that answers.
- `kindWordOf(name, chip, row)` in `powerView.js` is the one table of the kind's word; hand the row on the maker's page alone.
- `stabilityPrinted` (`domain/display/stabilityWords.js`) stands already in Overview, PowerStructure and journalPages, one line each; so do rows 1088, 1089 and 1092 in the print's WhoRunsThisTown.
- GOVERNMENT 3: on a reader's page `seatHeadOf` tells a veiled seat by `seat.folk` alone; the rows, the index and the search still wait for the reader's face.

## RED AND WHY
- `tests/security/editTabsPowerNoShare.test.jsx`, first case: the marks' new words (1084, 1098). Named to the chair; the re-aim needs one thing more, the seed of its town. Not touched.
- `tests/security/allegianceVeil.pglite.test.js` line 206: green, one arm empty since row 1088. Named to the chair. Not touched.
- Red on the base too, left: oldRosterShapeOnPlayersPage (CONTROL), powerSeatRender (3), powerTabSupport (T2-18 chips), powerTabSwitch (3, heads), institutionPageInPlace (Power), dossierLabelCase (sweep), dossierWordsHold, seatWordsOnce (N6), kindClaimNotFlat (fixtures), silentFamilyRenders, handlerNotCrossed, samenessHideable (3), proseNumerics (3), seatChainHolder (9), personRenameGuardWide (25), restoredSubsections (1), powerKindNameReads (2), bar3ServicesRows (1), peopleRollProves (3), institutionsRollProves (1), servicesBillProves (1).

## FOR STRIKING
- A record with no `seat` and no power known apart prints "Government:" and "Ruler:" alone.
- The old caption's place in the bookmark: headings moved with their words (1085, 1097).

## SIGNED BY THE SEAT (tests re-aimed, each to its row's words)
- components: nameColumns, powerTabSupport, powerSeatRender, powerStrata, powerTabLadder, whoRunsThisTownPanel, playersCardCategoryWithheld (a veiled ruler is given no kind on a reader's page; the maker's page says Criminal); ui: powerTabSwitch, sectionLinkNames; domain/seat/seatChainHolder (row 1096).

## CHOICES NOT BUILT
- The old twin `power/PowerStrata.jsx` is not deleted.

## RESUME PLAN
1. The chair's answer on the two security cases; the patch for the first is this file's RED line, the chair's letters, and the seed 'edit-tabs-power-no-share-12'.
2. D, ONE 7: 1.6's first three rows, then castPowers, representatives, mintTitles, cardPowers, seatKeeper, patronage, dmPowerLines, peopleView.
3. E, ONE 8: powerSupport, backsFeed, townWeight, backsProjection; the government's field on TownPowersPage, SettlementDetailEditNames, fieldDeclarations; factionRename; recordInvariants.
4. F at the join. 5. G, the pictures; one page where a stronger power stands above the ruler.
