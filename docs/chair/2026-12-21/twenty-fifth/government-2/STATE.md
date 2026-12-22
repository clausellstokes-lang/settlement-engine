# GOVERNMENT 2, STATE

Lane `lane/government-2-2026-12-22`, base cb1d721e76. The making of a government: the grid, the contest, the one roll, decided once.

## Built, by unit
- TWO 1, first half: `src/data/governmentGrid.js` (boxes, closed boxes with reasons, rows of the roll, houses, crises, old names;
  `boxFor`, `folkBoxFor`, `boxOfOldName`, `printedGovernmentName`, `ALL_GOVERNMENT_NAMES`, `OLD_GOVERNMENT_NAMES`, `wayRowOf`,
  `governmentOfBox`, `boxHasTwoForms`, `gridPowerOf`, `KIND_OF_POWER`). `rollWayOnce` stands whole in `src/domain/seat/wayOfRuling.js`.
  `whyLineOf` is a stub (GOVERNMENT 6 writes it).
- TWO 1, second half: `verdictsOfBox` (ruler, body, office, sovereign, form), `governmentOfCrisis`, and
  `tests/helpers/crownRefusedWords.js`, the refused words of a crown (GOVERNMENT 6 holds its reasons to the same list).
- TWO 2: seat law 3 readable and not lit (`ruledByTheGrid`, `GRID_SEAT_LAW_VERSION`); `seatsByHolder` is "2 or later".
- TWO 5, the leaf: `wayOfABirth`, `leaningsThatHold`, `wayOdds`, `reasonsFor`, `reasonsTheSharesBear`, `wayBoundBy`.
- TWO 3, by the chair's rule of about 04:43 UTC (RULE-OF-THE-SEAT): `src/domain/seat/seatContest.js`, called under law 3 alone. The seat
  adds nothing to a figure; `officePart` and `crisis.part` are 0.
- R-16: `STRONG_MAGIC.perPoint`, 0.45 in a village and a town. In places with an arcane house and magic 81 to 100 the Mages hold: at
  0.4, 2 of 154; at 0.5, 7 of 140; at 0.75, 5 of 30 towns and 6 of 39 villages; at 0, none. Under the new rule the step is below R-3's.
- `factionCorrelation.js` reads every power's own weight under law 3, the holder's too (`seatIsAPower`).
- TWO 7: `power/seatedRoster.js` (the roster under law 3), `power/seatDecision.js` (the decision), the pass
  `steps/powerEconomyReconcilePass.js`; the replay at the assembly lays what stands; the schism's pick is a stream of its own.
- TWO 6: War Council, Quarantine Council, Regency (a crown alone) in front of the standing government; the Occupiers' one government.
- TWO 8: `src/domain/seat/houseThatFits.js`, `fitTheHouse`; the economy worked out once more on its own streams.
- TWO 11, the rig: `scripts/audit/government-measure.mjs` (`--part N --of 4 --places 1440 --out F`, then `--read F...`).
- The chair's point 2 (e1234eafc0): `alone` beside a listed power came from places forged without `birthConfig`, so without the density
  law: the contest left out a power no house stands behind, which only that law takes off the list. It is now counted where that law
  does not run; a rival that law trims leaves `alone`, not a rival's reason. `tests/generators/seatAloneOnTheList.test.js`.
- R81, A CRISIS BOOSTS THE POWER THAT STANDS (law 3 alone): `CRISIS_ROWS` beside `CRISIS_GOVERNMENTS` in the grid, read by
  `power/seatedRoster.js :: settleCrisisRows` before the contest. A row stays only for the Occupiers and for rebels; the abolitionists
  join the rebels' row; grain holders join the Merchants, the four faith rows join Religion; every other row goes.
  - The people: `people/crisisPeople.js`, made in `steps/resolveCrisisCast.js`, each on a stream of its own, whole cards with wants: one a
    crisis; two for a succession and a split realm from a village up. A member of the power it leans on where that is listed, else in the
    crisis alone (`temporary`, leaves with it). Named in the crisis's cast by a new role, `voice`.
  - `tests/generators/crisisAddsNoPower.test.js`, a case a letter, the people, and what another reader is served (planted, red, taken out).
