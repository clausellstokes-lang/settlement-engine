# TIES 1: STATE (lane/ties-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f60)

Written 2026-12-21 07:19 UTC.

## BUILT, BY SHA
- (a) MEASURE: sent to the chair by message (24 towns, 692 ties, 22 quarrels). No file.
- (b) THE SHEET: 1e60230e, docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md.
- (c) THE CAP AND THE NO-TWICE RULE: d9198110 (src/generators/people/ties.js, src/generators/power/conflicts.js,
  tests/generators/people/tieKindCap.test.js, tests/generators/conflictNoTwice.test.js).
- (c) proof on the owner's 24 towns and 12 probes (ties-probe-town-1..6, ties-probe-city-1..6): 20 towns inside
  the rule on the base are forged letter for letter (the whole record's hash); the 16 outside it move, and all 36
  stand inside the rule after.

- (d) UPDATE ROWS U1 to U8 and U10: 3f7b2ea8 (src/data/npcData.js, src/data/tensionCauses.js and their pins).
- (d) CAUSES C1 to C40: wired at 73db64ed and TAKEN OUT AGAIN by plain reverts (f02e4ac7 and the one before it), because
  the chair's ruling of 06:47 (the causes are not wired before the owner has had the sheet) reached this seat after
  they were pushed. To wire them again: git revert the two reverts. The store holds 44 causes at the tip.

## NOT BUILT YET
- (d) U9 (a stored, matched word: left letter for letter, the chair to rule).
- (d) kinds K1 to K9 and the security case for K8 and K9: NOT WIRED. No kind's line is in the store yet.
- THE ROOT (the chair's ruling of 06:13): the two forced tests giving way to the weighted table: NOT BUILT, and
  its proposal and shares are NOT on the sheet. The ruling reached this seat after the close.
- the forty causes: not wired at the tip (see above).

## RED AND WHY
- none of mine by name.
- RED ON THE BASE TOO (the same with the cap switched off), not mine, not chased: tests/domain/bar4PeopleKinds
  (KEEP r2r-village-41); tests/generators/bar3PeopleTies (r2r-hamlet-10, r2r-hamlet-3);
  tests/generators/blocLineSharedPower (B3 keep); tests/generators/tailTies2Batch1 (two T6 cases);
  tests/generators/tailTies4Batch2 (the reworded line); tests/generators/tailTiesBatch1 (T2 keep).

## STORED REFERENCE TOWNS
- (c) moves every stored town that held a kind of tie over its quarter or a cause twice. Not recorded again here.
- with (c) on: of the 114 test files that read a stored town, 23 are red (61 cases): build/engineBundleReplay,
  build/vendorPdfLazy, components/dossierPhoneFloorAllViews, domain/editWorldFactResources, domain/mergeLadderHeldKeys,
  domain/recordMerge, domain/townCartographyCalibration, domain/worldFactRederive, generators/generationForkCensus,
  generators/nameHeldThroughAssembly, generators/people/goalSentencesOnceInTown, generators/pipelinePinnedChoosers,
  generators/pipelinePinnedMode, generators/powerEconomyFreshness, generators/rosterFinalUnderHeldRoster,
  lint/proseWiringCensus.walker, lint/sovereigntyLightingContract.walker, property/dmLayerGoldenIsolation,
  property/dossierProseManifest, property/editCorpusRatchet, property/generatorGoldenMaster,
  property/generatorGoldenMasterLit, property/heraldKnowledgeDeskGolden.
- NOT SEPARATED from the base's own reds: the same 114 were not run on the base (about 20 minutes; RESUME PLAN 2).

## NOT FOUND
- none.

## FOR STRIKING
- see NEW-LINES.md part D (four lines).

## TESTS RE-AIMED
- (taken out again with the causes) tests/generators/conflictRulingIssue.test.js (4b629882, the file alone): the witness rr2s-town-calm-rand-1 (the Military
  Council and the Merchant Guilds) is now rr2s-town-calm-rand-169 (the Arcane Council and the Guard), with the cause's
  other own hook. Cause: the pool the pick reads is forty longer.
- with the update rows, in their commit: tests/generators/bar3People2Rows.test.js (the KEEP row of r2r-village-29: old
  "paid ... bail eleven years ago", new "once paid a fine that would have ruined ..."); tests/domain/tensionCauses.test.js
  (crime_wave digest de7d5b90d47f4378 to 5aeaeec5a4be932a, row U10); tests/lint/samenessHideable.houseReadings.json (three
  shas of the three shrine lines of U6, U7, U8); tests/lint/presumedThings.widened.register.json (the same three lines'
  text and hash); docs/census/declarations/npcData.STRESS_ECONOMIC_EFFECTS.json (the ledger text of U1 to U8).
- RED ON THE BASE TOO among the tests the causes name, not mine: architecture/powerKindNameReads (five files
  unlisted, none mine), lint/presumptionClasses.walker (two cases, no line of mine in them).
- RED ON THE BASE TOO among the tests these rows name, not mine: lint/presumedThings.walker (three cases),
  lint/oneSpelling.walker (three), lint/samenessHideable.walker (TOTALITY), domain/display/tensionCause (payCut),
  generators/bar3People2Rows (r2s-religious_conversion-village-0).
- tests/generators/bar3PeopleTies.test.js (e3ebd792, the file alone): the witness row r2r-village-0 (Mord Bjarnarson
  and Dag Magnusson) is now r2r-hamlet-161 (Obaid al-Amin and Zainab al-Amin); the witness row r2r-hamlet-36
  (Ghalia al-Jabbar and Ziyad al-Hassan) is now r2r-hamlet-183 (Hierotheos Comnenus and Theophanes Comnenus). Cause:
  the cap re-picks a tie in each old town; the claim (the vote line refused, its twin in the slot) is unchanged.

## CHOICES NOT BUILT
- a tenth kind, a courtship (the standing type word "lover" has no kind): not ordered, not built.

## RESUME PLAN (in the chair's order of 06:36)
1. THE ROOT, ruled 06:13, NOT BUILT: in computeRelTension (src/generators/power/relationshipArchetypes.js) a power
   gap of four or more forces mentor or debt, and one "pragmatic" card forces leverage; they are to LEAN, not force,
   and give way to the weighted table. Owed first: the proposal in plain words on the sheet with its shares over the
   24 towns beside today's (today's are in the measure: debt 19.5, mentor 16.9, leverage 15.6 per cent), then red
   first, then the proof (which towns move, which are letter for letter). The sheet's "widen" road (part A) stands
   beside it. THE CODE AT THE TIP HOLDS NEITHER: it holds the cap alone.
2. THE CAP of a quarter: built (d9198110, ties.js); its lines for striking are NEW-LINES.md part D.
3. THE QUARRELS' NO-TWICE GUARD: built (d9198110, conflicts.js).
4. THE UPDATE ROWS: U1 to U8 and U10 built with their pins (3f7b2ea8). U9 NOT built ("Labor control", a stored word
   that generalStateProse.js and three tests name): by the spelling rule it becomes "Labour control" with those pins.
5. PINS AND STORED LINES THAT MOVE: the re-aimed files are listed above. With the cap on, 23 of 114 stored-town test
   files are red (listed above), not separated from the base's own. The stored reference towns are recorded again
   ONCE, through the signed door, after hooks, ties and names are all wired; on no lane before.
6. EVERY NEW KIND rides one of the ten standing type words (a hidden kind is debtor_creditor or political); no
   database file is written.
7. WIRING THE CAUSES, when the owner has struck: revert the two reverts; then the 24-town check and
   tests/generators/conflictRulingIssue, conflictCast, conflictNoTwice by name.
8. WIRING THE KINDS: lines in a new file beside src/data/people/handlerTieLines.js, joined into
   STRESS_ECONOMIC_EFFECTS; teach THEME_OF_REL_ARCHETYPE (hookThemes.js), TIE_TEMPER, the ledger under
   docs/census/declarations; the first-named card by REVERSED_TIE as the mentor tie; each kind a commit of its own.
9. K8 and K9: red first, a NEW case file under tests/security, a plant on a scratch copy.
10. Tests by name through sh scripts/gate-tail.sh; push by the explicit refspec; no pull request.
