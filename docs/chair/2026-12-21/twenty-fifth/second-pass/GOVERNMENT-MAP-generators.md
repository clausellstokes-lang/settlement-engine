# generators: every place that reads the governing row (filed by the chair, 2026-12-22, for the builders of the governments; read at cb1d721e76)

Letters: N wants the government's name, P the power, S the share, I its id or address, X must be rewritten, x small or Realm only. A row whose last column is empty is told by GOVERNMENT-PLAN.md.


## 1. What must exist first, or most of the tables below cannot be done


## 2. Making the power: power/rulingStructure.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 30-35 | base figure of the government by size | S I | becomes the seat's own part, added to the holder's figure |
| 133-136 | first government HOUSE standing gives the form | N I X | replaced: the seat is rolled first (which power), then the way; a standing government house should steer the way |
| 150-298 | `chooseGoverning`: tables that mint the form's name and modifier from the strongest slider | N P I | replaced by the two rolls; the names move to one table of power by way |
| 153-212 | keeps or replaces the town's council name; sets the modifier | N I | the modifier goes to the government's record, or is dropped since the holder is now named |
| 298 |  | N X |  |
| 300 | `drawCouncilOfAKind` | I | goes: the seat roll itself asks for an open house |
| 302-322 | the modifier's words ("arms-backed" and the rest) | N | government's record |
| 324-404 | the government's description, by label and by slider | N X | needs its own field; on one row it would overwrite the holder's own line |
| 405 | bonus from the strongest slider | S | belongs to the holder; add once |
| 406-418 | figure by the form's name (+8, -4, +2) | S X | keyed on names that will change; key on way, add to the holder |
| 419-426 | **the one writer of the row** | X | no push; mark the holder's row and add the figure to it; if the holder has no row, make one |
| 435-439 | `merchantGoverns` by the form's name | P X | read the seat |
| 440 | merchants x1.25 when they govern | S X | go: the sum now does this; kept, it counts the seat twice |
| 444-446 | "the ruling class and the merchant class are the same people" | P | read the seat; true of the one row |
| 466-471 | merchants capped at 88 hundredths of the government's figure in a rich town | S X | if merchants hold the seat the cap would be against themselves; cap only a non-holder |
| 476-481 | `nobleGoverns` by the form's name | P X | read the seat |
| 482-487 | `merchantAligned` by the form's name | P | read the seat and the way |
| 497-499 | "Hereditary landowners behind the (form's name)" | N P X | on the nobles' own row this says they stand behind themselves; say what they hold |
| 511 | the nobles' line under Royal Authority | N P | read the way (Crown) |
| 522 | the nobles' line under Town, City or Grand Council | N P | read the way |
| 552-556 | "reports to the council" for the watch | N X | false when the Military holds the seat |
| 557-561 | "Operationally distinct from the command council ... not the officers who govern" | X | go: the owner's own complaint in one sentence |
| 562, 565 | military capped at 85 hundredths of the merchants under a merchant oligarchy | P S | read the seat |
| 586-591 | clergy's lines by form name (Theocratic, Church Council, ecclesiastical) | P N | read the seat |
| 638-642 |  | P X |  |
| 644-647 | mages' figure raised under an Arcane Council | S P | read the seat; no longer needed to make the row exist once the seat's figure is added |
| 671 | `applyStressEventFactions(factions, ..., governingFaction)` | N P S X | pass the seat and the way, see part 3 |
| 671 (second half) | writes the occupied seat's line on the row's `desc` | N X | government's record |
| 672 | normalise; sorts the governing row first | I | harmless |
| 674-676 | category read from the row's NAME ("Town Council" gives government, "Military Council" gives military) | P X | set it from the power, never from a form's name |
| 686 | `governingFaction` handed to the labels | N P | hand over name, kind and way |
| 693, 696 | stability and the quarrel sentence, written twice | N | as above |
| 733 | `applyLegitimacyMultipliers` | S X | part 5 |
| 734 | `settleClaimsToLabel(..., seatHolderApartOf(...))` | P X | "the holder apart" is gone |
| 735 | `annotateFactionStanding` | P X | part 4 |
| 745-755 | `computeFactionRelationships` | P S X | part 5 |
| 763 |  | P X |  |
| 768 | `government` = the same string | N X | the form's name, set from the way roll |
| 770 | `boycottReadsRelation(..., governingFaction)`: looks for a relation pair holding the FORM's name | P X | hand it the holder's name or it never matches |
| 788 onward | `captureClimateOf` hands the powers to the capture reading | S P | part 5 |

## 3. Making the power: the helpers and the stress figures


### power/rulerKin.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 26-29 | the kind of a government from its name | P I | the seat's kind is known; go |
| 46-60 |  | I |  |
| 87-90 | finds the row; returns if there is none | P X | with no row found nothing is settled at all: must find the marked holder |
| 91 | the ruler's kind | P | from the holder |
| 100 | the governing row is never touched | P | keep: a holder with no house must not be dropped |
| 104 | a power of the ruler's kind with no house folds into the ruler, figures added | S P | not needed: this is the owner's sum, done today only for a power with no house |
| 106-109 | adds the figure, removes the row | S | goes with it |

