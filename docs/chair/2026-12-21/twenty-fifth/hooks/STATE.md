# STATE: HOOKS 1 (lane/hooks-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f6)

Written 2026-12-21 06:14 UTC.

BUILT
- (a) MEASURE: sent to the chair by message. Features 28, dealt with replacement, 16 of 24 towns held one twice. Tells 30 and speech 30, already no repeat until used up. Hooks, 0 of 24 towns.
- (b) NO REPEAT INSIDE A TOWN: features only (the other three already held). src/generators/hookVariety.js keyedUnheld and dealtOnce; wired in npcGenerator.js generateNPCAppearance; the features set added to the four registries (npcGenerator.js, people/representatives.js, people/castPowers.js, domain/townEdit/addPerson.js). Test: tests/generators/featureNoRepeat.test.js. Proof on the 24: 8 towns letter for letter, 16 move in feature lines alone.
- (c) THE SHEET, part one (features, tells, speech): docs/chair/2026-12-21/twenty-fifth/hooks/NEW-LINES.md. NOT YET WIRED.

RED AND WHY
- tests/generators/hookThemeDraws.test.js pin:no-hook-is-lost (2123 for 2144): red on the base too, not this lane's.
- STORED REFERENCE TOWNS: not recorded again here. Not yet counted which stored files move by (b): owed.

NOT FOUND
- A die in Edit for the feature, the tell or the speech: none exists. The hook die has a road of its own and already refuses a line another person holds: left as it is.

NOT BUILT
- (c) wiring of the new lines; (c) part two, the hooks' stores; (d), which waits for the chair's ruling on (a).

FOR STRIKING
- none

TESTS RE-AIMED
- none

SIGNED BY THE SEAT
- none

RESUME PLAN
1. Read the seating message's units (a) to (d) in the chair's file and this STATE.
2. Count the stored reference files that go red by (b) (grep tests for stored towns; run by name) and list them here.
3. Wire the sheet's part one: append the new lines to NPC_FEATURES, MANNERISMS, SPEECH_PATTERNS in src/data/npcData.js (TIES 1 writes other parts of that file: touch those three arrays alone). The census ledgers under scripts/census name these stores row by row (see tests/generators/faultsTools.test.js): move them with the rows.
4. Write the sheet's part two: the hook lists of NPC_FACTION_LOYALTY, most-dealt first (other, economy, government, criminal, military, magic, religious, small_settlement), each doubled; read each list whole and its truth readers (domain/coherence/hookTruth.js, hookThemes.js) first.
5. (d) only after the chair rules; a new case file under tests/security, red first, with a plant.
6. Push by: git push origin HEAD:refs/heads/lane/hooks-2026-12-21. No pull request.