- 4a78ba87f4: the shape of `powerStructure.seat` in the schema; in `vite.config.js` GOVERNMENT 1's two doors beside `factionRename.js`,
  and the grid with its reasons in the tables loaded after the first page.
- Merged: GOVERNMENT 1 (0fa49d2e9b), GOVERNMENT 5 (0a3ae5ff76), GOVERNMENT 6 (17b88fd7d9), SIEGE 1 (90a261dd0e).
- Laws 1 and 2, 60 places each against cb1d721e76, whole records: the same but for one label in three of them, below.

## For the other seats
- WHOEVER DRAWS THE CRISIS TAB: a cast row may have the role `voice`, "has a voice in it"; its `reason` says what for.
- WHOEVER WRITES ON `crisis body: <kind>`: under law 3 it is true where the person the crisis brought stands, not where a row does.
- WHOEVER FORGES TO CHECK: `{ ...birthConfig(config), _seatLawVersion: 3 }`. Without `birthConfig` no density law runs, and it is no
  birth a user can have.
- GOVERNMENT 5: `src/data/supplyChainData.js`, "Organised Crime" to "Organized Crime" (0a3ae5ff76), is stored in the birth of a place of
  every law (`economicState.activeChains[].label`): it is the one thing that moves the old laws' bytes on this lane.
- GOVERNMENT 1 at cc03b94bd9 meets GOVERNMENT 5 in `criminalCapture.js`, `incomeShares.js`, `pdf/lib/headlines.js`: left to the join.
- GOVERNMENT 6: `why.seat` can be `old_order_over` (held before, another is stronger, no special trust): it needs its sentence; and a
  stored `near_equal` may stand beside a power that is STRONGER than the ruler, so "nearly as strong" is false there.
- GOVERNMENT 5: hand `seatPower: powerStructure.governingName` and `govFaction: governmentNameOf(s)` to `genSuccessionNarr`
  (`narrativeGenerator.js`), else a government is set against its own power there. "The Officials", "the Organized Crime" wait for
  the articles and numbers of ONE 2.