### power/stressFactions.js (P in this file means the form's name)

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 63-65 | siege: "military" or "guard" x2, governing x1.5 | S P X | one Military row would take both, x3; choose one |
| 66-67 | siege: "merchant" or "guild" x0.5 | S X | a merchant seat takes x0.5 and x1.5; a Merchant Council takes both today already |
| 69-73 | pushes the row "War Council" 25 | N X | a war council is now a crisis GOVERNMENT, no row |
| 76 | occupied: governing x0.6, modifier "occupied" | S N X | modifier to the government's record; figure on the holder |
| 77-78 | occupied: military x0.3 | S X | a military seat takes 0.6 x 0.3 = 18 hundredths |
| 79-84 | occupied: every other row x0.82 | S | fine |
| 85-89 | occupied: nobles x0.7 and their line | S X | a noble seat takes 0.6 x 0.7, and "accommodations with the new authority" is said of itself |
| 91-95 | pushes "Occupation Authority" 20 | P X | the occupier holds the seat while it lasts |
| 96-100 | pushes "Resistance Network" | P | fine, a power |
| 103-104 | fractured: governing x0.4, "contested" | S N X | modifier to the government's record |
| 105-106 | fractured: nobles x1.4 | S X | a noble seat takes 0.4 x 1.4: the two cancel |
| 108-122 | two blocs, named by Royal Authority or not | N P | read the way (Crown) |
| 125-131 | the creditor's name, by Royal Authority | N P | read the way |
| 134-140 | merchants x1.3; nobles x1.5 with "hold crown debt" under Royal Authority | N P S X | a noble-held Crown would owe itself |
| 149 | betrayed: governing x0.7 | S | the holder's now |
| 164 | succession: governing x0.5, "vacant" | S N X | modifier to the government's record |
| 165-172 | succession: nobles x1.8, "every claimant needs their backing" | S P X | a noble seat takes 0.5 x 1.8 = 0.9 and backs its own claimants |
| 174-186 | the claimants, by Royal Authority | N P | read the way |
| 194 | famine: religious x1.4 | S | fine; one row now |
| 197-201 | pushes "Quarantine Council" 15 | N X | a crisis government, no row |
| 203-205 | plague: religious x1.5, merchant x0.7 | S X | hits both the Merchant Council and Merchants today |
| 209-210 | monsters: military x1.6 | S X | the same |
| 221-225, 302-306, 413-417 | three finds of the row whose answer nothing uses | I | delete |
| 227-229 | insurgency: governing x0.72, "contested legitimacy" | S N X | modifier to the government's record |
| 230-231 |  | S P X |  |
| 232-236 | insurgency: religious x1.15, "from both sides to endorse the legitimate authority" | S P X | false where the clergy IS the authority |
| 239-248 | the rebels' name, by Royal Authority, Merchant, Feudal | N P | read the seat and the way |
| 270-281 | newcomers: religious x1.3, craft and guild x0.85 | S X | hits a Guild Council as well as the guilds today |
| 293-297 | departures: governing damped and "Tells people the departures are nothing to worry about" | S N X | the sentence goes to the government's record |
| 311 | whether the town has a crown over it | I | keep |
| 313-319 | wartime: military x1.5 and "from a civic institution into an arm of the war" | S P | one row now |
| 320-333 | wartime: merchants up or down, their line | S P X | "lobbying for compensation" is odd of merchants who rule |
| 334-338 | wartime: religious x1.2 | S | fine |
| 342-349 | pushes "War Council", "Crown-appointed" | N X | crisis government |
| 359-365 | **conversion: which story, by the LENGTH of the governing row's name, mod 3** | I X | any rename re-deals it; must stay in step with governingStressVignettes.js 84, so hand both the same string (the government's name) or a stored pick |
| 367-379 | conversion: religious x0.5 or x0.7 | S P X | with 380 a church seat is cut twice, as a church council is today |
| 380-384 | conversion: governing x0.88 and its line | S N X | the sentence goes to the government's record |
| 385-386 |  | S P X |  |
| 405-409 | pushes "Conversion Enforcement Office" and "Underground Old Faith" | P | fine |
| 419-424 | revolt: governing x0.65, "authority contested", its line | S N X | words to the government's record |
| 425-431 | revolt: military x1.5 | S X | a military seat takes 65 hundredths x 1.5 |
| 432-441 | revolt: merchants x0.85, religious x1.2 | S X | the same doubling |

### power/normalizeAndAnnotateFactions.js, renormalizeFactionPower.js, factionLabelClose.js, militaryForceLine.js, placeSeams.js, factionCategories.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| normalizeAndAnnotateFactions.js 16-18 | shares to a hundred | S | nothing |
| normalizeAndAnnotateFactions.js 20 | governing row first, then by share | I | nothing; the later sort (factionDynamics.js 908) is by share alone |
| renormalizeFactionPower.js (whole) | whole shares to a hundred | S | nothing |
| factionLabelClose.js (whole) | swaps a listed power's label late and carries the change through the texts | P | must never rename the government; today it can, as the government is a listed power |
| militaryForceLine.js 59 | the list Town, City, Grand Council (used at rulingStructure.js 404) | N I | fine, or read the way |
| placeSeams.js 9-15 | hands the re-reading functions to the ruler's-place pass | P S | follows them |
| factionCategories.js 34-149 |  | I P X |  |
| factionCategories.js 155-178 | name to category | I P X | the seat must be given its category from the power; War Council reads military, Quarantine Council government |

## 4. The texts on the power cards


### power/claimStanding.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 33-35 | is the seat a council, by its name | N | read the way (Council or Assembly) |
| 42-47, 307 | swaps "council" for "hall" in every power's line where the seat is no council | N | hand it the government's name or way; a power's name never says council, so every line would turn to "hall" (X) |
| 48-53, 311 | cuts "expect council access" from the holder apart | P X | the holder is the governing row: cut it there |
| 72-73 | the watch "reports to the council" | N X | not when the Military holds the seat |
| 88-97, 110-111 | the merchants' small-share lines differ where merchants govern | P | read the seat; and a holder with the summed share seldom reaches a small-share line |
| 121-127, 290-298 | the seat's respect line takes a crisis twin | N X | matches the text of the government's description: must follow it to its new home |
| 185-187 |  | N |  |
| 195-198 | nobles: "the council works alongside them, not over them"; "the elected council cannot easily override" | N X | false where the nobles hold the seat |
| 245-257 | cuts the "little say" lines from the holder where its name differs from the government's | P X | names always differ tomorrow, so read the mark; with the big share the lines are mostly moot |
| 290, 300, 322-340 | the lines for Minor and Suppressed rows, told the row's name | N P | hand over both |
| 301-303 | the seat's category and its label's rank | P S | from the holder; the rank rises with the sum |
| 309 | mages "advisory" under a mage seat, on rows other than the seat | P | the mage row IS the seat now, so it never fires: right |
| 310, 343-348 | the underworld's claim against a stronger seat | S X | rank read off the summed share: fires more often |
| 373-380 | the same again after the shares move | S P | the same |
| 392-405 | the crisis twin again after the ruler's place | N X | the government's record |

