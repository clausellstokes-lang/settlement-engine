# STATE: HOOKS 1 (lane/hooks-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f6)

Written 2026-12-21 06:41 UTC.

BUILT
- (a) MEASURE: sent to the chair by message. Features 28, dealt with replacement, 16 of 24 towns held one twice. Tells 30 and speech 30, already no repeat until used up. Hooks, 0 of 24 towns.
- (b), pushed at 515c80a0. NO REPEAT INSIDE A TOWN: features only (the other three already held). src/generators/hookVariety.js keyedUnheld and dealtOnce; wired in npcGenerator.js generateNPCAppearance; the features set added to the four registries (npcGenerator.js, people/representatives.js, people/castPowers.js, domain/townEdit/addPerson.js). Test: tests/generators/featureNoRepeat.test.js. Proof on the 24: 8 towns letter for letter, 16 move in feature lines alone.
- (c) THE SHEET, part one (features, tells, speech): docs/chair/2026-12-21/twenty-fifth/hooks/NEW-LINES.md (pushed at bafc0bef). WIRED: NPC_FEATURES 28 to 56, MANNERISMS 30 to 60, SPEECH_PATTERNS 30 to 60 in src/data/npcData.js, and their three ledgers under docs/census/declarations (rows and the line count). On the 24 towns after it: a feature, a tell or a speech stands twice only past the store's size (cities and metropolises of 57 people and more).
- (c) part two, FIRST TWO LISTS: the sheet at 6c30ccfa (other 40 new, economy 24 new, each with its beat). WIRED IN THE TIP COMMIT ALONE (src/data/npcData.js NPC_FACTION_LOYALTY.other 80, .economy 48; src/domain/hookThemes.js one row a line). Every new line passes hookTruthViolations on the 24 towns (0 refusals). THE COMMIT BELOW THE TIP'S WIRING (6c30ccfa) IS GREEN BY NAME; the wiring commit carries the reds listed next.

RED AND WHY
- BY THE WIRING OF THE TWO HOOK LISTS (a roll lands by the list's size, so a seed's pinned line moves), each to be re-aimed, none re-aimed yet: tests/generators/faultsPeople.test.js (NEGATIVE C5328, C5358); tests/generators/loyaltyHooksRead.test.js (r2r-town-1 keeps the merchant hook); tests/generators/tailTies4Batch1.test.js (INSTEAD, KEEP); tests/generators/tailTiesBatch2.test.js (INSTEAD, KEEP); tests/generators/terrainPoolsHookLines.test.js (soak1k-921); tests/domain/facts/finalRecordCensus.test.js (NOT VACUOUS); tests/lint/poolDominance.walker.test.js (the list's ceilings now sit loose: top1 0.15 over 0.1070, top5 0.3109 over 0.2307; the register is scripts/census/pool-dominance.register.json). A base run of these seven files was started to confirm each is green on the base; its end was not read before this push.
- tests/lint/samenessHideable.walker.test.js TOTALITY (src/data/rumors/rumorLines.js RUMOR_LINES unregistered): red on the base too, not this lane's.
- tests/generators/hookThemeDraws.test.js pin:no-hook-is-lost (2123 for 2144): red on the base too, not this lane's.
- tests/lint/boundCardLinesReaders.walker.test.js (names src/domain/townEdit/personAttribute.js) and tests/lint/oneSpelling.walker.test.js (3 cases): red on the base too, not this lane's.
- docs census check (node scripts/census/census4-validate-ledger.mjs) exits 1 on crisisCast.CAST_REASONS rows, on the base too; the three stores' rows pass (60, 56, 60).
- STORED REFERENCE TOWNS: none recorded again here. NOT COUNTED YET, owed: (b) moves the feature line of any stored town that held one twice; (c) moves every stored person's feature, tell and speech (a pick lands by the store's size). The edge bundle (supabase/functions/_shared/engineBundle.js) is not rebuilt and still holds the old stores.

NOT FOUND
- A die in Edit for the feature, the tell or the speech: none exists. The hook die has a road of its own and already refuses a line another person holds: left as it is.

NOT BUILT
- (c) part two for government, criminal, military, magic, religious, small_settlement and the by-title lists (data/personHooksByTitle.js); (d), which waits for the chair's ruling on (a).

FOR STRIKING
- none

TESTS RE-AIMED
- none

SIGNED BY THE SEAT
- none

RESUME PLAN
1. Read the seating message's units (a) to (d) in the chair's file, the chair's common page, and this STATE.
2. Run the seven files named under RED on the base (b81a15f6) and on the tip; re-aim each pin the wiring moved (a seed's pinned line: find the line the seed now draws or a seed that still shows the case), each figure in a commit of its own, listed here.
3. A line the owner strikes on the sheet: take it out of its array in src/data/npcData.js; for a feature, tell or speech also its ledger row under docs/census/declarations (renumber ids, lower pool.lines); for a hook also its row in src/domain/hookThemes.js. TIES 1 writes other parts of npcData.js: touch the named arrays alone.
4. Sheet part two goes on: government, criminal, military, magic, religious, small_settlement, each doubled, sheet first. Read the list whole and src/domain/coherence/hookTruth.js; each new line needs a beat row in hookThemes.js (tests/lint/hookThemeTotality.walker.test.js). A line that presumes a fact is declared in the list's own form ({ text, needs } or excludes).
5. Count the stored reference files that move by (b) and (c); list them here; record none.
6. (d) only after the chair rules on the measure; a new case file under tests/security, red first, with a plant.
7. Push by: git push origin HEAD:refs/heads/lane/hooks-2026-12-21. No pull request, ever.
