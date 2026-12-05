# VEIL-GUARD STATE (seat VEIL-GUARD 2, the sixteenth chair; branch lane/veil-guard-2026-12-05)

**The guarantee:** a players' page at rest prints no block the veil hid, whichever path made its record.
Brief: `HANDOFF.md` beside this file. Hours below are from `date -u`.

## Where it stands (2026-12-05 23:46 UTC)
- Start tip 36a565a12f06. Merge of the figures lane's cure commit a02bfc4f8b: b278248a90. Pushed through 5609e1d11b.
- Steps 0, 1 and 2 done. Next: step 3, `tests/security` whole, then `tests/lint` whole, reds by name.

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

## Open, in order
1. `tests/security`, then `tests/lint`, each whole; reds by name against the tip without this lane's commits.
2. Report VEIL-GUARD READY; wait for FIGURES BUILT, then merge it, re-run both files and the mutants once, and report
   VEIL-GUARD BUILT.
