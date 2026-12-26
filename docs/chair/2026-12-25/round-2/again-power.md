# Round 2: Met again, and wider: for lane/slips-power-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. The seat and the soldiers are told from two shares, deaf to the crisis of rule (must)

- Rule: The tie between the ruling power and the Military is chosen by the ratio of two shares alone. It never asks whether a split, a revolt or a legitimacy crisis has broken command, nor whether the stakes say that the Military gains by the seat's fall.
- Where: src/generators/factionDynamics.js, computeFactionRelationships, Governing and Military block, about l.619-655 (ratio <= 0.5, <= 0.85, <= 1.2, else); stressed() is read only for the direction and the occupier; renewed after a change by the same writer through src/generators/power/tiesToday.js tiesOf
- Members:
  - factionDynamics.js, ratio <= 0.5: '... carries out what ... decides. The soldiers enforce the law and have no part in making it.'
  - factionDynamics.js, ratio <= 0.85: '... gives the orders and ... carries them out, and both are stronger for it.'
  - factionDynamics.js, seat and merchants: '... work under the rules ... sets, and pay for a hearing in the hall'
  - factionDynamics.js, seat and merchants: '... needs the taxes and loans ... to enforce their contracts and uphold the law'
  - factionDynamics.js, seat and faith: 'Each props up the other'
  - the marks 'BOUND TO ...' beside 'Two powers have stopped coming to the ... meetings'
  - contradicted by src/data/dossierStateProse/defense.generated.js:8302 'Those standing guard at ... get orders from two sides and have chosen for themselves which to follow.'
  - contradicted by power.generated.js 'no order from the ... is sure to stand'
  - contradicted by the stakes: 'The Military gains: the people no longer follow the seat'
  - every place with politically_fractured, insurgency, slave_revolt, succession_void or the label Legitimacy crisis and a Military below 0.85 of the seat
