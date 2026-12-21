# STATE: HOOKS 1 (lane/hooks-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f6)

Written 2026-12-21 08:41 UTC.

BUILT
- (a) MEASURE: sent to the chair by message. Features 28, dealt with replacement, 16 of 24 towns held one twice. Tells 30 and speech 30, already no repeat until used up. Hooks, 0 of 24 towns.
- (b), pushed at 515c80a0. NO REPEAT INSIDE A TOWN: features only (the other three already held). src/generators/hookVariety.js keyedUnheld and dealtOnce; wired in npcGenerator.js generateNPCAppearance; the features set added to the four registries (npcGenerator.js, people/representatives.js, people/castPowers.js, domain/townEdit/addPerson.js). Test: tests/generators/featureNoRepeat.test.js. Proof on the 24: 8 towns letter for letter, 16 move in feature lines alone.
- (c) THE SHEET, part one (features, tells, speech): docs/chair/2026-12-21/twenty-fifth/hooks/NEW-LINES.md (pushed at bafc0bef). WIRED: NPC_FEATURES 28 to 56, MANNERISMS 30 to 60, SPEECH_PATTERNS 30 to 60 in src/data/npcData.js, and their three ledgers under docs/census/declarations (rows and the line count). On the 24 towns after it: a feature, a tell or a speech stands twice only past the store's size (cities and metropolises of 57 people and more).
- (c) part two, FIRST TWO LISTS: the sheet at 6c30ccfa (other 40 new, economy 24 new, each with its beat). WIRED IN THE TIP COMMIT ALONE (src/data/npcData.js NPC_FACTION_LOYALTY.other 80, .economy 48; src/domain/hookThemes.js one row a line). Every new line passes hookTruthViolations on the 24 towns (0 refusals). The two reds listed under RED stand from 49b15c19 on.
- (c) part two, the six other lists: on the sheet and WIRED (833c9c0d government 48; f82a113e criminal 36, military 48, magic 16, religious 36, small_settlement 36). All eight lists of NPC_FACTION_LOYALTY are doubled: 174 lines to 348. Every new line passes hookTruthViolations on the 24 towns. A new military or religious line presumes the command or the office (it is not named in the TRUE_OF_ANY_HOLDER sets), so it is refused to a holder outside its list, as the list's old lines are.
- On the 24 towns at the tip: no hook twice in any town; a feature, tell or speech twice only past its store's size; the by-title lists now feed no one (no list runs dry).
- THE SECOND SHEET, NOT WIRED (03b37d0e, 142f9165): features +34, tells +30, speech +30, each store to ninety; the other hook list +40 to 120.
- AGAINST THE CHAIR'S RULINGS, said to the chair: its messages of 06:20 to 06:53 UTC reached this seat in one batch after a4fb8652 was pushed. So the six lists after other and economy were wired though the chair had ruled no more wiring (833c9c0d, f82a113e), the stores stand doubled and not at ninety, and the re-aims are a file a commit, not one commit. Nothing was undone; the chair rules whether the six lists come out (plain revert commits, no force).
- RESUMED 08:32 UTC by the owner's word (build everything, no join planned). (a) THE SECOND SHEETS WIRED, each a commit of its own, droppable by revert: d0b36f92 features to 90, 8ed7351d tells to 90, dae4bd58 speech to 90, 56eb5fbc the other hook list to 120 (pushed at 56eb5fbc). On the 24 towns: NO feature, tell, speech or hook stands twice in any town. Re-aims after it in one commit, 31ba8539 (faultsPeople, tailTies4Batch1, tailTiesBatch2): the same lines, new witnesses; loyaltyHooksRead and terrainPoolsHookLines held.

