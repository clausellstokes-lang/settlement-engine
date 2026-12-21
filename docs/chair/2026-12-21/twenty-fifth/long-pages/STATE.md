# LONG PAGES: STATE

Lane: lane/long-pages-2026-12-21. Base: lane/fifth-join-2026-12-13 at 9dfdb81e176e7555b9c8b749e53b877ba3c72d84 (join 27).
Seat: LONG PAGES 1. Order: build every row of SHEET.md, in its order, a commit a row; HELD rows alone, "HELD" in the title.
Updated: 2026-12-21 12:54 UTC.

## BUILT, by sha
- SHEET.md and this STATE: the first commit.

## RED ON THE BASE (before any change)
- (to be measured)

## RED AND WHY
- none yet

## NOT FOUND
- none yet

## NOT BUILT
- none yet

## FOR STRIKING
- none yet

## TESTS RE-AIMED (file; old; new; cause)
- none yet

## CHOICES NOT BUILT
- none yet

## RESUME PLAN
1. Fetch lane/long-pages-2026-12-21; read SHEET.md and this STATE; npm ci.
2. Build the next row of SHEET.md not listed under BUILT, in the sheet's order (H1 H2 H3 A1..A6 G1..G10 P1 P2 F1).
3. A6 changes nothing (the sheet says so); record it as no commit.
4. Each row: its words, and any test pinning the old line moved to the new line, in one commit titled with the row's number.
5. HELD rows (H2 A1 A3 A5 G2 G4 G5 G10 P1 P2): a commit each, "HELD" in the title, only the row's words.
6. Run by name the tests that name the changed files or words, through sh scripts/gate-tail.sh.
7. Push by git push origin HEAD:refs/heads/lane/long-pages-2026-12-21; update this file with every push.
8. When all rows are built: six full-page phone pictures (390 wide, scale 2), OLD on a base build, NEW on a lane build, committed here; send their paths to the chair in one message.
