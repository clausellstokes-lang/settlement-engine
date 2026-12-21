# STATE: HOOKS 1 (lane/hooks-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f6)

Written 2026-12-21 06:59 UTC.

BUILT
- (a) MEASURE: sent to the chair by message. Features 28, dealt with replacement, 16 of 24 towns held one twice. Tells 30 and speech 30, already no repeat until used up. Hooks, 0 of 24 towns.
- (b), pushed at 515c80a0. NO REPEAT INSIDE A TOWN: features only (the other three already held). src/generators/hookVariety.js keyedUnheld and dealtOnce; wired in npcGenerator.js generateNPCAppearance; the features set added to the four registries (npcGenerator.js, people/representatives.js, people/castPowers.js, domain/townEdit/addPerson.js). Test: tests/generators/featureNoRepeat.test.js. Proof on the 24: 8 towns letter for letter, 16 move in feature lines alone.
- (c) THE SHEET, part one (features, tells, speech): docs/chair/2026-12-21/twenty-fifth/hooks/NEW-LINES.md (pushed at bafc0bef). WIRED: NPC_FEATURES 28 to 56, MANNERISMS 30 to 60, SPEECH_PATTERNS 30 to 60 in src/data/npcData.js, and their three ledgers under docs/census/declarations (rows and the line count). On the 24 towns after it: a feature, a tell or a speech stands twice only past the store's size (cities and metropolises of 57 people and more).
- (c) part two, FIRST TWO LISTS: the sheet at 6c30ccfa (other 40 new, economy 24 new, each with its beat). WIRED IN THE TIP COMMIT ALONE (src/data/npcData.js NPC_FACTION_LOYALTY.other 80, .economy 48; src/domain/hookThemes.js one row a line). Every new line passes hookTruthViolations on the 24 towns (0 refusals). The two reds listed under RED stand from 49b15c19 on.
- (c) part two, the six other lists: on the sheet and WIRED (833c9c0d government 48; f82a113e criminal 36, military 48, magic 16, religious 36, small_settlement 36). All eight lists of NPC_FACTION_LOYALTY are doubled: 174 lines to 348. Every new line passes hookTruthViolations on the 24 towns. A new military or religious line presumes the command or the office (it is not named in the TRUE_OF_ANY_HOLDER sets), so it is refused to a holder outside its list, as the list's old lines are.
- On the 24 towns at the tip: no hook twice in any town; a feature, tell or speech twice only past its store's size; the by-title lists now feed no one (no list runs dry).
RED AND WHY
- BY THE WIRING OF THE HOOK LISTS (from 49b15c19; a roll lands by the list's size), two left, both green on the base:
  - tests/lint/poolDominance.walker.test.js, no ceiling sits loose: NPC_FACTION_LOYALTY top1 0.15 over its measure 0.1070, top5 0.3109 over 0.2307. The cure is the tighten door of scripts/census/pool-dominance.mjs, which is the chair's door: not run here.
  - tests/domain/facts/finalRecordCensus.test.js, NOT VACUOUS: the sample town V:dp-town-107 no longer stores the hook 'Three guards have gone missing' (the other three anchors hold). It needs another sample town that stores a hook the record refuses: not found yet.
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

SIGNED BY THE SEAT
- none

RESUME PLAN
1. Read the seating message's units (a) to (d) in the chair's file, the chair's common page, and this STATE.
2. The two reds under RED AND WHY: ask the chair for the tighten door on poolDominance; find a sample town for finalRecordCensus (its SAMPLE rows and plan ids are in the test's head).
3. A line the owner strikes on the sheet: take it out of its array in src/data/npcData.js; for a feature, tell or speech also its ledger row under docs/census/declarations (renumber ids, lower pool.lines); for a hook also its row in src/domain/hookThemes.js. A struck hook line moves seed witnesses: run the five files under TESTS RE-AIMED and re-aim the same way (a seed that still shows the case), each file in a commit of its own. TIES 1 writes other parts of npcData.js: touch the named arrays alone.
4. If the chair rules the by-title lists owed: sheet first, then src/data/personHooksByTitle.js.
5. Count the stored reference files that move by (b) and (c); list them here; record none.
6. (d) only after the chair rules on the measure; a new case file under tests/security, red first, with a plant.
7. Push by: git push origin HEAD:refs/heads/lane/hooks-2026-12-21. No pull request, ever.
