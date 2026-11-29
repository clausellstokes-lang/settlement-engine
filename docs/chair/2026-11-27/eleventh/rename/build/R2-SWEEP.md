# R2: THE SWEEP OF EVERY POWER-NAME READER IN `src` (RENAME-BUILD 3, point 124b; the chair's R2 of 19:31 UTC on 2026-11-29)

Every place in `src` that decides anything from a power's NAME, the government LABEL (the governing name at birth, which the
rename rewrites), or the seat's FORM (the governing name read as a key of the seat table), with its disposition. The list was
read by a sub-agent and checked by me where routed (PLAUSIBLE where it says "by reading"); each ROUTED row was red first by
execution, then cured, in its own pair of commits (CONFIRMED). The walker (`tests/architecture/powerKindNameReads.test.js`) sees
equality, called word helpers and bound names since eb52acf63 (red on R1's three at 912d98302:
`results/R2-walker-red-at-912d98302.txt`); its EXEMPT table carries the same dispositions file by file.

## (1) ROUTED: the stored kind answers first, the name only where none is stored (red, then cure)

| reader | what it decided off the name | key | red / cure |
|---|---|---|---|
| display/guardLineUnderTheLaw.js :: familiesHeldOf | the families line (a power renamed TO a noble name flipped it) | families (alone, new name blanked) | 524ed3ac3 / cc6f6e848 |
| seat/holderOfSeat.js :: holderOf | the office kind (formKindOf) and R5 (APPOINTED_SEAT_FORMS) | form.row, form.family | e5ec30afa / 770c55c14 |
| rulingPower.js :: keepsForm (R5) | the coup keeps the seat's form (pairLicense keyed on the name) | form.pairs | 13ea02f3e / ee17a11fd |
| seat/holderOfSeat.js :: isCrownedForm | a crown taken in a kept coup | form.family, form.crown | 6d55324a3 / 71d08686b |
| people/seatKeeper.js :: governmentOf (cardPowers' caretaker word) | "Household Elder" for the eldest keeper | form.household | NO RED POSSIBLE (no birth reaches the branch) / 449795129 |
| causalState.js :: deriveLawOrder (R8) | law and order +8 / -8 (view and pulse) | form.order | c630023fe / 5504666ed |
| worldPulse/militaryStrength.js | war will +14 / -10 | form.war | 462750df5 / cc5511860 |
| worldPulse/religionState.js, religionLegitimacy.js, religiousContest.js | the divine mandate, the law affinity and fit, the conduct plane | form.faith | bb47b3cdc / e19276ad5 |
| facts/sovereign.js :: sovereignOf | the town's sovereign (SOVEREIGN_WORDS over every name) | sovereign (per power) | 4f1686be0 / 2f45dc247 |
| dossier/powerStrata.js (R6) | a vacant seat's claimants (/claimant/) | claimant (per power) | 66d776fd0 / ec7609175 |
| generators/people/representatives.js :: dualHatHouseOf (REGEN) | an appointed seat has no dual-hat house | form.family | 5c490b188 / 2abb70588 |
| generators/people/rareSecrets.js :: lordlyOf (REGEN) | `lordly` off the label | ruler | 5c490b188 / 2abb70588 |
| seat/holderOfSeat.js :: transferTakerOf (R1; identity by wording) | a coup's taker after the seat is renamed | (no key: the transfer's {form} slot by one formatter) | 591cdf3cb / (this lane, next) |
| R1 (RENAME-BUILD 2): governanceAccount.js, facts/guild.js, summary/settlementQuickGuide.js | the occupier line, the guild presence, the guide's clauses | occupier, commerceGuild, estate | 05beb30af / 3dddb781d |
| K3, K3-2, K3-3 (earlier): rulerKind, rulingBody, officeForms, factionArchetypes, stressPowerFaces, crisisCast, powerStrata's decider, powerSupport, seatTable's own kind, seatCircumstances, thievesGuild, crimeSignal | as their commits say | ruler, body, office, archetype / dmArchetype, dmFace, occupier, craftPower, dmCreditor, dmGuild, dmThievesGuild | earlier TIPs |

`kind.form` = { row, family, pairs, crown, household, order, war, faith }: VERDICTS by ONE writer, `seat/formVerdicts.js ::
formVerdicts(form, label)`, from the tables the readers read (the label patterns moved verbatim into `seat/formPatterns.js`).
Exact on every form of GOVERNMENT_FAMILY, reader by reader: `tests/domain/formVerdicts.test.js` (b192b979e; the table holds 61
forms, its comment counts 58). The splits WITHIN a family (the chair asked to be told): LAWFUL splits faith (Ecclesiastical
Council lawful, Church Council not) and military (Military Council, not Militia Command); MARTIAL splits appointed|occupation;
PACIFIST splits merchant.

## (2) NOT A KIND READER, each with its one line

