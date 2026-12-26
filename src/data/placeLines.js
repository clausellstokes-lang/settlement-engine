/**
 * data/placeLines.js: LINES THAT PRESUMED MORE THAN THE PLACE HOLDS (the slips of 2026-12-25, docs/chair/2026-12-25/slips/place.md): a
 * size word of a larger place, a choice left open ("the lord or municipality"), a house's service that denies the house. Each row is a
 * fragment as its writer stores it and its declared set, in the shape of `domain/display/churchLinesElsewhere.js :: PhraseTwin`: the line
 * with what it needs, then its twin. That leaf's one door, `churchLineShown`, reads them for a town of every culture, before the culture's
 * own words. Each fragment is the whole clause its writer stores, so that a maker's own sentence is never mistaken for one.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/placeLines.test.js
 */
/** A fragment, and the one line that every place prints for it. @param {RegExp} re @param {string} text */
const said = (re, text) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text })]) });
/** A fragment, its line where the record bears it, and its twin elsewhere. @param {RegExp} re @param {string} text @param {ReadonlyArray<string>} needs @param {string} twin */
const where = (re, text, needs, twin) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text, needs: Object.freeze([...needs]) }), Object.freeze({ text: twin, twinOf: text })]) });

/** A fragment, its line where the record does not hold a thing, and its twin where it does. @param {RegExp} re @param {string} text @param {ReadonlyArray<string>} excludes @param {string} twin */
const unless = (re, text, excludes, twin) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text, excludes: Object.freeze([...excludes]) }), Object.freeze({ text: twin, twinOf: text })]) });

