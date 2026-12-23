# RUN 25, STATE

## REPORT

1. Of the 29 files and 38 red cases, 28 files are green here and ONE CASE STAYS RED: simulation/tierInertiaEnvelope, a floor a rule keeps
   (81 of 120, floor 93). It needs a ruling: FOR THE CHAIR, 1.
2. The two browser cases of e2e/search-results-as-page.spec.js are green; the whole file, four of four, run in the browser here.
3. Four faults of the site found and cured, a commit each: the form foretold a name of another people (F1); names bare on the Overview (F2) and
   on the Defence page (F3); a suggested line without words on the developer page (F4).
4. No question softened, no floor or bar moved, no test skipped. Each new seed is the lowest of its family that shows the case.
5. ui/dossierRailLive F5 was red on GitHub alone, from a waiting write: shown both ways here with a wait put in; GitHub's own run is not yet seen.
6. One record taken again by its own door: ui/dossierHouseTwins, ten towns, no miss.
7. Type ratchet 167 of 167, lint without an error. 36 more files that name what I changed: the reds among them are all on GitHub's list already.
8. Nothing of a forged settlement changed; no bundle committed; no pull request.

## FINDINGS

1. F1. The name on the form was of another people than the settlement. Seeds: any birth whose culture is left to chance. Since d4c98b156a the
   forge draws one tradition of thirteen (src/generators/steps/resolveConfig.js, cultureLeftToChance), and the form still foretold it from the
   eleven, so a name drawn on the form could be of a tradition that the settlement did not have, and the two newer traditions were never drawn.
   Written by src/lib/formName.js, traditionRolled and drawFormName. Smallest cure: read the draw as the forge reads it. CURED (below).
2. F2. The Overview named the sides of a tension bare, where the History page links the same names. Seed links-village: "Merchants who trade with
   the partner"; links-city: "Nobility". Written by src/components/new/tabs/OverviewTab.jsx (the line "Sides"). CURED (below).
3. F3. The Defence page named the gang bare. Seeds links-own and links-crisis: "Street gang activity", though the Street gang stands on the
   Institutions page. Written by src/components/new/tabs/DefenseTab.jsx (the heads of the crimes). CURED (below).
4. F4. The developer page could not name a suggested line. Where a place is short of a named good, the tension reads "A critical resource,
   timber, is running short ..."; that sentence was in no table of src/lib/suggestionWords.js, so its code stood without words (16 of 300 lines
   of the sixty settlements of tests/lib/suggestionWords.test.js, 9 before the tuning). Smallest cure: the two sentences with every good that a
   place can be short of, read through the page's own reader. CURED (below). The floor of 0.96 stands; the measure is 300 of 300.

## RE-KEYED

Cause of all, unless said: 3d53e4737e (what stands where): other houses stand, and what hangs on them moves.

1. tests/store/pairSave.test.js: pool-0 to pool-89.
2. tests/store/locksEngine.test.js: pins-store-regen-1 (person 5) to pins-store-regen-2 (person 21).
3. tests/store/pinnedNpcRegenRemap.test.js: pins-store-regen-5 (person 11) to pins-store-regen-0 (person 8).
4. tests/store/npcStateRegenRebind.test.js, two cases: the same two.
5. tests/store/powerRenameAiCopyOnce.test.js (b): dp-hamlet-0 to dp-hamlet-6; (a) keeps dp-hamlet-0.
6. tests/store/powerRenameAiCopySecondTarget.test.js: dp-town-14 to dp-town-4.
7. tests/store/powerRenameGuardCarried.test.jsx, 124e-14: dp-town-10 to dp-town-31.
8. tests/store/powerRenameGuardKeys.test.jsx (3): dp-town-2 to dp-town-3.
9. tests/store/powerRenameNameWhole.test.jsx (b): dp-hamlet-2 to dp-hamlet-56.
10. tests/joins/cascade.test.js: cascade-join-3 to cascade-join-0.
11. tests/edgeFunctions/governmentNamesEdgeSrc127.test.js: dp-town-26 to dp-town-13; dp-city-20 stands.
12. tests/ui/chainCardNoHouse.test.jsx: r2r-hamlet-40 to r2r-hamlet-14.
13. tests/ui/shareSheetClosesServed.pglite.test.jsx: the second hidden holder to the first of its family; the crime seat stands.
14. tests/ui/townBacksProjection.test.js: ts5-village-0 to ts5-village-2, ts5-town-0 to ts5-town-5; ts5-city-0 stands, its figures read again.

