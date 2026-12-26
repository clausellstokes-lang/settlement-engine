# Round 2: What a birth asks once and a change does not ask again

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A person's place in the order and limit are written once at birth and never read again (must)

- Rule: The place in the order, the limit and the condition behind them (structuralPosition, activeConstraint, settlementCondition) are read from rule, wealth, size, seat and crisis on the day of birth. No change asks them again, for any person already there.
- Where: src/generators/npcStructure.js :: enrichNPCsWithStructure (about l.735-806), getPrimaryCondition (l.48), settleConstraintsToRecord (l.841), settleCardPlacesToRecord (l.855). They are called only from src/generators/generateSettlementPipeline.js:227 and :236, and for a newly added person's card from src/domain/townEdit/addPerson.js:344. The step's end in src/domain/townEdit/door.js:163 (placesAnew, powerTiesAnew, powerCardsAnew, houseLinesAnew, crisisCastsAnew) does not call them.
- Members:
  - Every row of src/data/npcStructureVariants.js and of the table in src/generators/npcStructure.js, under every kind of change. Examples follow.
  - Another ruler chosen: 'Holds the seat in a place that sends out healing waters and is paid for it.' stays on the card of the one who no longer rules (npcStructureVariants.js:41), and the new ruler has no line of the seat
  - The ruler removed: the new ruler has no line of the seat either
  - A village made a town: 'Holds the seat in a small place, where most quarrels end at its door.' (npcStructureVariants.js:38, which itself needs population: small)
  - A siege taken away: 'the failing seat', 'though the seat is failing', 'the fight over the seat', while the seat is Stable
  - A monster crisis laid: the heads of the powers still speak of short money ('on less pay than before'); a fresh deal gives the troubled seat: 'Commands those under arms, and whoever holds the seat next will want them.'
  - A resource worked out: still the words of short money after the seat has fallen into a crisis of legitimacy
  - A famine laid in a hamlet: still the words of a settled place in a crisis of legitimacy
  - A city made a village: 'lean years', 'whose pay has been cut', 'now that money is short', in a village that is Comfortable
  - The road cut, or an import taken off: 'There is coin to spend', 'though the place could afford it', where prosperity is now Moderate
  - An occupation taken away: a stored limit that the record no longer admits
  - The row of the less-paid captain has no word against raids, so that a poor place born under raids can draw it too
- Seen (how two pages stood beside each other):
  - "Heads the leading crew, which has little to fear from the failing seat." (npcs ({person})), beside "GOVERNED BY: High Priest | Stable" (overview (page also: STABILITY: Stable, PUBLIC LEGITIMACY: Tolerated))
  - "Cannot pay for both the walls and the relief." (npcs ({person}, constraint)), beside "{settlement}'s accounts pay for the upkeep of its city walls and gates as surely as for grain, because the country around the village is dangerous." (defense)
  - "Holds the seat in a small place, where most quarrels end at its door. Still the priest as well." (npcs), beside "Town, population 2,200, Road, 44 years old, Forest" (overview)
  - "Holds the seat in a place that sends out healing waters and is paid for it." (npcs, card of {person} (Wharfinger, second of the Merchants)), beside "RULER: {person}" (power)
  - "Trade suffers as carts stop coming. People are afraid, and more is spent on defence." (crisis), beside "Keeps order on less pay than before, and there is more trouble to stop." (npcs ({person}; his constraint: "Cannot ask much of people whose pay has been cut."))
- Seen after: a siege taken away; a city made a village; a village made a town; another ruler chosen; a plagued land and a monster crisis laid.
- Cure proposed: In door.js, after powerTiesAnew and powerCardsAnew, take the three fields off every card its maker has not edited and whose stored line today's record no longer gives, and deal it again with the birth's own functions (enrichNPCsWithStructure, then settleConstraintsToRecord and settleCardPlacesToRecord), leaving the wants alone. The fields must be cleared first, because enrichNPCsWithStructure never takes an old line from a person who no longer qualifies. Also: the less-pay row of the Military excludes raids, siege and war.
- THE CHAIR'S WORD: Only a card whose stored line the record of today no longer gives is dealt again. Every other card stays letter for letter: one small change never rewrites the page of people. The step has a stream of its own, and no draw of a birth moves. The wants belong to the next class.

