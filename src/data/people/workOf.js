/**
 * data/people/workOf.js: WHAT A PERSON DOES, for the lines that speak of two people at one work, of a post, of customers or of
 * things made. A card's category is too wide for that: a magistrate and a toll-keeper are both of the government, and a banker
 * and a salt master both of the trade, but neither pair trained together or shares a client. A face is read by its title (the
 * words before any comma), as the card stores it. Pure data and its readers; no draw.
 *
 *   sameWork(a, b)     the two do one work: one house's family, one title, or one of the works below
 *   holdsPost(card)    the place was given to them and can be given to another (a harbour, a courthouse, a parish)
 *   hasCustomers(card) people come to them to buy, or to be served for money
 *   makesThings(card)  something is made under their roof
 *   servesOffice(card) public money or public orders pass through their hands
 *   measuresOut(card)  something is weighed, measured or poured for a buyer
 *   takesGoodsIn(card) goods come and go at their door
 *
 * A card that carries no category (a stand-in, a person the maker added in words) is not judged: `workKnown` says so.
 * @enforced-by tests/domain/people/linesThatFit.test.js
 */

/** @typedef {Record<string, any> | null | undefined} Card */
/** The titles are a matcher's words and are never printed: regex literals, as `personMention.js` holds its own, so no count of the copy reads them; the curly mark stands for the title's straight one. */
const words = (/** @type {RegExp} */ list) => Object.freeze(list.source.replaceAll('\u2019', '\'').split(', ').map((w) => `the ${w}`));

/** The works, each with the titles that do it. A title may stand in two. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const WORKS = Object.freeze({
  faith: words(/senior priest, senior priestess, priest, priestess, chief priest, chief priestess, high priest, high priestess, senior abbot, senior abbess, abbot, abbess, dean, new preacher, archdruid, grove elder/),
  arms: words(/garrison commander, watch commander, watch captain, watch sergeant, castellan, militia captain, company captain, blade captain, lodge master, warden/),
  lodging: words(/innkeeper, coaching-inn keeper, tavern keeper, alewife, brewster, waystation keeper/),
  drink: words(/brewer, brewster, alewife, maltster, vintner/),
  metal: words(/master smith, smith, master metalworker, smelt master/),
  wood: words(/master carpenter, carpenter, sawyer, woodcarver/),
  cloth: words(/master weaver, tailor, dyer, fuller/),
  hides: words(/tanner, master tanner, master furrier/),
  fish: words(/master fishmonger, fishmonger/),
  healing: words(/midwife, healer, apothecary, hospital’s master, keeper of the sick/),
  magic: words(/wizard, hedge wizard, guild archmage, enchanter, alchemist, chancellor/),
  letters: words(/sage, librarian, chronicler, scribe, scroll scribe/),
  horses: words(/stable master, stable keeper, horse-coper/),
  dealing: words(/senior guild master, luxury merchant, warehouse factor, exchange master, exchange’s steward, auctioneer, grain factor/),
  lending: words(/banker, pawnbroker, creditor’s agent/),
  law: words(/chief magistrate, magistrate, investigator/),
  gaol: words(/prison warden, gaoler/),
  dues: words(/customs collector, toll-keeper/),
  stores: words(/master of granaries, granary keeper, granary reeve/),
  ruling: words(/lord, lady, monarch, mayor, governor, steward, head of the Manor, head of the Gentry, eldest, village elder, chief administrator, first councillor, lord’s appointee/),
  gangs: words(/gang boss, undercity boss, rookery boss, guildmaster of thieves/),
  smuggling: words(/smuggler, network’s head, black marketeer, fence/),
  pleasure: words(/madam, district madam, keeper of the house, keeper of the houses/),
  gaming: words(/house boss, pit boss/),
  secrets: words(/whisper broker, network’s spider, watcher/),
  killing: words(/guild’s master, killer/),
  fronts: words(/front man, nominal owner/),
  stage: words(/theatre manager, impresario, troupe leader, musician, college master/),
  charters: words(/senior charter master, charter master/),
  poor: words(/workhouse master, almoner, foundling-mother, foundling-keeper/),
  pits: words(/mine captain, quarry master/),
  baking: words(/master baker/),
  meat: words(/master butcher/),
});

/** The places that were given, and can be given to another. */
const POSTS = new Set([...WORKS.faith, ...WORKS.arms, ...WORKS.law, ...WORKS.gaol, ...WORKS.dues, ...WORKS.stores, ...WORKS.poor, ...WORKS.charters, ...words(
  /hospital’s master, keeper of the sick, crier, postmaster, post’s master, mint master, assayer, librarian, chancellor, college master, theatre manager, impresario, arena master, lanista, exchange master, exchange’s steward, senior guild master, senior craft-guild master, guild archmage, hiring master, carriers’ master, steward, chief administrator, first councillor, lord’s appointee, governor, mayor, mine captain, quarry master, harbour master, wharfinger, creditor’s agent, investigator/)]);
