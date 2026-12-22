/**
 * data/governmentGrid.js: THE GRID OF GOVERNMENTS (GOVERNMENT TWO 1). A government is how the power in the seat rules:
 * a power, one of five ways (a crown, an office, a council, an assembly, a steward) and a band of sizes give one BOX, and
 * a box holds a name or is closed for a reason.
 *
 *   boxFor({ kind, tier, way, share, facts })  the box a seat of that kind has at that size under that way, or null
 *   folkBoxFor({ tier, way, share, facts })    the Elders' or the Officials' box: the reader's face, always a box
 *   governmentOfBox(box, { sex })             the box as a `Government` for the record
 *   boxOfOldName(name, { tier })              the power and the way of a name a saved place holds, or null
 *   printedGovernmentName(name)               a name as a page prints it: every government's name takes capitals (R-15)
 *   wayRowOf({ kind, tier, facts })           the five weights of the one roll
 *
 * TWO NAMES IN ONE BOX. A fact that stands decides first (`fact`: a garrison, a watch with no militia, a city-state
 * house); else `rollShare` splits the box, read off the one number of the roll (`share`, 0 to 1). There is no second roll.
 *
 * A CROWN IS A TITLE AND NEVER A CLASS (the owner's word on the Wizard King): no name, title or line of a crown says,
 * implies or denies what its ruler can do (`tests/helpers/crownRefusedWords.js`).
 *
 * A leaf of the data layer: pure, no randomness, no clock; its one import is the alias leaf.
 * @enforced-by tests/data/governmentGrid.test.js
 */
import { capitalGovernmentName, currentGovernmentName } from './governmentNameAliases.js';

/** @typedef {'nobility'|'merchants'|'religion'|'military'|'mages'|'artisans'|'folk'|'crime'|'occupiers'} GridPower */
/** @typedef {'crown'|'office'|'council'|'assembly'|'steward'} Way */
/** @typedef {'small'|'town'|'large'} GridBand */
/** @typedef {'male'|'female'} RulerSex */
/** What stands in the place and decides between two names of one box. An absent bag is "not known": nothing is closed for it.
 * @typedef {{ garrison?: boolean, watchAlone?: boolean, cityState?: boolean, soldiers?: boolean }} GridFacts */
/**
 * @typedef {Object} GovernmentBox
 * @property {string} key            'mages.large.crown'; two names of one box share it
 * @property {GridPower} power
 * @property {Way} way
 * @property {GridBand} band
 * @property {ReadonlyArray<string>} tiers      the sizes the roll reaches it at
 * @property {ReadonlyArray<string>} [handTiers] the sizes where only a maker's hand seats that power
 * @property {string} name
 * @property {string} [femaleName]
 * @property {string} ruler          the title of the one who rules, or of a body's first member
 * @property {string} [femaleRuler]
 * @property {Readonly<Record<string, number>>} [rollShare]  its part of the box at a size; whole where it says nothing
 * @property {keyof GridFacts} [fact]    the fact that decides for this name, before the share
 * @property {keyof GridFacts} [needs]   the fact without which the box is closed
 * @property {ReadonlyArray<string>} [houses]   the houses that speak for it
 * @property {string} line           one sentence on how it rules
 */

/** The five ways, in the order of every row. @type {ReadonlyArray<Way>} */
export const WAYS = Object.freeze(/** @type {Way[]} */ (['crown', 'office', 'council', 'assembly', 'steward']));

/** The archetype of a seat (`domain/factionArchetypes.js`) -> its row of the grid; any kind it does not name is the folk.
 * @type {Readonly<Record<string, GridPower>>} */
const POWER_OF_KIND = Object.freeze({
  noble: 'nobility', merchant: 'merchants', religious: 'religion', military: 'military', arcane: 'mages', craft: 'artisans',
  criminal: 'crime', occupation: 'occupiers', government: 'folk',
});
/** The row of the grid -> the archetype stored on the seat (`seat.kind`). @type {Readonly<Record<GridPower, string>>} */
export const KIND_OF_POWER = Object.freeze(/** @type {Record<GridPower, string>} */ (Object.fromEntries(
  Object.entries(POWER_OF_KIND).map(([kind, power]) => [power, kind]))));

/** @param {unknown} kind an archetype, or a key of the grid itself @returns {GridPower} */
export function gridPowerOf(kind) {
  const k = String(kind ?? '');
  if (Object.hasOwn(POWER_OF_KIND, k)) return POWER_OF_KIND[k];
  return Object.hasOwn(KIND_OF_POWER, k) ? /** @type {GridPower} */ (k) : 'folk';
}

/** @param {unknown} tier @returns {GridBand} */
export function gridBandOf(tier) {
  const t = String(tier ?? '').toLowerCase();
  return t === 'thorp' || t === 'hamlet' || t === 'village' ? 'small' : t === 'city' || t === 'metropolis' ? 'large' : 'town';
}

/** @param {Omit<GovernmentBox, 'key'>} b @returns {Readonly<GovernmentBox>} */
const box = (b) => Object.freeze({ key: `${b.power}.${b.band}.${b.way}`, ...b });