## 2. A want outlives the fact it was dealt from, and is dealt before the powers' ties are settled (must)

- Rule: A want of supply, house, tie or power is dealt from a fact and carries that fact in its intent. After a change only wants of rank and of the crisis itself are asked whether they still hold; and the step deals its new wants from the old ties between powers, before the new ties are laid.
- Where: src/domain/townEdit/placesAnew.js :: goalStands (l.136) answers yes for every family but RANK; its call of goalsAnew stands at l.181, inside placesAnew, which src/domain/townEdit/door.js:163 runs before powerTiesAnew. src/domain/townEdit/goneWords.js :: crisisWordsLeave (called from houseCrisis.js:476) deals again only wants of the CRISIS family or those that name a power that is gone. The rule that knows better is src/generators/people/goals.js :: familyCandidates (l.567).
- Members:
  - src/data/people/goalFamilies.js, POWER l.290-366, INSTITUTION l.368-445, SUPPLY l.447-540, and the short wants of TIES, after every kind of change. Examples follow.
  - Another ruler chosen: wants of power held by people of powers whose ties have moved
  - An occupation taken away: 'Beat Organized Crime the next time there is something to win for the Officials.' and 'Turn the contest with Organized Crime into a partnership...': the want is 'competitive', the tie 'corrupted'
  - A siege taken away: wants of shortage in a supplied town, the short and the long ones
  - A city made a village: wants of power and of growth
  - The church taken out: wants of power whose tie is gone
  - The road cut: a want to take over the annual fair; wants of growth
  - A siege laid: a want of growth in a besieged town (goalFamilies.js:511, 'Make the most of the good times at {house}...'), and wants of kind SUPPLY/expansion that are no longer possible
  - The birth itself: a few wants come from ties that the finished record does not have
  - The other callers that deal wants before the ties: houseRemove.js:305, gonePowers.js:129, houseKept.js:492, removePerson.js:207
