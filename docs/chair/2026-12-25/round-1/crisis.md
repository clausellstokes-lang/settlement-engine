# Round 1: What a crisis says, and whom it names

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. The defence page reads that the house stands, not that the crisis stopped it (must)

- Rule: The defence prose is chosen from the presence of a house, while Services and Economics read from the crisis reader that the same house is stopped.
- Where: src/domain/display/stateProse/defenseStateProse.js:1539 contractedForcePoolKey (reads forces.mercenary.present alone), giving DS-DEF-5 'mercenary / contracted forces PRESENT' (generated 5721). The reader it does not ask is src/domain/display/crisisStoppedRow.js :: rowMarkText, already used by criminalOpMark in defenseDisplay.js.
- Members:
  - src/data/dossierStateProse/defense.generated.js:5721 and the next two: 'The hired companies at {settlement} are doing the job they were paid for'
  - src/generators/safetyProfile.js:945-947 and 1118 'Hired swords back the garrison (when the purse allows)'
  - src/generators/safetyProfile.js:346, 407, the guard lines on the hired company
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'FIXTURE: free company' 1-2
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'charter hall PRESENT' 1-3
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'FIXTURE: charter hall' 1-7 (adventurers under an occupier or a siege)
  - src/domain/crisis/crisisSummary (the DEFENCE list of the crisis page), which counts the Mercenary quarter among the defenders
- Cure proposed: Let the house-fed pool keys of defenseStateProse (contracted force, free company, charter hall) and the hired-swords clause first ask rowMarkText (record, 'house', house). When it is stopped, use one twin for each: 'The hired companies are still in {settlement}, but the occupiers allow them no work.' A print-step reading cures older saves too.
- THE CHAIR'S WORD: Your twin, letter for letter: "The hired companies are still in {settlement}, but the occupiers allow them no work."

## 2. Occupation: the local force put aside, or taken over (must)

- Rule: The crisis sentence supposes the local force was put aside, the safety and power sentences that it was taken over; no line of the first kind asks whether the place keeps a force.
- Where: src/domain/crisis/crisisSummaryVantage.js:138 (no needs), against src/generators/safetyLineTruth.js:178 patrolTwin and the 'now under occupier command' line of safetyProfile.js.
- Members:
  - src/domain/crisis/crisisSummaryVantage.js:138 'Keeping order in {name} is the occupiers' business now, and the locals are not trusted to help.'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-8 'UNDER OCCUPATION' 1-3 'The arms in the town are theirs, and the people here could raise very little against them'
  - src/generators/safetyLineTruth.js:195 NO_WATCH_OCCUPIED 'the occupiers see to that themselves' (right where no force stands; must stay behind that test)
  - src/data/readyLines/guard.js:106-112, the opposite telling: the local force serves under watch
- Cure proposed: Declare 'no guardPresence' on line 138 and add the twin 'The occupiers decide how order is kept in {name}, and the local force does it under their eye.' Mark the DS-DEF-8 line on arms 'no garrison'.
- THE CHAIR'S WORD: Letter for letter: "The occupiers decide how order is kept in {name}, and the local force does it under their eye."

## 3. A crisis hands out its fixed crimes without hearing the ruler, the gate or the size (must)

