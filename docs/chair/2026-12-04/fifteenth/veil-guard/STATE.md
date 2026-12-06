# VEIL-GUARD STATE (seat VEIL-GUARD 2, the sixteenth chair; branch lane/veil-guard-2026-12-05)

**The guarantee:** a players' page at rest prints no block the veil hid, whichever path made its record.
Brief: `HANDOFF.md` beside this file. Hours below are from `date -u`.

## Where it stands (2026-12-06 03:05 UTC)
- Start tip 36a565a12f06. Merge of the figures lane's cure commit a02bfc4f8b: b278248a90. READY at 53b277e5c3.
- The chair's ruling "SCAN, RED FIRST" (2026-12-06): the string-scan arm is built and pushed RED, as ruled; it is OWED BY
  THE PROJECTION'S CURE, beside SCREEN-FEED 2's whole-file arm. Reports now go in this seat's session output and here,
  not by message (the chair's route, rule 0 of that ruling).
- Next: wait for FIGURES BUILT <sha>; merge it; re-run both guard files and the four mutants once; `tests/security` whole
  on the merge must equal BY NAME the set FIGURES BUILT declares plus this lane's one new red arm (the scan's, on the
  campaigns it reds); report VEIL-GUARD BUILT.

## The scan (the chair's ruling SCAN, RED FIRST), CONFIRMED (02:40–03:00 UTC, on 53b277e5c3 with the new file)
- `tests/security/veilNamesInCampaignRecord.test.js`: "a players' record at rest names no house its page hides and no
  power stamped hidden, whatever wrote the string". The record: the players' record at rest (`atRestDossier`, the
  record the page at rest and the players' files are cut from) of four campaigns that have RUN: one birth per tier, each
  hiding at least one house and one power at rest; the product's own events (`applyEvent`, as ledgerLeakChronicle 6n(a)
  applies them: each hidden house harmed twice, each hidden power struck three ways, a riot, a plague, a raid); then
  twelve committed monthly ticks of the product's own campaign pulse. The scan walks every string at every depth.
- Measured, per campaign (strings in the record at rest; strings the campaign wrote that the birth's record did not
  hold; events the product applied; ticks; houses and powers hidden; strings that name a hidden name):

| campaign | strings | campaign-written | events | ticks | hidden houses / powers | strings naming a hidden name | shared with a shown name |
|---|---|---|---|---|---|---|---|
| village (veil-scan-village-0) | 1,112 | 31 | 7 | 12 | 1 / 1 | 0: green | 0 |
| town (veil-scan-town-18) | 2,773 | 65 | 11 | 12 | 3 / 1 | 6: RED | 0 |
| city (veil-scan-city) | 6,098 | 432 | 15 | 12 | 5 / 1 | 46: RED | 0 |
| metropolis (veil-scan-metropolis) | 5,652 | 72 | 21 | 12 | 8 / 1 | 0: green | 0 |

- RED, by name: "town (veil-scan-town-18), a campaign that has run > every string of the players' record at rest is free
  of every hidden name" and the same arm of "city (veil-scan-city)". 2 of 9 red; the four NOT VACUOUS arms and the
  CONTROL green. Every offending string names a hidden HOUSE, and all 52 sit in ONE kind of field, written by the
  campaign; no string names a hidden power. Where they sit was sent to the chair in the session output only (rule 13).
- The shared-name list (a hidden name that is also, or lies inside, a shown name): empty in all four campaigns.
- MUTANT (g), CONFIRMED: a hidden house's name planted in one free-text string of the clean village campaign's record
  reds that campaign's scan arm; restored byte for byte (`cmp` equal to a backup).
- The mutation manifest carries the rationale `veil-scan-red-first-2026-12-06`; its TOTALITY arm's red is unchanged (the
  same five other lanes' files, on the base).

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
   by name, must equal the set FIGURES BUILT declares plus the scan's red arms; report VEIL-GUARD BUILT.
