# TIES 1: STATE (lane/ties-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f60)

Written 2026-12-21 06:17 UTC.

## BUILT, BY SHA
- (a) MEASURE: sent to the chair by message (24 towns, 692 ties, 22 quarrels). No file.
- (b) THE SHEET: docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md (this commit).

## NOT BUILT YET
- (c) the cap on a kind of tie and the no-twice rule for a cause of quarrel.
- (d) the wiring: update rows U1 to U10, kinds K1 to K9, causes C1 to C40, the security case for K8 and K9.

## RED AND WHY
- none of mine. The base's known reds are the chair's list (seating message, point 7).

## STORED REFERENCE TOWNS
- not yet moved (no generator change is pushed). Count owed at (c) and (d).

## NOT FOUND
- none.

## FOR STRIKING
- see NEW-LINES.md part D (three lines).

## SIGNED BY THE SEAT / TESTS RE-AIMED
- none yet.

## CHOICES NOT BUILT
- a tenth kind, a courtship (the standing type word "lover" has no kind): not ordered, not built.

## RESUME PLAN
1. Read the seating message's units (c) and (d) and NEW-LINES.md whole.
2. (c) ties: in src/generators/people/ties.js, second pass (the prose pass), after inTemperOf: count kinds;
   cap = max(1, floor(ties / 4)); a tie past the cap is re-picked by key (seed, pair, try) among the role-free
   standing kinds that pass tieArchetype and have room; strength keeps its rung. Handler ties are counted only.
3. (c) quarrels: in src/generators/power/conflicts.js, keep the ids used; a taken cause is resolved again
   through drawDeclared with the used ids held (keyed, no draw); carryBornQuarrels drops a repeat of a born cause.
4. Prove on the 24 seeds owner-typical-<tier>-<1..4> that a town inside the rule is forged letter for letter.
5. (d) update rows first (a sentence and its pin in one commit), then each kind a commit of its own.
6. A new kind is a new key in STRESS_ECONOMIC_EFFECTS with a STANDING type word; the hiding reads the type.
7. K8 and K9: red first, a NEW case under tests/security, a plant on a scratch copy.
8. Readers to teach per kind: roleClass.js, hookThemes.js, goals.js and goalFamilies.js, TIE_TEMPER, the pool
   census registers under tests/lint and scripts/census, tests/helpers/peopleKinds.js.
9. Tests by name through sh scripts/gate-tail.sh; push by git push origin HEAD:refs/heads/lane/ties-2026-12-21.
10. One line to the chair for each push; no pull request.