### power/factionStanding.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 29 |  | P |  |
| 45-50, 377 | an appointed occupier who does not govern, set beside the hall by name | N X | the occupier holds the seat tomorrow: this case goes |
| 116, 126, 134 |  | P S |  |
| 117-124 | who challenges the seat; the holder apart and its line | P X | the holder apart goes; challengers are measured against the summed share, so far fewer |
| 131-133 | how many powers stand level with the first | S | fewer |
| 141-147 | is there a noble power, a Feudal Stewardship, a Feudal Appointee among the powers | P X | a stewardship is a government, never a row again: 303-327 (steward against manor household) would go silent; read the way |
| 164-186 | the ranking lines, for rows that do not govern; "the governing council" if the top row's name says council | N P X | the top row is "Military" now: print the government's name or the power's, chosen on purpose |
| 174 | contested by a named challenger | P S | keep, against the holder |
| 190 | "council vote" or "decision" | N | read the way |
| 209-235 | merchants against craft guilds: first row whose name includes Merchant | P S | cured: today the first match may be the Merchant Council |
| 237-265, 269 |  | P X |  |
| 290-299 | nobles against merchants | P S | cured as above |
| 303-327 | the steward against the manor household | N X | see 141-147 |
| 331-346 | clergy against mages | P S | cured as above |
| 355-357 |  | P X |  |
| 367-375 | the guard against the clergy | P S | cured as above |
| 407-435 | the last pass: writes the holder's row to the record, with the form's row beside it | P X | the whole pass goes |

### power/rosterText.js, settlementNarrative.js, relationshipArchetypes.js, conflictIssues.js, conflicts.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| rosterText.js 28-33 | copies the powers with the mark | P S | keep |
| rosterText.js 61-69 | a power folded into the ruler of its kind | P | goes with the fold |
| rosterText.js 81-105, 115-138, 161-176, 208-236 | replaces a removed power's name in the texts by one that stands | P X | the government's name must be left alone: it is no listed power, so it could be taken for a removed one |
| settlementNarrative.js 89-94 | two parties, or one if the two NAMES are the same | N P X | **the trap: the names will differ though it is one power** |
| settlementNarrative.js 107 | both names with their article | N P | keep |
| settlementNarrative.js 111, 135, 149, 153, 186, 236 |  | P |  |
| settlementNarrative.js 115, 182, 190, 208, 212, 216, 224, 228, 232 | the government, in a sentence | N | the government's name |
| settlementNarrative.js 138-145 | poor: "(government) and (strongest) quarrel over who goes without" | N P X | the Military Council and the Military would quarrel; compare powers, not names |
| settlementNarrative.js 161-167 | unstable: "(strongest) and (government) are at odds" | N P X | the same |
| settlementNarrative.js 171-178 | rich and poor: one holds the surplus, the other will not make it share | N P X | the same |
| settlementNarrative.js 197-204 | shortage: one knows the numbers, the other was told a different version | N P X | the same |
| relationshipArchetypes.js 31-42 | a tie's kind by the pair's categories | none | the pair are two PEOPLE (people/ties.js 195), not powers: no change |
| conflictIssues.js 12, 23-29 | the kinds a quarrel may be cast with: governing, council | P N | keep "governing"; "council" must come from the way |
| conflictIssues.js 81 | conscription: military against the governing power | P | one party at least; fine |
| conflictIssues.js 90 | "Succession to a council seat" cast with a council | N X | never castable again: no power is named a council |
| conflictIssues.js 426, 427, 432, 436, 445 | casts with the ruling kinds | P | fine |
| conflictIssues.js 430, 440 | touches the governing power | P | fine |
| conflictIssues.js 463-469 | a power's kinds; "council" from its name | N P X | give the holder "council" where the way is Council or Assembly |
| conflicts.js 72-88 | where the quarrel is heard, from `_govFacName` | N X | **nothing in src ever sets `_govFacName`**, so it always says "the next council session"; hand it the way and it works for the first time |
| conflicts.js 103-110 | the power a person belongs to first | P | one row fewer to belong to |
| conflicts.js 124-146 | pairs of powers crossed by a rivalry | P X | a councillor against a soldier was council against Military; tomorrow the same power, no quarrel. Fewer quarrels |
| conflicts.js 184-188 | the powers with name, category, mark | P | keep |
| conflicts.js 256-267 | powers touched, and how they are named | P | keep |

### power/governanceNarrative.js and governingStressVignettes.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| governanceNarrative.js 59-66, 557-561 | names that are an office, "within the office of the" | N | by the way (Office, Crown) |
| governanceNarrative.js 95-104 | the council's name for the sentence | N | the government's name |
| governanceNarrative.js 153-203 | "the council" in any sentence becomes that name | N X | fed the row it would print "the Military has been debating market levies" |
| governanceNarrative.js 398-521 | the baseline quarrel; lines set a church, commanders or nobles AGAINST the council | N P X | read the seat, so no power quarrels with its own government (480, 489, 464) |
| governanceNarrative.js 542-566, 580-656 | the crisis sentences | N | the government's name |
| governanceNarrative.js 676 | the configured form's name | N P | becomes seat and way |
| governanceNarrative.js 693-695 | theocratic seat, by names, or any religious power at 25 | P S X | read the seat; with the sum a church seat always passes |
| governanceNarrative.js 713-715 | Royal Authority | N | the way is Crown |
| governanceNarrative.js 716-725 | is there a noble power | P | add: other than the holder, for lines that set nobles against the crown |
| governanceNarrative.js 726-727 | **the government's name taken from the row** | N X | `powerStructure.government`'s string |
| governanceNarrative.js 739 | religious seat, by that name | P X | read the seat |
| governanceNarrative.js 742 | military seat, by the row's category | P | right by itself on one row |
| governanceNarrative.js 761, 785, 794 | hands the name on | N | follows 726 |
| governingStressVignettes.js 31-34 | the occupied seat's line | N | the government's name |
| governingStressVignettes.js 38 | unused | none | nothing |
| governingStressVignettes.js 61-75 | wartime: "(name) must decide how much more" | N | the government's name |
| governingStressVignettes.js 81-101 | conversion: the story by the NAME'S LENGTH mod 3 | N I X | in step with stressFactions.js 365 |
| governingStressVignettes.js 103-126 | migration | N | the government's name |

