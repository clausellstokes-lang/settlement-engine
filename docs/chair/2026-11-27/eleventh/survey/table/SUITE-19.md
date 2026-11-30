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

**The cure.** First `prints` 5 → 2 and 5 → 6 (4d88c9e7c). Then, by the 00:32 ruling, each row was RE-POINTED BY MEANING
(1ef882366). In the old towns the cured line was not drawn even with its cure taken off (both mutants survived), so the rows no longer
held their cures. Each moved to the first census town where its mutant reds it:
- STRUGGLING: r2r-thorp-23, prints 1;
- PROSPEROUS: r2s-indebted-city-120, prints 2.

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

## AFTER THE TWELFTH CHAIR's RULING OF 00:32 UTC (A to E; it crossed the TIP a6d7f8368, committed at 00:25)

### A. Re-point by meaning, a mutant per case (CONFIRMED)

Each mutant ran in a scratch tree on its case alone (`-t`), and each leaf was restored and cmp-checked afterwards. Every case reds.

| case | the mutant | result |
|---|---|---|
| S-B2 EDGE (C dp-thorp-13) | MODERATE v1 gains `no nothing laid by` | red |
| S-B-4 STRONG v14 (dp-town-16) | v14 loses `place debt` | red |
| S-B-4 COMFORTABLE v5 (dp-village-141) | v5 loses `place debt` | red |
| S-B-4 C3 v4 (dp-thorp-0) | v4 loses `place debt` | red |
| U2-b v5 rows (C dp-thorp-18, V dp-thorp-11) | PROSPEROUS v5 loses `no nothing laid by` | red, 2 |
| U2-b v7 rows (C dp-thorp-5, V dp-thorp-39) | PROSPEROUS v7 loses `no nothing laid by` | red, 2 |
| U3 (V dp-thorp-311) | STRUGGLING v5 loses `place debt` | red |
| corpusEco STRUGGLING (r2r-thorp-23) | v6 loses `market` | red (it survived at r2r-thorp-17) |
| corpusEco PROSPEROUS (r2s-indebted-city-120) | v1 loses `no place debt` | red (it survived at r2s-indebted-city-38) |

### A, WIDENED (the chair's 00:55 UTC: 10 to 19): S-D U2's MOVED block, re-pointed by meaning

The survey reader found nine of these cases stayed green with their cure off. Under point 124's id key those towns no longer drew the
line at all, so `d !== line` held by itself.

**The method.** Each of the nine moved to a town where, under the join's key, the UNCURED line IS drawn. The towns came from a scan of
the 1,800 (C and V, every size, 0..149), once per line with its U2 cure taken off in a scratch tree:
- `no place debt`;
- also `no nothing laid by` where U2 excluded both (PROSPEROUS v1 and v3, WEALTHY v3).

Each mutant ran on its case alone in a scratch tree, and each leaf was restored and cmp-checked afterwards.

| case | the old town (did not bite) | the new town | the uncured line drawn there with the cure on / off | mutant |
|---|---|---|---|---|
| C1 v2 | C dp-thorp-113 | C dp-village-94 | C1 v1 / C1 v2 | red |
| C1 v7 | C dp-village-21 | C dp-thorp-17 | C1 v1 / C1 v7 | red |
| PROSPEROUS v1 | C dp-thorp-143 | C dp-thorp-5 | v6 / v1 | red |
| PROSPEROUS v3 | C dp-thorp-14 | C dp-thorp-17 | v4 / v3 | red |
| PROSPEROUS v3 (S-E-6) | C dp-village-94 (bites, kept) | the same | v6 / v3 | red |
| PROSPEROUS v5 | C dp-thorp-113 | C dp-village-94 | v6 / v5 | red |
| PROSPEROUS v7 | C dp-village-27 | C dp-village-94 | v6 / v7 | red |
| WEALTHY v1 | V dp-city-126 | V dp-metropolis-121 (the only town of the 1,800) | v5 / v1 | red |
| WEALTHY v3 | V dp-hamlet-130 | V dp-hamlet-118 | v4 / v3 | red |
| WEALTHY v3 | V dp-village-133 | V dp-village-138 | v4 / v3 | red |

With every cure on, the file is 64 of 64.

**corpusEcoTailGuards (ruling 4).** Each row's mutant takes off what now holds the line:
- for r2s-indebted-city-120, `no place debt` on v1, and the row's `why` names it;
- for r2r-thorp-23, `market` on v6.

### E, re-ruled (the chair's 01:50 UTC, recorded at chair 0a4477fce): the 01:10 atom line WITHDRAWN