/** The public offices: public money or public orders pass through their hands. */
const OFFICES = new Set([...WORKS.law, ...WORKS.gaol, ...WORKS.dues, ...WORKS.stores, ...WORKS.ruling, ...words(/crier, postmaster, mint master, assayer, workhouse master, arena master, harbour master, garrison commander, watch commander, watch captain, castellan/)]);
/** Those nobody buys from. */
const NO_CUSTOMERS = new Set([...WORKS.faith, ...WORKS.law, ...WORKS.gaol, ...WORKS.dues, ...WORKS.stores, ...WORKS.ruling, ...WORKS.poor, ...words(
  /garrison commander, watch commander, watch captain, watch sergeant, castellan, militia captain, lodge master, warden, crier, mint master, hospital’s master, keeper of the sick, investigator, creditor’s agent, watcher, chancellor/)]);
/** Those who are paid for a service, a bed or a place, and hand no wares over a counter. */
const NO_WARES = new Set([...WORKS.lodging, ...WORKS.stage, ...WORKS.pleasure, ...WORKS.gaming, ...WORKS.charters, ...WORKS.gangs, ...WORKS.killing, ...WORKS.secrets, ...WORKS.arms, ...words(
  /bath-keeper, fortune teller, midwife, healer, sage, banker, stable master, stable keeper, carriers’ master, exchange master, exchange’s steward, auctioneer, arena master, lanista, hiring master, network’s head, post’s master, postmaster, guild archmage, wizard, mine captain, quarry master, beast master, head shepherd/)]);
/** Those under whose roof something is made. */
const MAKERS = new Set([...WORKS.metal, ...WORKS.wood, ...WORKS.cloth, ...WORKS.hides, ...WORKS.drink, ...WORKS.baking, ...words(
  /senior craft-guild master, cobbler, potter, bowyer, cooper, brickmaker, ropemaker, chandler, glassmaker, cartographer, printer, enchanter, alchemist, apothecary, jeweller, scroll scribe, master shipwright, collier/)]);

/** Those who sell by no scale, jug or yard: a passage, a book lent, a dream, a hoard. */
const NO_SCALES = new Set(words(
  /circle-keeper, librarian, chronicler, dream-keeper, golem-master, necromancer-overseer, skydock master, planar factor, master of the hunt, dragon, camp overseer, camp foreman, ferry keeper, ferryman, boat-master, boat-headman, barge master, wharfinger, thatcher, nominal owner/).map((t) => t.toLowerCase()));
/** Those who keep a house and take in no goods there. */
const NO_GOODS_IN = new Set([...WORKS.healing.filter((t) => /midwife|healer/.test(t)), ...WORKS.charters, ...words(
  /circle-keeper, librarian, chronicler, dream-keeper, dragon, sage, fortune teller, musician, college master, guild archmage, wizard, head shepherd, camp overseer, camp foreman, banker/)]);

