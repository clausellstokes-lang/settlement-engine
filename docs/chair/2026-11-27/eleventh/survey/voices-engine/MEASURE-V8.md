# THE DELTA'S MEASURES (VOICES-ENGINE, second seat; 2026-11-29, at the code tip 88ea1646c / a22765492)

HOW MEASURED (CONFIRMED unless marked): the first seat's harness was lost with its container. This seat built a PLAN PROBE
in a scratch worktree (never committed): every row of rmeasure's `plan-C.json` and `plan-V.json` (900 each) born exactly as
rmeasure's `harness.jsx` births it (`birthConfig(row.config)`, `{ seed, customContent: {} }`), then planned
(`voicePlanOf(…, 'owner')`); a second pass rebuilds each card's draw as the plan draws it (as `voicesRulesHeld`'s `draws`).
Pages are NOT rendered: these are the plan's figures (every surface prints the plan's quotes: held by the slot tests). Run at
732fd8451 (A: the accepted "TIP?", before V-6), 9702397d0 (B: before V-8 (7)), 88ea1646c (T: the tip), and at the parents
and commits of the ruin filter and the liar's kind. Errors 0 on every run.

| | C | V |
|---|---|---|
| quotes A / B / T | 4,762 / 4,791 / 4,789 | 4,558 / 4,583 / 4,582 |
| cards `no-line`, every kind, A -> T (V-6) | 42 -> 0 | 34 -> 0 |
| seat crisis cards `no-line`, A -> T (of 56 / 46) | 25 -> 0 | 15 -> 0 |
| the fractured seat's quotes, A -> T | 0 -> 13 | 2 -> 12 |
| seat-secure .5's share of the secure seat's quotes, A -> T (target < 1 in 4) | 88 of 103 -> 8 of 103 | 63 of 79 -> 9 of 79 |
| the person kind's top line, A -> T | watch-ordinary.4 63 (5.2%) -> workshop-ordinary.2 38 (3.1% of 1,210) | watch-ordinary.4 72 (5.8%) -> 51 (4.1% of 1,234) |
| V-8 (7): quotes signed by a later tier while a first-tier person who could speak stood unspent, B -> T | 68 -> 0 | 58 -> 0 |
| V-8 (7): tabs with two quotes in one temper, B -> T | 349 -> 413 | 343 -> 397 |
| V-8 (7): moved B -> T (towns, quotes, speakers) | 63, 74, 74 | 53, 66, 66 |
| the ruin filter: moved 2cd405c57 -> 0beebcb4a | 0 | 0 |
| the liar's kind by catalogue id: moved 86bbe25c8 -> e4f0024b9 | 0 | 0 |
| liar quotes A / T | 314 / 314 | 243 / 243 |
| all moved A -> T (towns, quotes, speakers) | 243, 303, 152 | 195, 240, 120 |
- (7)'s cost, said: the tier first means a tab repeats a temper more often (349 -> 413 on C): ruling 9's variety now yields to
  the card's own people.
- V-8 (3): the floor's give-back was called 0 times on all 1,800 (both call sites; the floor entered C 47, V 72); removed;
  plans byte-identical on 1,800.
- V-6-b (ii) on all 900 C (the seat line added in the scratch worktree): 25 towns move, 54 speakers (25 seat cards), 0 outside
  a chain of mouths spent and tempers heard; the longest chain 3 links (dp-city-44).
- V-6-a: 43 cards (C 24, V 19), `V6A-FOR-A-WRITER.md` beside this.

## Sameness: the most-printed sentence (towns that print it)
- C, A: "The old hands look after the new recruits." 31 (and two more at 31). T: "More people join us every season." 32;
  "The older ones are proud of how keen the young ones are." 31; "Some in charge are watching us more closely lately." 31.
- V, A: "Not every weapon on the rack would last a real fight." 34. T: "The older ones are proud of how keen the young ones
  are." 28 (3.1%); "Those of us who ask questions get told to be quiet." 24.

## The sizes (a build of 88ea1646c, bytes; against the base 003fd3b07 built in a worktree)
| | base | tip | difference |
|---|---|---|---|
| first paint raw / gzip / Brotli | 1,196,447 / 381,473 / 320,262 | 1,196,443 / 381,468 / 320,373 | -4 / -5 / +111 |
| engine chunk | 937,247 | 937,247 | 0 |
| generation worker | 2,744,088 | 2,744,088 | 0 |
| PDF render worker | 3,150,639 | 3,151,973 | +1,334 (G1-5, unchanged since) |
| data-lazy | 2,028,350 | 2,028,350 | 0 (V-8 (8)) |
| voices-lines (new) | - | 134,796 | FOR THE OWNER's SIZE SIGNING |
| voicePlan (new) | - | 27,383 | |
`npm run build` 0. VERIFY_DIST=1: bootSmoke 9 + 2 skipped; voicesLinesChunk 3/3; voicesLinesLazy 4/4; pdfWorkerNoVoices 2/2;
engineChunkLazy 33/33; vendorPdfLazy the base's same four reds (the three first-paint budgets and the engine-chunk arm; run on
the base's own build too). The first paint's static closure is 8 chunks; worldState, voicePlan, voices-lines and data-lazy
are none of them.

## relationshipState (the chair's ask, CONFIRMED)
The import that pulls it into the plan's reach: `voicePlan.js -> cardsOf.js -> traditions/shownTraditions.js ->
traditions/genesis.js -> worldPulse/worldState.js -> warCoalitionLedger.js -> warCoalitionGraph.js -> relationshipState.js`
(the repository's import walker, `tests/helpers/routeClosure.js`). On the tip it rides inside `worldState-*.js` (22,656 ->
30,887 B); on the first paint: NO.
