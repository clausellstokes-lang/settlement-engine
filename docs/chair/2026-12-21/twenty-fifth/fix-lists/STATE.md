# FIX 5: STATE of lane/fix-lists-2026-12-22

Seat: FIX 5, seated by the twenty-fifth chair (SEAT-FIX-5.txt). Base: b25ce6b73b (lane/fix-after-2026-12-21, FIX 4). Read FIX 4's STATE
beside this one. All of it is HELD for a second reader (READER 4; READER 1 for 237). Order: A, B1, B2, B3, C, 237.

## BUILT
- d81f074263 (A) HELD: the merge of lane/makers-2026-12-21 (18fa5491fe). One clash, tests/security/functionGrantClasses.js: both sides'
  rows stand. The pinned count of ANYONE rows 58 -> 59 (231 adds one); USER's visitor set unmoved: 55, digest
  c2603f224310fa52e21101ba4bd1730495db6163def56554c2e87a27a3ce67e4.

## RED AND WHY
- (A) run by name: the 180 files of tests/security that read the chain or the register, with migrationSearchPathPin, boxedPanels and
  editModeVerbsInTheBox: green but one case, migrationSequenceAll "gapless": the chain runs 225, 231 here (225, 232 on fix-after; 225, 231 on
  makers: red on both parents). 226 to 230 come from other lanes at the join.
- editModeSharedCopy runs alone, by itself; its answer stands with the next push.
- FIX 4's base reds stand as its STATE names them (docCounts, architectureFreshness, migrationRehearsal, by the migrations' number).

## NOT BUILT, WAITING
- B1 (236), B2 (232), B3 (233), C (234), then 237.

## FOR STRIKING
- none yet.

## CHOICES NOT BUILT
- none yet.

## RE-AIMED
- hostedDefaultGrants: ANYONE 58 -> 59, in the merge, by the order (A).
- (named by the chair, to come with B1) registerClassesMadeTrue, "a stored time that is not finite ...": its one write laid as the server lays it.

## RESUME PLAN
1. Read SEAT-FIX-5.txt, COMMON-TWENTY-FIFTH.md, this file and FIX 4's STATE; `npm ci`; work at this lane's tip.
2. The words of B, of C's conditions and of 237 are in the chair's and READER 1's messages; ask the chair for them again.
3. B1, B2, B3, C, 237, each a commit of its own, red first, pushed at once, one line to the chair with its sha.
4. When the chair says that FIX 4 has closed, merge its tip (tests and STATE alone), a plain merge commit.
5. Memory: at most three heavy test processes at once; editModeSharedCopy alone.