RED AND WHY
- tests/domain/facts/finalRecordCensus.test.js, NOT VACUOUS: THIS LANE'S (green on the base), still red, the test not changed. Its fourth anchor, 'V:dp-town-107 hook: Three guards have gone missing', is a stored PERSON'S hook the record refuses; the town no longer draws it. SEARCHED: 270 births of dp-town-107's own config (dp-town, dp-city, dp-village, 200 to 289) hold no stored person's hook that the record refuses. The sample still holds two refused stored hooks of other stores: 'C:dp-hamlet-26 hook: Someone is sabotaging both guilds' (already an anchor) and 'V:dp-hamlet-106 hook: A journeyman denied mastership has proof the exam was rigged'. QUESTION FOR THE CHAIR, with the smallest answer proposed: re-aim the fourth anchor to 'V:dp-hamlet-106 hook: A journeyman denied mastership' (a plan-V stored hook the record refuses, as before; of the history store, not a person's). Not done without the chair's word, since the chair ruled it is not re-aimed to a looser thing.
- NOT CHECKED: whether a NOT row of tests/generators/tailTies4Batch1.test.js or tailTiesBatch2.test.js went vacuous (the line gone because the roll moved, not because the fact refuses it). Check: on the base, list which NOT rows printed the line before the fact's cure; on the tip, confirm the seed's roll still lands on the line when the declaration is taken off on a scratch copy.
- tests/lint/poolDominance.walker.test.js: GREEN by name (17 of 17) on the tightened row; see SIGNED, below.
- tests/lint/samenessHideable.walker.test.js TOTALITY (src/data/rumors/rumorLines.js RUMOR_LINES unregistered): red on the base too, not this lane's.
- tests/generators/hookThemeDraws.test.js pin:no-hook-is-lost (2123 for 2144): red on the base too, not this lane's.
- tests/lint/boundCardLinesReaders.walker.test.js (names src/domain/townEdit/personAttribute.js) and tests/lint/oneSpelling.walker.test.js (3 cases): red on the base too, not this lane's.
- docs census check (node scripts/census/census4-validate-ledger.mjs) exits 1 on crisisCast.CAST_REASONS rows, on the base too; the three stores' rows pass (60, 56, 60).
- STORED REFERENCE TOWNS: none recorded again here. NOT COUNTED YET, owed: (b) moves the feature line of any stored town that held one twice; (c) moves every stored person's feature, tell and speech (a pick lands by the store's size). The edge bundle (supabase/functions/_shared/engineBundle.js) is not rebuilt and still holds the old stores.

NOT FOUND
- A die in Edit for the feature, the tell or the speech: none exists. The hook die has a road of its own and already refuses a line another person holds: left as it is.

NOT BUILT
- The by-title lists (src/data/personHooksByTitle.js, 45 titles, 182 lines) are NOT doubled: they are dealt only when a list runs dry, and on the 24 towns they now feed no one. The chair rules whether they are owed.
- (d), which waits for the chair's ruling on (a).

FOR STRIKING
- none