- GOVERNMENT 1: `steps/assembleSettlement.js` has one line of mine: `generateConflicts(..., settlement.powerStructure?.seat ?? null)`.
- The reasons the printed shares deny are struck in `power/factionStanding.js :: settleSeatHolderToRecord` (the pipeline's tail).
- `boxFor` and `rollWayOnce` take an optional `facts` bag ({ garrison, watchAlone, cityState, soldiers }): what stands in the place
  names Garrison Command, Watch Command, City-State Council and opens a town's Soldiers' Assembly. No bag: nothing is closed for it.
- `governmentOfBox(box, { sex })` makes the `Government` of plan 1.5 from a box (verdicts included); `ruler: 'officer'` is new: one person whom a trade, an army, a guild or a tower seats.
- A folk's crown in a town or larger is closed; `folkBoxFor` reads it as the office. A kind the grid does not name is the folk.

## Red and why
- `tests/generators/powerStructure.test.js`, "packs more statements": red on the base too (claimStanding.js, one line). The other case of
  the file, the module ceiling, was red on the base and is green here.
- `tests/lint/chooserRecordPathRegistry.walker.test.js`, A3: red on the base too.
- `tests/lint/densityCreateBoundary.walker.test.js`, "every reacher declares who awaits ...": red on cb1d721e76 too (townEditSession.js).

## RED, NOT SORTED
- `tests/domain/seat/seatChainHolder.test.js` and `tests/generators/arcaneAdvisoryNotOnHolder.test.js` (persons' and towns' names): the same
  cases are red on cb1d721e76.
- `tests/architecture/factHomesLazy.test.js`, (a) and (b): the same two are red on cb1d721e76.
- `tests/domain/crisisNamesWhatItHolds.test.js`, dp-city-93 (indebted); `tests/generators/stressFactionsClaimWhatTheRecordHolds.test.js`,
  r2r-town-10, r2s-recently_betrayed-town-0, r2r-city-12: older laws' towns by their seeds.
- `tests/generators/generationForkCensus.test.js`, A1, A3e, A4, A6: the whole register is declared over 63 rows and 147 are measured. The four
  rows of the last power pass are in the class they are declared in; every row's counts are owed anew, whoever's they are.
- `tests/generators/bar4HistoryOneTelling.test.js`, (e), 1 of 8 seeds.
- No answer within four minutes on a busy machine: `tests/domain/mergeLadderHeldKeys.test.js`, `tests/generators/bar8Powers.test.js`.
- `tests/lint/presumedThings.walker.test.js`, four cases, 40 files over the whole estate. OWED BY THIS SEAT: 28 of its lines, the grid's own sentences
  (26 in `data/governmentGrid.js`, one each in `power/seatedRoster.js` and `power/seatDecision.js`) that name a temple, the clergy, the watch,
  a garrison, soldiers, streets, a siege, a war or an occupation and have no row in `presumedThings.register.json` yet.
- `tests/lint/observedShapeReaders.walker.test.js`, six cases over the whole estate (its stored list is older than this base).
- NOT RUN: the rest of the appendix's list for BUILDER TWO, by the chair's word that the one full run sorts them.

## NOT BUILT
- Three files the plan names have no file of their own: `seatHeldThroughReplays` and `occupiersOneGovernment` are cases of
  `seatDecidedAfterTheLastEconomy.test.js`, `crimeWearsTheFolksNames` of `governmentGrid.test.js`. `property/governmentMeasure` is the rig
  itself, which ends in 1 on a fault; it is no test of the suite.
- `GENERATOR_VERSION` is not raised with TWO 2: no birth moves while the dial is at 2, and the stamp is in every birth's bytes.
  It rises with the dial (TWO 12).

## FOR STRIKING
- New on the Crisis tab, for a place born under law 3: the label "has a voice in it", with one of: "presses a claim to the seat"; "presses a rival claim
  to the seat"; "speaks for the creditor"; "holds what is left of the food stores"; "preaches the new faith"; "leads the inquiry into the
  betrayal"; "speaks for those who claim the right to govern by other means"; "speaks for those both sides are courting"; "speaks for the
  newcomers"; "speaks for those who are leaving"; "argues for peace". New titles: the grain factor, the new preacher, the outsiders' agent, the
  emigrants' spokesman.
- The reason `alone`, by the chair's word (GOVERNMENT 6's file, changed here for the one lane to take). Old: "The Elders rule because no other power
  stands here." New: "The Elders rule because no other power here could take the seat." Its pin moved with it.
- What the power in the seat is, on its own card, new for a place born under law 3 (`HOLDER_LINES`, `power/seatedRoster.js`):
  Nobility "Hereditary landowners; the land, the rents and the last word are all theirs."; Military "Those who bear arms for the
  place also decide for it; what its defence needs comes first."; Mages "Magic is what everyone here needs and few can do; those
  few now decide the rest as well."; Artisans "Those who make things here also set the rules; prices, standards and
  apprenticeships come before other business."; Organized Crime "The same people who run the black market decide what is allowed
  outside it."; Elders and Officials "Ordinary residents trusted with the common business; they rule for no lord, guild or
  temple."; Occupiers "An outside force that took the place and keeps it." Merchants and Religion keep their old lines.
- Under law 3 "Holds the title, but the decisions that matter are made elsewhere." is no longer said of the holder.
- The crowns, blocs and creditors of a crisis that were named by "Royal Authority" are the plain ones under law 3 (the crown is
  rolled after the crisis is reckoned).

## Mistake made and cured
- 4d70b25345 tracked a `node_modules` link; 44d42afa53 takes it out. No tip between the two may be checked out (0798aee470).
- d25acbb09b to f0452cd748 were committed where the commit check was not installed; the linter and the types passed on them at the push.

## SIGNED BY THE SEAT
- `tests/lint/generationForkRegistry.contract.test.js`: rows 78 to 82, mutates 22 to 26, pure 50 to 54, final same 28 to 31 and varies 14 to
  15, post-step same 14 to 15 and varies 21 to 24, disagreeing 14 to 16: exactly the four rows the last power pass adds.