## 5. Figures between the powers: factionDynamics.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 277-281 |  | P S X |  |
| 289-293 | the military and the government's figures | S P X | a military seat is compared with itself |
| 296-316 |  | S X |  |
| 323-352 |  | N P X |  |
| 391-404 | the capture rows written again, `a.isGoverning` | P X | the pair by powers |
| 415-445 | rows that echo a quarrel, matched by names | P | keep |
| 454-461 | the boycott reads the seat's pair | P X | the holder's name |
| 517-526 | `seatHolderApartOf` | P X | goes, and with it 542-575 (its lines) |
| 580 | the holder apart, used by the relations | P X | goes |
| 585-603 | first row whose name has a word; the same without the governing row | P X | written to dodge the double row; one plain find does. With a holder skipped by `findNonGov` a merchant seat has no "Merchants" for 665-687: right |
| 605 | the row | P | the holder |
| 618-662 | government and military: "gives the orders and ... carries them out", ratio bands | N P S X | skip when they are one power (today the Military Council and the Military get a tie); bands move with the sum |
| 665-687 | government and merchants | N P S X | the same |
| 690-731 | government and clergy; 695-703 "the same people in practice" | N P S X | the same; the same-people case goes |
| 734 |  | N P S X |  |
| 737-787 | pairs that do not involve the seat (merchants and crafts, and the pairs after) | P S X | their shares include the seat's part when one is the holder |
| 791-806 | nobles and government, unless the form is feudal | N P S X | skip when the nobles hold the seat |
| 824-837 | shares back to a hundred | S | nothing |
| 864, 872-873 | the governing multiplier | S P X | one row takes this and not its own (890s), so a military seat loses its 1.10, a merchant seat its 1.05 |
| 874-880 | `legitimacyCrisis`, `crisisNote` "Holds the title, but the decisions that matter are made elsewhere" | N X | about the government: on the holder's card it is false; government's record |
| 865, 881-888 |  | S P X |  |
| 891-892 | keeps `rawPower`; floor of 5 | S | nothing |
| 905-908 | labels, then sort by share | S | the holder is Dominant more often |

### power/economyReconciliation.js

