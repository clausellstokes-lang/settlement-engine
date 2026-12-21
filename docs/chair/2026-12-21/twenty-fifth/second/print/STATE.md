# PRINT BUILD 1: STATE

- Seat: PRINT BUILD 1, seated by the second chair. Lane `lane/print-2026-12-21`, cut at `b81a15f603f7691cc4eb125c435e0a33ce4bf1f5`.
- Written 04:49 UTC on 2026-12-21 (`date -u`).

## THE MEASURE AGAIN (the REPORT of 14 December, on today's tree)

- P1 Draft Brief (both doors) and Canon Dossier: roots' lines, bond's lines and every rumour already printed (tool arm `prints`, seeds pm1-print-village, pm1-print-metropolis, pm1-print-thorp).
- Already on the base: commits `e48072d975` (unit (i), the two lines) and `d9d7e0dd93` (unit (ii), the chapter), joined; heading re-spelt "Rumours in <town>" by `26887ec1ee`.
- P1 Timeline Packet and Campaign State, P2 Foundry, P3 Campaign PDF, P4 World Book, P5 Player Book: none of the three, as in the REPORT.
- P5 still reads the players' record at rest alone (`generateWorldBook.js` line 218); P2 the maker's record (`SettlementDetail.jsx` line 15).
- Metropolis counts below the page's (9 of 55 roots) are the cards the variant prints, not a gap: every printed card holds its lines (case 1 below).

## BUILT, BY SHA

- Nothing. Unit 1 stood whole on the base.

## RED AND WHY

- `tests/security/playerFilesAtRest.test.js` (f), the census: `src/domain/briefs/composers.js` outside the players' feed census. Red on the untouched base; a known red named in the merger's STATE. Not this seat's. A STOP by the order: sent to the second chair.

## GREEN BY NAME ON THE BASE

- `tests/pdf/printedCardLinesAndRumors.test.jsx` (4 cases: lines in three born towns, the chapter, the variants, the worker).
- `tests/security/playerBookWithholdsMakersWords.test.js`.

## NOT FOUND

- No gap of unit 1 to build.

## NOT BUILT

- Unit 2: held until the second chair names `lane/rumours-2026-12-21`; the chapter already stands, head "Rumours in <town>" (the tab's own head today, `RumorsTab.jsx` line 250).
- Unit 3: P5 and P2, nothing added until the second chair rules.

## FOR STRIKING

- None.

## TESTS RE-AIMED

- None.

## RESUME PLAN

1. Read the seating prompt on `lane/second-chair-2026-12-21` and COMMON-TWENTY-FIFTH on `lane/chair-2026-11-08`.
2. `npm ci`; check out this lane.
3. Await the second chair's ruling on the security red and on the finding that unit 1 is already built.
4. Unit 2 only after the rumours' tip is named: merge it plainly, then run `tests/pdf/printedCardLinesAndRumors.test.jsx` by name.
5. Unit 3: nothing until ruled.
