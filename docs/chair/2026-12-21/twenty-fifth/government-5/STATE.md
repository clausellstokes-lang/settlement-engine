# GOVERNMENT 5, STATE

Lane `lane/government-5-2026-12-22`, base cb1d721e76. Order: `seats/SEAT-GOVERNMENT-5.txt` on the record branch: Organized Crime, the domain, the Realm.

## BUILT
- A, ONE 2: the power "Thieves' Guild" is named "Organized Crime" and read as it was; article and number of Organized Crime, Elders,
  Officials, the Occupiers; the supply chain keeps its stored label "Organised Crime" and prints "Organized Crime" (`display/chainPrintName.js`).
  `tests/domain/organizedCrimePower.test.js` (6 cases).

- B, ONE 5: the readers of `GOVERNMENT-MAP-domain.md` 1 to 5 and 8 but for those named under LEFT OF B. The new leaf
  `src/domain/seat/seatRead.js`: `rulingVerdictsOf`, `seatFormOf`, `ruleNameOf`, `printedRuleNameOf` (capitals, R-15), `seatPowerStandsApart`,
  and GOVERNMENT 1's `weighedRecord` (a saved town as it was born: causal state, capacity, districts, the map's order, the ruler's place, the coup, the
  crime key, the backing base, the voices' card ids all read it). `tests/domain/seat/seatRead.test.js`: 37 cases, 30 towns folded and
  weighed the same. `tests/helpers/seatedTown.js` lays a government on a town for every test.

- C, ONE 12, with THE NEW RULE OF THE SEAT: `src/domain/seat/changeOfRuler.js` (the mark moves; a saved seat's office moves with it, a
  born seat's figures stay; the way rolled once by `rollWayOnce`; the Occupiers a power, their authority a government; the seat given
  back with no roll), called by `rulingPower.js :: transferRulingPower` for every record with a seat; its old road stands for a record
  never folded. A crisis that ends: `crisisLifecycle.js` through `seatAfterCrisis`. The coup: `rulingPowerCoup.js`, the office a constant
  (`src/domain/seat/officeInTheContest.js`: 10 with a government house, 3 without). A saved Realm's keys of an old council:
  `src/domain/worldPulse/seatKeysFold.js`, at the head of each advance. A crown's title out of the Realm's trade test:
  `src/domain/facts/titleIsNotAClass.js` (GOVERNMENT 4 can read the same leaf).
  Tests: `domain/worldPulse/newHolderRollsOnce` (106), `coupOnTheOffice` (4), `seatKeysFold` (3), `domain/titleIsNotAClassInTheRealm` (2).
- D: `domain/worldPulse/realmOnSeats` (a world of saved places and a world BORN UNDER LAW 3; 20 ticks, a coup and two conquests that came
  of themselves, an undo, a replay).
- After the lanes met: a bloc or a movement never takes a seat the ranking decided (R-7): it rises for the strongest power of the kind it
  leans on (`changeOfRuler.js :: risingPowerOf`), and with none the seat has held; the maker's list does not offer it. A coup overthrows a
  crisis council, a conquest ends it, a vote leaves it. The generosity kernel asks the power in the seat, not the strongest, for a place
  born under law 3. The line of the town's pressure (`narrativeGenerator.js`, `narrativeText.js`) names the government, one party with
  the power behind it, and the town's own council under an occupation.
- Merged: GOVERNMENT 1 (0fa49d2e9b), 2 (44d42afa53), 6 (f0819078b3). One weighed view is left, GOVERNMENT 1's.

## THE REALM'S ODDS, MEASURED (the coup's risk words; the same 960 seeds, half on the form's defaults, half on random sliders; read where both
laws give more than one power and no occupation: 652)
- Of a hundred: law 2: Holding 65, Contested 25, Critical 8, Stable 2. Law 3: Holding 67, Contested 31, Critical 2, Stable 0. At risk
  (Contested or Critical): 33 before, 33 after. A stronger power over the ruler: 27 before, 43 after. Mean legitimacy 49.6 and 49.0.
- By size, Holding / Contested / Critical: hamlet 43/46/0 to 39/57/0; village 59/35/0 to 65/35/0; town 74/22/3 to 65/34/2; city 69/19/12
  to 66/30/4; metropolis 64/18/19 to 78/19/3. Nothing is tuned.

## LEFT OF C, NAMED
- The list of powers a maker may seat (`events/affordanceManifest.js:228`) does not offer the Elders or the Officials where no row
  stands for them; the change of ruler takes them when they are named.
- News that say "{winner} seizes power" take no plural ("Merchants seizes power"): as it was.