/** @type {ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>} */
export const PLACE_LINES = Object.freeze([
  // the hooks of the history (data/historyData.js)
  said(/\b([Aa]) creditor's agent is in town, finding out what there is to seize\b/g, '$1 creditor\'s agent is here, finding out what there is to seize'),
  said(/\b([Aa]) confession was extracted from a scapegoat; the real arsonist still lives in town\b/g, '$1 confession was extracted from a scapegoat; the real arsonist still lives here'),
  // an act of law wants the court, the gaol or the bench that would do it (round 1 of 2026-12-25, place.md class 1), the later forms of historyBesideItself.js with them
  where(/\b([Aa])n innocent person has been identified as a spy and is about to be executed\b/g, '$1n innocent person has been identified as a spy and is about to be executed', ['court or gaol'], '$1n innocent person has been named as a spy, and there are people who mean to kill them for it'),
  where(/\b([Aa])n innocent person was taken for a spy and executed\b/g, '$1n innocent person was taken for a spy and executed', ['court or gaol'], '$1n innocent person was taken for a spy and killed for it'),
  where(/\b([Aa]) forged document is about to be introduced as evidence; someone knows it's fake\b/g, "$1 forged document is about to be introduced as evidence; someone knows it's fake", ['court sits'], '$1 forged document is about to be shown to settle the matter; someone knows that it is forged'),
  where(/\b([Aa]) forged document was used as evidence, and someone knew it was forged\b/g, '$1 forged document was used as evidence, and someone knew it was forged', ['court sits'], '$1 forged document was shown to settle the matter, and someone knew it was forged'),
  where(/\b([Tt])he evidence that convicted the heretic was fabricated\b/g, '$1he evidence that convicted the heretic was fabricated', ['court sits'], '$1he charge against the heretic was made up'),
  where(/\b([Tt])he evidence against the accused is fabricated, and a witness\b/g, '$1he evidence against the accused is fabricated, and a witness', ['court sits'], '$1he charge against the accused is made up, and a witness'),
  where(/\b([Aa]) relic held as evidence against the accused has gone missing\b/g, '$1 relic held as evidence against the accused has gone missing', ['court sits'], '$1 relic that speaks against the accused has gone missing'),
  where(/\bThey could be put on trial, and the merchants have been keeping records\b/g, 'They could be put on trial, and the merchants have been keeping records', ['court sits'], 'They could be driven out, and the merchants have been keeping records'),
  // THE WATER BY ITS KIND (round 1, place.md class 9): a ferry and a boatyard stand at any port, and only a river is called one
  where(/\bTalks about the river and the people who (cross it; knows who comes and goes|have crossed it)\./g, 'Talks about the river and the people who $1.', ['river'], 'Talks about the water and the people who $1.'),
  where(/\band told the family it was the river\b/g, 'and told the family it was the river', ['river'], 'and told the family it was the sea'),
  where(/\bHas a story for every lock and landing on the river\./g, 'Has a story for every lock and landing on the river.', ['river'], 'Has a story for every landing along the coast.'),
  where(/\bWeathered and loud, with a river voice and an eye on the current\./g, 'Weathered and loud, with a river voice and an eye on the current.', ['river'], 'Weathered and loud, with an eye on the water.'),
  where(/\bCheerful and full of river gossip, with a pipe always going\./g, 'Cheerful and full of river gossip, with a pipe always going.', ['river'], 'Cheerful and full of gossip, with a pipe always going.'),
  // THE TAVERNS (class 11): an inn is no tavern, and a choice of taverns wants more than one
  where(/^Ask at the right tavern, and someone will move goods for you without questions\.$/g, 'Ask at the right tavern, and someone will move goods for you without questions.', ['several taverns'], 'Ask around, but not loudly. Someone here will move goods without questions.'),
  where(/'s people know which taverns ([^.]+?) uses\./g, "'s people know which taverns $1 uses.", ['several taverns'], "'s people know where $1 goes of an evening."),
  where(/\bpasses on what the taverns are saying\b/g, 'passes on what the taverns are saying', ['several taverns'], 'passes on what people are saying'),
  where(/\b(Brews ale and beer (?:on a|at) commercial scale|Ale and beer, brewed in bulk) for the taverns\b/g, '$1 for the taverns', ['several taverns'], '$1 to be drunk here'),
  where(/\b([Ss]uppl(?:ies|ying)) the (\w+)'s taverns\b/g, "$1 the $2's taverns", ['several taverns'], '$1 the $2'),
  where(/\bIt keeps the taverns stocked, and\b/g, 'It keeps the taverns stocked, and', ['several taverns'], 'It keeps the place in ale, and'),
  where(/\bBulk ale for taverns and households\./g, 'Bulk ale for taverns and households.', ['several taverns'], 'Ale by the barrel, for the households here.'),
  where(/^Supply to taverns and inns, by contract\.$/g, 'Supply to taverns and inns, by contract.', ['several taverns'], 'Wine by the barrel, supplied by contract.'),
  where(/^Bulk purchase by taverns, institutions, and inland traders\.$/g, 'Bulk purchase by taverns, institutions, and inland traders.', ['several taverns'], 'Bulk purchase by households and institutions.'),
  where(/^Bulk supply to alehouses\. Priced by barrel\.$/g, 'Bulk supply to alehouses. Priced by barrel.', ['several taverns'], 'Ale by the barrel, for households laying in a stock. Priced by barrel.'),
  said(/^Most taverns have a bed or some floor to sleep on\.$/g, 'A bed for the night, or some floor to sleep on.'),
  // THE WORK AND NOT THE USUAL HOUSE (class 10)
  said(/^A room let in a private house, by the night or the week\.$/g, 'A room by the night or the week.'),
  said(/^Raw salt from evaporation, boiling, or mining, for keeping food\.$/g, 'Raw salt, for keeping food.'),
  // ONE NEIGHBOUR, ONE DISTANCE (class 13): cut off from every route, the nearest village is a long walk
  unless(/^Services mean a walk of a few miles to the (.+?)\.$/g, 'Services mean a walk of a few miles to the $1.', ['route: isolated'], 'Services mean the long walk to the $1.'),
  unless(/^A walk of a few miles to the (.+?) for (.+?)\.$/g, 'A walk of a few miles to the $1 for $2.', ['route: isolated'], 'A long walk to the $1 for $2.'),
  unless(/^The nearest (.+?) is the ((?:next )?village)'s, (?:a walk of a few miles away for services|usually a few miles off)\.$/g, "The nearest $1 is the $2's, a few miles off.", ['route: isolated'], "The nearest $1 is the $2's, a long walk away."),
  unless(/^Services mean the walk to the (.+?), usually a few miles off\.$/g, 'Services mean the walk to the $1, usually a few miles off.', ['route: isolated'], 'Services mean the long walk to the $1.'),
  unless(/^None of its own; the ((?:next )?village)'s lies usually a few miles away\.$/g, "None of its own; the $1's lies usually a few miles away.", ['route: isolated'], "None of its own; the $1's is a long walk away."),
  unless(/\bthe faithful walk a few miles to the nearest village for the rites\b/g, 'the faithful walk a few miles to the nearest village for the rites', ['route: isolated'], 'the faithful make the long walk to the nearest village for the rites'),
  // WHERE NO TIMBER IS CUT (class 16): the fire's quarrel and the houses name no wood the land has not
  where(/\bargue about who may build in timber and thatch, who keeps watch at night and who pays for it\b/g, 'argue about who may build in timber and thatch, who keeps watch at night and who pays for it', ['timber at hand'], 'argue about how close the houses may stand, who keeps watch at night and who pays for it'),
  where(/^Those who want timber and thatch forbidden$/g, 'Those who want timber and thatch forbidden', ['timber at hand'], 'Those who want the houses set further apart'),
  where(/^Households who cannot afford to build in anything else$/g, 'Households who cannot afford to build in anything else', ['timber at hand'], 'Households who cannot afford to rebuild'),
  where(/\b([Aa]) rule against thatch is being pressed by one household, and it would ruin exactly its rivals\b/g, '$1 rule against thatch is being pressed by one household, and it would ruin exactly its rivals', ['timber at hand'], '$1 rule on how close the houses may stand is being pressed by one household, and it would ruin exactly its rivals'),
  // THE TIE OF THE MERCHANTS AND THE CRAFTS (class 2): who sets the prices is another page's (generators/factionDynamics.js)
  said(/\b(buys?) the materials, (sets?) the prices and (sells?) the goods\b/g, '$1 the materials and $3 the goods'),
  // the services (data/institutionServices.js)
  said(/^House colours, guild uniforms, city watch livery\.$/g, 'House colours, guild uniforms, livery for the watch.'),
  said(/^Issue letters of credit honoured at affiliated guilds in other cities\.$/g, 'Issue letters of credit honoured at affiliated guilds elsewhere.'),
  said(/^Several congregations, each with its own district or community\.$/g, 'Several congregations, each with a house of its own.'),
  where(/^Toll collected on goods sold\. A share goes to the lord or municipality\.$/g, 'Toll collected on goods sold. A share goes to the lord.', ['ruler: lord'], 'Toll collected on goods sold. A share goes to those who govern.'),
  said(/^Holds the customary law of the village\.?$/g, 'Holds the customary law of the place.'),
  // the size after a change (round 2 of 2026-12-25, road.md class 3): a district, a ward and what is city-wide belong to a town at the least
  where(/^Several gangs, each running protection in its own district\.$/g, 'Several gangs, each running protection in its own district.', ['tier: ≥ town'], 'Several gangs, each running protection on its own ground.'),
  where(/^A military presence in several districts\.$/g, 'A military presence in several districts.', ['tier: ≥ town'], 'Soldiers are posted in several places.'),
  where(/^Each district has its own market square for what people there need\.$/g, 'Each district has its own market square for what people there need.', ['tier: ≥ town'], 'Several market squares, where people buy what they need.'),
  where(/^Monastic schools that teach reading and other basics in several districts\.$/g, 'Monastic schools that teach reading and other basics in several districts.', ['tier: ≥ town'], 'Monastic schools that teach reading and other basics.'),
  said(/^Short-distance carrying within a town or at a port\.$/g, 'Loads carried over a short distance.'),
  where(/^Write letters for illiterate villagers\.$/g, 'Write letters for illiterate villagers.', ['tier: = village'], 'Write letters for people who cannot write.'),
  where(/^They know who goes where in their district, and will sell it\.$/g, 'They know who goes where in their district, and will sell it.', ['tier: ≥ town'], 'They know who goes where, and will sell it.'),
  where(/^Run the pickpockets, burglars, and robbers of the district\.$/g, 'Run the pickpockets, burglars, and robbers of the district.', ['tier: ≥ town'], 'Run the pickpockets, burglars, and robbers here.'),
  where(/^Access to district libraries and other places of study\.$/g, 'Access to district libraries and other places of study.', ['tier: ≥ town'], 'Access to libraries and other places of study.'),
  where(/^Rare medicines and treatments, found by asking round the whole district\.$/g, 'Rare medicines and treatments, found by asking round the whole district.', ['tier: ≥ town'], 'Rare medicines and treatments, found by asking round.'),
  where(/^Interment in the ground the ward is assigned to, reached by the burial roads\.$/g, 'Interment in the ground the ward is assigned to, reached by the burial roads.', ['tier: ≥ town'], 'Last rites, and a place in one of the grounds here.'),
  where(/^Runs the offices, wards, and officers of the (\w+)\.?$/g, 'Runs the offices, wards, and officers here.', ['tier: ≥ town'], 'Runs the offices and officers here.'),
  where(/^The congregations settle feast days and city-wide observances between them\.$/g, 'The congregations settle feast days and city-wide observances between them.', ['tier: ≥ city'], 'The congregations settle feast days and shared observances between them.'),
  said(/^Transport foot travellers and small goods across the (river|water)\.$/g, 'Carts, beasts and walkers taken across the $1.'),
  said(/^Mules, donkeys, and oxen for sale, to pull or to carry\.$/g, 'Mules, donkeys, and draught horses for sale, to pull or to carry.'),
  // THE RULER'S OWN LINE where a steward rules for an owner elsewhere (round 2, again-place.md class 5; the first and the last are the chair's words)
  unless(/\bThe people who hold land here also hold the seat; land and rents come before other business\./g, 'The people who hold land here also hold the seat; land and rents come before other business.', ['a steward rules'], 'The people who run the land for its absent lord also hold the seat; land and rents come before other business.'),
  unless(/\bThe ruling class and the merchant class are the same people; commercial decisions are political decisions and civic access is purchased\./g, 'The ruling class and the merchant class are the same people; commercial decisions are political decisions and civic access is purchased.', ['a steward rules'], 'The merchants here run the place for a trading company based elsewhere; trade comes before other business.'),
  unless(/\bReligious law is the law here; the clergy run the place as well as its worship, and the faith decides what is allowed\./g, 'Religious law is the law here; the clergy run the place as well as its worship, and the faith decides what is allowed.', ['a steward rules'], 'The clergy here run the place for a great temple elsewhere, and the faith decides what is allowed.'),
  unless(/\bThe people who bear arms for the place also run it, so its defence comes first\./g, 'The people who bear arms for the place also run it, so its defence comes first.', ['a steward rules'], 'The people who bear arms here run the place for an army based elsewhere, so its defence comes first.'),
  unless(/\bThe few who can work magic, which everyone here needs, decide everything else too\./g, 'The few who can work magic, which everyone here needs, decide everything else too.', ['a steward rules'], 'The few here who can work magic run the place for a mages\' tower elsewhere, and decide everything else too.'),
  unless(/\bCraftspeople set the rules here, and prices, standards and apprenticeships come before other business\./g, 'Craftspeople set the rules here, and prices, standards and apprenticeships come before other business.', ['a steward rules'], 'Craftspeople run the place for a guild elsewhere; prices, standards and apprenticeships come before other business.'),
  unless(/\bThe same people who run the black market decide what is allowed outside it\./g, 'The same people who run the black market decide what is allowed outside it.', ['a steward rules'], 'The people who run the black market also run the place for an owner who lives elsewhere.'),
  unless(/\bOrdinary residents trusted with the common business; they rule for no lord, guild or temple\./g, 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.', ['a steward rules'], 'Residents trusted to run the place for an owner who lives elsewhere.'),
  // the houses (data/institutionDescVariants.js)
  where(/\bspoken for generations ahead, and everyone here can say who holds it\./g, 'spoken for generations ahead, and everyone here can say who holds it.', ['tier: ≤ village'], 'spoken for generations ahead, and the book says who holds it.'), // round 2, again-place.md class 3
  said(/(?<=stopped\. )Run by royal or municipal officials\./g, 'Sworn officials run it.'), // class 12: the two lines of a siege
  said(/\bRoyal or municipal officers run it, and while the siege lasts\b/g, 'Sworn officials run it, and while the siege lasts'),
  said(/(\w+)\. (?:Few \w+ have one|Uncommon enough that most \w+ lack one|Any settlement on a road needs one|A thorpe? could not pay for one, but a village near deposits can)\./g, '$1.'), // what other places have is no word on this one
  said(/\bAny desert settlement on a caravan route does most of its trade in one\./g, 'The merchants do their trade in its yard.'),
  said(/\bfrom which the (\w+) or the state is ruled\b/g, 'from which the $1 is ruled'), // round 1, place.md class 12: this place's own, no "or" left open
  said(/^Where the (\w+) or the state governs from:/g, 'The $1 is governed from here:'),
  said(/\b(Levies charged on (?:all )?trade in and out(?: by road(?: or harbour)?)?), collected by officials of crown or town\b/g, '$1, collected by sworn officials'),
  said(/\bLevies charged on all trade in and out by road or harbour\b/g, 'Levies charged on all trade in and out by water or by road'), // round 2 of 2026-12-25, road.md class 2
  said(/\bA guild of shoemakers turning out boots, shoes, and sandals for the townsfolk\b/g, 'A guild of shoemakers turning out boots, shoes, and sandals for the people here'),
  // the circle that keeps the grove, in a culture whose word for it is another (institutionDescPlain.js has the druids' own): what other circles do is no word on this one
  said(/\bThey keep the seasons in order, treat with wild things when they trouble men, and know which streams run clean\. Most at home in forest or in isolation, they still adapt\. Some tend gardens in the \w+, or groves hidden within it\./g, 'They treat with wild creatures when these trouble people, and know which streams run clean.'),
  said(/\bThey order the seasons, mediate quarrels with wild creatures, and know the clean streams from the foul\. They prefer forests and remote places, but a few keep gardens or hidden groves in cities\./g, 'They mediate quarrels with wild creatures, and know the clean streams from the foul.'),
  said(/\bThey regulate the seasons, mediate disputes with wild creatures, and know which streams run clean\. Most are found in forested or isolated settlements, though some tend \w+ gardens, or keep a hidden grove among the houses\./g, 'They mediate disputes with wild creatures, and know which streams run clean.'),
  // the income, the ties between the powers, the scenes (generators/economy/incomeLineSiblings.js, generators/factionDynamics.js, data/arrivalProse.js, data/narrativeData.js)
  where(/\bDuties on goods sold in each district\b/g, 'Duties on goods sold in each district', ['tier: ≥ town'], 'Duties on goods sold in each market square'),
  said(/\bCoal is dug here and sold to other towns, so what it earns depends on the trade route\b/g, 'Coal is dug here and sold elsewhere, so what it earns depends on the trade route'),
  said(/\bknows the streets and the people better\. Those who go into hiding come back\b/g, 'knows the place and its people better. Those who go into hiding come back'),
  said(/\bHerders are showing their animals to townsfolk at the edge of the settlement\b/g, 'Herders are showing their animals to buyers at the edge of the settlement'),
  where(/\bthe business of governing has moved to two different taverns at opposite ends of town\. People notice which one you drink in\./g,
    'the business of governing has moved to two different taverns, far apart. People notice which one you drink in.', ['tier: ≥ town'], 'the business of governing has moved to two different houses. People notice which one you visit.'),
  said(/\bpolishes its brass plate every day, and everything else in town is working to pay for it\b/g, 'polishes its brass plate every day, and everything else here is working to pay for it'),
  where(/\bOne broad street leads up through the middle to the hall\b/g, 'One broad street leads up through the middle to the hall', ['tier: ≥ village'], 'One broad path leads up through the middle'),
  // HOW MANY SMITHIES (round 2 of 2026-12-25, road.md class 4): a stored arrival whose houses were counted by the size of the place
  where(/\bHammering from the forges carries\b/g, 'Hammering from the forges carries', ['several smithies'], 'Hammering from the forge carries'),
  where(/\bThe forges of ([^.]+?) are short of iron or charcoal, and quiet\b/g, 'The forges of $1 are short of iron or charcoal, and quiet', ['several smithies'], 'The forge at $1 is short of iron or charcoal, and quiet'),
  where(/\band the anvils ring all day long\b/g, 'and the anvils ring all day long', ['several smithies'], 'and the anvil rings all day long'),
  where(/\band the anvils ring now and then\b/g, 'and the anvils ring now and then', ['several smithies'], 'and the anvil rings now and then'),
  where(/\bA smithy can be heard at work down most of the lanes of\b/g, 'A smithy can be heard at work down most of the lanes of', ['several smithies'], 'The smithy can be heard at work all over'),
  where(/\bThe smithies of ([^.]+?) are quieter than they ought to be\b/g, 'The smithies of $1 are quieter than they ought to be', ['several smithies'], 'The smithy at $1 is quieter than it ought to be'),
  where(/\bThe forges of ([^.]+?) are cold: there is no iron\b/g, 'The forges of $1 are cold: there is no iron', ['several smithies'], 'The forge at $1 is cold: there is no iron'),
  where(/\bEvery forge you pass is making something meant for a war\b/g, 'Every forge you pass is making something meant for a war', ['several smithies'], 'The forge is making something meant for a war'),
  where(/\bSoot from the forges has darkened the house fronts of ([^.]+?) nearest the smithies\./g, 'Soot from the forges has darkened the house fronts of $1 nearest the smithies.', ['several smithies'], '$1 has one smithy, and its front is dark with soot.'),
  where(/\bYears of cinders from the forges are trodden into the lanes outside their doors\./g, 'Years of cinders from the forges are trodden into the lanes outside their doors.', ['several smithies'], 'Years of cinders from the smithy are trodden into the lane outside its door.'),
  unless(/(^|[.!?] )([^.!?]+?) has one smithy, and its front is dark with soot\./g, '$1$2 has one smithy, and its front is dark with soot.', ['several smithies'], '$1Soot from the forges has darkened the house fronts of $2 nearest the smithies.'),
  unless(/\bYears of cinders from the smithy are trodden into the lane outside its door\./g, 'Years of cinders from the smithy are trodden into the lane outside its door.', ['several smithies'], 'Years of cinders from the forges are trodden into the lanes outside their doors.'),
  unless(/\blie in a pile behind the smithy, waiting to go back\b/g, 'lie in a pile behind the smithy, waiting to go back', ['several smithies'], 'lie in a pile behind a smithy, waiting to go back'),
  where(/\bCarts of grain rattle off towards the mills\b/g, 'Carts of grain rattle off towards the mills', ['several mills'], 'Carts of grain rattle off towards the mill'),
  // five houses have no lanes and courts (round 1, place.md class 14): the culture's sight in a thorp or a hamlet (data/cultureProfiles.js :: CULTURE_LINE_SIBLINGS)
  where(/\bCovered lanes run between the houses, through shaded gateways\b/g, 'Covered lanes run between the houses, through shaded gateways', ['tier: ≥ village'], 'A shaded gateway leads into the yard between the houses'),
  where(/\bcovered lanes run between the houses, through shaded gateways\b/g, 'covered lanes run between the houses, through shaded gateways', ['tier: ≥ village'], 'a shaded gateway leads into the yard between the houses'),
  where(/\bGates and low walls divide the planted courts from the lane\b/g, 'Gates and low walls divide the planted courts from the lane', ['tier: ≥ village'], 'A low wall and a gate close off the yard before the houses'),
  where(/\bgates and low walls divide the planted courts from the lane\b/g, 'gates and low walls divide the planted courts from the lane', ['tier: ≥ village'], 'a low wall and a gate close off the yard before the houses'),
  where(/\bTiled houses with closed yards stand close together\b/g, 'Tiled houses with closed yards stand close together', ['tier: ≥ village'], 'A few houses with closed yards stand close together'),
  where(/\btiled houses with closed yards stand close together\b/g, 'tiled houses with closed yards stand close together', ['tier: ≥ village'], 'a few houses with closed yards stand close together'),
  where(/\bStone and plaster houses with whitewashed courts stand close together\b/g, 'Stone and plaster houses with whitewashed courts stand close together', ['tier: ≥ village'], 'A few whitewashed houses stand close together'),
  where(/\bstone and plaster houses with whitewashed courts stand close together\b/g, 'stone and plaster houses with whitewashed courts stand close together', ['tier: ≥ village'], 'a few whitewashed houses stand close together'),
  where(/\bA straight lane runs between the houses to the oldest courtyard\b/g, 'A straight lane runs between the houses to the oldest courtyard', ['tier: ≥ village'], 'A straight path runs between the houses to the oldest one'),
  where(/\ba straight lane runs between the houses to the oldest courtyard\b/g, 'a straight lane runs between the houses to the oldest courtyard', ['tier: ≥ village'], 'a straight path runs between the houses to the oldest one'),
  where(/\bThe houses are grouped round shared wells and water channels\b/g, 'The houses are grouped round shared wells and water channels', ['tier: ≥ village'], 'The few houses stand round a shared well'),
  where(/\bthe houses are grouped round shared wells and water channels\b/g, 'the houses are grouped round shared wells and water channels', ['tier: ≥ village'], 'the few houses stand round a shared well'),
  where(/\bA raised path and a water channel run between the house compounds\b/g, 'A raised path and a water channel run between the house compounds', ['tier: ≥ village'], 'A raised path runs from one house to the next'),
  where(/\ba raised path and a water channel run between the house compounds\b/g, 'a raised path and a water channel run between the house compounds', ['tier: ≥ village'], 'a raised path runs from one house to the next'),
  where(/\bPlastered house platforms face one another across a swept open yard\b/g, 'Plastered house platforms face one another across a swept open yard', ['tier: ≥ village'], 'A few houses face one another across a swept yard'),
  where(/\bplastered house platforms face one another across a swept open yard\b/g, 'plastered house platforms face one another across a swept open yard', ['tier: ≥ village'], 'a few houses face one another across a swept yard'),
  where(/\bLatticed [w]indows look out on the lane between the houses\b/g, 'Latticed windows look out on the lane between the houses', ['tier: ≥ village'], 'A latticed window looks out on the yard between the houses'),
  where(/\blatticed [w]indows look out on the lane between the houses\b/g, 'latticed windows look out on the lane between the houses', ['tier: ≥ village'], 'a latticed window looks out on the yard between the houses'),
  where(/\bPainted gables and fenced garden plots face the lane\b/g, 'Painted gables and fenced garden plots face the lane', ['tier: ≥ village'], 'Fenced garden plots lie between the houses'),
  where(/\bpainted gables and fenced garden plots face the lane\b/g, 'painted gables and fenced garden plots face the lane', ['tier: ≥ village'], 'fenced garden plots lie between the houses'),
  // the Celtic roundhouses stand to the size of a village (data/houseNamesByCulture.js): old foundations belong to a town
  where(/\bOld round foundations and earth banks still show between the newer halls\b/g, 'Old round foundations and earth banks still show between the newer halls', ['tier: ≥ town'], 'Old earth banks still show between the houses'),
  where(/\bold round foundations and earth banks still show between the newer halls\b/g, 'old round foundations and earth banks still show between the newer halls', ['tier: ≥ town'], 'old earth banks still show between the houses'),
  // ROUND 3 OF 2026-12-26, lands (docs/chair/2026-12-26/round-3/lands.md). Class 5: a ship is robbed, and a boat fishes, only where one lands
  where(/\bbuying stolen ship's stores at night\b/g, 'buying stolen ship\'s stores at night', ['goods by water'], 'buying stolen goods at night'),
  where(/\bknows what every ship and household in the area has been buying\b/g, 'knows what every ship and household in the area has been buying', ['goods by water'], 'knows what every household in the area has been buying'),
  where(/\bBuys fish from boats that fished where they are forbidden to, and never asks where the catch came from\b/g, 'Buys fish from boats that fished where they are forbidden to, and never asks where the catch came from', ['navigable'], 'Buys fish at the back door, and never asks where it came from'),
  where(/\bKeeps the best fishing waters for their own family's boats by telling the others they are fished out\b/g, 'Keeps the best fishing waters for their own family\'s boats by telling the others they are fished out', ['navigable'], 'Keeps the best of what comes in for their own family by telling the others that there was none'),
  where(/\bThe timber rafts are a month late\b/g, 'The timber rafts are a month late', ['goods by water'], 'The timber carts are a month late'),
  // class 6: no stream runs in a desert, and no wood grows there
  unless(/\bPours the dye vats into the stream at night, and the water downstream runs red and blue\b/g, 'Pours the dye vats into the stream at night, and the water downstream runs red and blue', ['terrain: desert'], 'Pours the dye vats out on open ground at night, and the ground there has turned red and blue'),
  unless(/\bLets the tanning pits drain into the stream, and the water below has turned\b/g, 'Lets the tanning pits drain into the stream, and the water below has turned', ['terrain: desert'], 'Lets the tanning pits drain where they should not, and the ground there has turned foul'),
  unless(/\bTalks about the trade, but not about the workers or the stream\./g, 'Talks about the trade, but not about the workers or the stream.', ['terrain: desert'], 'Talks about the trade, but not about the workers.'),
  unless(/\bEasy to talk to, mostly about the woods and where the hunting has been best\./g, 'Easy to talk to, mostly about the woods and where the hunting has been best.', ['terrain: desert'], 'Easy to talk to, mostly about where the hunting has been best.'),
  unless(/, often with water power, so that it lasts\b/g, ', often with water power, so that it lasts', ['terrain: desert'], ' so that it lasts'),
  unless(/ here, often by water power, and comes out hard-wearing\b/g, ' here, often by water power, and comes out hard-wearing', ['terrain: desert'], ' here, and comes out hard-wearing'),
  unless(/, often by water power, so that it wears well\b/g, ', often by water power, so that it wears well', ['terrain: desert'], ' so that it wears well'),
  unless(/\bLocal forest is managed so that it can be felled every year\b/g, 'Local forest is managed so that it can be felled every year', ['terrain: desert'], 'The woodland here is managed so that it can be felled every year'),
  unless(/\bEmpties the tannery's waste into the stream after dark\b/g, 'Empties the tannery\'s waste into the stream after dark', ['terrain: desert'], 'Empties the tannery\'s waste on open ground after dark'),
  unless(/\bpoison the stream below the smelter\b/g, 'poison the stream below the smelter', ['terrain: desert'], 'poison the ground below the smelter'),
  unless(/\bThe families and fishermen downstream can all see where it comes from\b/g, 'The families and fishermen downstream can all see where it comes from', ['terrain: desert'], 'Everybody who passes can see where it comes from'),
  unless(/\bAnimals have sickened downstream, and their owners would not wait for the law\b/g, 'Animals have sickened downstream, and their owners would not wait for the law', ['terrain: desert'], 'Animals have sickened nearby, and their owners would not wait for the law'),
  unless(/\bThe farmers downstream would want paying for their dead animals\b/g, 'The farmers downstream would want paying for their dead animals', ['terrain: desert'], 'The people nearby would want paying for their dead animals'),
  unless(/\bFamilies downstream have lost animals to it\b/g, 'Families downstream have lost animals to it', ['terrain: desert'], 'Families nearby have lost animals to it'),
  unless(/\bby water power or with oxen\b/g, 'by water power or with oxen', ['terrain: desert'], 'with oxen'),
  unless(/\bdriven by water or ox,/g, 'driven by water or ox,', ['terrain: desert'], 'driven by oxen,'),
  unless(/\bWater or ox power turns\b/g, 'Water or ox power turns', ['terrain: desert'], 'Ox power turns'),
  unless(/\bPowered by water or ox\b/g, 'Powered by water or ox', ['terrain: desert'], 'Powered by oxen'),
  unless(/\bWater or oxen drive the saw\b/g, 'Water or oxen drive the saw', ['terrain: desert'], 'Oxen drive the saw'),
  unless(/\bPlanks cut by water power at one of the larger mills\./g, 'Planks cut by water power at one of the larger mills.', ['terrain: desert'], 'Planks cut at one of the larger mills.'),
  unless(/\bSays little to people from outside the woods\./g, 'Says little to people from outside the woods.', ['terrain: desert'], 'Says little to people from outside the camp.'),
  unless(/\bbefore saying anything about the woods\./g, 'before saying anything about the woods.', ['terrain: desert'], 'before saying anything about the camp.'),
  unless(/\bGlad of company in the woods, with a pot\b/g, 'Glad of company in the woods, with a pot', ['terrain: desert'], 'Glad of company at the camp, with a pot'),
  unless(/\bWatchful of strangers in the woods\./g, 'Watchful of strangers in the woods.', ['terrain: desert'], 'Watchful of strangers.'),
  unless(/\bAsks your business in the woods before anything else\./g, 'Asks your business in the woods before anything else.', ['terrain: desert'], 'Asks your business here before anything else.'),
  unless(/\ba pot on the fire and stories of the woods\./g, 'a pot on the fire and stories of the woods.', ['terrain: desert'], 'a pot on the fire and stories of the trade.'),
  unless(/\bCan tell you about any path in the woods\./g, 'Can tell you about any path in the woods.', ['terrain: desert'], 'Can tell you about any path near here.'),
  unless(/\bGuides people through the woods who do not want to be found\b/g, 'Guides people through the woods who do not want to be found', ['terrain: desert'], 'Guides people across country who do not want to be found'),
  where(/\bCuts timber in someone else's woods and floats it down at night\b/g, 'Cuts timber in someone else\'s woods and floats it down at night', ['river'], 'Cuts timber in someone else\'s woods and carts it off at night'),
  // class 8: no road crosses another, and nobody comes from far away, where no road reaches
  unless(/\bSomething is left at the crossroads at each new moon\./g, 'Something is left at the crossroads at each new moon.', ['route: isolated'], 'Something is left on the path outside at each new moon.'),
  unless(/\bdestroyed the other supply route to make the goods scarce\b/g, 'destroyed the other supply route to make the goods scarce', ['route: isolated'], 'destroyed a store to make the goods scarce'),
  unless(/\bmeans to destroy the other supply route, so that goods grow scarce\b/g, 'means to destroy the other supply route, so that goods grow scarce', ['route: isolated'], 'means to destroy a store, so that goods grow scarce'),
  unless(/^The biggest trading days of the year, with merchants from distant regions\.$/g, 'The biggest trading days of the year, with merchants from distant regions.', ['route: isolated'], 'The biggest trading days of the year, with the few merchants who come.'),
  unless(/^Once-a-year market drawing merchants from across the region\.$/g, 'Once-a-year market drawing merchants from across the region.', ['route: isolated'], 'A market held once a year, for the people here and the few merchants who come.'),
  unless(/^International merchants\. Letters of credit accepted\.$/g, 'International merchants. Letters of credit accepted.', ['route: isolated'], 'Few merchants come, and letters of credit are taken.'), // as the house's line is stored
  unless(/^Merchants from abroad\. Letters of credit are honoured\.$/g, 'Merchants from abroad. Letters of credit are honoured.', ['route: isolated'], 'Few merchants come, and letters of credit are honoured.'),
  unless(/^Foreign traders attend, and credit by letter is taken\.$/g, 'Foreign traders attend, and credit by letter is taken.', ['route: isolated'], 'Few traders attend, and credit by letter is taken.'),
  // class 11: one taproom, one smithy and everybody known by name are no metropolis
  unless(/\bIn ([^.]+?)'s taproom they drink to\b/g, "In $1's taproom they drink to", ['several taverns'], "In $1's taverns they drink to"),
  where(/\bSpeaks gently, and knows every family by its children\./g, 'Speaks gently, and knows every family by its children.', ['tier: ≤ town'], 'Speaks gently, and remembers every child they brought into the world.'),
  where(/\bKnows every household by the bread it buys, and talks while serving\./g, 'Knows every household by the bread it buys, and talks while serving.', ['tier: ≤ town'], 'Knows the regulars by the bread they buy, and talks while serving.'),
  unless(/\band the smithy buys the metal\b/g, 'and the smithy buys the metal', ['several smithies'], 'and the smiths buy the metal'),
  unless(/\bLocal ore feeds the smithy, so metalwork here does not depend on the trade route\./g, 'Local ore feeds the smithy, so metalwork here does not depend on the trade route.', ['several smithies'], 'Local ore feeds the smithies, so metalwork here does not depend on the trade route.'),
  where(/\bFood is sold at the market, and meals are eaten together\./g, 'Food is sold at the market, and meals are eaten together.', ['tier: ≤ town'], 'Food is sold at the market, and families eat together.'),
  // class 12: a thorp and a hamlet have no body of officials; those who are named there are "those who are said to have taken bribes" (tensionSidesHere.js)
  where(/\bPowerful people (are resisting|resisted) an inquiry into officials whose corruption (has|had) come to light\b/g, 'Powerful people $1 an inquiry into officials whose corruption $2 come to light', ['tier: ≥ village'], 'Some of the leading households $1 questions about bribes that $2 come to light'),
  where(/\bThere (is|was) proof that officials (took|had taken) bribes, and the ones named\b/g, 'There $1 proof that officials $2 bribes, and the ones named', ['tier: ≥ village'], 'There $1 proof that some of those in charge $2 bribes, and the ones named'),
  where(/\bCorruption among officials (has|had) been exposed, but those in power (are|were) stifling the investigation\b/g, 'Corruption among officials $1 been exposed, but those in power $2 stifling the investigation', ['tier: ≥ village'], 'It $1 come out that bribes were taken here, but those in power $2 refusing to look into it'),
  // class 15: where no magic exists the alchemist sells remedies (the names of goods: domain/display/goodNamesPrinted.js)
  where(/^Potions and alchemical wares\./g, 'Potions and alchemical wares.', ['magic'], 'Remedies and alchemical wares.'),
  where(/^Sells potions and alchemical goods\./g, 'Sells potions and alchemical goods.', ['magic'], 'Sells remedies and alchemical goods.'),
  where(/^A shop of alchemical wares and potions,/g, 'A shop of alchemical wares and potions,', ['magic'], 'A shop of alchemical wares and remedies,'),
  where(/^Reagents, remedies, and healing potions\./g, 'Reagents, remedies, and healing potions.', ['magic'], 'Reagents and remedies.'),
  where(/^Herbal remedies and a few potions, made and sold by the local alchemist\./g, 'Herbal remedies and a few potions, made and sold by the local alchemist.', ['magic'], 'Herbal remedies, made and sold by the local alchemist.'),
  where(/^Remedies and healing potions, sold only\b/g, 'Remedies and healing potions, sold only', ['magic'], 'Remedies, sold only'),
  // class 14: a stone worn nameless, a feud and a family older than memory want a place whose founding nobody living saw
  where(/ The oldest markers have lost their names to the weather and are kept clear anyway\./g, ' The oldest markers have lost their names to the weather and are kept clear anyway.', ['older than memory'], ''),
  where(/\bTwo families have been feuding over a boundary marker for longer than anyone can remember\./g, 'Two families have been feuding over a boundary marker for longer than anyone can remember.', ['older than memory'], 'Two families have been feuding over a boundary marker since the first years here.'),
  where(/\bThe same family has led this place for as long as anyone remembers\./g, 'The same family has led this place for as long as anyone remembers.', ['older than memory'], 'The same family has led this place since the founding.'),
  where(/\bthe land and the old duties owed on it\b/g, 'the land and the old duties owed on it', ['older than memory'], 'the land and the duties owed on it'),
  where(/\bfilled generations ago, so\b/g, 'filled generations ago, so', ['older than memory'], 'are full, so'),
  where(/\bfilled generations back, so\b/g, 'filled generations back, so', ['older than memory'], 'are full, so'),
]);

/**
 * THE HOUSES PEOPLE LIVE IN, IN FOUR CULTURES WHOSE FIRST LINE NAMES WHAT THE PLACE IS BUILT OF (slips 44, 95, 141, 159 and 206 of
 * 2026-12-25: "The whole place is built in masonry" beside "Built of timber on stone footings"). The catalogue's three lines of each size
 * (`institutionalCatalog.js`, `institutionDescVariants.js`), whole, and the line this culture's houses take: its own built form
 * (`cultureProfiles.js :: builtForm`). A size whose lines name nothing the culture denies keeps them.
 */
const HOUSES = Object.freeze({
  thorp: /^(?:Wattle-and-daub or timber\. 1-2 rooms per household\.|Wattle-and-daub or timber, one or two rooms to a household\.|Timber or wattle-and-daub houses, each of a room or two\.)$/g,
  hamlet: /^(?:Timber-frame with thatched roofs\.|Timber-framed houses under thatch\.|Frames of timber, roofed with thatch\.)$/g,
  village: /^(?:Timber construction with stone foundations\.|Built of timber on stone footings\.|Timber-framed, raised on stone foundations\.)$/g,
  town: /^(?:Multi-storey timber and stone buildings\.|Buildings of several storeys, in timber and stone\.|Timber and stone, raised to more than one floor\.)$/g,
  city: /^(?:Multi-storey buildings\. Tenements for poor\.|Buildings of several storeys\. Tenements house the poor\.|Multi-storey construction, with tenements for the poor\.)$/g,
  metropolis: /^(?:Tall, crowded blocks and tenement courts\.|Dense multi-storey blocks, tenement courts, and suburbs spilling past the walls\.|Tall, crowded blocks and tenement courts, with suburbs spreading beyond the walls\.|Multi-storey blocks packed around tenement courts, and suburbs that have outgrown the walls\.)$/g,
});

/** Each culture's own, in place of the catalogue's. @type {Readonly<Record<string, ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>>>} */
export const HOUSES_BY_CULTURE = Object.freeze({
  latin: Object.freeze([
    said(HOUSES.village, 'Built of brick and stone, with tiled roofs.'),
    said(HOUSES.town, 'Houses of brick and stone, of more than one floor.'),
  ]),
  slavic: Object.freeze([
    said(HOUSES.town, 'Timber houses of more than one floor, each in its own yard.'),
    said(HOUSES.city, 'Timber houses of several storeys, set round yards. The poor rent by the room.'),
    said(HOUSES.metropolis, 'Timber houses of several storeys, packed close round their yards, with suburbs all about.'),
  ]),
  west_african: Object.freeze([
    said(HOUSES.thorp, 'Rooms of earth round an open yard.'),
    said(HOUSES.hamlet, 'Rooms of earth round an open yard.'),
    said(HOUSES.village, 'Compounds of earth, each with its rooms round an open yard.'),
    said(HOUSES.town, 'Compounds of earth, each with its rooms round an open yard.'),
    said(HOUSES.city, 'Compounds of earth, close together. The poor rent a room in one.'),
    said(HOUSES.metropolis, 'Compounds of earth, packed close, with suburbs all about.'),
  ]),
  east_african: Object.freeze([
    said(HOUSES.thorp, 'Round houses of wattle under thatch.'),
    said(HOUSES.hamlet, 'Round houses of wattle under thatch.'),
    said(HOUSES.village, 'Round houses of stone or wattle, close together under thatch.'),
    said(HOUSES.town, 'Round houses of stone or wattle, close together under thatch.'),
    said(HOUSES.city, 'Round thatched houses, close together. The poor rent a room in one.'),
    said(HOUSES.metropolis, 'Round thatched houses, packed close, with suburbs all about.'),
  ]),
});

/**
 * THE HOUSES WHERE NO WOOD GROWS (round 1 of 2026-12-25, place.md class 16): the catalogue builds in timber in every land. In a desert the
 * houses are told by their size alone, after the culture's own form has had its say.
 */
export const HOUSES_IN_A_DESERT = Object.freeze([
  unless(HOUSES.thorp, '$&', ['terrain: desert'], 'Small houses, each of a room or two.'),
  unless(HOUSES.hamlet, '$&', ['terrain: desert'], 'Small houses with low, flat roofs.'),
  unless(HOUSES.village, '$&', ['terrain: desert'], 'Low houses with flat roofs and thick walls.'),
  unless(HOUSES.town, '$&', ['terrain: desert'], 'Houses of more than one floor, with flat roofs and thick walls.'),
  // a people whose own word for its houses is timber (round 3 of 2026-12-26)
  unless(/^Timber houses of more than one floor, each in its own yard\.$/g, '$&', ['terrain: desert'], 'Houses of more than one floor, each in its own yard.'),
  unless(/^Timber houses of several storeys, set round yards\. The poor rent by the room\.$/g, '$&', ['terrain: desert'], 'Houses of several storeys, set round yards. The poor rent by the room.'),
  unless(/^Timber houses of several storeys, packed close round their yards, with suburbs all about\.$/g, '$&', ['terrain: desert'], 'Houses of several storeys, packed close round their yards, with suburbs all about.'),
]);
