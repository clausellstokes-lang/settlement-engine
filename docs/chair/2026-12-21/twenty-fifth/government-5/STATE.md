# GOVERNMENT 5, STATE

Lane `lane/government-5-2026-12-22`, base cb1d721e76. Order: `seats/SEAT-GOVERNMENT-5.txt` on the record branch: Organized Crime, the domain, the Realm.

## BUILT
- A, ONE 2: the power "Thieves' Guild" is named "Organized Crime" and read as it was; article and number of Organized Crime, Elders,
  Officials, the Occupiers; the supply chain "Organized Crime". `tests/domain/organizedCrimePower.test.js` (5 cases).

## FOR THE OTHER SEATS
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