- Seen (how two pages stood beside each other):
  - "WANTS: Ration what is left at the midwife's house so the work lasts until new supply arrives." (npcs ({person})), beside "Herbalism and remedies Running" (economics (Via: Apothecary district, Elder grove council, Midwife; page for the midwife's ...)
  - "WANTS: Keep the quarrel between the Artisans and the Merchants from turning into open trouble." (npcs, card of {person} (first of the Artisans)), beside "Ties between the powers (3): Merchants and Religion, Gentry and Merchants, Merchants and Military. Active conflicts (1): Officials against Gentry. The Artisans on the Merchants: "People do a job properly for them, even round the back where nobody looks."" (power)
  - "WANTS: Beat Organized Crime the next time there is something to win for the Officials." (npcs, card of {person} (first of the Officials)), beside "CONSTRAINT: Cannot move against the criminals without cutting off the payments the seat now runs on. (same card, with "HIDDEN ALLEGIANCE: answers to Organized Crime, through {person}"). Power, under CORRUPTED: "Organized Crime has bought key people in the Officials."" (npcs, power)
- Seen after: a siege taken away; another ruler chosen; an occupation taken away.
- Cure proposed: Let goalStands ask every intent (family, kind, target) of familyCandidates on the record as it stands, and run that one pass at the step's end, after powerTiesAnew. A want that is no longer a candidate is dealt again by goalsAnew. The birth asks the same once its last ties between powers are written.
- THE CHAIR'S WORD: One pass at the end of the step. A want that still holds stays letter for letter, the maker's own always. At the birth only where no later draw moves; else it is asked at the print, as src/domain/people/linesThatFit.js does.

## 3. What a line may not stand beside is asked only on the day it is dealt (must)

- Rule: Hooks, secrets, stakes and ways of dealing carry a declaration of what they need and what they exclude. It is asked when the line is dealt and by hardly any change afterwards.
- Where: src/generators/history/troubleHooksOf.js:82 :: settleTroubleHooksToRecord, called at birth (generateSettlementPipeline.js:228) and after a birth only by src/domain/townEdit/placeChange.js:67, never when a crisis, house, ruler or government changes. For persons: src/generators/people/poolMap.js:392 :: settleTitleLines, at birth and for an added person only; src/domain/people/linesThatFit.js:326 asks again only the secrets marked newlyDeclared, no way of dealing and no declared personal hook.
- Members:
  - src/data/troubleHooks.js (all rows with excludes); src/data/npcData.js NPC_FACTION_LOYALTY (declared rows from l.1507); src/data/people/titleSecretsPresentations.js TITLE_LINE_DECLARATIONS (secrets and ways of dealing). A birth lets none through; after a siege or a famine is laid, hooks, secrets and above all ways of dealing stand that their own rows refuse. Examples follow.
  - troubleHooks.js:66 the carter who offers to fetch what is short (excludes a siege and a plague)
  - troubleHooks.js 'A boat's cargo sits unloaded at the water's edge while the two sides argue over who may sell it', under a siege
  - A siege laid: 'There is a shipment in their warehouse that they never ordered, and they do not know who sent it.' (npcData.js:1505)
  - A siege laid: 'Someone has been drilling men in a field at dusk without anyone's leave.'
  - The watch taken out: 'They do not know which of their people is talking to the guard.' No guard is left
  - Secret of the coaching-inn keeper under a siege: 'Tells a band on the road which coaches carry money and when they leave'
  - Secret of the toll-keeper under a siege: 'Charges travellers more than the posted toll and keeps the difference'
  - Way of dealing of the coaching-inn keeper under a siege: 'Calls out departures and prices in the same breath. / Sells places on the coach and beds by the night'
  - Way of dealing of the harbour people under a siege: 'Names the fee for a berth, and remembers which ships pay on time.'
  - Way of dealing of the baker in a famine: 'Warm in every sense: flour on the arms, the smell of bread...'
  - Secret after the road is cut: 'Sells green planks as seasoned and the buildings made from them warp within a year'
  - An import of iron taken off: the way of dealing of the master smith, 'Quotes a price and a day without looking up. The work is good and usually late.', on the card of a person whose house stands as 'Stopped for lack of iron' (src/data/people/titleSecretsPresentations.js:123, no row in TITLE_LINE_DECLARATIONS). r2-trade writes the need (class 15 of trade.md); you ask it again after the change, so that a stopped house's keeper speaks as one
- Seen (how two pages stood beside each other):
  - "A carter offers to fetch what is short from elsewhere, if someone will pay half the price before he sets out." (plot_hooks), beside "Enemies are camped around {settlement}, and nothing comes in by road." (crisis)
- Seen after: a siege laid.
- Cure proposed: At the end of every step, of whatever kind, run settleTroubleHooksToRecord, and let linesThatFit.js ask each kept personal hook, secret and way of dealing its own row's declaration, dealing another line of the same pool where it is refused. The rule and the replacing of lines exist; only the asking is missing.
- THE CHAIR'S WORD: The same measure: only the refused line changes. src/domain/people/linesThatFit.js is also open in lane/slips-people-2026-12-25: keep your change there to one function of its own at the end of the file. The history's sentences and lasting effects belong to slips-place, which asks them at the print.

## 4. A change of government keeps the deputy's secret on the one who now rules by right (should)

- Rule: The secret, its stakes and the way of dealing belong to a trade. Where a change turns the holder of the seat from a servant of the seat into its owner, or the reverse, only the seat, its name and the title are written anew.
- Where: src/domain/townEdit/governmentChoose.js and src/domain/townEdit/rulerChoose.js write the seat (powerStructure.seat, way 'crown') and never ask src/generators/people/poolMap.js:392 :: settleTitleLines or src/domain/townEdit/wordsAnew.js :: secretsAnew. The lines stand in src/data/people/titleSecretsPresentations.js:1977-1990, 'the steward'.
- Members:
  - titleSecretsPresentations.js, the steward: 'Reports on the tenants to someone who is not the master they serve' / 'The steward would be out of the house in a day'
  - titleSecretsPresentations.js, the steward: 'Pockets part of the rents and dues and writes them down as unpaid'. An owner cannot steal her own rents
  - titleSecretsPresentations.js, the steward: 'Lets certain tenants off their dues in return for a share of their harvest'. No wrong in an owner
  - titleSecretsPresentations.js, the steward, way of dealing: 'Busy and short with anyone who is not a tenant or a master.'
  - Changes: choose-government to a crown, lordship or family seat with the same holder; choose-ruler where the steward becomes lord; occupation laid on or taken off
  - Birth as well: a village under a Lord of the Manor whose ruler is drawn from the house Lord's steward
  - The reverse: 'the lord' made a steward keeps an owner's lines, such as a want to choose the heir
- Seen (how two pages stood beside each other):
  - "SECRET: Reports on the tenants to someone who is not the master they serve." (npcs ({person}, first of the Manor)), beside "One family owns the land, and its head rules everyone who lives on it." (power)
- Seen after: another government chosen.
- Cure proposed: Give the steward's lines the need that the holder does not hold the seat in their own right (seat.way is not 'crown' for this person). At the end of a change of ruler or government, ask the seat's old and new holder for their secret and way of dealing again, through secretsAnew and settleTitleLines.
- THE CHAIR'S WORD: The steward's lines ask that the person serves the seat and does not own it. slips-place works in governmentChoose.js and rulerChoose.js too (which house the old steward keeps, and its words). Yours are the secret, its stakes and the way of dealing.

## 5. The number of people is drawn afresh when a changed town is worked again (must)

- Rule: A working after a change may only move what the change touches; what the record holds (here the number of people) must be handed in, not drawn again from the size's band.
- Where: src/domain/townEdit/houseWorking.js :: workedAnew (its hold watcher puts back land, crises, roster and lists, not the people); drawn at src/generators/steps/resolveConfig.js:101-105 (rng.randInt over the size's band unless settType is 'custom'); read by src/generators/steps/resolveStress.js:48 and src/generators/foodGenerator.js:118,244. Proven by a run: the record says 2,200, the working says 525, the food need is 1,050.
- Members:
  - a city made a village: population 380, daily need 400 pounds, which is the need of 200 people
  - src/generators/economy/viability.js:211-257 and the outlook lines 'N people live here, and there is no granary / mill / market'
  - src/generators/economy/foodBalance.js:146,469,515,562,576 (food hooks and shares by head)
  - src/generators/defenseGenerator.js:558 (strength against the number of people)
  - src/generators/factionCorrelationPass.js:67
  - src/generators/cascadePass.js:51
  - src/generators/steps/assembleSettlement.js:305
  - src/generators/steps/assembleInstitutions.js:265,372
  - src/generators/spatialGenerator.js:300
  - src/generators/narrativeText.js:181
  - src/domain/facts/foundingRowAdmits.js:186
  - Every other kind of change (crisis on or off, house added or removed, ground, import, export, ruler) in any settlement whose number of people was once changed by hand or by the Realm
- Seen (how two pages stood beside each other):
  - "525 people live here, and there is no granary." (viability), beside "Town, population 2,200, Road, 44 years old, Forest" (overview)
- Seen after: a village made a town.
- Cure proposed: In workedAnew's hold, right after resolveConfig, set the working's population (and effectiveConfig._population) from the record, as LAND is put back.
- THE CHAIR'S WORD: The record itself is wrong here and the figure is cured: every working reads the number of people that the page prints. A settlement whose number was never changed comes out to the letter as today; prove it for every kind of change.

## 6. A year of famine charged again overnight with the new gap (should)

- Rule: The stores after a change must run on from the stores before it; only the time since the change may be drawn at the new gap.
- Where: src/generators/foodGenerator.js:56 FAMINE_MONTHS_RUN = 12 and 362-367 famineStoresLeft(storageMonthsFull, deficitPct, 12): the working draws twelve months at today's gap (53 percent) instead of the 22 percent that ran before; the 3.4 months on the record become 0.1.
- Members:
  - {settlement}: 3.4 months in store before the siege, 'about three days of grain' after, on the day it begins
  - famine begun by the maker: a full granary is a year eaten on its first day
  - under a famine: a route cut, raids, a ground worked out, an import removed, a size or head count changed
  - the reverse: a siege lifted under a famine refills the granary at once
  - lines that read storageMonths: the granary lines, threats page, siege endurance
- Seen (how two pages stood beside each other):
  - "Stores: about three days of grain, and the famine is eating into them." (economics), beside "economicState.foodSecurity.storageMonths = 3.4 in the record before the change (0.1 after it)" (record before)
- Seen after: a siege laid.
- Cure proposed: In a changed working, where a famine already ran, keep the record's storageMonths (never more, never less at the moment of the change).
- THE CHAIR'S WORD: The months in store at the moment of the change are those the record holds, never more and never less. A famine that the maker lays stands in its middle, as one at birth does: leave that.

## 7. The standing before the crisis is not the standing the page printed before it (should)

- Rule: 'X before the raids' must be the word the record held before the raids, not a fresh reading of the changed town without them.
- Where: src/domain/display/prosperityInCrisis.js reads economicState.prosperityStanding, which the working after the change makes anew; the threat was raised with the crisis, the military floor rose with it (placeSettings.js), and the calm word moved from Poor to Moderate.
- Members:
  - {settlement}: 'Moderate before the raids; Poor while they last.', the record before being Poor and Poor
  - every crisis begun by the maker together with a change of threat, size, route or ground
  - facts/keep.js :: standingLabelOf, read by the money line, the PDF, the journal and the realm's register
  - the wealth lines that say what the place always is (class 1 of round-1/wealth.md is cured onto this same word, so it inherits the fault)
- Seen (how two pages stood beside each other):
  - "Moderate before the raids; Poor while they last." (economics (also overview)), beside "Record before the changes: economicState.prosperity "Poor" and prosperityStanding "Poor"; after: prosperity "Poor", prosperityStanding "Moderate"." (record before and after)
- Seen after: a plagued land and a monster crisis laid.
- Cure proposed: When a crisis begins by a change, keep the prosperity the record held just before as the standing; move it only when the change itself isn't a crisis.
- THE CHAIR'S WORD: The standing is the word the record held before the crisis began. A change that is no crisis moves it as it does today.

## 8. A new road or river, and no word that the houses of its trade are missing (should)

- Rule: A change that keeps the houses by design must tell the maker what the new state supposes and the place does not have.
- Where: src/domain/townEdit/placeChange.js: 'WHAT STAYS: the institutions'; its LEFT codes hold only the history; the origin sentence is written anew from the river (domain/display/settlementOriginProse.js).
- Members:
  - {settlement} made a river city: 'the current does most of the hauling' over four caravan and horse services, no landing or boat
  - road to port: no docks, no harbour master
  - port to road: docks and a shipyard with no sea
  - crossroads to isolated: caravan houses stay
  - isolated to crossroads: no inn, no market
  - village made a town, or city made small: houses above or below the size (see 'One thing missing')
- Seen (how two pages stood beside each other):
  - "It stands on the bank, and the current does most of the hauling." (overview (Settlement origin)), beside "Transport (4)" (services (Caravan organization, Horse change, Horse hire, Route planning) and institutions)
- Seen after: a desert city moved to a river.
- Cure proposed: One left line for the place change: the houses that the new route or size usually has and this place lacks, with the button that adds them; and the hauling line needs a landing.
- THE CHAIR'S WORD: Words only: the line that the water does the hauling needs a landing, a ferry, a boat house or docks on the record; without one take a line that says nothing of hauling. No button, and no new line in "What changes".

## 9. Houses kept in a place too small for them are not marked as the maker's choice (should)

- Rule: What the maker keeps against the size must be said as the maker's choice, as it is for a house forced at Create. The change of size keeps the houses but not that mark, so the check calls them plain warnings, which no page may print. One of them slips out on Defence because its reason holds the word 'guard'.
- Where: src/domain/townEdit/placeChange.js :: workedOver keeps the roster and marks nothing. src/generators/structuralValidator.js:429 with authoredSeverity gives 'warning' instead of 'by_design'. src/domain/display/validationOnPage.js :: byDesignItemsOf (Outlook) takes 'by_design' only. src/domain/display/defenseDisplay.js:104 and :135 (DEFENSE_VULNERABILITY_RE) lets a size warning through by a word match. The Outlook sentence already exists at src/domain/display/outlookShown.js:196: 'Usually found in a city or larger; here it stands in a village.'
- Members:
  - A city made a village: many size rows on the record, one printed ('Professional city watch is found only in a city or larger; this is a village.'), none on Outlook, against the promise in placeChange.js:7
  - The size rows are printed on Defence alone
  - The figures of the houses themselves: institutionDescVariants.js:1059 'of 50 to 100 beds'; 'Tenements house the poor'; 'The grounds inside the walls filled generations back'; 'Trades split so finely they yield gold-beaters and mirror-makers'; the gladiatorial school; the bardic college with an amphitheatre
  - src/domain/causalState.js:595-604 deriveLaborCapacity reads the number of people alone, never how many houses need hands: 380 people and 60 houses read 'Adequate'
  - A land or route made unfit by the same change (docks in a desert) is kept the same way; whether those rows also stay plain warnings I did not count
- Seen (how two pages stood beside each other):
  - "A large house for the sick poor, of 50 to 100 beds." (institutions), beside "{settlement}, village, 380 people" (header and overview (Outlook says only: "{settlement} can stand, but only while the goods ...)
- Seen after: a city made a village.
- Cure proposed: Where a change of place leaves a house above the size, mark it as the maker's own choice before the validation, as a forced house is. The rows then become 'by_design' and Outlook prints its sentence. Shut size rows out of the Defence word match. Keeping the houses is the owner's rule and stays; Outlook may name them in one list, not twenty lines.
- THE CHAIR'S WORD: Mark such a house as one that stands by its maker's choice, as a house forced at Create is; the sentence on Outlook exists. Where more than three stand, one row names them all, A to Z, and says the sentence once. What the list on Defence lets through belongs to slips-place.

## 10. A good taken off, and other pages that go on as if it still came (must)

- Rule: When an import is taken off without a substitute, its loss is told where the houses that wanted it are printed. Lines on other pages about the same houses ask the wealth, the strength or the price, and never the mark that the loss has left.
- Where: the mark is economicState.supplyMarks, read by supplyOfHouse (src/domain/display/supplyShown.js); the readers that never ask it stand under the members.
- Members (each is cured by the lane named, in its own list):
  - Defence: 'The town watch is well paid, well equipped and patrols properly.' and 'its defences are in good order', beside 'Short of weapons and armour' at the same watch (src/generators/safetyProfile.js, the guard's line; the calm line of src/data/dossierStateProse/defense.generated.js): r1-crisis, class 1 of again-crisis.md
  - Plot hooks: 'Iron costs at least double this season, and tools are being mended with scrap.' where no iron comes and the mending has stopped (src/domain/display/priceLines.js:55): slips-economy, class 2 of again-economy.md
  - Economics: 'A market trade keeps everyone at {settlement} in work.' beside a trade that has stopped, and beside 'the hands that worked there are idle or gone elsewhere' on Resources (economy.generated.js, the pool 'COMBINATION C1: a high rung on a working approach', first line): r1-wealth, class 2 of again-wealth.md
  - Economics: 'Needed, and not brought in' names stone alone, and not the iron that the forges stand still for: r1-wealth, class 3 of again-wealth.md
  - Economics: the share of a stopped trade, and imports that still list weapons and tools beside houses short of them: r2-trade, classes 1 and 17 of trade.md
  - Services: the woodcarver's spoons, bowls and toys at double for want of iron, and the carpenters' furniture at the usual price: slips-economy, class 8 of again-economy.md
  - NPCs and Institutions: what a stopped house says and how its keeper deals: r2-trade, class 15 of trade.md, and class 3 here
- Seen (how two pages stood beside each other):
  - "The town watch is well paid, well equipped and patrols properly." (defense), beside "Short of weapons and armour." (institutions (Town watch))
  - "Iron costs at least double this season, and tools are being mended with scrap." (plot_hooks), beside "Services: Horseshoeing (stopped), Repairs (stopped), Tool manufacture (stopped)" (institutions (Blacksmiths))
- Seen after: an import of iron taken off.
- Cure proposed: The lines are cured by the lanes that hold them. What belongs here is the one sweep over all pages that holds the cures together.
- THE CHAIR'S WORD: The rule stands in ORDER.md: an import taken off without a substitute is felt by everything downstream as in a siege. You write the sweep. For at least sixty births take off one import that houses live on (iron, grain, timber, wool, hides, salt, each in turn) and print every page: where a house is marked short or stopped for want of it, no line on any page says that its work goes on, that the force has its arms or that the trade keeps people in work, and no hook, scene or saying calls the good itself dear or late while none of it comes. What is made from it stays at three times the price or is not sold at all: that is the owner's rule, and it is right as it is. A page that the good does not touch stays letter for letter. A pair whose lane has not pushed yet is named in STATE and joins the sweep when you merge that lane: no red test is left behind for it.

## 11. The pages named under 'What changes' are not the pages where the words stand (should)

- Rule: After something is taken out, the right column names the pages whose words still say it. The page's name comes from a table by the top part of the record, not from the place where the line is printed. Where a part's lines print elsewhere, the maker is sent to a page that does not say it.
- Where: src/copy/townPages.js PART_PAGE, WORDS_PAGE and namedPage; src/domain/townEdit/namesStanding.js hands back only the record's top parts; src/components/townPages/heldNames.js :: namesTold prints them. The same names are read by changeSummary.js, toldWhole.js, partTold.js and ownPlaceWords.js in that folder.
- Members:
  - economicViability gives 'Outlook'; its plotHooks print on Plot hooks alone
  - prominentRelationship gives 'Relationships'; its sentence prints on Overview, under 'Notable connection'
  - every other part whose lines src/domain/dossier/plotHooks.js collects (the history, the conflicts, the people's own hooks, the crises, the traditions) stands on Plot hooks as well as on its own page
  - the rest of both tables, entry by entry: economicState, resourceAnalysis, powerStructure, conflicts, defenseProfile, availableServices, settlementReason, pressureSentence, structuralViolations, structuralSuggestions, stressors, stress, history, institutions, arrivalScene, culturalIdentity, culturalNotes, activeConditions, isolationSupport
- Seen (how two pages stood beside each other):
  - "Iron, still named on Economics, NPCs and Outlook" (the right column), beside a page Outlook that does not say iron; the line that says it stands on Plot hooks, under the small heading 'Outlook'
- Seen after: an import of iron taken off.
- Cure proposed: namesStanding hands back the part and, where a part prints on two pages, the field; one table says the real tab for each. A test walks both tables against the tabs of src/components/OutputContainer.jsx (TABS) with Plot hooks, Relationships, Crisis and Rumours, and against printed settlements: every page that is named does say the name.
- THE CHAIR'S WORD: The pages are named as the tabs are named today: the hook lines stand on Plot hooks, not on Outlook. Check every entry against the tab that really shows the part, not this one alone. Two wordings go with it, letter for letter, because readers took the part for a list of faults: the names that still stand come under the heading 'Still named' (until now W.leftAsItWas, 'What is left', shown by src/components/townPages/WhatChanges.jsx), and their line, stillNamedLine, becomes '<name>, on <pages>': 'Iron, on Economics, NPCs and Plot hooks'. ownNamesLine stays as it is and stands with them. Other lines stand under the old heading too and name nothing ('The seat of government in {settlement} is left empty.', 'The past events of {settlement} stay.', '<power>, with no members'): those keep 'What is left', so that 'Still named' is never false over a line. The tests, the Guide and any list of approved lines that names either wording follow in the same commit.
