/**
 * domain/rumors/heldByTheCard.js: WHETHER A PERSON'S OWN CARD, OR A TIE OF THEIRS, BEARS OUT A SMALL TALE ABOUT THEM.
 *
 *   smallTaleHeld(settlement, npc, matter)   true where a dead wrong rumour of this matter would be no dead wrong one, or
 *                                            could not be told of this person at all (no scales, no back door)
 *
 * A DEAD WRONG RUMOUR STAYS WRONG: the maker is told "False", so the matter is read beside the secret, the hook and the hidden
 * ties of the one it names, and where any of them speaks of the like it is passed over for the next matter (`townRumors.js`).
 * The words are read wide on purpose: a tale passed over costs nothing, one called false beside the card that bears it out
 * breaks the page. A TALE OF A TRADE'S FAULT ASKS A TRADE: scales and measures of one who sells wares, ale or bread; goods at the
 * back door of one who keeps a house that people come to.
 * A FACT THE RECORD DOES NOT STATE REFUSES NOTHING: a person whose card holds no category (one its maker wrote) is not judged.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1VoicesRumours.test.js
 */
import { hasCustomers, isOfWork, sellsWares, workKnown } from '../../data/people/workOf.js';
import { bondsOf, secretIsOfHeart } from '../voices/bonds.js';

/** @typedef {Record<string, unknown>} Rec */
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {Rec[]} */
const recordsOf = (v) => /** @type {Rec[]} */ ((Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object' && !Array.isArray(x)));

/** The words of a card that speak of the like of each small tale. @type {Readonly<Record<string, RegExp>>} */
const LIKE = Object.freeze({
  'short-weight': /\b(?:weigh\w*|weights?|scales?|measures?|waters? (?:the|its|down)|thins|stretch\w*|short(?:er)?|light(?:er)?|cheap\w*|poor(?:er)?|spoil\w*|musty|mouldy|rott\w*|false|fake\w*|flawed|worthless|cop(?:y|ies|ied)|overcharg\w*|charges?|prices?|difference|pads|mix(?:es|ed)?|cheat\w*|pocket\w*|change|fillers?|keeps back|sells?|sold|selling|passes off|green (?:wood|planks))\b/i,
  'night-goods': /\b(?:nights?|dark|dusk|stolen|steal\w*|stole|thie(?:f|ves)\w*|smuggl\w*|contraband|forbidden|fence|hidden holds?|false (?:floors?|bottoms?|papers)|back (?:door|room)s?|front for|under the counter|cargo|crates?|shipments?|carts?|loads?|parcels?|goods|manifest|brands cut|without (?:inspection|recording|the tally|the toll)|never (?:asks?|say|says|signs?)|give no names|weapons|uncertain provenance|someone else's (?:woods|land)|other people's|beyond the|hidden|hides? (?:a|for)|smuggler)\b/i,
  'favour-bought': /\b(?:brib\w*|bought|favou?rs?|paid|pays?|paying|payments?|payroll|fees?|takes? (?:a (?:cut|bribe|share)|coin|money)|took (?:the )?(?:money|payment)|in return|in exchange|look(?:ed)? (?:away|the other way)|promot\w*|appointment|higher place|forged papers|licensed|patron|someone in authority|in the government|officials?|lower duties|someone else's work|permission)\b/i,
  sweetheart: /\b(?:sweethearts?|love (?:affair|charm)|forbidden love|lovers?|sleeping with|second family|a family (?:in another|elsewhere)|in secret|visits to a widow|leaving a house|fallen in love|one of their children is not theirs|private meetings)\b/i,
  debt: /\b(?:owes?|owed|owing|debts?|debtor|lender|loans?|the note on|interest payment|wants? (?:it settled|paying)|pays off|landlord)\b/i,
});

/** Those whose card says they sell, and who hand nobody a measure of anything: `workOf.js` reads them as traders for the ties' sake. */
const NO_COUNTER = /^the (?:circle-keeper|librarian|chronicler|dream-keeper|golem-master|necromancer-overseer|skydock master|planar factor|master of the hunt|dragon|camp (?:overseer|foreman)|ferry keeper|ferryman|boat-master|boat-headman|barge master|wharfinger|thatcher|nominal owner)\b/i;
/** Those who keep a house and take in no goods there. */
const NO_GOODS = /^the (?:circle-keeper|librarian|chronicler|dream-keeper|dragon|midwife|healer|sage|fortune teller|musician|college master|head shepherd|camp (?:overseer|foreman)|charter master|senior charter master|banker)\b/i;

/** The same, of those who work magic at home: a row of its own, so no alternation mixes their words with the others'. */
const NO_GOODS_EITHER = /^the (?:guild archmage|wizard)\b/i;

/** Whether the trade of a person admits the tale at all. @param {Rec} npc @param {string} matter @returns {boolean} */
function tradeAdmits(npc, matter) {
  if (matter !== 'short-weight' && matter !== 'night-goods') return true;
  if (!workKnown(npc)) return true;
  const title = str(npc.title) || str(npc.role);
  const house = /** @type {Rec | undefined} */ (npc.institution)?.kind === 'house';
  if (!house) return false;
  return matter === 'short-weight' ? !NO_COUNTER.test(title) && (sellsWares(npc) || isOfWork(npc, 'drink') || isOfWork(npc, 'baking'))
    : !NO_GOODS.test(title) && !NO_GOODS_EITHER.test(title) && hasCustomers(npc);
}

/** A tie nobody is told of: one's handler, or a dealing with those outside the law. @param {Rec} t @returns {boolean} */
const isHiddenTie = (t) => t.covert === true || /^handler_|_crim_/.test(str(t.archetypeKey));

/**
 * @param {Rec} s the settlement @param {Rec | null | undefined} npc the one the tale is told of @param {string} matter one of the small matters, or `debt`
 * @returns {boolean}
 */
export function smallTaleHeld(s, npc, matter) {
  return !!npc && Object.hasOwn(LIKE, matter) && (!tradeAdmits(npc, matter) || cardBearsOut(s, npc, matter));
}

/**
 * Whether the card itself, or a hidden tie, speaks of the like. @param {Rec} s @param {Rec} npc @param {string} matter @returns {boolean}
 */
export function cardBearsOut(s, npc, matter) {
  if (!Object.hasOwn(LIKE, matter)) return false;
  const secret = /** @type {Rec | null} */ (npc.secret && typeof npc.secret === 'object' ? npc.secret : null);
  const card = [str(secret?.what), ...(Array.isArray(npc.plotHooks) ? npc.plotHooks : []).map(str)].join(' | ');
  if (LIKE[matter].test(card)) return true;
  if (matter === 'debt') return false;
  const id = str(npc.id);
  const ties = recordsOf(s.relationships).filter((t) => str(t.from) === id || str(t.to) === id);
  if (matter !== 'short-weight' && (ties.some(isHiddenTie) || !!npc.allegiance)) return true;
  return matter === 'sweetheart' && (secretIsOfHeart(npc) || bondsOf(s).get(id)?.present?.kind === 'courting');
}

/** Whether a tie of two people that is no open quarrel still says they are at odds, or may be. @param {Rec} t @returns {boolean} */
export const isUneasyTie = (t) => isHiddenTie(t) || /^(?:family_complication|wary_alliance)$/.test(str(t.archetypeKey));
