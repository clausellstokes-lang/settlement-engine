# THE WHOLE SUITE ON 756a5bd6e: THE 19 NEW REDS, CAUSE BY CAUSE (SURVEY-TABLE, 2026-11-30)

**What the chair asked (00:00 UTC).** The four LANDSURVEY shards found 79 failing tests on the join 756a5bd6e. 60 of them are the
line's. For each of the other 19:
- run its file alone on the join, on the line 45e4e1f93 and on FINAL 6c277c089;
- find the cause;
- then cure it by the rule that applies.

**How it was run.** Every figure below is CONFIRMED by execution: each file alone (`npx vitest run <file>`) on each tree.
- The line and FINAL each ran in their own git worktree, detached at their commit, with node_modules symlinked.
- A bisect ran the same files on the survey's lane before the join (b232f0dfc), after FINAL's merge (62d17b9cc) and after the
  line's merge (16870c52a).

**No red is an index shift from a merge.** Every draw that moved, moved for a ruled reason, and each reason was probed by undoing it
in a scratch tree.

## THE TABLE

| file (tests) | the line | FINAL | TABLE b232f0dfc | after FINAL 62d17b9cc | after the line 16870c52a | the join |
|---|---|---|---|---|---|---|
| viabilityTruePage (8) | green 28 | green 28 | green 64 | green 64 | **red 8** | red 8 |
| composeStateProse (1) | green | **red** (3184 vs 3183) | green | red | red | red (3192 vs 3191) |
| corpusEcoTailGuards (2) | green | green | green | green | **red 2** | red 2 |
| tailCorpusDefGuards (2) | green | green | **red 2** | red 2 | red 2 | red 2 |
| dailyLifeAtoms (1) | green | **red** | green | red | red | red |
| lastVariety (1) | green | **red** | green | red | red | red |
| stateProseKernel (1) | green | **red** | green | red | red | red |
| dossierPhoneFloorAllViews (2) | green | green | **red 2** | red 2 | red 2 | red 2 |
| saves.smoke (1) | green | **red** | green | red | red | red |

None of the 19 is red on the line. So each is cured here, or, for dailyLifeAtoms, held for a ruling.

## THE CAUSES

### 1. The line's point 124 meets the survey's pins: viabilityTruePage, 8 tests

**Cause.** The line's 52d8d175a (`pickKeyOf`) keys the desks' view-time draws on the town's `id`, where they had keyed on `_seed`.
The survey's S-B2 edge, S-B-4 ×3, U2-b ×3 and U3 cases were measured under the old key.

**Probe (CONFIRMED).** On the join, `pickKeyOf` was set to return its fallback (the old key):
- all eight pass;
- the only two reds are then the line's own point-124 re-pointed cases.

**The cure: each case is re-pointed to a town measured on the join under the id key.** The towns come from a scratch slot scan on the
join (C and V: thorp to town 0..149, city and metropolis 0..149, and thorp to village 150..599). Each case keeps its meaning:
- **EDGE:** C dp-thorp-19 → dp-thorp-13, the line's own pick for the same edge (K2-7). dp-hamlet-84's survival row moves
  ADEQUATE v2 → v3.
- **S-B-4:**
  - STRONG v14: dp-town-83 → dp-town-16;
  - COMFORTABLE v5: dp-village-39 → dp-village-141;
  - C3 v4: dp-thorp-106 → dp-thorp-0.
- **U2-b:** every MOVED row was re-measured with U2-b's three exclusions taken out (a scratch probe) and put back in.
  - C dp-thorp-10 draws v2 either way, so it leaves the case for C dp-thorp-18 (v5 → v6).
  - C dp-thorp-5: v7 → v6.
  - V dp-thorp-39: v7 → v4.
  - V dp-thorp-11: v5 → v4.