Figures read again on the same seed:

15. tests/generation.test.js, village_riverside_river: powers 4 to 5, institutions 17 to 20, people 11 to 15.
16. tests/foundry/journalMarksCrisisRows.test.js: Gate tolls 5 to 4, Property rents 14 to 13, Grain sales 7 to 4, Market taxes 26 to 21, Toll
    revenue 15 to 10 (the last step by 967fc90e9b).
17. tests/ui/institutionsRollProves.test.jsx 73 to 71 institutions; tests/ui/peopleRollProves.test.jsx, two cases, 64 to 62 people;
    tests/ui/servicesBillProves.test.jsx 121 to 120 services: look-city.
18. tests/store/townRenameReachesCampaign.test.js: 33 to 29 lived lines (3d53e4737e to d4c98b156a).
19. tests/lib/instantWorld/mundaneRealmAcceptance.test.js and docs/DESIGN_REALM_MAGIC_TOGGLE.md: institutions 102 vs 105, powers 29 vs 30,
    services 123 vs 134, past events 16 vs 16 (3d53e4737e to d4c98b156a).
20. tests/ui/dossierHouseTwins.base.json, by its own door: ten towns, was nine; no miss of any kind on any of them (two towns had one).
21. tests/ui/hamperInstitutionWord.test.jsx: the sums of the two bundles made at dcd030c25c.
22. tests/ui/townRumoursPage.test.jsx: the two sides compared in one printed form; no seed changed.
23. tests/ui/dossierRailLive.test.jsx, F5: red on GitHub alone. The file says that the counter's waiting write is dropped after each case and brings
    in the call for it, and the call was never written; on a slow machine the case before wrote inside this one. Shown with a wait of 1.3 seconds
    put in: red without the call, in GitHub's own words, green with it.

In the browser:

24. e2e/search-results-as-page.spec.js, "a person drawn by the name alone", at 1440 and at 390: search-look-8 to search-look-1. The site is right:
    the results stand in the record's order (src/domain/dossier/dossierSearch.js) and the People page A to Z, and -8's later one is its page's first.

## CURED ON THE SITE

1. F1: src/lib/formName.js (red before: tests/lib/formName.test.js, "letter for letter").
2. F2: src/components/new/tabs/OverviewTab.jsx (red before: tests/ui/everyNameIsALink.test.jsx).
3. F3: src/components/new/tabs/DefenseTab.jsx (red before: the same file).
4. F4: src/lib/suggestionWords.js (red before: tests/lib/suggestionWords.test.js).

## FOR THE CHAIR

1. tests/simulation/tierInertiaEnvelope.test.js, "the low rung responds to matched stressors": 81 of 120 villages against a floor of 93. THE
   CASE STAYS RED; the floor is not moved. Measured with the file's own trial on 400 villages: 354 before the tuning, 318 at 3d53e4737e (what
   stands where), 270 at d2c40b09df (safe or dangerous), 271 today (0.6775). By the manifest's own derivation (alpha 0.001) that rate gives a
   floor of 64, which still stands above the town's ceiling of 59, so the order village, town, city holds. The other arms today, of 400: town
   80 matched, 382 acute, 80 calm; city 3, 159, 41; village acute 398, calm 77. A ruling is needed: the floor to 64, or the figures looked at.
2. The realm with no magic sells fewer services against its twin than before: 123 to 134 (0.918, was 0.960). The bar is 0.75.
3. Names still bare on pages that tests/ui/everyNameIsALink.test.jsx does not count: "Gentry families with local land" on the Power page
   (src/generators/power/rulingStructure.js:539 writes the label), "Arcane defence" and "Arcane provision" on the Defence and Economics pages.
   No institution or power of the place has just that name; a ruling would say whether they are names.
4. The sides of a tension stand A to Z on the History page and in the record's order on the Overview (src/components/new/tabs/OverviewTab.jsx,
   "Sides"). Seen beside F2 and not changed.

## LEFT

1. No file of the list was left to the DIAL lanes: DIAL 5's STATE names none of them under RE-AIMED but reports two as seen red (generation and
   tierInertiaEnvelope); DIAL 7 changes none and has no STATE yet; DIAL 6 has no lane yet.
2. Red on GitHub's list, seen and not mine: security/ownWordsStamp, dmEditDefenseCopyByName, oldRosterShapeOnPlayersPage, verySafeLineFloor;
   components/formSaysWhatForgeDoes; generators/powerEconomyFreshness; lint/writerReach.walker.
