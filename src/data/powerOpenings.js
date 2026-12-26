/**
 * data/powerOpenings.js: THE SENTENCES OF THE FORGE THAT CLAIM A SIZE, A STANDING OR MEANS FOR A POWER, each whole: today's words, the older ones a settlement saved before may hold,
 * and those that say "the hall" where no council sits. `domain/seat/ownLineHolds.js` asks each of the settlement, and gives way only to a line that stands here word for word: a maker
 * who writes "A few traders; my sister is one." is never taken for the forge.
 *
 * Data alone. @enforced-by tests/domain/seat/ownLineHolds.test.js (every line the forge writes with one of these openings stands here)
 */
const SENTENCES = Object.freeze([
  'A few traders; they speak up in small disputes but carry little weight beyond them.',
  'A small group of traders who come on market days; they speak up in small disputes but carry little weight beyond them.',
  'Able-bodied residents who take up arms; they are the first to be called when a quarrel turns violent.',
  "Armed patrol of able-bodied residents; the settlement's primary recourse when disputes turn physical.",
  'Armed patrol of able-bodied residents; they are the first to be called when a quarrel turns violent.',
  'Artisan guilds maintaining standards in a thin economy; not politically weak by choice, but by circumstance.',
  'Artisan guilds maintaining standards in a thin economy; while trade is this poor they have little say.',
  'City watch; it answers for keeping order and is growing more sure of its own authority.',
  'City watch; law enforcement and external defence, stretched between multiple responsibilities.',
  'Craft guilds regulating production and apprenticeships; a reliable secondary presence in civic life.',
  'Craftspeople set the rules here, and prices, standards and apprenticeships come before other business.',
  'Dominant commercial class at a trade nexus; they set prices and fund the council.',
  'Dominant commercial class at a trade nexus; they set prices and fund the hall.',
  'Dominant commercial class at a trade nexus; they set prices, control warehousing, and fund the council.',
  'Dominant commercial class at a trade nexus; they set prices, control warehousing, and fund the hall.',
  'Dominant commercial class; their capital and networks give them leverage even formal institutions must respect.',
  'Gentry families with land nearby; active in local politics, but not as rich as the merchants.',
  'Hereditary landowners; the land, the rents and the last word are all theirs.',
  'International merchant houses controlling port licences and import flows; their hold on politics does not come from money alone.',
  'Kept small before the war, and the war has put more on it than it was built to carry.',
  'Landed families increasingly outpaced by merchant capital; they compete for council seats, marriage alliances, and royal appointments to maintain relevance.',
  'Magic is what everyone here needs and few can do; those few now decide the rest as well.',
  'Magical practitioners are consulted but not formally empowered. Their influence is advisory, transactional, and quietly resented.',
  'Maritime traders and factor houses controlling import and export flows; prosperous, well-connected, and aware of both.',
  'Maritime traders and factor houses that control the imports and exports; they are rich and well connected.',
  'Merchants trade here in number but carry little weight in how the place is run; they speak up in small disputes and seldom beyond them.',
  'Merchants with local reach; a consistent civic presence without yet being the dominant commercial voice.',
  'Merchants with local reach; a consistent civic presence, though other powers set the course here.',
  'Merchants with local reach; they trade here, but have little say in how the place is run.',
  'Minor landed families with limited political reach; present in civic life but rarely decisive.',
  'Old landed families being systematically displaced by merchant wealth; they retain hereditary title but little real leverage. A dangerous combination of pride and declining power.',
  'Part-time armed volunteers with little organization; people listen to them out of respect.',
  'Religious law governs directly; clergy are administrators as much as priests, and doctrine shapes civic ordinance.',
  'Religious law is the law here; the clergy run the place as well as its worship, and the faith decides what is allowed.',
  'Small for a place of this size; it cannot enforce the law everywhere at once, and it knows it.',
  'Small for a place of this size; it cannot enforce the law everywhere at once.',
  'The arcane interest is consulted but not formally empowered. Its influence is advisory, transactional, and quietly resented.',
  'The established merchants fund civic works and expect access to the hall in return.',
  'The established merchants fund civic works and expect council access in return.',
  'The established merchants fund civic works.',
  'The faith has a settled place in public life; its leaders are asked about appointments, taxes and laws, and are usually listened to.',
  'The few who can work magic, which everyone here needs, decide everything else too.',
  'The local clergy serve a real pastoral role; their moral authority has limited political reach but is genuinely respected.',
  'The people who bear arms for the place also run it, so its defence comes first.',
  'The people who hold land here also hold the seat; land and rents come before other business.',
  'The ruling class and the merchant class are the same people; commercial decisions are political decisions and civic access is purchased.',
  'The same people who run the black market decide what is allowed outside it.',
  'The traders of the place; they speak up on prices and tolls and carry little weight beyond them.',
  'The trades regulate their own production and apprenticeships, but carry little weight beyond the workshops.',
  'The trades regulate their own production and apprenticeships; a reliable secondary presence in civic life.',
  'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.',
  'Those who bear arms for the place also decide for it; what its defence needs comes first.',
  'Those who make and mend things here; they are asked about work and prices, and seldom about anything else.',
  'Those who make things here also set the rules; prices, standards and apprenticeships come before other business.',
  'Town watch; it enforces ordinances, manages disorder, and reports to the council.',
  'Town watch; it enforces ordinances, manages disorder, and reports to the hall.',
  'Undermanned and underfunded; it enforces the law when it has the people to spare.',
  'Undermanned and underfunded; unable to enforce law consistently and aware of it.',
  'Underworld effectively controls vice and key officials; the seat is stronger, but has not moved to break its hold.',
  'Underworld effectively controls vice, smuggling, and key officials; the nominal government tolerates this because it cannot currently change it.',
  'Wizard towers and mage guilds hold genuine political weight; their services are structurally irreplaceable and they know it.',
]);
/** The priest's line names the size of the place. */
const OF_THE_PRIEST = Object.freeze([
  ' is the most educated person for miles; in a place this small, people follow the priest in practical matters too.',
  ' is the most educated person for miles; moral authority and practical influence are inseparable at this scale.',
]);
/** Two older sentences whose ends use words the site has struck: each known by all that stands before those words, and by its whole length. */
const BY_LENGTH = Object.freeze(/** @type {Array<[string, number]>} */ ([
  ['Part-time armed volunteers with limited organization; authority is moral ', 99],
  ['International merchant houses controlling port licences and import flows; their political leverage is structural, ', 135],
]));
/** Spelled as today, for a line stored before the spelling was settled. @param {string} line */
const spelled = (line) => line.replace(/\bdefense\b/g, 'defence').replace(/\blicenses\b/g, 'licences').replace(/\borganis(?=ed\b|ation\b)/g, 'organiz');
const WHOLE = new Set(SENTENCES.map(spelled));

/** Is this sentence, whole, one the forge writes? @param {string} sentence @returns {boolean} */
export const isAnOpeningOfTheForge = (sentence) => WHOLE.has(spelled(sentence)) || BY_LENGTH.some(([opening, length]) => spelled(sentence).length === length && spelled(sentence).startsWith(opening)) || OF_THE_PRIEST.some((rest) => sentence.endsWith(rest) && /^The (?:thorp|hamlet|village|town|city|metropolis) priest$/.test(sentence.slice(0, -rest.length)));