## LEFT OF B
- The words of a power's card and of the lists belong to GOVERNMENT 3 and 4 (`powerStrata`, `powerSupport`, `seatHolder`, `seatKeeper`,
  `cardPowers`, `entityLinks`, `dossierSearch`, `publicSafe`, `galleryVeil`): not touched.
- Every reader here answers for an unfolded record exactly as before (`seatOfRecord` is null there).

## FOR THE OTHER SEATS
- GOVERNMENT 1: `savedTownKeepsItsFigures`, "a comparison of an old version ...": red on your tip 0fa49d2e9b too: the clock
  `faction_split` carries the seat's row in its id, as `legitimacy_crisis` does, and the test strips the one alone.
  `campaignWorldPulseDeferred.js:1011` is a new row of the ledger `wizardNewsAuthoring.walker` (an import moved it).
- ALL: the list of `architecture/powerKindNameReads` is written once, when the six are one. My rows: `factionArchetypes.js` 1 (the plain
  holders by their exact names), `backingBase.js` 2 (the rule's form by the stored kind, the old names' table after), `migrationKernel.js`
  1, `rulingPower.js` 2 (the clergy's cards), `cardsOf.js` 2; gone: `guild.js`, `defenseStateProse.js`, `generalStateProse.js`.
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
- Under a coup: "The Gentry overthrew the Quarantine Council. The government is still the Quarantine Council." becomes "... The government is
  now the Noble Council."
- The town's pressure: "{the strongest power} took the loans and {the council} is repaying them" says one party where that power holds the seat.

## RED, NOT SORTED (file: case)
- `domain/roleHandOver127` (4), `domain/seat/seatChainHolder` (9), `generators/bar7Scenes` (C15153): the towns of their seeds hold other people.
- `joins/crisisTripleSync` (2, `crisisFit.js`, `houseCrisis.js`, `underDevelopmentOperations.js`), `lint/newsHeadlineContract.walker` (its
  set-up: 403 of 421 entries), `lint/wizardNewsAuthoring.walker` (2), `domain/dailyLifeOffice` ((e) the door), `architecture/layerBoundaries`
  (four cycles, none of mine), `architecture/powerKindNameReads` (2, above), `domain/criminalStructureFact` (1),
  `components/npcCardAllegianceHandler` (1), `domain/bar6PeopleLaw10` and `domain/bar5SafetyLawBand` (over 240 seconds, no answer).
- `inlandScopePhrases` 1, `powerRenameTensionKeyed` 1, `tonightConcreteFirst` 1, `copy/defencePrinted` 1, `close7Mirror` 2,
  `components/tailCrisisK26` 1, `governmentNameClassifiers127` 1, `defenceFactReaders.walker` 1, `tailCrisisBatch2` 1,
  `chainPrintSites.walker` 1, `powerProseNameInSentences` 2, `presumptionClasses.walker` 2, `crisisStoppedRows` 2, `crisisRenameCascade` 3,
  `factionRename` 2, `bar3PlacesRows` 1: red at cb1d721e76 in the same count. The 525 stored reference towns: all, at the base itself.
- Under `tests/security`: `traditionDescriptionSharedPage`, "born towns the pool found repeating" (its two seeds bear towns of other names:
  'BarrCadarn', 'Lang-sletten' for 'Ringthwaite', 'Bergbrekka'; no change of mine names a town); `renameKeepsTheVeil` green. NOT READ (6: `hiddenPowerAnyCase`, `hideGoesFirst`, `liveCardReadsItsPage`, `logMask`,
  `searchResultsAsPage`, `veilNamesInCampaignRecord`).

## SIGNED BY THE SEAT (tests re-aimed)
- `data/basePowerNames`: the closed list 10 to 11 names; "Thieves' Guild keeps its name" to "is Organized Crime"; the owner's word.
- `data/basePowerNamesWords`: the table 8 to 9 names and the three plain ones; the old names 10 to 11.
- `domain/basePowerNamesSavedTown`: a title's word, ten to eleven.
- `generators/basePowerNamesAtBirth`, `domain/dossier/basePowerNamesSearch`: no old name is born, but the criminals' until law 3.
- `domain/events/rulingPowerWordFollowsShare`: targets 26 to 20 and 13 to 10 (the power in the seat is not its own successor); the rows as
  they were and none added; the winner takes the office's part with its 6: a change of ruler moves a mark (ONE 12, ONE 3 at the store's door).

## RESUME PLAN
1. The list A to D is built. The one lane is `lane/governments-2026-12-22`, kept by GOVERNMENT 1, who merges this tip.
2. After that join: run `domain/worldPulse/{realmOnSeats,newHolderRollsOnce,coupOnTheOffice,seatKeysFold}`, `domain/seat/seatRead`.
3. When the dial goes to 3: the two tests named under GOVERNMENT 2 above turn with it.