- Seen (how two pages stood beside each other):
  - "The Military carries out what Religion decides. The soldiers enforce the law and have no part in making it." (power (Ties between the powers)), beside "Those standing guard at {settlement} get orders from two sides and have chosen for themselves which to follow." (defense (Active crisis))
  - "The Manor gives the orders and the Military carries them out, and both are stronger for it." (power (Ties between the powers)), beside "In the split between the powers, {person} of the Military, whose power stands to gain from the crisis, is stirring it." (plot_hooks (and crisis: 'The Military gains: the people no longer follow the seat', 'The ...)
- Seen after: a city made a village; a resource worked out. A birth brings it too.
- Cure proposed: In that one block: where a split, a rising or a slave revolt stands, or the seat is in a legitimacy crisis by which the Military gains, take a twin line of type tense ('The Military should carry out what X decides, but since the split it chooses which orders to follow'). The two calm lines keep their present condition otherwise.
- THE CHAIR'S WORD: A crisis of rule is asked before the two calm lines. The type of the tie changes with the line only if no draw and no want moves by it; else the words alone.

## 2. Patrols, guards and shifts named where nobody keeps order (must)

- Rule: A line that names patrols, a shift or a guard asks for walls or for a route, never whether a force stands. In the same way walls or a citadel alone count as a military house and get the text of a 'local guard'.
- Where: src/generators/safetyProfile.js:537 (smuggling, no condition) and :524-526, with the declared twins at :905-907 that ask only 'walls'. src/generators/priorityHelpers.js hasMilitaryInst (true for walls or citadel alone), read at safetyProfile.js:365-370. The profile is recomputed on a change, but its writer never asks for a force, so the crime texts come out identical.
- Members:
  - src/generators/safetyProfile.js:537 'They have their routes, and they know when the patrols pass.'
  - src/generators/safetyProfile.js:525 and :906-907 '...or when the shift changes.' (both the walls and the gates-only twin)
  - src/generators/safetyProfile.js:910-911 and src/domain/facts/beneathTheWalls.js:46 'Everyone comes in by the gates, where the guard sees them.' (asks only 'gate')
  - src/generators/safetyProfile.js:1019 'The local guard maintains standard patrol coverage.' where only walls stand (by reading)
  - src/generators/safetyProfile.js:1022 'The local guard patrols on a regular round...' where only walls stand (by reading)
  - src/generators/safetyProfile.js, the lowest tier 'The local guard exists on paper. Chronically underpaid and poorly equipped' where only walls stand (by reading)
  - src/generators/safetyProfile.js, court and prison notes 'Offenders the local guard catches...' (by reading)
  - src/generators/safetyProfile.js, DESPERATION_THEFT_DESC 'Enforcement struggles to distinguish survival crime from organized theft'
  - src/generators/safetyProfile.js, wartime crime 'Inspectors are overworked or bribed' and plague crime 'anyone caught is fined'
  - Changes: watch, garrison or militia taken out; walls added to a place without a force; births of walled places without a force
- Seen (how two pages stood beside each other):
  - "Smugglers move contraband overland. They have their routes, and they know when the patrols pass. They get past the gates and walls by bribing officials, by hidden ways in, or when the shift changes." (defense (Kinds of crime)), beside "No watch or patrol stands here; those who would take up arms if trouble came speak for the settlement's defence." (power (Military))
- Seen after: watch and garrison taken out.
- Cure proposed: Let the crime and guard texts ask the one reader of the force (src/domain/facts/orderForce.js :: orderForceOf(record).kept, or the watch, garrison, militia and mercenary flags at the economy step) before any word of patrol, shift or guard, with a twin such as 'They have their routes, and nobody patrols them.' Walls and a citadel alone must not open the 'local guard' branch.
- THE CHAIR'S WORD: orderForceOf(record).kept (or the flags at the economy step) before any word of a patrol, a shift or a guard. Letter for letter: "They have their routes, and nobody patrols them." Walls and a citadel alone open no line of a guard. r2-force works in safetyProfile.js too (who judges, organized crime, the charter hall).

## 3. The reason for the form of rule never asks whose force or whose rival it is (should)

- Rule: A reason holds because a wall, a garrison or a strong rival exists. Nobody asks whether the seat's own power commands that force, or whether the rival has a seat in the council. After a change the stored reason is filled with whoever is strongest today.
- Where: src/domain/seat/whyThisGovernment.js reasonHolds (cases walls, garrison, near_equal) and reasonWords (fills {rival} with today's strongest), read at :215; words in src/data/governmentWhyLines.js REASON_LINES
- Members:
  - governmentWhyLines.js garrison: '... because the garrison takes its orders from one person'
  - governmentWhyLines.js walls: 'the walls need one commander' or 'the citadel needs one commander'
  - governmentWhyLines.js walls_garrison: 'the walls and the garrison need one commander'
  - governmentWhyLines.js near_equal: '... nearly as strong'
  - governmentWhyLines.js near_equal_over: '... too strong to ignore'
  - governmentWhyLines.js siege_held: 'one person led them through the siege', kept after another person takes the seat
  - governmentWhyLines.js lone_tower: 'the only tower here answers to them', kept after a tower is added
  - Many a reason names walls or a garrison while the Military is a power apart
  - every change of shares: crisis, house, size, ruler removed
- Seen (how two pages stood beside each other):
  - "One of the clergy holds the seat because the garrison takes its orders from one person." (power), beside "The hall asks for the Military's agreement instead of giving orders, and less and less is decided without it." (power)
  - "They rule as a council because the Military is too strong to ignore." (power), beside "Each guild sends its master, and the rich guilds have the most say." (power (the lines directly above))
- Seen after: a siege laid; a plagued land and a monster crisis laid. A birth brings it too.
- Cure proposed: In reasonHolds: walls, garrison and walls_garrison hold only where the seat's own power is the Military or no separate Military stands on the list; near_equal keeps the name of the rival it was drawn on and falls silent where today's strongest is another. A place with no reason left prints none, which the page already allows.
- THE CHAIR'S WORD: As proposed. A place with no reason left prints none.

## 4. Calm words about the hall do not read the troubles of today (should)

- Rule: The crime desk strikes 'the officials do not sell' only beside a bought official or a card with the flaw 'corrupt'. It never asks the live tensions, where a corruption scandal says openly that officials took money.
- Where: src/domain/display/stateProse/crimeLineDisqualifiers.js:43-44 ('an official who sells') and :95-104 crimeLineFactsOf; src/domain/facts/officialsInPay.js:71 corruptOfficialsOf; the tension from src/data/historyDescVariants.js:59-60
- Members:
  - power.generated.js:3625 'Criminal money finds little purchase at ...: the town is doing well, and its officials have little reason to sell.'
  - defense.generated.js:4839 'Whatever is run at ... is run outside the hall, and business with the hall is straight.'
  - defense.generated.js:4876 'The ... and the criminal interest have found a line and both keep to it; nothing is bought here ...'
  - power.generated.js, capture pressure recovering, no. 2: 'The approach was made at ... and did not take.'
  - power.generated.js:51 'Ask anyone at ... who rules and they name the ... without a pause; nobody disputes it.' beside the tension 'The right of the current authority to rule is openly and widely questioned'
  - historyDescVariants.js:59 'There is proof that officials took bribes, and the ones named are blocking any inquiry'
  - for readers other than the game master the facts are unknown and strike nothing, although the tension is printed to them too
- Seen (how two pages stood beside each other):
  - "Corruption among officials has been exposed, but those in power are stifling the investigation." (overview and history (Current tensions, major)), beside "Criminal money finds little purchase at {settlement}: the village is doing well, and its officials have little reason to sell." (power (Crime and the hall))
- Seen after: another government chosen. A birth brings it too.
- Cure proposed: An atom for the live tension 'corruption_scandal', read as facts/uprising.js already reads 'popular_uprising', added to the fact 'an official who sells' for every audience, since the tension is public. A like atom for 'legitimacy_crisis' guards power.generated.js:51.
- THE CHAIR'S WORD: The atoms are asked for every audience alike.

## 5. The bribed or hunting officer is any person of the Military (should)

- Rule: The ties 'Paid to look away' and the hunter of criminals are dealt to anyone of the military category beside a criminal. Their sentences suppose a person who arrests, patrols or raids, and nobody asks whether that person's house does so.
- Where: src/generators/power/relationshipArchetypes.js:18-22 deals mil_crim_corruption and mil_crim_suppression by category; sentences in src/data/npcData.js:2210-2246 and from l.2248. src/domain/people/linesThatFit.js:112 TIE_LINE_ASKS is the place that asks such things and has no entry for either kind. The same categories are used in src/generators/people/ties.js:89 and src/domain/townEdit/setTie.js:61.
- Members:
  - npcData.js:2226 'Whenever {r} needs results, {s} names someone to arrest. The rest of the time {r} leaves {s}'s crew alone.'
  - npcData.js mil_crim_corruption: '{r} takes silver every quarter day and looks the other way'
  - npcData.js mil_crim_corruption: 'warns before {r}'s people are sent out, and sends them after the competitors... The watch makes a good many arrests'
  - npcData.js mil_crim_corruption: 'to be told where {r}'s people will be'
  - npcData.js mil_crim_corruption: 'For three years nobody who answers to {r} has troubled...'
  - npcData.js mil_crim_corruption: '{s} pays {r} to choose where {r}'s people go. The streets {s} uses are very quiet'
  - npcData.js mil_crim_suppression: '{r}'s file on {s} grows every week'
  - npcData.js mil_crim_suppression: 'has driven {s}'s people out of three houses this year'
  - npcData.js mil_crim_suppression: '{r} wants {s} in a cell'
  - npcData.js mil_crim_suppression: 'For two winters {r} has been driving {s}'s people out street by street'
  - Persons it falls on: the company captain of a mercenary quarter, the company captain of a free company hall, the lodge master of a veterans' lodge
  - The overview repeats the pair: 'in a crooked arrangement together'
- Seen (how two pages stood beside each other):
  - "Whenever {person} needs results, {person} names someone to arrest. The rest of the time {person} leaves {person}'s crew alone." (relationships (Paid to look away)), beside "{person}LanistaGladiatorial school | first of the Military | member of the Nobility" (npcs)
  - "Whenever {person} needs results, {person} names someone to arrest. The rest of the time {person} leaves {person}'s crew alone." (relationships), beside "Organized sellsword companies. Real forces, a few score to a few hundred blades apiece." (institutions (Mercenary quarter, kept by Captain {person}; arrest is the work of the ...)
- Seen after: watch and garrison taken out; a siege taken away. A birth brings it too.
- Cure proposed: In TIE_LINE_ASKS give both kinds one ask: the person must keep a house of law enforcement or a garrison (isLawEnforcementInstitution, as goals.js:401 isLawFace already reads it). Better still, ask it where the kind is chosen, so that a gladiator master or a sellsword captain gets another kind of tie with the criminal.
- THE CHAIR'S WORD: Ask it where the line is chosen (TIE_LINE_ASKS). The kind of the tie is drawn at the birth and stays.

## 6. The place of a lone trade is mended, the limit of the same row is not (should)

- Rule: The place and the limit of a small house beside bigger ones are one row. The page replaces the place where the person is the first of the trade, but goes on printing the limit that speaks of the bigger houses.
- Where: src/domain/people/cardPlaceShown.js :: cardPlaceShown replaces only the structuralPosition of the subordinate row (FIRST_OF_A_TRADE_LINES). The limits stand in src/data/npcStructureVariants.js:183-187 and in the subordinate rows of src/generators/npcStructure.js.
- Members:
  - npcStructureVariants.js:183 'Can only take on for {house} what the bigger houses leave alone.'
  - npcStructureVariants.js:185 '...which the bigger houses mostly wrote.'
  - npcStructureVariants.js:186 'On market days buyers go to the biggest name first.'
  - npcStructureVariants.js:187 'Cannot afford to wait for a slow buyer, as the bigger houses can.'
  - npcStructure.js: 'The leading house will not let a smaller one grow into its trade.'
  - npcStructure.js: 'The work the big houses leave alone is the work that pays least.'
- Seen (how two pages stood beside each other):
  - "CONSTRAINT: Can only take on for the stable master's stables what the bigger houses leave alone." (npcs ({person}, first of the Merchants)), beside "Price: a quarter less. More room for animals than needed." (services (Horse boarding, Stable master))
- Seen after: another government chosen. A birth brings it too.
- Cure proposed: Where cardPlaceShown finds the first of a trade, let it take the limit from the same row as the new place, or let constraintLinesOf refuse the lines on bigger houses unless the roster holds a second house of that trade. The latter also cures the stored record.
- THE CHAIR'S WORD: This is point 1 of your second round (the limit and the want of the same row), met again. Prove it for a settlement that was changed too.
