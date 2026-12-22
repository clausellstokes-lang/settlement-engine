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

## LEFT OF B
- The words of a power's card and of the lists belong to GOVERNMENT 3 and 4 (`powerStrata`, `powerSupport`, `seatHolder`, `seatKeeper`,
  `cardPowers`, `entityLinks`, `dossierSearch`, `publicSafe`, `galleryVeil`): not touched.
- Every reader here answers for an unfolded record exactly as before (`seatOfRecord` is null there).

## FOR THE OTHER SEATS
- GOVERNMENT 1: one figure moves at the fold and no reader can hold it: `state/deriveSystemState.js` gives 5 points of volatility to
  each quarrel, and `layGovernment` drops the quarrel of a council with its own power (7 of 30 towns, 5 points each). A count kept
  on `seat.born` would hold it. `holderOf` answers `rule: 'seat'` where the record has a seat; the five rules read an unfolded one.
- GOVERNMENT 2: the readers take `seat.verdicts` (a crisis's while it rules): `ruler`, `body`, `office` (a list of the keys of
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

## RED WITHOUT THIS LANE'S CHANGE
- `domain/summary/inlandScopePhrases` (1 case); the 525 stored reference towns (all of them, at the base itself).

## SIGNED BY THE SEAT (tests re-aimed)
- `data/basePowerNames`: the closed list 10 to 11 names; "Thieves' Guild keeps its name" to "is Organized Crime"; the owner's word.
- `data/basePowerNamesWords`: the table 8 to 9 names and the three plain ones; the old names 10 to 11.
- `domain/basePowerNamesSavedTown`: a title's word, ten to eleven.
- `generators/basePowerNamesAtBirth`, `domain/dossier/basePowerNamesSearch`: no old name is born, but the criminals' until law 3.