TESTS RE-AIMED (each file in a commit of its own, twice: after the first two lists and after the last; the second pass is what stands. Cause for all: the hook lists doubled, a roll lands by a list's size)
- tests/generators/faultsPeople.test.js (275c305e, 8e51e0af): the castellan's line, old 'A business rival has offered them a partnership...', new 'An old customer has left them a debt in a will...'; the watch commander's, old 'A buyer has paid them in advance...', new 'Their name stands on a bond for a partner's venture...'. Both still a trade's line.
- tests/generators/tailTies4Batch1.test.js (932e8947, b6b57b18): INSTEAD witness r2r-metropolis-16 to r2r-metropolis-31 (a river town); KEEP lender witness r2r-town-31 to r2r-town-61.
- tests/generators/tailTiesBatch2.test.js (c241eea0, f2a86191): INSTEAD witness r2r-city-55 to r2r-city-3; KEEP witnesses: shipment r2r-city-1 to r2r-city-7; traveller and drinks to r2r-city-0; petition to r2r-city-7; captain to r2r-city-10; armoury to r2r-city-2; quarrel r2s-succession_void-hamlet-0 to -4.
- tests/generators/loyaltyHooksRead.test.js (1db0d448, c0c8f095): the market town's witness r2r-town-1 to r2r-town-5.
- tests/generators/terrainPoolsHookLines.test.js (c7c6b9f4, 5a511b13): the landlocked witness soak1k-33 to soak1k-17.
- NOT CHECKED: whether a NOT row of the two tailTies files went vacuous by the same move (the line gone for the roll's sake, not the fact's).

SIGNED, NAMED BY THE CHAIR (06:53 UTC: 'the dominance ceilings of the loyalty hooks' store move with the store's ordered growth')
- scripts/census/pool-dominance.register.json, the row ledger:npcData:NPC_FACTION_LOYALTY alone: top1 0.15 to 0.0288, top5 0.3109 to 0.1207, lines 40 to 80, the figures the tighten door wrote (the higher of its two corpora). The door also lowered 67 other rows; those were put back as they were, since the chair named this store alone.

RESUME PLAN (the chair's order of 06:36 UTC; this lane goes whole to the next account and has not joined)
0. Read the chair's seating message for HOOKS 1, its common page, the chair's rulings of 06:20 to 06:53 UTC on 2026-12-21 (ask the chair of the day for them), and this STATE. Ask first whether the six lists wired against the ruling stay.
1. THE SECOND SHEET TO NINETY: WIRED (see BUILT). A line the owner strikes leaves by one small commit: its array in src/data/npcData.js and its ledger row under docs/census/declarations (renumber ids, lower pool.lines); for a hook, its row in src/domain/hookThemes.js; then the five files under TESTS RE-AIMED by name.
2. THE HOOKS' LISTS AS RULED: other to 120 (wired); economy and government to 48 each (wired). Wired beyond the ruling: criminal 36, military 48, magic 16, religious 36, small_settlement 36. Not doubled: the by-title lists (src/data/personHooksByTitle.js, 45 titles, 182 lines), dealt only when a list runs dry. A new hook line needs its beat row in src/domain/hookThemes.js. Every wiring moves the seed witnesses: one pass of re-aims after the last wiring, over the five files under TESTS RE-AIMED, and the tighten door again for the loyalty row.
3. (c of 08:32) THE NAMED HOOK, NOT BUILT. THE DESIGN, ten lines:
   1. One hook in three: a key of the seed and the person's id picks it (no draw); a saved town is not touched.
   2. A new small store of lines with one slot, a person's or a power's; dealt by the same key; no line twice in a town.
   3. The target is read from the town's record: another person of the town or a power of the town; never a house; never invented.
   4. Stored as a goal is: the finished text in plotHooks and a target record beside it ({ kind: person or power, id }), and the un-named line the person would have held, kept beside it.
   5. Dealt at the coherence seam, where goals are dealt, after names, ranks and ties are final; the truth check reads the finished text.
   6. A rename reaches it by the road a goal's name travels: the person's hook joins the rename surfaces for person and power; the target's id moves as a goal's does.
   7. Hiding: the hook is served or withheld on every road exactly as a goal is; where the target is withheld from a reader, that reader is served the un-named line of point 4.
   8. The die in Edit deals an un-named line by its own road and clears the target record.
   9. The security class: a NEW case file under tests/security, red first, a plant on a scratch copy: a name a reader's page withholds is never printed in another person's hook, on any road.
   10. If point 7 cannot be made whole on a road, the named hook stays unwired for that reader's page, said plainly.
   ONE MEASURE WAS OWED BEFORE IT AND IS SENT (by message only, read not run; it should be run before the build).
4. STORED TOWNS THAT MOVE: not counted. (b) moves the feature of any stored town that held one twice; every larger store moves every stored person's feature, tell, speech and hook. The stored reference towns are recorded again ONCE, through the signed door, after hooks, ties and names are all wired; on no lane before.
5. THE EDGE BUNDLE (supabase/functions/_shared/engineBundle.js) still holds the old stores; it is not rebuilt on a lane.
6. PINS, in order: finalRecordCensus's sample town (RED AND WHY, first line); the tailTies NOT rows' vacuity check; then the re-aims of item 2.
7. Push by: git push origin HEAD:refs/heads/lane/hooks-2026-12-21. No pull request, ever.
