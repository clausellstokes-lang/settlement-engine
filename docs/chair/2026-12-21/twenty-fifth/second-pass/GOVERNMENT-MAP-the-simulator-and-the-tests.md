# the-simulator-and-the-tests: every place that reads the governing row (filed by the chair, 2026-12-22, for the builders of the governments; read at cb1d721e76)

Letters: N wants the government's name, P the power, S the share, I its id or address, X must be rewritten, x small or Realm only. A row whose last column is empty is told by GOVERNMENT-PLAN.md.


## What the rough fold showed

| Measured | Today | With the fold |
|---|---|---|
| Places where a power holds the seat | 159 of 360 | the same |
| Places where no power holds it (Elders or Officials) | 180 | the same |
| Places with an appointed ruler | 21 | the same |
| Places where the kind read off the council's row is not the kind of the power that holds the seat | 72 (nobles 37, merchants 33, military 2) | 0 |
| The ruler is the strongest power | 301 | 329 |
| Risk of a coup: Stable | 120 | 120 |
| Risk of a coup: Contested | 56 | 43 |
| Risk of a coup: Holding | 167 | 191 |
| Risk of a coup: Critical | 17 | 6 |
| Places with fewer powers than the least number set for their size | 34 | 80 (village 10, town 19, city 13, metropolis 38) |

# Part 1. Every place in the simulator that reads or writes the governing row


### src/domain/rulingPower.js

