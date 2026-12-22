# GOVERNMENT 5, STATE

Lane `lane/government-5-2026-12-22`, base cb1d721e76. Order: `seats/SEAT-GOVERNMENT-5.txt` on the record branch: Organized Crime, the domain, the Realm.

## BUILT
- A, ONE 2: the power "Thieves' Guild" is named "Organized Crime" and read as it was; article and number of Organized Crime, Elders,
  Officials, the Occupiers; the supply chain "Organized Crime". `tests/domain/organizedCrimePower.test.js` (5 cases).

- B, ONE 5: the readers of `GOVERNMENT-MAP-domain.md` 1 to 5 and 8 but for those named under LEFT OF B. The new leaf
  `src/domain/seat/seatRead.js`: `rulingVerdictsOf`, `seatFormOf`, `ruleNameOf`, `printedRuleNameOf` (capitals, R-15), `seatPowerStandsApart`,
  `weighedRecordOf` (a saved town as it was born: causal state, capacity, districts, the map's order, the ruler's place, the coup, the
  crime key, the backing base, the voices' card ids all read it). `tests/domain/seat/seatRead.test.js`: 37 cases, 30 towns folded and
  weighed the same. `tests/helpers/seatedTown.js` folds a town for a test until `foldSeat.js` stands.

- C, ONE 12, with THE NEW RULE OF THE SEAT: `src/domain/seat/changeOfRuler.js` (the mark moves; a saved seat's office moves with it, a
  born seat's figures stay; the way rolled once by `rollWayOnce`; the Occupiers a power, their authority a government; the seat given
  back with no roll), called by `rulingPower.js :: transferRulingPower` for every record with a seat; its old road stands for a record
  never folded. A crisis that ends: `crisisLifecycle.js` through `seatAfterCrisis`. The coup: `rulingPowerCoup.js`, the office a constant
  (`src/domain/seat/officeInTheContest.js`: 10 with a government house, 3 without). A saved Realm's keys of an old council:
  `src/domain/worldPulse/seatKeysFold.js`, at the head of each advance. A crown's title out of the Realm's trade test:
  `src/domain/facts/titleIsNotAClass.js` (GOVERNMENT 4 can read the same leaf).
  Tests: `domain/worldPulse/newHolderRollsOnce` (106), `coupOnTheOffice` (4), `seatKeysFold` (3), `domain/titleIsNotAClassInTheRealm` (2).
- D: `domain/worldPulse/realmOnSeats` (2 worlds, 20 ticks, a coup and two conquests that came of themselves, an undo, a replay).

## LEFT OF C, NAMED
- `generosityKernel.js:303` takes the strongest power for the ruler: left, a cure moves the Realm's odds.
- The list of powers a maker may seat (`events/affordanceManifest.js:228`) does not offer the Elders or the Officials where no row
  stands for them; the change of ruler takes them when they are named.
- News that say "{winner} seizes power" take no plural ("Merchants seizes power"): as it was.

## LEFT OF B
- The words of a power's card and of the lists belong to GOVERNMENT 3 and 4 (`powerStrata`, `powerSupport`, `seatHolder`, `seatKeeper`,
  `cardPowers`, `entityLinks`, `dossierSearch`, `publicSafe`, `galleryVeil`): not touched.
- Every reader here answers for an unfolded record exactly as before (`seatOfRecord` is null there).

## FOR THE OTHER SEATS
- GOVERNMENT 1: one figure moves at the fold and no reader can hold it: `state/deriveSystemState.js` gives 5 points of volatility to
  each quarrel, and `layGovernment` drops the quarrel of a council with its own power (7 of 30 towns, 5 points each). A count kept
  on `seat.born` would hold it. `holderOf` answers `rule: 'seat'` where the record has a seat; the five rules read an unfolded one.
- GOVERNMENT 2: `seat/officeInTheContest.js :: governmentHouseStands` is the leaf the chair names for the office in a contest; written here
  because none stood; take it, or write yours and I read it. The readers take `seat.verdicts` (a crisis's while it rules): `ruler`, `body`, `office` (a list of the keys of
  `facts/officeForms.js`, or null), `form` with `order`, `war`, `faith` and `sovereign` (true or false).
- GOVERNMENT 2: the birth string (`rulingStructure.js:639`) is free to turn, under law 3. Two tests hold "the one old name still
  born" and turn with it when the dial does: `generators/basePowerNamesAtBirth`, `domain/dossier/basePowerNamesSearch`.
- GOVERNMENT 4: `mintTitles.js :: SEAT_MINT_TITLES` still gives "Thieves' Guild" the title "the guildmaster"; `bornNameOf` carries it
  to Organized Crime. The first of Organized Crime is no guildmaster.
- GOVERNMENT 3: the mask by exact capitals (`publicSafe.js`, the SQL twin) is yours; nothing of it is touched here.

## NOTHING TO CHANGE (named by the plan, read, right as they stand)
- `facts/criminalStructureKey.js:38-60` reads houses by name and powers by category. `facts/registeredWords.js:515-529`: the words
  "thieves' guild" presume a house or an old power of that name; Organized Crime is neither. `crimeSignal.js :: crimeHasThievesGuild`:
  the same: a place with the power and no guild house says "the local underworld", never "the thieves' guild" (pinned).
- `density/applyDensityLaw.js`, `power/**`: read through `bornNameOf` already.

## FOR STRIKING
- `thievesGuild.js :: isGuildRow`, `guild.js`, `settlementQuickGuide.js`, `narrativeGenerator.js:585` ask the new name as the old one was
  read (`bornNameOf`), and not the row's category first: a category would also floor and cap the other crime rows of a saved Realm.

- A change of ruler's line: "Power passed to Military by election; the government now sits as a military council." becomes "Power passed
  to the Military by election. The government is now the Military Council."; "Military overthrew the town mayor and reshaped the
  government as a military council." becomes "The Military overthrew the Town Mayor. The government is now the Military Council."
- The Occupiers' own line: "A foreign occupation authority installed by conquest." becomes "A foreign power that took this place by conquest."
- "The ruling council is split: one of its powers sees ..." becomes "The rulers are split: one of the powers behind them sees ...".
- "a town council, currently Military" (the AI's spine) becomes "the Town Council".

## RED WITHOUT THIS LANE'S CHANGE
- `domain/summary/inlandScopePhrases` (1 case); the 525 stored reference towns (all of them, at the base itself).

## SIGNED BY THE SEAT (tests re-aimed)
- `data/basePowerNames`: the closed list 10 to 11 names; "Thieves' Guild keeps its name" to "is Organized Crime"; the owner's word.
- `data/basePowerNamesWords`: the table 8 to 9 names and the three plain ones; the old names 10 to 11.
- `domain/basePowerNamesSavedTown`: a title's word, ten to eleven.
- `generators/basePowerNamesAtBirth`, `domain/dossier/basePowerNamesSearch`: no old name is born, but the criminals' until law 3.

## RESUME PLAN
1. Read the seat page, the plan (1, 2, 5, 7 to 9), RULE-OF-THE-SEAT.md on the record branch, this file.
2. Fetch the five other lanes; when GOVERNMENT 1's `foldSeat.js` stands, let `tests/helpers/seatedTown.js :: foldedOf` call it.
3. When GOVERNMENT 2's verdicts stand, run `domain/seat/seatRead`, `domain/worldPulse/*` again with them.
4. Tests by name for the files of B and C; a red that is red at cb1d721e76 too is listed and left.
5. One line to the chair when the list is done.
