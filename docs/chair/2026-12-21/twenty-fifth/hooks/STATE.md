# STATE: HOOKS 1 (lane/hooks-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f6)

Written 2026-12-21 06:18 UTC.

BUILT
- (a) MEASURE: sent to the chair by message. Features 28, dealt with replacement, 16 of 24 towns held one twice. Tells 30 and speech 30, already no repeat until used up. Hooks, 0 of 24 towns.
- (b), pushed at 515c80a0. NO REPEAT INSIDE A TOWN: features only (the other three already held). src/generators/hookVariety.js keyedUnheld and dealtOnce; wired in npcGenerator.js generateNPCAppearance; the features set added to the four registries (npcGenerator.js, people/representatives.js, people/castPowers.js, domain/townEdit/addPerson.js). Test: tests/generators/featureNoRepeat.test.js. Proof on the 24: 8 towns letter for letter, 16 move in feature lines alone.
- (c) THE SHEET, part one (features, tells, speech): docs/chair/2026-12-21/twenty-fifth/hooks/NEW-LINES.md (pushed at bafc0bef). WIRED: NPC_FEATURES 28 to 56, MANNERISMS 30 to 60, SPEECH_PATTERNS 30 to 60 in src/data/npcData.js, and their three ledgers under docs/census/declarations (rows and the line count). On the 24 towns after it: a feature, a tell or a speech stands twice only past the store's size (cities and metropolises of 57 people and more).

RED AND WHY
- tests/generators/hookThemeDraws.test.js pin:no-hook-is-lost (2123 for 2144): red on the base too, not this lane's.
- tests/lint/boundCardLinesReaders.walker.test.js (names src/domain/townEdit/personAttribute.js) and tests/lint/oneSpelling.walker.test.js (3 cases): red on the base too, not this lane's.
- docs census check (node scripts/census/census4-validate-ledger.mjs) exits 1 on crisisCast.CAST_REASONS rows, on the base too; the three stores' rows pass (60, 56, 60).
- STORED REFERENCE TOWNS: none recorded again here. NOT COUNTED YET, owed: (b) moves the feature line of any stored town that held one twice; (c) moves every stored person's feature, tell and speech (a pick lands by the store's size). The edge bundle (supabase/functions/_shared/engineBundle.js) is not rebuilt and still holds the old stores.

NOT FOUND
- A die in Edit for the feature, the tell or the speech: none exists. The hook die has a road of its own and already refuses a line another person holds: left as it is.

NOT BUILT
- (c) part two, the hooks' stores; (d), which waits for the chair's ruling on (a).

FOR STRIKING
- none

TESTS RE-AIMED
- none

SIGNED BY THE SEAT
- none

RESUME PLAN
1. Read the seating message's units (a) to (d) in the chair's file and this STATE.
2. Count the stored reference files that go red by (b) (grep tests for stored towns; run by name) and list them here.
3. Part one is wired. A line the owner strikes on the sheet: take it out of its array in src/data/npcData.js and its ledger row under docs/census/declarations (renumber the ids after it, lower pool.lines). TIES 1 writes other parts of npcData.js: touch the named arrays alone.
4. Write the sheet's part two: the hook lists of NPC_FACTION_LOYALTY, most-dealt first (other, economy, government, criminal, military, magic, religious, small_settlement), each doubled; read each list whole and its truth readers (domain/coherence/hookTruth.js, hookThemes.js) first. A new hook line goes into its list in npcData.js and a row into docs/census/declarations/npcData.NPC_FACTION_LOYALTY.json.
5. (d) only after the chair rules; a new case file under tests/security, red first, with a plant.
6. Push by: git push origin HEAD:refs/heads/lane/hooks-2026-12-21. No pull request.