| Line | What it does | Letter | What must change |
|---|---|---|---|
| 97 | the row's key in the replay is always "governing-seat", whatever its name | P I X | the key no longer says WHICH power governs: a replay that seats another power would pass or fail by luck. Key it by the power, and check the seat apart |
| 121-148 | what the replay remembers of the first making | I X | must hold the rolled seat and way (and the past's great events, if the roll leans on them) |
| 233-242 | **throws if the replay gives another set of powers** | I X | the replay runs over the FINAL economy; a seat roll that leans on wealth or the past would throw. Pin the roll |
| 278-281 | a held structure is left alone | I | keep |
| 287-326 | neighbours' powers put back, sorted | S | nothing |
| 329 | copies `governingName` | P | the power's name |
| 330 | copies `government` | N | the form's name; copy the government's record with it |
| 338-339 | copies the quarrel sentence and the relations | N P | follow |
| 394-403 | the receipt "As the governing power, (name) inherits" | P | right by itself |

## 6. The steps

| Place | What it does | Letter | What must change |
|---|---|---|---|
| steps/generatePower.js 101 | a profile for each row | P | keep |
| steps/generatePower.js 104-107 | the mark, not the name | P | right by itself |
| steps/generatePower.js 115-121 | the receipt's cause "governingFaction" | P | right by itself; add a receipt for the seat roll and the way roll, for "why this government" |
| steps/generatePower.js 161, 172 | "anchored", "governing" | P | right by itself |
| steps/neighbourFactions.js 64-69 | the categories already present | P X | a civic row filled "government" today; with a Military seat the category is free, so a mirrored "government" power may come in |
| steps/neighbourFactions.js 82-92, 121-131 | pushes a neighbour's power, mark false | P | names such as "Allied Administrative Council" (neighbourGenerator.js 319) look like governments on a list of powers |
| steps/neighbourFactions.js 156-165 | shares and sort | S | nothing |
| steps/factionCorrelationPass.js 61, 82-93 | which power pulls a new house | P S X | see factionCorrelation.js |
| factionCorrelation.js 60-67 | thresholds by category | S X | the holder's summed share always passes |
| factionCorrelation.js 72 | **the governing row is skipped** | P X | today the Military beside a Military Council pulls a house; tomorrow it is skipped and the next power pulls: houses of the town change. Decide: skip, or read the holder without the seat's part |
| factionCorrelation.js 73-74 | a "government" row is skipped | P | Elders and Officials should be |
| steps/economyReconcilePass.js 172-179 | the powers' wants among the imports | P S | see demandProfile.js |
| demandProfile.js 191-193 | powers of 8 and more, by share | S | the holder is first more often |
| demandProfile.js 201 | the row's category; both arms give the same answer | P X | today a civic row asks for the government's goods; a Military Council and the Military ask for the same goods twice; tomorrow once, and one more power gets a want |
| steps/powerEconomyReconcilePass.js 24-47 | runs the replay | P S | with economyReconciliation.js |
| steps/generatePopulation.js 47 | hands the structure to the cast | P N | with people/representatives.js |
| steps/generateNarratives.js 71, 111-119 | **history is made here, after the power** | N P X | the past's great events must be rolled before generatePower; the history's words read the government after |
| steps/stepMetadata.js 111 | counts the powers for the summary | S | one fewer |
| steps/stepMetadata.js 145 | is the fingerprint there | I | nothing |
| steps/assembleInstitutions.js 456-457 | comment: which government house was picked | I | the house now steers the way, not the power |
| steps/assembleSettlement.js 147 | a neighbour's powers kept on the record | P | an old neighbour still carries a governing row: fold when reading |
| steps/assembleSettlement.js 156 | copies the structure | N P | the government's record comes along |
| steps/assembleSettlement.js 266-279 | the third run of the power making, with receipts | S N P X | the roll must be pinned |
| steps/assembleSettlement.js 300-321 | the powers cut to the size's number | P X | see density, part 7 |
| steps/assembleSettlement.js 330-334 |  | P |  |
| steps/assembleSettlement.js 339-345 | people, memberships, ranks | P | part 8 |
| steps/assembleSettlement.js 353-363 | shares and texts settled | S P | with rosterText.js |
| steps/assembleSettlement.js 380-383 | adds office-holders in old worlds | P | factionRoles.js |
| steps/assembleSettlement.js 397 | ties, handed `powerStructure.government` | N P X | people/ties.js uses it both ways |
| steps/assembleSettlement.js 404, 589-597 | the crisis sentence and the pressure line | N | government's name |
| steps/assembleSettlement.js 417-424 | the quarrels | P | conflicts.js |
| steps/assembleSettlement.js 446 |  | P |  |
| steps/assembleSettlement.js 456 |  | P X |  |
| steps/assembleSettlement.js 570 | the merits of rule settled | S N | with factionDynamics.js and claimStanding.js |
| steps/resolveCrisisCast.js 81-110 | the crisis's people, off the whole record | P | the reading is in domain/crisis; here only the one temporary person, of no power |
| steps/structuralValidationPass.js | names of houses only | none | nothing |

### density: how many powers stand

| Place | What it does | Letter | What must change |
|---|---|---|---|
| density/densityRoll.js 218-229 | a rival: the strongest power, if it is not the ruler; weight by the gap | P S X | with the sum the ruler is the strongest in 208 of 240 against 188: fewer rivals, and never the holder against its own council |
| density/densityRoll.js 252, 281 | the ruler is seated always, first | P | keep |
| density/densityRoll.js 261-285 | the rest by share until the number is met | P X | **the government uses one of the places today** (village 2 to 3, town 3 to 5, city 5 to 8, metropolis 7 to 10): tomorrow one more real power comes in |
| density/densityRoll.js 292 | a doubled niche never on the governing row | P X | the Military beside a Military Council could be doubled; as the holder it cannot |
| density/densityRoll.js 555-560 | the crisis's own power, not the governing one | P X | if the crisis power holds the seat there is no second place to keep |
| density/densityRoll.js 580, 597-604 | the ruler's head is always filled | P | keep |
| density/densityRoll.js 612 | copies the mark | P | keep |
| density/applyDensityLaw.js 96-106 | name, category, share, mark, office of each row | P S | `officeRoleKey` comes from the holder's kind: right |
| density/applyDensityLaw.js 203-204 | the powers a crisis seats | P | War and Quarantine Councils go from this list |
| density/applyDensityLaw.js 272-279 | the fold of powers with no house | P S | rulerKin.js |
| density/applyDensityLaw.js 302-324 | a rival is a copy of its host with the mark false | P X | anything of the government left on the holder's row would be copied to the rival |
| density/applyDensityLaw.js 332, 359-365 | relations of a removed power go | P | the rows that name the FORM go with it only if the form is no pair name |
| density/applyDensityLaw.js 403-445 | shares to a hundred, words settled | S | nothing |
| density/applyDensityLaw.js 472-560 | people dealt to powers (old path) | P | keep |
| density/applyDensityLaw.js 646-657 | the elected reeve's line, found in a row's `desc` | N X | the government's record |
| density/densityAscension.js 121-122 | a power that takes the seat and has no row | P | tomorrow the ascending power always has or gets a row |
| density/densityAscension.js 143-160 | makes a row with the mark true | P X | the old holder's mark must be taken off, the government re-named |
| density/successionGrammar.js 26-34, 385 | comments: a transfer renames the governing row, it demotes no one | none | the comment's complaint is cured by one row |
| density/titularSuccession.js 157-165 | how the seat passes (blood, vote, standing), by the row's kind | P N X | should read the way: a Crown passes by blood whoever holds it (nothing imports this file yet) |
| density/titularSuccession.js 241-262 | one entry per row; the seat's scope | P X | the holder's own headship and the seat become one entry |

## 7. People

| Place | What it does | Letter | What must change |
|---|---|---|---|
| people/castPowers.js 221-223 | the names a person may belong to: every row | P | the form is no longer one of them |
| people/castPowers.js 227 |  | P |  |
| people/castPowers.js 228 | the governing NAME | P | the holder's |
| people/castPowers.js 236-264 | who belongs where, by what each house backs | P X | today a hall backs the council and a barracks the Military; both now back one power. The halls' backing must be pointed at the holder (data behind houseOwnBacksOf) |
| people/castPowers.js 256-259 | **the minted seat's face joins the power its card is keyed to** | P X | the key is the form's name (representatives.js 565): no such power tomorrow, so the ruler of a small place belongs to nothing |
| people/castPowers.js 293-304 |  | P |  |
| people/castPowers.js 301-302 | the keeper of an empty seat | P | keep |
| people/castPowers.js 314 |  | P |  |
| people/castPowers.js 330 |  | P S |  |
| people/castPowers.js 331 | `_government` | N | the form's name: right by itself |
| people/castPowers.js 335, 342 | the lord's family seat, keyed by the governing NAME | N P X | see nameMaker.js |
| people/castPowers.js 413-414 | the ruler's row and kind | P | right by itself |
| people/castPowers.js 416-484 | **three faces for each row** | P X | council and holder had three each: six people of rank become three, and fewer cards are above "minor" (504) |
| people/castPowers.js 421, 434-438 | the leader from a house; his office's title from `officeTitleFor(power, tier)` | N X | `power` will be "Military": the title falls back to Mayor. Hand it the government's name |
| people/castPowers.js 440 | the seat's face otherwise | P | keep |
| people/castPowers.js 451-455 | a second of the ruler's kind | P | simpler: the members are of that kind |
| people/castPowers.js 479 | the kind claimed by the row's `desc` | N X | the holder's own description claims other things; read the seat's kind |
| people/castPowers.js 530-582 | the crisis powers' leaders | P | War and Quarantine Councils move to the seat |
| people/castPowers.js 619-635 | the keeper leaves the claimants' party | P | keep |
| people/castPowers.js 643-647, 668-679 | a noble body that does not govern | P | keep; the holder is excepted |
| people/castPowers.js 685-687, 712-727 | the keeper heads no contender | P S | fewer contenders |
| people/castPowers.js 695-701 | the keeper's house | P N | dualHatHouseOf |
| people/councilOfTheKind.js 27-42 | seats two of the claimed kind | P | hardly needed when the members are the holder's |
| people/representatives.js 105, 478 | `_dominantFaction` | P S | shown name |
| people/representatives.js 106, 479 | `_government` | N | right by itself |
| people/representatives.js 122-138 | the government's own house | P | keep |
| people/representatives.js 146-149, 213 | governments that send their own man, by form name | N | the way: Steward, Office |
| people/representatives.js 208-216 |  | N P X |  |
| people/representatives.js 217-235 | houses of the ruler's kind, else civic | P | right for a holder |
| people/representatives.js 248-258 | one more in the count where two faces are one | P S | recount with the number of powers |
| people/representatives.js 265-267 | the office's title by form | N | the government's name |
| people/representatives.js 469-472 | row, name, leader's house | N P X | hand both |
| people/representatives.js 507 | the lord's family seat keyed by the row's name | N P X | nameMaker.js |
| people/representatives.js 510-511 | a noble's card if the form is a noble government | N P X | the holder is a noble power |
| people/representatives.js 548, 563 | the minted seat's title | N | the government's name |
| people/representatives.js 562-565 |  | N P X |  |
| people/mintTitles.js 33-57, 103-107 |  | N |  |
| people/mintTitles.js 67-93 | faces of crisis powers, Occupation Authority | P | the occupier takes the seat |
| people/mintTitles.js 98-122 | the fallback "the head of (name)" | N | "the head of the Military Council": the name must be handed in |
| people/nameMaker.js 122-123 | the lord's kindred, if the governing name is one of `NOBLE_GOVERNING_POWERS` | N P X | the holder is noble: reads the seat |
| people/nameMaker.js 784-789 | the lord's family seat, a pick keyed by the governing name | P I X | the key changes from the form to "Nobility", so every lord's family would be dealt anew in a town forged again |
| people/poolMap.js 44-46, 322-324 | the seat's office by size (Elder, Mayor, Governor) | N I | leaves out the way: a king's card draws from Mayor's pools |
| people/poolMap.js 347-348 | the seat's hooks come from the government pool | I | keep |
| people/rareSecrets.js 152, 169, 189 |  | P |  |
| people/rareSecrets.js 183-184 |  | P N X |  |
| people/rareSecrets.js 155 |  | P |  |
| people/ties.js 137, 146 | the government, as a fact for tie lines | N | the form's name |
| people/ties.js 153-161 | **the seat's person: the first of the power NAMED `government`** | P X | no power has that name: falls back to the hall's face or the first card, and every made face ties to the wrong person |
| people/goals.js 272-274 |  | P |  |
| people/goals.js 314-315 | the powers and their shares | P S | the shares are larger |
| people/goals.js 587-589 | the head of the governing power asks no charter of himself | P | right by itself, and now true of the soldiers' head too |
| people/personHooks.js 75-76 | power name to category | P | keep; a trade power in the seat now counts as trade |
| people/pairPlace.js 10 | comment: first of a power the second sits in | P | keep |
| npcGenerator.js 103, 1214 |  | N P S |  |
| npcGenerator.js 416, 422, 448 | fixed words "the governing power" | none | nothing |
| npcGenerator.js 576, 610-613 |  | N P X |  |
| npcGenerator.js 697 | the row, or the first | P | the holder |
| npcGenerator.js 698-704 |  | P |  |
| npcGenerator.js 713-765 | first row of each kind | P | cured: no council taken for the soldiers |
| npcGenerator.js 767-780 | elders, mayors, magistrates belong with the row | P | only the counts and the dice are used; keep |
| npcGenerator.js 921-948 | dice weighted by share over the rows | S I | one row fewer: the dice after it still run the same number of times |
| npcGenerator.js 991-998 | reads the row's `desc`, does nothing with it | I | delete |
| npcGenerator.js 1131-1145 | noble and craft roles where such a power stands | P | a noble seat now counts as noble |
| npcStructure.js 45-46 | legitimacy and capture | P S | with factionDynamics.js |
| npcStructure.js 63-72 | is the card's power strongest of its kind and within 85 hundredths of the governing one | P S X | the summed share lifts the bar: fewer heads are "dominant" |
| npcStructure.js 106, 116 | an official's body: a government power or the governing one | P | a soldier in a Military seat's three now counts as an official |
| npcStructure.js 137-142, 733 | heads its kind | P S | cured: the council is no rival of its holder |
| npcStructure.js 512-513 | the score by share | S | keep |
| npcStructure.js 535-538, 719-727 | the holder of the seat reads the government's lines | P | keep |
| npcStructure.js 647 | the ruler "must deal with the guild", not where trade governs | P | cured: the holder's own category |
| factionRoles.js 320, 357-376 | old worlds: an office for each kind of power | P | fine on a holder |
| roleCategory.js 40-41 | words that make a role an official's | none | nothing; about people |

## 8. Prose about the town

| Place | What it does | Letter | What must change |
|---|---|---|---|
| narrativeGenerator.js 135-147 | the government's name from the row, else by size | N X | `powerStructure.government` |
| narrativeGenerator.js 148 |  | P S X |  |
| narrativeGenerator.js 150-156 |  | P X |  |
| narrativeGenerator.js 158-172 | the soldiers ("war council" too), the clergy ("quarantine" too) | P X | War and Quarantine Councils are no rows |
| narrativeGenerator.js 191-195, 203 | hands them on; the number of powers | N P S | one fewer |
| narrativeGenerator.js 477-490, 542-543 | the same again for the pressure line; the strongest, else the government | N P S X | the same |
| narrativeGenerator.js 533 | `powerCount` | S X | one fewer: narrativeText.js 96, 109 say "three powers" only where three stand |
| narrativeGenerator.js 583-588, 592-597 |  | P S X |  |
| narrativeGenerator.js 589, 633-645 | faith's money, a seat not of the church by NAME; "formal governance rests with (name)" | N P X | the test needs the power, the sentence the government's name |
| narrativeGenerator.js 862 | the verb's number after the strongest power's name | P | the same name as printed |
| narrativeGenerator.js 932-936, 985, 1049 | the capture state written | P S | with factionDynamics.js |
| narrativeGenerator.js 1058 | `government` for the ties | N P X | people/ties.js |
| narrativeText.js 116, 128, 132, 135, 162, 168, 172, 178, 199, 212, 213, 215, 216, 220, 221, 222, 232, 234, 239, 241, 248, 249, 250, 280, 281, 283, 293, 294, 297, 303, 304 | the government, in a sentence | N | the government's name; "it" or "they" follows it |
| narrativeText.js 140, 145, 186 | the strongest power, in a sentence | P X | 140 "no effective government; (power) controls one district" and 186 "is taking over the offices" are wrong of the power already in the seat |
| narrativeText.js 149-151 | one power borrowed, the other repays; one sentence if the names are the same | N P X | the same trap: compare the powers |
| narrativeText.js 309 | puts the article to both | N P | keep |
| narrativeText.js 96, 109 | the number of powers | S X | above |
| narrativeText.js 301, 352, 417 | fixed words | none | nothing |
| narrativeProse.js 38 | comment: a stand-in's capital | none | nothing |
| stressNarrative.js 189-202 | "A strong power has stopped obeying the government", if a rival stands | P X | the rival must not be the holder; the test's home is the facts' `rival power` |
| stressNarrative.js 229, 291, 331, 346 | fixed words "the governing authority" | none | nothing |
| historyGenerator.js 72, 100, 170 |  | P S X |  |
| historyGenerator.js 101-102, 171-172 | stability and the quarrel | N | follow |
| historyGenerator.js 105-115 | the KIND of government from the first government HOUSE | N X | today's past and today's government can disagree; read the way |
| historyGenerator.js 391 | the government from the row | N X | the government's name |
| historyGenerator.js 392 | the strongest that does not govern | P S | right by itself: no longer the holder beside its council |
| historyGenerator.js 393 | the second strongest | P S X | may be the holder itself when another is stronger |
| historyGenerator.js 394-396 |  | P X |  |
| historyGenerator.js 397-406 | the soldiers, the clergy | P | cured |
| historyGenerator.js 565-566, 575 | "the power behind the throne" = the second, if its NAME is not the government's | N P X | names always differ: compare with the holder |
| historyGenerator.js 570-571 | "Legitimate heir", "Corrupt officials" = the government | N X | "the Military Council" as heir: today's wording already; the heir wants the power |
| historyGenerator.js 590 | the tension's powers, by those swaps | N P X | the tension's list of powers would hold a government's name |
| historyGenerator.js 965, 1028 | facts of birth; legitimacy | P | keep |
| history/historyEventStrands.js 129-136 | who ruled, from the kind above | N | the way |
| history/historyEventStrands.js 137-150 |  | P X |  |
| history/historyEventStrands.js 155 | former rulers | none | nothing; but the past's great events now steer the seat, so they should be true of it |
| historyTemplate.js 42, 83-89 | the strongest power's method | P | the same |
| legacyGenerator.js 151 | the clergy's label: first name with church or clergy | P S | cured |
| legacyGenerator.js 152-153 | the merchants', the mages' label | P S | cured |
| legacyGenerator.js 170-172 | "the way the settlement is ruled today was largely settled then" | N | could now be true by the record: the event that chose the government |
| aiLayer.js 93, 167 | "Governing: (name) (share%)" | N P S X | "Government: Military Council. The seat: Military (79 in 100)" |
| aiLayer.js 168, 253 | the row's category | P | the holder's |
| aiLayer.js 170-171, 255 |  | P S |  |
| aiLayer.js 172 onward | the quarrels | P | keep |
| aiLayer.js 211, 275 | "Government:" = the houses on the Government shelf | N X | two lines would be called Government: rename this one |
| aiLayer.js 349-351, 357, 373, 415 | the stand-in text: "Power gathers around", "sets the political texture", "Governed by" | N P X | takes the string from 167 with its share; split |
| aiLayer.js 427 |  | P |  |
| structuralValidator.js 187, 206 | an override name for the governing body | N | no caller hands one; nothing |
| structuralValidator.js 537-541 | one government HOUSE only | I | keep |

## 9. Money, crime, safety

| Place | What it does | Letter | What must change |
|---|---|---|---|
| economy/incomeShares.js 143-161 | who stands behind an income line: the seat, else the first power that does not govern | P S X | today the soldiers' houses back the Military ("first"), the hall backs the council ("seat"); tomorrow both are "seat": the seat's factor falls on more lines and incomes move |
| economy/incomeShares.js 175 | the powers | P | keep |
| economy/criminalCapture.js 51 |  | P X |  |
| economy/crimeReading.js 121 |  | P X |  |
| economy/economicState.js 312 | fixed words | none | nothing |
| economy/upgradeOpportunities.js 66-69 | the head of government's role | none | about houses |
| weightPass.js 72-79 | new shares laid by NAME; a house's own power added | P S X | the reckoner in the domain gives a figure for each row: it must know one row, the sum |
| weightPass.js 104 | the theocratic flag from the powers | P S X | domain/facts reads it; a church seat passes at once with the sum |
| weightPass.js 127-130 | the capture state again | P S | follows |
| weightPass.js 203-236 |  | P S X |  |
| safetyLineTruth.js 211-216 |  | P X |  |
| safetyLineTruth.js 351 |  | P |  |
| safetyProfile.js 210, 285-288, 554, 619 |  |  |  |
| safetyProfile.js 820, 832 |  | P |  |

## 10. Neighbours and houses

| Place | What it does | Letter | What must change |
|---|---|---|---|
| neighbourGenerator.js 124, 188 | a neighbour's powers | P | an old neighbour has the two rows: fold when reading |
| neighbourGenerator.js 152, 192-204 | the neighbour's kind of government from fields no structure has | N X | reads `power.institutions`, `dominantLabel`, `summary`; the power step writes none of them, so it is always empty. `powerStructure.government` is there to read |
| neighbourGenerator.js 18-29, 263-273 | opposites of governments | N | nothing uses its answer (steps/resolveNeighbour.js 41 says so); keyed by names the site does not make |
| neighbourGenerator.js 206-216 | the neighbour's two strongest categories | P S | one row, one category: a second real power gets in where council and holder were both "military" |
| neighbourGenerator.js 319-501 | names for powers sent by a neighbour, "government" kind ("Shadow Council Against ...") | N X | powers named like governments on the list of powers |
| crossSettlementConflicts.js 20-30, 249-254 | quarrels between towns by the people's kinds; the partner's powers | P | about people; the powers only for names |
| institutionProbability.js 77-95 | government HOUSES by the makers' sliders | I X | the seat is rolled after the houses: a town may hold a Royal seat and a merchant holder. The way roll must read the house |
| cascadeGenerator.js 23, spatialGenerator.js 203-206, services/serviceCategoryTables.js 206-219, 757, servicesGenerator.js 223, generationCoherence.js 88-104, generationReceiptJudgments.js 149, 268, 867, recordBatteryFindings.js 81-84, priorityHelpers.js 84, 517, 579, computeActiveChains.js 316, stressGenerator.js 213, narrative/arrivalScene.js 22, 182 | the word "government" as a shelf, a quarter, a service; or the powers as a list to count or check | none | nothing. generationReceiptJudgments.js 149 and 268 and recordBatteryFindings.js 84 take each row alike: add the government's name to what they check |
| generateSettlementPipeline.js 206-211 | the last passes: weighing, one Dominant, clergy, mages, the holder's row, the ruler's place | P S X | 210 goes; the rest keep |
| generateSettlementPipeline.js 213, 627 | relations echo quarrels | P | keep |
| generateSettlementPipeline.js 551-558, 572-573 | people made anew for a kept town | N P X | an old record: the holder must be found by folding first |
| generateSettlementPipeline.js 605 | ties, handed the government | N P X | people/ties.js |
| generateSettlementPipeline.js 612, 626-644 | quarrels and capture anew | P S | keep; the `{ ...powerStructure }` copy keeps the government's record |
| generateSettlementPipeline.js 726-730 | the past made anew | N P X | a past made anew after the government was chosen by it may contradict "why this government": keep the great events |

## 11. The rename that rides along: "Organized Crime" is not "Thieves"

| Place | Goes through bornNameOf | Letter |
|---|---|---|
| power/factionCategories.js 74-87 | yes (155) | P X |
| power/stressFactions.js 230, 385 | yes | P S X |
| power/stressFactions.js 66, 134, 320, 432: | P S X |  |
| power/factionStanding.js 139, 238, 255, 269, 357 | yes | P X |
| factionDynamics.js 865 | yes, and by category | P |
| historyGenerator.js 395 | yes | P X |
| narrativeGenerator.js 153-155 | yes | P X |
| narrativeGenerator.js 585-587 | **no** | P X |
| npcGenerator.js 700-704 | no, but by category first | P |
| history/historyEventStrands.js 141,  historyTemplate.js 87: | P |  |

## 12. Files that speak of powers and need nothing


## 13. Which steps after generatePower still need two rows

| Step or part | What it does with two | What it takes to live with one |
|---|---|---|
| applyStressEventFactions (in the power step) | damps the government and raises the holder's kind, on two rows | one factor per row: the seat's, or the kind's, chosen by hand for each crisis |
| applyLegitimacyMultipliers | the government falls, the military gains 1.10 "in the vacuum" | the vacuum's gain only to those out of the seat |
| computeFactionRelationships | a tie between the hall and each power | the holder's ties to the others; new bands for the sum |
| steps/neighbourFactions | the civic row blocks a neighbour's "government" power | say outright whether one may come |
| steps/factionCorrelationPass | the holder, being another row, may pull a house | decide whether the holder pulls |
| economyReconciliation (steps/powerEconomyReconcilePass and the assembly) | the seat's key is the same whoever governs | the roll pinned and handed to each replay |
| density (in the assembly) | the government takes one of the places | the numbers counted again |
| castPowers (in the assembly) | three of the council, three of the holder | three of one; the seat's card keyed to the power; the title from the government |
| people/ties.js | finds the seat's person by the government's name | by the mark |
| steps/generateNarratives (history) | government and strongest told apart by their names | by the powers; and it must be partly moved before generatePower |
| generateArrivalScene and pressure line, governanceNarrative | the row's name is the council's name | `powerStructure.government` |
| incomeShares, weightPass | "seat" and "first" are different rows | the reckoner told that they may be one |

## 14. Which would be simpler with one


## 15. Order I would keep if I built it (a view, not a finding)