- **identity** (a name joined to a name: the rename moves both sides, as the cascade writes it): governanceAccount.js:139/285;
  defenseDisplay.js:898/927; governingModifierWords.js:94-95; magicFlagTruth.js:32-36; powerStateProse.js:1153; publicSafe.js
  (the share's name shield, the hidden set); patronage.js:165; cardVeil.js:107/120; hallCapture.js:102/112; allegiance.js:183/204/
  327-329; stressPowerFaces.js:80/88; holderOfSeat.js:247/279; powerStrata.js:75/196/510/547; powerSupport.js (the backing
  tallies by name); crisisCast.js:546/701/798-848/1141/1303; causalState.js:682-689; factionProfile.js:263-265; simulationSpine.js;
  timeProgression.js; counterfactual.js; explanation.js; factionRefs.js; dailyLife.js:747; worldPulse corruptionImpair.js,
  applyWorldPulseOccupationAuthority.js:140, applyWorldPulseFactionRoster.js:50, warPeaceDecision.js, warSeatBooks.js:159,
  settlementPolitics.js, beliefMap.js:896-899; spatial/cultureDistance.js:184 (two towns under one governing name); events
  (mutateHelpers, mutateEntities, affordanceManifest, batch); edit (guardRules, recordInvariants); coherence (crisisFactFindings:
  202, seatHolderFindings); traditionDescription.js:431; roads/state.js:528; roles/roleClass.js:121; factions/factionCatalog.js
  (dedups compendium offers by the current name); facts/seatHeld.js (the membership joined to the label); the components'
  workbench and search joins.
- **rulingPower.js :: resolveGovernmentLabel**: a collision check of the new seat's label against the CURRENT names (identity:
  which label is taken), not a class test.
- **the name itself** (how the name is printed): stateProse's properFill of the name; powerSentenceName / pluralPowerName (the
  name's number and article; the verbs that follow it); the Tonight sheet's 18-word voiceable cap (the chair: "the name itself").
- **not a power**: GenerateWizard.jsx (a draft's name); tradeAtWork.js (a house's name).
- **presence**: rulingBody.js:46 (a blank label names no government; no word is read).
- **the writer** reads the OLD name on purpose: factionRename.js :: kindOfRecordBefore (and the leaf's name rules).
- **QA only**: coherence/crisisFactFindings.js:201-203, recordBatteryFindings.js (the generation battery, never a page).
- **dead**: generators/power/conflicts.js:71-82 (`_govFacName`, written nowhere); arcaneIdentity.js :: isArcaneFaction (tests only).
- **EXEMPT by measure (K3-2 (4), K3c8-MEASURE.md)**: people/allegiance.js :: isCriminalPower (/thie/ after the category: every
  power of 900 + 900 renamed, 0 | 0 moved).

## (3) BIRTH ONLY: reached from generateSettlementPipeline's steps alone, before any rename can exist

generators/power/stressFactions.js (the stress powers' literal names, ~:62-436; isCriminalOrThievesPower); factionStanding.js;
factionDynamics.js (computeFactionRelationships, boycottReadsRelation, seatHolderApartOf's pairLicense); governanceNarrative.js;
rulingStructure.js (generatePowerStructure: called only by economyReconciliation at birth); factionCategories.js ::
inferFactionCategory; claimStanding.js; rulerKin.js; rosterText.js; density/applyDensityLaw.js:615; crisis/crisisCast.js ::
deriveStakes (called only from steps/resolveCrisisCast.js); narrativeGenerator.js :: genCoherence. Births carry no kind (case (c)).

## (4) REGEN's LIMIT (the chair's ruling (4) of 20:17 UTC: named, each with its count of moved lines on C and V)

The NPC regen (`regenNPCsPipeline`) and the history regen (`regenHistoryPipeline`) re-run these generators on the SAVED record,
so a renamed power's NEW name is read where no existing key or kind.form answers: representatives.js :: officeTitleFor
(OFFICE_TITLES[government]) and mintTitles.js (SEAT_MINT_TITLES[name], OTHER_MINT_ROWS[name]), tables keyed by the name;
castPowers.js (isCriminalPower, crimeFactionNameOf); goals.js:274/313; ties.js:126 and npcGenerator.js:103 (birthFactsOf over
the label alone); npcGenerator.js :: mergeNPCLists (name substrings after the category); narrativeGenerator.js ::
genSettSummary, withHallCapture (via captureClimateOf, factionDynamics.js:277/288, hallCapture.js:96/112); allegiance.js ::
dealAllegiances; conflictIssues.js:298 (COUNCIL_NAME); conflicts.js:239 (touchesFirst); historyGenerator.js:393-405;
legacyGenerator.js:151-153. THE COUNTS: `results/R2-regen-limit.txt` (see the TIP).

## (5) THE CHAIR's RULINGS THIS SWEEP RAN UNDER (2026-11-29, UTC)
19:31 R1-R4; 19:33 the keys; 20:12 READER 124b's list (R5, R6, A30); 20:17 kind.form, sovereign, causalState not A5, the regen;
20:35 kind.form's verdicts by one writer, the simulation numbers routed; 20:40 kind.claimant, the guard's reach, the kind's reach;
20:41 faith, the coup's re-formed seat keeps A3's drop (a ruled exception to 20:17 (1)); 22:39 the transfer's wordings by one
formatter. (The chair's own hours, as its messages give them.)
