# Round 2: Met again, and wider: for lane/slips-place-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. What a house's description needs is asked at its birth and never again (must)

- Rule: A description's declared needs must be asked again on the finished record, wherever the line is printed or a change is made.
- Where: src/data/institutionDescVariants.js:2248 DESC_VARIANT_DECLARATIONS holds needs ['watch','garrison'] for this line, read at the draw only; the re-answer at print (src/domain/display/institutionDescShown.js, DESC_VARIANT_SIBLINGS) and after a change (src/domain/townEdit/houseLinesAnew.js, DESC_LATE_SIBLINGS) ask the sibling sets, whose first member (about line 2423) lacks those needs and has no twin for a town with no watch.
- Members:
  - 41 of the 72 declared lines need a house or fact and are in no set that is asked again at print. Ten:
  - 'supplying the watch, the garrison, and the caravans' and its sister 'The watch, the garrison, and the caravans buy here.'
  - 'Supplies the watch, the garrison, and the caravans.' (the original line, no need declared at all)
  - 'The town's bread. Prices fixed by the guild.' (guild)
  - 'Every ward has its bakehouses, with weights and prices set by the guild.' (guild)
  - 'Armourers, swordsmiths, and jewellers, each in its own guild.' (guild)
  - 'Several alchemical workshops, run under a guild.' (guild)
  - 'The word arrives unsigned and moves faster than the watch.' (watch)
  - 'The festivals bring bards, jugglers, and acrobats through.' (market)
  - 'Excavated ways under walls and wards.' (walls)
  - 'Walls within walls: an outer line and an inner line' (garrison)
  - also by terrain and route: 'River barges, some running to a schedule' (river), 'Builds and mends ocean-going merchantmen.' (coast)
  - Changes: house removed, route changed, size changed
- Seen (how two pages stood beside each other):
  - "Guild bowyers and fletchers selling arrows by the sheaf, special broadheads, and composite bows to order, supplying the watch, the garrison, and the caravans." (institutions (Bowyers and fletchers)), beside "The city has no garrison and no professional watch to man its walls." (defense (Vulnerabilities, Critical))
- Seen after: watch and garrison taken out.
- Cure proposed: Copy the declared needs into the sets and give each a plain twin; let institutionDescShown re-ask every declared line, falling back to the house's plainest description.
- THE CHAIR'S WORD: r2-road writes the question in institutionDescShown for every declared need. You lay the needs, and one plain twin, for each line that supposes a house (watch, garrison, guild, market, walls). A line that supposes a land, a road or a water is r2-road's.

## 2. Stored lines that declare a condition are not asked again when a change moves that condition (must)

- Rule: The history's sentences, lasting effects, troubles' hooks and people's constraints each carry a declared condition (crisis, size, market, watch) and mostly a twin. The forge settles them on the finished record at birth. A later change moves the condition and does not settle them again. Only the change of place re-deals the troubles' hooks. Holding the past is right for what happened, not for a wording that leans on today.
- Where: src/data/historyData.js:2057-2060 (the two wordings of the Occupation), chosen at birth. src/domain/townEdit/houseCrisis.js:503 lists 'history_held' and leaves it. src/domain/townEdit/crisisTensions.js moves whole tensions but never their hooks. src/generators/history/troubleHooksOf.js:82 (settleTroubleHooksToRecord) and src/generators/npcStructure.js:841 (settleConstraintsToRecord) are the forge's settlers; only the first is called again, and only at placeChange.js:69.
- Members:
  - A refused line is left by most sieges, famines, plagues and occupations that are laid and by a size made smaller; seldom by a size made larger
  - A siege laid: 'A carter offers to fetch what is short from elsewhere, if someone will pay half the price before he sets out.' (troubleHooks.js:66 excludes the siege itself)
  - historyData.js:2058, the other way: 'The occupiers left ...' stays plain beside a new occupation
  - historyData.js:1351 'A former occupier officer has returned under a false identity' stays while a new occupation stands
  - A city made a village: 'There is still a security office here, with informants of its own', in a village (needs a town)
  - A city made a village: 'A regency council set up at the time has never been dissolved' (needs a town)
  - 'Emergency grain reserves mandated by ordinance since the shortage' stays when a famine is added, though a twin says they have not been enough
  - 'An oversight office was established to audit officials afterwards', 'Denunciation records ... remain sealed in the archive', 'Municipal borrowing now capped by a charter clause' in a place made small
  - 'A trader swears a rival is spreading rumours to drive the buyers away' and 'A family ... is moving its goods out of the place, one cart at a time' when a siege is added
  - A siege taken away: 'Somebody who sells to frightened people is making the danger out to be worse than it is' stays though the war it asks for is gone
  - an import of food and a mill taken off and the road cut, people's cards: 'There is coin to spend, but every new cost has to be argued for' beside PROSPERITY: Moderate (npcStructureVariants.js asks comfortable or better and no crisis)
  - A famine laid, people's cards: 'The council sets the dues on trade, and it hears the smaller houses too.' stays when the famine is added (its line asks for no crisis)
  - After the watch is taken out: 'Must share the coin for keeping order with the paid watch, whom people see every day.'
