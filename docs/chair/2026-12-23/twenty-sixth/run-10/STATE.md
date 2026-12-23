# RUN 10: STATE (2026-12-23)

Lane: lane/run-10-2026-12-23, cut from lane/quills-3-2026-12-22 at f829cd2ad8.

## REPORT

- 72 red cases in 42 files were mine. 69 are green again; 3 stay red. Run by name at the end: 41 files, 651 cases, 1 red (B7).
- Widest cause: 81215189b0 (every major power that something supports stands). Seven older commits moved the rest.
- No test was deleted or skipped. No letter of a forged settlement was changed.
- One text of the site was told again: The Crown That Will Not Hold (src/data/foundingSeeds.js), all its facts held by the probe.
- FOR THE CHAIR, the weighty one: the site counts the power Merchants as a guild, so nearly every village reads as having one (1).
- FOR THE CHAIR: a besieged city's arrival has one faith line to choose from (2). This keeps bar6ScenesGoods B7 red.
- LEFT: editWorldFactResources, 2 cases: recorded digests, taken again only at a recording.
- One row holds less than before: no quiet place found reads a collapsed order any more, so that row is a planted record.
- The two presumption walkers in tests/lint are red in 7 cases, the same 7 as at the base. They are not on my list.

## RE-AIMED, BY CAUSE

ea521f2beb (British spelling at the source), commit 59a2e82137
- w2FixDataServices, convergence, magicSubstitution: the new spelling.
- bar6HousesSovereign: the reviewed table's texts spelled as their files spell them; every row and reason kept.

3faa094465 (the straight mark in stored labels), commit 0855477206
- houseLabelEveryForm.

2b64bb9604 (the food gap has one home), commit 883490ed74
- generalStateProseDesk: the pin asks the name and its value.

04556a41c8 (the crime part of defence is a share cut of order), commit 805dabcf5c
- bar5LawBandFloor: bar0-thorp-calm-rand-32 to -3, r2s-infiltrated-thorp-0 to -2, r2r-hamlet-19 to -54, r2r-town-0 to r2r-town-148 under law 2.
- bar5LawBandFloor, the collapsed row: a planted record (bar0-thorp-calm-rand-3 with internal order 0 and legitimacy 0). 0 of 950 births read it.
- bar5SafetyLawBand: the floor lifts 7 of the 720, was 21.

d55ba39def (a new settlement is born under the grid of governments), commit 9e92b47e25
- tailCorpusDefGuards: r2s-politically_fractured-town-2 to -22, r2r-town-10 to -4.
- bar7DesksLines: bar0-town-occupied-rand-44 to -43.

d55ba39def and 81215189b0, commit bde216ff64
- bar8DesksDef: hamlets 6, 25, 42 to 3, 4, 10; r2r-town-15 to -25, r2r-town-4 to -7.

66967432c7 (a famine lifts no standing power), commit ce84f5fa2e
- tailHistoryBatch6: r2r-city-44 to r2r-town-3.

51275a65a2 and 59e25f41d9 (the share after its last move; a crisis raises its own power), commit c9fed6bcec
- bar3Defecon2Lines: r2s-wartime-city-74 to -104.
- tailDisplayCivic4BatchB: r2r-city-3 to -33.

59e25f41d9 and 81215189b0, commit 2e6e4781ca
- tailCrisisBatch1: r2s-insurgency-hamlet-0 under law 2.
- bar7OrderUnderTheLaw: r2r-village-84 to -197, r2s-religious_conversion-village-0 to -4, bar0-village-famine-rand-6 and -39 to -10 and -17.

81215189b0 (every major power that something supports stands)
- Commit e5ac28b4c8: foundingSeeds and its probe; the two presumption registers follow the text (no row added; open lines on the file 12 to 1).
- Commit 8035a00908, the seat law before (version 2) handed on purpose: catalogGuildTag, tailHouses10OwnTrade, bar3CorpusGuards,
  corpusEcoTailGuards, tensionCause, storedHookShown, printRecord, finalRecordCensus, criminalStructureFact, crimeDeniedBesideBackgroundCrime,
  bar6CrimeOneReading, bar6HousesSovereign (its rows), tailDefeconDisplayLines (r2s-occupied-town-15).
- Commit a351247df6, another seed or today's words:
  - tailHistoryBatch2: r2r-city-2 to -6.
  - bar4PeopleKinds: village-33 to -30, infiltrated-town-14 to -16, hamlet-calm-23 to -11, town-occupied-13 to -2, village-171 to -335.
  - r3c9ReaderLinesTrue: r2s-occupied-town-3 to -0, rr3-town-under_siege-rand-11 to -5, r2r-town-0 to -38.
  - tailCrisisBatch3: r2r-thorp-5 to -86.
  - tailCrisisBatch7: metropolis -1 and -2 to -4 and -5, village-6 to -9, town-2 to -7, metropolis-0 to -1.
  - tonightConcreteFirst: soak1k-78 to -378.
  - tonightOwnGoal: village-11 to -2, and the metropolis row's defender by today's name.
  - supplyLineWord: the sixty births print 277 lines, was 276 (Trade dependent 190, was 189).
  - dailyLifeChild, needMetUnderAnotherName, tailDisplayCivicBatch3: same seed, today's words or list.

## CURED ON THE SITE

- src/data/foundingSeeds.js, The Crown That Will Not Hold: crown-3 forges with the artisans in the seat and Religion above it, and the text says so.

## FOR THE CHAIR

1. src/domain/facts/guild.js, guildOf counts the power Merchants as a guild. Since 81215189b0 that power stands wherever there is a market:
   145 of 150 villages and 121 of 150 hamlets read as having a guild. Lines written for a place with no guild are hardly drawn there, and
   lines naming a guild may print where no guild house stands.
   Smallest cure: under version 3 of the seat law ask guildHouseStands alone. It moves forged settlements, so it is not laid.
2. src/data/arrivalProse.js, the pool for a place where faith leads: under a siege two of its three lines are refused, so
   r2s-under_siege-city-1 has one line. Smallest cure: a siege twin for "Pilgrims crowd the road in..." and for "Pilgrims in travel-stained
   cloaks...". It moves forged settlements, so it is not laid. That city also earns 11 per cent from Pilgrim Trade while besieged.

## LEFT, AND WHY

- tests/domain/bar6ScenesGoods.test.js, B7: waits on item 2 above.
- tests/domain/editWorldFactResources.test.js, two cases (A2, A6): digests of whole recorded worlds. The file allows them to be taken again only
  by its own procedure at a recording.