## Tests re-aimed
- `tests/domain/seatLawWiring.test.js`: the versions [1, 2] to [1, 2, 3], the unshipped version 3 to 4 (law 3 is readable).
- `tests/domain/seat/seatContest.test.js`, `seatLawSavedTown.test.js`, `tests/generators/seatBandFold.test.js`: the same, 3 to 4.

## THE MEASURE (1,440 places, over the final rule, R-16 at 0.45 and the siege's rule)
- NO FAULT. The strongest power rules in 57.6 of 236 places on the form's defaults and 60.7 of 219 on random sliders (bound 55 to 65); 74.0
  of 381 with a crisis forced (the chair's rig: 60, 60, 78).
- The Elders or Officials hold it, defaults without a crisis: thorp 100, hamlet 85, village 82, town 52, city 32, metropolis 43 of a hundred.
- Why: alone 36.4, strongest 29.0, old_order_over 11.1, bad_name 9.7, good_name 5.7, old_order 4.0, occupied 3.9, none_stronger 0.2.
- Six Wizard crowns, all at magic 81 or higher. A house gave way in 27.9 of a hundred. No power alone beside a listed one.
- R-16 in an aimed pool (magic 81 to 100, the other sliders low; 748 villages, 747 towns): a Wizard Lady is born in a village at magic 97 and in a
  town at magic 98; the Mages hold 19 of the 114 towns and 1 of the 7 villages where they stand on the list, in all five ways of a town.
- Boxes no place reached, by size (51):
  nobility city assembly: Nobles' Assembly
  merchants hamlet office: Merchant Warden
  merchants town assembly: Merchants' Assembly
  merchants metropolis steward: Company Stewardship
  religion hamlet office: Priestly Guidance
  religion hamlet council: Temple Council
  religion hamlet assembly: Assembly of the Faithful
  religion hamlet steward: Temple Stewardship
  military city crown: Warrior King
  military hamlet office: Watch Command
  military village steward: Army Stewardship
  military town steward: Army Stewardship
  military city steward: Army Stewardship
  mages village crown: Wizard Lord
  mages town crown: Wizard Lord
  mages village office: Mage Warden
  mages town office: Archmage
  mages village council: Arcane Council
  mages town council: Arcane Council
  mages town assembly: Conclave of Mages
  mages village steward: Tower Stewardship
  mages town steward: Tower Stewardship
  mages metropolis steward: Tower Stewardship
  artisans town crown: Artisan Lord
  artisans city crown: Artisan King
  artisans village office: Guild Warden
  artisans village council: Guild Council
  artisans village steward: Guild Stewardship
  artisans city steward: Guild Stewardship
  crime hamlet office: Headman's Authority
  crime village office: Headman's Authority
  crime village office: Elected Overseer
  crime town office: Town Mayor
  crime metropolis office: City Mayor
  crime hamlet council: Elder Council
  crime village council: Elder Council
  crime town council: Town Council
  crime town council: Council of Notables
  crime metropolis council: Senate
  crime city council: City-State Council
  crime metropolis council: City-State Council
  crime village assembly: Household Council
  crime village assembly: Commons Assembly
  crime town assembly: Town Assembly
  crime city assembly: City Assembly
  crime metropolis assembly: City Assembly
  crime hamlet steward: Elder Stewardship
  crime village steward: Elder Stewardship
  crime town steward: Civic Stewardship
  crime city steward: Civic Stewardship
  crime metropolis steward: Civic Stewardship

## R81, MEASURED (each crisis forced on 40 places of mixed sizes, 600 in all; the strongest holds the seat, of a hundred, before and after)
- wartime 78, 76; succession 93, 86; indebted 69, 61; famine 88, 62; conversion 59, 70; betrayed 65, 63; infiltrated 48, 50; split realm 81, 89;
  siege 89, monsters 59, plague 87, migration 57, insurgency 73, slave revolt 81: unmoved. All: 73, 71 (about 28 places each).
- Places with a row of (a) to (c): 163 before, 0 after. Second claimants' blocs a place: 0.50, 0.50. Every brought person is named.

## RESUME PLAN
- The list is done and closed by the chair's word of 2026-12-22. The 5,760 places are NOT run, by the same word; the boxes above stay a line here.
- TWO 12, the dial to 3, is the owner's.