/** Every open box, one row a name. @type {ReadonlyArray<Readonly<GovernmentBox>>} */
export const GOVERNMENT_BOXES = Object.freeze([
  // nobility: the Nobility, the Gentry of a town, the Manor of a hamlet or village
  box({ power: 'nobility', way: 'crown', band: 'small', tiers: ['hamlet', 'village'], name: 'Lord of the Manor', femaleName: 'Lady of the Manor', ruler: 'Lord', femaleRuler: 'Lady', line: 'One family has owned the land for generations, and its head rules everyone who lives on it.' }),
  box({ power: 'nobility', way: 'crown', band: 'town', tiers: ['town'], name: 'Ruling Lord', femaleName: 'Ruling Lady', ruler: 'Lord', femaleRuler: 'Lady', line: 'One landed family rules the town, and its heir will rule it next.' }),
  box({ power: 'nobility', way: 'crown', band: 'large', tiers: ['city', 'metropolis'], name: 'Royal Authority', ruler: 'King', femaleRuler: 'Queen', houses: ['Royal seat'], line: 'A king or queen rules from this city, and the crown passes from parent to child.' }),
  box({ power: 'nobility', way: 'office', band: 'town', tiers: ['town'], name: 'Noble Governorship', ruler: 'Governor', houses: ["Lord's appointee"], line: 'A lord appointed one noble to govern the town, and can dismiss that noble again.' }),
  box({ power: 'nobility', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'Noble Governorship', ruler: 'Governor', houses: ['Noble governor'], line: 'A noble governor rules the city, named to the post and not born to it.' }),
  box({ power: 'nobility', way: 'council', band: 'town', tiers: ['town'], name: 'Noble Council', ruler: 'First Councillor', line: 'The landed families rule the town together, and none of them alone.' }),
  box({ power: 'nobility', way: 'council', band: 'large', tiers: ['city', 'metropolis'], name: 'Noble Council', ruler: 'First Councillor', line: 'A few great families share the rule and watch each other closely.' }),
  box({ power: 'nobility', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: "Nobles' Assembly", ruler: 'Speaker of the Assembly', line: 'Every noble family has one vote, the poorest as much as the richest.' }),
  box({ power: 'nobility', way: 'steward', band: 'small', tiers: ['hamlet', 'village'], name: 'Feudal Stewardship', ruler: 'Steward', houses: ["Lord's steward"], line: 'The land belongs to a lord who lives elsewhere, and a steward runs it and sends the rents on.' }),
  box({ power: 'nobility', way: 'steward', band: 'town', tiers: ['town'], name: 'Feudal Stewardship', ruler: 'Steward', line: 'The town belongs to a lord who lives elsewhere, and a steward runs it and sends the rents on.' }),
  box({ power: 'nobility', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Royal Stewardship', ruler: 'Royal Steward', houses: ['Royal seat'], line: 'The crown sits in another city, and a steward governs this one in its name.' }),
  // merchants
  box({ power: 'merchants', way: 'crown', band: 'small', tiers: ['village'], name: 'Merchant Lord', femaleName: 'Merchant Lady', ruler: 'Merchant Lord', femaleRuler: 'Merchant Lady', line: "One family rules the village, parent to child, and the traders' money keeps it there." }),
  box({ power: 'merchants', way: 'crown', band: 'town', tiers: ['town'], name: 'Merchant Lord', femaleName: 'Merchant Lady', ruler: 'Merchant Lord', femaleRuler: 'Merchant Lady', line: "One family rules the town, parent to child, and the merchants' money keeps it there." }),
  box({ power: 'merchants', way: 'crown', band: 'large', tiers: ['city', 'metropolis'], name: 'Merchant King', femaleName: 'Merchant Queen', ruler: 'Merchant King', femaleRuler: 'Merchant Queen', houses: ['Royal seat'], line: "The crown passes down in one family, and the merchants' money keeps it there." }),
  box({ power: 'merchants', way: 'office', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Merchant Warden', ruler: 'Warden', line: 'The traders name one of their own to keep order, and can name another.' }),
  box({ power: 'merchants', way: 'office', band: 'town', tiers: ['town'], name: 'Merchant Governor', ruler: 'Governor', line: "The merchants choose one of their own to govern, and judge the work by the year's takings." }),
  box({ power: 'merchants', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'Merchant Governor', ruler: 'Governor', line: 'The great merchants name a governor, who keeps the post while trade is good.' }),
  box({ power: 'merchants', way: 'council', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Merchant Council', ruler: 'First Merchant', line: 'The few who buy and sell for everyone else also decide for everyone else.' }),
  box({ power: 'merchants', way: 'council', band: 'town', tiers: ['town'], name: 'Merchant Council', ruler: 'First Merchant', houses: ['Merchant oligarchy'], line: 'The leading merchants govern together, and trade comes first in everything they decide.' }),
  box({ power: 'merchants', way: 'council', band: 'large', tiers: ['city'], name: 'Merchant Council', ruler: 'First Merchant', houses: ['Merchant oligarchy'], line: 'The great merchant families hold the seats, and the law follows the trade.' }),
  box({ power: 'merchants', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Grand Merchant Senate', ruler: 'First Senator', houses: ['Merchant oligarchy'], line: 'The richest merchant families sit as a senate, and a seat costs a fortune.' }),
  box({ power: 'merchants', way: 'assembly', band: 'town', tiers: ['town'], name: "Merchants' Assembly", ruler: 'Speaker of the Assembly', line: 'Every merchant with a shop or a stall has a vote in how the town is run.' }),
  box({ power: 'merchants', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: "Merchants' Assembly", ruler: 'Speaker of the Assembly', line: 'Every merchant has a vote, from the richest family to the stallholder.' }),
  box({ power: 'merchants', way: 'steward', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Company Stewardship', ruler: 'Company Steward', line: 'A trading company from elsewhere owns the place, and its steward runs it.' }),
  box({ power: 'merchants', way: 'steward', band: 'town', tiers: ['town'], name: 'Company Stewardship', ruler: 'Company Steward', line: 'A trading company from elsewhere owns the town, and its steward runs it for profit.' }),
  box({ power: 'merchants', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Company Stewardship', ruler: 'Company Steward', line: 'A trading company from elsewhere owns the city, and its steward answers only to the company.' }),
  // religion
  box({ power: 'religion', way: 'crown', band: 'small', tiers: ['village'], name: 'Priest Lord', femaleName: 'Priest Lady', ruler: 'Priest Lord', femaleRuler: 'Priest Lady', line: 'One family rules the village, parent to child, and the temple stands behind it.' }),
  box({ power: 'religion', way: 'crown', band: 'town', tiers: ['town'], name: 'Priest Lord', femaleName: 'Priest Lady', ruler: 'Priest Lord', femaleRuler: 'Priest Lady', line: 'One family rules the town, parent to child, and the temple blesses each heir.' }),
  box({ power: 'religion', way: 'crown', band: 'large', tiers: ['city', 'metropolis'], name: 'Priest King', femaleName: 'Priest Queen', ruler: 'Priest King', femaleRuler: 'Priest Queen', houses: ['Royal seat'], line: 'The crown passes down in one family, and the temple blesses each heir.' }),
  box({ power: 'religion', way: 'office', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Priestly Guidance', ruler: 'Elder Priest', femaleRuler: 'Elder Priestess', line: "People bring their quarrels to the priest, and the priest's word settles them." }),
  box({ power: 'religion', way: 'office', band: 'town', tiers: ['town'], name: 'High Priest', femaleName: 'High Priestess', ruler: 'High Priest', femaleRuler: 'High Priestess', line: 'The clergy choose one of their own, who governs the town as well as the temple.' }),
  box({ power: 'religion', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'High Priest', femaleName: 'High Priestess', ruler: 'High Priest', femaleRuler: 'High Priestess', line: 'The clergy choose one of their own, and nobody in the city stands higher.' }),
  box({ power: 'religion', way: 'council', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Temple Council', ruler: 'First Priest', femaleRuler: 'First Priestess', line: 'The priest and a few of the most devout decide things together.' }),
  box({ power: 'religion', way: 'council', band: 'town', tiers: ['town'], name: 'Temple Council', ruler: 'First Priest', femaleRuler: 'First Priestess', line: 'The senior priests sit together, and their law is the law of the town.' }),
  box({ power: 'religion', way: 'council', band: 'large', tiers: ['city', 'metropolis'], name: 'High Temple Council', ruler: 'First Priest', femaleRuler: 'First Priestess', line: "The heads of the city's temples govern together, and holy law is the city's law." }),
  box({ power: 'religion', way: 'assembly', band: 'small', tiers: ['hamlet', 'village'], name: 'Assembly of the Faithful', ruler: 'Speaker of the Assembly', line: 'All who keep the faith gather after worship and vote on what is to be done.' }),
  box({ power: 'religion', way: 'assembly', band: 'town', tiers: ['town'], name: 'Assembly of the Faithful', ruler: 'Speaker of the Assembly', line: 'Everyone who keeps the faith has a vote, and no one else in the town does.' }),
  box({ power: 'religion', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: 'Assembly of the Faithful', ruler: 'Speaker of the Assembly', line: 'Everyone who keeps the faith has a vote, and no one else in the city does.' }),
  box({ power: 'religion', way: 'steward', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Temple Stewardship', ruler: 'Temple Steward', line: "The land belongs to a great temple elsewhere, and a steward keeps it in the temple's name." }),
  box({ power: 'religion', way: 'steward', band: 'town', tiers: ['town'], name: 'Temple Stewardship', ruler: 'Temple Steward', line: "The town belongs to a great temple elsewhere, and a steward governs it in the temple's name." }),
  box({ power: 'religion', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Temple Stewardship', ruler: 'Temple Steward', line: "The faith's highest seat is in another city, and a steward governs this one in its name." }),
  // military
  box({ power: 'military', way: 'crown', band: 'small', tiers: ['village'], name: 'Warrior Lord', femaleName: 'Warrior Lady', ruler: 'Warrior Lord', femaleRuler: 'Warrior Lady', line: 'One family rules the village, parent to child, and its fighters stand behind it.' }),
  box({ power: 'military', way: 'crown', band: 'town', tiers: ['town'], name: 'Warrior Lord', femaleName: 'Warrior Lady', ruler: 'Warrior Lord', femaleRuler: 'Warrior Lady', line: 'One family rules the town, parent to child, and those who guard the town stand behind it.' }),
  box({ power: 'military', way: 'crown', band: 'large', tiers: ['city', 'metropolis'], name: 'Warrior King', femaleName: 'Warrior Queen', ruler: 'Warrior King', femaleRuler: 'Warrior Queen', houses: ['Royal seat'], line: "The crown passes down in one family, and the city's soldiers stand behind it." }),
  box({ power: 'military', way: 'office', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Militia Command', ruler: 'Militia Captain', line: 'One captain leads the place in a fight, and leads it the rest of the time too.' }),
  box({ power: 'military', way: 'office', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Watch Command', ruler: 'Watch Captain', fact: 'watchAlone', line: 'The captain of the watch gives the orders, by day as well as by night.' }),
  box({ power: 'military', way: 'office', band: 'town', tiers: ['town'], name: 'Garrison Command', ruler: 'Garrison Commander', fact: 'garrison', line: 'The commander of the garrison rules the town, and the town follows orders.' }),
  box({ power: 'military', way: 'office', band: 'town', tiers: ['town'], name: 'Watch Command', ruler: 'Watch Captain', line: 'The captain of the watch gives the orders, by day as well as by night.' }),
  box({ power: 'military', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'High Commander', ruler: 'High Commander', line: 'One commander rules the city, and every other office waits for orders.' }),
  box({ power: 'military', way: 'council', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Military Council', ruler: 'First Captain', line: 'The few who lead the place in a fight also decide everything else.' }),
  box({ power: 'military', way: 'council', band: 'town', tiers: ['town'], name: 'Military Council', ruler: 'First Captain', line: 'The senior officers govern together, and defence comes before everything else.' }),
  box({ power: 'military', way: 'council', band: 'large', tiers: ['city'], name: 'Military Council', ruler: 'First Captain', line: "The commanders of the city's forces govern together, and the army is paid first." }),
  box({ power: 'military', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Grand Military Council', ruler: 'First Captain', line: 'The commanders of every force in the metropolis govern together, and all else waits on the army.' }),
  box({ power: 'military', way: 'assembly', band: 'town', tiers: ['town'], name: "Soldiers' Assembly", ruler: 'Speaker of the Assembly', needs: 'soldiers', line: 'Every soldier has a vote, recruits and captains alike, and the rest of the town has none.' }),
  box({ power: 'military', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: "Soldiers' Assembly", ruler: 'Speaker of the Assembly', line: 'Every soldier has a vote, and the commanders carry out what they choose.' }),
  box({ power: 'military', way: 'steward', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Army Stewardship', ruler: 'Army Steward', line: 'The place belongs to an army that lies elsewhere, and its steward runs it and sends the supplies on.' }),
  box({ power: 'military', way: 'steward', band: 'town', tiers: ['town'], name: 'Army Stewardship', ruler: 'Army Steward', line: 'The town belongs to an army that lies elsewhere, and its steward runs it and sends the supplies on.' }),
  box({ power: 'military', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Army Stewardship', ruler: 'Army Steward', line: 'The city belongs to an army that lies elsewhere, and its steward runs it and sends the supplies on.' }),
  // mages
  box({ power: 'mages', way: 'crown', band: 'small', tiers: ['village'], name: 'Wizard Lord', femaleName: 'Wizard Lady', ruler: 'Wizard Lord', femaleRuler: 'Wizard Lady', line: 'One family rules the village, parent to child, and the mages stand behind it.' }),
  box({ power: 'mages', way: 'crown', band: 'town', tiers: ['town'], name: 'Wizard Lord', femaleName: 'Wizard Lady', ruler: 'Wizard Lord', femaleRuler: 'Wizard Lady', line: 'One family rules the town, parent to child, and the mages stand behind it.' }),
  box({ power: 'mages', way: 'crown', band: 'large', tiers: ['city', 'metropolis'], name: 'Wizard King', femaleName: 'Wizard Queen', ruler: 'Wizard King', femaleRuler: 'Wizard Queen', houses: ['Royal seat'], line: "The crown passes down in one family, and the city's mages stand behind it." }),
  box({ power: 'mages', way: 'office', band: 'small', tiers: ['village'], handTiers: ['thorp', 'hamlet'], name: 'Mage Warden', ruler: 'Warden', line: 'The village has asked a mage to lead, and brings every quarrel to that door.' }),
  box({ power: 'mages', way: 'office', band: 'town', tiers: ['town'], name: 'Archmage', ruler: 'Archmage', line: 'The mages choose the greatest among them, and that one mage governs the town.' }),
  box({ power: 'mages', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'Archmage', ruler: 'Archmage', line: 'The mages name one archmage to rule, for as long as the others agree.' }),
  box({ power: 'mages', way: 'council', band: 'small', tiers: ['village'], handTiers: ['thorp', 'hamlet'], name: 'Arcane Council', ruler: 'First Mage', line: 'The few mages who live here decide things between them.' }),
  box({ power: 'mages', way: 'council', band: 'town', tiers: ['town'], name: 'Arcane Council', ruler: 'First Mage', line: 'The senior mages govern together, and skill in magic is what earns a seat.' }),
  box({ power: 'mages', way: 'council', band: 'large', tiers: ['city'], name: 'Arcane Council', ruler: 'First Mage', line: 'The senior mages govern the city together, and skill in magic is what earns a seat.' }),
  box({ power: 'mages', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Arcane Senate', ruler: 'First Senator', line: 'A senate of senior mages governs, and the stronger the mage, the louder the voice.' }),
  box({ power: 'mages', way: 'assembly', band: 'town', tiers: ['town'], name: 'Conclave of Mages', ruler: 'Speaker of the Conclave', line: 'Every mage in the town has a voice, from the oldest master to the newest pupil.' }),
  box({ power: 'mages', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: 'Conclave of Mages', ruler: 'Speaker of the Conclave', line: 'Every mage in the city has a vote, and the arguments run late.' }),
  box({ power: 'mages', way: 'steward', band: 'small', tiers: ['village'], handTiers: ['thorp', 'hamlet'], name: 'Tower Stewardship', ruler: 'Tower Steward', line: "The village belongs to a mages' tower elsewhere, and a steward runs it in the tower's name." }),
  box({ power: 'mages', way: 'steward', band: 'town', tiers: ['town'], name: 'Tower Stewardship', ruler: 'Tower Steward', line: "The town belongs to a mages' tower elsewhere, and a steward runs it in the tower's name." }),
  box({ power: 'mages', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Tower Stewardship', ruler: 'Tower Steward', line: "The city belongs to a mages' tower elsewhere, and a steward runs it in the tower's name." }),
  // artisans
  box({ power: 'artisans', way: 'crown', band: 'town', tiers: ['town'], name: 'Artisan Lord', femaleName: 'Artisan Lady', ruler: 'Artisan Lord', femaleRuler: 'Artisan Lady', line: 'One family rules the town, parent to child, and the guilds stand behind it.' }),
  box({ power: 'artisans', way: 'crown', band: 'large', tiers: ['city', 'metropolis'], name: 'Artisan King', femaleName: 'Artisan Queen', ruler: 'Artisan King', femaleRuler: 'Artisan Queen', houses: ['Royal seat'], line: "The crown passes down in one family, and the city's guilds stand behind it." }),
  box({ power: 'artisans', way: 'office', band: 'small', tiers: ['village'], handTiers: ['thorp', 'hamlet'], name: 'Guild Warden', ruler: 'Warden', line: 'The craftsfolk choose one master to decide for the village.' }),
  box({ power: 'artisans', way: 'office', band: 'town', tiers: ['town'], name: 'High Guildmaster', ruler: 'High Guildmaster', line: 'The guilds choose one master to stand over them all and govern the town.' }),
  box({ power: 'artisans', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'High Guildmaster', ruler: 'High Guildmaster', line: 'The guilds of the city choose one master to govern, and can choose another.' }),
  box({ power: 'artisans', way: 'council', band: 'small', tiers: ['village'], handTiers: ['thorp', 'hamlet'], name: 'Guild Council', ruler: 'First Guildmaster', line: "The masters of the village's few crafts settle its business between them." }),
  box({ power: 'artisans', way: 'council', band: 'town', tiers: ['town'], name: 'Guild Council', ruler: 'First Guildmaster', houses: ['Guild governance'], line: 'Each guild sends its master, and the richer the guild, the more say it has.' }),
  box({ power: 'artisans', way: 'council', band: 'large', tiers: ['city'], name: 'Guild Council', ruler: 'First Guildmaster', houses: ['Guild consortium'], line: 'The heads of the guilds run the city, and each looks after its own craft.' }),
  box({ power: 'artisans', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Grand Guild Council', ruler: 'First Guildmaster', houses: ['Guild consortium'], line: 'The heads of the greatest guilds run the metropolis, and the richer the guild, the more say it has.' }),
  box({ power: 'artisans', way: 'assembly', band: 'town', tiers: ['town'], name: 'Guild Assembly', ruler: 'Speaker of the Assembly', line: 'Every master of every craft has a vote, the candle-maker as much as the goldsmith.' }),
  box({ power: 'artisans', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: 'Guild Assembly', ruler: 'Speaker of the Assembly', line: 'Every master of every craft has a vote, and the hall is never quiet.' }),
  box({ power: 'artisans', way: 'steward', band: 'small', tiers: ['village'], handTiers: ['thorp', 'hamlet'], name: 'Guild Stewardship', ruler: 'Guild Steward', line: 'A guild elsewhere owns the workshops here, and its steward runs the village.' }),
  box({ power: 'artisans', way: 'steward', band: 'town', tiers: ['town'], name: 'Guild Stewardship', ruler: 'Guild Steward', line: "A great guild elsewhere owns the town's workshops, and its steward governs in the guild's name." }),
  box({ power: 'artisans', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Guild Stewardship', ruler: 'Guild Steward', line: "A great guild elsewhere owns the city's workshops, and its steward governs in the guild's name." }),
  // folk: the Elders (thorp to village) and the Officials (town and larger)
  box({ power: 'folk', way: 'crown', band: 'small', tiers: ['thorp', 'hamlet', 'village'], name: 'Chieftain', ruler: 'Chieftain', line: 'The same family has led this place for as long as anyone remembers.' }),
  box({ power: 'folk', way: 'office', band: 'small', tiers: ['thorp', 'hamlet', 'village'], name: "Headman's Authority", femaleName: "Headwoman's Authority", ruler: 'Headman', femaleRuler: 'Headwoman', rollShare: { village: 0.65 }, houses: ['Household elder', 'Village headman'], line: 'One respected person settles the disputes and speaks for everyone.' }),
  box({ power: 'folk', way: 'office', band: 'small', tiers: ['village'], name: 'Elected Overseer', ruler: 'Overseer', rollShare: { village: 0.35 }, houses: ['Village reeve'], line: 'The village elects one of its own to settle disputes and share out the work.' }),
  box({ power: 'folk', way: 'office', band: 'town', tiers: ['town'], name: 'Town Mayor', ruler: 'Mayor', houses: ['Mayor and council'], line: 'The townsfolk choose a mayor, and the mayor runs the town.' }),
  box({ power: 'folk', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'City Mayor', ruler: 'Mayor', houses: ['Mayor and council'], line: 'The citizens choose a mayor, who runs the city through its clerks.' }),
  box({ power: 'folk', way: 'council', band: 'small', tiers: ['thorp', 'hamlet', 'village'], name: 'Elder Council', ruler: 'First Elder', houses: ['Informal elder consensus', 'Village elder'], line: 'The oldest heads of the place decide things together, and people follow them out of custom.' }),
  box({ power: 'folk', way: 'council', band: 'town', tiers: ['town'], name: 'Town Council', ruler: 'First Councillor', rollShare: { town: 0.75 }, houses: ['Town council'], line: 'A few elected townsfolk see to the taxes, the laws and the streets.' }),
  box({ power: 'folk', way: 'council', band: 'town', tiers: ['town'], name: 'Council of Notables', ruler: 'First Councillor', rollShare: { town: 0.25 }, houses: ['Town council'], line: 'The best-known families of the town hold the seats on its council.' }),
  box({ power: 'folk', way: 'council', band: 'large', tiers: ['city'], name: 'City Council', ruler: 'First Councillor', houses: ['City administration'], line: 'The council governs the city, and sees to its taxes, its laws and its streets.' }),
  box({ power: 'folk', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Grand Council', ruler: 'First Councillor', rollShare: { metropolis: 0.75 }, houses: ['City administration'], line: 'A great council runs the metropolis, and every other office answers to it.' }),
  box({ power: 'folk', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Senate', ruler: 'First Senator', rollShare: { metropolis: 0.25 }, houses: ['City administration'], line: "The city's leading citizens sit for life and govern together." }),
  box({ power: 'folk', way: 'council', band: 'large', tiers: ['city', 'metropolis'], name: 'City-State Council', ruler: 'First Councillor', fact: 'cityState', houses: ['City-state government'], line: 'The city answers to no lord and no crown, and its own council decides everything.' }),
  box({ power: 'folk', way: 'assembly', band: 'small', tiers: ['thorp', 'hamlet', 'village'], name: 'Household Council', ruler: 'Speaker of the Households', rollShare: { village: 0.7 }, houses: ['Head-of-household consensus'], line: 'Every household sends its head, and every voice counts the same.' }),
  box({ power: 'folk', way: 'assembly', band: 'small', tiers: ['village'], name: 'Commons Assembly', ruler: 'Speaker of the Assembly', rollShare: { village: 0.3 }, line: 'Everyone grown may come, speak and vote, with land or without.' }),
  box({ power: 'folk', way: 'assembly', band: 'town', tiers: ['town'], name: 'Town Assembly', ruler: 'Speaker of the Assembly', line: 'The townsfolk gather, argue and vote, and the majority decides.' }),
  box({ power: 'folk', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: 'City Assembly', ruler: 'Speaker of the Assembly', houses: ['Democratic assembly'], line: 'The citizens gather, argue and vote, and the majority decides.' }),
  box({ power: 'folk', way: 'steward', band: 'small', tiers: ['thorp', 'hamlet', 'village'], name: 'Elder Stewardship', ruler: 'Steward', houses: ["Lord's reeve"], line: 'The land belongs to someone who lives elsewhere, and one of the elders answers for it.' }),
  box({ power: 'folk', way: 'steward', band: 'town', tiers: ['town'], name: 'Civic Stewardship', ruler: 'Civic Steward', line: 'The town belongs to a ruler who lives elsewhere, and one of its officials runs it in that name.' }),
  box({ power: 'folk', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Civic Stewardship', ruler: 'Civic Steward', houses: ['City administration'], line: 'The city belongs to a ruler who lives elsewhere, and one of its officials runs it in that name.' }),
  // crime: Organized Crime: the folk's own names, each with the maker's line of its own
  box({ power: 'crime', way: 'office', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: "Headman's Authority", femaleName: "Headwoman's Authority", ruler: 'Headman', femaleRuler: 'Headwoman', rollShare: { village: 0.65 }, houses: ['Household elder', 'Village headman'], line: 'People still bring their disputes to the same door, and the gang decides the answers.' }),
  box({ power: 'crime', way: 'office', band: 'small', tiers: ['village'], name: 'Elected Overseer', ruler: 'Overseer', rollShare: { village: 0.35 }, houses: ['Village reeve'], line: 'People still bring their disputes to the same door, and the gang decides the answers.' }),
  box({ power: 'crime', way: 'office', band: 'town', tiers: ['town'], name: 'Town Mayor', ruler: 'Mayor', houses: ['Mayor and council'], line: 'The mayor was bought before the vote.' }),
  box({ power: 'crime', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'City Mayor', ruler: 'Mayor', houses: ['Mayor and council'], line: 'The mayor signs, and someone else decides what is put on the desk.' }),
  box({ power: 'crime', way: 'council', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Elder Council', ruler: 'First Elder', houses: ['Informal elder consensus', 'Village elder'], line: 'The elders still sit, and each of them owes the gang a favour.' }),
  box({ power: 'crime', way: 'council', band: 'town', tiers: ['town'], name: 'Town Council', ruler: 'First Councillor', rollShare: { town: 0.75 }, houses: ['Town council'], line: 'The seats on the council are bought, and the buyer sits in none of them.' }),
  box({ power: 'crime', way: 'council', band: 'town', tiers: ['town'], name: 'Council of Notables', ruler: 'First Councillor', rollShare: { town: 0.25 }, houses: ['Town council'], line: 'The seats on the council are bought, and the buyer sits in none of them.' }),
  box({ power: 'crime', way: 'council', band: 'large', tiers: ['city'], name: 'City Council', ruler: 'First Councillor', houses: ['City administration'], line: 'The council votes, and the gangs know the result the night before.' }),
  box({ power: 'crime', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Grand Council', ruler: 'First Councillor', rollShare: { metropolis: 0.75 }, houses: ['City administration'], line: 'The council votes, and the gangs know the result the night before.' }),
  box({ power: 'crime', way: 'council', band: 'large', tiers: ['metropolis'], name: 'Senate', ruler: 'First Senator', rollShare: { metropolis: 0.25 }, houses: ['City administration'], line: 'The council votes, and the gangs know the result the night before.' }),
  box({ power: 'crime', way: 'council', band: 'large', tiers: ['city', 'metropolis'], name: 'City-State Council', ruler: 'First Councillor', fact: 'cityState', houses: ['City-state government'], line: 'The council votes, and the gangs know the result the night before.' }),
  box({ power: 'crime', way: 'assembly', band: 'small', tiers: ['village'], name: 'Household Council', ruler: 'Speaker of the Households', rollShare: { village: 0.7 }, line: 'The households still vote, and they know who is counting.' }),
  box({ power: 'crime', way: 'assembly', band: 'small', tiers: ['village'], name: 'Commons Assembly', ruler: 'Speaker of the Assembly', rollShare: { village: 0.3 }, line: 'The households still vote, and they know who is counting.' }),
  box({ power: 'crime', way: 'assembly', band: 'town', tiers: ['town'], name: 'Town Assembly', ruler: 'Speaker of the Assembly', line: 'Anyone may vote, and the gangs count who voted for what.' }),
  box({ power: 'crime', way: 'assembly', band: 'large', tiers: ['city', 'metropolis'], name: 'City Assembly', ruler: 'Speaker of the Assembly', houses: ['Democratic assembly'], line: 'The citizens vote, and the crime bosses pay for the crowd.' }),
  box({ power: 'crime', way: 'steward', band: 'small', tiers: ['hamlet', 'village'], handTiers: ['thorp'], name: 'Elder Stewardship', ruler: 'Steward', houses: ["Lord's reeve"], line: 'The steward sends the accounts to the owner and the money to the gang.' }),
  box({ power: 'crime', way: 'steward', band: 'town', tiers: ['town'], name: 'Civic Stewardship', ruler: 'Civic Steward', line: 'The steward sends the accounts to the owner and the money to the gangs.' }),
  box({ power: 'crime', way: 'steward', band: 'large', tiers: ['city', 'metropolis'], name: 'Civic Stewardship', ruler: 'Civic Steward', houses: ['City administration'], line: 'The steward sends the accounts to the owner and the money to the crime bosses.' }),
  // occupiers: one government a size, never rolled (R-10)
  box({ power: 'occupiers', way: 'office', band: 'small', tiers: ['thorp', 'hamlet', 'village'], name: 'Occupation Authority', ruler: 'Occupation Captain', line: 'An officer of the occupying force gives the orders, and the old ways last only where the occupiers allow them.' }),
  box({ power: 'occupiers', way: 'office', band: 'town', tiers: ['town'], name: 'Occupation Authority', ruler: 'Occupation Governor', line: 'An officer of the occupying force governs, and the old laws stand only where the occupiers allow them.' }),
  box({ power: 'occupiers', way: 'office', band: 'large', tiers: ['city', 'metropolis'], name: 'Occupation Authority', ruler: 'Occupation Governor', line: 'An officer of the occupying force governs, and the old laws stand only where the occupiers allow them.' }),
]);

/** Every closed box, and why. @type {Readonly<Record<string, string>>} */
export const CLOSED_BOXES = Object.freeze({
  'nobility.small.office': 'whoever a lord sends to a village is a steward, and that box stands beside this one',
  'nobility.small.council': 'one manor, one family, and nobody to share with',
  'nobility.small.assembly': 'one manor, one family',
  'nobility.town.assembly': "a town's landed families are a handful, and a handful is a council",
  'merchants.small.assembly': 'too few traders to fill a room',
  'military.small.assembly': "where everyone can hold a spear, that is the households' assembly",
  'mages.small.assembly': 'too few mages to fill a room',
  'artisans.small.crown': 'a craft family owns a workshop, not the land',
  'artisans.small.assembly': 'the crafts of a village fit round one table',
  'folk.town.crown': 'a family that rules a town by blood is the Gentry',
  'folk.large.crown': 'a family that rules a city by blood is the Nobility',
  'crime.small.crown': "its boxes are the Officials' and the Elders', and neither has a crown for it to wear",
  'crime.town.crown': "its boxes are the Officials' and the Elders', and neither has a crown for it to wear",
  'crime.large.crown': "its boxes are the Officials' and the Elders', and neither has a crown for it to wear",
  'occupiers.small.crown': 'a conqueror who takes the crown is the new lord, and the occupation is over',
  'occupiers.town.crown': 'a conqueror who takes the crown is the new lord, and the occupation is over',
  'occupiers.large.crown': 'a conqueror who takes the crown is the new king or queen, and the occupation is over',
  'occupiers.small.council': 'an occupation has one government at every size, and one officer gives its orders',
  'occupiers.town.council': 'an occupation has one government at every size, and one officer gives its orders',
  'occupiers.large.council': 'an occupation has one government at every size, and one officer gives its orders',
  'occupiers.small.assembly': 'nobody is asked',
  'occupiers.town.assembly': 'nobody is asked',
  'occupiers.large.assembly': 'nobody is asked',
  'occupiers.small.steward': 'the officer already answers to a ruler elsewhere, and one name says it',
  'occupiers.town.steward': 'the officer already answers to a ruler elsewhere, and one name says it',
  'occupiers.large.steward': 'the officer already answers to a ruler elsewhere, and one name says it',
});

/** @typedef {Readonly<Record<string, ReadonlyArray<number>>>} WayRows  a size -> the five weights, in the order of WAYS */
/** @param {Record<string, number[]>} r @returns {WayRows} */
const rows = (r) => Object.freeze(r);

/** THE WEIGHTS OF THE ONE ROLL, in a hundred, by power and size. @type {Readonly<Record<GridPower, WayRows>>} */
export const WAY_ROWS = Object.freeze({
  nobility: rows({ hamlet: [54, 0, 0, 0, 46], village: [54, 0, 0, 0, 46], town: [40, 17, 17, 0, 26], city: [42, 18, 18, 6, 16], metropolis: [42, 18, 18, 6, 16] }),
  merchants: rows({ hamlet: [0, 36, 44, 0, 20], village: [8, 32, 42, 0, 18], town: [8, 22, 42, 18, 10], city: [8, 22, 42, 18, 10], metropolis: [8, 22, 42, 18, 10] }),
  religion: rows({ hamlet: [0, 52, 26, 8, 14], village: [8, 48, 24, 8, 12], town: [10, 43, 29, 8, 10], city: [12, 40, 30, 8, 10], metropolis: [12, 40, 30, 8, 10] }),
  military: rows({ hamlet: [0, 52, 30, 0, 18], village: [11, 52, 24, 0, 13], town: [13, 41, 26, 8, 12], city: [14, 40, 26, 8, 12], metropolis: [14, 40, 26, 8, 12] }),
  mages: rows({ village: [16, 32, 42, 0, 10], town: [12, 27, 43, 12, 6], city: [12, 25, 44, 13, 6], metropolis: [12, 25, 44, 13, 6] }),
  artisans: rows({ village: [0, 30, 50, 0, 20], town: [5, 17, 40, 30, 8], city: [5, 17, 40, 30, 8], metropolis: [5, 17, 40, 30, 8] }),
  folk: rows({ thorp: [6, 31, 33, 24, 6], hamlet: [6, 30, 37, 18, 9], village: [5, 30, 38, 18, 9], town: [0, 29, 43, 18, 10], city: [0, 26, 43, 22, 9], metropolis: [0, 26, 43, 22, 9] }),
  crime: rows({ hamlet: [0, 30, 55, 0, 15], village: [0, 28, 54, 10, 8], town: [0, 24, 52, 12, 12], city: [0, 24, 52, 12, 12], metropolis: [0, 24, 52, 12, 12] }),
  occupiers: rows({ thorp: [0, 100, 0, 0, 0], hamlet: [0, 100, 0, 0, 0], village: [0, 100, 0, 0, 0], town: [0, 100, 0, 0, 0], city: [0, 100, 0, 0, 0], metropolis: [0, 100, 0, 0, 0] }),
});

/** The sizes where only a maker's hand seats that power. @type {Readonly<Partial<Record<GridPower, WayRows>>>} */
export const WAY_ROWS_BY_HAND = Object.freeze({
  merchants: rows({ thorp: [0, 36, 44, 0, 20] }),
  religion: rows({ thorp: [0, 57, 28, 0, 15] }),
  military: rows({ thorp: [0, 52, 30, 0, 18] }),
  mages: rows({ hamlet: [0, 38, 50, 0, 12], thorp: [0, 38, 50, 0, 12] }),
  artisans: rows({ hamlet: [0, 30, 50, 0, 20], thorp: [0, 30, 50, 0, 20] }),
  crime: rows({ thorp: [0, 30, 55, 0, 15] }),
});

/** A town whose Military holds the seat with neither a garrison nor a hired company: no soldiers, no Soldiers' Assembly. */
const MILITARY_TOWN_WITHOUT_SOLDIERS = Object.freeze([14, 45, 28, 0, 13]);

/** THE WAYS A CRISIS'S COUNCIL STANDS OVER: every one but a crown, whose ruler keeps it in a siege. */
const UNCROWNED = Object.freeze(WAYS.filter((w) => w !== 'crown'));

/** The governments of a crisis: by a fact, never by a roll. The occupiers' own stands in the grid.
 * A CRISIS'S COUNCIL IS THE EXPRESSION OF ONE POWER (R89, the owner's word of 2026-12-22): the War Council is the Military's, the
 * Quarantine Council Religion's. Under any other holder the holder's own government governs through the crisis.
 * @typedef {Object} CrisisGovernment
 * @property {string} kind       the crisis entry's type
 * @property {string} name
 * @property {Way|null} way      a council, or null where the standing way stays (a regency)
 * @property {string|null} ruler the title it brings; null: the standing ruler keeps the standing title
 * @property {GridPower|null} power the power it expresses: it governs only while that power holds the seat; null: no power's (a regency)
 * @property {ReadonlyArray<Way>} over  the standing ways it stands over
 * @property {string} line
 */
/** In the order they win in where two stand at once: the first that fits the power in the seat (an occupation before all). @type {ReadonlyArray<Readonly<CrisisGovernment>>} */
export const CRISIS_GOVERNMENTS = Object.freeze([
  Object.freeze({ kind: 'under_siege', power: 'military', name: 'War Council', way: /** @type {Way} */ ('council'), ruler: null, over: UNCROWNED, line: 'Until the siege ends, a few people decide everything, from the watch to the bread.' }),
  Object.freeze({ kind: 'wartime', power: 'military', name: 'War Council', way: /** @type {Way} */ ('council'), ruler: null, over: UNCROWNED, line: 'Until the war ends, a few people decide who fights and what is spared for it.' }),
  Object.freeze({ kind: 'plague_onset', power: 'religion', name: 'Quarantine Council', way: /** @type {Way} */ ('council'), ruler: null, over: UNCROWNED, line: 'Until the sickness passes, a few people decide who comes in and who goes out.' }),
  Object.freeze({ kind: 'succession_void', power: null, name: 'Regency', way: null, ruler: 'Regent', over: Object.freeze(/** @type {Way[]} */ (['crown'])), line: 'The ruler is gone and no heir is agreed, so a regent governs until one is.' }),
]);

/** THE REBELS OF A REVOLT AND OF AN INSURGENCY, by the names the crisis step pushes. */
const REBELS = Object.freeze(["People's Council", 'Reform Movement', "Commons' Reform Assembly", "Journeymen's League", 'Loyalist Noble Opposition',
  "Reform Stewards' Coalition", 'Revolt Leadership']);
/**
 * THE POWERS A CRISIS RAISES OF ITS OWN (R123), by the names the crisis step pushes: each wants what no standing power wants. Those who
 * hold the food in a famine; the creditors of a debt; the rival faith of a conversion; the newcomers of an arrival.
 */
const RAISED = Object.freeze(['Grain Holders', "Creditor's Representative", 'New Faith Community', 'Reform Congregation', 'Underground Old Faith',
  "Newcomers' Settlement"]);

/**
 * THE ROWS A CRISIS BRINGS (R81 and R123, the owner's words of 2026-12-22: a crisis boosts the power that already stands, and raises a
 * power of its own only where that power is significantly different from the standing ones). By the names the crisis step pushes
 * (`power/stressFactions.js`), read by `power/seatedRoster.js` before the contest:
 *   `stays`   the Occupiers and those who resist them, the rebels and the powers a crisis raises of its own, each whole;
 *   `joins`   the row goes and its figure joins the power named here (nothing is added where that power is not on the list);
 *   any other row a crisis brings goes and joins nobody: its factor on the standing power is the boost (the councils, the
 *   hunters, the claimants, the noble creditors), or it leans on no power (an inquiry, a split realm's blocs, emigrants, peace).
 * `rebels` and `raised` name the two groups that stand wherever their crisis does (`density/applyDensityLaw.js`). A raised power is of
 * no standing power's kind (`data/blocNames.js :: raisedByCrisis`), so no house of the place stands behind it for its kind.
 */
export const CRISIS_ROWS = Object.freeze({
  rebels: REBELS,
  raised: RAISED,
  stays: Object.freeze(['Occupation Authority', 'Resistance Network', ...REBELS, ...RAISED]),
  joins: Object.freeze(/** @type {Readonly<Record<string, string>>} */ ({
    'Abolitionist Network': 'Revolt Leadership', 'Conversion Enforcement Office': 'Religion',
  })),
});
/** Is this the rebels' name, or that of a power a crisis raised of its own? @param {string} born the name the crisis step pushed @returns {boolean} */
export const isPowerOfACrisis = (born) => REBELS.includes(born) || RAISED.includes(born);

/** @typedef {Readonly<{ power: GridPower, way: Way, tiers: ReadonlyArray<string>, binds: boolean }>} GovernmentHouse */
/** @param {GridPower} power @param {Way} way @param {string[]} tiers @param {boolean} [binds] @returns {GovernmentHouse} */
const house = (power, way, tiers, binds = false) => Object.freeze({ power, way, tiers: Object.freeze(tiers), binds });
/** THE GOVERNMENT HOUSES: whose each one is and which way its own words tell. `binds`: forced by the maker, it binds the way.
 * @type {Readonly<Record<string, GovernmentHouse>>} */
export const GOVERNMENT_HOUSES = Object.freeze({
  'Informal elder consensus': house('folk', 'council', ['thorp', 'hamlet', 'village'], true),
  'Village elder': house('folk', 'council', ['village']),
  'Head-of-household consensus': house('folk', 'assembly', ['thorp'], true),
  'Household elder': house('folk', 'office', ['thorp'], true),
  'Village headman': house('folk', 'office', ['hamlet', 'village'], true),
  'Village reeve': house('folk', 'office', ['village']),
  "Lord's reeve": house('folk', 'steward', ['thorp'], true),
  "Lord's steward": house('nobility', 'steward', ['hamlet', 'village'], true),
  "Lord's appointee": house('nobility', 'office', ['town'], true),
  'Noble governor': house('nobility', 'office', ['city', 'metropolis'], true),
  'Royal seat': house('nobility', 'crown', ['city', 'metropolis'], true),
  'Town council': house('folk', 'council', ['town']),
  'Mayor and council': house('folk', 'office', ['town', 'city', 'metropolis']),
  'City administration': house('folk', 'council', ['city', 'metropolis']),
  'City-state government': house('folk', 'council', ['city', 'metropolis']),
  'Democratic assembly': house('folk', 'assembly', ['city', 'metropolis'], true),
  'Merchant oligarchy': house('merchants', 'council', ['town', 'city', 'metropolis'], true),
  'Guild governance': house('artisans', 'council', ['town'], true),
  'Guild consortium': house('artisans', 'council', ['city', 'metropolis'], true),
});

/** THE NAMES OF BEFORE THE GRID, as saved places hold them: the power and the way each tells. @type {Readonly<Record<string, readonly [GridPower, Way]>>} */
const OLD_NAMES = Object.freeze(/** @type {Record<string, [GridPower, Way]>} */ ({
  'Elder Council': ['folk', 'council'],
  'Free Elder Council': ['folk', 'council'],
  'Elder Consensus': ['folk', 'council'],
  'Household Council': ['folk', 'assembly'],
  "Headman's Authority": ['folk', 'office'],
  'Elected Reeve': ['folk', 'office'],
  'Commons Assembly': ['folk', 'assembly'],
  'Town Mayor': ['folk', 'office'],
  'Town Council': ['folk', 'council'],
  'City Council': ['folk', 'council'],
  'Grand Council': ['folk', 'council'],
  'City-State Council': ['folk', 'council'],
  'Mixed Council': ['folk', 'council'],
  'Democratic assembly': ['folk', 'assembly'],
  "Workers' Assembly": ['folk', 'assembly'],
  'Grand Commons Assembly': ['folk', 'assembly'],
  'Council of Notables': ['folk', 'council'],
  Senate: ['folk', 'council'],
  'Council of Aldermen': ['folk', 'council'],
  'Feudal Stewardship': ['nobility', 'steward'],
  'Feudal Appointee': ['nobility', 'office'],
  'Noble Governorship': ['nobility', 'office'],
  'Ducal Governorship': ['nobility', 'office'],
  'Royal Authority': ['nobility', 'crown'],
  'Noble Regency': ['nobility', 'crown'],
  'Militia Command': ['military', 'office'],
  'Garrison Command': ['military', 'office'],
  'Military Council': ['military', 'council'],
  'Military City Council': ['military', 'council'],
  'Grand Military Council': ['military', 'council'],
  'Priestly Guidance': ['religion', 'office'],
  'Temple Council': ['religion', 'council'],
  'High Temple Council': ['religion', 'council'],
  'Theocratic Council': ['religion', 'council'],
  'High Theocratic Council': ['religion', 'council'],
  'Church Council': ['religion', 'council'],
  'Ecclesiastical Council': ['religion', 'council'],
  'Merchant Council': ['merchants', 'council'],
  'Merchant City Council': ['merchants', 'council'],
  'Grand Merchant Senate': ['merchants', 'council'],
  'Merchant oligarchy': ['merchants', 'council'],
  'Grand Merchant Oligarchy': ['merchants', 'council'],
  'Merchant Guild Council': ['merchants', 'council'],
  'Grand Guild Consortium': ['merchants', 'council'],
  'Guild Council': ['artisans', 'council'],
  'Guild Authority': ['artisans', 'council'],
  'Grand Guild Council': ['artisans', 'council'],
  "Guildmasters' Moot": ['artisans', 'council'],
  'Guildhall Council': ['artisans', 'council'],
  'Grand Guild Assembly': ['artisans', 'assembly'],
  'Arcane Council': ['mages', 'council'],
  'Arcane Senate': ['mages', 'council'],
  'Grand Arcane Council': ['mages', 'council'],
  'Circle of Adepts': ['mages', 'council'],
  'Council of Syndics': ['crime', 'council'],
  'Corrupt Council': ['crime', 'council'],
  'Corrupt City Council': ['crime', 'council'],
  'Shadow Senate': ['crime', 'council'],
  'Corrupt Oligarchy': ['crime', 'council'],
  'Shadowed Council': ['crime', 'council'],
  'Foreign Stewardship': ['occupiers', 'steward'],
  'Foreign Administration': ['occupiers', 'steward'],
  'Occupation Authority': ['occupiers', 'office'],
  'Martial Administration': ['occupiers', 'office'],
}));
/** The occupiers' authority as it was born before the grid, with the occupiers' town before it. */
const OLD_OCCUPIER = /\boccupation authority$/i;

/** Every name a government of the grid can wear, a crisis's own included, in both forms. @type {ReadonlyArray<string>} */
export const ALL_GOVERNMENT_NAMES = Object.freeze([...new Set([
  ...GOVERNMENT_BOXES.flatMap((b) => (b.femaleName ? [b.name, b.femaleName] : [b.name])), ...CRISIS_GOVERNMENTS.map((c) => c.name),
])]);
/** Every name a government was born with before the grid (some of them kept). @type {ReadonlyArray<string>} */
export const OLD_GOVERNMENT_NAMES = Object.freeze(Object.keys(OLD_NAMES));

/**
 * The five weights of the one roll for a seat (a maker's hand may seat a power at a size of its by-hand rows), or null
 * where the power has no row at that size: a Nobility in a thorp (R-9).
 * @param {{ kind: unknown, tier: unknown, facts?: GridFacts }} at @returns {ReadonlyArray<number>|null}
 */
export function wayRowOf({ kind, tier, facts }) {
  const power = gridPowerOf(kind);
  const t = String(tier ?? '').toLowerCase();
  if (power === 'military' && t === 'town' && facts && !facts.soldiers) return MILITARY_TOWN_WITHOUT_SOLDIERS;
  return WAY_ROWS[power][t] ?? WAY_ROWS_BY_HAND[power]?.[t] ?? null;
}

/**
 * The box a seat of `kind` has at `tier` under `way`; null where it is closed.
 * @param {{ kind: unknown, tier: unknown, way: unknown, share?: number, facts?: GridFacts }} at
 *   share: where the one number of the roll fell inside the way it drew (0 to 1); facts: what stands in the place
 * @returns {Readonly<GovernmentBox>|null}
 */
export function boxFor({ kind, tier, way, share = 0, facts }) {
  const power = gridPowerOf(kind);
  const t = String(tier ?? '').toLowerCase();
  const open = GOVERNMENT_BOXES.filter((b) => b.power === power && b.way === way
    && (b.tiers.includes(t) || b.handTiers?.includes(t)) && !(b.needs && facts && !facts[b.needs]));
  const told = open.find((b) => b.fact && facts?.[b.fact]);
  if (told) return told;
  const dealt = open.filter((b) => !b.fact);
  let left = share;
  for (const b of dealt) {
    left -= b.rollShare?.[t] ?? 1;
    if (left < 0) return b;
  }
  return dealt[dealt.length - 1] ?? null;
}

/**
 * The Elders' or the Officials' box at a size: the reader's face of any seat. It is always a box: no way takes the plain
 * council of the size, and a crown that the folk do not have (a town and larger) is read as their office.
 * @param {{ tier: unknown, way?: unknown, share?: number, facts?: GridFacts }} at @returns {Readonly<GovernmentBox>}
 */
export function folkBoxFor({ tier, way, share = 0, facts }) {
  const at = { kind: 'folk', tier: WAY_ROWS.folk[String(tier ?? '').toLowerCase()] ? tier : 'town', share, facts };
  return /** @type {Readonly<GovernmentBox>} */ (boxFor({ ...at, way })
    ?? boxFor({ ...at, way: way === 'crown' ? 'office' : 'council' }));
}

/**
 * WHAT A BOX IS, FOR THE READERS OF A GOVERNMENT, written by hand so that no reader guesses from a word:
 * [ruler, family, order, war, law, mandate, sovereign], by power and way. `ruler` is the kind of `facts/rulerKindLabel.js`,
 * with `officer` for the one person a trade, an army, a guild or a tower puts in the seat; `family` the title family of
 * `governmentFamily.js`; order, war, law and mandate the classes of `domain/seat/formPatterns.js`; `sovereign`, a lord, a
 * crown or an occupier stands over the place. Whether a body rules, whether the seat is a crown's and the household's own
 * council follow from the way and the box.
 * @typedef {readonly [string, string, 'lawful'|'none', 'martial'|'pacifist'|'none', 'royal'|'centre'|'none', 'royal'|'theocracy'|'none', boolean]} VerdictRow
 * @type {Readonly<Record<Exclude<GridPower, 'crime'>, Partial<Record<Way, VerdictRow>>>>}
 */
const VERDICT_ROWS = Object.freeze({
  nobility: { crown: ['lord', 'sovereign', 'lawful', 'none', 'royal', 'royal', true], office: ['lord', 'appointed', 'none', 'none', 'none', 'none', true], council: ['council', 'council', 'none', 'none', 'centre', 'none', true], assembly: ['council', 'assembly', 'none', 'none', 'centre', 'none', true], steward: ['lord', 'appointed', 'none', 'none', 'royal', 'royal', true] },
  merchants: { crown: ['lord', 'sovereign', 'lawful', 'pacifist', 'royal', 'royal', true], office: ['officer', 'merchant', 'none', 'pacifist', 'centre', 'none', false], council: ['council', 'merchant', 'none', 'pacifist', 'centre', 'none', false], assembly: ['council', 'merchant', 'none', 'pacifist', 'centre', 'none', false], steward: ['officer', 'appointed', 'none', 'pacifist', 'centre', 'none', false] },
  religion: { crown: ['lord', 'sovereign', 'lawful', 'none', 'royal', 'theocracy', true], office: ['priest', 'faith', 'lawful', 'none', 'none', 'theocracy', false], council: ['priest', 'faith', 'lawful', 'none', 'centre', 'theocracy', false], assembly: ['council', 'faith', 'none', 'none', 'centre', 'theocracy', false], steward: ['officer', 'appointed', 'none', 'none', 'none', 'theocracy', false] },
  military: { crown: ['lord', 'sovereign', 'lawful', 'martial', 'royal', 'royal', true], office: ['officer', 'military', 'lawful', 'martial', 'none', 'none', false], council: ['council', 'military', 'lawful', 'martial', 'centre', 'none', false], assembly: ['council', 'military', 'none', 'martial', 'centre', 'none', false], steward: ['officer', 'appointed', 'lawful', 'martial', 'none', 'none', false] },
  mages: { crown: ['lord', 'sovereign', 'lawful', 'none', 'royal', 'royal', true], office: ['officer', 'arcane', 'none', 'none', 'none', 'none', false], council: ['council', 'arcane', 'none', 'none', 'centre', 'none', false], assembly: ['council', 'arcane', 'none', 'none', 'centre', 'none', false], steward: ['officer', 'appointed', 'none', 'none', 'none', 'none', false] },
  artisans: { crown: ['lord', 'sovereign', 'lawful', 'none', 'royal', 'royal', true], office: ['officer', 'guild', 'none', 'none', 'centre', 'none', false], council: ['council', 'guild', 'none', 'none', 'centre', 'none', false], assembly: ['council', 'guild', 'none', 'none', 'centre', 'none', false], steward: ['officer', 'appointed', 'none', 'none', 'centre', 'none', false] },
  folk: { crown: ['elder', 'sovereign', 'none', 'none', 'none', 'none', false], office: ['mayor', 'headman', 'none', 'none', 'none', 'none', false], council: ['council', 'council', 'none', 'none', 'centre', 'none', false], assembly: ['council', 'assembly', 'none', 'none', 'centre', 'none', false], steward: ['lord', 'appointed', 'none', 'none', 'royal', 'royal', true] },
  occupiers: { office: ['occupier', 'appointed', 'lawful', 'martial', 'none', 'none', true] },
});
/** The names of the folk whose own words say more than their way does: the ruler's kind, the title family. */
const FOLK_NAMED = Object.freeze(/** @type {Record<string, readonly [string, string]>} */ ({
  "Headman's Authority": ['elder', 'headman'], 'Elder Council': ['elder', 'elders'], 'Household Council': ['elder', 'elders'],
}));
/** The office a name is (the keys of `domain/facts/officeForms.js`). @type {Readonly<Record<string, string>>} */
const OFFICE_OF_NAME = Object.freeze({
  'Elder Council': 'elders', 'Household Council': 'elders', "Headman's Authority": 'headman', 'Town Mayor': 'mayor', 'City Mayor': 'mayor',
  'Elected Overseer': 'reeve', 'Feudal Stewardship': "lord's steward", 'Elder Stewardship': "lord's steward",
});

/**
 * @typedef {Object} GovernmentVerdicts
 * @property {string} ruler     the kind of the one who rules
 * @property {boolean} body     a body of more than one rules
 * @property {string[]} office  the office keys the name holds
 * @property {boolean} sovereign  a lord, a crown or an occupier stands over the place
 * @property {{ row: string, family: string, crown: boolean, household: boolean, order: string, war: string, faith: { law: string, mandate: string, rule: string } }} form
 */
/** The verdicts of a box: Organized Crime's are the folk's but for whose row it is. @param {Readonly<GovernmentBox>} b @returns {GovernmentVerdicts} */
export function verdictsOfBox(b) {
  const power = b.power === 'crime' ? 'folk' : b.power;
  const [ruler, family, order, war, law, mandate, sovereign] = /** @type {VerdictRow} */ (VERDICT_ROWS[power][b.way]);
  const named = power === 'folk' ? FOLK_NAMED[b.name] : undefined;
  const office = OFFICE_OF_NAME[b.name];
  return {
    ruler: named?.[0] ?? ruler,
    body: b.way === 'council' || b.way === 'assembly',
    office: office ? [office] : [],
    sovereign,
    form: {
      row: KIND_OF_POWER[b.power],
      family: named?.[1] ?? family,
      crown: b.way === 'crown',
      household: b.name === 'Household Council',
      order,
      war,
      faith: { law, mandate, rule: mandate === 'theocracy' ? 'theocracy' : mandate === 'royal' ? 'traditional' : 'other' },
    },
  };
}

/** Does the box have two forms, so that the ruler's sex is dealt with it? @param {GovernmentBox|null|undefined} b @returns {boolean} */
export const boxHasTwoForms = (b) => !!(b && (b.femaleName || b.femaleRuler));

/**
 * A box as the government a record holds (the `Government` of `domain/seat/governmentRecord.js`). A council and an
 * assembly have no one ruler: their first member's title stays on the box (`box.ruler`) and `title` is null.
 * @param {Readonly<GovernmentBox>} b @param {{ sex?: RulerSex|null }} [at]
 */
export function governmentOfBox(b, { sex = null } = {}) {
  const her = sex === 'female';
  const body = b.way === 'council' || b.way === 'assembly';
  return {
    way: b.way,
    box: b.key,
    name: (her && b.femaleName) || b.name,
    title: body ? null : (her && b.femaleRuler) || b.ruler,
    desc: b.line,
    modifier: null,
    modifiers: /** @type {string[]} */ ([]),
    verdicts: verdictsOfBox(b),
  };
}

/**
 * The government of a crisis over a standing one, or null where that crisis brings none (a regency stands over a crown
 * alone; the occupiers' own is a box of the grid). The seat, its power and the standing government are untouched.
 * @param {ReadonlyArray<string>} kinds the types of the crises that stand @param {{ way: Way|null, verdicts: GovernmentVerdicts }} standing
 * @param {unknown} holder the kind of the power in the seat: a council governs only where it is that power's own (R89)
 */
export function governmentOfCrisis(kinds, standing, holder) {
  const power = gridPowerOf(holder);
  const c = CRISIS_GOVERNMENTS.find((x) => kinds.includes(x.kind) && (x.power === null || x.power === power)
    && (standing.way === null ? x.way !== null : x.over.includes(standing.way)));
  if (!c) return null;
  const martial = c.name === 'War Council';
  return {
    kind: c.kind,
    government: {
      way: c.way ?? standing.way,
      box: null,
      name: c.name,
      title: c.ruler,
      desc: c.line,
      modifier: null,
      modifiers: /** @type {string[]} */ ([]),
      verdicts: c.way === null ? standing.verdicts : /** @type {GovernmentVerdicts} */ ({
        ruler: 'council', body: true, office: [], sovereign: standing.verdicts.sovereign,
        form: { row: standing.verdicts.form.row, family: 'council', crown: false, household: false, order: martial ? 'lawful' : 'none', war: martial ? 'martial' : 'none', faith: { law: 'centre', mandate: 'none', rule: 'other' } },
      }),
    },
  };
}

/**
 * The power and the way a saved place's government name tells, with its box at that size (null where the grid has none
 * there); null for a name nobody here wrote (a maker's own). A crisis's council tells no power: it is whoever holds the seat.
 * @param {unknown} name @param {{ tier?: unknown }} [at]
 * @returns {{ power: GridPower|null, kind: string|null, way: Way, box: Readonly<GovernmentBox>|null, crisis: boolean } | null}
 */
export function boxOfOldName(name, { tier } = {}) {
  if (typeof name !== 'string') return null;
  const bare = name.trim().replace(/ Ascendant$/, '');
  if (CRISIS_GOVERNMENTS.some((c) => c.name === bare && c.way)) return { power: null, kind: null, way: 'council', box: null, crisis: true };
  const grid = GOVERNMENT_BOXES.find((b) => b.name === bare || b.femaleName === bare);
  const told = OLD_NAMES[bare] ?? OLD_NAMES[String(currentGovernmentName(bare))]
    ?? (OLD_OCCUPIER.test(bare) ? /** @type {const} */ (['occupiers', 'office']) : grid ? /** @type {const} */ ([grid.power, grid.way]) : null);
  if (!told) return null;
  const [power, way] = told;
  const held = GOVERNMENT_BOXES.find((b) => b.power === power && b.way === way && b.name === bare && b.tiers.includes(String(tier ?? '')));
  return { power, kind: KIND_OF_POWER[power], way, box: held ?? boxFor({ kind: power, tier, way }), crisis: false };
}

/**
 * A government's name as a page prints it (R-15): a name born before the grid takes its capitals, and every other name,
 * a maker's own included, is returned as it is. The record is never rewritten.
 * @template T @param {T} name @returns {T|string}
 */
export function printedGovernmentName(name) {
  return capitalGovernmentName(name);
}
