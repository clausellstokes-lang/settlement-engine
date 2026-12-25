/**
 * data/placeLines.js: LINES THAT PRESUMED MORE THAN THE PLACE HOLDS (the slips of 2026-12-25, docs/chair/2026-12-25/slips/place.md): a
 * size word of a larger place, a choice left open ("the lord or municipality"), a house's service that denies the house. Each row is a
 * fragment as its writer stores it and its declared set, in the shape of `domain/display/churchLinesElsewhere.js :: PhraseTwin`: the line
 * with what it needs, then its twin. That leaf's one door, `churchLineShown`, reads them for a town of every culture, before the culture's
 * own words; what a maker wrote never reaches it.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/placeLines.test.js
 */
/** A fragment, and the one line that every place prints for it. @param {RegExp} re @param {string} text */
const said = (re, text) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text })]) });
/** A fragment, its line where the record bears it, and its twin elsewhere. @param {RegExp} re @param {string} text @param {ReadonlyArray<string>} needs @param {string} twin */
const where = (re, text, needs, twin) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text, needs: Object.freeze([...needs]) }), Object.freeze({ text: twin, twinOf: text })]) });

/** @type {ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>} */
export const PLACE_LINES = Object.freeze([
  // the hooks of the history (data/historyData.js)
  said(/\ba creditor's agent is in town, finding out\b/g, 'a creditor\'s agent is here, finding out'),
  said(/\bA creditor's agent is in town, finding out\b/g, 'A creditor\'s agent is here, finding out'),
  said(/\bthe real arsonist still lives in town\b/g, 'the real arsonist still lives here'),
  // the services (data/institutionServices.js)
  said(/\bHouse colours, guild uniforms, city watch livery\./g, 'House colours, guild uniforms, livery for the watch.'),
  said(/\bhonoured at affiliated guilds in other cities\./g, 'honoured at affiliated guilds elsewhere.'),
  said(/\bSeveral congregations, each with its own district or community\./g, 'Several congregations, each with a house of its own.'),
  where(/\bA share goes to the lord or municipality\./g, 'A share goes to the lord.', ['ruler: lord'], 'A share goes to those who govern.'),
  said(/\bHolds the customary law of the village\b\.?/g, 'Holds the customary law of the place.'),
  said(/\bTransport foot travellers and small goods across the (river|water)\./g, 'Carts, beasts and walkers taken across the $1.'),
  said(/\bMules, donkeys, and oxen for sale, to pull or to carry\./g, 'Mules, donkeys, and draught horses for sale, to pull or to carry.'),
  // the houses (data/institutionDescVariants.js)
  said(/\bcollected by officials of crown or town\b/g, 'collected by sworn officials'),
  said(/\bfor the townsfolk\b/g, 'for the people here'),
  said(/\bSome tend gardens in the city, or groves hidden within it\b/g, 'Some tend gardens in cities, or groves hidden within them'),
  // the income, the ties between the powers, the scenes (generators/economy/incomeLineSiblings.js, generators/factionDynamics.js, data/arrivalProse.js, data/narrativeData.js)
  said(/\bCoal is dug here and sold to other towns\b/g, 'Coal is dug here and sold elsewhere'),
  said(/\bknows the streets and the people better\b/g, 'knows the place and its people better'),
  said(/\bshowing their animals to townsfolk at the edge\b/g, 'showing their animals to buyers at the edge'),
  where(/\bhas moved to two different taverns at opposite ends of town\. People notice which one you drink in\./g,
    'has moved to two different taverns, far apart. People notice which one you drink in.', ['tier: ≥ town'], 'has moved to two different houses. People notice which one you visit.'),
  said(/\beverything else in town is working to pay for it\b/g, 'everything else here is working to pay for it'),
  where(/\bOne broad street leads up through the middle to the hall\b/g, 'One broad street leads up through the middle to the hall', ['tier: ≥ village'], 'One broad path leads up through the middle'),
  // the Celtic roundhouses stand to the size of a village (data/houseNamesByCulture.js): old foundations belong to a town
  where(/\bOld round foundations and earth banks still show between the newer halls\b/g, 'Old round foundations and earth banks still show between the newer halls', ['tier: ≥ town'], 'Old earth banks still show between the houses'),
  where(/\bold round foundations and earth banks still show between the newer halls\b/g, 'old round foundations and earth banks still show between the newer halls', ['tier: ≥ town'], 'old earth banks still show between the houses'),
]);
