# RUN 19: STATE (2026-12-23)

Lane: lane/run-19-2026-12-23, cut from lane/forge-stands-2026-12-23 at f86e58faee.

## REPORT

- 39 files, 72 red cases read; 70 are green, 2 stay red. Run by name at the end, all 39 files: 362 cases, 360 green, 2 red.
- Two findings about the site. The price list did not know "Salt slabs": cured on the page. r2r-village-3 files herbs as Partial on its Midwife
  alone: a forge writes it, not cured.
- Red, for the chair: backingBaseYardstick (a bar; 41.50 against 40.70 under a crisis of succession) and one case of crisisRenameCascade.
- Of the 70: 66 went to other seeds or took further ones into their sample, 3 are counted figures taken again, 1 is the cure of "Salt slabs".
- Causes: 3d53e4737e (what stands where) by far the most; then 3f08e515fe, d4c98b156a and d2c40b09df. 3d544685b9 and 967fc90e9b turned none.
- No test was deleted, skipped or weakened; no floor, bar or share was moved; no letter of a forged settlement was changed.
- Two test aids were rewritten and want a look: `onIt` in fortuneLastingSentence, and the longer sample in generalStateProseDesk.
- Elsewhere the site was read as right on the old settlements: the case had gone, not the truth.
- typecheck:ratchet and lint: both pass (167 type errors, ceiling 167).
- Four cases of two walkers in tests/lint (oneSpelling 3, seedLoopTotality 1) are red here and the same at f86e58faee; not mine.

## FINDINGS