/** @param {Card} card @returns {string} the card's title, as its house's face or its own */
const titleOf = (card) => String(card?.title || card?.institution?.title || card?.role || '').split(',')[0].trim().toLowerCase();
/** @type {Map<string, Set<string>>} each title's works */
const BY_TITLE = new Map();
for (const [work, titles] of Object.entries(WORKS)) for (const t of titles) BY_TITLE.set(t.toLowerCase(), (BY_TITLE.get(t.toLowerCase()) ?? new Set()).add(work));

/** Whether a card says enough of itself to be judged. @param {Card} card @returns {boolean} */
export const workKnown = (card) => typeof card?.category === 'string' && titleOf(card) !== '';

/** Whether two people do one work. @param {Card} a @param {Card} b @returns {boolean} */
export function sameWork(a, b) {
  const [one, two] = [titleOf(a), titleOf(b)];
  if (one !== '' && one === two) return true;
  const [ia, ib] = [a?.institution, b?.institution];
  if (ia?.kind === 'house' && ib?.kind === 'house' && ia.family && ia.family === ib.family) return true;
  const theirs = BY_TITLE.get(two);
  return !!theirs && [...(BY_TITLE.get(one) ?? [])].some((work) => theirs.has(work));
}
/** @param {Card} card @returns {boolean} */
export const holdsPost = (card) => POSTS.has(titleOf(card));
/** @param {Card} card @returns {boolean} */
export const servesOffice = (card) => OFFICES.has(titleOf(card)) || (card?.category === 'government');
/** @param {Card} card @returns {boolean} */
export const hasCustomers = (card) => !NO_CUSTOMERS.has(titleOf(card)) && !['government', 'religious', 'criminal'].includes(String(card?.category)) && /** @type {{ kind?: unknown } | null | undefined} */ (card?.institution)?.kind !== 'power'; // the face of a power keeps no house of its own
/** Whether wares are bought and sold under their roof. @param {Card} card @returns {boolean} */
export const sellsWares = (card) => hasCustomers(card) && !NO_WARES.has(titleOf(card));
/** Whether something is weighed, measured or poured for a buyer under their roof. @param {Card} card @returns {boolean} */
export const measuresOut = (card) => !NO_SCALES.has(titleOf(card)) && (sellsWares(card) || isOfWork(card, 'drink') || isOfWork(card, 'baking'));
/** Whether goods come and go at their door. @param {Card} card @returns {boolean} */
export const takesGoodsIn = (card) => hasCustomers(card) && !NO_GOODS_IN.has(titleOf(card));
/** @param {Card} card @returns {boolean} */
export const makesThings = (card) => MAKERS.has(titleOf(card));
/** Whether a card is of one named work. @param {Card} card @param {string} work @returns {boolean} */
export const isOfWork = (card, work) => BY_TITLE.get(titleOf(card))?.has(work) === true;

const DECADES = Object.freeze({ twenties: 20, thirties: 30, forties: 40, fifties: 50, sixties: 60, seventies: 70, eighties: 80 });
/** The least years of a stored rough age ("mid-thirties": 34), or null where the card holds none. @param {Card} card @returns {number | null} */
export function leastYearsOf(card) {
  const m = /^(?:(early|mid|late)[\s-]+)?(twenties|thirties|forties|fifties|sixties|seventies|eighties)$/.exec(String(card?.physical?.age ?? '').trim().toLowerCase());
  return m ? DECADES[/** @type {keyof typeof DECADES} */ (m[2])] + (m[1] === 'mid' ? 4 : m[1] === 'late' ? 7 : 0) : null;
}
/**
 * By how many years the first is the elder of the second (below nothing, the younger); null where one holds no age.
 * @param {Card} a @param {Card} b @returns {number | null}
 */
export function yearsBetween(a, b) {
  const [one, two] = [leastYearsOf(a), leastYearsOf(b)];
  return one === null || two === null ? null : one - two;
}