- Rule: Each crisis adds the same crimes by its name alone; the conversion crimes suppose a ruler who has ordered the new faith, and the migration crimes suppose a gate, papers and somebody who turns people away.
- Where: src/generators/safetyProfile.js, the addCrimeIfMissing block 586-663: conversion 634-645, migration 656-663 (its only twin is for thorp and hamlet). The fact not asked: the schism kind drawn in src/generators/power/stressFactions.js (kind 2 = the order to convert was given; kinds 0 and 1 write 'pressing the government to declare for them. It has not done so yet').
- Members:
  - src/generators/safetyProfile.js:634-645 'Those in charge pay for word of households that break the new rules.'
  - src/generators/safetyProfile.js, the same block, 'Banned or disputed worship goes on in homes ... and warn of searches.'
  - src/generators/safetyProfile.js, the same block, 'False declarations of conversion are sold, and so are forged certificates.'
  - src/generators/safetyProfile.js:251-257 'the new rules are enforced one day and ignored the next'
  - src/generators/safetyProfile.js:662 'forged papers, hidden lodging and routes for those the authorities turned away'
  - src/generators/safetyProfile.js, plague 'quarantine violation' 'anyone caught is fined' (no court or force asked)
  - src/generators/safetyProfile.js, slave revolt 'informant pressure' 'The authorities and the leaders of the revolt both press people' and 'escape networks' 'forged papers'
  - src/generators/safetyProfile.js, wartime 'war profiteering' 'Inspectors are overworked or bribed' (village and up, no office asked)
  - src/data/readyLines/crimePatterns.js:290, 299 'The new rules forbid a certain fast'; 'strike a family off the list of the unwilling'
  - src/data/stressInstitutionEffects.js:453 'Has been selling residency papers and gate-passes'; 538 (conversion)
  - src/data/voices/saidLines.js:312, 1492
- Cure proposed: Conversion: read the kind of schism (or the Conversion Enforcement Office on the roster) through one reader; only where the seat has ordered the change do the four 'new rules' texts stand, else twins in which the two sides do it themselves ('Each side pays for word of who prays with the other'). Migration: 'forged papers ... turned away' needs a gate or a watch, else the line now kept for thorps and hamlets.
- THE CHAIR'S WORD: No figure moves: the crimes stay as many as they are, only their sentences are chosen by what stands there.

## 4. 'People do as the ruler says' where the page says they do not, or that they approve (must)

