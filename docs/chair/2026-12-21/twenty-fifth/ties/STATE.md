# TIES 1: STATE (lane/ties-2026-12-21, cut from lane/fifth-join-2026-12-13 at b81a15f60)

Written 2026-12-21 07:15 UTC.

## BUILT, BY SHA
- (a) MEASURE: sent to the chair by message (24 towns, 692 ties, 22 quarrels). No file.
- (b) THE SHEET: 1e60230e, docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md.
- (c) THE CAP AND THE NO-TWICE RULE: d9198110 (src/generators/people/ties.js, src/generators/power/conflicts.js,
  tests/generators/people/tieKindCap.test.js, tests/generators/conflictNoTwice.test.js).
- (c) proof on the owner's 24 towns and 12 probes (ties-probe-town-1..6, ties-probe-city-1..6): 20 towns inside
  the rule on the base are forged letter for letter (the whole record's hash); the 16 outside it move, and all 36
  stand inside the rule after.

- (d) UPDATE ROWS U1 to U8 and U10: 3f7b2ea8 (src/data/npcData.js, src/data/tensionCauses.js and their pins).
- (d) CAUSES C1 to C40: 73db64ed (src/generators/power/conflictIssues.js; 44 causes are 84). The 24 towns still stand
  inside both rules after it.

## NOT BUILT YET
- (d) U9 (a stored, matched word: left letter for letter, the chair to rule).
- (d) kinds K1 to K9 and the security case for K8 and K9: NOT WIRED. No kind's line is in the store yet.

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
- tests/generators/conflictRulingIssue.test.js (4b629882, the file alone): the witness rr2s-town-calm-rand-1 (the Military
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

## RESUME PLAN
1. Done and pushed: (a), (b), (c), (d) update rows but U9, (d) the forty causes. Left: the nine kinds, all of them.
2. Read NEW-LINES.md parts A and B whole: the lines, the fact each kind is read from, who is named first.
3. Lines: a new data file beside src/data/people/handlerTieLines.js, wrapped by pairProse in src/data/npcData.js and
   joined INTO STRESS_ECONOMIC_EFFECTS (archetypeKeyOf, the hook-theme walker and the pool ids read that table).
4. Dealing: after tieArchetype in src/generators/people/ties.js (first pass), widen by key
   (fnv1a32 of seed, pair, "kind") among the rolled kind and its new kinds whose fact holds; part A has the table.
5. Order: where a kind names one card first, write it so by REVERSED_TIE as the mentor tie is written elder first
   (src/generators/power/relationshipArchetypes.js, the block that reads archetype.type === 'mentor_student').
6. Teach per kind, in its commit: THEME_OF_REL_ARCHETYPE (src/domain/hookThemes.js), TIE_TEMPER if warm or cold,
   CAP_REPICK_KEYS (ties.js) only for a kind any pair can hold, docs/census/declarations ledger, the registers a
   walker names. The type word is a STANDING one, so pages, the dossier and the hiding need nothing.
7. K8 (debtor_creditor) and K9 (political) are of the hidden class by their type word: red first, a NEW case file
   under tests/security, a plant on a scratch copy; change no standing file there.
8. Each kind moves towns: prove the 24 seeds owner-typical-<tier>-<1..4> stay inside both rules; re-aim a moved
   witness town in a commit of its own; record no stored town again.
9. Tests by name through sh scripts/gate-tail.sh; base reds are listed above, do not chase them.
10. Push by git push origin HEAD:refs/heads/lane/ties-2026-12-21; one line to the chair; no pull request.