- Seen (how two pages stood beside each other):
  - "The last occupiers left, and when the new occupation came the people who had helped them still lived beside the people who had fought them." (history (The Occupation, 107 years ago)), beside "The crisis page: "No crisis at present." No page or event knows a second, new occupation: the six past events hold one Occupation. Record: config.stressorEdits.resolved = ["occupied"]." (crisis, history)
- Seen after: an occupation taken away.
- Cure proposed: At the one door, after every kind of change, run the forge's own settlers on the finished record: the troubles' hooks, the people's constraints, and the history's sentences and lasting effects through HISTORY_DESC_SIBLINGS, each refused line taking its twin. Skip the maker's own words, and draw nothing. The event, its year and its name stay held.
- THE CHAIR'S WORD: Yours are the history's sentences and lasting effects, asked at the print through HISTORY_DESC_SIBLINGS, so that a settlement saved before is told right too. The troubles' hooks and the people's constraints are asked again by r2-after at the end of every change. The event, its year and its name stay.

## 3. A claim true of a hundred people, kept with only the noun changed (should)

- Rule: On a change of size the noun is swapped and the claim is not asked again. A village row's line ('the one literate soul', 'the sole right to grind') supposes a village's numbers, and nothing in the line declares it.
- Where: src/domain/townEdit/placeWords.js :: tellerBetween / describe (known line, then speakTierNoun in the new noun). The lines carry no size condition in src/data/institutionDescVariants.js.
- Members:
  - institutionDescVariants.js:439 'Usually the one literate soul in the village', now 'in the town'
  - institutionalCatalog.js:964 with descWordsBritish.js:20-21 'Often the only person here who can read', and the twins at institutionDescChurchTwins.js:75
  - institutionDescVariants.js:346 and institutionDescPlain.js:53 the mill: 'the sole right to grind. Whoever keeps them tends to be the richest in the village'
  - institutionDescVariants.js:263 'for every household's beasts'
  - institutionalCatalog.js:955 Graveyard: 'everyone here can say who holds it'
  - institutionalCatalog.js:944 'at the centre of village life', still said in a town
  - Lord's steward: 'enforces manor authority over a bound village', still said in a town
  - institutionalCatalog.js:899 Cartographer: 'Few villages have one', beside a town
  - institutionDescVariants.js:310-311 'The village's one inn'; 'A lone inn' in a place grown to a town
  - The other way, in a place made small: 'Cobbler's guild ... for the townsfolk', 'No maps in the region are more accurate than the village's', 'a full set of offices beneath it'
  - Nearly every village made a town prints a line that still says village or hamlet (some only as a comparison)
- Seen (how two pages stood beside each other):
  - "Says the sacraments, takes the tithe. Usually the one literate soul in the town." (institutions), beside "Keep the accounts of the blacksmith's forge balanced, and show them to anyone who asks." (npcs)
- Seen after: a village made a town.
- Cure proposed: Where the changed size has its own row for that house, take that row's line. Where it has none, give the few lines that count people (the priest, the mill, the grave ground, the one inn) a 'tier: village or smaller' condition with a plain twin such as 'Says the sacraments and takes the tithe.'. The sibling rule already answers it at print.
- THE CHAIR'S WORD: As proposed, by the question r2-road writes.

## 4. The house and its keeper keep the old form of rule (should)

- Rule: At a birth the lord who sits here is 'the head of the Manor' and the steward's house has its own words for him. When the maker chooses another government, only the seat's name, title and line move: the old steward, now the owner, stays the keeper and member of the steward's house, and the house's words are not asked against the new way.
- Where: src/domain/townEdit/governmentChoose.js (what moves: the seat alone); src/domain/seat/changeOfRuler.js:287-297 rolesAfterTheSeat (touches the role only for npc_seat or a 'Royal seat'); src/domain/seat/houseThatFits.js houseThatGivesWay is called by the birth alone (generators/power/seatDecision.js:14)
- Members:
  - data/institutionDescVariants.js:451 'Acting for the lord, the steward takes in the rents and holds the manor's writ over the bound village.'
  - data/institutionDescVariants.js:450 'A steward in the lord's service, gathering the rents ...'
  - data/institutionDescVariants.js:75 'Placed by a lord who never visits, this officer holds official charge of the settlement.'
  - data/institutionDescVariants.js:215 'The office acts for the lord. It administers the land and takes in rent ...'
  - data/institutionDescVariants.js:756-757 'One of the lord's choosing governs ...', 'Rule falls to the lord's appointee ...'
  - data/institutionServices.js:1068-1075 'See that the lord's directives are carried out here.', 'Oversee the lord's properties, staff, and revenues.', 'Negotiate supply contracts for the lord's household.'
  - data/townOffers.js:325 'Hold fields or a plot from the lord, for rent or service.' (a lady rules)
  - the other way round: crown to steward or office with a Royal seat, council to one ruler with 'The elders of the old families settle the village's affairs between them, with no reeve or steward over them.' (institutionDescVariants.js, elder consensus)
  - choose-ruler to a power without a house of the old kind: Lord's steward, Royal seat, Merchant oligarchy and Guild consortium stay with their words (readerFace.js:424 OTHERS_HOUSES)
  - proof that the change does it: a crowned manor that is born with a steward's house never has its ruler for the keeper
