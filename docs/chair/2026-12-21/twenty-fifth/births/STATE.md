# BIRTHS: STATE (BIRTHS 1)

Seat: BIRTHS 1, a builder of the twenty-fifth chair (session_01FbPLbfh7dQQL1Kuspv9seL). Seating message:
`docs/chair/2026-12-21/twenty-fifth/seats/SEAT-BIRTHS-1.txt` on the record branch at `de6fc4f2`. Lane
`lane/births-2026-12-21`, cut from `lane/fifth-join-2026-12-13` at `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27).
ORDER: a town made from now on is born with the simpler base names in its record; units (a) to (f) of the seating
message, in order; then one line to the chair.

## (a) THE MEASURE (2026-12-21, on the base)
- WHERE A READER IS TAUGHT THE SIMPLER NAMES: `src/data/basePowerNames.js` (the closed list; `bornNameOf`, the readers'
  door; `basePowerNameAtBirth`; `oldNamesOf`; `isBasePower`), read by 19 files: `generators/power/factionCategories.js`,
  `factionStanding.js`, `stressFactions.js`, `governanceNarrative.js`, `rulerKin.js`, `conflicts.js`,
  `generators/people/mintTitles.js`, `generators/factionDynamics.js`, `npcGenerator.js`, `historyGenerator.js`,
  `historyTemplate.js`, `history/historyEventStrands.js`, `narrativeGenerator.js`, `density/applyDensityLaw.js`,
  `domain/factionArchetypes.js`, `domain/facts/guild.js`, `domain/facts/powerKind.js`,
  `domain/people/stressPowerFaces.js`, `domain/summary/settlementQuickGuide.js` (POWER LAW 5, `9727a6a7f`).
- WHERE A TOWN'S POWERS ARE NAMED AT ITS MAKING: `src/generators/power/rulingStructure.js :: generatePowerStructure`,
  eight literals ('Merchant Guilds', 'Manor Household', 'Landed Gentry', 'Noble Houses', 'Noble Families',
  'Religious Authorities', 'Craft Guilds', 'Arcane Orders') and the military row's declared label
  (`textOf(MILITARY_GUARD_LABEL)`, `data/factionLabelSiblings.js`: "Military/Guard" or its twin "Military Party").
  POWER LAW 5's held patch for them: `docs/chair/2026-12-19/twenty-fourth/power-law/POWER-LAW-5-BIRTHS-HELD.patch`
  (applies clean on the base).
- A STORED TOWN is never born again on a read: a rename is written by `domain/factionRename.js` alone; opening runs
  the migration chain and the normaliser, neither of which names a power.
- THE DOSSIER'S ONE SEARCH (`domain/dossier/dossierSearch.js`), probed on four seeded births: on the base an old town
  is NOT found by a simpler name ("Religion", "Mages", "Nobility", "Manor" find nothing); with the births patch a new
  town loses its common words ("craftsman" no longer finds the artisans' power in a city, "trader" no longer finds the
  merchants' power: their own words are "Craft guilds" and "Merchant guilds"). Unit (e) closes both.
- TESTS THAT NAME AN OLD NAME OR `rulingStructure`: 269 files outside `tests/security`; 3 under `tests/security`
  (`ledgerLeak`, `ledgerLeakCriminalIncome`, `gallerySanitizer.pglite`).

## RED ON THE BASE BEFORE ANYTHING WAS TOUCHED
(the 269 files run by name on `9dfdb81e`, 12:55 to 13:23 UTC)
- run: 269 files, 3,765 cases, 55 red in 30 files, one more a whole file (three workers; read from a file; each case by name in `BASE-RED.txt` beside this file, its non-ASCII letters written plain). By file, the count of red cases:
  - `tests/build/vendorPdfLazy.test.js` 2
  - `tests/components/bar2ServicesRows.test.jsx` 1
  - `tests/components/handlerNotCrossed.test.jsx` 2
  - `tests/components/tailDisplayCivicBatch2.test.jsx` 1
  - `tests/domain/governmentNameClassifiers127.test.js` 1
  - `tests/domain/mergeLadderHeldKeys.test.js` 4
  - `tests/domain/tonightOwnGoal.test.js` 1
  - `tests/domain/voices/voicePlan.test.js` 1
  - `tests/generators/bar3People2Rows.test.js` 1
  - `tests/generators/bar8People.test.js` 1
  - `tests/generators/blocLineSharedPower.test.js` 1
  - `tests/generators/conflictRelationsTwin.test.js` 1
  - `tests/generators/generationForkCensus.test.js` 2
  - `tests/generators/hookThemeDraws.test.js` 1
  - `tests/generators/people/npcConstraintPools.test.js` 1
  - `tests/generators/people/seatKeeperContender.test.js` 1
  - `tests/generators/pipelinePinnedChoosers.test.js` 2
  - `tests/generators/power/bar2PeoplePowers.test.js` 3
  - `tests/generators/powerEconomyFreshness.test.js` 2
  - `tests/generators/powerStructure.test.js` 2
  - `tests/generators/powersReadTheRosterP31.test.js` 2
  - `tests/joins/labelJoins.test.js` 1
  - `tests/lib/instantWorld/mundaneRealmAcceptance.test.js` 1
  - `tests/lint/newsHeadlineContract.walker.test.js` 1
  - `tests/lint/proseNumerics.test.js` 3
  - `tests/lint/proseWiringCensus.walker.test.js` 10
  - `tests/pdf/restoredSubsections.test.js` 1
  - `tests/property/editCorpusRatchet.test.js` 4
  - `tests/property/espionageDormancyFence.test.js` 1
  - `tests/property/generatorGoldenMaster.test.js` 1

## BUILT, by sha
- (b) RED FIRST, the cases (this commit; red on the base as named under RED AND WHY):
  - `tests/generators/basePowerNamesAtBirth.test.js` (POWER LAW 5's held case, taken whole): a born record holds no
    old base name, every new name is met with its old name's category, none twice. RED on the base (2 of 3).
  - `tests/domain/basePowerNamesBornBefore.test.js`: the four towns stored before, opened through the migration chain
    and the normaliser, keep every power's name and gain no new name; a maker's own name on a town stored before is
    kept (GREEN on the base, a guard); a maker's old base name on a town born now is kept (RED on the base: a town
    born now holds no "Religion").

- (c) THE BIRTH (this commit): `src/generators/power/rulingStructure.js`, POWER LAW 5's held patch whole: the eight
  literals write "Merchants", "Manor", "Gentry", "Nobility" (city and metropolis), "Religion", "Artisans", "Mages";
  the military row writes "Military" in place of the declared label (its table `data/factionLabelSiblings.js` untouched,
  for a town born before). The (b) cases and the two POWER LAW 5 cases green by name (22 of 22).

- (d) RE-AIMS, a commit a kind: `bae7ab54` kind N (41 files), `c0cb8214` kind S (14 files); listed below.
- (e) THE SEARCH, `503e920b`: `src/domain/dossier/dossierSearch.js`, a faction's search text carries its other base name
  (`baseNameTwinOf`: the simpler name for an old base name; the old name its readers read for a simpler one); its own line
  edited in place, the import at the file's end. Case file `tests/domain/dossier/basePowerNamesSearch.test.js` (27 cases):
  the four towns born before and eight births now, each base power found by its simpler name, and the merchants' and the
  artisans' powers by "trader", "tradesmen", "artisan", "craftsman", "craftsmen", "craftspeople". Red on the tip without
  the cure (8 cases), green with it. The tests that name the search run by name (22 files, five under `tests/security`,
  all green): red only `noLegacyFactionReaders.walker` (2) and `safetyReaderBytes` (1), both red on the base too (run
  on the base's own copy), and `personRenameGuardWide` K12-S32 (its premise, an edge holding a possessive form, is gone
  on the tip: D, the re-deal; it names no old name, so it was not in the 269).
- (f) `src/components/townPages/powersPageOpen.js`: `POWERS_PAGE_OPEN` false, untouched by this lane.

- (d) THE SAME 269 FILES ON THE TIP `72d66997` (13:34 to 14:04 UTC): 3,765 cases, 211 red; 156 NEW beside the base in 70
  files (each by name in `TIP-NEW-RED-72d66997.txt` beside this file); none of the base's reds went green. Being read
  one by one: a name pin (N), a sentence pin (S), a re-deal of the same seed (D), a reader or writer not taught (R).
- AFTER THE RE-AIMS, still red and NOT re-aimed (each to be read by the chair; the seat changes none of them):
  - D, THE RE-DEAL (the same seed deals other people, ties, quarrels and hooks: draws keyed on the power's name; POWER
    LAW 5 measured it): `bar6PowersCards` (the seat's high rival: the quarrel is now moderate); `conflictRulingIssue`
    (the hook); `faultsWatch` 8 NEGATIVE (the judge's tie); `seatHolderLines` u6t-city-4, u6t-town-22, u6p-village-3 (6),
    u6p-village-18 (a W line redrawn); `namesInSentences.walker` CN2 (two people named alike); `locksEngine` (npcs[18]);
    `handlerNotCrossed` (the handler re-dealt; the case's point holds by another person); `conflictRelationsTwin` x2;
    `generationForkCensus` A6 (external hash callers 54 to 56; the registry in src pins 54 too);
    `powersReadTheRosterP31` town-30, metropolis-15; `powerProseNameInSentences` fractured-metropolis-0;
    `mintedFaceUnderworld`; `seatNamedAsItSits`; `patronageStyledTitle`; `bar3PowersLines` C51168.
    PROPOSED SMALLEST ANSWER: each a figure moved by the owner's ordered rule, re-aimed by the chair's word to the
    tip's value in a commit of its own, or re-anchored on another seed; the seat holds them until told.
  - O, A WITNESS OF THE OLD LABEL IS NO LONGER BORN ("Military/Guard" and its twin, a multi-word base name): `tailCrisisK26`
    (4 seeds), `factionLabelSiblings` (d), `factionLabelClose` (d), `powerRenameWritesOnce`, `powerProseNameInSentences`
    (6), `powerRenameNeighbourCopy` (a), `powerRenameGuardCarried` (5, and one knock-on), `powerRenameGuardKeys` (2),
    `powerRenameBornTokens` dp-town-2, `placeNotTierGuilds` (2: its helper keeps only names with "guild").
    PROPOSED SMALLEST ANSWER: re-point each to a stored town that keeps the old label (the label stays readable for a town
    born before), or for `placeNotTierGuilds` read the name through `bornNameOf`; the chair's word.
  - O, A SCAN READS A SIMPLER NAME AS A COMMON WORD: `powerTextFinalRoster` (273, every one a substring of a longer name or
    a plain word: "Military Council", "Religion & Civic", "Mages' guild", "Merchants from distant regions"; no true miss
    found); `namesInSentences.walker` CN1 (37: "Military-grade work", the Merchants' own desc). PROPOSED: the scans match a
    power's name only as a whole name; the chair's word.
  - R, A READER NOT TAUGHT (found by the re-aim reading): `institutionLinkTabs` - a power named "Merchants" or "Artisans"
    no longer links its house on the Power tab (`domain/display/institutionProfile.js :: resolveInstitutionByName` matches
    the name word for word; "Merchant Guilds" found "Merchant guilds (15-40)"). PROPOSED SMALLEST CURE: retry with
    `bornNameOf(name)` where the name finds nothing. NOT BUILT (not in the order); the chair's word.
  - Found in source, no red case: `generators/power/rulerKin.js:65` lists the old noble names and not the new.
- WORDS THE NEW NAMES PRINT (not the seat's to change; told to the chair before, AB-6 point 3): "the Religion tells
  people", "the Religion controls", "more weight lies with Religion." / "with Military.", "Merchants gains", "Nobility is
  already at odds", "The Nobility still has its titles", "if it gives way, Military loses most"; a born "Military" is read
  as the twin that presumes no guard, so "the Guard" prints nowhere for a town born now, a watch or none.
- CHECKS THE DATA LEFT EMPTY (not edited, named): `tailCrisisBatch3` the row's gone words "Military/Guard loses most";
  `powerVerbAgreement` the /Guilds considers/ negative; `powerProseNameInSentences` the twin anchor now `includes('Military')`,
  which other names also hold.

## STILL RED, FOR A RULING (at `fab5e1d7`; each run by name, one worker)
1. `tests/data/factionLabelSiblings.test.js` :: (d) carried, not resolved: the power step prints the declared row's text.
   WHY: it calls the birth's power step and expects "Military/Guard"; the birth writes "Military" now, and a stored town
   has no power step. PROPOSED: the chair retires (d) as the pin of a birth the owner's order ended (a commit of its own).
2. `tests/generators/factionLabelClose.test.js` :: (d) soak1k-110 carries the twin and never the label. WHY: no birth holds
   the label or its twin now; re-running the close on a rebuilt town repeats case (a). PROPOSED: retire as 1.
3. `tests/domain/powerProseNameInSentences.test.js` :: r2r-town-39 (goal, quarrel, standing). WHY: these sentences are
   written at birth, so a town rebuilt as stored before still says "the Military"; no reader line names the Guard.
   PROPOSED: re-point to the stored fixture's frozen prose (`tests/fixtures/base-power-names/towns-born-before.json`
   holds "the Guard" in its town-1, city-0, metropolis-0), or leave red by name.
4. same file :: r2s-wartime-metropolis-1 (goal, quarrel, quarrel hook, standing (a war)). WHY and PROPOSED: as 3.
5. same file :: r2s-famine-village-1 (crisis note (a famine)). WHY: the stored town's crisis note is silent after the
   re-deal; none of 380 seeds tried (200 famine villages, 120 hamlets, 60 famine hamlets) has a crisis note naming the
   Military as the decider. PROPOSED: leave red by name until a witness is found, or retire with 3 and 4.

## TESTS RE-AIMED (file, old, new, cause: the births of `72d66997`, the owner's order of the simpler names)
- kind N, `bae7ab54`, each a power's old base name to the simpler name of the same power: catalogGuildTag,
  foundingWorldBones, journalPrintsTheTabsLeaf ("| Military/Guard |" to "| Military |"), claimsReadInHallForm,
  factionDescSiblings (3), powerDescClaimLabel, riverPortPowerNarrative (2), powerProseNameInSentences (the KEEP twin,
  "Military Party" to "Military"), religionLegitimacyFactionKey (2), roleHandOver127 (3), tailCrisisBatch7, tailCrisisBatch8
  (16), seatLawSavedTown (2), houseCrisisPeople (2; the minted id "npc_power_landed_gentry" to "npc_power_gentry", the
  slug of the name), arcaneAdvisoryNotOnHolder (3), faultsWatch 3, nobleLineNamesTheSeat, nobleFaces, claimRungReadsRoster,
  sovereignNoCrown, powerEconomyFreshness 875 (the keys; every value the same), seatHolderLines U6 (1), (9) and the finds
  of (2), (6), bar6PowersCards (3), standingAgainstFigure, standingSaysSeated, voicePlan V-9 (10), (14), voicesRulesHeld,
  crisisPage, powerRenameBornTokens (the own-name token), seatTable (4), (d), seatChainHolder (11; TAKER; one synthetic
  crown town keeps "Merchant Guilds" as a literal), census5cMilitiaReword, castMembersBeforeBase (2; counts the same),
  castPowers (the same towns, renamed), claimRungsCommanding, tailDisplayCivicBatch2 (the true chips; the cured chips'
  row town-16 was red on the base and stays red), powerRenameAiCopySecondTarget, powerRenameNeighbourCopy (b),
  powerRenameGuardCarried (the exact kinds; (6)'s find), powerRenameGuardKeys (2) 80-char, (5).
- kind S, `c0cb8214`, each a pinned sentence to the same line's new text: tailDisplayCivic3V1 (8), bar3People2Rows,
  conflictRulingIssue (the desc), tailPowers3Labels (2), relationLinesSayTheRecord (3), bar2ServicesRows SV4 (r2r-city-1
  pins "Military Military City Council", the Backs line's text, since the council's own name holds "Military"),
  powersReadTheRosterP31 (3 S, 3 N), standingReadsTheRivalItRead (3 N, the KEEP's sentence), tailExportsPdfBatch1 (2),
  tailCrisisBatch4 (6), bar2PeoplePowers hamlet-128, tailCrisisBatch3, powerVerbAgreement (2), townBacksProjection (3).
- d2 kind S, `db714b7c`: powerVerbAgreement ("; the Religion controls" to "; Religion controls"), tailDisplayCivic3V1
  village-50 ("the Military and the Religion" to "the Military and Religion"), relationLinesSayTheRecord and
  powersReadTheRosterP31 ("the Religion tells people" to "Religion tells people"), tailExportsPdfBatch1 12107 ("lies with
  Military." to "lies with the Military."), tailCrisisBatch4 (its helper prints through the PDF's door; "Merchants gains"
  to "The Merchants gain", "Nobility is" to "The Nobility is", "belongs to the Religion" to "belongs to Religion", "The
  Religion is suppressed" to "Religion is suppressed", "Military gains" to "The Military gains"), faithContenderWeight
  (the line door's own form), powerCardKeyStable (the rename round trip through `powerNameWithArticle`),
  headlinesStanding.walker (card lookup through the headline's door; the seat match takes the plural verb too,
  `governs?|holds? the seat`, so plural names are checked, not skipped).
- Re-aim reading done by three helper agents of this seat, each on its own files, each file run again alone; every
  diff read by the seat before commit.

## FOR STRIKING
- (e) the search gap closed with the smallest thing: OLD, a town born before is not found by "Religion", "Mages",
  "Nobility", "Manor"; and a town born now is not found by "trader" or "craftsman". NEW, both found (the other base
  name as search text, never shown).

## NOT FOUND
- a maker's own name for a base power set at birth: no birth path takes one (the maker's names are stored renames).

## NOT BUILT (CHOICES NOT BUILT)
- the cure of the untaught house link (RED AND WHY, R); re-anchoring the old-label witnesses; teaching the two scans a
  whole name; any wording of the new names.

## THE CHAIR'S RULINGS ON (d) (message queued 14:34 UTC), the work now in hand
- R: BUILD the house-link cure (`institutionProfile.js :: resolveInstitutionByName` retries with `bornNameOf`), red first;
  teach `rulerKin.js:65` the simpler names, a case added, red first.
- d2, THE WORDS: a born town's sentences as AB-5 gives: the roster's name with "the" ("the Merchants", "the Nobility",
  "the Military"); "Religion" with no article and a singular verb; a plural name with a plural verb ("the Merchants
  gain"). One table of the simpler names (article, number) read by each template naming a base power; a town stored
  before prints as today. Red first: powerVerbAgreement's empty negative re-aimed to the plural names. The three checks
  the data left empty each get a witness.
- D: YES. A figure pin moves to the tip's value; a property case is re-anchored on a seed that shows it. EXCEPT
  generationForkCensus A6: the two new external hash callers named and registered in the src registry (56), own commit.
- O old labels: re-point each to a town stored before (existing, or built inside the test as stored); placeNotTierGuilds
  reads through `bornNameOf`.
- O scans: whole-name matching, on condition a plant (a plain sentence naming an off-roster power by its simpler name)
  still reds each; STATE gives the false hits before and after.

## RESUME PLAN
1. Fetch `lane/births-2026-12-21`; read this file, the seating message, `COMMON-TWENTY-FIFTH.md`.
2. (a) to (f), R, d2 and the rulings on (d) are built. Held for the chair: the five reds under STILL RED, FOR A RULING.
   BUILT `2755b064` (d2 pools; red 10 of 16 before, 16 of 16 after, case file
   `tests/domain/display/basePowerPoolWords.test.js`; old names pinned as today; no pinned sentence moved, so no re-aim
   commit; the 77 files naming the two sources alike before and after; the door `withBornPowerLine` added to
   `data/people/powerSentenceName.js` since `generalStateProse.js` stood at its line ceiling). LEFT FOR A RULING: the old
   pool line "{town}'s rulers face a challenge from {name}, who want {pref}." reads "from Religion, who want" for a born
   singular name (kept as is so a stored town prints as today). WAS: d2's bare `{faction}` pools (`domain/display/stateProse/generalStateProse.js`,
   `domain/worldPulse/factionCompetition.js`) read `BASE_POWER_WORDS` (article, number) like every template naming a
   base power; red first (a born town's pool line, e.g. "Merchants holds", reds); a town stored before prints as today;
   a commit of its own.
   RULED 17:4x UTC ON THE FIVE REDS (no case retired; the owner's signing of 19:28:49 UTC 2026-12-20): 1 and 2 re-point to
   a town born before that carries the old label and its twin (the stored fixture, or a stored row the file reads), the
   check letter for letter, one commit for the two, a plant shows each still reds; if no stored town carries the shape,
   red by name and one line to the chair. 3 and 4 re-point to the stored fixture's frozen prose, every sentence kind
   kept (goal, quarrel, quarrel hook, standing), one commit, a plant. 5: search the stored fixtures for a famine note
   naming the deciding power; else a constructed witness in the case's own fixture through the crisis note's own writer
   (no hand-written sentence); else red by name with the search's extent, one line to the chair. Each kind its own commit.
   DONE ON THAT RULING: 1 and 2 `725b6a97` (factionLabelSiblings (d) reads the three stored towns carrying
   "Military/Guard"; factionLabelClose (d) reads stored village c24-village-0 carrying the twin; checks letter for
   letter; plants red). GAPS: no stored town carries the label WITHOUT a guard, so 1 covers the guard half only; a stored
   town has no birth ledger, so 2's presumption-findings check cannot fail there. 5 `ba85f0ba` (no stored crisis note in
   any fixture; a constructed witness in the case's own town read as stored, its pair's relation rows taken off, the note
   written by `crisisNoteFor` itself: "made by the Guard"; plants red). 3 AND 4 STAY RED BY NAME: the stored fixtures
   (base-power-names, 4 towns; legacy-saves people-car-v1, 66 towns) hold no goal, quarrel, quarrel hook or standing
   naming the Guard; only city-0's people headline does, which would drop every sentence kind the ruling keeps.
   RULED 17:5x UTC: 3 and 4 by a constructed witness through the birth's own writers. DONE: 3 `70cc9d20` (r2r-town-39 read
   as stored, its quarrel and hook by `generateConflicts`, goals by `dealGoals`, standings by `settleStandingToRoster`, on
   the witness's own stream; a goal, a quarrel and a standing each name the Guard; plants red). 4 STAYS RED BY NAME
   (r2s-wartime-metropolis-1): `generateConflicts` draws at most three pairs, ranked by crossing rival ties; the two pairs
   with "Military/Guard" rank fourth and fifth (1 tie each against 3, 2, 2), so no stream draws a quarrel naming the Guard
   (40 tried), and no hook follows; only the goal kind can be written.
3. On a word: each answer a commit of its own, run by name, STATE current, push.