1. CURED ON THE PAGE. The price list did not know the label "Salt slabs" (a west African place's merchants; chance draws that culture since d4c98b156a). Written by
   src/generators/demandProfile.js, west_african. Classed in src/domain/display/priceListNames.js as "Mineral salts" is.
2. NOT CURED (a forge writes it). r2r-village-3: the resource card files "medicinal herbs" as Partial, though the village has no apothecary,
   no alchemist and no healer: its Midwife alone carries the filing, by the tag "healing". A midwife prepares no herbs for sale.
   Written by src/generators/resourceGenerator.js, evaluateInstitutions (institutionSupportsChain counts any house with the chain's tag).
   The same is so of 3 of the first 110 r2r villages (3, 66, 109). The older note in tests/domain/facts/apothecaryWorksTheHerbs.test.js names the
   Healer's twin of it. Smallest cure: the healing tag alone supports no chain whose raw good is herbs; it moves forged letters, so it is the chair's.

## FOR THE CHAIR

1. tests/domain/dossier/backingBaseYardstick.test.js stays red. The bar: with the base the ledger stands no farther than without it, for every crisis.
   crisis:succession_void reads 41.50 with, 40.70 without, over the test's 18 towns (3 a size). Nothing was moved.
   Measured further on the same family, 40 a size (240 towns): with 39.4, without 41.1, so the base does stand closer; the 18 are too few to say it.
   By size with / without: thorp 35.90 / 47.12, hamlet 42.57 / 49.08, village 45.41 / 36.54, town 38.32 / 37.95, city 37.15 / 39.13,
   metropolis 37.72 / 37.07. The village is the size that goes against. A ruling is asked: a larger sample for the crises, or a look at the village.
2. tests/domain/crisisRenameCascade.test.js, one case, stays red. soak1k-26 is ruled by a "Lord of the Manor" beside a power named "Manor". The power
   renamed, the government keeps its own name, as GOVERNMENT ONE 8 rules (src/domain/seat/governmentNameAside.js). The site is right; the case's walk takes
   the government's name for a stale one. It already leaves out a power whose name stands inside another power's or a house's. Asked: may the walk
   leave the government's own name out too, with a line that asserts that name unchanged? That makes the case ask less, so it is not done here.

## RE-KEYED (file: old seed to new; each is the lowest of its family that shows the case, unless a word says otherwise)

3d53e4737e, what stands where
- crimeDeniedBesideBackgroundCrime: soak1k-362 to -452
- criminalStructureFact: soak1k-759 to -45
- tensionCause: r2r-town-18 to -0; r2s-infiltrated-metropolis-3 to -5; hxd-city-138 to -48
- crisisHooks: r2r-town-37 to -180
- crisisLeverNotBrunt: r2r-village-50 and -72 join (8 of the 10 asked)
- crisisNamesWhatItHolds: C dp-town-60 to -213
- dailyLifeOffice: C dp-hamlet-124 and -137 to -3 and -17; C dp-hamlet-23 to -5; C dp-village-22 to -0
- governmentNameDoors127: V dp-town-26 to -13
- faithContenderWeight: r2r-village-18 and rr3-town-religious_conversion-rand-126 join (two guards under their floors)
- arcaneNoneLeftOutBesideAMage: r2r-town-49 to -395
- basePowerHouseLink: c24-town-2 to -4
- dailyLifeSickCareClergy: the seed of Lipotsy to ar15-guard-26
- clericalCareNeedsClergy: r2r-metropolis-32 to -0; rr3w-metropolis-under_siege+famine-rand-0 to -8
- legalRowReadsTheRoster: rww-town-calm-1 to -4
- faultsDesks: r2r-town-33 to -8; bar0-hamlet-calm-rand-27 and -29 to -47 and -137; r2r-thorp-30 to -73; r2r-city-0 to -5
- defenseInvasionWithinACriticalBand: rr3-town-calm-rand-1 to -8
- defenseMagicReliance: d2-magic-village-66-10 to -41
- defenseSupplyUnderACrisis: rr3-town-under_siege+famine-rand-0 to -6; rr3-town-calm-rand-2 to -15
- defensePostureAgainstItsFacts: rr3-metropolis-occupied-rand-2 and -0 to -14 and -36; rr3-city-indebted-rand-1 to -4; rr3-town-calm-rand-2 to -6;
  rr3-town-monster_pressure-rand-8 to -16
- gapLineHousesByKind: r2r-town-49 to -115; r2s-mass_migration-town-0 to -75; r2r-town-115 joins the seven
- gapReadsPrintedImports: r2s-plague_onset-town-19 to -38
- apothecaryWorksTheHerbs: r2r-village-47 to r2r-town-59 (none in four hundred villages: the next family); r2r-village-8 to -3
- faultsBirth: r2r-hamlet-33 joins; r2r-village-2 to r2r-town-34 (none in four hundred villages: the next family); r2r-hamlet-26 to -160;
  r2r-town-13 to -284; r2r-city-45 to -91
- (with 3f08e515fe, the past: 1 case) fortuneMeritSentence: hxd-metropolis-73 to -10; visitor-village-8 to -1; visitor-town-97 to -3
- (with 3f08e515fe, the past: 2 cases) fortuneLastingSentence: visitor-village-8 to -185; visitor-hamlet-55 to -155; visitor-village-13 to -154
- institutionDescShown, the toll bridge: C dp-town-36 to C dp-city-98 (none in four hundred towns of the corpus: the next family)

d2c40b09df, safe or dangerous
- defensePostureAgainstItsFacts: rr3-city-calm-rand-17 to -35

3f08e515fe, the past
- defensePostureAgainstItsFacts: rr3-city-calm-rand-11 to -15
- economyDeskReadsTheCards: r2s-under_siege-city-3 to -0; r2s-famine-metropolis-2 to -84; r2r-city-8 to -75; rr2s-city-occupied-rand-1 to -2
- outputInWords: hxd-city-3 to -8
- noOneRingWhereRingsRival: r2r-metropolis-0 to -4; r2s-religious_conversion-city-3 to -4; r2s-slave_revolt-metropolis-3 to -4;
  r2s-wartime-city-2 to -6; rr3-metropolis-slave_revolt-rand-3 to -1; rr3-metropolis-under_siege+famine-rand-2 to -3
- seatOutranked: r2s-under_siege-city-2 to -5
- institutionDescShown, the customs house: V dp-metropolis-4 to -2
- finalRecordCensus: V dp-metropolis-2 joins the sample
- generalStateProseDesk: gen2-c to gen2-k join the count of anchored religious events alone; ruin-11 joins
- generationLawsSavedPlace: saved-place-town-7 to -8

d4c98b156a, the cultures
- defenseEveryBandHasItsLine: rv2-famine-thorp-58 to -185
- criminalSwayReadsHall: r2r-town-31 to -142

## FIGURES TAKEN AGAIN (counts a file keeps of its own walk; no signed door)

- rulingPowerWordFollowsShare: 24 to 22 walks, 12 to 11 undone (3d53e4737e: eleven powers can be named in golden-master-v3, not twelve).
- priceListNames, RESPELLED_TOWNS: 9 to 8 (3d53e4737e).

## CURED ON THE SITE

- src/domain/display/priceListNames.js: "Salt slabs" is classed as "Mineral salts" is. Red before, green after: priceListNames (b).
  The test's own reviewed table took the same row.

## LEFT and why

- backingBaseYardstick, one case, and crisisRenameCascade, one case: FOR THE CHAIR 1 and 2.
- The herbs of r2r-village-3: a forge writes the filing.
- tests/fixtures/surveyFinalTowns.json was not taken again: many other tests read it. The two files that needed a town derive it themselves.
- No file of my list is named under RE-AIMED on lane/dial-5 or lane/dial-7 (2026-12-23); lane/dial-6 was not on the remote.
- The lane was not joined with any later commit of another lane.