- Seen (how two pages stood beside each other):
  - "Acting for the lord, the steward takes in the rents and holds the manor's writ over the bound village." (institutions (Lord's steward, Connection: {person})), beside "RULER: {person}. One family owns the land, and its head rules everyone who lives on it." (power)
- Seen after: another government chosen.
- Cure proposed: In choose-government and choose-ruler, after the seat is laid: where the way becomes a crown and the first person keeps the lord's steward house, give that person the birth's own face ('the head of the Manor', kind power) and let the house stand without a named keeper; then ask houseFits, and where the house denies the new way tell the maker so under 'left'. 'the lord' in the two service lines and the tenancy offer reads the ruler's sex.
- THE CHAIR'S WORD: The house and its keeper only: where the way becomes a crown and the first person keeps the steward's house, that person gets the birth's own face ("the head of the Manor") and the house stands without a named keeper. No new line in "What changes". r2-after asks the secret and the way of dealing of the same persons again.

## 5. The ruling power's own line is fixed by its kind, not by how it holds the seat (should)

- Rule: The ruling power's description is one sentence for each kind of power. It is never asked against the way of ruling, so a steward's rule for an owner elsewhere gets the sentence of those who rule in their own name.
- Where: src/generators/power/seatedRoster.js:40-50 HOLDER_LINES, laid at :221 and again in src/generators/power/cardsToday.js:39
- Members:
  - seatedRoster.js folk: 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.' beside governmentGrid.js:190 'The land belongs to someone who lives elsewhere, and one of the elders answers for it.' This is the plainest contradiction of the pool
  - the same beside governmentGrid.js:191-192 'The town (city) belongs to a ruler who lives elsewhere, and one of its officials runs it in the ruler's name.'
  - seatedRoster.js:41 nobility beside governmentGrid.js:89-90
  - seatedRoster.js merchants: 'The ruling class and the merchant class are the same people ...' beside governmentGrid.js:105-107 'A trading company from elsewhere owns the town, and its steward runs it for profit.'
  - seatedRoster.js religion: 'the clergy run the place as well as its worship' beside governmentGrid.js:121-122, a great temple elsewhere
  - seatedRoster.js military: 'The people who bear arms for the place also run it' beside governmentGrid.js:139-141 'An army based elsewhere owns the place'
  - seatedRoster.js mages: '... decide everything else too' beside governmentGrid.js:155-157, a mages' tower elsewhere
  - seatedRoster.js artisans: 'Craftspeople set the rules here' beside governmentGrid.js:170-172, a guild elsewhere
  - data/governmentWhyLines.js:62-69 says rightly 'A steward rules here for a lord elsewhere' on the same page
  - a change either way by choose-government: cardsToday.js lays the same line again
- Seen (how two pages stood beside each other):
  - "The people who hold land here also hold the seat; land and rents come before other business." (power (Manor)), beside "The land belongs to a lord who lives elsewhere, and a steward runs it in the lord's name." (power (Who runs this settlement))
- Seen after: a resource worked out. A birth brings it too.
- Cure proposed: One more table beside HOLDER_LINES for the way 'steward', a line for each kind ('The people who run the land for its absent lord also hold the seat; land and rents come before other business.'; folk: 'Residents trusted to run the place for an owner who lives elsewhere.'), read at the two places that lay the line. claimStanding.js:427 and ownLines.js:158 must know the new lines too.
- THE CHAIR'S WORD: Letter for letter: "The people who run the land for its absent lord also hold the seat; land and rents come before other business." and, of the folk, "Residents trusted to run the place for an owner who lives elsewhere." The others in their manner, one for each kind. slips-power is teaching claimStanding.js and ownLines.js the older words of the same table: fetch its lane first.

## 6. A danger foretold when it has already struck (should)

- Rule: A crisis brings in the general 'external threat' tension, whose text and speech were written for the time before the danger came, and no twin exists for the crisis in force.
- Where: src/generators/history/historyPolicyData.js:9-25 (STRESS_TO_TENSION: monster_pressure and wartime to external_threat); text at src/data/historyData.js:1222; brought in on a change by src/domain/townEdit/crisisTensions.js.
- Members:
  - historyData.js:1222 'There is news of approaching danger, and people disagree about what to do.' under monster_pressure
  - The same text under wartime
  - The same text under a siege when the external_threat tension stands already ({settlement} before its change)
  - src/data/voices/saidLines.js:1522 'We've agreed where we'll meet if it comes.'
  - src/data/troubleHooks.js:72-78 'A rider brings fresh news of the danger tonight...' (excluded only under a siege)
  - src/data/troubleHooks.js:72-78 'A family is packing to leave before dawn...' (same)
  - src/data/tensionCauses.js, external_threat, 'A danger is coming...' and 'Something dangerous is approaching...'
- Seen (how two pages stood beside each other):
  - "There is news of approaching danger, and people disagree about what to do." (overview and history (External threat)), beside "The beasts give {settlement} no rest between attacks, and each one costs the town something it cannot quickly replace." (defense)
- Seen after: a plagued land and a monster crisis laid.
- Cure proposed: Give external_threat a twin text per crisis in force (beasts, war, siege), as the famine has. The words exist in tensionCauses.js ('Beasts and raiders are pressing on the place, and the people cannot agree on how to answer them.'). Shut the 'if it comes' speech and hooks under these crises.
- THE CHAIR'S WORD: The words of src/data/tensionCauses.js where they fit. r1-crisis speaks for the crises themselves: only the general danger is yours.

## 7. The first good on the export list called what the place lives on (should)

- Rule: 'Lives on' must ask that the good leads the incomes.
- Where: src/data/npcStructureVariants.js:104 fills {export} with the place's first export (people/goals.js :: resourceFill) and needs only 'export good'; read by npcInteriorityRead.js:346.
- Members:
  - npcStructureVariants.js:104 'in a place that lives on what it gets for its {export}' (raw wool, beside rents 89 and iron 11)
  - npcStructureVariants.js:194 'Lives on the trade in {export}, and would be the first to feel it if that trade fell.' (of a person: may stand)
  - npcStructureVariants.js:41 'in a place that sends out {export} and is paid for it.' (true of any export)
  - npcStructureVariants.js:73 'Heads the leading house in a trade that sends {export} out of the place.' (true of any export)
  - again near class 5 of round-1/place.md (a trade taken for the town's life by its mere name)
- Seen (how two pages stood beside each other):
  - "Holds the seat while money is short, in a place that lives on what it gets for its raw wool." (npcs ({person})), beside "Agricultural rents Payments in kind or coin from tenant farmers. 89" (economics (the only other income: Iron and metalwork, 11))
- Seen after: a resource worked out. A birth brings it too.
- Cure proposed: Fill the slot of :104 only with an export whose income row leads; else 'in a place that sells {export}'.
- THE CHAIR'S WORD: As proposed. Asked of the printed incomes.

## 8. The generator's reason printed as a weakness of the place (small)

- Rule: A rule's 'reason', written to explain why one house requires another, is joined to the size warning. It then reaches the Vulnerabilities list because a word in it matches a pattern, not because it is about this place's defence.
- Where: src/data/spatialData.js:96 (reason), joined in src/generators/structuralValidator.js (GATE_FEATURES loop, about :412), let through by src/domain/display/defenseDisplay.js:104 DEFENSE_VULNERABILITY_RE, printed at src/components/new/tabs/DefenseTab.jsx:541.
- Members:
  - spatialData.js:96 'Hundreds of professional guards grow out of a smaller force.'
  - spatialData.js, gates, 'Gates go in a wall...'
  - spatialData.js, citadel, 'The inner fortress needs outer defences around it.'
  - spatialData.js, garrison, 'A garrison provides its own quarters and replaces the citizen militia.'
  - spatialData.js, navy, 'A river militia is not a navy.'
  - spatialData.js, multiple garrisons, 'Only a city has the people and the money for several garrisons.'
  - spatialData.js, mercenary quarter, '...needs a military presence and a constant demand for hired swords'
- Seen (how two pages stood beside each other):
  - "Hundreds of professional guards grow out of a smaller force." (defense (Vulnerabilities, Warning)), beside "Full-time keepers of order, about one for every hundred people in the village." (defense (Local forces))
- Seen after: a city made a village.
- Cure proposed: Choose the rows for Vulnerabilities by the house's kind and the kind of violation, not by words in the text, and end a size warning after its own first sentence.
- THE CHAIR'S WORD: The rows are chosen by the kind of house and of violation. r2-after marks the houses that a change of size leaves above it as the maker's choice.