The route d42556225 already does what 00:37 asked. The gate no longer reads `factsOf`'s getter, so pinning that getter guards nothing.
The line went in at 174ace3fa and is taken out again in its own commit. The source pin on the routing stays.

E's mutants on the tip, CONFIRMED (each in a scratch tree, restored and cmp-checked; the clean tree is 25 of 25):

| mutant | result | why |
|---|---|---|
| (b) `crimeWaveStands` reads a hideable field (needs `plotHooks`) | **red** (2) | the share and veiled plants |
| unrouted (`deriveRecentChanges` back to `factsFor`) | **red** (2) | the source pin; THE BINDING MUTANT |
| unrouted plus (c) | **red** (2) | the same; THE BINDING MUTANT |
| (c) alone (`factsOf`'s getter needs the coordinated hook) | green | harmless now: nothing on the route reads that getter |
| the floor reader does not strip (`crimeWaveStands(record)`) | green | the reader reads `type`, which is on the floor, so stripping changes nothing it reads |
| the floor reader does not strip, plus (b) | **red** (2) | a harmful pairing reds through the share and veiled plants |

### B. The phone floor, and the guard's refusals

- **The phone floor (272fe9b9c).** The note now gives the line's own text, "{settlement} earns a middling living, and what is left at
  the year's end goes to pay what it owes." (C3 v5). It is one line more, sub14 and sub12 hold in the mobile row, and no floor is
  broken.
- **tailCorpusDefGuards (READ FIRST).** STRONG v8 was refused WRONGLY, but by the guard, not the product. The guard read birth facts,
  where `place debt` is never answered. Read as the desk reads it (`factsAnswered`):
  - r2r-town-42 admits v1 and refuses v8 on food alone;
  - r2r-town-16 admits v8;
  - neither town owes.

  The harness cure (4d88c9e7c) went in before the ruling arrived, and it is reported to the chair to stand or be reverted.

### C. FINAL's pins

- **composeStateProse (5526b79da).** The mis-merge is named, and the body carries "count pins are re-measured after every merge, never
  merged".
- **lastVariety (f246bd1a7).** The vids-law case now also holds v8's declaration.
- **stateProseKernel.** The before and after rows are in its note (n=7 34 → 33, n=8 9 → 10).

### D. saves.smoke: inside the record JSON, not a column (PLAUSIBLE, read)

- `composePublicProse` returns `{ v, blocks, ownWords }` (publicProseCompose.js:172).
- The row builder writes it under the record: `data: withPublicProse(settlement, publicProse?.data)`, saves.js:696 (and :381, :769).
- So `ownWords` sits at `row.data.publicProse.ownWords`, and the row's columns are unchanged. No migration is needed. Only the mock's
  expectation was stale.

### E. dailyLifeAtoms: the audience's reader, routed and admitted alone (11b7cece3, narrowed by d42556225)

**The reader.** READER SURVEY JOIN pointed to it (00:37 UTC): `verySafeLineShown.js :: tensionFloorOf`. It strips each live tension to
`TENSION_IDENTITY`, which equals the veil's `CARD_KINDS.tension.floor` (held by `verySafeLineFloor.test.jsx`), and `isHideable` refuses
every one of those fields. It is exported now as `crimeWaveOnTheFloor(record)`, which is `crimeWaveStands` over that floor.

**The route (d42556225).** `dailyLife.js :: deriveRecentChanges` reads its facts through `withCrimeWaveOnTheFloor`: the `crimeWave` home
comes from the floor reader, and every other fact is read as `factsOf` reads it. This is byte-same today, because the wave was already
read off a tension's `type`, an identity field. Now the reading cannot rest on a hideable field.

**The test.** Rule 6's walker admits `crime wave` ONLY in `RECENT_CHANGES`, and ONLY while its computed proof holds:
- the floor equals the veil's and is unhideable;
- PLANT: a wave that rests on hideable fields alone (description, hook, lasting effect, but no `type`) is not seen;
- PLANT: a shown wave is seen on the record, on its projection, and on a share that hides all it may;
- the gate is routed.

Every other crime atom, and `crime wave` in any other pool, stays a fault, and a planted case holds all three.

**Red first.** The walker was red on FINAL's Y2-d lines. Three mutants, each red (2 failed):
- the floor without `type`;
- the gate unrouted;
- the reader resting on a hideable field.

Restored, it is 25 of 25.

**Proofs.** The 20 daily-life and Very Safe test files are each green alone. `typecheck:domain:strict` and `typecheck:ratchet` exit 0.
