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
  // the houses (data/institutionDescVariants.js)
  said(/\b(Levies charged on (?:all )?trade in and out(?: by road(?: or harbour)?)?), collected by officials of crown or town\b/g, '$1, collected by sworn officials'),
  said(/\bLevies charged on all trade in and out by road or harbour\b/g, 'Levies charged on all trade in and out by water or by road'), // round 2 of 2026-12-25, road.md class 2
  said(/\bA guild of shoemakers turning out boots, shoes, and sandals for the townsfolk\b/g, 'A guild of shoemakers turning out boots, shoes, and sandals for the people here'),
  said(/\bthey still adapt\. Some tend gardens in the city, or groves hidden within it\b/g, 'they still adapt. Some tend gardens in cities, or groves hidden within them'),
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
  // the Celtic roundhouses stand to the size of a village (data/houseNamesByCulture.js): old foundations belong to a town
  where(/\bOld round foundations and earth banks still show between the newer halls\b/g, 'Old round foundations and earth banks still show between the newer halls', ['tier: ≥ town'], 'Old earth banks still show between the houses'),
  where(/\bold round foundations and earth banks still show between the newer halls\b/g, 'old round foundations and earth banks still show between the newer halls', ['tier: ≥ town'], 'old earth banks still show between the houses'),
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
  metropolis: /^(?:Dense multi-storey blocks, tenement courts, and suburbs spilling past the walls\.|Tall, crowded blocks and tenement courts, with suburbs spreading beyond the walls\.|Multi-storey blocks packed around tenement courts, and suburbs that have outgrown the walls\.)$/g,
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
