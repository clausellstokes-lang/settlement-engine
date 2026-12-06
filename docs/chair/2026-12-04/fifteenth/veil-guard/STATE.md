# VEIL-GUARD STATE (seat VEIL-GUARD 2, the sixteenth chair; branch lane/veil-guard-2026-12-05)

**The guarantee:** a players' page at rest prints no block the veil hid, whichever path made its record.
Brief: `HANDOFF.md` beside this file. Hours below are from `date -u`.

## Where it stands (2026-12-06 00:20 UTC)
- Start tip 36a565a12f06. Merge of the figures lane's cure commit a02bfc4f8b: b278248a90. Step 2 pushed at 8498e3b822.
- Steps 0 to 3 done: VEIL-GUARD READY. Next: wait for the chair's FIGURES BUILT <sha>; merge it; re-run both guard files
  and the four mutants once; `tests/security` whole on the merge must equal BY NAME the set FIGURES BUILT declares (a
  name outside it is a stop); report VEIL-GUARD BUILT.

## Proven (CONFIRMED = executed)
- **Step 0, CONFIRMED** (the start tip, 23:30 UTC): both guard files, 20 red and 26 green. The reds are exactly the
  10 block-B "the players' page does not print it" arms and the 10 C2 producer arms, as the handoff names them.
- **Step 1, CONFIRMED** (on b278248a90, 23:31 UTC): all 20 green; 45 of 46. ONE NEW RED: C1 "the marks are written in
  one place". The cure's `galleryVeil.js :: withVeilMarksOf` writes both mark maps. It copies the marks applyVeil left on
  the record the veil returned onto the record the projection hands on. The arm reds on a new writer, by design.

| C1 mark-writer row | before the cure | on the cure |
|---|---|---|
| applyVeil → VEILED_HOUSES | yes | yes |
| markVeiled → VEILED_GROUPINGS | yes | yes |
| withVeilMarksOf → VEILED_GROUPINGS | – | new |
| withVeilMarksOf → VEILED_HOUSES | – | new |

STOPPED there and sent to the chair (23:31 UTC).

## The chair's ruling "CARRY LISTED"
1. List the two withVeilMarksOf rows; the count is pinned at 4; retitle the arm.
2. (a) Pin the callers of withVeilMarksOf in code-only source: projectShareVeil, at both of its returns, and no
   other call site. (b) One more mutant in step 2: the carry writes a mark the veil did not write. C2 must red on it; if
   it does not, that is a finding.
3. Push the merge with this record, then go on with steps 2 to 4.

- **The ruling carried out, CONFIRMED** (23:37 UTC): the two carry rows listed, the writers pinned at 4, the arm
  retitled, and a new arm pins the carry's call sites to projectShareVeil's two returns and no other. Both guard files
  green on the merge: 47 of 47 (28 of 28 in the producer file).
- **Step 2, the mutants, CONFIRMED** (23:39–23:45 UTC), each red, each restored byte for byte (`cmp` equal to a backup
  of galleryVeil.js, `git status` clean of src):

| mutant (in `galleryVeil.js :: withVeilMarksOf`) | red |
|---|---|
| the groupings carry removed | 17: the 6 DefenseTab `isVeiled` render arms, all 10 C2, the writer census |
| the houses carry removed | 15: the 4 `veilChronicle` render arms, all 10 C2, the writer census |
| the carry writes a mark the veil did not write (the page's first printed house added to the houses mark) | 12: all 10 C2 (so C2 does red on it: NO finding), and 2 chronicle arms whose control line is then withheld |
| a third call of the carry planted in `markVeiled` | 1: the call-site arm |

- The manifest rationale `veil-guard-red-first-2026-12-05` now records all of it, with what the guard does not catch.
- A manifest red NOT mine: `tests/lint/mutationCoverageManifest.test.js` TOTALITY names five test files of other lanes
  with no entry (arcaneAdvisoryNotOnHolder, littleSayNotOnHolder, politicalFlavorHeresyHunted, seat/standingSaysSeated,
  pdf/headlinesStanding.walker). All five are present at the lane root e32398b093 and at the start tip, so the red is on
  the base; step 3 states it by name.

- **Step 3, CONFIRMED** (on 8498e3b822, 23:44–00:20 UTC), each directory whole through gate-tail, reds by name. Every
  red is classed against the lane root e32398b093 (the chair's PDFTIP names, and for tests/security my own run of the
  red files there, green), the lane tip before the cure 6761973cb and the cure commit alone a02bfc4f8b (detached
  worktrees outside the tree). NONE IS THIS LANE'S: every red of my tip is red on a02bfc4f8b, which carries none of
  this lane's commits.

| directory | red on my tip | on the root | the figures lane's, red before the cure and on it | new with the cure |
|---|---|---|---|---|
| tests/security (2,402) | 7 | 0 | 5: ledgerLeakCriminalIncome 6i(a), 6i(b) J2, LL-12; ledgerLeakCriminalIncomeRoads 6i(b) on both roads | 2: ledgerLeakPartyAndCampaign 6h on both roads |
| tests/lint (3,476) | 39 | 35, every PDFTIP lint name | 4: noLegacyFactionReaders (printedFigures.js:91); proseNumerics "a regenerated exact baseline…"; tuningRegister P2 (printedFigures.js, publicProse.js 0 -> 1) and "the six ceilings never rise" (541 -> 543) | 0 |

  The predecessor's partial run: ledgerLeakCriminalIncome (3) is the figures lane's and NOT cured by the merge;
  ledgerLeakChronicle (1) and printedFiguresOnPlayersPage (1) are red on 6761973cb and CURED by the merge.
  The 7 tests/security reds are forwarded by the chair to the figures lane ("SEVEN FORWARDED"); this lane changes none.
  The stored figures these reds name (the tuning inventory, the prose-numerics ceilings, the FPZ list) are named here,
  not refreshed: they are not this lane's to move.

## Open, in order
1. Wait for FIGURES BUILT <sha>; merge it; re-run both guard files and the four mutants once; `tests/security` whole,
   by name, must equal the set FIGURES BUILT declares; report VEIL-GUARD BUILT.
