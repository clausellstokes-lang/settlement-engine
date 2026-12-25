# Round 1: Who rules, by what right and with what backing

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. Ties that arrest and hunt where nobody can arrest, hold or try (must)

- Rule: The tie between criminals and the seat or the Military is chosen from the capture state alone, and its last branch takes 'adversarial' and 'none' alike; it never asks whether a watch or garrison stands, whether there is a court or a gaol, how the safety label reads, or how small the crime is.
- Where: src/generators/factionDynamics.js :: govCriminalRelation (about 319-352, else branch line 337) and criminalMilitaryRelation (about 360-382, else branch line 375); rebuilt on the final record by withCaptureRelations. computeCriminalCaptureState returns 'none' for any criminal power under 5, so a pawnbroker with next to nothing gets the same earnest hunt as a real gang.
- Members:
  - src/generators/factionDynamics.js:337 'is hunting {crime} in earnest but not catching all of it; ... pulls back and regroups'
  - src/generators/factionDynamics.js:375 'is making real arrests in the hunt for ... Those who go into hiding come back.'
  - src/generators/factionDynamics.js:331 'its rivals are the ones who get arrested'
  - src/generators/factionDynamics.js:364 'patrols keep out of some streets, and some arrests are never made'
  - src/generators/factionDynamics.js:369-371 'Organized Crime knows the patrol rota'
  - src/generators/power/factionStanding.js:272-291 'A slow war with the criminals: arrests are made, the gangs rebuild', 'They can only make arrests where it is safe to' (asks for an armed body, not for gaol or court)
  - src/data/powerPlaceNotes.js:46-68, the same words mirrored
  - src/domain/seat/readerFace.js:69-74, the same words mirrored
  - src/domain/display/governanceAccount.js:514-515 and about 233, the hunt rung
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-4 'capture adversarial' 1-3 'The hall at {settlement} moves against the operators' (also names a hall)
  - src/data/dossierStateProse/defense.generated.js:3359 and 3811, DS-DEF-3, 'arrest book' and record of arrests
  - src/generators/npcStructure.js:393, 417, 425 'Heads the crew ... those who keep order' (the fence's card in Greifenmuenster)
  - src/data/npcData.js:1299 'Has been selling patrol routes and schedules'; 1449 'since been told to arrest'; 2226 'names someone to arrest'
- Cure proposed: In the two tie builders read the force that keeps order (watch or garrison), court or gaol, and the weight of the crime. Two more branches: where no such force stands or nobody can be held, a twin of warning, watching and driving out ('knows who they are and wants them gone, and has nobody to send'); where the state is 'none', a quiet line ('keeps an eye on the few who deal in stolen goods'). withCaptureRelations rebuilds the rows, so no draw moves. Declare 'guardPresence' on npcStructure 393, 417, 425 with twins.

## 2. Ties and orders told of a seat that stands empty (must)

- Rule: The ties with the ruling power are written from two shares and never ask whether the seat is vacant.
- Where: src/generators/factionDynamics.js, gov-military branch at a low ratio; src/generators/safetyProfile.js:218 and 874-876 do read the empty seat.
- Members:
  - src/generators/factionDynamics.js 'The Merchants give the orders and the Military carries them out, and both are stronger for it.' 
  - src/generators/factionDynamics.js 'The Merchants hold the seat and collect the taxes; Religion tells people that the Merchants' rule is right and ordained.' (11, beside 'No one holds the seat')
  - src/generators/factionDynamics.js 'The Military carries out what the {gov} decides.'
  - src/generators/factionDynamics.js 'The Merchants work under the rules the {gov} sets, and pay for a hearing in the hall'
  - src/data/dossierStateProse/power.generated.js 'The Company Stewardship at the settlement is run by the houses that keep the account books, and it decides things the way a business does.' 
- Cure proposed: Where isSeatVacant, the gov ties take a vacant twin ('while the seat is empty, the Military waits to see whose orders to take'), or are left out.

## 3. Splinter powers take the people, and the houses those people run still back the old power (should)

- Rule: A person is moved to a second group by membership alone, while the house keeps its backing and the title keeps its claim, so the page has the leaders and the houses in different powers.
- Where: src/domain/dossier/powerSupport.js (houseBacksOf, houseBacksOnPageOf) shares each house to the leading power of its archetype and never to a row with 'of'. Claims by rank only: src/data/npcStructureVariants.js:56.
- Members:
  - 06 the Shield Compact and the Holy Compact: their people run houses marked 'Backs: Military' and 'Backs: Religion'
  - 03 the Soldiers' Bloc and the Clergy Alliance: the same, and no house stands behind them
  - src/data/npcStructureVariants.js:56 'Leads the faith across a large place...' given to a parish priestess, first of Religion, while the head of the Grand temple is second of the Holy Compact 
  - src/data/institutionDescVariants.js, the Grand temple's 'seat of the region's highest religious authority' 
  - src/data/blocNames.js BLOC_LINES, every second group: merchant ('The Merchant Bloc'), noble ('The Highborn Circle', 08), clergy, soldiers, craft
- Cure proposed: Let a house whose keeper stands first to third in a second group give that group its share, and give 'Leads the faith across a large place' only to the keeper of the largest house of the faith.

## 4. A crisis power is backed by the whole village (should)

- Rule: Any part of a house's backing that a crisis moves prints as full backing, so a power of outsiders is backed by the temple, the overseer and the mint.
- Where: src/domain/dossier/powerSupport.js (basis 'crisis') reading powerStructure.crisisMoves; no threshold on 'part'.
- Members:
  - 12 the Newcomers: 13 houses, with the parish church, the resident priest and the village reeve
  - 10 the Grain Holders: 9 houses, the palisade among them
  - 07 the Creditors: 21 houses, prayer halls and the Mint among them
  - 14 the outbreak's moves to Religion: merchant guilds, taverns, warehouses
- Cure proposed: On the page name a crisis power behind a house only where the moved part is the largest share of that house, and never for the houses of the seat or of the faith; the figures stay as they are.

## 5. Words of standing that the final shares deny (must)

- Rule: A line that compares powers is chosen from the raw priorities or from one threshold and is not asked again against the shares and labels the page prints.
- Where: src/generators/power/rulingStructure.js:596 (crime above 70 and religion below 35 as priorities); src/domain/display/cardStandingRead.js:55; src/generators/factionDynamics.js:803; src/generators/power/factionStanding.js:105 LADDER.atTable, chosen about l.236-250.
- Members:
  - rulingStructure.js:596 'the church has little say in how the place is run; organized crime has pushed it aside' (Religion 25, Organized Crime 14)
  - cardStandingRead.js:55 'close to the ruling power in strength' (14 per cent beside the seat's 4; also 11)
  - factionDynamics.js:803 '...but merchant money and the {gov} have taken most of its power' (with the merchants Suppressed or Minor)
  - factionStanding.js:105 'They are always at the table, but cannot set their own terms.' (on powers whose own voice says that nobody asks them)
  - rulingStructure.js:461 'Dominant commercial class at a trade nexus; they set prices, control warehousing, and fund the council.'
  - rulingStructure.js nobleDesc 'Old landed families being systematically displaced by merchant wealth'
  - rulingStructure.js nobleDesc 'Landed families increasingly outpaced by merchant capital'
  - rulingStructure.js 'active in local politics, but not as rich as the merchants' 
  - rulingStructure.js criminalDesc 'Underworld effectively controls...'
  - factionStanding.js:245 'merchants set prices, craft masters object, and merchants win more often than not'
- Cure proposed: In claimStanding.js settle these too on the final shares: a line that says X pushed Y aside only where X's share is larger; 'always at the table' only at Significant or above; merchant money only where the merchants are not Minor or Suppressed; and in cardStandingRead say 'stronger than the ruling power' where me.v is above the seat's share.

## 6. The line that says why is contradicted by the government that stands (must)

- Rule: The why line explains the ordinary seat, and nothing asks whether a crisis government has replaced it or whether the house of that government says the opposite.
- Where: src/domain/seat/whyThisGovernment.js whyLineOf (reads seat.way and seat.why, never seat.crisis.government); words in src/data/governmentWhyLines.js.
- Members:
  - 14 'One of the clergy holds the seat because the monsters are too near for long debate, and the walls need one commander.' beside a Quarantine Council of 'a few people'
  - 15 'The Gentry rules because the town is used to it' beside src/data/institutionDescVariants.js:756 'noble authority overrides whatever the town was accustomed to'
  - governmentWhyLines.js REASON_LINES far_ahead, walls, walls_garrison, garrison, monsters, monsters_raids, siege_held, lone_tower: every reason for ONE ruler, under any crisis council
  - governmentWhyLines.js SEAT_WHY_LINES old_order and old_order_over, beside the appointee's house
- Cure proposed: Where seat.crisis.government is set, whyLineOf prints the first sentence only. Take the clause 'whatever the town was accustomed to' out of institutionDescVariants.js:756.

## 7. 'An officer of the occupying force governs', and a man of an old local family sits there (must)

- Rule: The occupiers' seat is described as foreign and cast from the people already here, with local roots, local kin and a local house.
- Where: src/data/governmentGrid.js:213-215; the cast itself calls him the occupier's local face (src/domain/crisis/crisisCast.js:111).
- Members:
  - governmentGrid.js:213 'An officer of the occupying force gives the orders, and the old ways last only where the occupiers allow them.'
  - governmentGrid.js:214 and :215 'An officer of the occupying force governs, and the old laws stand only where the occupiers allow them.' (Hui Wengen, 'Family here for generations', of the merchant oligarchy)
  - src/data/powerSays/general.js:233 place.occupiers 'Nobody's sat down at a table with us since we came.', 'We were told we'd be home by harvest.', 'We've learnt their word for bread' (all fourteen members of the power are local people)
  - src/generators/power/stressFactions.js 'External administrative body; all significant decisions require approval or reversal.'
  - src/data/stressInstitutionEffects.js:158 'Gave the occupation commander three names...' (held by the second of the Occupiers)
  - src/data/stressInstitutionEffects.js:183 'Knows the occupation commander's real orders, which include a date'
- Cure proposed: Say what the cast says: 'The occupiers rule through someone from here, and the old laws stand only where they allow them.' Keep the soldiers' voices for an occupation whose first came by posting.

## 8. Officials where the place has none (should)

- Rule: The crime desk's lines speak of paid officials wherever watch and pay are poor, and never ask whether the seat employs any.
- Where: src/data/dossierStateProse/power.generated.js:3462, the bribe pools (3434 to 3625).
- Members:
  - power.generated.js:3462 'Officials at {settlement} are badly paid and hardly watched, and a bribe would not be turned away.'
  - power.generated.js:3434 'Criminal money would go a long way with the officials of {settlement}. The town is poor...'
  - power.generated.js:3449 'It gets easier each season to buy an official at {settlement}.'
  - power.generated.js:3488 'nobody is watching its officials, and they are paid poorly enough to be bought'
  - power.generated.js:3501 '{settlement}'s officials are left to themselves on pay that makes a bribe hard to refuse'
  - power.generated.js:3518 'nobody keeps an eye on the officials, and they are paid too little to refuse a purse'
  - power.generated.js:3535 'the danger is in the hall, where officials paid next to nothing are worth buying'
  - power.generated.js:3549 'Nobody at {settlement} has time to watch the officials while the danger lasts, and they are badly paid.'
  - power.generated.js:3562 '{settlement}'s officials are poorly paid and, with the war on, nobody is checking their accounts.'
  - power.generated.js:3613 'The criminals at {settlement} still own a few officials'
  - power.generated.js:3625 'the town is doing well, and its officials have little reason to sell'
  - power.generated.js:4000 'Some officials of the {seat} have an understanding with {faction}'
- Cure proposed: For thorp and hamlet, and for any seat of the Elders, one twin of the pool: 'Those who decide things at {settlement} are paid nothing for it, and a gift would not be turned away.'

## 9. A power left with no description because another has the same sentence (small)

- Rule: A sentence two powers share is printed once, under the first, even when it is the only thing the second has to say of itself.
- Where: src/components/new/tabs/PowerTab.jsx:305 (withoutShownSentences over shownAbove), after withoutRivalNotes has taken the second sentence; the shared line is src/data/blocNames.js:343.
- Members:
  - 13 The Merchant Bloc: nothing under its name, because the Traders' Alliance prints 'Merchants who act together and want a larger share of the trade here...' above it
  - blocNames.js BLOC_LINES: every kind has one line, so any two second groups of one kind do the same
  - Two voiced powers with one ready line of src/data/powerDescriptionLines.js, by the same filter
- Cure proposed: Never drop the last sentence a row has left: where the filter would empty it, print it.