- Rule: A line that says who is obeyed or who controls the place is chosen by the crisis or by one grievance, never by the legitimacy word together with what the page says of disobedience.
- Where: src/data/dailyLife/commonerResentments.js:62. src/generators/narrativeText.js:117 (siege, needs only 'gate').
- Members:
  - src/data/dailyLife/commonerResentments.js:62 'People do as {gov} says, but few of them think well of it' (07 Approved; 10; 14 'many ignore it'; 16 Legitimacy Crisis 0)
  - src/generators/narrativeText.js:117 'the Noble Council controls the rationing and the gates, and through them nearly everything else' ('The Military no longer takes the hall's orders')
  - src/data/dailyLife/commonerResentments.js L12 'The lord's steward is obeyed, but not much liked.'
  - src/data/dailyLife/commonerResentments.js L15 'People put up with {gov}, but they expect little of it.' (beside Approved)
  - src/data/dailyLife/commonerResentments.js L6 'Few here would say that {gov} speaks for them.' (beside Approved)
  - src/generators/narrativeText.js, occupied row: '{gov} still meets and presides and signs whatever needs signing'
- Cure proposed: Give the pool two gates: the legitimacy branch only where the word printed is Contested or lower, and lines that say 'obeyed' or 'controls' only where no fracture, no 'no longer takes orders' tie and no disobeyed crisis stands. The siege row names the Military where it is stronger than the seat.

## 5. The empty seat is told as a dead ruler with heirs, whatever the government was (should)

- Rule: The succession lines and the sides of the succession tension do not read the form of the government or the claimants the crisis cast holds.
- Where: src/generators/stressNarrative.js:173, src/generators/narrativeText.js:186, src/data/governmentWhyLines.js:50, and src/data/historyData.js:1141 with src/data/tensionSideMeanings.js:138.
- Members:
  - src/generators/stressNarrative.js:173 'last strong leader died recently with no clear heir' ('A trading company from elsewhere owns the town, and its steward runs it for profit.')
  - src/generators/narrativeText.js:186 'last strong leader died {n} weeks ago'
  - src/generators/narrativeText.js, succession_void: 'The old ruler of {name} left no clear heir'
  - src/generators/power/settlementNarrative.js:238 'Nobody has really led {name} since the last strong leader went.'
  - src/data/historyData.js:1422 'The last strong leader died or left, and nobody has yet managed to take their place'
  - src/data/governmentWhyLines.js:50 'Until there is an heir, nothing about the seat is decided without {rival}.'
  - src/data/historyData.js:1141 sides 'Legitimate heir', 'Popular candidate', 'Power behind throne' (11 prints 'Merchants | Popular candidate | Artisans' and leaves out the Gentry, whose people claim the seat; 05, a thorp under an Elder Council, prints 'Popular candidate')
- Cure proposed: Say 'heir' only where the seat is a crown. For a steward, council, elected or appointed seat: 'The seat stands empty, and nobody has the right to fill it yet.' Take the sides of a living succession tension from the crisis cast's claimants.
- THE CHAIR'S WORD: Letter for letter where the seat was no crown: "The seat stands empty, and nobody has the right to fill it yet."

## 6. The house loses 'most' because of a lever that is not its own (should)

- Rule: The hook joins the first lever that has a holder to the first power that loses, in roster order, and calls it the greatest loser without a link or a measure.
- Where: src/domain/crisis/crisisHooks.js leverAndLoserOf (about l.207-215), leverSentence l.257, loserClause about l.265.
- Members:
  - 08 'The occupation turns on the courthouses, run by Weng Changrui: if it gives way, the Military loses most'
  - 07 mint and the Merchants
  - 10 periodic market and the Elders
  - 13 courthouses and the Arcane
  - 15 temples and the Gentry
  - 16 town granary and the Gentry (Artisans and Merchants lose too)
  - 09, 11 and 12, by the same function
- Cure proposed: Name a loser only where the lever's house backs that power, and drop 'most' where more than one loses. Otherwise print the lever's sentence alone.
- THE CHAIR'S WORD: No "most" where more than one loses.

## 7. The instigator of a conversion is the head of the faith that is losing people (must)

- Rule: The instigator is the strongest rival of the seat, whatever its own stake in the crisis, and the power the crisis raised is not asked first.
- Where: src/domain/crisis/crisisCast.js instigatorCandidates (about l.848-890): the plain branch takes outrankingRivalOf; only the empty-seat branch asks that the rival gains.
- Members:
  - 15 INSTIGATOR: the head of Religion, which loses members to the Breakaway Faith
  - Any crisis whose instigator falls to outrankingRivalOf while that rival's stake is 'split' or 'loses'
  - src/domain/crisis/crisisHooks.js LINE_ROLE_CLAUSE.instigator '{holder} is stirring it'
- Cure proposed: Apply rivalGains to the plain branch too, and put the first of the raised power (Breakaway Faith, rebels, claimants) before the rival.
- THE CHAIR'S WORD: Whom a crisis casts must not move a draw: the choice is made from what the record already holds.

## 8. 'Split' printed of a power the crisis raised, which has one plain interest (should)

- Rule: The record's word 'split' (no clear gain or loss) is printed as a sentence that says the power is divided.
- Where: src/domain/crisis/crisisCast.js deriveStakes, last branch (every raised reason, STAKE_REASONS about l.244-292); printed by src/domain/crisis/crisisPage.js stakeShown and stakeRowsOf.
- Members:
  - 15 'The Breakaway Faith is split: it draws people away from the established faith'
  - 07 'The Creditors are split: they hold the debt the town owes'
  - 10 'The Grain Holders are split: they hold what is left of the food stores'
  - 12 'The Newcomers are split: they bargain with landlords and employers as one'
  - crisisCast.js reasons that print the same way: holdsFood, chargedWithSickness, leadsInquiry, claimsToGovern, courted, creditorAgent, creditors, holdsDebt, infiltrator, claimsSuccession, leadsChallenge, speaksForNewcomers, bargainsAsOne, drawsTheFaithful, aidsRevolt, leadsRevolt, claimantsNeedIt, warNeedsIt (18; the pool is STAKE_REASONS)
- Cure proposed: At the print: for a raised reason say 'The Breakaway Faith has a hand in it: ...'. The record keeps 'split'.
- THE CHAIR'S WORD: At the print; the record keeps its word.

## 9. Powers told as leaderless while the page ranks their leaders (small)

- Rule: The description of a power the crisis raised is fixed text about having no leaders, and the people step then gives it a first and a second.
- Where: src/generators/power/stressFactions.js, the Resistance Network of ke ('occupied').
- Members:
  - stressFactions.js 'Small groups of people who already knew one another, with nobody over them all.' (08, first Long Bo)
  - stressFactions.js 'The incoming population has begun self-organizing.' (12; softened there by 'leaders of a sort')
  - stressFactions.js, the Inquiry: 'Informal coalition demanding answers; politically inconvenient to governance; growing.'
- Cure proposed: 'Small groups of people who already knew one another, each knowing little of the rest.'

## 10. The arrival scene of a conversion decides a contest the page calls even (should)

- Rule: The arrival scenes of a crisis are fixed pictures that say who is winning, and they are not asked against the shares.
- Where: src/data/narrativeData.js:436 (religious_conversion, needs only a temple and a market).
- Members:
  - narrativeData.js:436 'Two temples face each other across the square, and only one has a queue. The other's doors are open, but hardly anyone walks up its steps.' ('Neither of the two rites is gaining on the other', 22 and 21 per cent)
  - narrativeData.js, next row: 'one symbol has been chiselled away and another set in its place' (says the new faith has won the shrine)
  - narrativeData.js:533 'The settlement was consecrated in a faith now out of favour'
- Cure proposed: Say 'each has a queue, and neither queue looks at the other', or gate the row on a clear lead of one faith.
- THE CHAIR'S WORD: Letter for letter: "each has a queue, and neither queue looks at the other", unless one faith clearly leads.

## 11. Sides fit for a state in a hamlet (should)

- Rule: The sides of a tension are fixed camps, and the size of the place is not asked.
- Where: src/data/historyData.js:1359-1363 (infiltration_fear) with src/data/tensionSideMeanings.js:201.
- Members:
  - historyData.js:1359 'Security hardliners', 'Civil libertarians', 'Actual agents exploiting the confusion'
  - historyData.js:1362 lasting effect 'There is still a security office here, with informants of its own'
  - historyData.js, same entry: 'Denunciation records from the panic remain sealed in the archive'
  - historyData.js:1191 'Established guilds', 'Upstart guilds', 'Non-guild workers'
  - historyData.js:1246 'Official guards', 'Vigilantes', 'Criminal organisations'
  - historyData.js:1282 'Traditionalists', 'Progressives', 'Pragmatic middle'
  - historyData.js:1297 'Corrupt officials', 'Reformers', 'Complicit beneficiaries'
  - historyData.js:1141 'Popular candidate'
- Cure proposed: Below village, print the sides as the households the tension touches ('those who accused, those who were accused'), or leave the SIDES row out. The byMemory twins of the same file already hold such words for some rows.
- THE CHAIR'S WORD: Take the words of the byMemory twins that stand in the same file; households, never parties.

## 12. Split it down the middle, by two powers who do not have it (should)

- Rule: The quarrel of a crisis has no cast (cast: []), so any two powers may bargain over a thing the page says a third holds.
- Where: src/domain/dossier/hookLines.js:141 (PROPERTY_LINES), with src/generators/power/conflictIssues.js:455 'The grain that is left' (cast: []).
- Members:
  - hookLines.js:141 '{a} has offered to split {issue} down the middle' (the Elders to the Military, while the Grain Holders hold the grain)
  - hookLines.js PROPERTY_LINES 'has posted guards on what it says is its own'
  - hookLines.js PROPERTY_LINES 'An inventory of {issue} came up short, and {a} and {b} each say the other took the difference.'
  - hookLines.js PROPERTY_LINES 'Someone has been moving what {issue} covers out of the building at night'
  - conflictIssues.js, other rows with cast: []: 'Dealing with the leaders of the revolt', 'Blame for what led to the revolt', 'Collaboration with the occupying authority'
- Cure proposed: Cast the grain quarrel with the power that holds the food as one side wherever the crisis raised one.
- THE CHAIR'S WORD: Only if no draw moves. The people of the conflict are another builder's; you cure which power is named as the side that holds the food.

## 13. A wish for what the page says they already have (small)

- Rule: The wants of a crisis's own voice are not asked against what the crisis has already given that power.
- Where: src/domain/crisis/castWants.js:74 beside src/data/governmentWhyLines.js CRISIS_CURB_LINES.mass_migration.
- Members:
  - castWants.js:74 'be given a say in what happens to the newcomers.' ('nothing about homes or work is decided without the Newcomers')
  - src/generators/power/stressFactions.js 'They have no place in politics yet, but they stick together well enough to count.' (12, the same clash)
  - castWants.js insurgency.leader.4 'win a say for people who have never had one.' (beside 'no new tax or rule stands unless {rival} accept it')
  - castWants.js politically_fractured.voice.1 'be treated as an equal by whoever ends up in the seat.' (only if a curb line names that power)
- Cure proposed: Where crisisCurb names the voice's own power, skip mass_migration.voice.2; and say in the description 'They hold no office yet'.

## 14. The past's reason printed as today's verdict on the ruler (should)

- Rule: The line that a past event strengthened the seat is laid whatever the legitimacy word is today.
- Where: src/data/fortuneMeritLines.js:31.
- Members:
  - fortuneMeritLines.js:31 '{event} is {past} at {place}; the place came through it, and its people hold the more firmly to {seat}.' (12, beside 'only just tolerates'; 06 is Approved and fine)
  - The other merit rows of fortuneMeritLines.js, laid by the same path
  - 07 'has lasted for centuries, and its people count that in favour of...' (Approved there, so true; the same path would lay it at Contested)
- Cure proposed: Below Approved say what it saved, not what it made: 'and it still counts for something with those who rule'.

## 15. A trouble 'elsewhere' that is the place's own (must)

- Rule: A regional condition left behind by the settlement's own crisis is told as trouble from outside, unless the crisis is in the short list SPEAKS_OF_ANOTHER, and the faith's crises are not in it.
- Where: src/domain/dailyLife.js, SPEAKS_OF_ANOTHER, about l.918-923; pool src/data/dailyLife/recentChanges.js l.170-172; the mapping crisis to condition in src/domain/conditionPromotion.js l.30-70
- Members:
  - src/data/dailyLife/recentChanges.js:170 'Religious trouble elsewhere is unsettling the faithful here.'
  - src/data/dailyLife/recentChanges.js:171 'Disputes about faith that began elsewhere have reached here.'
  - src/data/dailyLife/recentChanges.js:172 'What is happening in the faith elsewhere is being argued over here too.'
  - src/data/dailyLife/recentChanges.js:157 'Fighting elsewhere in the region has begun to spill over.' (guarded for monsters only)
  - src/data/dailyLife/recentChanges.js, regional authority rows: 'Trouble in the place that governs this one is beginning to be felt here.' (guarded for politically_fractured only)
  - src/data/dailyLife/recentChanges.js:128 'Buyers elsewhere are taking less of what the place sells.' beside the place's own market shock
- Cure proposed: Add one row to SPEAKS_OF_ANOTHER: regional_religious_pressure is not said when the crisis is religious_conversion, schism or heresy. Better, derive the refusal from conditionPromotion's own map: any 'regional_' condition promoted from the settlement's own crisis is not told as from elsewhere.
- THE CHAIR'S WORD: The better way: derive it from conditionPromotion's own map, so that no trouble that is the settlement's own is ever told as from elsewhere.

## 16. A siege line that lists every route and gate (must)

- Rule: The crisis's effect is one fixed sentence that names road, gate and water, with a twin for a port only, and none for a place without water or without gates.
- Where: src/data/stressTypes.js l.33-34 under_siege.viabilityNote, with STRESS_TYPE_SIBLINGS about l.226-228
- Members:
  - src/data/stressTypes.js:34 'Trade by road, gate and water has stopped, and only part of the usual food is still produced here.'
  - src/data/stressTypes.js:228 the port twin 'Trade by road and gate has stopped, little comes in by sea' (a port with no wall has no gate)
  - src/data/stressTypesMeta.js:29 the same sentence, a second copy
  - Read and sound: src/data/dossierStateProse/stressors.generated.js:23 'Nothing moves through the gates' already asks for walls and a gate
- Cure proposed: In STRESS_TYPE_SIBLINGS give the note its needs ('navigable', 'gate') and one twin that presumes neither: 'Nothing comes in or goes out, and only part of the usual food is still produced here.' Let stressTypesMeta read the same cell.
- THE CHAIR'S WORD: Letter for letter where there is no gate or no water: "Nothing comes in or goes out, and only part of the usual food is still produced here." Where the food record says that nothing is produced, a line that says so.

## 17. The healer who has gone quiet, named as one at her counter (must, a one-off)

- Rule: A crisis sentence about somebody unnamed who is out of reach is filled with the name of a present person who holds a role in the crisis.
- Where: src/domain/crisis/crisisHooks.js:371-379 CRISIS_HOOK_SLOTS.plague_onset (role 'lever', three fills); sentence src/data/stressTypes.js:108 and :242
- Members:
  - src/domain/crisis/crisisHooks.js:371 '{holder}, the healer who identified the outbreak first,' + 'has gone quiet ... the way to them lies through a quarantine'
  - src/domain/crisis/crisisHooks.js:375 '{holder}, who identified the outbreak first,'
  - src/domain/crisis/crisisHooks.js:379 '{holder}, the healer who first named the outbreak,'
  - The other slots (siege: treater and defender; famine: grain merchant; occupied: collaborator) name people who are present, and read well
- Cure proposed: Drop the three plague rows from CRISIS_HOOK_SLOTS: the sentence then prints its own words, which are true of any place.

## 18. A person named by one power and blamed for the loss of another (must)

- Rule: The crisis sentence names the person by the power they rank first in, while its reason speaks of whichever of their powers loses.
- Where: src/domain/crisis/crisisHooks.js:138-150 holderWords (firstRankMembershipOf) joined to :87 'takes the worst of it' and src/domain/crisis/crisisCast.js:173-177 (bruntLeast, bruntOnly, bruntMember)
- Members:
  - src/domain/crisis/crisisCast.js:173 'the one with the least say in a power that loses by the crisis'
  - crisisCast.js:176 'the only one named here of a power that loses by the crisis'
  - crisisCast.js:177 'one of a power that loses by the crisis'
  - crisisCast.js instigatorGains, treaterMerchantMember and the profiteer's reasons of a power that gains, through the same holderWords
  - crisisHooks.js:87-95 every clause (brunt, instigator, treater, lever, target, defender)
- Cure proposed: Carry the power that gave the reason on the cast row (bruntCandidates knows it) and let holderWords print that one; with no such power on the row, print the name alone.

## 19. A crisis that asks for permits to build and stops the building (small, a one-off)

- Rule: What a crisis does to a service is set kind by kind in a table, and linked kinds were set against each other.
- Where: data/crisisServices.js:461 (politically_fractured, permits want: 1.5) against the lowered want of building in the same crisis
- Members:
  - data/crisisServices.js:461 politically_fractured permits { want: 1.5 }: 'Building permits' takes it, being absent from the exceptions list (462-472)
- Cure proposed: Add 'Building permits': { want: 1 } to the exceptions of permits under politically_fractured, beside the eleven that stand there.