- **U3:** V dp-thorp-88 → V dp-thorp-311.
  - Under the id key, STRUGGLING v5 prints on no owing town of the 1,800.
  - dp-thorp-311 is the first owing V thorp past them that prints it.
  - C dp-thorp-122 holds.

The file is 64 of 64 on the join.

### 2. The survey's U2 and U3 meet the line's re-keyed rows: corpusEcoTailGuards, 2 tests

**Cause.** Two of the line's point-124 rows record what the desk now draws.
- **STRUGGLING at r2r-thorp-17.** The survey's U3 (8c92dc617) makes v5 NEED `place debt`, and that thorp owes nothing.
- **PROSPEROUS at r2s-indebted-city-38.** The survey's U2 (4ff4979d7) makes v5 EXCLUDE `place debt`, and that city owes.

**Probe (CONFIRMED).** With the line's marks put back on those two lines in a scratch tree, the file is 137 of 137.

**The cure.** `prints` 5 → 2 and 5 → 6, re-keyed by cause. In both towns the cured words are still not drawn.

### 3. The survey's S-B2 against a guard that reads birth facts: tailCorpusDefGuards, 2 tests

This red was already on the survey's own lane (b232f0dfc), unseen there because that lane's proofs swept `tests/lint` alone.

**Cause.** S-B2 (4c0d73d1c) made Economic Survival STRONG v1 and v8 exclude `place debt`.
- The guard read each town through bare `factsOf`, the birth facts, where `place debt` is never answered.
- So it refused both lines in every town. No desk makes that draw: the Defense desk draws DS-DEF-2 through `factsAnswered`.

**The cure (code, not a pin).** The guard reads the facts the desk reads, `factsAnswered(town, {}).facts`. It is 73 of 73 on the join.

### 4. The survey's S-B2 fills the fixture's empty header: dossierPhoneFloorAllViews, 2 tests

This red was also on the survey's own lane (b232f0dfc).

**Cause.** The fixture city owes.
- The line's 122-B-2 unit 1 refused its header's C3 v1 and left the slot empty (prose 38 → 37).
- S-B2's debt line C3 v5 fills it again.

**Probe (CONFIRMED).** The line prints no header sentence; the join prints C3 v5.

**The cure.** Both baselines are re-recorded by the test's own instruction, the cause beside each figure:
- mobile Systems/Economics prose 37 → 38;
- desktop measured/sub14 43 → 44.

No token moved.

### 5. FINAL's own unrecorded pins, carried in: 4 tests, each red on FINAL 6c277c089 alone

| test | cause | re-recorded |
|---|---|---|
| composeStateProse | FINAL's S-D-Y2-b (034b34f99) appends DS-DEF-3 Very Safe v8 | variants 3191 → 3192 |
| lastVariety | the same v8, appended with nothing renumbered | a `LATER` count of 1 for Very Safe beside the seat's `ADDED` |
| stateProseKernel | the same v8 moves one pool from n=7 to n=8 | n=7 34 → 33, n=8 9 → 10 |
| saves.smoke | FINAL's S-D-Y1-e (6a62f9f4f) stamps `ownWords` at every save | the row's `publicProse` holds `ownWords: {}` |

### 6. FINAL's C8 against the daily-life law: dailyLifeAtoms (c), 1 test, HELD FOR A RULING

**The red.** FINAL's S-D-Y2-d (41473b219) makes six calm lines of `src/data/dailyLife/recentChanges.js` exclude `crime wave`, and C8
(`calm[7]`) NEED it. Rule (c) says no PUBLIC daily-life line may need or exclude a crime fact or a hideable house. A crime fact can
be veiled from a reader, so a public line that turns on it can tell a reader what is hidden.

**Not cured here.** This is no pin. It is FINAL's cure against a standing law, and the remedy is a choice:
- move those lines to an owner-only, dm-named table;
- withdraw S-D-Y2-d's crime atoms;
- or rule an exception, as K55's smugglers lines were ruled.

That choice is the chair's.
