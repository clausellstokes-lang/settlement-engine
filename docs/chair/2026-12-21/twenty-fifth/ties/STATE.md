# TIES 1: STATE (lane/ties-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f60)

Written 2026-12-21 06:31 UTC.

## BUILT, BY SHA
- (a) MEASURE: sent to the chair by message (24 towns, 692 ties, 22 quarrels). No file.
- (b) THE SHEET: 1e60230e, docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md.
- (c) THE CAP AND THE NO-TWICE RULE: d9198110 (src/generators/people/ties.js, src/generators/power/conflicts.js,
  tests/generators/people/tieKindCap.test.js, tests/generators/conflictNoTwice.test.js).
- (c) proof on the owner's 24 towns and 12 probes (ties-probe-town-1..6, ties-probe-city-1..6): 20 towns inside
  the rule on the base are forged letter for letter (the whole record's hash); the 16 outside it move, and all 36
  stand inside the rule after.

## NOT BUILT YET
- (d) the wiring: update rows U1 to U10, kinds K1 to K9, causes C1 to C40, the security case for K8 and K9.

## RED AND WHY
- none of mine by name.
- RED ON THE BASE TOO (the same with the cap switched off), not mine, not chased: tests/domain/bar4PeopleKinds
  (KEEP r2r-village-41); tests/generators/bar3PeopleTies (r2r-hamlet-10, r2r-hamlet-3);
  tests/generators/blocLineSharedPower (B3 keep); tests/generators/tailTies2Batch1 (two T6 cases);
  tests/generators/tailTies4Batch2 (the reworded line); tests/generators/tailTiesBatch1 (T2 keep).

## STORED REFERENCE TOWNS
- (c) moves every stored town that held a kind of tie over its quarter or a cause twice. Not recorded again here.
- the count of stored files that go red: OWED (not yet run; see RESUME PLAN 2).

## NOT FOUND
- none.

## FOR STRIKING
- see NEW-LINES.md part D (four lines).

## TESTS RE-AIMED
- tests/generators/bar3PeopleTies.test.js (e3ebd792, the file alone): the witness row r2r-village-0 (Mord Bjarnarson
  and Dag Magnusson) is now r2r-hamlet-161 (Obaid al-Amin and Zainab al-Amin); the witness row r2r-hamlet-36
  (Ghalia al-Jabbar and Ziyad al-Hassan) is now r2r-hamlet-183 (Hierotheos Comnenus and Theophanes Comnenus). Cause:
  the cap re-picks a tie in each old town; the claim (the vote line refused, its twin in the slot) is unchanged.

## CHOICES NOT BUILT
- a tenth kind, a courtship (the standing type word "lover" has no kind): not ordered, not built.

## RESUME PLAN
1. Read the seating message's unit (d) and NEW-LINES.md whole; (a), (b), (c) are done and pushed.
2. Owed for (c): run by name the tests that read tests/fixtures/generator-golden-master.json and the other stored
   towns, count the stored files that go red, write the count here. Record none of them again.
3. (d) first the update rows U1 to U10 (a sentence and its pin in one commit), then each kind a commit of its own.
4. A new kind is a new key in STRESS_ECONOMIC_EFFECTS (src/data/npcData.js) with a STANDING type word; the hiding
   reads the type. It is dealt by widening after the roll (NEW-LINES.md part A), keyed, in src/generators/npc/tieKind.js.
5. A kind that names one card first needs its order: see how mentor ties are written elder first in
   src/generators/power/relationshipArchetypes.js (REVERSED_TIE), and do the same by the kind's own fact.
6. Readers to teach per kind: THEME_OF_REL_ARCHETYPE in src/domain/hookThemes.js (a walker holds it), TIE_TEMPER,
   CAP_REPICK_KEYS in ties.js if the kind fits any pair, the pool census registers under tests/lint and scripts/census.
7. K8 and K9: red first, a NEW case under tests/security, a plant on a scratch copy; no standing file there changes.
8. Causes: rows in BASE_ISSUES (src/generators/power/conflictIssues.js); tests/generators/conflictCast.test.js holds them.
9. Tests by name through sh scripts/gate-tail.sh; push by git push origin HEAD:refs/heads/lane/ties-2026-12-21.
10. One line to the chair for each push; no pull request.