| Place | What it does | Letter | What must change |
|---|---|---|---|
| rulingPower.js:146 | `nameOf`: a row's printed name (`faction`, else `name`) | P | Nothing. Every caller that hands it the governing row to print the government must read `powerStructure.government` instead (listed below). |
| rulingPower.js:158 | `GOVERNMENT_DESCS`: the governing row's description by kind of the new ruler | N | The words describe the government; they must hang on the government, not on the power's row (today they overwrite the power's own `desc`). |
| rulingPower.js:182 | `governmentLabelFor`: the form a new ruler takes (through the seat table's `preferredFormOf`) | N | Re-aim to the new grid of power and way. |
| rulingPower.js:190, 202 | `withoutKind`, `withoutGoverningVerdicts`: take the stored verdicts `kind.ruler`, `body`, `office`, `form` off the ousted row | X | These verdicts are the government's, stored on the row that disappears. They must be stored beside `government`; if left, they sit on the power and follow it out of office. |
| rulingPower.js:214-220 | `governingFactionOf`: the row marked `isGoverning`, else the row whose name equals `governingName` | P | The one choke point. Must return the POWER in the seat. The fall back by name fails once the government's name is no power's name: fall back on the stored seat, and for a saved place on `holderOf` in the owner's audience. |
| rulingPower.js:250-267 | `authorityTransferEpochFor`: a signature of how often the seat changed (previous governments, and the count of `ascendant` marks by row INDEX) | X | A row fewer shifts every index, so the signature of a saved realm changes and its open war rulings are voided. Key by power's name or `id`, or fold the stored signatures too. |
| rulingPower.js:281-292 | `previousGovernmentLabelsOf`: the labels of past governments | N | Stays a list of names. Its use as other keys for a ladder (npcLadderKernel 562-577) breaks: a ladder will be keyed by a power, never by a government. |
| rulingPower.js:366-391 | lawful causes; whether the ousted ruler is `demoted` | P | Keep; "demoted" must mean "keeps its own row, out of the seat". |
| rulingPower.js:423-454 | `resolveGovernmentLabel`: avoids a government whose name is already a power's; falls back on "X Ascendant" | N | The clash cannot happen once a government is no power. "X Ascendant" is not in the owner's grid: remove. |
| rulingPower.js:467-478 | `keepsForm`, `pairLicense`: whether a form survives its new holder, read off the governing row's `kind.form.pairs` | N | Read the stored form beside `government`. |
| rulingPower.js:539-585 | `transferRulingPower`, the gate: `already_governing` when the winner is the governing row | P | The winner is compared with the power in the seat. Today a power that already holds the seat may still "take" it from its own council; tomorrow this is refused, rightly. |
| rulingPower.js:586-611 | the governing row is RENAMED to the new form and given the winner's kind; the winner gets +6 and `ascendant` | X | Must become: move the mark from one power's row to the other's, write the new `government`. No row is renamed. |
| rulingPower.js:630-636 | the old government is put back on the roster as a row of its own, `isGoverning: false`, `fell_from_power` | X | This puts a GOVERNMENT on the list of powers, which the owner forbids. The ousted power keeps its own row; no copy is made. |
| rulingPower.js:646-656 | the shares are brought to 100, one dominant kept, the clergy settled | S | Decide what the ousted power keeps and what the winner takes. Today the seat's share stays with the seat; with one number, the ruler's share leaves or stays with the power. Not decided in the brief: ask. |
| rulingPower.js:681-717 | ties renamed from the old government to the new; a new tie "{winner} is the power behind the {form}" | X | A tie between a power and its own government. Must not be written; the winner's own ties stay under its name. |
| rulingPower.js:718-726 | each loser of a coup gets a tie with the new government | P | Pair the loser with the winning POWER. |
| rulingPower.js:728-748 | `previousGovernments`, and the transfer's record (`fromGovernment`, `toGovernment`, `incumbent`, `authorityName`) | N | Keep the government's names; add the two powers' names, since the names of the governments no longer identify a power. |
| rulingPower.js:753-767 | the seat's person: rank 1 in the government's row and in the power's row, moved from the old head to the new | X | With one row there is one membership. The ruler is the power's rank 1 only where the brief's rule for the ruler says so; store the ruler. |
| rulingPower.js:776-777 |  | N |  |
| rulingPower.js:794-801 | the recent conflict's line names both governments | N | From `government`. |

### src/domain/rulingPowerCoup.js

| Place | What it does | Letter | What must change |
|---|---|---|---|
| rulingPowerCoup.js:94-119 | `coupContenders`: challengers are all powers but the governing row, and under law 2 but the holder | P | Leave out the power in the seat. Under law 1 (saved places) a holder can today rise against its own council; cured by the fold. |
| rulingPowerCoup.js:120-145 | the incumbent's weight: the governing row's share times the legitimacy multiplier; `gated` when it beats the third challenger | S | The share becomes the sum, about double where a power holds the seat: the incumbent is almost always in the field and coups grow rare. Re-tune on the few thousand places. |
| rulingPowerCoup.js:137 |  | N |  |
| rulingPowerCoup.js:169-255 | `resolveCoupVerdict`: the chance to hold from the incumbent's share; the reason lines name the incumbent | S | As above; the reason lines (N) from `government`. |
| rulingPowerCoup.js:294 |  | S |  |

### src/domain/rulingPowerSeat.js

| Place | What it does | Letter | What must change |
|---|---|---|---|
| rulingPowerSeat.js:318-349 | `legitimateRemnantOf`: after an occupation is lifted, the strongest row that is neither governing nor the occupier takes the seat back | P | Works on powers. Must be able to find the power that held the seat before (`previousGovernments` must then hold the power), or Elders/Officials where none did. |

### src/domain/seat/holderOfSeat.js

| Place | What it does | Letter | What must change |
|---|---|---|---|
| holderOfSeat.js:107 | `APPOINTED_SEAT_FORMS`: forms whose holder is an outside appointer | N | Re-aim to the grid's Steward way. |
| holderOfSeat.js:163-171 | `TRANSFER_WORDINGS`: reads the holder back out of the printed sentence of a transfer | N | Keep as it is: the only way to read an old saved transfer. New births store the holder. |
| holderOfSeat.js:263-322 | `holderOf`: finds the power behind the governing row by five rules; every rule leaves the governing row out | X | On a folded town the governing row IS the holder, so R1 to R3 find nothing or the wrong power. Read the stored holder first; keep the five rules only for the fold of a saved place. |

### src/domain/seat/seatTable.js, seatLaw.js, formVerdicts.js, seatCircumstances.js

| Place | What it does | Letter | What must change |
|---|---|---|---|
| seatTable.js:whole | `SEAT_TABLE`, `formKindOf`, `preferredFormOf`, `pairLicense`: forms by kind of holder and size | N | Replaced by the grid. `formKindOf` must still read every old name, for saved places. |
| seatLaw.js:124 | `seatsByHolder`: law version `=== 2` | X | A version 3 answers false and falls to law 1 in all nine callers. Make it "2 or later" in the same change (part 4). |
| formVerdicts.js:whole | the one writer of `kind.form` on the governing row at a rename | X | Write the verdicts beside `government`. |
| seatCircumstances.js:95-100 | `openPowersOf`: every shown power but the governing row | P | The ruler's own power drops out of the circumstances (craft-led, outside debt, occupation): a town ruled by its guilds would no longer read as craft-led. Include the ruling power. |
| seatCircumstances.js:150-152, 171-172 | the seat is vacant when the governing row carries `vacant` | X | `vacant` is a state of the SEAT. On one row it would call the power itself vacant. Move it beside `government`. |

### src/domain/worldPulse, installing and moving rulers

| Place | What it does | Letter | What must change |
|---|---|---|---|
| applyWorldPulse.js:161-189 | installs an occupier, lifts one, and calls the transfer | P | Follows `transferRulingPower`. |
| applyWorldPulse.js:952, 975 | the ruler's person before and after | P | Read the stored ruler (see gratitudeBonds 115-140). |
| applyWorldPulse.js:976, 1014-1015 | the seat's change is recorded with the governing row's id and name | P | Record the power (key) and the government's name (print) apart. |
| applyWorldPulseFactionRoster.js:59-95 | raises and lowers a power's share by its name | S | A stored change aimed at the old council's name finds no row: read it as the power in the seat. |
| applyWorldPulseFactionRoster.js:108-128 | a proposal `government_change` calls the transfer | P | Unchanged; a saved proposal by the holder now returns `already_governing`. |
| applyWorldPulseOccupationAuthority.js:121-131 | which rows are the military ones, by name and kind | P | Unchanged. |
| applyWorldPulseOccupationAuthority.js:146-156 | on conquest the governing row is cut and marked `occupied`; a military row is cut and marked `disarmed`; first match wins | X | A MILITARY power in the seat now meets only the first branch: it is never disarmed. Apply both. |
| applyWorldPulseOccupationAuthority.js:162-177 | adds a row "{occupier} occupation authority" with power 90 | X | A government's name on the list of powers. Add a power "Occupier" and name the government apart. |
| applyWorldPulseOccupationAuthority.js:285-310 | when lifted, gives back the share of rows marked `disarmed` | X | A military ruler, never marked, never gets its share back. Same cure as 146-156. |
| occupation.js:666-672 | `hasCompliantRegime`: any row marked as the occupier's friend | P | Unchanged. |
| occupation.js:1033-1049 | the transfer on liberation | P | See `legitimateRemnantOf`. |
| warDeployment.js:882-888 | the name of the power a conqueror installs | N | Split: power "Occupier", government by the grid. |
| coup.js:151, 178, 211, 230 |  | N |  |
| deploymentReturn.js:574, 589, 608 | the returning army's coup names the incumbent | N | The same. Line 589 lower-cases the name: "the military" reads wrongly as well. |
| stressorDynamics.js:875-911 | the coup stressor's reasons name challengers and incumbent | N | The same. |
| convergence.js:918-937 | a neighbour backs the incumbent or a challenger | P | Unchanged; the ruler's own power stops being offered as a challenger in saved law 1 places. |
| irregularForce.js:128-144 | the challengers' share against the incumbent's | S | The balance moves with the sum. |
| stressorGates.js:156-159 | sensitivity to upheaval by the governing row's kind | P | The kind is now the power's own. Elders and Officials need a kind (`government`). |
| stressorGates.js:985-1027 | whether a coup may arise: legitimacy and the challengers | S | Fewer rows, so in small places "no challenger" more often. |

### src/domain/worldPulse, war and foreign affairs

| Place | What it does | Letter | What must change |
|---|---|---|---|
| armyTransitKernel.js:188-196 | how the ruler weighs moving an army, by kind | P | The power's own kind. |
| envoyNegotiationPictureBuilder.js:110-117, 242, 249 |  | P |  |
| warPeaceDecision.js:106-128 | the ruler's row, its ladder and its person; compares ids and names stored in a seat's change | P | Stored ids named for the council go stale: fold them. |
| warPoliticalLoop.js:44-61 | a row's share and the roster | S | Unchanged. |
| warPoliticalLoop.js:90-166 | war weariness deposits a grievance between the governing row and every other power | P | Today the power that holds the seat can be set against its own council; cured. Line 150 stores the name: store the power as key, print the government. |
| warPoliticalLoop.js:180-232 | reads those grievances back | P | Saved keys under the council's name go stale: fold. |
| factionPairLedger.js:92-124 | the pair of governing power and challenger, by id | P | The same. |
| warRulingsNews.js:171-186, 272-289 |  | N |  |
| warSeatBooks.js:112-133 | the governing row's share | S | The sum. |
| warSeatBooks.js:141-169 | the ruler's worst rival, found where a tie's pair holds the GOVERNMENT's name | X | No tie will hold a government's name: always finds nothing. Compare with the power's name. |
| warSeatBooks.js:179-223 | the ruler's person through the ladder key of the governing row and of past governments' names | X | Use the stored ruler; past governments are no longer ladder keys. |
| warSeatBooks.js:379-389 | the signature of authority, from the epoch | X | See `authorityTransferEpochFor`. |
| warSeatBooks.js:430-433 | `seatAddressFactionId`: the address of the seat in news | P | The power's key, never printed. |
| warSeatBooks.js:477-485, 629-636, 747-755 | the governing row in the seat's private book | P | Unchanged. |
| warSeatBooks.js:689-693 | legitimacy of the seat | P | Unchanged (no row is read). |
| warTermination.js:405-445 | lines "{seat}'s own hold on the seat" | N | Reads the ruler's name, not the row. Unchanged. |
| militaryStrength.js:258-264 | the will to fight by the government's label, or by the verdict `form.war` stored on the row; prints the label | N | Read the stored verdict beside `government`; the new names ("Military Crown") need their own answers. |
| oathHolder.js:139-148 | who holds an oath: the head of the governing row's ladder | P | The stored ruler. |
| assizeKernel.js:139-179 | a court whose judges belong to a corrupt ruling body is a sham | P | The members of the council become the members of the whole power: more shams. Say which the owner wants. |
| assizeKernel.js:167-179, 370-371 | compares names, and pairs the accused's power with the governing name | X | The pair must hold the power's name. |
| treasury.js:725-733 | `resolveRulingPower`: the treasury's habits by kind | P | The power's own kind. |
| treasuryNews.js:53-58 | "{governingName} of {town}" | N | From `government`. |
| settlementPolitics.js:194-198, 225-257 | the powers as the politics sees them, with the ruling mark | P | One row fewer. |
| settlementPolitics.js:549-591 | `rulingBlocOf`: the bloc that holds the governing row, and its share | X | Today a holder and its council can form a bloc of two and so count as a ruling bloc; they become one power, below the least number of members. The bloc needs a second real power. |
| settlementPolitics.js:760-770 | whether the town is an autocracy, by the governing row's kind | N | The WAY now says this plainly (Crown, Steward): read the government, not the power's kind. |
| settlementPolitics.js:841 | who bears a burden: members of the bloc outside the seat | P | Unchanged. |
| settlementStrategy.js:1186 | aims by the ruler's kind (`governingCoalition`) | P | The power's own kind. |
| informationStatecraft.js:1040 | whether merchants rule | P | Becomes truer (merchants behind a Town Council were not seen). |
| peaceTermsAppraisal.js:149 | the victor's kind of ruler | P | As above. |
| supplyWebWarfare.js:829 | the ruler's kind | P | As above. |
| beliefMap.js:855-868, 873-926 | `pickGoverningFaction`, `governingCoalition`: the row marked, else the strongest | P | Unchanged in code; one row fewer. The "else the strongest" is wrong for Elders/Officials only if the mark is lost. |
| pulseKernel.js:755-773 | the news of a split council: "the {kind} power reads ... than the seat" | N | The words say "council" of any government, a Crown too: draw from the way. |

### src/domain/worldPulse, character and news

| Place | What it does | Letter | What must change |
|---|---|---|---|
| disposition.js:161-181, 418-435 | weighs each person's temper by the governing row's share | S | The share multiplies every person alike and cancels: no change. |
| disposition.js:257, 542, 578 (406) | the town's temper by the ruler's kind | P | The power's own kind. |
| dispositionNews.js:121-134 | "house" in the news: `governingName`, else the row | N | From `government`. |
| lineageClaim.js:78-86, 586 | the ruling house of a daughter town by `governingName` | N | From `government`; the stored claim keeps its words. |
| lineageNews.js:48-58, 149 | the same in the news | N | From `government`. |
| migrationKernel.js:162-172 | the picture of a culture: the ruler's kind and `governingName` | N | The two towns' GOVERNMENT names are compared as strings; read `government`. The kind is P. |
| migrationKernel.js:301 |  | P |  |
| urbanFabricKernel.js:359-360 | what the ruler builds, by kind | P | The power's own kind. |
| generosityKernel.js:303-312 (415, 695) | "the governing kind" is the kind of the STRONGEST row, not of the governing row | X | Wrong today where the strongest does not govern. Read the seat. |
| gratitudeBonds.js:115-140 | the ruler's person: rung one of the governing row's ladder | X | Rung one of a whole power need not be the ruler (Elders, a Council's head). Read the stored ruler. |
| religionLegitimacy.js:165-167 | the government's leaning in faith: `form.faith` stored on the row, else the label | N | Beside `government`; the new names need answers. |
| religionLegitimacy.js:230-326 | the ruler seen by the faith: kind, members, share | S | Members and share are the whole power's; the lens strengthens with the sum. |
| religionLegitimacy.js:512 | the faith's target for legitimacy, by the label | N | From `government`. |
| religionState.js:686, 773, 796 |  | N |  |
| religiousContest.js:195, 873, 945 | the same | N | From `government`. |
| clergyTraitPlane.js:180-184, 260-264 | the religious rows | P | Unchanged. |
| traditionsKernel.js:526-527 | words "the seat's standing" | N | Unchanged. |
| commonsVoiceKernel.js:223-225, 302 | words "the seat" | N | Unchanged. |
| factionCapture.js:194-195 | "{power} has taken the settlement's governing machinery into its hands" | N | Names a captured power; check it is not said of the power that rules already. |

### src/domain/worldPulse, the powers' contest

| Place | What it does | Letter | What must change |
|---|---|---|---|
| factionCompetition.js:107-123 | a power's key: `save:slug of id or name` | X | Saved states under the council's name are orphans after the fold: move or drop them in the fold. |
| factionCompetition.js:142-151, 256-273 | share of a row; the strongest rows | S | The ruler now leads the list more often. |
| factionCompetition.js:276-346 | one state for every row, the council too; the first two others are its rivals | X | The council is today the first rival of nearly every power; after the fold each power gets another. Behaviour moves, nothing breaks. |
| factionCompetition.js:299 | the government a power would like | N | From the new grid's nudge (each power's liking for a way). |
| factionCompetition.js:371-400 | drops states no row answers for three ticks | P | This is what clears the orphans. |
| factionCompetition.js:467-478 | the ruler for the war's opposition | P | Unchanged. |
| factionCompetition.js:605-663 | writes states back on rows by key | P | Unchanged. |
| factionCompetition.js:810-830 | who opposes a war: all but the governing row | P | The holder stops opposing its own council. |
| factionCompetition.js:834-910 | `governmentChallenge`: ANY strong power may move to change the government | X | The governing row is not left out. With the sum the ruler is the strongest and would propose to overthrow itself. Leave out the power in the seat. |
| factionCompetition.js:1027-1070 | rivalry between two powers | P | Unchanged; the pair power and its own council disappears. |
| factionDensityKernel.js:237-300, 410-411, 584-665 | adds and removes powers toward a number for the size | X | The numbers count the council as a power. One row fewer falls under the least, and the realm would invent powers. Recount (next two rows). |
| factionDensityKernel.js:374-380 |  | X |  |
| factionDensityKernel.js:555-556 | "may lose a house, but never its government" | N | Unchanged. |
| density/densityBands.js:123-130 | how many powers each size holds (thorp 1 to 1 up to metropolis 7 to 10), the council counted | X | Recount without it. A thorp of one row is Elders alone. |
| density/densityCadence.js:125-190 | which power may be folded away: never the governing row | P | Never the power in the seat; it was foldable while its council was not. |
| density/factionLifecycle.js:138-214 | an empty governing row is an interregnum, not an end; the news names the house | N | State from the seat; the name from `government`. |
| thievesGuild.js:22-32 |  | X |  |
| thievesGuild.js:63-122 |  | S |  |
| supplyKernel.js:818-864 |  | S |  |
| espionagePresence.js:127-165 | the powers a spy may be placed with | P | One row fewer. |
| corruptionImpair.js:53-85 | marks a power corrupted, found by name | P | Unchanged. |

### src/domain/worldPulse, the people's ladders

| Place | What it does | Letter | What must change |
|---|---|---|---|
| npcLadderFactionMembership.js:40-76 | a ladder's key `fac.<name>`; who belongs, by membership's name | X | Saved ladders of the council are under a key that vanishes. The fold must move them to the power, or drop them and keep the power's own. |
| npcLadderKernel.js:267, 560-577 | the governing ladder, looked for under past governments' names too | X | Past governments are no keys. |
| npcLadderKernel.js:629-672 | one ladder for each row; the first of two rows with one key wins | P | A person who was rank 1 in both rows stands once. |
| npcLadderKernel.js:767 | a ladder backed by the ruling bloc | P | Unchanged. |
| npcLadderKernel.js:821-845 | heirs, only for the governing row | P | Heirs of the seat, now drawn from the whole power. |
| npcLadderKernel.js:863-883 | the seat's change, with id and name of the governing row | P | Key and print apart. |
| npcLadderKernel.js:1143-1156 | ladders cut short by a coup | P | Unchanged. |
| npcLadderState.js:163-183 | who is eligible, by rank in the power | P | The council's members and the power's merge into one ranking. |
| npcLadderState.js:673-722, 837-849 | stores `governingFactionId` and name with a seat's change | X | Stored under the council's id: fold. |
| npcLadderState.js:736, 817-919 | reads and writes ladders by key | P | See the first row. |
| npcLadderGoals.js:56-57, npcLadderChallenge.js:108-109 | aims and character by kind of power | P | Elders and Officials read `government`. |
| npcCirculationTable.js:278-283, npcVerdictTable.js:269-274, npcLedger.js:1045-1051, houseLedger.js:282-284, brokeragePatronage.js:119-132, npcVerdictApply.js:260-272, npcAgency.js:297-313, institutionLifecycle.js:600-608 | each walks the roster for a name or an id | P | No question of the ruler is asked. `npcAgency` takes the FIRST membership at rank 1: with two rows it could be the council's, now the power's. |
| npcVerdictApply.js:400 |  | N |  |

### src/domain/worldPulse, no row read (checked)

| Place | What it does | Letter | What must change |
|---|---|---|---|
| causeVocabulary.js:140; mobilization.js:176; warSiegeVerdict.js:329; occupation.js:643; feasibilityGate.js:203; warCapacityReads.js:253; upswingKernel.js:146, 879-888; momentum.js:836, 1108-1115; commonsVoiceKernel.js:75, 169-176; generosityUpdates.js:91-103; traditionsKernel.js:298, 431-438; assizeKernel.js:106-113; religionState.js:771, 789; stressorGates.js:504, 665, 746, 851, 990; stressorDynamics.js:114; pulseKernel.js:717-718; tierOutcomeApply.js:353 | legitimacy, capture state or a clock on `powerStructure`, no roster | - | Nothing. |
| warReceiptPools.js:207-628; sovereigntyReceiptPools.js:89-143; grammarReceiptPools.js:169-216; informationReceiptPools.js:59-135; stressors.js:104-109, 140; realmEvents.js:98; sovereigntyIntent.js:280-295; sovereigntyNews.js:181, 201; conquestFeasibility.js:556-570; treatyBreach.js:58; convergence.js:249-301, 668, 1300-1343; convergenceReactive.js:76; calamityKernel.js:402 | written lines that say "the seat" or "the council" of any town | N | Nothing breaks. Those that say "the council" (warReceiptPools 218, 309, 321, 363, 511, 550; sovereigntyReceiptPools 132, 143; grammarReceiptPools 183; informationReceiptPools 92; stressors 109; realmEvents 98) are wrong of a Crown, an Office and a Steward: say "the seat". |
| candidateEvents.js:427-507; decisionTier.js:45, 87-106, 204; changeAuthorityPolicy.js:207-213; warRulingsEvidence.js:175; habitForkRegistry.js:740; worldPulseFeedCuration.js:46; npcLadderKernel.js:845; negotiationEvaluation.js:107-116; negotiationPictures.js:50, 144 | names of rules and kinds of change | - | Nothing. |

### src/domain/events

| Place | What it does | Letter | What must change |
|---|---|---|---|
| mutateWorld.js:737-757 | the change of ruling power by the maker's hand; line "the government now sits as a ..." | N | The line from `government`. The event itself follows the transfer. |
| mutateWorld.js:1194-1203 | legitimacy | - | Nothing. |
| affordanceManifest.js:147; targetRosters.js:49 | the list of powers an event may be aimed at | X | Offers the government as a power today. Cured when the row goes; until then it breaks the owner's order. |
| affordanceManifest.js:209-223, 285, 758-803 | powers with houses, corrupt powers, suggestions | P | One row fewer. |
| affordanceManifest.js:227-233 | who may be given the seat: all but the governing row | P | Leaves out the ruling power. Today it is offered. |
| affordanceManifest.js:455-468, 706-708 | when the event is allowed, and its refusals | N | Words from `government`; Elders/Officials must be a lawful target (giving the town back to its own people). |
| registry.js:572-573; registryProse.js:137-139 | "Change ruling power"; "Hand the government to a different authoritative power" | N | The words may stand; the maker may now also want to choose the WAY. |
| registryRerunKeys.js:44-87 | which parts are made again after an event | - | Nothing. |
| factionResponses.js:34-76 | one answer for each row by its kind | X | A Military Council and a Military both answer: the watch speaks twice. Cured by the fold. |
| factionResponses.js:457-473 |  | N |  |
| mutateHelpers.js:47-174 | finds and replaces a power by id or name | X | A logged event aimed at the old council's name finds nothing when it is played again: read it as the power in the seat. |
| mutateEntities.js:381-431 | adds a power, refusing a name already held | P | Must also refuse a government's name and "Elders", "Officials". |
| batch.js:172, 386-400 | names already used in a batch | P | The same. |
| undoEvent.js:116-134, 474-491 | undo of a change of ruler puts back `powerStructure` as stored | X | An old entry puts back the two-row shape: fold again after an undo. The people's ranks moved by the transfer are not in the copy either (true today). |

# Part 2. The tests


## 2a. Files that pin a government, a power, a share, the seat, the ruler or a coup: 218 (140 to re-aim, 78 stand)

| File | Lines | What it guards | Verdict | Why | Forges under | Trial |
|---|---|---|---|---|---|---|
| tests/architecture/powerKindNameReads.test.js |  |  |  |  |  |  |
| tests/components/compromisedTag.test.jsx |  |  |  |  |  |  |
| tests/components/editNamesFactionRoster.test.jsx | 120 | renaming a power also renames `governingName` | re-aim | renaming a power must no longer rename the government |  |  |
| tests/components/engineSections.test.jsx | 88 | the list of past governments prints | stands | names of past governments, still names |  |  |
| tests/components/goalNotCrossed.test.jsx |  |  |  |  |  |  |
| tests/components/handlerNotCrossed.test.jsx |  |  |  |  |  |  |
| tests/components/institutionLinkBlockContainer.test.jsx | 241, 287, 324 | a house's link opens within the powers' list | stands | shape of the page only | oldest | green |
| tests/components/institutionsInverted.test.jsx | 212, 276, 277, 278, 294, 295, 300, 302, 303, 308, 309, 337 | the houses' page names the powers each backs | stands | hand-built powers; names stand in for any |  |  |
| tests/components/kindClaimNotFlat.test.jsx | 109 | the shown words of every row but the governing one | re-aim | walks forged rows; the ruler is now a full power with words of its own | today | red 3 |
| tests/components/npcCardAllegianceHandler.test.jsx | 43 | the card's line of a quarrel "Military Council vs Merchant Guilds" | re-aim | a government as a party to a quarrel | today | red before too |
| tests/components/powerGovernanceAccount.test.jsx |  |  |  |  |  |  |
| tests/components/powerSeatRender.test.jsx | 99, 117 | the Power page says who rules once | re-aim | the ruler prints as government plus power; the crisis note and `vacant` leave the row | today | red before too |
| tests/components/powerStrata.test.jsx | 165, 174, 214 | the tiers of powers, "Holds power", the risk of a coup | re-aim | the button is on "Town Council"; the pinned "Holding" is a figure of the share | today | red 2 |
| tests/components/powerTabSupport.test.jsx | 229, 311, 315 | the houses behind each power | re-aim | reads `modifier` off the governing row and prints "Town Council" in the list | today | red 2 |
| tests/components/seatHolderOnThePage.test.jsx | 163 | the page names the same ruler as the record | re-aim | the chain gains the government apart from the power | today | red 2 |
| tests/data/basePowerNames.test.js |  |  |  |  |  |  |
| tests/data/basePowerNamesWords.test.js | 78, 79, 81, 110 | a power's name inside a sentence; the headline of who holds the seat | re-aim | "Elder Council holds the seat" is said of a government as a power |  |  |
| tests/data/cultureOfficeTitles.test.js | 82, 83, 84, 85, 87, 88, 137, 138, 144, 263, 312, 313, 314, 315 | an office's title by family, size and culture | re-aim | keyed by the old governments; the grid gives new ones ("Wizard King" too); the old names must still answer |  |  |
| tests/data/cultureTrueFallbacks.test.js | 122, 125 | no fall back table prints a wrong culture's title | stands | old names still read |  |  |
| tests/data/foundingSeeds.probe.test.js |  |  |  |  |  |  |
| tests/data/governmentNameAliases127.test.js |  |  |  |  |  |  |
| tests/data/tailHouses9GovernanceAbsence.test.js | 84 | no house says there is no government | stands | reads `government` only | today | green |
| tests/design/organicOneForm.test.jsx | 150 | a label has one form | stands | a sample |  |  |
| tests/design/organicSectionList.test.jsx |  |  |  |  |  |  |
| tests/domain/advanceReligionStates.test.js | 108, 172 | the faiths' shares add to 100 | stands | faiths, not powers |  |  |
| tests/domain/backingBase.test.js | 42, 43, 116 | which powers a house backs under each form of government | re-aim | every form's row (Town Mayor, Headman's Authority, Royal Authority) moves to the grid | oldest | green |
| tests/domain/bar6PowersCards.test.js | 125, 146, 147, 148, 151 | the words on the powers' cards, by seed | re-aim | forged seats; `seatMembersOf` reads the governing row | today | red 1 |
| tests/domain/bar8DesksDef.test.js | 181 | the defence page's words, by seed and form | re-aim | the forms change | today | green |
| tests/domain/boughtHallNames.test.js |  |  |  |  |  |  |
| tests/domain/boughtHallReaders.test.js |  |  |  |  |  |  |
| tests/domain/coherence/readerBattery.test.js |  |  |  |  |  |  |
| tests/domain/coherence/vocabularyPageFindings.test.js | 327, 422, 424 | the same, words by facts | stands | text only |  |  |
| tests/domain/coherenceBattery.test.js | 70 | the battery finds a ruler with no person, by a forged village | re-aim | the finder reads the holder's rules | today | green |
| tests/domain/corruption.test.js |  |  |  |  |  |  |
| tests/domain/corruptionTraitGate.test.js | 230 | who can be corrupted | stands | the house in the tie |  |  |
| tests/domain/corruptionWebPins.test.js | 138, 473 | the web of corruption names the house | stands | a house |  |  |
| tests/domain/coupEvents.test.js | 35, 37, 39, 324, 325, 340 | a coup changes the seat, the names and the shares | re-aim | `governingName` "Military Council"; the old council as a row; the undo |  |  |
| tests/domain/crisisCast.test.js | 106, 171 | who is on stage in a crisis | re-aim | "Town Council" as a power; "Occupation Authority" as a power that gains | oldest | green |
| tests/domain/crisisFactFindings.wants.test.js | 21, 33 | what a person wants in a crisis | stands | "the people of the Elder Council" is a hand line; see if the words stay |  |  |
| tests/domain/crisisHooks.test.js | 196, 200, 229, 252 | the hooks of a crisis | re-aim | "the occupier's orders come through Occupation Authority"; "Oswin Hale of Town Council" | today | red before too |
| tests/domain/crisisNamesWhatItHolds.test.js | 84 | the crisis names only what is there | re-aim | the creditor as the governing row | today | red before too |
| tests/domain/customContent.test.js | 43 | a maker's item is known for a power or a house | stands | input text |  |  |
| tests/domain/dailyLifeAtoms.test.js | 136 | the facts daily life may use | stands | `government` named, still true |  |  |
| tests/domain/dailyLifeOffice.test.js | 98, 99, 102, 134, 135, 138, 141, 147, 153, 154, 247, 248 | the five facts about the office, by every form in the seat table | re-aim | walks the seat table | today | red 3 |
| tests/domain/dispatchEV.kernel.integration.test.js |  |  |  |  |  |  |
| tests/domain/display/arcaneNoneLeftOutBesideAMage.test.js | 30, 46 | a town ruled by mages is not told it has none | re-aim | "Arcane Council" as the governing row | today | green |
| tests/domain/display/publicSafe.test.js |  |  |  |  |  |  |
| tests/domain/display/tensionCauseAtoms.walker.test.js |  |  |  |  |  |  |
| tests/domain/divineMandate.test.js | 80 | a faith backs a ruler | stands | by label; add the new names |  |  |
| tests/domain/dossier/conflictHookPlural.test.js | 68 | a party's name and number agree | stands | hand lines |  |  |
| tests/domain/dossier/criminalHouseNoDefault.test.js |  |  |  |  |  |  |
| tests/domain/dossier/houseBacksPush.test.js | 39, 41, 54, 55, 56, 64, 69, 71, 77, 79, 85, 93, 100, 101, 102, 103, 107, 108, 109, 110, 113, 116 | a maker's push of a house between two powers | stands | any two names | oldest | green |
| tests/domain/dossier/powerSupport.test.js | 190, 201, 212, 222, 226, 227, 250, 253, 254, 312, 388 | what holds up each power, the ruling one too | re-aim | "Merchant Guild Council" and "Town Council" take houses as powers; the house's push must land on the power | oldest | green |
| tests/domain/dossier/seatHolder.test.js | 195, 196, 197, 233, 234, 239 | who rules has one answer | re-aim | the chain under the governing row's name | today | red 3 |
| tests/domain/dossier/supportAboveNought.test.js | 38, 52 | a share of nought does not back | stands | any names |  |  |
| tests/domain/editOperations.test.js | 393, 396, 398 | the editor's "set the power that holds" moves the mark and never writes `governingName` | re-aim | the government now changes with the power by the grid, so the edit must write it |  |  |
| tests/domain/eventBatch.test.js | 94 | a batch's names resolve | stands | target text |  |  |
| tests/domain/events/dialClamps.test.js | 112 | the event's choices stay in range | stands | the causes stay |  |  |
| tests/domain/events/imposeCorruption.test.js |  |  |  |  |  |  |
| tests/domain/events/targetFirstIndex.test.js | 96 | every event has its targets | stands | a house's name |  |  |
| tests/domain/events/undoSnapshotSubtree.test.js | 77 | undo puts the old ruler back | re-aim | asserts on `governingName`; add the fold after undo |  |  |
| tests/domain/explanation.test.js | 258 | why a power stands as it does | re-aim | "Town Council" explained as a power | oldest | green |
| tests/domain/factionArchetypes.test.js |  |  |  |  |  |  |
| tests/domain/factionNamePrecedence.test.js | 174 | `faction` before `name` | stands | a row's fields |  |  |
| tests/domain/factionProfile.test.js | 64, 230, 283 | a power's profile, its share's cause | re-aim | the governing row's cause line |  |  |
| tests/domain/factionRename.test.js | 283, 503, 507, 521, 547, 548 | every place a power's name is held moves with it | re-aim | `governingName` and `government` are in its list and must leave it | oldest | red before too |
| tests/domain/facts/guild.test.js | 20 | a guild is present | stands | a hand-built row |  |  |
| tests/domain/facts/rivalPower.test.js | 25, 32 | a power near the ruler's strength | re-aim | compares with the governing row's share: now the sum |  |  |
| tests/domain/facts/rulerKind.test.js | 25, 27 | the kind of ruler by the government's name | re-aim | the new names need a kind; the old answers stand |  |  |
| tests/domain/facts/rulingBody.test.js | 51, 54, 55, 57, 59, 60 | whether a body of many rules | re-aim | the WAY says it now; the old names stand |  |  |
| tests/domain/foreignSeatResolver.test.js | 290, 292, 320 | who takes the seat back when an occupier leaves | re-aim | "Occupation Authority" as the governing row |  |  |
| tests/domain/formVerdicts.test.js | 44, 74 | the one writer of the form's verdicts | re-aim | they are written beside `government` |  |  |
| tests/domain/fortuneLawWiring.test.js | 271 | the fortune law is wired | stands | names the seat law's file only |  | green |
| tests/domain/governanceAccount.test.js |  |  |  |  |  |  |
| tests/domain/governmentNameClassifiers127.test.js |  |  |  |  |  |  |
| tests/domain/governmentRenameStores127.test.js | 58, 63, 64, 68, 69, 70, 71, 78, 80 | the maker's rename of the seat stores what the old name said | re-aim | by seed; verdicts on the row | today | red 3 |
| tests/domain/gratitudeBonds.test.js | 81, 82, 85, 86, 87, 88, 89 | thanks go to the ruler's person | re-aim | `governingLadderFkeyOf` |  |  |
| tests/domain/hookEscalation.test.js | 290 | a hook grows through its stages | stands | a sample's "Mayor and Council" |  |  |
| tests/domain/institutionLifecycle.test.js | 289, 497 | which houses may close | stands | a house |  |  |
| tests/domain/institutionsForCategory.test.js | 42 | a kind's houses | stands | "Town Council Hall" is a house |  |  |
| tests/domain/irregularForce.test.js | 155, 172 | the coup's field under irregular force | re-aim | figures of the governing row's share |  |  |
| tests/domain/legitimacyPlacePrecondition.test.js | 43 | one writer of the place row | stands | one writer still |  |  |
| tests/domain/mandateTemperReach.test.js | 110, 113, 122, 130, 139, 140 | a faith's fit with a government | stands | by label |  |  |
| tests/domain/meritsPlace.test.js | 47 | the merits of rule read the birth's own place | re-aim | the place is a figure of the ruler's share, by seed | today | green |
| tests/domain/migrationWithMortality.test.js | 327 | people move and are counted | stands | a stored picture's `governingName`; follows the key's name |  |  |
| tests/domain/npcCirculation.test.js | 261, 262, 286, 377 | a person takes up a place elsewhere | stands | the power's name in a hand town |  |  |
| tests/domain/npcLadderFactionKey.test.js | 62, 63, 64, 65 | a ladder's key comes from `faction` | stands | "City Council" as a sample |  |  |
| tests/domain/npcVerdictApply.test.js | 136, 221 | a person loses a place | stands | a hand town |  |  |
| tests/domain/npcVerdictTable.test.js | 336, 349 | the table of verdicts | stands | a hand town |  |  |
| tests/domain/occupationLiberationUninstall.test.js | 202, 269, 423 | what an occupation adds and takes away | re-aim | "Occupation Authority" on the list of powers |  |  |
| tests/domain/pdfCureCrimeIsGovtBorne.test.js |  |  |  |  |  |  |
| tests/domain/people/dualHatReaders.test.js |  |  |  |  |  |  |
| tests/domain/people/seatKeeper.test.js | 35, 36, 37, 38, 39, 40, 41, 42, 43, 74, 87 | an empty seat names no one | re-aim | `vacant` on the row; titles by the grid | today | red before too |
| tests/domain/people/seatKeeperStyledName.test.js | 25, 29 | the keeper's styled name | re-aim | by seed | today | green |
| tests/domain/people5bEditOps.test.js |  |  |  |  |  |  |
| tests/domain/personMention.test.js | 19, 20, 97, 98 | a second mention is short | stands | hand lines |  |  |
| tests/domain/plotHooks.test.js | 171 | the hooks are collected | stands | a hand line |  |  |
| tests/domain/powerKindKeepsOnRename.test.js | 93, 118, 121, 155, 179, 184, 185, 216, 255, 271, 289, 291, 293, 599, 765, 807, 852, 870, 939, 942, 1035, 1050, 1075, 1076 | a power's kind does not hang on its name | re-aim | a rename of the governing row, by seed: now two things to rename | today | red 11 |
| tests/domain/powerProseNameInSentences.test.js | 179 | a power's form in a sentence | re-aim | a sample; the fold turned it red: its towns and sentences are written out | today | red 1 |
| tests/domain/powerRenameCascadeHomes.test.js |  |  |  |  |  |  |
| tests/domain/powerRenameReaderMutants.test.js |  |  |  |  |  |  |
| tests/domain/powerRenameTensionKeyed.test.js | 52, 63, 66, 86, 90 | a tie's line moves with its power | re-aim | by seed, "Elder Council" | today | red before too |
| tests/domain/powerRenameTokens.test.js | 94 | the narration's marks move with the power | re-aim | "Town Mayor" as a power |  |  |
| tests/domain/powerRenameWritesOnce.test.js | 161 | a rename writes once | re-aim | by seed, "Elder Council" | today | red 2 |
| tests/domain/powerSentenceName.test.js | 24, 29, 30 | a name in a pulse line | stands | samples |  |  |
| tests/domain/powerStateProseDesk.test.js |  |  |  |  |  |  |
| tests/domain/religionLegitimacyFactionKey.test.js | 111, 175, 219 | the faith finds the ruling power | re-aim | "Merchant oligarchy", "Elder Council" as the governing row, by seed | oldest | red 1 |
| tests/domain/roleHandOver127.test.js | 54 | a title passed to another person | re-aim | membership in `governingName` | today | red before too |
| tests/domain/rulerPlace.test.js | 17, 18, 24, 25, 33, 34, 41, 45, 46, 51 | the ruler's place among the open powers | re-aim | the place is counted by the governing row's share: the sum puts the ruler first more often |  |  |
| tests/domain/rulingPower.test.js | 52, 75, 154, 155, 159, 160, 161, 164, 165, 173, 175, 206, 229, 230, 234, 240, 244, 245, 246, 247, 355, 380 | the coup's field, the verdict, the transfer | re-aim | the whole transfer is rewritten; the coup's figures move with the sum |  |  |
| tests/domain/seat/holderOfSeat.test.js | 109, 174, 197, 211, 214, 229, 258, 263, 264, 272, 273, 280, 288, 299, 300, 317, 318, 327, 328, 335, 336, 351, 368, 375, 376, 377, 379, 390, 477, 484, 526, 551, 553, 567, 571, 597, 603, 604, 610, 611, 622, 623, 638, 639, 644, 645, 658, 659, 660, 668, 669, 670, 671, 673, 682, 685, 701 | the five rules that find the holder | re-aim | kept for old saves only; new births read the stored holder |  |  |
| tests/domain/seat/seatChainHolder.test.js | 105, 106, 108, 188, 189, 190, 193, 194, 195, 198, 210, 213, 250, 251, 255, 269, 270, 273, 274, 277, 294, 303, 313, 320, 321, 338, 339, 344, 347, 348, 349, 357, 367, 386, 389, 462, 463, 465, 472, 473, 475, 477, 478, 484, 485, 488, 489, 490, 492 | the chain names the holder and its person | re-aim | the form is no row | today | red 1 |
| tests/domain/seat/seatContest.test.js | 144, 145, 148, 159, 179, 183, 184, 210, 255, 273, 384, 385, 417, 418, 419, 432, 439, 445, 487, 493 | the holder never contests its own seat | re-aim | by the two rows |  |  |
| tests/domain/seat/seatLawSavedTown.test.js | 113, 114, 116, 122, 264, 269, 275, 283, 291, 292, 302, 309, 310 | a saved town keeps its law | re-aim | the fold must be added; the law's promise stands | today | red 2 |
| tests/domain/seat/seatTable.test.js |  |  |  |  |  |  |
| tests/domain/seat/seatTransfer.test.js | 131, 132, 137, 140, 159, 177, 179, 180, 189, 191, 196, 202, 209, 214, 229, 232, 252, 254, 268, 282, 287, 296, 303, 305, 313, 314, 409, 415, 416, 459, 463, 575, 583, 584, 597, 603 | a transfer under the seat law | re-aim | the form kept or changed by the grid |  |  |
| tests/domain/seatHatsFace127.test.js | 67, 93 | the seat's words fit the person | re-aim | by seed | today | red before too |
| tests/domain/seatLawWiring.test.js | 75, 86, 95, 120, 128, 142, 143, 144, 156, 161, 174, 178, 201, 208, 218 | the law is wired and lit at 2 | re-aim | a new version moves the pinned 2 |  | green |
| tests/domain/settlementMigrations.test.js | 379 | old records are brought to the present shape | stands | a house in a tie; ADD a case for the fold if it is a step here |  |  |
| tests/domain/settlementQuickGuide.test.js | 426, 428, 439 | the short guide's line "who governs" | re-aim | reads `governingName` and the governing row | oldest | green |
| tests/domain/siegeArrivalGate.test.js | 210 | a siege waits for the army | re-aim | "Atlas occupation authority" as a power |  |  |
| tests/domain/siegeTermination.test.js | 217 | how a siege ends | re-aim | the same |  |  |
| tests/domain/simulationSpine.test.js | 736 | the spine names the government | stands | by `government` | oldest | green |
| tests/domain/tailCrisisBatch8.test.js |  |  |  |  |  |  |
| tests/domain/tailDisplayCivic3V1.test.js | 110 | a power after an article | re-aim | a sample; the fold turned it red: its towns and sentences are written out | today | red 1 |
| tests/domain/tonightOwnGoal.test.js | 121 | a person's want in one place | re-aim | "the people of the Elder Council", by seed | today | red before too |
| tests/domain/townEdit/backsFeed.test.js | 66, 68 | a push feeds the shares | stands | a rule of labels only | oldest |  |
| tests/domain/townEdit/houseBacks.test.js | 31, 34, 36, 52, 61, 68, 71, 93, 97, 99, 107, 112, 117, 123, 124, 130, 131, 132, 133, 134, 136, 137, 138 | a house's backing through the one door | re-aim | the council is the governing row it backs |  |  |
| tests/domain/townEdit/houseBacksHiddenTie.test.jsx |  |  |  |  |  |  |
| tests/domain/townEdit/houseCrisisPeople.test.js | 45, 48 | a crisis added changes only the difference | re-aim | people of "City Council", by seed | oldest | red 1 |
| tests/domain/townEdit/powerRename.test.js | 68, 173 | renaming through the one door | re-aim | the seat's name is renamed as a power | oldest | red 1 |
| tests/domain/townEdit/townWeight.test.js | 135 | weight of a town's houses | re-aim | "Council" 73 as a power | oldest |  |
| tests/domain/traditionDescription.test.js | 120, 222, 223, 313, 315, 351, 378, 691 | a tradition's words | re-aim | "the Town Council" listed among its powers | oldest | red before too |
| tests/domain/urbanFabricKernel.test.js | 106 | what stands where | stands | a house's name |  |  |
| tests/domain/userEdits.test.js | 118 | which fields a maker may change | stands | the mark is still not one |  |  |
| tests/domain/voices/powerCardIdRoads.test.js | 25, 33, 34, 41, 42 | a power card's key | stands | old and new names of one seat, for old saves |  |  |
| tests/domain/voices/voicePlan.test.js | 281, 586, 587, 589, 590, 595, 621, 626, 627, 640, 704, 705, 707, 840, 846, 1000, 1001, 1003, 1247 | who speaks | re-aim | the governed's members are the council's | today | red 10 |
| tests/domain/voices/voicesRulesHeld.test.js | 202 | the filled lines | stands | a sample | today | green |
| tests/domain/warDeployment.test.js | 391, 515, 673 | an army conquers | re-aim | "{name} occupation authority" as a power | oldest | green |
| tests/domain/warFaithStateProseDesk.test.js | 661 | the war and faith page | stands | by label |  |  |
| tests/domain/warMachineObeysPolitics.test.js | 113 | a coup by war changes the governing row | re-aim | the row is no longer renamed |  |  |
| tests/domain/warStatusLive.test.js | 193 | who occupies, on the page | re-aim | "Iron Legion occupation authority" |  |  |
| tests/domain/worldPulseRulebook.test.js | 313 | a proposal of a change arises | stands | the kind only |  |  |
| tests/edgeFunctions/governmentNamesEdgeSrc127.test.js | 53, 54 | the AI's brief takes an old and a new name alike | re-aim | the government leaves the list of powers in the brief; by plan seeds | today | green |
| tests/generators/arcaneAdvisoryNotOnHolder.test.js | 41, 53 | the ruler is not told it stands outside the seat | re-aim | "Arcane Council" beside "Mages" | today | red before too |
| tests/generators/bar4HistoryOneTelling.test.js |  |  |  |  |  |  |
| tests/generators/bar8People.test.js | 79 | a person's words fit the house | stands | hand cases | today | red before too |
| tests/generators/bar8Powers.test.js | 177, 188 | each cured rule on its towns | re-aim | "Elected Reeve" as a power, by seed | today | red 1 |
| tests/generators/claimsReadAfterConserve.test.js | 20, 23, 58 | a sentence fits its word | stands | hand cases |  |  |
| tests/generators/conflictCast.test.js | 65, 100 | every quarrel declares its parties | re-aim | a government's row as a kind of party |  |  |
| tests/generators/conflictRulingIssue.test.js | 34 | the quarrel over a refused ruling | re-aim | "The Military Council and the Landed Gentry", by seed | today | red before too |
| tests/generators/conflictTouched.test.js | 65 | the powers a quarrel touches | re-aim | "Town Council" as a party |  |  |
| tests/generators/densityLaw.test.js | 1195, 2243, 2276, 2283, 2306, 2431, 2509 | how many powers each size holds | re-aim | counts the council; `coupContenders` on one row | oldest | red 4 |
| tests/generators/densityTrimRelationships.test.js |  |  |  |  |  |  |
| tests/generators/fortuneLawMerits.test.js | 205 | the merits of rule at birth | re-aim | the ruler's place, by seed | today | red 4 |
| tests/generators/fortuneLawSafety.test.js | 344 | safety against the size's usual | re-aim | the ruler's place is 2, by seed | today | red 1 |
| tests/generators/governmentMatchers127.test.js | 22, 23, 24, 25, 27 | the word matchers read a renamed government | stands | old names; add the new |  |  |
| tests/generators/hookTruthAtBirth.test.js | 76, 89, 98 | a false hook is not stored | re-aim | three seeds' governments | today | red before too |
| tests/generators/neighbourFactionRenorm.test.js | 69 | a neighbour's power joins the shares | stands | only a least figure | oldest |  |
| tests/generators/nobleLineNamesTheSeat.test.js | 21 | the nobles' line names the seat | re-aim | "Ducal Governorship", by seed | today | green |
| tests/generators/npcCrimeSignalWriters.test.js |  |  |  |  |  |  |
| tests/generators/occupierRelationLine.test.js | 40, 53, 54, 55, 59, 61 | the line between ruler and occupier | re-aim | "The Merchant Guild Council gives the orders and the Military Council carries them out" |  |  |
| tests/generators/people/castMembersBeforeBase.test.js | 26, 36, 62, 66, 70 | who is a member | re-aim | the ruler's name, by seed | oldest | red 2 |
| tests/generators/people/castPowers.test.js | 151, 157, 159, 167, 174, 190, 191, 194, 195, 198, 215, 218, 220, 221, 222, 315, 316 | the powers' people | re-aim | houses land on "Elder Council" | oldest | red 4 |
| tests/generators/people/dualHatPoliticalMass.test.js | 88, 90, 92 | a person in two rows counts once | re-aim | there is one row: the count ends | today | green |
| tests/generators/people/goals.test.js | 298 | the goals | stands | "the head of Elder Council" as a sample title |  |  |
| tests/generators/people/hallCapture.test.js | 198, 300 | a captured hall | re-aim | the governing row's fields |  | red 1 |
| tests/generators/people/handlerPoolAdmits.test.js |  |  |  |  |  |  |
| tests/generators/people/mintedFaceUnderworld.test.js |  |  |  |  |  |  |
| tests/generators/people/nameRowsNorse.test.js | 60 | the Norse names | stands | a sample |  |  |
| tests/generators/people/npcConstraintPools.test.js | 103 | what limits a person | stands | a house | today | red before too |
| tests/generators/people/representatives.test.js | 85 | a person speaks for each power | re-aim | the ruler's title comes from `governingName` | oldest | red 1 |
| tests/generators/people/ties.test.js | 177 | one tie for each card | stands | a sample | oldest | green |
| tests/generators/placeNotTierDefence.test.js | 49 | the defence is the place's | re-aim | "The Guard carries out what the Town Council decides": a tie between a power and a government |  |  |
| tests/generators/power/claimRungReadsRoster.test.js |  |  |  |  |  |  |
| tests/generators/power/hallBirthNames.test.js |  |  |  |  |  |  |
| tests/generators/power/occupiedSeatReads.test.js | 62, 71 | who governs under an occupation | re-aim | "Occupation Authority" as a power | today | red 2 |
| tests/generators/power/rulerKinBasePowerNames.test.js | 27, 36, 42 | the ruler's kin are folded into it | re-aim | `rulerPower` figures; the fold itself changes |  |  |
| tests/generators/power/sovereignNoCrown.test.js | 22 | a town of its own has no crown | re-aim | "Royal Authority" by name; the Crown is now a way, and the word must not say a king over a free town | today | green |
| tests/generators/powerCardOrderReads.test.js | 69, 117, 119 | a card reads the powers it speaks of | re-aim | the governing row must match /council/ |  |  |
| tests/generators/powerDescClaimLabel.test.js | 53 | words fit the label | stands | a power's own | today |  |
| tests/generators/powerVerbAgreement.test.js |  |  |  |  |  |  |
| tests/generators/pressureRowsRead.test.js | 49 | the line of pressure | re-aim | "the Town Council is not equipped", by seed | today | green |
| tests/generators/riverPortPowerNarrative.test.js | 72 | a river port's words | re-aim | the governing row's name must not be a merchants' form | oldest | green |
| tests/generators/rulerPlaceTail.test.js | 47 | the tail of the ruler's place | re-aim | the governing row's words, by seed | oldest | red 1 |
| tests/generators/seat/seatHolderLines.test.js | 138, 139, 140, 164, 179, 181, 185, 199, 244, 268, 273, 276, 293, 309, 383, 541, 542 | a holder is not "under" its own office | re-aim | the lines between holder and form go | today | red 6 |
| tests/generators/seat/standingSaysSeated.test.js | 64 | the holder's line says it sits | re-aim | the same | today | red before too |
| tests/generators/seatBandFold.test.js |  |  |  |  |  |  |
| tests/generators/soakDefenceReach.test.js | 53 | the instrument reads claims | stands | text |  |  |
| tests/generators/stressFactionNames.test.js | 45 | names of a crisis's power | stands | not a ruler |  |  |
| tests/generators/stressGoalRulerDeclared.test.js | 23 | a goal says which ruler it needs | stands | by label |  |  |
| tests/generators/tailTies2Batch1.test.js | 49, 52 | ties under an occupation | re-aim | "The Free Elder Council keeps the seat", by seed | today | red before too |
| tests/generators/terrainPoolsSeat.test.js | 51, 67, 70 | no council without its house | re-aim | "High Temple Council" as the governing row, by seed | oldest | red 2 |
| tests/generators/truceRowAndOneDominant.test.js | 64, 67, 70 | one Dominant, a truce row | re-aim | figures of two rows | today |  |
| tests/generators/weightPass.test.js |  |  |  |  |  |  |
| tests/joins/conflictsSeam.test.js | 200, 201 | quarrels reach their page | re-aim | "Town Council / Merchant Guilds" | oldest | red 2 |
| tests/joins/powerConfig.test.js | 64, 65, 66, 216 | `governingName` is the governing row's name | re-aim | exactly what the order ends | oldest | red 5 |
| tests/lib/shareImage.test.js |  |  |  |  |  |  |
| tests/lint/chooserTotality.walker.test.js | 495, 498, 504, 505 | every weighted choice answers | stands | names the coup's file; add the grid's choice |  |  |
| tests/lint/namesInSentences.walker.test.js | 77, 79, 80, 94, 96, 123 | a power in a sentence takes its article | re-aim | its list of names is taken from the births | today | green |
| tests/lint/proseWiringCensus.walker.test.js | 1802 | how each pool of lines is chosen | re-aim | a count of 25 that moves with the lines | oldest | red before too |
| tests/lint/worldGenerationClockSeam.walker.test.js |  | no clock in a birth | stands | names no government of a town |  | green |
| tests/pdf/headlines.test.js | 138 | the printed headings | stands | a sample |  |  |
| tests/pdf/pdfParityFixes.test.js | 262, 267 | the printed notes | stands | a sample | oldest | green |
| tests/pdf/restoredSubsections.test.js | 408 | the printed parts | stands | a sample | oldest | red before too |
| tests/property/mechanismLitCoverage.test.js | 256 | every mechanism is walked | stands | names the coup's function |  |  |
| tests/store/factionRenameConvergence.test.js | 138, 139, 158, 206 | one rename reaches every place | re-aim | `governingName` and `government` follow the power's rename |  |  |
| tests/store/personRenameHeldForms.test.js | 146 | a person's rename | re-aim | by seed, "Elder Council" | today | red before too |
| tests/store/powerRenameGuard.test.jsx | 88, 97, 98, 99 | a rename refuses a name held | re-aim | "Town Mayor" as a power, by seed | today | red 3 |
| tests/store/powerRenameGuardCarried.test.jsx | 239, 245, 253 | the same for a name a house carries | re-aim | "Merchant oligarchy", by seed | today | red 5 |
| supabase/functions/og-image/index.test.ts | 123 | the share picture prints the government's name ("Merchant Council") as the rule | stands | the name is given as text from its own column |  |  |
| tests/ui/compendiumPowerExtras.test.jsx | 22, 32 | the Compendium's list of causes | stands | the causes stay |  |  |
| tests/ui/organicDevices.test.jsx | 55, 57 | the page's devices | stands | a sample |  |  |
| tests/ui/townBacksPage.test.jsx | 93, 106, 110, 125 | the page of a house's backing | stands | two samples; but the government must not be offered: change the sample |  |  |
| tests/ui/townBacksProjection.test.js | 139, 145 | what Save would change | re-aim | "City Council" against "Military", by seed | oldest | red 2 |
| tests/ui/townBacksSliders.test.jsx | 98, 105 | a slider for each power | re-aim | "Merchant Council", "Town Council" as sliders: the owner forbids it |  |  |
| tests/ui/townPagesChanged.test.jsx | 34 | which pages changed | stands | a list of names absent |  |  |
| tests/ui/townPowersPage.test.jsx | 115, 117, 119 | the page of the powers' names | re-aim | "Town Council" on the list and renamed as a power |  |  |

## 2b. The same under tests/security, apart: 52 (14 to re-aim, 38 stand)

| File | Lines | What it guards | Verdict | Why | Forges under | Trial |
|---|---|---|---|---|---|---|
| tests/security/allegianceVeil.pglite.test.js |  |  |  |  |  |  |
| tests/security/capturedHiddenPowerIds.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/cardEyeBeforePress.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/cardEyeEveryDrawnId.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/cardEyeWholeSave.pglite.test.jsx | 28, 31, 108 | the same, whatever else is saved | stands | the same |  |  |
| tests/security/chainPowerFieldEye.pglite.test.js |  |  |  |  |  |  |
| tests/security/chainPressRetiresStale.pglite.test.js |  |  |  |  |  |  |
| tests/security/chainRenameCarry.pglite.test.js |  |  |  |  |  |  |
| tests/security/closeCarryLikeWithLike.pglite.test.js |  |  |  |  |  |  |
| tests/security/closeHead214.pglite.test.js |  |  |  |  |  |  |
| tests/security/closedEventNewsLine.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/closedPersonCardTwin.test.js |  |  |  |  |  |  |
| tests/security/closedPowerFigures.test.js |  |  |  |  |  |  |
| tests/security/criminalOrderOwnPart.test.js |  |  |  |  |  |  |
| tests/security/editModeSharedCopy.pglite.test.js |  |  |  |  |  |  |
| tests/security/editPageNameOnly.test.jsx | 150 | an edit page with a name only | stands | finds a row that does not rule | today | green |
| tests/security/editTabsAgreement.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/frozenPageDoor.pglite.test.js | 19 | the frozen page passes the same door | stands | hand-built row |  |  |
| tests/security/gallerySanitizer.pglite.test.js |  |  |  |  |  |  |
| tests/security/hiddenPowerAnyCase.pglite.test.js |  |  |  |  |  |  |
| tests/security/hideGoesFirst.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/ledgerLeak.test.js |  |  |  |  |  |  |
| tests/security/ledgerLeakChronicle.test.js |  |  |  |  |  |  |
| tests/security/ledgerLeakChronicleRoads.test.jsx |  |  |  |  |  |  |
| tests/security/ledgerLeakCriminalIncome.test.js |  |  |  |  |  |  |
| tests/security/ledgerLeakCriminalIncomeRoads.test.jsx |  |  |  |  |  |  |
| tests/security/ledgerLeakPartyAndCampaign.test.jsx |  |  |  |  |  |  |
| tests/security/liveCardReadsItsPage.test.jsx | 22, 47, 165 | a live card reads its own page | re-aim | takes the governing row of a forged town | today | green |
| tests/security/logMask.pglite.test.js |  |  |  |  |  |  |
| tests/security/pendingChainHeads.pglite.test.js | 37, 47 | every head of the waiting chain keeps the guarantee | stands | any name; a new migration must join its list |  |  |
| tests/security/powerDmKindNeverServed.pglite.test.js |  |  |  |  |  |  |
| tests/security/renameKeepsTheVeil.test.jsx |  |  |  |  |  |  |
| tests/security/renameOntoHiddenName.test.js |  |  |  |  |  |  |
| tests/security/renameRoadsHiddenName.test.js |  |  |  |  |  |  |
| tests/security/searchResultsAsPage.test.jsx | 40, 55, 72, 84 | a search shows what the page shows | re-aim | the government is found as a power today; must be found as the government | today |  |
| tests/security/servedBacksArticle.pglite.test.js |  |  |  |  |  |  |
| tests/security/servedBacksPushLine.test.js |  |  |  |  |  |  |
| tests/security/servedBacksSums.test.js |  |  |  |  |  |  |
| tests/security/servedFormerNames.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/servedHeldCopies.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/servedPageDoorReads.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/servedPowerRowKeys.test.js |  |  |  |  |  |  |
| tests/security/servedRefsKept.pglite.test.js |  |  |  |  |  |  |
| tests/security/servedStaleAddresses.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/servedVeilAddresses.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/servedVeilHelperGrants.pglite.test.js |  |  |  |  |  |  |
| tests/security/servedVeilWhole.pglite.test.jsx |  |  |  |  |  |  |
| tests/security/shownPowerRowDoor.pglite.test.js |  |  |  |  |  |  |
| tests/security/storeBacksLineArticle.test.js | 17, 18, 30, 37, 38, 46 | the store's guard of a house's line | stands | hand-built |  | green |
| tests/security/storeBacksLineHidden.test.js |  |  |  |  |  |  |
| tests/security/traditionDescriptionSharedPage.test.js |  |  |  |  |  |  |
| tests/security/veilNamesInCampaignRecord.test.js |  |  |  |  |  |  |

## 2c. Files that only touch these things and pin none of them in an assertion we found: 553

| File | Lines | What it guards (from its own head) | Touch | Verdict | Forges under | Trial |
|---|---|---|---|---|---|---|
| tests/audit/soakReviewSmallGuildCheck.test.js | 17 | F5 unit 3 (2026-11-04): A-14 HONOURS THE MARKET LICENCE. The chair's ruling on soak1k-313: a Periodic market is a ... | name | SW |  |  |
| tests/build/landingFixtureForgeRoad.test.js | 58 | THE HOME PAGE'S SAMPLE TOWN IS THE TOWN THE BUTTON FORGES, COMPARED WHOLE (BRIEF CLOSE-FIXTURE, the chair's ruling ... | seat | A | today |  |
| tests/components/bar2ServicesRows.test.jsx | 88 | BAR2-SERVICES batch 1: a service row carries its house\ / SV1 MARKED: each row prints with its house\ | name | A | today |  |
| tests/components/bar3ServicesRows.test.jsx |  |  |  |  |  |  |
| tests/components/contenderBoundWord.test.jsx | 14, 15, 36, 43 | D6 (WORDS-1; the tenth chair's ruling G7 of 2026-11-25, intake item 11, SCOPE-LINE decision 2): THE CONTENDER's ... | ruler | G | today |  |
| tests/components/counterIntelSurfacesIn3.test.jsx | 31 | FP IN-3's two dossier surfaces. THE WATCH PANEL (`sightPostures`' first UI consumer) and THE HOUSES BLOCK ... | row | SH |  |  |
| tests/components/editModeShell.test.jsx | 64 | . / EM-D1 - the edit-mode shell | row | SW |  |  |
| tests/components/editShellPlusDoor.test.jsx | 85 | EM-D1c - the plus opens the door, and a new roster row waits in the registry / D1: the plus opens the door in ... | row | G |  |  |
| tests/components/factionLockCoupShield.test.jsx | 31, 74, 77 | every lock control is removed (owner orders 2026-09-17) / the LockControls component is deleted, beside the ... | row, name | SH |  |  |
| tests/components/faithPanelModel.test.js | 61 | faithPanelModel - the pure read-model behind the dossier faith surface (W-F6). Pins the branches the component ... | row, name | SW |  |  |
| tests/components/faithSection.test.jsx | 72 | FaithSection - tier gating / ANON + a latent pantheon renders the generic teaser and NEVER names a latent deity | row | SW |  |  |
| tests/components/governingModifierSurfaces.test.jsx |  |  |  |  |  |  |
| tests/components/governmentNameTwinPage127.test.jsx | 38, 39 | 127-13: a renamed government\ / ${seed}: ${name} / ${oldName} | name | A | today |  |
| tests/components/livingWorldSignals.test.js | 28 | the pure living-world signal MODEL behind the Library card pips (UX overhaul Phase 3). Pins the sacred SELF-GATING ... | name | SW |  |  |
| tests/components/lookPanelsEditStack.test.jsx | 423 | the system state bar (SystemStateBar.jsx :: SystemStateGrid) in the new look / a page of the kit with a section ... | row | SW |  |  |
| tests/components/npcCardStanding.test.jsx | 67 | 1-2. THE CARD (fixtures): no dots, the fact under Standing, plain words for a tie held toward the card / the ... | row | F | today |  |
| tests/components/partyPageSeatHolderAgrees.test.js |  |  |  |  |  |  |
| tests/components/pendingChangesBarRefusal.test.jsx | 25 | 124e-24 F7: the bar says why a change was refused / a refused power rename prints the guard\ | name | SW |  |  |
| tests/components/phantomDoor.test.jsx | 46 | EM-F3 - the counterparties roster, the plus and the Forge control / F1: the shell lists the neighbour network\ | row | G |  |  |
| tests/components/playersCardCategoryWithheld.test.jsx |  |  |  |  |  |  |
| tests/components/powerSeatHeading.test.jsx |  |  |  |  |  |  |
| tests/components/powerTabLadder.test.jsx | 21 | PowerTab - The Ladder section (game-feel-1) / renders each faction rung (name) from the read-model mirror | row | SH |  |  |
| tests/components/powerTokenStrandedPrint.test.jsx | 28, 29, 30, 32 | a stranded token prints the name it carries, plain / "Elder Council" renamed "Merchant Guilds" (another power\ | name | SW |  |  |
| tests/components/publicProseVeilInvariance.test.js |  |  |  |  |  |  |
| tests/components/realmAddressChainNav.test.jsx | 30 | AddressChain - linked cross-settlement subject chain / renders settlement  power  faction  npc and each level ... | row | SH |  |  |
| tests/components/registryMount.test.jsx | 101 | EM-D3c - the page of decrees, mounted at the dossier foot / M1: the shell renders the page with the store own live ... | row | SW |  |  |
| tests/components/registryRealityBadge.test.jsx | 98 | EM-F1e - reality is shown in the registry (design 13) / R1 the mounted page badges an off-stage decree PHANTOM or ... | row | SW |  |  |
| tests/components/seatWordsOnce.test.jsx | 24, 73, 94, 106 | COHERENCE-POWERS-5 (REVIEW-POWERS-2 at e86d069be, N5-N7; the chair's ruling to the fifth seat): the words the ... | ruler | A | today |  |
| tests/components/statBandsOverDigits.test.jsx | 723 | defenseScoreBands - the one ladder / the four band words are the frozen readiness vocabulary at 65/40/20 | coup | G | oldest |  |
| tests/components/tailDisplayCivicBatch1.test.jsx | 52, 54, 55, 58, 68, 69, 70 | batch 1: the governance account and the Foundations legitimacy row say what the record holds / the cured account ... | name | A | today |  |
| tests/components/tailDisplayCivicBatch2.test.jsx | 16, 31, 53, 54, 59, 63, 64 | batch 2: a pair\ / the cured chips no longer print, and the pair still does | name, ruler | A | today |  |
| tests/components/townEditRemoveRender.test.jsx | 30 | town editor: the pages after a removal / each kind of removal: every tab draws, nothing throws, and no line holds ... | seat | G | today |  |
| tests/components/warFaithSurfacing.test.jsx | 410, 415 | RealmInspector War door - War & Resolve fold-in / flag OFF  War & Resolve does not surface in the War door ... | row, name | SH |  |  |
| tests/components/workbenchFactionRename.test.jsx | 49 | rename-faction / the rename control stages through the ONE queue spine | row | SW |  |  |
| tests/components/worldPulseTranslation.test.jsx | 62 | World Pulse presentation translation / OutcomeCard names the severity band and recasts recorded reason tokens | coup | SC |  |  |
| tests/data/dmPowerLinesPossessive.test.js |  |  |  |  |  |  |
| tests/data/faceHonorifics.test.js | 70 | THE HONORIFIC REGISTRY IS TOTAL AND EXACT (PEOPLE-6 LINKS step 2). Every title a face can be born with (the ... | name | SW |  |  |
| tests/data/faceHonorificsHolder.test.js | 52, 54, 64 | TAIL-TITLES-2 KT1 (the chair's ruling of 2026-11-15 02:12 UTC; vetoable by the owner): THE HONORIFIC TAKES THE ... | name | A | today |  |
| tests/data/informationBrokerageCatalog.test.js | 394 | [W-I INFORMATION BROKERAGES] I1, the catalog + vocabulary half (docs/DESIGN_INFORMATION_BROKERAGES.md 0b, 3, ... | name | SW |  |  |
| tests/data/powerNumberAgreement.test.js |  |  |  |  |  |  |
| tests/data/stressPowerFacesAppendOnly.test.js | 25 | THE FACES TABLE IS APPEND-ONLY (POINT 124b, unit K3; the chair's ruling K3-2, build judgement (2), 17:16 UTC on ... | name | SW |  |  |
| tests/data/tailHouses7GovernanceWords.test.js | 35 | TAIL-HOUSES-4 batch 7 (2026-11-15; the chair's H18 (i) and batch 2's shape): a governing house's text claims who ... | row, name | A | today |  |
| tests/domain/actorMajorApproval.m10a.test.js | 148, 163, 271, 283, 305 | Phase 5.5 mover M10a (CL-3, THE APPROVAL-QUEUE EXTENSION). Routine finally keeps the 11 promise ("ordinary auto, ... | row, name | SH |  |  |
| tests/domain/advanceNpcCorruption.test.js |  |  |  |  |  |  |
| tests/domain/aiGrounding.test.js | 59 | Tier 6.1 comprehensive contract. The AI prompt's grounding envelope is the single load-bearing surface between the ... | row | G | oldest |  |
| tests/domain/aiInterpret.test.js | 40, 42 | the S3 INTENT-COMPILER pins (DESIGN_AI_CONTROL_SURFACE 2 stage 3 + 3). The constitutional guarantees of the ... | coup | SC |  |  |
| tests/domain/aiOverlayVerifier.test.js | 40, 41 | Tier 6.4 comprehensive suite. Verifies that verifyAiOverlay(original, refined) catches every documented violation ... | row | SH |  |  |
| tests/domain/allyIntelSharing.test.js | 123 | Phase 5.5 M9b, component (4): ALLY-INTEL / BETRAYAL (design 4g round 11 + round 15A intel STYLES). The binding ... | row | SH |  |  |
| tests/domain/armyTransitEnvoyWr7b.test.js | 70 | WR-7b aggregate army picture and intent / keeps the legacy transit row unchanged in shape while the six-law gate ... | row | SH |  |  |
| tests/domain/armyTransitFieldCombat.test.js | 474 | Phase 5.5 mover wave M5: ARMY-TRANSIT + FIELD COMBAT (the war convergence). Pins the pure engine (position, the ... | row, name | SH |  |  |
| tests/domain/b07DomainSchemaFixes.test.js | 35, 55, 66 | B07 review-bundle regression pins. Each block pins one reviewed bug: #1 magicProfile integral roles are reachable ... | name | SW |  |  |
| tests/domain/bar5PowersStanding.test.js | 154, 162 | + / BAR5-POWERS  1c and 1d (detector: law1c, law1d over the record\ | row, name | A | today |  |
| tests/domain/bar5SafetyLawBand.test.js | 149 | BAR5-SAFETY (BRIEF-BAR5 Amendment L, L4; vetoable by the owner): LAW 2's `L2.law.collapsed` KEPT AS A GUARD. The ... | name | G | today |  |
| tests/domain/bar6CrimeOneReading.test.js |  |  |  |  |  |  |
| tests/domain/bar6HousesSovereign.test.js | 61, 70, 118 | + / (a) the atom: a sovereign the record gives, or a war or an occupation supplies | row, name | A | today |  |
| tests/domain/bar6PeopleLaw10.test.js | 26, 187, 188, 189 | The census's 720, by its own rule. | row, name, seat | F | today |  |
| tests/domain/bar6SeamDesks.test.js | 171, 172 | SEAM-DESKS's guard (BRIEF-BAR6-SEAM, section SEAM-DESKS; 2026-11-17; vetoable by the owner). Each case holds one ... | name | SW |  |  |
| tests/domain/bar7DesksLines.test.js | 211 | BAR7-DESKS's guard (BRIEF-BAR7, section BAR7-DESKS; 2026-11-17; vetoable by the owner). A LAW OVER FIXED SEEDS: ... | row | F | today |  |
| tests/domain/bar7OrderUnderTheLaw.test.js | 139, 168 | BAR7-ORDER (BRIEF-BAR7's section BAR7-ORDER; vetoable by the owner): LAW 9's `9a.order` and the audit's ... | name | G | today |  |
| tests/domain/basePowerNamesSavedTown.test.js | 28 | A SAVED TOWN KEEPS THE NAMES IT WAS BORN WITH, AND READS THE SAME (POWER LAW 5). Four towns stored with the old ... | ruler | SC |  |  |
| tests/domain/beliefAxesCultural.test.js | 34 | D-1c (deep-couplings): THE CULTURAL FEEDER, end-to-end. A rededication reshapes a settlement's dominant ... | row | SH |  |  |
| tests/domain/beliefMapFactions.test.js | 56, 102, 115, 119, 153 | Phase 5.5 M9a, component (1): FACTION BELIEF MAPS. The belief ledger's factionId dimension ACTIVATES: per-faction ... | row, name | SH |  |  |
| tests/domain/beliefMisjudgment.test.js | 29 | Phase 5.5 WAVE A: misjudgment-as-cause. When the chooser commits an offensive on a belief that diverges from the ... | row | SH |  |  |
| tests/domain/beliefTruthBands.test.js | 42 | FP IN-6 U3, THE DISPLAY-SAFE BANDED TRUTH PROVIDER (DESIGN_FP_INFORMATION.md 5 IN-6: "the strength-axis gap ... | row | SH |  |  |
| tests/domain/brokerageIntercept.test.js | 73 | [FP IN-0b] THE INTERCEPT CONSUMER. WHAT CHANGED, AND WHY IT NEEDED PINS AT ALL. `brokerage_intercept` shipped at ... | row | SH |  |  |
| tests/domain/brokeragePatronage.test.js |  |  |  |  |  |  |
| tests/domain/brokeragePlant.test.js | 64 | [W-I INFORMATION BROKERAGES] I4 6 PLANT, THE MARKET. THE CENTRAL CLAIM, and it is executed rather than asserted: ... | row | SH |  |  |
| tests/domain/brokeragePlantHandoffPins.test.js | 99 | IN-0a, THE HANDOFF (docs/DESIGN_FP_ARCH_IN.md 4 IN-0a; docs/DESIGN_FP_INFORMATION.md 5 IN-0a + SEAM CONTRACT ... | row | SH |  |  |
| tests/domain/brokerageServices.test.js | 67 | [W-I INFORMATION BROKERAGES] I3 6, THE SERVICES. THE PINS, each with an executed negative control: 1. TOTALITY - ... | row | SH |  |  |
| tests/domain/captureTransitionNews.test.js |  |  |  |  |  |  |
| tests/domain/causalState.test.js |  |  |  |  |  |  |
| tests/domain/causalThreatCorrectnessFixes.test.js | 44, 47, 89, 107, 193 | domain correctness + perf-memo regression ratchet. Pins three verified-correctness fixes that an adversarial ... | row | SW |  |  |
| tests/domain/changeAuthorityPolicy.contract.test.js | 349 | guards the canonical DM change-authority contract (src/domain/worldPulse/changeAuthorityPolicy.js) against silent ... | coup | SC |  |  |
| tests/domain/coalitionDissentCoupSoak.m9d.test.js | 51, 66, 102, 133 | Phase 5.5 M9d SOAK: COALITION DISSENT  COUP. The M9 soak clause (playbook PART 7, M9 line 620): "coalition ... | row, name | SH |  |  |
| tests/domain/coherence/crisisBlindProse.test.js | 36 | F12 CRISIS-BLIND PROSE (rung 2, 2026-11-04), unit 1: the instrument. Rung 2's sixty-settlement read ... | name | A |  |  |
| tests/domain/coherence/hookTruth.test.js | 90, 95, 106 | THE STANDALONE CHECK (the chair's acceptance 5). `hookTruthFindings(settlement)` reads every hook the RECORD ... | row, name | SW |  |  |
| tests/domain/conditionRefreshRecordMode.test.js | 259 | condition refresh record mode - exact persisted transition contract / same identity, status, band, and causal ... | coup | SC |  |  |
| tests/domain/conquestMarketWC2.test.js | 264, 274 | Phase 5 W-C2 (conquest feeds + the compensating market). Each mechanic is pinned with the LAW it must obey: 1. ... | row, name | SH |  |  |
| tests/domain/contestBluffCharge.test.js | 98, 132, 161 | DEEP COUPLINGS D-4D-2 THE BLUFF CHARGE (design 8 THE BLUFF). A contestant with a deceit flaw distorts what ... | row | SH |  |  |
| tests/domain/contradictions.test.js |  |  |  |  |  |  |
| tests/domain/convergence.test.js | 541, 553 | W-CONVERGENCE Stage 1 pins (DESIGN_CONVERGENCE.md 6). The pure mechanics of foreign intervention in a live coup ... | row, name | SH |  |  |
| tests/domain/corpusCureGuards.test.js | 85, 105, 106, 107 | + / a cured line is not eligible in the fixed town that made it false | name | A | today |  |
| tests/domain/corruptionDuality.test.js |  |  |  |  |  |  |
| tests/domain/corruptionImpair.test.js |  |  |  |  |  |  |
| tests/domain/councilSchismKernel.test.js | 40, 67 | Phase 5.5 M9a, component (1) DISSENT, through the REAL kernel. A settlement whose PRIOR-tick faction beliefs ... | row, name | SH |  |  |
| tests/domain/counterfactual.test.js | 35 | Tier 4.17 counterfactual. Core invariants only: - Action vocabulary stable. - Each supported (type, action) pair ... | row | G | oldest |  |
| tests/domain/couplingReceiptSample.test.js | 58 | CW-0w slice 3: THE WAR VOLUME'S RECEIPT-FIELD SAMPLE, and the sampler's own proof. Two claims, and the second is ... | row | SH |  |  |
| tests/domain/crimeDeniedAndListed.test.js |  |  |  |  |  |  |
| tests/domain/crimeLineDisqualifiers.test.js |  |  |  |  |  |  |
| tests/domain/criminalStructureFact.test.js |  |  |  |  |  |  |
| tests/domain/crisis/houseNamesCrisisBatch.test.js | 48 | NAMES BUILD 2, unit 2 (CN-4), batch `src/domain/crisis`: A HOUSE A CRISIS HOOK NAMES (the cast hook's holder, the ... | name | SW |  |  |
| tests/domain/crisisBlindDossierProse.test.js | 137 | F12 CRISIS-BLIND PROSE (rung 2, 2026-11-04), unit 2: the cure through the desks' state selection. A dossier-state ... | seat | SC |  |  |
| tests/domain/crisisCastDefenceHome.test.js | 13, 37 | R2-CODE-B item 4 - THE CRISIS CAST READS THE FACT'S ONE HOME (the cold list REVIEW-W2A-3, f385d487b: MEDIUM #328 ... | row, name | SH |  |  |
| tests/domain/crisisCastEdit.test.js | 23 | the DM's word on a crisis cast (docs/DESIGN_CRISIS_TAB.md, "Editing (Trust the DM)"): `EDITABLE_FIELDS.crisis` ... | name | SW |  |  |
| tests/domain/crisisCastReaderRows.test.js |  |  |  |  |  |  |
| tests/domain/crisisCastSeatAndAccess.test.js | 16 | ROUND THREE item 4 (the chair's ruling; the increment's rows on rpf-town-succession_void-13 and ... | seat | G | today |  |
| tests/domain/crisisConversion.test.js | 46 | Phase 4 W-F4 "chaos converts in the cracks". A CHAOS-SIDE creed reads extra conversion receptivity where order is ... | row | SH |  |  |
| tests/domain/crisisFactFindings.test.js | 60, 61 | lane RUNG2-F13 (docs/SOAK_10000_RUNG2_2026-11-04.md 3c): three crisis facts the page contradicts, each a check of ... | row, name | SH |  |  |
| tests/domain/customContentPresentationClaims.test.js |  |  |  |  |  |  |
| tests/domain/dailyLife.test.js |  |  |  |  |  |  |
| tests/domain/dailyLifeFoodResentments.test.js |  |  |  |  |  |  |
| tests/domain/dailyLifeGrammar.test.js | 34 | R3-CODE-C (the chair's addition of 2026-11-13; the defence lane's fourth read, C-L4): the daily-life lines the AI ... | name | G | today |  |
| tests/domain/dailyLifeOutsiderUnspokenRecent.test.js | 154 | DAILY-3  B3 E3, `outsider_impressions`, `unspoken_topics` AND `recent_changes` (DAILY-1 `lines/L2/LINES-2.md`  ... | row | A | today |  |
| tests/domain/decisionTier.test.js | 37, 69, 74, 170 | Advance-scaling Stage 2. Pins the MAJOR classifier + the recommended-outcome resolver:  deriveDecisionTier ... | name, coup | SC |  |  |
| tests/domain/defenderAttrition.spike.test.js | 30 | Defender-attrition SPIKE (flag-gated, DEFAULT OFF). Proves: (1) with the flag off the ledger is never produced and ... | row, name | SH |  |  |
| tests/domain/defenseStateProseDesk.test.js | 854, 858, 946, 947, 948, 960 | DESK CAR 12: the defense desk.  THIS SUITE GUARDS THE FIRST PRODUCTION USE OF THE DM'S-PEN PROJECTION. ... | row, name | F | oldest | green |
| tests/domain/deityStanceLane.test.js | 241 | Phase 4 W-F4b, item 1 (the global stance lane). Pins the SPREAD-lane inter-deity consumer that turns deityStance's ... | row | SW |  |  |
| tests/domain/deploymentReturnHeraldWords.test.js | 60 | TE-HERALD-1 car HER-1a, the band-mapping arm. The wave's claim about this file is narrow and checkable: the return ... | row | SH |  |  |
| tests/domain/deploymentReturnLevyConservation.test.js | 37 | PER-SETTLEMENT population conservation on the war-levy homecoming path. Regression pin for the high-severity ... | row | SH |  |  |
| tests/domain/deploymentReturnOccupied.test.js | 40 | the OCCUPIED-home branch of the contextual deployment return reads the AUTHORITATIVE occupations ledger, not ... | row | SH |  |  |
| tests/domain/display/bTrackSurfacingSoak.test.js | 28 | B-track surfacing soak - occupation view stays bounded + convergent / a greedy occupier holding many settlements ... | row | SH |  |  |
| tests/domain/display/churchLinesElsewhere.test.js | 44 | SOUTH ASIAN BUILD 1, U1 (the chair's ruling E-150 point 3 (b)): THE CHURCH'S AND THE DRUID'S WORDS IN A TOWN OF ... | name | SW |  |  |
| tests/domain/display/criminalSwayReadsHall.test.js |  |  |  |  |  |  |
| tests/domain/display/dossierViewModel.test.js | 109 | deriveFoodBalance (1c) / maps dailyProduction/dailyNeed into produced/needed | name | SW |  |  |
| tests/domain/display/noOneRingWhereRingsRival.test.js |  |  |  |  |  |  |
| tests/domain/display/noRingNoteUnderStreetFighting.test.js |  |  |  |  |  |  |
| tests/domain/display/ringNoteStreetsSmallPlace.test.js |  |  |  |  |  |  |
| tests/domain/display/tensionCause.test.js | 163, 176, 182 | PAGE-7, CAUSES-DATA (the brief at 9e4ba24b6, rules 3, 4, 6 and 7's third arm; the chair's rulings of 15:18): ... | row | F | today |  |
| tests/domain/display/townOffersOwn.test.js |  |  |  |  |  |  |
| tests/domain/display/tradePressure.test.js | 35 | tradePressure - heuristic phrasing (no numbers) / saliencePhrase buckets into words | row | SH |  |  |
| tests/domain/display/troubleHooksShared.test.js |  |  |  |  |  |  |
| tests/domain/display/visibilityAudit.test.js |  |  |  |  |  |  |
| tests/domain/display/warResolve.test.js | 23 | War & Resolve read-side projection (P5b). Pure, presentation-only. Proves: dormancy (a peaceful/deity-free ... | row, name | SH |  |  |
| tests/domain/display/warTradeReadModels.test.js | 73 | armyStrength - off-state + real value / no deployments  empty / dormant off-state | row | SH |  |  |
| tests/domain/disposition.test.js | 45, 62, 70, 81, 91, 103, 107, 121, 129, 141, 143, 154, 155, 234 | The ordered importance ladder of one module-private function, read from source: every `if (npc.importance ... | row, name | SH |  |  |
| tests/domain/dispositionIntegration.test.js | 224, 303 | WR-2 integration pins: outcome attribution, action bars, WR-1 subordination, and treaty verdict learning. These ... | row | SH |  |  |
| tests/domain/dispositionNews.test.js | 23, 24 | WR-2 disposition transition news / makes all eight governed kinds reachable with stable family and full address ... | row | SH |  |  |
| tests/domain/dispositionRatchet.integration.test.js | 31, 56 | disposition ratchet - read-last / write-next (cross-tick, multi-settlement) / a conquest on tick N appears in ... | row, name | SH |  |  |
| tests/domain/districtProfile.test.js | 39, 357 | catalog / exposes 12 canonical categories | row, name | G | oldest |  |
| tests/domain/docketExpiryPeace2.test.js | 47 | CURE UNIT FP-PEACE-2, unit U1 (the chair's ruling FP-22, taken under the owner's word of 2026-09-24, "Again, I ... | row | SH |  |  |
| tests/domain/dossier/backingBaseYardstick.test.js | 13, 30 | THE YARDSTICK OF THE BASE (POWER LAW, unit 5; the start file's (L3); the chair's ruling of 20:24 UTC on ... | row | A | oldest |  |
| tests/domain/dossier/conflictHookDraw.test.js |  |  |  |  |  |  |
| tests/domain/dossier/realmEntityWeb.test.js | 38, 51 | the realm-scoped entity resolver. Proves the address-chain join is by TYPED ID + canonical helpers (never prose): ... | row | SH |  |  |
| tests/domain/economyStateProseDesk.test.js |  |  |  |  |  |  |
| tests/domain/editPools.test.js | 129, 520, 840 | EM-A2a acceptance, A1 to A8. THE MEMBER: `src/domain/edit/pools.js` - the pool machinery (`POOLS`, `poolValues`, ... | row, ruler | SC |  |  |
| tests/domain/envoyChanceMeetingLedger.test.js |  |  |  |  |  |  |
| tests/domain/envoyDiplomacy.test.js |  |  |  |  |  |  |
| tests/domain/envoyPulseWiring.test.js | 53 | WR-7b reachability THROUGH the composed pulse. The unit suites prove each WR-7b writer in isolation. These pins ... | row | SH |  |  |
| tests/domain/envoyRansomWiring.test.js | 65 | WR-7d REACHABILITY THROUGH THE LIVE PULSE. `ransomClaimWr7d.test.js` proves the arithmetic in isolation. These ... | row | SH |  |  |
| tests/domain/envoyRatificationWiring.test.js | 89 | WR-7c REACHABILITY THROUGH THE LIVE PULSE. `coalitionRatificationWr7c.test.js` proves the law in isolation. These ... | row | SH |  |  |
| tests/domain/espionageCareerCredit.test.js | 41 | ES-5d: the mission credit's leaf pins and its FULL deposit lifecycle. Acceptance cases A1, A3, A4 and A6. ... | row | SH |  |  |
| tests/domain/espionageDoctrineStage.test.js | 86, 364, 367, 368 | ES-5: the doctrine stage and the autonomous cadence. EVERY DOCTRINE BELOW IS COMPOSED FROM A REALLY-DERIVED ... | row | SH |  |  |
| tests/domain/espionageGauntlet.test.js | 502 | ES-2: the stay-detection gauntlet, its two ransom arms, and the captor's disposition. WHAT THIS FILE REFUSES TO ... | row | SW |  |  |
| tests/domain/espionagePresence.test.js | 148 | ES-5b: 3.11 THE ABSENCE COST, the bench grain's own pins. Acceptance cases A1, A3, A4, A6 and A7 (A2, A5 and A8 ... | row | SH |  |  |
| tests/domain/espionageRider.test.js | 54 | ES-Da - THE COMPOSITE RIDER'S FIVE DOORS, each driven ALONE. A conjunction whose arms cannot be dropped one at a ... | row | SH |  |  |
| tests/domain/eventPipeline.test.js |  |  |  |  |  |  |
| tests/domain/events/affordanceCoverage.walker.test.js | 65 | THE COVERAGE WALKER (Composer V2 2/8: the standing criterion's enforcement arm). Every registry event type has ... | coup | SC |  |  |
| tests/domain/events/composerDocketRoundTrip.test.js |  |  |  |  |  |  |
| tests/domain/events/exposeCorruptionNpc.test.js |  |  |  |  |  |  |
| tests/domain/events/rulingPowerWordFollowsShare.test.js |  |  |  |  |  |  |
| tests/domain/events/undoRoundTrip.test.js |  |  |  |  |  |  |
| tests/domain/events/vetoChannel.test.js | 36, 37, 45, 53, 78, 122 | THE PHANTOM-EVENT REGRESSION PIN (Composer V2 2/9). The sharpest recon finding: a gated mutation used to ... | name, coup | SC |  |  |
| tests/domain/events/wave2Producers.test.js |  |  |  |  |  |  |
| tests/domain/factionCapture.test.js |  |  |  |  |  |  |
| tests/domain/factionPowerShare.test.js |  |  |  |  |  |  |
| tests/domain/factionRelationshipUpdate.test.js |  |  |  |  |  |  |
| tests/domain/factionResponses.test.js |  |  |  |  |  |  |
| tests/domain/factionWriteBack.test.js | 31 | Wave 7 #2 pins. The dossier stops lying: world-pulse faction outcomes (capture rung, momentum, rivalries, ... | row | SH |  |  |
| tests/domain/facts/crisisKind.test.js | 72 | CENSUS-1 wave 0, fact 1: THE CRISIS-KIND HOME. RED-FIRST. Before the home, the kernel's crisis families read ... | row, name | SW |  |  |
| tests/domain/facts/powerLedgerBlock.test.js | 21 | RUNG-2 LANDING phase E, R-E2: the power structure's passes replace their notes as the economy's do. The power ... | name | SW |  |  |
| tests/domain/facts/seatOutranked.test.js | 23, 25, 26, 27 | BAR5-POWERS, THE CHAIR'S RULING SO1 of 2026-11-16: the fourth atom of the power family, `seat outranked` ... | row, name | A | today |  |
| tests/domain/facts/sharedPower.test.js |  |  |  |  |  |  |
| tests/domain/faithContenderWeight.test.js |  |  |  |  |  |  |
| tests/domain/faithSpreadGate.test.js | 32, 40, 42, 224 | the Phase 4 W-F1 gate split contract. The single religionDynamicsEnabled flag (which gated ALL faith dynamics) is ... | row, name | SH |  |  |
| tests/domain/feasibilityGate.siege.integration.test.js | 24, 37, 45 | hard gate - a thorpe cannot storm a fortified city on a lucky roll / across 60 seeds, a thorpe besieging a ... | row | SH |  |  |
| tests/domain/foreignPrimacyAxis.test.js | 61, 63 | W-SEAT SEAT-2a: PRIMACY IS ORDERING, WEIGHT IS SCALAR. The owner's 735.2 "always just greater" is delivered as an ... | row | SH |  |  |
| tests/domain/foreignSeatCoupAdj.test.js | 15, 16, 23, 26, 106, 107, 126, 127, 149, 153, 179, 188 | W-SEAT D4's SUCCESS moment: the FIFTH signed additive term in the coup verdict's `pHold` clamp, and the ADJ BUDGET ... | row, coup | SH |  |  |
| tests/domain/foreignSeatDormancy.byteIdentity.test.js | 88, 89, 91, 108, 109, 111 | THE W-SEAT CONSTITUTIONAL PIN. `foreignSeatEnabled` is VIRTUAL - it appears in neither DEFAULT_SIMULATION_RULES ... | row, name | SH |  |  |
| tests/domain/fortuneLastingSentence.test.js | 33, 122, 348 | FORTUNE U7b: THE SECOND MERIT'S (LASTING'S) SENTENCE IN THE GOVERNANCE PARAGRAPH (the chair's words E57 and E57 ... | ruler | A | today |  |
| tests/domain/fortuneLawPlayTime.test.js | 33, 43, 45 | THE PLAY-TIME GUARD of the fortune law (FORTUNE-1, unit U3).  WHAT THIS FILE PROVES. The fortune law (FS2) moves ... | row, name | F | today |  |
| tests/domain/fortuneMeritSentence.test.js | 33, 101, 188 | FORTUNE U5b: THE MERIT'S SENTENCE IN THE GOVERNANCE PARAGRAPH, AND THE NEUTRAL READING THAT NO LONGER CONTRADICTS ... | ruler | A | today |  |
| tests/domain/fortuneMeritsPredicates.test.js | 51, 74, 75 | U5a, THE MERITS OF RULE'S PREDICATES (FORTUNE-3, the chair's seven conditions of 2026-11-20 15:30 UTC and its ... | row, name | SH |  |  |
| tests/domain/generalStateProseDesk.test.js | 645, 1069 | DESK CAR 11: the general desk, and an ALIVENESS suite. WHAT THIS FILE IS FOR. A dark world and a lit-but-incapable ... | row, name | A | today |  |
| tests/domain/generationLawsSavedPlace.test.js | 126, 128, 153, 245 | A SAVED PLACE KEEPS EVERY GENERATION LAW IT WAS BORN UNDER, END TO END, FOR EVERY ROW OF `GENERATION_LAWS` AT ONCE ... | seat, coup | A | today |  |
| tests/domain/governmentNameDoors127.test.js | 25, 28, 32, 33, 36, 38, 83 | CULTURE-TRUE 127, U6b (the thirteenth chair's rulings 127-5 (2) and 127-11 (3) of 2026-11-30): AT EVERY DOOR A ... | row, name, seat | A | today |  |
| tests/domain/informationStatecraftPins.test.js | 264 | W-DOCTRINE-2 PIN BATTERY (design 8). The verbatim battery for the load-bearing pair (CREDIBILITY stock + the LIE ... | row | SH |  |  |
| tests/domain/institutionRename.test.js |  |  |  |  |  |  |
| tests/domain/institutionsForPower.test.js | 23, 70 | the tag-driven power<->institution footprint. The Power tab used to map a power to its institutions by NAME regex ... | name | SW |  |  |
| tests/domain/irregularForceDormancy.byteIdentity.test.js | 28, 31, 121, 124 | W-SEAT D10 (`irregularForceEnabled`), car SEAT-7a: the dark bar, and it is BIT IDENTITY rather than closeness.  ... | row | SH |  |  |
| tests/domain/irreversibleRawRoster.contract.test.js | 67, 91 | EM-B1k2: AN IRREVERSIBLE CONSEQUENCE IS COMPUTED FROM THE RAW ROSTER, NEVER MERELY REFUSED AFTER THE FACT. WHAT ... | row | SH |  |  |
| tests/domain/ladderTopRungLeader.test.js | 18, 74, 101 | COHERENCE-POWERS item 4's guard, written first (the chair's ruling of 2026-11-12 on the second seat's proposal): ... | row | A | today |  |
| tests/domain/legitimacyPlace.test.js | 6, 19 | the pass of the ruler's place (POWER LAW 1, unit 3; src/domain/factions/legitimacyPlace.js; the chair's ruling of ... | row, name, ruler | SH |  |  |
| tests/domain/legitimacySumPlace.test.js | 10 | THE SUM INVARIANT MODELS THE PRODUCER (POWER LAW, the chair's ruling of 15:34 UTC on 2026-12-20, point 2). The ... | ruler | SC |  |  |
| tests/domain/legitimacyUpheaval.test.js | 29 | An `occupation` stressor row shaped the way `activeTypesAt` reads it. | row | SH |  |  |
| tests/domain/legitimacyUpheavalDormancy.byteIdentity.test.js | 76, 77, 79, 93, 94, 96 | W-SEAT SEAT-2b's CONSTITUTIONAL PIN. `legitimacyUpheavalEnabled` is VIRTUAL - absent from DEFAULT_SIMULATION_RULES ... | row, name | SH |  |  |
| tests/domain/lineageNews.test.js |  |  |  |  |  |  |
| tests/domain/locksPreservation.test.js | 41, 82 | the LOCKS ENGINE leaf.  EVERY LOCK KIND IS RETIRED (owner orders 2026-09-17). The "What a new roll keeps" section ... | name | SW |  |  |
| tests/domain/magicProfile.test.js | 83, 98, 186, 227, 313 | Tier 4.8. Pin facet directions + envelope shape + no-mutation + smoke. | name | G | oldest |  |
| tests/domain/mediationGeneralizedGr6.test.js | 82, 98 | GR-6: MEDIATION GENERALIZED, the wave's acceptance file (the FP kit's BUILD-FP-B2-gr6 brief; the compiled block ... | row | SH |  |  |
| tests/domain/mergeLadderHeldKeys.test.js | 180, 184, 185, 566, 569, 570 | EM-R8's eight acceptance arms. THE LAW: the merge's deterministic escalation ladder repairs a violated invariant ... | row | F | oldest |  |
| tests/domain/militaryStrength.test.js | 31, 54 | Phase B0 military-strength model. Pins: - deriveMilitaryCapacity returns the structured decomposition (facets + ... | row | SW |  |  |
| tests/domain/mobilization.test.js | 28, 82, 87, 112 | mobilization - the ramp state machine / a war-ready posture (mobilized) is required to siege; ... | row, name | SH |  |  |
| tests/domain/mobilizationPulse.integration.test.js | 26, 55, 61 | mobilization pulse - OFF byte-identity / warLayerEnabled:false  no warPosture ledger, no mobilization conditions, ... | row, name | SH |  |  |
| tests/domain/moralDrift.test.js | 116, 204 | Phase 5.5 M9b, component (3): MORAL DRIFT FROM UNJUST INSTIGATION (design 4g). The binding contract: - an unjust ... | row | SH |  |  |
| tests/domain/nameHoldsItsRole.test.js | 19, 56 | POINT 124c, unit K10 (the twelfth chair's ruling of 05:13 UTC on 2026-11-29; the measure ... | ruler | A | today |  |
| tests/domain/navalLayer.test.js |  |  |  |  |  |  |
| tests/domain/newLaneCouplingsG1d.test.js | 174 | [domain-events-region-1] DM relationship events reach the live conflict layer / partyEventLinkage maps ... | row | SH |  |  |
| tests/domain/npcCredibilityLadderHook.test.js | 15 | DEEP COUPLINGS D-2c pins (design 6 - the ladder hook). The deposit-and-consume: statecraft deposits a lieExposure ... | row | SH |  |  |
| tests/domain/npcCredibilityLitWalkthrough.test.js | 23 | DEEP COUPLINGS D-2 LIT WALKTHROUGH (charter 13). The executed causal arc, end to end: an NPC fronts a lie  the ... | row | SH |  |  |
| tests/domain/npcLadderGoals.test.js | 118 | THE LADDER dynamic-goal + weighted-deed pins (DESIGN_THE_LADDER.md 3.2, 9, 11.3, the ATTRIBUTION RULE). Goals ... | name | SW |  |  |
| tests/domain/npcLadderHeirs.test.js | 21 | VISION WAVE V-7 HEIRS-LITE pins (DESIGN_VISION_WAVE V-7). The governing seat gains a designated heir + inherited ... | row | SH |  |  |
| tests/domain/npcLadderKernel.test.js | 18, 207 | THE LADDER mechanism pins (DESIGN_THE_LADDER.md). The behavioural pins for the ladder kernel + its pure state ... | row | SH |  |  |
| tests/domain/npcLadderSeatTransitions.test.js | 14, 92, 111, 178, 185, 192, 193, 194, 195, 196, 263, 273 | WR-5 ladder-owned seatTransitions / rejects missing dates and canonicalizes imported history oldest-first | row, name, coup | SH |  |  |
| tests/domain/npcLedgerState.test.js | 61, 62, 63, 71, 72 | W-H1 THE WORLD LEDGER as persisted state (design 3b, 10). Covers the lifecycle paths a ledger write has to ... | row, name | SH |  |  |
| tests/domain/npcProfile.test.js |  |  |  |  |  |  |
| tests/domain/oathHolderGr1.test.js | 60 | GR-1 THE OATH-HOLDER IDENTITY, the behavioural battery. Charter: docs/DESIGN_FP_ARCHITECTURE.md 5 wave #9. Fine ... | row | SH |  |  |
| tests/domain/occupation.test.js | 44, 88, 89, 533 | occupation - OFF byte-identity / evaluateOccupations is a pure no-op when warLayerEnabled is false | row, name | SH |  |  |
| tests/domain/occupationConversion.test.js | 48 | the conquest  religious-conversion coupling, pinned against the LIVE gradual driver (`advanceReligionStates` - ... | row | SH |  |  |
| tests/domain/occupationPosture.test.js | 45, 46, 314, 315, 321 | W-SEAT D3 (SEAT-3): the occupier's posture. THE AXIS, IN ONE SENTENCE: the occupation ladder conflates how much ... | row, name | SH |  |  |
| tests/domain/occupationRecordMode.test.js |  |  |  |  |  |  |
| tests/domain/offerEnvoyReadPeace1.test.js | 45, 68 | CURE LANE FP-PEACE-1, unit U3 (C4; findings/FP-PEACE-SUIT.md 0 item 6c, 5 arm CFS and 6 C4): With the four ... | row, name | SH |  |  |
| tests/domain/oppositeSentencePairs.test.js | 57, 213, 215 | DISAGREE (PROSE-6; the owner's order of 2026-11-22, "Can you fix these:"): NO PAGE PRINTS BOTH SIDES OF A PAIR ... | row, name | A | today |  |
| tests/domain/pactConversionGr5d.test.js | 44 | GR-RENEWAL U3: CONVERSION (GR-5d; the lane brief BUILD-FP-GR-renewal-lane.md; J-GR-9 rules the shape, R-24 rules ... | row | SH |  |  |
| tests/domain/pactRenegotiationGr5c.test.js | 77 | GR-5c: RENEGOTIATION FROM STRENGTH (lane FP-B4; the brief BUILD-FP-B4-gr5c.md, at the integration tip 57b52b510). ... | row | SH |  |  |
| tests/domain/pactRenegotiationNegotiated.test.js | 43 | GR-RENEWAL U2: RENEGOTIATION FOR A NEGOTIATED PACT (GR-5c-b; the lane brief BUILD-FP-GR-renewal-lane.md, from READ ... | row | SH |  |  |
| tests/domain/pactRenewalGr5b.test.js | 66 | GR-5b: THE RENEWAL WINDOW (lane FP-B3; the brief BUILD-FP-B3-gr5b.md as ruled by the chair's FP-15, 2026-09-24). A ... | row | SH |  |  |
| tests/domain/pactRenewalOrganic.test.js | 41 | GR-RENEWAL U1: THE ORGANIC RENEWAL PROPOSER (the lane brief BUILD-FP-GR-renewal-lane.md, from READ 3's renewal ... | row | SH |  |  |
| tests/domain/pactStrainBandFp44.test.js | 42 | FP-44 (FPQ-67), THE PACT STRAIN BAND. THE DEFECT. PASS 2 of `advanceTreaties` banded every clause's delivery ... | row | SH |  |  |
| tests/domain/pageFramesRanked.test.js |  |  |  |  |  |  |
| tests/domain/pantheon.test.js | 70 | pantheon - deityIdOf / uses _deityRef; falls back to a stable name ref; null for non-deity | row | SH |  |  |
| tests/domain/patronFall.test.js | 58 | WF-1a's acceptance battery for THE TYPED PATRON FALL.  EVERY FIXTURE BELOW WAS RUN AND PRINTED BEFORE ITS ... | row | SH |  |  |
| tests/domain/peaceCausalConsumption.test.js | 41, 58, 63, 234, 239 | W-PEACE-1 Tier 2: the DECISIONS consume the reason ledgers through the EXISTING H loaded draws ... | row, name | SH |  |  |
| tests/domain/peaceCausalVerbs.test.js | 232 | W-PEACE-1 Tier 3: the forceable verbs (DECLARE_CASUS / SUE_FOR_PEACE class) under the COUNTERPART CRITERION. The ... | row | SH |  |  |
| tests/domain/peaceReasons.test.js | 43 | W-PEACE-1 peace-side reason pins (DESIGN_PEACE_ENGINE.md 14.2), THE BLAINEY PIN (1), and the 14.4 irony ... | row, name | SH |  |  |
| tests/domain/peaceTerms.test.js | 74 | W-PEACE-2 THE PRICE OF PEACE battery (DESIGN_PEACE_ENGINE.md 11 term catalog, 12 compliance, 13 composability, ... | row | SH |  |  |
| tests/domain/peaceTermsWave3.test.js | 51 | W-PEACE-3 TREATIES AS DOCUMENTS + COALITIONS AT THE TABLE (DESIGN_PEACE_ENGINE.md 7 coalition/separate-exit, 13 ... | row | SH |  |  |
| tests/domain/pendingProposalDedupe.test.js | 29, 40 | pending proposal semantic hold guard / suppresses an equivalent unresolved government challenge without letting ... | coup | SC |  |  |
| tests/domain/people/hallDecidesUnderOccupation.test.js |  |  |  |  |  |  |
| tests/domain/people/patronage.test.js | 63, 134 | RULING PATRONAGE's invariants (the allegiance train, car 3, ALLEGIANCE-CAR3, 2026-11-08; ... | row | SH |  |  |
| tests/domain/pietyDynamics.test.js | 207 | Phase 4 W-F5.5 property pins for the three piety-dynamics addenda (docs/PHASE4_FAITH_DELTA.md): DEVOTIONAL ... | row | SH |  |  |
| tests/domain/pietyNeutrality.test.js | 46, 60 | THE load-bearing W-F3 pin (the neutrality theorem, 2.4). The piety amplifier is a MULTIPLIER FIELD over the ... | row | SW |  |  |
| tests/domain/pietyReceipts.test.js | 47 | the W-F3 LEGIBILITY pin (2.4.4 + the owner's legibility law). Every amplified outcome names BOTH multipliers with ... | row | SH |  |  |
| tests/domain/playerInterventionEvents.test.js |  |  |  |  |  |  |
| tests/domain/powerRenameTheNames.test.js |  |  |  |  |  |  |
| tests/domain/prepareCanonEvent.test.js | 42 | Pure preparation contract for the first server-authoritative canon event. The store and RPC deliberately sit ... | row | SW |  |  |
| tests/domain/proposalAdmission.test.js | 46, 105, 108 | A proposal-routed re-deriving MINOR, shaped like populationDynamics' candidate. Unadmitted, it applies no ... | row, name, coup | SH |  |  |
| tests/domain/quickGuideScopeRoster.test.js | 16, 53 | THE SCOPE LINE READS THE ROSTER AND THE SIZE IN EVERY FRAME (R2-CODE-B-SIDE item 5; round three's #1, #234, #513, ... | row, name | SW |  |  |
| tests/domain/r3c9ReaderLinesTrue.test.js |  |  |  |  |  |  |
| tests/domain/realmItemReadModel.test.js | 65, 239, 246, 465 | G-3 RealmItem contract pins. These fixtures test the architectural laws rather than a particular Herald card: ... | coup | SC |  |  |
| tests/domain/realmVerbExecution.test.js | 479, 480 | W-COMPOSER-2 Stage 2: THE REALM VERB LIVE PATH. The force-as-proposal lane end to end: the DM mint is ... | row | SH |  |  |
| tests/domain/reciprocalPatronLoop.test.js | 37, 38, 39 | Phase 4 W-F4 reciprocal patron loop. A patron is retained partly by ALIGNMENT FIT: how much the settlement's OWN ... | row | SW |  |  |
| tests/domain/recordInvariants.test.js | 100, 161 | EM-R0b, THE TOWN'S OWN INVARIANTS AS A MODULE. SEVEN ARMS, A1 to A7, straight-line under ONE literal describe. A8 ... | row | A | oldest |  |
| tests/domain/regenerationDelta.test.js | 24 | deriveRegenerationDelta() / returns canonical envelope shape | row | G | oldest |  |
| tests/domain/regenerationMode.test.js | 25 | catalog / exposes 3 canonical modes | row | SW |  |  |
| tests/domain/relationshipPatchGhostWrite.test.js | 259 | THE GHOST-MATERIALIZATION CURE, PINNED AT THE WRITER. `applyRelationshipPatch` is the relationship plane's ONE ... | row, name | SH |  |  |
| tests/domain/religionCorruption.test.js |  |  |  |  |  |  |
| tests/domain/religionLegitimacy.test.js |  |  |  |  |  |  |
| tests/domain/religiousContest.test.js | 53 | advanceReligionStates - TWO-LANE gate (W-F1) / spread OFF + deities present  local pantheons evolve, but NO ... | row | SH |  |  |
| tests/domain/reputationRaceIn4.test.js | 407 | FP IN-4 THE ROAD: the wave's acceptance file (the FP kit's BUILD-FP-I2 brief; the compiled block #20 in ... | row | SH |  |  |
| tests/domain/roadsEmbassy.test.js | 39 | 11b R-8 THE EMBASSY EXTENSION (R8-a): the peace embassy purpose, the two venues (road parley  court suit), the ... | row | SH |  |  |
| tests/domain/roadsEmbassyExtensions.test.js | 31, 75, 76, 167 | 11b R-8 (R8-b): the ESCORT REFINEMENT (settlementWeight01), PURPOSE 6 DOMINION INSPECTION, PURPOSE 7 RUMOR ... | row | SH |  |  |
| tests/domain/roadsMissions.test.js | 40 | THE ROADS genesis + routing + journey (R-2). The 18 R-2 done-when: a 3-year lit spatial run showing journeys of ... | row | SH |  |  |
| tests/domain/roadsParticipation.test.js | 121, 128, 162, 166, 220 | THE PARTICIPATION CHOKEPOINT (R-4a; DESIGN_THE_ROADS.md 8). 1. THE MASTER GATE - buildWorldSnapshot excludes an ... | row | F | oldest |  |
| tests/domain/roadsParty.test.js | 31 | THE PARTY'S HAND (R-5; DESIGN_THE_ROADS.md 11). The pure op bodies (marker set / validation) + the mover's ... | row | SH |  |  |
| tests/domain/roadsPlaceNamesCureP1.test.js | 50, 134 | CURE LANE FP-P1, unit U1 (FPQ-21; FP EXPERIENCE READ 1, worst sentence 1 and fault P1): 'An envoy of Langenmark, ... | row | SH |  |  |
| tests/domain/roadsProvenanceThread.test.js | 39 | DEEPER PROVENANCE THREADING (DESIGN_VISION_WAVE V-24d, the roads captivity lineage). When a captivity RESOLVES, ... | row | SH |  |  |
| tests/domain/roadsRansom.test.js | 26, 100 | THE RANSOM WRITE SCHEDULE + EARLY RELEASE (R-4b; DESIGN_THE_ROADS.md 9). The write schedule is proven with ... | row | SH |  |  |
| tests/domain/roadsRecall.test.js | 32 | THE RECALL RIDER (DESIGN_VISION_WAVE V-24a). The pure op body (applyRoadsRecall / isRoadsTraveler) + the mover's ... | row | SH |  |  |
| tests/domain/round3WaveF3Couplings.test.js | 17, 50, 52, 63, 64, 65, 66 | the LIT direction pins for Round 3 wave F3 (the missing couplings built DARK). Each build's DARK byte-identity is ... | row, coup | SH |  |  |
| tests/domain/ruinFilter.probe.test.js | 53 | the RUIN-FILTER defect-class behavioral proof (coherence audit R3, the ruin-filter structural lane). A calamity ... | row | SW |  |  |
| tests/domain/rulingPowerDoor.test.js | 10, 17, 19, 27, 37 | CENSUS-1f unit 3 (Appendix B row 116, T): the transfer of power's two table lookups resolve through ... | row, name, coup | SH |  |  |
| tests/domain/seatIntervention.test.js | 41, 62, 72 | W-SEAT D9 (SEAT-2c)'s home.  THESE GREENS ARE DISCOVERY-GRADE, NOT REGRESSION-GRADE, AND THE DISTINCTION IS THE ... | row, name, coup | SH |  |  |
| tests/domain/settlementAlignment.test.js | 72, 82, 116, 172, 279, 280 | Phase 5.5 W0 Lane A. Pins the DERIVED settlement-alignment substrate (disposition.computeLawfulness / ... | row, name | SH |  |  |
| tests/domain/settlementPoliticsPins.test.js | 84, 215, 247, 285, 323, 359, 376, 478 | W-DOCTRINE-4 SETTLEMENT POLITICS mechanistic pins (DESIGN_SETTLEMENT_POLITICS 7). Drives the mover directly (the ... | row | SH |  |  |
| tests/domain/settlementStrategy.test.js | 39, 68, 170, 205, 689, 705, 707 | C2 strategy chooser - OFF byte-identity / settlementStrategyEnabled:false emits NO strategy candidates and draws ... | row, name, coup | SH |  |  |
| tests/domain/smuggle.test.js | 27, 28, 29, 58 | Phase 5.5 mover M7: CONTRABAND / SMUGGLE (the pure engine proof). Gates pinned here (the pure decision leaf): - ... | row | SW |  |  |
| tests/domain/sovereigntyIntentWr10.test.js | 92, 96 | WR-10 lane WW-E: the four consumer clauses. THE PINS ARE SHAPED BY WHAT COULD GO QUIETLY VACUOUS HERE, and each ... | row | SH |  |  |
| tests/domain/sovereigntyWaveCloseIntegration.test.js | 104 | THE WAVE-CLOSE INTEGRATED FIXTURE (WR-10w). Every lane in the wiring wave proved its own half against its own ... | row | SH |  |  |
| tests/domain/spatialConsequenceKernel.test.js | 35, 146 | DOOR 1 engine consumers: (a) the calamity WHERE field (totals untouched, bucket-neutral prose), (c) the covert ... | row | SH |  |  |
| tests/domain/spatialConsequenceSiegeBreach.test.js | 31 | DOOR 1 consumer (b), the PRODUCER side: a relieved siege stamps a deterministic wall-breach (wallSegmentId + ... | row | SH |  |  |
| tests/domain/spatialSubstrate.test.js | 37 | DOOR 1 substrate derivation determinism + both-layout- version pins + breach determinism + the synthesised weight ... | row | SH |  |  |
| tests/domain/staleSuitRetiresAtWarPeace1.test.js | 44, 60 | CURE LANE FP-PEACE-1, unit U1 (the chair's ruling FP-17, vetoable; findings/FP-PEACE-SUIT.md 0 item 2 and 5 arm ... | row | SH |  |  |
| tests/domain/statefulArmies.test.js | 42, 68 | B2 - OFF byte-identity (the stateful layer is gated) / warLayerEnabled:false  no deployments, no attrition, no ... | row, name | SH |  |  |
| tests/domain/storedTitleHonorific127.test.js |  |  |  |  |  |  |
| tests/domain/strategyMoves.test.js | 96 | HB-1's vocabulary battery, and the REFUSED deletion's positive record.  THE EMITTER IS THE DENOMINATOR. The ... | row | SH |  |  |
| tests/domain/stressorGates.test.js |  |  |  |  |  |  |
| tests/domain/subsystemRowsVirtual.test.js | 371 | the ENGINE-GATED VIRTUAL certification rows (CR-WR10-C), and the source claims they make. A certification row is a ... | coup | SC |  |  |
| tests/domain/successionQuestion.test.js |  |  |  |  |  |  |
| tests/domain/sueForPeaceOfferPeace1.test.js | 46 | CURE LANE FP-PEACE-1, unit U4 (the chair's ruling FP-19, vetoable: a DM-facing behaviour change recorded for the ... | row | SH |  |  |
| tests/domain/supplyWebWarfare.test.js | 56, 57 | W-DOCTRINE-1: SUPPLY-WEB WARFARE (DESIGN_SUPPLY_WEB_WARFARE.md) - the pin battery. Pins the pure decision layer + ... | row | SH |  |  |
| tests/domain/systemStateCrimeDriverShown.test.js |  |  |  |  |  |  |
| tests/domain/tailCorpusDefGuards.test.js | 67 | :: / - | name | A | today |  |
| tests/domain/tailCrisisBatch2.test.js | 99 | TAIL-CRISIS batch 2 (READ-ALL, 2026-11-14; the chair's ruling K3, the seat TAIL-CRISIS-2): THE QUICK GUIDE'S SCOPE ... | name | A | today |  |
| tests/domain/tailCrisisBatch3.test.js | 47, 51, 52, 53, 54, 55, 57, 73 | TAIL-CRISIS batch 3 (READ-ALL, 2026-11-14; the seat TAIL-CRISIS-2): THE CAST HOOK SAYS ITS REASON OF THE HOLDER, ... | name | A | today |  |
| tests/domain/tailCrisisBatch4.test.js | 54, 55, 56, 57, 59, 68 | TAIL-CRISIS batch 4 (READ-ALL, 2026-11-14; the seat TAIL-CRISIS-3; the chair's ruling K12): THE CRISIS PAGE'S ... | name | A | today |  |
| tests/domain/tailDisplayCivic4BatchB.test.js |  |  |  |  |  |  |
| tests/domain/tailDisplayCivicBatch3.test.js |  |  |  |  |  |  |
| tests/domain/tempoGovernor.property.test.js | 58 | the E0 ON pins (design 5 / plan 8B). Activates the governor via an explicit `narrativeTempo` axis and proves the ... | coup | SC |  |  |
| tests/domain/tensionSidePower.test.js | 15, 21, 25 | PAGE-7, CAUSES-DATA addendum 3 (the chair, 16:30), item 4: THE {power} FILL, one pure helper beside the sides ... | row | SH |  |  |
| tests/domain/thievesGuild.test.js |  |  |  |  |  |  |
| tests/domain/thirdPartyRansom.test.js | 85 | D-5 thirdPartyRansomActive (the virtual flag) / reads === true defensively; absent  dark | row | SH |  |  |
| tests/domain/thirdPartyRansomLit.test.js | 45 | DEEP COUPLINGS D-5 THE LIT WALKTHROUGH (DESIGN_DEEP_COUPLINGS 9/13). Drives the roads mover (advanceRoads) ... | row | SH |  |  |
| tests/domain/tickCoreDismissConsequence.test.js |  |  |  |  |  |  |
| tests/domain/timeProgression.test.js |  |  |  |  |  |  |
| tests/domain/titleKeyDoor127.test.js |  |  |  |  |  |  |
| tests/domain/tonightCastWantsRanked.test.js | 38, 52 | TONIGHT'S CAST WANTS BY THE RENDEZVOUS (point 121, TAIL-PICKS; the chair's ruling 121-1, U3). Every role's wants ... | name | SW |  |  |
| tests/domain/townEdit/crimeOldTownMoves.test.js |  |  |  |  |  |  |
| tests/domain/townEdit/houseLimits.test.js | 10, 18 | TOWN HOUSE 3: THE LIMIT ON QUARRELS AND THE UNFILLED SEAT TOLD (the chair's word of 01:24 UTC on 2026-12-19, point ... | name, seat | G | oldest |  |
| tests/domain/townEdit/removePerson.test.js | 13 | REMOVE A PERSON through the one door (TOWN PEOPLE 2): src/domain/townEdit/removePerson.js, the chair's rules R-1 ... | seat | G | oldest |  |
| tests/domain/tradeCoercion.test.js | 33 | Phase B4 6 dependency  coercion + embargo. - a critical-supplier dependency lets the SUPPLIER coerce (a coercion ... | row | SH |  |  |
| tests/domain/tradePrimitives.w0.test.js | 59 | Phase 5.5 W0 Lane B, trade-primitive coverage CLOSURE. PREMISE CORRECTION (vs the W0 brief): the four primitives ... | row | SH |  |  |
| tests/domain/tradeSalience.test.js | 46, 103 | Phase B4 strategic-trade-value model. Pins the pure tradeSalience.js model + its B0-compatibility enforcement: - a ... | row | SH |  |  |
| tests/domain/tradeSaliencePulse.integration.test.js | 40 | Phase B4 integration pins. The trade-salience dampener actually flows through the real pulse (advanceCampaignWorld ... | row | SH |  |  |
| tests/domain/tradeWar.test.js | 56, 310 | supplyCompleteness - 0..1 producer readiness / a non-producer scores 0; a healthy producer scores high | row | SH |  |  |
| tests/domain/tradeWarPrune.test.js | 36 | trade war - cooldown-ledger prune (no unbounded stale growth) / a stale entry for an absent buyer is pruned; live ... | row | SH |  |  |
| tests/domain/traditionPresiderTitle127.test.js | 20, 40 | CULTURE-TRUE 127, at the merge of the line 08bbea4e7 (the thirteenth chair's 14:20 order: "arm B on the voices' ... | row, name | SH |  |  |
| tests/domain/traditionsPolitics.test.js | 57, 108, 129, 215, 216, 342 | THE TRADITIONS politics (ENGINE LIFT #4, T-3). T3-a (this block): OWNERSHIP ASSIGNMENT at mint by motif-fit (6 - ... | row | SH |  |  |
| tests/domain/treasury.test.js |  |  |  |  |  |  |
| tests/domain/treasuryDormancy.byteIdentity.test.js | 68, 69, 71 | THE W-COIN CONSTITUTIONAL PIN. `treasuryEnabled` is VIRTUAL - it appears in neither DEFAULT_SIMULATION_RULES nor ... | row, name | SH |  |  |
| tests/domain/treasuryNews.test.js | 27 | W-COIN-2's coin beats, and the register they must keep. WHICH GREENS HERE ARE DISCOVERY AND WHICH ARE REGRESSION  ... | row | SW |  |  |
| tests/domain/treatyLifecycleVoice.test.js | 68 | GR-0 THE LIFECYCLE VOICE battery. THE PINS THIS FILE OWES (docs/DESIGN_FP_ARCH_GR.md 5 GR-0, and the design ... | row | SH |  |  |
| tests/domain/treatyOrientationWr10g.test.js | 89 | CR-WR10-G: WHO GIVES, WHO RECEIVES, AND WHO PAYS. Every treaty this engine had ever minted ended a war, so ... | row | SH |  |  |
| tests/domain/treatyRenewalMemory.test.js | 104 | GR-5A THE MONOTONE MEMORY battery. WHAT LANDS. `treaty.complianceState` is OVERWRITTEN every advance from the ... | row | SH |  |  |
| tests/domain/treatyStreamCarryFpq75.test.js | 50 | FPQ-75, CLAUSES THAT DELIVER. THE DEFECT, MEASURED. A stream clause's magnitude is its nominal YEARLY share of the ... | row | SH |  |  |
| tests/domain/treatySuccessionApproval.test.js | 282 | GR-4d - the lit succession decision / lit routine mode queues one plain succession decision and leaves the oath ... | row | SH |  |  |
| tests/domain/treatySuccessionOpeningVoice.test.js | 374 | GR-4b-iii-a acceptance battery: exactly one straight-line suite and A1-A8. Loops are assertions inside registered ... | row | SH |  |  |
| tests/domain/treatyVoiceCure.test.js | 53 | CURE LANE TREATY-VOICE (FP, 2026-09-24, from EXPERIENCE READ 3). READ 3 watched five pacts signed in peace and ... | row | SH |  |  |
| tests/domain/voices/voicesPersonGrounds.test.js | 58 | a person\ / cards speak on grounds beyond their trade | row | A | today |  |
| tests/domain/voices/voicesPlaceGrounds.test.js | 47 | what a person likes and cannot stand of the place / a person holds one of the two at most, never both; some hold ... | row | A | today |  |
| tests/domain/wallsWordDossierProse.test.js | 42, 43, 44, 62, 74 | F10 WALLS-WORD (rung 1C, 2026-11-04): the dossier's state prose names walls only where the place keeps walls. The ... | row, name | SW |  |  |
| tests/domain/warClusterWC1.test.js | 50, 63 | Phase 5 W-C1 (the war cluster). Four items, each pinned with the LAW they must obey: 1a. DEPLOYMENT SIZING rust - ... | row, name | SH |  |  |
| tests/domain/warCoalitionRuntimeEvidenceWr6.test.js | 73 | WR-6 exact runtime gate / every false or missing constituent is a mutation-free dark read | row | SH |  |  |
| tests/domain/warCoalitionSettlement.test.js | 90, 941 | WR-6 aggregate coalition settlement / treats exact got-versus-spent equality as an honored-claim disposition win | row | SH |  |  |
| tests/domain/warCoalitionWr6.test.js | 59 | WR-6 bilateral join decisions / a defender calls an ally into its own next-state war after the root siege read | row | SH |  |  |
| tests/domain/warConservationDismiss.test.js | 46, 196, 211 | The war-economy CONSERVATION seam (all flag-gated, default OFF - byte-identical when off; these pin the flag-ON ... | row, name | SH |  |  |
| tests/domain/warCosts.test.js | 45, 475, 619 | WR-4 - receipt-carried balance history and pure comparative costs. | row | SH |  |  |
| tests/domain/warCostsIntegration.test.js | 353 | WR-4 integration pins at the real war-termination and pulse seams. The leaf tests prove each calculation in ... | row | SH |  |  |
| tests/domain/warDeploymentLeaves.test.js | 73 | E-H LIT WALKTHROUGHS for the five WD leaves. WHY THIS FILE EXISTS, stated plainly because the record it corrects ... | row, name | SH |  |  |
| tests/domain/warDisposition.p2.test.js | 4, 18, 23, 45, 46, 61, 62 | War-disposition political flywheel P2 (flag-gated, default OFF): an exhausting/unpopular war shifts the ruling ... | row, coup | SH |  |  |
| tests/domain/warEconomy.p1.test.js | 27 | War-economy P1 (flag-gated, default OFF): a deployed army conscripts real population from its home each tick (a ... | row, name | SH |  |  |
| tests/domain/warForage.p3.test.js | 58 | Sack & forage P3 (flag-gated, default OFF): a CONQUEST carries off a fraction of the conquered population as a ... | row, name | SH |  |  |
| tests/domain/warH2VerdictComposition.test.js | 63 | WR-5 literal composition pin: organic exposure -> H2 -> successor -> termination. | row | SH |  |  |
| tests/domain/warHostileFrontProvenance.test.js | 45, 64 | war-front provenance read-gate - a hostile relationship is NOT a siege / sanity: the seeded hostile bundle really ... | row, name | SH |  |  |
| tests/domain/warInitiateResolveSplit.m9d.test.js | 41, 58 | Phase 5.5 mover M9d, THE WAR INITIATE/RESOLVE SPLIT (M9's final component 6). Closes the CL-0 war DM-Driven ... | row | SH |  |  |
| tests/domain/warIntentJoin.test.js | 53, 79 | Build a hostile star: `strong` versus every other id, at a war-ready posture. | row | SH |  |  |
| tests/domain/warLevy.f2.test.js | 30 | War levy F2 (flag-gated, default OFF): a settlement fielding an army also levies men and grain from its ... | row, name | SH |  |  |
| tests/domain/warMechanicsG1b.test.js | 37, 50 | worldpulse-war-1 - mobilized posture no longer grants siege-grade experience / a MOBILIZED-but-not-besieged town ... | row, name | SH |  |  |
| tests/domain/warPeaceDecision.test.js | 34, 140, 453, 479 | WR-5 bilateral peace / reuses the four-term read for a defender with no outbound deployment | row, coup | SH |  |  |
| tests/domain/warPoliticalLoop.test.js | 40 | WR-5 amendment H: war decisions organize, but do not guarantee, internal opposition. | row | SH |  |  |
| tests/domain/warRecordMode.test.js | 24 | war record mode - persisted condition transitions / onset, target change, and severity-band change stay ... | row, name | SH |  |  |
| tests/domain/warRulingsNews.test.js | 32 | WR-5 war-rulings news projection / all fourteen explicit evidence kinds project with governed addresses and desks | row | SH |  |  |
| tests/domain/warRulingsWr5Regressions.test.js | 95 | WR-5 reproduced regressions / parallel allied edges charge one court once through a deterministic edge | row | SH |  |  |
| tests/domain/warSeatBooks.test.js | 44, 48 | WR-5 ruler/realm books: authority, security, character, and exact compromise. | row | SH |  |  |
| tests/domain/warSeatBooksFactionAddress.test.js | 55, 131, 357, 472, 484, 488 | TCD-1 - THE GOVERNING SEAT'S NEWS ADDRESS, pinned against REAL generator output. The defect this guards: every ... | row, coup | A | oldest |  |
| tests/domain/warSeatBooksPartition.test.js | 67, 71 | W-SEAT SEAT-2a: the seat books are a PARTITION, the fourth (foreign) book joins it, and no consumer hand-sums ... | row | SH |  |  |
| tests/domain/warSeatTermination.test.js | 27 | WR-5 integration: the two books stay inside WR-1's four terms. | row | SH |  |  |
| tests/domain/warSiegeRetirement.crossTick.test.js | 37, 55 | B01 - siege resolution retires the war_front (cross-tick, threaded graph) / evaluateWarLayer returns the resolved ... | row, name | SH |  |  |
| tests/domain/warTerminationPulse.test.js | 22 | WR-1 end-to-end pulse wiring: dark identity, one persisted read, no state twin. | row | SH |  |  |
| tests/domain/warTimeSuitAdmittedPeace2.test.js | 52, 172 | CURE UNIT FP-PEACE-2, unit U2 (the chair's ruling FP-22, taken under the owner's word of 2026-09-24, "Again, I ... | row, coup | SH |  |  |
| tests/domain/warWindDown.test.js | 37 | the war-off WIND-DOWN contract. Turning the War layer off mid-campaign (directly, or cascaded by Relationship ... | row, name | SH |  |  |
| tests/domain/worldPulseConquestDismiss.test.js | 33 | a DM-dismissed conquest must leave NO occupation/ledger residue (the conquest-dismiss finding). The Stage-3 resume ... | row | SH |  |  |
| tests/domain/worldPulseDeferMajorResidue.test.js | 40, 58, 233 | a PAUSED tick (deferMajorstrue) must leave NO out-of-band ledger residue for the majors it withholds (the ... | row, name | SH |  |  |
| tests/domain/worldPulseDismissMajors.test.js | 41, 59 | extend the conquest-dismiss ledger discipline to the OTHER major types (the worldpulse-dismiss cluster). The ... | row, name | SH |  |  |
| tests/domain/worldPulseLitBurndown.test.js | 175, 180 | E-H lit: stablePart (canonical id slug) / slugifies, defaults empty/nullish to "unknown", caps at 80 chars | row | SH |  |  |
| tests/domain/worldPulseResidueSweep.test.js | 31 | G strengthening. worldPulseDeferMajorResidue pins the pause residue-suppression invariant on ONE seed per layer. ... | row | SH |  |  |
| tests/domain/worldPulseSiegeInitiationDefer.test.js | 39, 56 | opening a NEW siege is a deferrable MAJOR (the siege-initiation finding). A DM could already veto the CONQUEST ... | row | SH |  |  |
| tests/domain/worldPulseSoak.test.js |  |  |  |  |  |  |
| tests/domain/worldSnapshotCache.byteIdentity.test.js | 31 | buildWorldSnapshot - per-settlement derivation cache / two rebuilds on the same inputs are deep-equal ... | row | SH |  |  |
| tests/domain/z1Cohesion.test.js |  |  |  |  |  |  |
| tests/domain/z2Homeostasis.test.js | 44 | Z2a: the homeostasis loop CLOSES. THE headline balance finding (6): war_drain dropped economic_capacity 18pts but ... | row, name | SH |  |  |
| tests/edgeFunctions/contracts.test.js | 781 | Tier 3.3 comprehensive contract tests. STRUCTURAL COMPLEMENT, NOT A SUBSTITUTE This vitest file greps the ... | row | SW |  |  |
| tests/edgeFunctions/promptsNpcFaction.test.js |  |  |  |  |  |  |
| tests/foundry/foundryManifest.test.js | 24 | W-Session. The Foundry module's manifest shape, file set, journal/page contract, variant chapter-inclusion, the ... | row | SH |  |  |
| tests/generators/arcaneAdvisoryReadsTheSeat.test.js | 13, 47, 48, 54, 55, 57 | TAIL-POWERS-B-2 batch 6a (the chair's READ-ALL-4 HIGH, 2026-11-15): "Magical practitioners are consulted but not ... | row, name, ruler | A | today |  |
| tests/generators/bar3People2Rows.test.js | 57, 63, 112 | BAR3-PEOPLE-2 (REVIEW-BAR-3 and the wide read; the chair's directions P1, P4 and P6 of 2026-11-15 and its grant ... | name | A | today |  |
| tests/generators/bar3PeoplePowers.test.js | 14, 51 | BAR3-PEOPLE batch 2 (REVIEW-BAR-3 C5598, the wide read C7553; the chair's direction P2 and word of 2026-11-15 ... | row, ruler | A | today |  |
| tests/generators/bar3PlacesRows.test.js | 178, 179 | BAR3-PLACES (REVIEW-BAR-3 and the wide read, 2026-11-15; the seat's directions H1-H4 and H6): the rows of the ... | name | A | today |  |
| tests/generators/bar3PowersLines.test.js | 50, 60, 66, 74 | BAR3-POWERS batch 1 (REVIEW-BAR-3 C9941, C11669, C45570, C27440, C36418; the wide read C5398, C21481, C51168; the ... | name | A | today |  |
| tests/generators/bar7Scenes.test.js | 111 | BAR7-SCENES's guard (the chair's BRIEF-BAR7, section BAR7-SCENES, 2026-11-17; vetoable by the owner). A scene ... | name | G | today |  |
| tests/generators/baselineConflictWherePrinted.test.js | 19 | RUNG-2 LANDING phase D, unit 2 (the chair's R-D1; R-AU at the site): a sibling set is resolved only where it ... | row | SH |  |  |
| tests/generators/blocLineSharedPower.test.js |  |  |  |  |  |  |
| tests/generators/captureBirthScale.test.js |  |  |  |  |  |  |
| tests/generators/census5eArmsBacked.test.js | 20 | CENSUS-5e unit 2 (the chair's answer 1 to CENSUS-5d; R-AN, R-U; 2026-11-05): a town's informal military modifier ... | row | SC |  |  |
| tests/generators/churchNoteReadsFlag.test.js | 27 | W2-B-DECLARE item 5 (the layer map's measure 9, "lines that read wording"): the coherence note "economic activity ... | seat | A | today |  |
| tests/generators/conflictRelationsTwin.test.js | 27, 32, 36 | TAIL-POWERS-B-2 (the chair's P13(1)/P19, 2026-11-15): ONE HOME FOR A PAIR'S STANDING. A relation row called ... | name | A | today |  |
| tests/generators/criminalRoad.test.js |  |  |  |  |  |  |
| tests/generators/criminalTake.test.js |  |  |  |  |  |  |
| tests/generators/defenceClaimWriters.test.js | 44 | F1 DEFENCE-WORDS, UNIT 2 - EVERY CLAIM WRITER READS THE ONE DEFENCE ANSWER (soak 1000 rung 1B, kind 4 ... | name | SW |  |  |
| tests/generators/densityPowerConservation.test.js |  |  |  |  |  |  |
| tests/generators/factionStructuralOfficeCoverage.test.js | 66, 159, 171, 187, 199 | [generators-domain-2]. The structural-NPC resolver must synthesize a placeholder leader ONLY for an office no ... | name | G | oldest |  |
| tests/generators/faultsPeople.test.js | 101 | FAULTS-PEOPLE (BRIEF-FAULTS of 2026-11-18, the seat FAULTS-PEOPLE): the two faults on people's cards. 14e  A ... | name | A | today |  |
| tests/generators/generationForkCensus.test.js | 969, 970 | EM-P2's CENSUS BY EXECUTION. The register at src/domain/generation/generationForkRegistry.js declares what ... | row | A | oldest |  |
| tests/generators/governanceNarrative.test.js | 17, 30, 104, 126, 127, 131, 278 | direct characterization of the governance presentation policy. These tests pin precedence and institution-aware ... | row, name | F | oldest |  |
| tests/generators/headOfItsPowerRow.test.js |  |  |  |  |  |  |
| tests/generators/highTempleCouncilGround127.test.js | 23, 35 | CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-12 of 2026-11-30): THE GROUND OF "High Temple Council", ... | name | A | today |  |
| tests/generators/houseDescLateReRead.test.js | 46, 98, 99 | TAIL-HOUSES-5 batch 8 (2026-11-15; the chair's ruling H20 (ii), vetoable by the owner): THE LATE RE-READ REACHES A ... | row, name | A | today |  |
| tests/generators/incomeShares.test.js | 99 | INCOME SHARES 1, unit 2: the reckoner of how large each income line is (src/generators/economy/incomeShares.js), ... | row | F | oldest |  |
| tests/generators/informantNoThievesGuild.test.js |  |  |  |  |  |  |
| tests/generators/legitimacyDefenseReconcile.test.js |  |  |  |  |  |  |
| tests/generators/littleSayNotOnHolder.test.js | 16, 39 | FAITH-CURE AR-13c (the fifteenth chair's rulings of 2026-12-04, 19:57 and 21:22 UTC (c)): the power that HOLDS the ... | ruler | A | today |  |
| tests/generators/migrationDirection.test.js | 45, 53, 144, 145 | THE MIGRATION DIRECTION, DECLARED ONCE (lane WIRING-W0, 2026-11-07; the chair's ruling R-W7 (e); ... | row, name | F | oldest |  |
| tests/generators/misfitSecretSettle.test.js |  |  |  |  |  |  |
| tests/generators/narrativeQualityCorpus.test.js | 131, 425, 498, 513 | Narrative-quality corpus invariants. These tests deliberately avoid pinning one seed's prose. They scan a stable ... | row | SH |  |  |
| tests/generators/normalizeFactionsZeroPowerGuard.test.js | 18, 19, 29, 36, 37 | Regression: normalizeAndAnnotateFactions must not emit NaN on a degenerate roster. It renormalises each faction's ... | row, name | SH |  |  |
| tests/generators/npcStructureDeclared.test.js | 21 | CENSUS-1d unit 2 (the chair's R-A ruling of 2026-11-05 02:30): `npcStructure.js :: enrichNPCsWithStructure` ... | row | SH |  |  |
| tests/generators/npcStructureGoalLookup.test.js | 20 | CENSUS-1e unit 1 (the chair's message of 02:30 to CENSUS-1d, not reached there): THE REGISTRY GOAL LOOKUP RESOLVES ... | row | SH |  |  |
| tests/generators/npcStructureSeatPlain.test.js | 23, 25 | SW-6 CRISIS-SURFACES (STYLE-RULINGS-2 B10(b); STYLE-2-SURFACES 7F F1/F2): the seat-holders' structural position ... | row | SH |  |  |
| tests/generators/npcStructureWantsVoiceable.test.js | 39, 42 | Lane R11, unit 3 (the chair's ruling, 2026-11-04): THE REGISTRY IN THE HOUSE REGISTER. Every structural goal ... | row | SH |  |  |
| tests/generators/people/allegiance.test.js |  |  |  |  |  |  |
| tests/generators/people/castDerived.test.js | 22, 23, 25, 126, 131, 161, 167 | THE CAST RE-DERIVED FROM THE POWERS' PEOPLE (the people car, PEOPLE-2 CAST-DERIVED, 2026-11-07; brief ... | row, name, seat, ruler | A | oldest |  |
| tests/generators/people/councilSeatsOfTheKind.test.js | 23, 37, 63 | FAITH-CURE D-4 (b) (the fifteenth chair's ruling (b) of 2026-12-05, on the owner's word "fix those 10 before the ... | row, ruler | A | today |  |
| tests/generators/people/crisisSeat.test.js | 30, 31, 32 | COHERENCE-POWERS-3 (the chair's rulings (1) and (2) of 2026-11-12, on F1's measure): A CRISIS WHOSE OWN NAME SAYS ... | name | A | today |  |
| tests/generators/people/goalCharterRefused.test.js |  |  |  |  |  |  |
| tests/generators/people/goalSentencesOnceInTown.test.js | 146 | THE GATE'S COUNT (GOALS-3, builder 7, 2026-11-20; the chair's gate of 12:32 UTC and rulings of 13:17 UTC): no goal ... | seat | G | today |  |
| tests/generators/people/goalsNoRepeatedWording.test.js | 365, 366, 367, 395, 398 | GR1 FOR GOALS (GOALS-1, builder 1, 2026-11-20; the chair's rule GR1): within one town no two people hold the same ... | name | G | today |  |
| tests/generators/people/nameMaker.test.js | 145 | THE MAKER OF A PERSON'S NAME (NAME FORMS BUILD 2, unit 4a): read on a HANDED table, so that no birth of the ... | name | SW |  |  |
| tests/generators/people/nameRowsCeltic.test.js | 44, 45, 71, 105, 138, 149 | THE CELTIC-INSPIRED ROW (NAME FORMS B 1), read on the PRODUCT's table: THE GUARANTEE'S CASES for this culture ... | name | SW |  |  |
| tests/generators/people/nameRowsGermanic.test.js | 61 | THE GERMANIC-INSPIRED ROW (NAME FORMS BUILD 4, unit 4d-ii), read on the PRODUCT's table. THE ORNAMENTAL SHAPE OF A ... | name | SW |  |  |
| tests/generators/people/nameRowsGreek.test.js | 162, 168, 185 | THE GREEK-INSPIRED ROW (NAME FORMS B 3), ITS POOLS AS DATA (`src/data/people/nameFormPoolsGreek.js`): the given ... | name | SW |  |  |
| tests/generators/people/nameRowsLatin.test.js | 181 | THE LATIN-INSPIRED ROW'S POOLS (NAME FORMS BUILD 10, the row's first push: the pools as data with their guard; ... | name | SW |  |  |
| tests/generators/people/nameRowsSlavic.test.js | 163, 199 | THE SLAVIC-INSPIRED ROW (NAME FORMS B 2), ITS POOLS AS DATA (`src/data/people/nameFormPoolsSlavic.js`): the given ... | name | SW |  |  |
| tests/generators/people/nameSeatsByBirth.test.js | 33, 54, 71, 83 | THE SEAT IS KEYED BY THE BIRTH AS WELL (the nineteenth chair's N-43, find 2; NAME FORMS BUILD 5). Keyed by the ... | row, name | G | today |  |
| tests/generators/people/nobleFaces.test.js | 21, 24, 56, 57 | COHERENCE-POWERS-6 (item 1; THE CHAIR'S RULING OF 2026-11-13, standing): A NOBLE POWER IS FACED BY A NOBLE, in ... | row, ruler | A | today |  |
| tests/generators/people/npcIndexZeroHome.test.js | 68, 69 | PEOPLE-1 B1c (2026-11-20; the chair's ruling of 20:30 UTC, "ONE HOME FOR EVERY INDEX 0"): a pooled row's index 0 ... | row | SH |  |  |
| tests/generators/people/npcPositionPools.test.js | 89, 90 | PEOPLE-1 B1 (2026-11-20; the chair's ruling of 16:41 UTC on ... | row | F | today |  |
| tests/generators/people/powersDualHat.test.js | 29, 47, 48, 85 | COHERENCE-POWERS, phase 2's guard, written first (the chair, 2026-11-11: "every leader has a house of the town ... | row, name | A | today |  |
| tests/generators/people/powersOnThePage.test.js |  |  |  |  |  |  |
| tests/generators/people/seatHolderCard.test.js | 18, 48, 56, 75, 86, 104, 125 | COHERENCE-POWERS-5 (REVIEW-POWERS-2 at e86d069be, N1-N3; the chair's ruling to the fifth seat). The owner's ... | seat, ruler | A | today |  |
| tests/generators/people/seatKeeperContender.test.js | 18, 19, 48, 51, 79 | COHERENCE-POWERS-6 (item 2; THE CHAIR'S RULING OF 2026-11-13, vetoable by the owner): THE KEEPER OF A VACANT SEAT ... | seat, ruler | A | today |  |
| tests/generators/people/stressPowersFaced.test.js |  |  |  |  |  |  |
| tests/generators/people/successionClaimants.test.js | 27, 29, 63, 86 | COHERENCE-POWERS-4 (REVIEW-POWERS F3; the chair's brief to the fourth seat): A CLAIMANT IS THE SUCCESSION CRISIS'S ... | seat, ruler | A | today |  |
| tests/generators/placeNotTierGuilds.test.js |  |  |  |  |  |  |
| tests/generators/power/bar2PeoplePowers.test.js | 22, 23, 42, 58, 62, 68, 69 | BAR2-PEOPLE batch A (REVIEW-BAR-2, the POWERS worklist; the chair's rulings PP1, PP2, PP9, PP10 of 2026-11-15, ... | row, name, ruler | A | today |  |
| tests/generators/power/claimRungsCommanding.test.js | 41, 50, 60, 69, 77, 80, 84 | POWERS-12 (REVIEW-POWERS-3 M1): THE FIVE COMMANDING CLAIMS THE CLAIM TABLE DID NOT COVER TAKE THEIR LADDER'S RUNG ... | row, name | F | today |  |
| tests/generators/power/seatNamedAsItSits.test.js |  |  |  |  |  |  |
| tests/generators/power/standingAgainstFigure.test.js | 43, 46, 49 | COHERENCE-POWERS-7 (the cold list REVIEW-W2A-3, MEDIUM #460 #638 #881 #1005 #291 #109 #713; the census's pattern ... | row | F | today |  |
| tests/generators/power/standingReadsTheNamedPower.test.js | 54, 67 | TAIL-POWERS batch 2 (READ-ALL worklist POWERS; the chair's rulings P1 and P4 of 2026-11-14): A POWER'S STANDING IN ... | row, name | F | today |  |
| tests/generators/power/tailPowers3Conflict.test.js | 41, 43, 58, 59, 60 | TAIL-POWERS-3  batch 2 (READ-ALL rows 20273, B19612, 20194, 20963, 21564, 22394, 21066, 21067, 21062; the brief's ... | name | A | today |  |
| tests/generators/power/tailPowers3Labels.test.js | 77 | TAIL-POWERS-3  batch 1 (the chair's rulings P3 and P16 of 2026-11-14/15, each vetoable by the owner). (P3) A ... | name | A | today |  |
| tests/generators/power/tailPowers4Batch2.test.js | 26, 37, 38, 39, 41, 42, 54, 58 | TAIL-POWERS-4  batch 2 (READ-ALL rows 03509, 04923; power/rulingStructure.js, no line added: P20). - 03509: a ... | row, name | A | today |  |
| tests/generators/powerEconomyFreshness.test.js |  |  |  |  |  |  |
| tests/generators/powerStepStressEntries.test.js | 30, 32, 41, 43 | CENSUS-1b unit B: THE POWER STEP READS THE ENTRIES (CENSUS-1's question 3; F13's census debt). ... | row, name | SH |  |  |
| tests/generators/powersReadTheRosterP31.test.js |  |  |  |  |  |  |
| tests/generators/rareSecretsLaw.test.js |  |  |  |  |  |  |
| tests/generators/regenDerivedState.test.js | 66 | FIX-SECTION-REGEN (2026-11-09; car 2's finding, ruled 04:3x; ... | row | A | oldest |  |
| tests/generators/relationLinesSayTheRecord.test.js |  |  |  |  |  |  |
| tests/generators/roleCategory.test.js | 165, 318 | Pins the metadata-driven NPC categorization that replaced brittle substring keyword matching in npcGenerator's ... | row, name | SH |  |  |
| tests/generators/rosterUnderworldNoName.test.js |  |  |  |  |  |  |
| tests/generators/rulerPlaceLaw.test.js | 9, 10, 29 | THE LAW OF THE RULER'S PLACE AT A TOWN'S MAKING (POWER LAW, unit 3; the chair's ruling of 15:14 UTC on 2026-12-20, ... | ruler | A | oldest |  |
| tests/generators/safetySurvivalLineSignal.test.js |  |  |  |  |  |  |
| tests/generators/smallPlaceMarket.test.js | 84 | A MARKET IS A MARKET, AND THE CITY CUTS READ THE TIER (SIZE lane, coherence program, 2026-11-03, root-cause ... | row | F | today |  |
| tests/generators/standingReadsTheRivalItRead.test.js |  |  |  |  |  |  |
| tests/generators/tailDefeconSafetyLines.test.js |  |  |  |  |  |  |
| tests/generators/tieDrawDeclared.test.js | 23 | CENSUS-1f unit 1, Appendix B site 19 (H): the tie draw (`power/relationshipArchetypes.js :: createTieProseDraw`) ... | row | SW |  |  |
| tests/generators/tieDrawUnprinted.test.js | 19 | R2-CODE-A-14: WITHOUT REPLACEMENT HOLDS THROUGH THE RESOLUTION. GS-1 (ODQ 934.101) draws an archetype's tie lines ... | row | SW |  |  |
| tests/generators/tuningBatchE2.test.js | 111 | the generation-tuning batch (dossier E2) behaves. 5. Provisioning at scale: a metropolis/city NEVER reports zero ... | row | F | oldest |  |
| tests/generators/urbanBandInstitutions.test.js | 81 | THE URBAN BAND AT GENERATION (owner-approved 2026-09-30) - what the registry rebuild changed about the settlements ... | name | G | oldest |  |
| tests/generators/villageWatchRow.test.js | 97 | F1 DEFENCE-WORDS, UNIT 3 - THE CATALOGUE BELOW TOWN (soak 1000 rung 1B; PLACE-NOT-TIER unit 5: "a village may ... | row | A | today |  |
| tests/generators/w2FixDataHistoryItems.test.js | 335 | W2-FIX-DATA-HISTORY (2026-11-13) - the history, culture and arrival lines of the data lane's seventh seat, each ... | name | A | today |  |
| tests/generators/x46NpcBand.test.js | 39, 338, 354 | X-46 car 4 - THE NPC BAND (`docs/DESIGN_X46_SCALE_TRAIN.md` 5). Register VII's named-NPC mass band takes the ... | row | A | oldest |  |
| tests/lib/editFingerprint.test.js |  |  |  |  |  |  |
| tests/lib/gallery.test.js |  |  |  |  |  |  |
| tests/lib/spatialSubstrateDerive.test.js | 24 | DOOR 1 canonize-body derivation: builds each settlement's substrate from its ACTIVE layout, reuses on an unchanged ... | row | SH |  |  |
| tests/lint/chartProportionCensus.walker.test.js | 183 | EVERY DRAWN PROPORTION ON THE DOSSIER AND IN THE PDF, AND THE FIGURE PRINTED BESIDE IT, PINNED TO ONE SOURCE (ODQ ... | ruler | SC |  |  |
| tests/lint/densityCreateBoundary.walker.test.js | 91 | THE CREATE-BOUNDARY WALKER (ODQ 822, structural prevention). The density law is a VERSIONED GENERATION LAW: a ... | seat | A | today |  |
| tests/lint/editDeclarations.walker.test.js | 277, 279 | EM-A1's DECLARATION WALKER (cases A5, A5b, A6). Three arms, each holding the declaration table against a PRODUCER ... | row | A |  |  |
| tests/lint/engineGatedRuleKeys.walker.test.js | 583 | habitat removal for the CENSUS-INVISIBLE SUBSYSTEM class (chair ruling CR-WR10-C, 2026-08-04). THE CLASS. ... | row | SC |  |  |
| tests/lint/factLayers.walker.test.js | 89 | W2-A-LEAVES's first guard (the second wave's charter, the amendment of record 292, item 2; the procedure ... | seat | SC | today |  |
| tests/lint/heraldRouting.walker.test.js | 90 | THE HERALD ROUTING TOTALITY WALKER. The load-bearing pin for src/domain/realm/heraldRouting.js: it proves the ... | coup | SC |  |  |
| tests/lint/houseDescReader.walker.test.js |  |  |  |  |  |  |
| tests/lint/institutionTable.walker.test.js | 271 | THE INSTITUTION TABLE's own gate (CLERK-LAWS 1). WHAT IT PROVES That the table is DERIVED and stays derived; that ... | row | G | oldest |  |
| tests/lint/nameListColumns.walker.test.js | 101, 244, 246 | THE NAME-LIST CENSUS (owner order 2026-09-19). THE ORDER The owner, on the Power tab's "Institutions behind this ... | ruler | SC |  |  |
| tests/lint/newsHeadlineContract.walker.test.js |  |  |  |  |  |  |
| tests/lint/realmEntityWebNoFabrication.walker.test.js | 33, 47 | THE NO-FABRICATION INVARIANT (INSPECTOR-ADDRESS-WEB, owner 2026-07-22). The address-chain resolver must NEVER ... | row | SH |  |  |
| tests/lint/ruinFilterRoster.walker.test.js | 253, 351, 361, 372 | the RUIN-FILTER inventory ratchet (structural-prevention Pattern 2; coherence audit R3, the ruin-filter lane). THE ... | seat | G |  |  |
| tests/lint/seatVocabularyUnification.walker.test.js | 87, 91 | CR-ES-3's both-vocab equality pin, and the one-spelling scan that keeps the estate at ONE law-band vocabulary. ... | row | SH |  |  |
| tests/lint/settlementMapSurfaceAllowlist.walker.test.js | 120, 125, 126 | THE TERMINAL CENSUS of the legacy settlement-map strip (DESIGN_MAP_MODULE_SPLIT 11.4, ODQ 725/772). WHAT THE ... | ruler, coup | SC |  |  |
| tests/lint/treasuryConservation.walker.test.js | 87 | THE CONSERVATION WALKER (W-COIN-2). A NEW INVARIANT CLASS, and it is worth saying what makes it one. The estate ... | row | SH |  |  |
| tests/ops/behavioralObservation.test.js | 17, 19, 26, 117, 120 | behavioral soak observation adapter / classifies broad mover families without forcing unknown records | row | SH |  |  |
| tests/ops/beliefDivergenceObservation.test.js | 265 | the per-year belief-versus-ground-truth metric added to the soak receipt on 2026-07-31. WHY IT EXISTS. infoMode is ... | row | SH |  |  |
| tests/pdf/cultureBlockTwoSurfaces.test.jsx | 85 | \n / the culture block of the PDF and the journal (EXPORTS-B24  B2) | name | A | today |  |
| tests/pdf/headlinesStanding.walker.test.js | 94, 97, 104, 111 | THE STANDING TEST OF THE PDF'S CHAPTER HEADS (AR-21, the fifteenth chair's acceptance read, 2026-12-04): every ... | row | A | today |  |
| tests/pdf/liveWorld.test.js | 56, 67, 224 | UX Phase 7 PDF live-world plumbing. Pins the four hard invariants of the Phase-7 work: 1. EMPTY-WORLDSTATE ... | row, name | SH |  |  |
| tests/pdf/liveWorldBTrack.parity.test.js | 27 | PDFscreen parity - B-track surfaces / the aggressor PDF slice mirrors the screen selectors | row | SH |  |  |
| tests/pdf/parityContractExemptions.test.js | 248 | A+ pdf.8. Closes the gap the PDF_PARITY_AUDIT.md tracked BY HAND: screenPDF parity was verified manually, ... | row | F | oldest |  |
| tests/pdf/statePrintParity.test.jsx |  |  |  |  |  |  |
| tests/pdf/tailExportsPdf2Batch2.test.jsx |  |  |  |  |  |  |
| tests/pdf/tailExportsPdfBatch1.test.jsx | 80 | TAIL-EXPORTS-PDF batch 1: the PDF prints what the tab prints / every NOT row: not printed (every row) | name | A | today |  |
| tests/property/assizeDormancyGolden.test.js | 35, 134 | V-22 THE ASSIZE DORMANCY + DIRECTION (Vision lane V-K). The virtual flag `assizeEnabled` is ABSENT from ... | row | SH |  |  |
| tests/property/beliefAxesDormancyGolden.test.js | 48 | D-1 (deep-couplings) dormancy proof + lit anti-vacuity. THE CONSTITUTIONAL DORMANCY LAW (DESIGN_DEEP_COUPLINGS law ... | row | SH |  |  |
| tests/property/commonsVoiceDormancyGolden.test.js | 29 | V-23 THE COMMONS' VOICE DORMANCY (Vision lane V-K). The virtual flag `commonsVoiceEnabled` is ABSENT from ... | row | SH |  |  |
| tests/property/contestedGoalsDormancyGolden.test.js | 48 | DEEP COUPLINGS D-4 dormancy proof + lit anti-vacuity (DESIGN_DEEP_COUPLINGS.md 8, 13; the constitutional ... | row | SH |  |  |
| tests/property/corruptionWebDormancyGolden.test.js | 62 | W-DOCTRINE-3b dormancy proof + lit-path anti-vacuity (DESIGN_CORRUPTION_WEB.md 2/7). THE CONSTITUTIONAL DORMANCY ... | row, name | SH |  |  |
| tests/property/dispositionChannelsDormancyGolden.test.js | 158, 253, 260 | WR-2's dormancy fence, RE-SCOPED. WHY THIS FILE WAS RE-SCOPED (chair ruling, LANE DG, vetoable) The cycle-22 OV ... | row | SH |  |  |
| tests/property/dmLayerGoldenIsolation.test.js | 590 | EM-B2a4's acceptance battery (ARCH 8 instrument 7). THE PROPERTY: a DM layer becomes a pin bag and a ... | row | G | oldest |  |
| tests/property/dossierProseManifest.test.js | 785 | THE COMPOSED-PROSE MANIFEST (ARCH 3.7). WHAT IT PROVES. The generator golden master hashes the serialised ... | name | A | oldest |  |
| tests/property/editCorpusRatchet.test.js | 144, 146, 147 | THE CORPUS RATCHET (EM-R7), the re-entry family's terminal proof. The REAL seam (`src/domain/edit/dmLayer.js :: ... | row | F | oldest |  |
| tests/property/espionageAbsenceDormancy.test.js | 112 | ES-5b: the absence cost's dormancy fences, the declared one-tick lag, and the F6 GOLDEN PAIR. Acceptance cases ... | row | SH |  |  |
| tests/property/espionageCareerCreditDormancy.test.js |  |  |  |  |  |  |
| tests/property/espionageDoctrineDormancyFence.test.js | 45 | ES-5's FOUR-FENCE dormancy set and its lit mutant, over the two surfaces this wave minted. THE TWO SURFACES HAVE ... | row | SH |  |  |
| tests/property/espionageLeakDormancy.test.js |  |  |  |  |  |  |
| tests/property/espionageRiderDormancyFence.test.js | 102 | ES-Da - THE DARK-PATH BYTE-IDENTITY FENCE, proven THREE ways because one way is not a proof. CR-ESDA-1 rules that ... | row | SH |  |  |
| tests/property/factionResponses.property.test.js |  |  |  |  |  |  |
| tests/property/informationStatecraftDormancyGolden.test.js | 63, 83, 87 | W-DOCTRINE-2 dormancy proof + lit-path integration (DESIGN_INFORMATION_STATECRAFT.md 8). THE CONSTITUTIONAL ... | row, name | SH |  |  |
| tests/property/intelTradeDormancyGolden.test.js | 56 | the deep-couplings D-3 dormancy proof. THE CONSTITUTIONAL DORMANCY LAW: the intel sell/gift lane is DORMANT behind ... | row, name | SH |  |  |
| tests/property/interventionDormancyGolden.test.js | 55, 90 | W-CONVERGENCE dormancy proof + lit-path anti-vacuity (DESIGN_CONVERGENCE.md 6 "dormancy byte-identity"). THE ... | row, name | SH |  |  |
| tests/property/momentumDormancyGolden.test.js | 86, 117, 124 | W-MOMENTUM dormancy proof (the FENCED pre-wire golden). THE CONSTITUTIONAL DORMANCY LAW (DESIGN_MOMENTUM.md ... | row, name | SH |  |  |
| tests/property/neutralConnectedDefault.test.js | 48 | THE NEUTRAL-CONNECTED DEFAULT at the seam (realm directive 2 / judgment J-D2, 2026-07-31). Owner intent: "campaign ... | row, name | SH |  |  |
| tests/property/npcCredibilityDormancyGolden.test.js | 72, 80 | DEEP COUPLINGS D-2 dormancy proof (design 6 + 13). THE CONSTITUTIONAL DORMANCY LAW: per-NPC credibility (the ... | row, name | SH |  |  |
| tests/property/npcLadderDormancyGolden.test.js | 52 | THE LADDER dormancy proof + lit anti-vacuity (ENGINE LIFT #3; DESIGN_THE_LADDER.md 5). THE CENTREPIECE (the ... | row | SH |  |  |
| tests/property/npcLedgerDormancyGolden.test.js | 48, 56 | W-H1 DORMANCY PROOF (design law 5, 12). THE CONSTITUTIONAL DORMANCY LAW: the whole NPC-consequence economy sits ... | row, name | SH |  |  |
| tests/property/oathHolderDormancyFence.test.js | 101, 103, 149 | GR-1's FOUR-FENCE dormancy set for `oathHolderEnabled` (compiled charter docs/DESIGN_FP_ARCHITECTURE.md 1 L2 / ... | row | SH |  |  |
| tests/property/peaceCausalDormancyGolden.test.js | 66, 99, 105 | W-PEACE-1 dormancy proof + lit-path anti-vacuity. THE CENTREPIECE (DESIGN_PEACE_ENGINE.md 8, the constitutional ... | row, name | SH |  |  |
| tests/property/roadsCharter.test.js | 47, 163, 221, 323, 371 | 19 THE VERIFICATION CHARTER (the lane's closing proof). The per-slice proofs live in their dedicated suites ... | row | SH |  |  |
| tests/property/roadsDormancyGolden.test.js | 61 | THE ROADS dormancy proof + lit anti-vacuity (ENGINE LIFT #5: named-NPC travel; DESIGN_THE_ROADS.md 16). THE ... | row, name | SH |  |  |
| tests/property/settlementPoliticsDormancyGolden.test.js | 51, 52 | W-DOCTRINE-4 dormancy proof + lit-path anti-vacuity (DESIGN_SETTLEMENT_POLITICS 7). THE CONSTITUTIONAL DORMANCY ... | row | SW |  |  |
| tests/property/sovereigntyTradeDormancyFence.test.js | 185 | WR-10's FOUR-FENCE dormancy set (lane WW-A). `sovereigntyTradeEnabled` is built DARK. The claim this file has to ... | row | SH |  |  |
| tests/property/sovereigntyWaveMultiYearDormancy.test.js | 92 | THE WHOLE WAVE, DARK, FOR YEARS. The WR-10 lanes each proved their own leaf dormant on their own fixture, and the ... | row | SH |  |  |
| tests/property/spatialConsequenceDormancyGolden.test.js | 58 | DOOR 1, THE SPATIAL CONSEQUENCE LAYER dormancy proof + lit anti-vacuity (owner ruling #8). THE CENTREPIECE (the ... | row | SH |  |  |
| tests/property/supplyWebWarfareDormancyGolden.test.js | 61, 82, 88 | W-DOCTRINE-1 dormancy proof + lit-path anti-vacuity (DESIGN_SUPPLY_WEB_WARFARE.md 8). THE CONSTITUTIONAL DORMANCY ... | row, name | SH |  |  |
| tests/property/traditionsDormancyGolden.test.js | 52 | THE TRADITIONS dormancy proof + lit anti-vacuity (ENGINE LIFT #4: culture; DESIGN_TRADITIONS.md 12). THE ... | row | SH |  |  |
| tests/property/treatyLifecycleVoiceDormancyFence.test.js | 73 | GR-0's FOUR-FENCE DORMANCY SET for `treatyLifecycleVoiceEnabled`, with the lit-mutant control that proves the ... | row | SH |  |  |
| tests/property/urbanFabricDormancyGolden.test.js | 53 | THE URBAN FABRIC LAYER dormancy proof + lit anti-vacuity (owner commission #39). THE CENTREPIECE (the ... | row | SH |  |  |
| tests/property/warCirculationDormancyFence.test.js | 140, 141, 143 | the WC-0E two-flag dormancy fence for `warCirculationEnabled` and `contributionLedgerEnabled` (LGT-P13-FENCES, ... | row, name | SH |  |  |
| tests/simulation/feedDistribution.test.js |  |  |  |  |  |  |
| tests/simulation/forkSitesConsult.test.js | 220, 222, 257, 259 | EM-E4b acceptance cases E4b-1 to E4b-8 (wave 3; design 16 and 19 rulings 1, 3 and 4; the chair's judgments 265 ... | row, name | SH |  |  |
| tests/store/canonEventCommandTransaction.test.js | 82 | End-to-end store contract for the first durable canon-event vertical. A real Zustand+Immer settlement slice is ... | row | SW |  |  |
| tests/store/locksEngine.test.js | 102 | the STORE half of the locks engine, after the padlocks left.  OWNER ORDERS 2026-09-17: "Remove the entire section ... | name | G | oldest |  |
| tests/store/powerRenameAiCopyOnce.test.js |  |  |  |  |  |  |
| tests/store/powerRenameGuardKeys.test.jsx | 90, 101 | (2) a name one of the identity rules folds into another power\ / the census\ | name | A | today |  |
| tests/store/powerRenameGuardText.test.jsx | 42, 76 | 124e-19 (1): a new name must be new to this town\ / a common capitalised word of the prose, "The", and a fresh ... | name | A | today |  |
| tests/store/settlementSlice.test.js | 241 | settlementSlice integration tests - the critical round-trips that keep saved campaigns truthful across reloads. ... | coup | G | oldest |  |
| tests/store/townRenameCascade.test.js | 178, 206 | POINT 124, unit K2: THE OLD NAME LEAVES THE STORED SENTENCES (RENAME-BUILD; the measure ... | coup | A | today |  |
| tests/store/townRenameKeepsEditsAndShields.test.js |  |  |  |  |  |  |
| tests/store/userRouteCommandTransaction.test.js | 77 | End-to-end store contract for the BILATERAL user-route vertical. The sibling suite proves the unilateral command. ... | row | SW |  |  |
| tests/store/warCoalitionProposalLifecycleWr6.test.js | 127 | WR-6 coalition proposal lifecycle / pause and recommended resume retain a pending question without join residue | row | SH |  |  |
| tests/ui/beliefDivergenceBand.test.jsx | 53 | experience-product-fit-2. The belief read-model (settlementBeliefs) had zero UI consumers. This band mounts it ... | row | SH |  |  |
| tests/ui/cardEyeDrawnServed.pglite.test.jsx |  |  |  |  |  |  |
| tests/ui/cardEyeShowFails.test.jsx | 19, 23, 31, 36, 37 | a show of a card drawn under more than one id that fails part way: the page reads what the row holds / ANCHOR: the ... | row, name | SH |  |  |
| tests/ui/compendiumGrammar.test.jsx | 440 | the Compendium front page in the grammar / stands on the grammar\ | coup | SC |  |  |
| tests/ui/generalDeskTabFlow.test.js | 177, 357 | THE GENERAL DESK'S DRAWS, PROVEN IN THE RENDERED DOM.  WHY THIS FILE EXISTS AND WHY A WALKER CANNOT REPLACE IT ... | row | F | oldest |  |
| tests/ui/overviewHeadRows.test.jsx | 39, 54, 68 | THE OVERVIEW'S SHEET HEAD, ITS ROWS AND ITS MARKS (FIXES 6, (GB) and (T7)). (GB) the owner's word of 2026-12-19, ... | row | G | today |  |
| tests/ui/powerRegisterProves.test.jsx | 55, 57, 61, 370, 579, 580, 584, 592, 595, 600, 608, 633, 862, 948 | THE PROVING POWER TAB AGAINST ITS LIVE TWIN (LOOK HOUSES 6, 2026-12-12, born on the pattern's module, ... | row, name, ruler | A | today |  |
| tests/ui/relationshipsLookMount.test.jsx | 42, 64 | the Relationships tab in the kit's devices, on every face / NOT VACUOUS: every face prints every block of the page | name | SW |  |  |
| tests/ui/renameCarryServed.pglite.test.jsx |  |  |  |  |  |  |
| tests/ui/renameHidesChain.test.js |  |  |  |  |  |  |
| tests/ui/renameHidesFinal.test.js | 15 | A SAVE THAT RENAMES CLOSES NO ADDRESS THAT NO CARD OF THE SAVED TOWN HAS (RENAME 1, label S7). Over several rename ... | row, name | SH |  |  |
| tests/ui/renameHidesMeetingCards.test.js |  |  |  |  |  |  |
| tests/ui/renameHidesServed.pglite.test.jsx |  |  |  |  |  |  |
| tests/ui/renameHidesTwoCards.test.js |  |  |  |  |  |  |
| tests/ui/renameHidesWhole.test.js | 36 | THE CHECK OF A SAVE THAT RENAMES READS EVERY CARD OR REFUSES (TOWN SECOND 8; the chair's ruling of 05:56 UTC on ... | row | F | oldest |  |
| tests/ui/townBacksProjectionPage.test.jsx | 32, 33, 69, 73, 81 | the projection on the page / nothing is drawn before a change; a move draws the module\ | row, name | SH |  |  |
| tests/ui/townLeaveInPlace.test.jsx | 83, 84, 102 | Q22 to Q24: "Leave this edit?" asked in place / Q22, the adding page: a pick waits; Cancel asks in the bookmark | row, name | F | oldest |  |
| tests/ui/townPowersCanonElsewhere.test.jsx | 60 | the Save of a rename on a town made canon since this page opened / ANCHOR: a town not canon saves | row | F | oldest |  |
| tests/ui/townPowersEyeFails.test.jsx |  |  |  |  |  |  |
| tests/ui/townPowersFreshRow.test.jsx |  |  |  |  |  |  |
| tests/ui/townPowersHides.test.jsx |  |  |  |  |  |  |
| tests/ui/townPowersHidesAfterRecord.test.jsx |  |  |  |  |  |  |
| tests/ui/townPowersLateHide.test.jsx |  |  |  |  |  |  |
| tests/ui/townPowersSaveFails.test.jsx | 64 | the Save of a rename when the record\ / the page says it could not save, the row holds the old names, and the next ... | row | F | oldest |  |
| tests/ui/townPowersSaveRetries.test.jsx | 55 | M2: a Save tries a waiting earlier write of the town first, then judges the press / the earlier write lands on the ... | row | F | oldest |  |
| tests/ui/townPowersSmallTruths.test.jsx | 63 | three small truths of the renames\ / a record written to a row that is no longer there is not told as saved: the ... | row | F | oldest |  |
| tests/ui/warResolveSection.test.jsx | 23, 28 | WarResolveSection / a besieged settlement shows the siege badge, a resolve chip, and the blockade-proof supply note | row, name | SH |  |  |

## 2d. The order of the steps and of the draws

| File | What it guards | Verdict |
|---|---|---|
| tests/domain/tracePartition.test.js | every step's entries stand together; the step order equals `TRACE_STEP_ORDER` in src/domain/edit/tracePartition.js; ten steps are about held keys | re-aim if a step is added or moved |
| tests/generators/fortuneLawMerits.test.js (134) | the runner's order equals `TRACE_STEP_ORDER`, and the forging screen names those steps | re-aim if a step is added or moved |
| tests/docs/architectureFreshness.test.js (45-48) | the architecture document lists the steps in their registered order | re-aim the document |
| tests/docs/docCounts.test.js (193-212) | 22 steps are registered, and what the site's words say of them | re-aim if the number changes |
| tests/generators/stepMetadataSync.test.js (36) | every step has a label for the forging screen | re-aim if a step is added |
| tests/generators/pipelineContract.test.js | each step declares what it reads and provides | re-aim the declarations: the government would read the past |
| tests/generators/dataFlowContract.test.js | the same with versions; says why `generatePower` comes where it does | re-aim |
| tests/generators/pipelineStrictMode.test.js, tests/generators/pipelineRngRestore.test.js | the runner itself, on steps made up for the test | stand |
| tests/joins/mutationOrder.test.js | the order in which steps change the list of institutions | stands unless one of those steps moves |
| tests/generators/generationForkCensus.test.js | how many draws are made and where: 4 direct and 106 forked streams, 493 draws, 12 steps that draw | re-aim: the new roll adds a draw |
| tests/lint/generationForkRegistry.contract.test.js | the register of those streams equals the code | re-aim: register the new roll |
| tests/lint/chooserRecordPathRegistry.walker.test.js, tests/lint/transientChooserRegistry.walker.test.js, tests/lint/heldKeyWriterCensus.walker.test.js | where each step writes its choice, and who writes a held key | re-aim if the government is a choice of its own (it should be: Edit mode will hold it) |
| tests/generators/pipelinePinnedMode.test.js, tests/generators/pipelinePinnedChoosers.test.js | a value held by the user takes no draw, and with nothing held the stored towns are unchanged | re-aim: a held government must take no draw |
| tests/generators/powerStructure.test.js | the power modules stay small, and what they export is a fixed list | re-aim the list |
| tests/generators/powerAdversarialRemediation.test.js | one War Council under a siege and a war; the stability words under a hostile neighbour | re-aim: a War Council is a government, not a power |
| tests/generators/powerWordBandOfStoredShare.test.js | each power's strength word is the band of its share | stands, and is the right guard for the sum |
| tests/lib/instantWorld/composerPipeline.test.js | the order of the Realm's own making | stands |
| tests/generators/bar8FishRows.test.js, tests/build/generationWorkerLazy.test.js, tests/joins/crisisTripleSync.test.js, tests/lint/noPremadeDeityPool.walker.test.js | name a step's file or wrap a step | stand unless that file moves |
| tests/components/forgingScreen.test.jsx, tests/components/pipelineRevealSteps.test.jsx | the forging screen on four named steps | stand |

## 2e. The stored reference towns and measured figures

| Stored thing | Size | Born under | Guard | Moves |
|---|---|---|---|---|
| tests/fixtures/generator-golden-master.json | 525 towns | the oldest law | tests/property/generatorGoldenMaster.test.js | only with a numbered step at opening, or if the old road is touched |
| tests/fixtures/generator-golden-master-lit.json | the same 525 through `birthConfig` | today's laws | tests/property/generatorGoldenMasterLit.test.js | it has NEVER been recorded: the file does not exist and the test is red by name today. It is the one that would show the new law |
| tests/fixtures/dossier-prose-manifest-golden.json | the printed sentences of the forged towns | the oldest law | tests/property/dossierProseManifest.test.js | yes, if the pages read an old town the new way: the sentences change though the town does not |
| tests/pdf/__snapshots__/goldenViewModel.test.js.snap | the print's fields | the oldest law | tests/pdf/goldenViewModel.test.js | the same |
| the digest in tests/property/espionageDormancyFence.test.js, line 1432 | 360 towns | the oldest law | the same file, 1502 | as the 525 |
| tests/fixtures/cartography-calibration-corpus.json | 504 rows of the town map | the oldest law | tests/domain/townCartographyCalibration.test.js | only if the map reads the seat; not expected |
| tests/fixtures/preset-lighting-witness-golden.json | 15 worlds made by hand | none forged | tests/simulation/presetLightingWitness.test.js | only if the simulator's arithmetic changes |
| File |  |  |
|---|---|---|
| tests/fixtures/base-power-names/readings-before.json; towns-born-before.json | basePowerNamesSavedTown, basePowerNamesBornBefore, factionLabelClose | towns born before: stay as they are; what the page READS from them changes, so the readings are recorded again |
| tests/fixtures/crimeOldTown.probe-city-0.json |  |  |
| tests/fixtures/cl0-legacy-normalize-pin.json | the opening of old saves | moves if the fold is a numbered step at opening |
| tests/fixtures/cl0-rogue-authority-pin.json | the same for a wrong authority | check |
| tests/fixtures/legacy-saves/april-2026-v1.json; people-car-v1-2026-11-07.json; page-truth-128-occupied-line-born.json.gz; page-truth-128-occupied-21-line-born.json.gz | legacySaves.fixture, settlementMigrations, crisisHooks | inputs: never touched; the natural test bed for the fold |
| tests/fixtures/save-museum/02-v2-draft-2026-06.json; 03-campaign-canon-2026-07.json; 04-forward-version-vNext.json |  |  |
| tests/fixtures/daily-life-no-people-before.json | dailyLifeNoPeople.test.js | forged: recorded again |
| tests/fixtures/distribution-envelopes.manifest.json |  |  |
| tests/fixtures/engine-generate-cases.json | engineBundleReplay | inputs: stay |
| tests/fixtures/goal-hashes-d3937c3f8.json; roster-sets-f4a1ca6d2b.json | goalSentencesOnceInTown | named by the commit they were taken at, under the old law: stay if the test still forges under the old law |
| tests/fixtures/x46-npc-band-dark-digests.json | x46NpcBand.test.js | the same |
| tests/fixtures/surveyFinalTowns.json | economicsFoodTail and others | a list of seeds: stays; the towns behind it change |
| tests/fixtures/sectionSearchBase.json | sectionSearch.test.jsx | holds governments' names as search finds them: recorded again |
| tests/fixtures/trouble-hooks-pools.snapshot.json | troubleHooksPools | written lines: only if one is reworded |
| tests/fixtures/simSoakReceiptFixture.json; readerValidationOnPage.births.json; mechanism-lit-coverage-baseline.json; brand-derivatives.mint.json |  |  |
| tests/components/createAdvancedCensus.expected.json; createBasicCensus.expected.json | the Forge form | move only if the form offers governments by other names |
| tests/ui/compendiumEntryCensus.base.json | the Compendium's entries | moves with the names |
| tests/ui/dossierWordsHold.base.json; safetyReaderBytes.base.json; dossierHouseTwins.base.json; tests/design/dossierDeviceCeilings.base.json |  |  |
| tests/copy/.composed-prose-seams-baseline.json; .voice-mechanics-generators-baseline.json | the prose | recorded again |
| tests/lint/factLayers.register.json; factLayers.poolTable.json; presumedThings.register.json; presumedThings.widened.register.json; presumedThings.stripShapes.json; samenessHideable.existingReds.json; oneSpelling.register.json; oneSpelling.table.json; oneList; presumptionClasses; stablePickIds baseline; undeclaredLines; legacyFactionReaders/fpz-list.json |  |  |
| tests/lint/.tuning-inventory.json; .tuning-register; .source-citation-baseline.json; .prose-numerics-baseline.json; .prose-family-contract-baseline; .news-headline-contract-baseline; .news-voice-baseline; .wizard-news-authoring-baseline; .coupling-inclusion and unlayered baselines; .domain-any-baseline; .style-law-baseline.json; .site-coherence-baseline.json; .lighting-census-baseline.json | counts by file | move with the lines edited |
| tests/soak-harness/soakRulesBaseline.json; .soak-register.json | the simulator's long runs | only if its rules are added to |
| tests/generators/people/namesWired.*.json | people's names | move wherever a different government changes who is born |
| Figure | Where | Why |
|---|---|---|
| How many powers each size holds | src/domain/density/densityBands.js 123-130 | counts the council as a power |
| The risk of a coup, the chance to hold | src/domain/rulingPowerCoup.js 94-300 | the ruler's share is now the sum |
| The factors by circumstance |  |  |
| The cut in legitimacy by the ruler's place | src/domain/factions/rulerPlace.js 68 | the ruler is first in 329 of 360 places, not 301 |
| Tools to measure with | scripts/power-law-corpus.mjs, scripts/measure-backing-balance.mjs | both read the governing row and must be re-aimed first |

# Part 3. A settlement saved before the change


## A. The laws a world is born under

| Law | Marker in the settlement's config | Module | Newest version |
|---|---|---|---|
| density | `_densityLawVersion` | src/domain/density/densityLaw.js 84-188 | set by the density numbers' signature |
| living content | `_livingContentLawVersion` | src/domain/content/livingContentLaw.js 134, 204 | lit 2026-09-08 |
| seat | `_seatLawVersion` | src/domain/seat/seatLaw.js 59-160 | 2, lit 2026-11-23 |
| fortune | `_fortuneLawVersion` | src/domain/fortune/fortuneLaw.js 67-225 | 2, lit 2026-11-23 |
| trouble | `_troubleLawVersion` | src/domain/trouble/troubleLaw.js 72-269 | 2, lit 2026-11-25 |

## B. Adding the new law


## C. The fold is not a law


## D. The doors a saved place comes through

| Door | Where |
|---|---|
| the library, from the account and from this browser | src/lib/saves.js 518-521, 582-593, 1024-1025 |
| a birth itself | src/generators/steps/assembleSettlement.js 508 |
| the print | src/utils/generateSettlementPDF.js 333 |
| Foundry | src/foundry/generateFoundryModule.js 43 |
| Door | Where |
|---|---|
| the draft kept in the browser | src/store/persistMerge.js 158 |
| going back to an earlier version | src/store/settlementVersionHistoryActions.js 113-153 |
| undo | src/domain/events/undoEvent.js 116-134, 474-491 |
| opening a save into the page | src/store/settlementSlice.js 427 (`setSettlement`), 1496 (`hydrateFromSave`): take what they are given |
| the Realm's paused advance | its stored copy |
| the AI's copies and the narrated text | stored beside the settlement |
| a neighbour's or a partner's settlement | read as stored |

## E. The server's bundles

| Bundle | Has rulingPower.js in it | Used by |
|---|---|---|
| engineBundle | yes | engine-generate, engine-version |
| aiGroundingBundle | yes | generate-narrative |
| aiCharterBundle | yes | custom-content, surveyor-autonomy, interpret-session, constructCore |
| aiOutputSchemaBundle | yes | aiOutputTool.ts |
| intentAtlasBundle | no | constructCore |
| analyticsEventsBundle | no | ingest-events and the other counters |
| Place | What it reads |
|---|---|
| supabase/functions/generate-narrative/prompts.ts 216-248 | the summary: the government's type, `governingFaction` (the row's name), and every power with its mark |
| the same, 570-585, 600-630, 883-884, 918-919, 992-993, 1067-1068, 1429-1460 | the sentences that tell the AI who governs |
| supabase/functions/generate-narrative/entityRefWrapper.ts 106-107, 190-191 | names the AI may mention, the council among the powers |
| supabase/functions/og-image/index.ts 146, 234 | the government's name from its own column: stands |

## F. The database

| What | Where | Must change |
|---|---|---|
