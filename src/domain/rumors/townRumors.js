/**
 * domain/rumors/townRumors.js: THE TOWN'S OWN RUMORS (the owner's word of 2026-12-14 on the Rumors tab, ruled N-108 point
 * 2; RUMORS 1). In code the set is `townRumors`: "the town's talk" already names five grounds of the voices.
 *
 *   townRumorsOf(settlement)    the town's one set of rumors, in a fixed order (memoised on the record)
 *   rumorFactsOf(settlement)    the facts the set and its guard read (memoised on the record)
 *   rumorAdmitted(rumor, facts) THE GUARD: every limit of the ruling, asked of one rumor; every rumor drawn passes it
 *   deadWrongDrawOf(settlement) the ordered draw of a dead wrong rumor's targets, made WITHOUT READING THE TRUTH
 *
 * ONE SET A TOWN, READ AT VIEW TIME: nothing is stored, no birth moves. The same town always holds the same set while its
 * stored facts stand: every draw stands on the one door of the stored seed where the record holds one (`rumorDrawOf`;
 * T-18 point 2), else on the town's key, with a matter's own ids. It draws
 * from stored facts alone: people's secrets; the houses of crime the town holds, by their catalogue kind; the town's
 * trouble and the power its stored stakes say gains by it; cold ties; cold powers; debts; the wants the powers' demand
 * holds; an open bond between two of the roster (`bonds.js`).
 *
 * THREE KINDS, mixed so that none shows its kind in its words:
 *   true     it points at a stored matter and does not tell all; it never restates a secret
 *   half     the right matter with ONE thing wrong (the person, the house, the power or the side); where the wrong thing
 *            is a person the rumor is held to a false rumor's limits, since it accuses one the record does not
 *   false    dead wrong: aimed at one the record gives the town a reason to distrust (a cold tie, a power cold to the
 *            seat's, one who came grown), DRAWN WITHOUT READING THE TRUTH; its matter from FALSE_MATTERS alone; where its
 *            matter names two, the second is drawn from the same aim. IT STAYS WRONG (T-2 point 5 (b)): for this alone
 *            the draw reads the truth of the one matter it would speak of, and passes over a matter the record holds of
 *            those it names. Its note reads the truth: 'something' where the record holds a matter of the one named,
 *            else 'nothing'.
 * THE WORDS ARE BLIND TO THE KIND (RUMORS REDESIGN 1; T-1 point 3 (a)): an OPENED subject (OPEN_MATTERS) is taken by a
 * rumor of every kind, and its telling is drawn from one pool by one draw whatever its kind (`rumorWords.js`).
 * THE SECOND STEP (RUMORS REDESIGN 2; T-6 point 3): a trouble of the town and who gains by it, and bad blood between two
 * powers (POWER_MATTERS), are opened too. A dead wrong rumor of a trouble speaks of a trouble the town holds and names a
 * power of its roster THE RECORD GIVES AS NEITHER GAINING NOR LOSING BY IT (T-7 point 2: its stake "no stake yet", or none;
 * one that named a loser would be half right by chance); one of bad blood between two powers names two of the
 * roster between which the record holds none. Neither names a person, so the limit of the seat's head (of a person) does
 * not reach them: the seat's own power may be named. Each is drawn on keys alone, reading only the truth of its one matter.
 * THE LIMITS (the guard): no rumor is drawn from a house of crime the voices give no kind (`houseFamily.js ::
 * CRIMINAL_KINDS`, by catalogue id, never by a word), nor of a person of such a house, nor from a catalogue entry whose id
 * holds `slave` or `enslaved`; a rumor that accuses one the record does not never names a violent matter and never the
 * seat's head. A true rumor of a violent matter points and names no act (its words).
 * A RUMOR NAMES NO HOUSE THE ROSTER'S FILTER TAKES OUT (PEOPLE VOICES 5, unit 4): the houses it may name (a house of crime,
 * a front, a place where talk is heard) are drawn from the live roster (`institutionRoster.js :: liveInstitutions`); the
 * limits above are read over the whole roster, a ruined house's included, so its people stay as excluded as before.
 * THE COUNT FOLLOWS THE SIZE (`rumorsTuning.js`); a town whose record holds too little holds fewer.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/rumors/townRumors.test.js
 */
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';
import { RUMORS_TUNING } from './rumorsTuning.js';
import { CRIMINAL_KINDS, houseFamilyOf } from '../voices/houseFamily.js';
import { FAVOUR_OF, STRESS_FAMILY, TIE_GROUP } from '../voices/personGrounds.js';
import { rootsOf } from '../voices/roots.js';
import { bondsOf } from '../voices/bonds.js';
import { isUneasyTie, smallTaleHeld } from './heldByTheCard.js';
import { coldBetween } from './powersAtOdds.js';
import { storedRecordOf } from '../display/storedRecord.js';
import { debtorFirst } from '../../data/people/debtorOf.js'; import { cardHouseOf } from '../people/cardPowers.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { seedDrawOf } from '../display/seedDraw.js';
import { holdsMembership, rankIn } from '../people/membership.js';
import { derivePowerStrata } from '../dossier/powerStrata.js';
import { NPC_UNAVAILABLE_STATUSES } from '../entities/npcs.js';
import { SUPPLY_FACTION_WANTS } from '../../data/supplyGoods.js';
import { governmentMatchName } from '../../data/governmentNameAliases.js';

/** The kinds, in the order a place's draw reads the weights. */
export const RUMOR_KINDS = Object.freeze(/** @type {const} */ (['true', 'half', 'false']));
/**
 * A dead wrong rumor's matter: small things alone (the ruling's short fixed list), and the OPENED subjects, which a rumor of
 * every kind takes (RUMORS REDESIGN 1: "a debt dodged" is a debt; bad blood between two). A secret is no dead wrong
 * rumor's matter: the record gives a secret to almost everyone, so it would be said by chance (T-2 point 5 (b)).
 */
export const FALSE_MATTERS = Object.freeze(['short-weight', 'debt', 'night-goods', 'favour-bought', 'sweetheart', 'cold-tie', 'trouble', 'cold-power']);
/** THE OPENED SUBJECTS: each taken by a rumor of every kind, and told from one pool by one draw whatever the kind. */
export const OPEN_MATTERS = Object.freeze(['cold-tie', 'debt', 'trouble', 'cold-power']);
/** The opened subjects of the town's powers (RUMORS REDESIGN 2): they name powers and a trouble, never a person. */
export const POWER_MATTERS = Object.freeze(['trouble', 'cold-power']);
/** The opened subjects that name two persons: a dead wrong one draws its second from the same aim. */
const TWO_NAMED = Object.freeze(['cold-tie', 'debt']);
/** The matters that are of violence: never the matter of a rumor that accuses one the record does not. */
export const VIOLENT_MATTERS = Object.freeze(['crime.killing']);
/** The sources. */
export const RUMOR_SOURCES = Object.freeze(['secret', 'crime', 'trouble', 'cold-tie', 'cold-power', 'debt', 'want', 'bond']);
/**
 * THE CUT LEADS WITH WHAT FEW TOWNS HOLD (N-112 point 1 (e)): a place of the set
 * tries these sources first, in a keyed order; then a cold tie and a want; a secret of the everyday kind last.
 */
export const RARE_SOURCES = Object.freeze(['trouble', 'cold-power', 'crime', 'debt']);
const SOURCE_TIERS = Object.freeze([RARE_SOURCES, Object.freeze(['cold-tie', 'want', 'bond']), Object.freeze(['secret'])]);
/** The families of house where talk is heard (a workshop, a pit or a show is often named for its trade's person). */
const PLACE_FAMILIES = Object.freeze(['inn', 'market', 'temple', 'water', 'grain', 'watch', 'care', 'learning']);
/** A catalogue id the set never draws from. */
const SLAVE_ID = /slave|enslaved/i;
/** A trouble the set may speak of: the voices' known troubles, less any that names a faith. */
const TROUBLE_SOURCES = Object.freeze(Object.keys(STRESS_FAMILY).filter((k) => k !== 'religious_conversion'));

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {Record<string, unknown> | null} a stored object (not a list), else null */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : null);
/** @param {unknown} v @returns {unknown[]} a stored list, else none */
const listOf = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {Record<string, unknown>[]} the stored objects of a stored list; an entry that is no object is read as nothing */
const recordsOf = (v) => listOf(v).map(rec).filter((x) => x !== null);
/** @param {Record<string, unknown>} s @returns {Record<string, unknown>[]} the town's stresses */
const stressesOf = (s) => recordsOf(Array.isArray(s.stress) ? s.stress : [s.stress]);
/**
 * THE RECORD'S "NO STAKE YET" (T-7 point 2): the reason a trouble's stakes give a power that neither gains nor loses by it,
 * read as the crisis module writes it (`crisisCast.js :: STAKE_REASONS.untouched`, pinned equal by the test; that module is
 * outside the rumors' imports).
 */
export const NO_STAKE_YET = 'it could side with either camp';
/**
 * The powers a trouble's stakes give ANY STAKE BUT "NO STAKE YET" (one that gains outright, a loss, a split that gains and
 * loses, a power the trouble raised): a dead wrong rumor of that trouble names none of them, so it names a power the record
 * gives as neither gaining nor losing by it (T-7 point 2), and "it does not profit" that power is true.
 * @param {Record<string, unknown>} s @param {string} type @returns {Set<string>}
 */
const stakedOf = (s, type) => new Set(stressesOf(s).filter((st) => str(st.type) === type)
  .flatMap((st) => recordsOf(rec(st.cast)?.stakes)
    .filter((k) => !(k.stake === 'split' && str(k.reason) === NO_STAKE_YET)).map((k) => str(k.factionId))));
/** The powers a trouble's stakes say gain outright by it. @param {Record<string, unknown>} s @param {string} type @returns {Set<string>} */
export const gainersOf = (s, type) => new Set(stressesOf(s).filter((st) => str(st.type) === type)
  .flatMap((st) => recordsOf(rec(st.cast)?.stakes).filter((k) => k.stake === 'gains').map((k) => str(k.factionId))));
/**
 * A CARD'S OWN WORD THAT ITS HOLDER OWES (the chair's find on RUMORS REDESIGN 2's unit 4): the secrets and the person's own
 * lines that say so, each a line of its pool as the card holds it (`{target}` a name; pinned to the pools by the test), and
 * the record's own reader of a secret that the holder owes a named person a debt (`npcData.js :: secretOwes`, read alike;
 * neither data file is in the rumors' imports). A dead wrong debt passes such a person over, so the maker's line "{target}
 * owes nobody." says nothing the target's own card contradicts. A secret is read here only to pass a rumor over.
 */
export const CARD_SAYS_OWES = Object.freeze({
  secrets: Object.freeze([
    'Owes a great deal to someone who would rather have the hold than the money',
    'Owes their life to someone who works against them',
    'Owes their life to {target}, and has never found a way to say it',
    'Owes a year of service to something in the woods, and the year has not yet been called in',
  ]),
  hooks: Object.freeze([
    "Someone is buying up their debts. They do not know who it is, or when the debts will be called in.",
    "They have inherited from a relative they never met, debts included.",
    'Their partner in a small venture has disappeared with the takings and left the debts in their name.',
    'Someone keeps paying their small debts before they can.',
    'The patron who got them their post has started asking for favours they cannot grant openly.',
  ]),
});
/** @param {string} line @returns {RegExp} a pool's line as the card holds it */
const lineShape = (line) => new RegExp(`^${line.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`);
const OWES_SECRETS = CARD_SAYS_OWES.secrets.map(lineShape);
/**
 * @param {Record<string, unknown>} s @param {Record<string, unknown> | undefined} n @returns {boolean} the person's own card says they owe
 */
const cardSaysOwes = (s, n) => {
  if (!n) return false;
  const secret = rec(n.secret)?.what;
  const what = typeof secret === 'string' ? secret : '';
  return recordsOf(s.npcs).some((y) => y !== n && typeof y.name === 'string' && y.name !== '' && what.startsWith(`Owes ${y.name} a debt`))
    || OWES_SECRETS.some((re) => re.test(what))
    || listOf(n.plotHooks).some((h) => CARD_SAYS_OWES.hooks.includes(String(h)));
};
/** @param {Record<string, unknown>} s @returns {Record<string, unknown>[]} the bonds and the bad blood between the town's powers */
const powerTiesOf = (s) => recordsOf(rec(s.powerStructure)?.factionRelationships);
/** @param {Record<string, unknown>} s @returns {string[]} the town's powers, by name, in the record's order */
const rosterOf = (s) => [...new Set(recordsOf(rec(s.powerStructure)?.factions).map((f) => str(f.faction)).filter(Boolean))];
/**
 * A NEW NAME DRAWS NO OTHER RUMOUR (the twenty-fifth chair, 2026-12-22; the owner's words of 17:01 UTC that day on names that change): every draw and
 * every id stands on the FIRST name a power bore, never on the one it bears now, so that a power the maker renames keeps its rumours, their ids, and
 * with them the maker's own words on them and what the share shows. A government's newer name is read as its old one (`governmentMatchName`).
 * @param {Record<string, unknown>} s @returns {Map<string, string>} each power's name now, to its first
 */
const firstNamesOf = (s) => new Map(recordsOf(rec(s.powerStructure)?.factions).map((f) => [str(f.faction), governmentMatchName(str(listOf(f.formerNames)[0]) || str(f.faction))]));
/** @param {string} key @returns {number} a draw in [0, 1) on the town's key, for a record that holds no seed */
const drawOf = (key) => mix32(fnv1a32(key)) / 4294967296;
/**
 * THE KEY'S REACH ON THE ONE DOOR (T-13 point 2; T-15 point 2; T-18 point 2): IN THE RUMORS EVERY DRAW STANDS ON THE DOOR
 * WHERE THE RECORD HOLDS A SEED (`display/seedDraw.js :: seedDrawOf`, made whole from the draw's own label and the stored
 * seed, which no reader is served); nothing new is stored. THE STORED SEED IS READ BY THE DOOR ALONE: no hash in the
 * rumors' files takes it, and the facts carry no copy of it. A RECORD THAT HOLDS NO SEED is dealt on the town's key as
 * before, for the maker's own page alone, and lifts nothing (`rumorWords.js :: rumorLiftable`).
 * @param {{ key: string, s: Record<string, unknown> }} facts @param {string} label the draw's own label @returns {number} a draw in [0, 1)
 */
export const rumorDrawOf = (facts, label) => seedDrawOf(facts.s, label) ?? drawOf(`${facts.key}::${label}`);
const UNAVAILABLE = new Set([...NPC_UNAVAILABLE_STATUSES, 'missing']);

/**
 * @typedef {object} RumorFacts
 * @property {string} key the town's key (its id, else its name), on which a record that holds no seed is dealt
 * @property {boolean} seeded the door gives a draw: the record holds a seed (asked of the door; the seed is not copied here)
 * @property {string} tier
 * @property {Map<string, Record<string, unknown>>} people the persons a rumor may name: named, present, not of an excluded house
 * @property {Set<string>} excludedPeople persons of a house the set never draws from
 * @property {Set<string>} excludedHouses catalogue ids (or names) the set never draws from
 * @property {Set<string>} seatHeads the head of each power of the seat
 * @property {Set<string>} seatNames
 * @property {Array<{ name: string, family: string }>} places the houses where talk is heard
 * @property {string[]} roster the town's powers, by name, in the record's order
 * @property {(name: string) => string} first the first name a power bore, on which it is drawn
 * @property {string[]} troubles the troubles the town holds that a rumor may speak of, in the record's order
 * @property {Record<string, unknown>} s the record
 */

// beside what was read of a copy stands the stored record it was read with: the record behind a copy can change while the copy stands
/** @type {WeakMap<object, { of: object, facts: RumorFacts }>} */ const FACTS = new WeakMap();
/** @type {WeakMap<object, ReadonlyArray<Rumor>>} */ const SETS = new WeakMap();

/** @param {Record<string, unknown>} s a narrated copy also knows whoever came to the settlement since @returns {RumorFacts} */
export function rumorFactsOf(s) {
  const of = storedRecordOf(s);
  const held = FACTS.get(s);
  if (held?.of === of) return held.facts;
  const config = rec(s.config);
  const institutions = recordsOf(s.institutions);
  const excludedHouses = new Set();
  /** @type {Map<string, Record<string, unknown>>} */ const houseByName = new Map();
  for (const inst of institutions) {
    const id = str(inst.catalogId) || str(inst.name);
    houseByName.set(str(inst.name), inst);
    if ((inst.category === 'Criminal' && !Object.hasOwn(CRIMINAL_KINDS, str(inst.catalogId))) || SLAVE_ID.test(id)) excludedHouses.add(id);
  }
  const npcs = recordsOf(s.npcs).filter((n) => str(n.id));
  const excludedPeople = new Set();
  /** @type {Map<string, Record<string, unknown>>} */ const people = new Map();
  for (const n of npcs) {
    const house = houseByName.get(cardHouseOf(/** @type {never} */ (n)) || str(n.institution));
    if (house && excludedHouses.has(str(house.catalogId) || str(house.name))) { excludedPeople.add(str(n.id)); continue; }
    if (str(n.name) && !n.ousted && !UNAVAILABLE.has(str(n.status))) people.set(str(n.id), n);
  }
  if (of !== s) for (const [id, n] of rumorFactsOf(of).people) if (!npcs.some((x) => str(x.id) === id)) people.set(id, n);
  const strata = derivePowerStrata(/** @type {never} */ (s), { audience: 'owner' });
  const ruler = strata.powers.find((p) => p.role === 'ruler') || null;
  const seatNames = new Set([ruler ? str(ruler.name) : '', ruler ? str(ruler.seatOf) : '', str(rec(s.powerStructure)?.governingName)].filter(Boolean));
  const seatHeads = new Set(npcs.filter((n) => [...seatNames].some((p) => rankIn(n, p) === 1)).map((n) => str(n.id)));
  const places = recordsOf(liveInstitutions(s))
    .filter((i) => !excludedHouses.has(str(i.catalogId) || str(i.name)))
    .map((i) => ({ name: str(i.name), family: houseFamilyOf(i) || '' }))
    .filter((p) => p.name && PLACE_FAMILIES.includes(p.family));
  const roster = rosterOf(s);
  const firstNames = firstNamesOf(s);
  const first = (/** @type {string} */ name) => firstNames.get(name) ?? name;
  const troubles = [...new Set(stressesOf(s).map((st) => str(st.type)).filter((type) => TROUBLE_SOURCES.includes(type)))];
  const facts = { key: str(s.id) || str(s.name), seeded: seedDrawOf(s, 'rumors.seeded') !== null, tier: str(s.tier) || str(config?.settType), people, excludedPeople, excludedHouses, seatHeads, seatNames, places, roster, first, troubles, s };
  FACTS.set(s, { of, facts });
  return facts;
}

/**
 * @typedef {object} Rumor
 * @property {string} id
 * @property {'true' | 'half' | 'false'} kind
 * @property {string} source one of RUMOR_SOURCES, or 'false'
 * @property {string} matter the pool's matter: a source, `crime.<kind>`, or one of FALSE_MATTERS
 * @property {string} [person] @property {string} [other] @property {string} [target] @property {string} [wrong]
 * @property {'person' | 'house' | 'power' | 'side' | null} wrongIs
 * @property {string} [house] a house of crime's catalogue id @property {string} [wrongHouse] a house's name
 * @property {string} [power] @property {string} [otherPower] @property {string} [rightPower] the right power of a half right rumor
 * @property {string} [trouble] @property {string} [want]
 * @property {string} [tie] a tie's id
 * @property {{ name: string, family: string } | null} place where it is heard
 * @property {'something' | 'nothing' | null} so a dead wrong rumor's note
 * @property {{ kind: 'person' | 'house' | 'power' | 'trade', id: string }} card the card that holds the matter
 */
/** @typedef {Partial<Rumor> & Pick<Rumor, 'matter' | 'card'>} RumorMatter what a true or a half right rumor of one matter holds */
/** @typedef {Partial<Rumor> & Pick<Rumor, 'source' | 'matter' | 'wrongIs' | 'card'>} RumorBody a rumor beside its id, kind, place and note */

/**
 * THE GUARD: every limit, asked of one rumor.
 * @param {Partial<Rumor> & Record<string, unknown>} r @param {RumorFacts} facts @returns {boolean}
 */
export function rumorAdmitted(r, facts) {
  if (!r || !RUMOR_KINDS.some((k) => k === str(r.kind))) return false;
  for (const id of [r.house, r.wrongHouse, r.trouble, r.want, r.power, r.otherPower, r.rightPower].map(str).filter(Boolean)) {
    if (SLAVE_ID.test(id) || facts.excludedHouses.has(id)) return false;
  }
  if (r.house && !Object.hasOwn(CRIMINAL_KINDS, str(r.house))) return false;
  if (r.want && (SUPPLY_FACTION_WANTS[str(r.want)] || []).some((g) => SLAVE_ID.test(g))) return false;
  if (r.trouble && !TROUBLE_SOURCES.includes(str(r.trouble))) return false;
  for (const id of [r.person, r.other, r.target, r.wrong].map(str).filter(Boolean)) {
    if (facts.excludedPeople.has(id) || !facts.people.has(id)) return false;
  }
  // THE SECOND STEP'S SUBJECTS: every power named of the town's roster, a trouble one the town holds, and no person named
  if (POWER_MATTERS.includes(str(r.matter))) {
    const powers = [r.power, r.otherPower, r.rightPower].map(str).filter(Boolean);
    if (!powers.length || !powers.every((p) => facts.roster.includes(p))) return false;
    if (str(r.matter) === 'trouble' && !facts.troubles.includes(str(r.trouble))) return false;
    if (r.kind === 'false' && [r.person, r.other, r.target, r.wrong].some((x) => str(x))) return false;
  }
  const accuses = (r.kind === 'false' && !POWER_MATTERS.includes(str(r.matter))) || (r.kind === 'half' && r.wrongIs === 'person');
  if (accuses) {
    if (VIOLENT_MATTERS.includes(str(r.matter))) return false;
    const accused = r.kind === 'false' ? str(r.target) : str(r.wrong);
    if (!accused || facts.seatHeads.has(accused)) return false;
    if (r.kind === 'false' && str(r.other) && facts.seatHeads.has(str(r.other))) return false;
  }
  if (r.kind === 'false' && !FALSE_MATTERS.includes(str(r.matter))) return false;
  return true;
}

/**
 * THE DEAD WRONG DRAW: the persons the record gives the town a reason to distrust (an end of a cold tie, a member of a
 * power cold to the seat's, one who came grown), in a keyed order; THEN, WIDENED WHEREVER NO LIMIT FORBIDS IT (T-2 point
 * 5 (c)), every other person the set may name but the seat's head, in a keyed order. It reads no secret's matter, no debt
 * and no house of crime.
 * @param {Record<string, unknown>} s @returns {string[]}
 */
export function deadWrongDrawOf(s) {
  const facts = rumorFactsOf(s);
  const reasons = new Set();
  for (const t of recordsOf(s.relationships)) {
    if (TIE_GROUP[str(t.type)] === 'rival') { reasons.add(str(t.from)); reasons.add(str(t.to)); }
  }
  // a pair's names as the record stores them; a name that is no text names no power of the seat, and no member holds it
  const coldToSeat = powerTiesOf(s).filter((r) => FAVOUR_OF[str(r.type)] === 'cold')
    .map((r) => listOf(r.pair).filter((p) => typeof p === 'string'))
    .filter((pair) => pair.some((p) => facts.seatNames.has(p)))
    .flatMap((pair) => pair.filter((p) => !facts.seatNames.has(p)));
  for (const [id, n] of facts.people) if (coldToSeat.some((p) => holdsMembership(n, p))) reasons.add(id);
  for (const [id, roots] of rootsOf(s)) if (roots.kind === 'came-grown') reasons.add(id);
  const keyed = (/** @type {string[]} */ ids) => ids.filter((id) => facts.people.has(id) && !facts.seatHeads.has(id))
    .sort((a, b) => rumorDrawOf(facts, `rumors.distrust::${a}`) - rumorDrawOf(facts, `rumors.distrust::${b}`) || (a < b ? -1 : 1));
  return [...keyed([...reasons]), ...keyed([...facts.people.keys()].filter((id) => !reasons.has(id)))];
}

/**
 * Every matter the record holds, by source, each with what a true, a half right rumor of it would say.
 * @param {RumorFacts} facts @param {boolean} [beside] whether what another page says is asked (false: the deal as it stood before it was, `dealtOf`)
 * @returns {Record<string, Array<{ key: string, true: RumorMatter, half: RumorMatter | null }>>}
 */
function mattersOf(facts, beside = true) {
  const { s, people, first } = facts;
  /** @type {Record<string, Array<{ key: string, true: RumorMatter, half: RumorMatter | null }>>} */
  const out = Object.fromEntries(RUMOR_SOURCES.map((src) => [src, []]));
  const ids = [...people.keys()];
  /** another person, keyed: never the seat's head, never one of `not` */
  const wrongPerson = (/** @type {string} */ k, /** @type {string[]} */ not, /** @type {(id: string) => boolean} */ fits = () => true) => {
    const pool = ids.filter((id) => !not.includes(id) && !facts.seatHeads.has(id));
    const at = Math.floor(rumorDrawOf(facts, `rumors.wrong::${k}`) * pool.length);
    return [...pool.slice(at), ...pool.slice(0, at)].find(fits) ?? null;
  };
  /** two people the record has at odds: a tale of bad blood between them is no wrong one, so the draw passes on to the next */
  const atOdds = (/** @type {string} */ x, /** @type {string} */ y) => recordsOf(s.relationships).some((t) => TIE_GROUP[str(t.type)] === 'rival' && [str(t.from), str(t.to)].includes(x) && [str(t.from), str(t.to)].includes(y));
  /** whether somebody owes a debt, by a tie or by their own card */
  const owes = (/** @type {string} */ id) => recordsOf(debtorFirst(s.relationships, s.npcs)).some((t) => str(t.type) === 'debtor_creditor' && str(t.from) === id) || cardSaysOwes(s, people.get(id));
  for (const [id, n] of people) {
    if (!n.secret) continue;
    const w = wrongPerson(`secret::${id}`, [id]);
    out.secret.push({ key: `secret::${id}`, true: { matter: 'secret', person: id, card: { kind: 'person', id } },
      half: w ? { matter: 'secret', person: id, wrong: w, wrongIs: 'person', card: { kind: 'person', id } } : null });
  }
  const trades = facts.places.filter((p) => ['market', 'inn', 'workshop', 'water', 'grain'].includes(p.family));
  // a house whose own keeper is one of the ring is no wrong house: the draw passes on to the next
  const rings = new Set(recordsOf(rec(s.powerStructure)?.factions).filter((f) => str(f.category) === 'criminal').map((f) => str(f.faction)));
  const inTheRing = new Set(recordsOf(s.npcs).filter((n) => recordsOf(n.memberships).some((m) => rings.has(str(m.power)))).map((n) => str(rec(n.institution)?.key)));
  for (const inst of recordsOf(liveInstitutions(s))) {
    const cid = str(inst?.catalogId);
    if (inst?.category !== 'Criminal' || !Object.hasOwn(CRIMINAL_KINDS, cid)) continue;
    const matter = `crime.${CRIMINAL_KINDS[cid]}`;
    const at = Math.floor(rumorDrawOf(facts, `rumors.front::${cid}`) * trades.length);
    const front = VIOLENT_MATTERS.includes(matter) ? null : [...trades.slice(at), ...trades.slice(0, at)].find((p) => !inTheRing.has(p.name)) ?? null;
    out.crime.push({ key: `crime::${cid}`, true: { matter, house: cid, card: { kind: 'house', id: cid } },
      half: front ? { matter, house: cid, wrongHouse: front.name, wrongIs: 'house', card: { kind: 'house', id: cid } } : null });
  }
  const stresses = stressesOf(s);
  const roster = new Set(rosterOf(s));
  for (const st of stresses) {
    const type = str(st.type);
    if (!TROUBLE_SOURCES.includes(type)) continue;
    const stakes = recordsOf(rec(st.cast)?.stakes).filter((k) => roster.has(str(k.factionId)));
    const losers = stakes.filter((k) => k.stake === 'loses').map((k) => str(k.factionId));
    for (const g of stakes.filter((k) => k.stake === 'gains')) {
      const power = str(g.factionId);
      const lose = losers.length ? losers[Math.floor(rumorDrawOf(facts, `rumors.side::${type}::${first(power)}`) * losers.length)] : null;
      out.trouble.push({ key: `trouble::${type}::${first(power)}`, true: { matter: 'trouble', trouble: type, power, card: { kind: 'power', id: power } },
        half: lose ? { matter: 'trouble', trouble: type, power: lose, rightPower: power, wrongIs: 'side', card: { kind: 'power', id: power } } : null });
    }
  }
  // who owes is read as the tie's sentence says it; the deal a maker's words are found in reads the tie as it is stored, as it did when they wrote
  for (const t of recordsOf(beside ? debtorFirst(s.relationships, s.npcs) : s.relationships)) {
    const a = str(t.from); const b = str(t.to);
    if (!people.has(a) || !people.has(b)) continue;
    if (TIE_GROUP[str(t.type)] === 'rival') {
      const w = wrongPerson(`tie::${str(t.id)}`, [a, b], (id) => !beside || !atOdds(a, id));
      out['cold-tie'].push({ key: `tie::${str(t.id)}`, true: { matter: 'cold-tie', person: a, other: b, tie: str(t.id), card: { kind: 'person', id: a } },
        half: w ? { matter: 'cold-tie', person: a, other: b, wrong: w, wrongIs: 'person', tie: str(t.id), card: { kind: 'person', id: a } } : null });
    }
    if (str(t.type) === 'debtor_creditor') {
      // one who is owed and owes somebody too is no wrong side: the tale of their debt is true of another, so it is not told half right
      /** @type {RumorMatter} */ const half = { matter: 'debt', person: b, other: a, wrongIs: 'side', tie: str(t.id), card: { kind: 'person', id: a } };
      out.debt.push({ key: `debt::${str(t.id)}`, true: { matter: 'debt', person: a, other: b, tie: str(t.id), card: { kind: 'person', id: a } }, half: beside && owes(b) ? null : half });
    }
  }
  const rels = powerTiesOf(s).map((r) => ({ type: r.type, pair: listOf(r.pair) }))
    .filter((r) => r.pair.length === 2 && r.pair.every((p) => roster.has(str(p))));
  for (const r of rels.filter((x) => FAVOUR_OF[str(x.type)] === 'cold')) {
    const [p, q] = r.pair.map(str);
    const close = rels.filter((x) => FAVOUR_OF[str(x.type)] === 'close' && x.pair.includes(p)).map((x) => str(x.pair.find((y) => y !== p)));
    // a friend of the first with whom the pages list a quarrel all the same is no wrong power: the draw passes on to the next
    const at = Math.floor(rumorDrawOf(facts, `rumors.power::${first(p)}::${first(q)}`) * close.length);
    /** @param {string} w @returns {RumorMatter} */ const tale = (w) => ({ matter: 'cold-power', power: p, otherPower: w, rightPower: q, wrongIs: 'power', card: { kind: 'power', id: p } });
    const w = [...close.slice(at), ...close.slice(0, at)].find((x) => !beside || !coldBetween(s, p, x));
    out['cold-power'].push({ key: `power::${first(p)}::${first(q)}`, true: { matter: 'cold-power', power: p, otherPower: q, card: { kind: 'power', id: p } }, half: w ? tale(w) : null });
  }
  for (const label of listOf(rec(s.economicState)?.factionWants)) {
    const want = str(label);
    const goods = Object.hasOwn(SUPPLY_FACTION_WANTS, want) ? SUPPLY_FACTION_WANTS[want] : [];
    if (!goods.length || goods.some((g) => SLAVE_ID.test(g))) continue;
    out.want.push({ key: `want::${want}`, true: { matter: 'want', want, card: { kind: 'trade', id: want } }, half: null });
  }
  // AN OPEN BOND between two of the roster (wed, or courting openly: `bonds.js`, the bonds' one door): true talk alone
  for (const [id, b] of bondsOf(s)) {
    const other = str(b?.present?.other);
    if (!other || !(id < other) || !people.has(id) || !people.has(other)) continue;
    out.bond.push({ key: `bond::${id}|${other}`, true: { matter: 'bond', person: id, other, card: { kind: 'person', id } }, half: null });
  }
  for (const src of RUMOR_SOURCES) out[src].sort((x, y) => rumorDrawOf(facts, `rumors.matter::${x.key}`) - rumorDrawOf(facts, `rumors.matter::${y.key}`) || (x.key < y.key ? -1 : 1));
  return out;
}

/** Whether a person falsely spoken of has something to hide: a secret, or money owed. @param {Record<string, unknown>} s @param {string} target @returns {'something' | 'nothing'} */
export function falseNoteOf(s, target) {
  return rumorFactsOf(s).people.get(target)?.secret || recordsOf(debtorFirst(s.relationships, s.npcs)).some((t) => t.type === 'debtor_creditor' && str(t.from) === target) ? 'something' : 'nothing';
}

/**
 * Every matter the record holds, by source, each with what a true and a half right rumour of it say (the set's own reading; a rumour's page reads it for
 * its ready ones, a test to hold the cut's order).
 * @param {Record<string, unknown>} s @returns {Record<string, Array<{ key: string, true: RumorMatter, half: RumorMatter | null }>>}
 */
export function rumorMattersOf(s) {
  return mattersOf(rumorFactsOf(s));
}

/**
 * THE TOWN'S ONE SET OF RUMORS.
 * @param {Record<string, unknown> | null | undefined} settlement @returns {ReadonlyArray<Rumor>}
 */
export function townRumorsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return Object.freeze([]);
  // every surface draws from the record as it is stored, whatever copy of it the surface prints (`display/storedRecord.js`)
  const stored = storedRecordOf(settlement);
  if (stored !== settlement) return townRumorsOf(stored);
  const held = SETS.get(settlement);
  if (held) return held;
  const out = Object.freeze(composeRumors(settlement));
  SETS.set(settlement, out);
  return out;
}

/**
 * A rumour's mark, the end of its id, drawn on what it says ('' where the record holds no seed). A house of crime is marked by the kind it was
 * first dealt as, so a kind put right (the rookery's) moves no id and with it none of its maker's words.
 * @param {RumorFacts} facts @param {string} kind @param {RumorBody} body @returns {string}
 */
function tagOf(facts, kind, body) {
  const dealt = body.house === 'rookery' ? { ...body, matter: 'crime.theft' } : body;
  const mark = seedDrawOf(facts.s, `rumors.id::${kind}::${JSON.stringify(dealt, (_key, v) => (typeof v === 'string' ? facts.first(v) : v))}`);
  return mark === null ? '' : `.${Math.floor(mark * 4294967296).toString(16).padStart(8, '0')}`;
}

/** The ids of the rumours their maker changed, deleted, or shows a share's readers (`rumoursKept.js`; `rumourEdits.js` reads the same store and imports this file). @param {Record<string, unknown>} s @returns {Set<string>} */
function handledIdsOf(s) {
  const stored = rec(rec(rec(s)?.dmNotes)?.rumours);
  return new Set([...Object.keys(rec(stored?.edits) ?? {}), ...listOf(stored?.removed).map(str), ...listOf(stored?.kept).map(str)].filter(Boolean));
}

/** @param {Record<string, unknown>} s @returns {Rumor[]} */
function composeRumors(s) {
  const facts = rumorFactsOf(s);
  // A RUMOUR ITS MAKER TOOK IN HAND STAYS THE ONE IT WAS, IN ITS PLACE: what they wrote on it stands on its id, so the places they wrote on are
  // kept from the deal as it stood before the other pages were asked, and the rest are dealt round them
  const handled = handledIdsOf(s);
  if (!handled.size) return named(facts, dealtOf(facts, true)).map(({ r }) => r);
  /** @type {Map<number, Dealt>} */ const kept = new Map();
  const missing = new Set(handled);
  const keep = (/** @type {Array<{ d: Dealt, r: Rumor }>} */ set) => set.reduce((n, { d, r }) => { if (!missing.has(r.id) || kept.has(d.at)) return n; kept.set(d.at, d); missing.delete(r.id); return n + 1; }, 0);
  const before = named(facts, dealtOf(facts, false));
  keep(before);
  // then the ones first met in a set dealt round those
  let now = named(facts, dealtOf(facts, true, kept));
  while (missing.size && keep(now)) now = named(facts, dealtOf(facts, true, kept));
  // and the ones met beside a kept rumour that its maker has since let go
  if ([...missing].some((id) => /^rumor\.\d/.test(id))) {
    for (const { d } of before) if (missing.size && !kept.has(d.at)) keep(named(facts, dealtOf(facts, true, new Map([...kept, [d.at, d]]))));
    now = named(facts, dealtOf(facts, true, kept));
  }
  return now.map(({ r }) => r);
}

/** What was dealt, each with its id and its note. @param {RumorFacts} facts @param {Dealt[]} dealt @returns {Array<{ d: Dealt, r: Rumor }>} */
function named(facts, dealt) {
  /** @type {Array<{ d: Dealt, r: Rumor }>} */ const out = [];
  for (const d of dealt) {
    const { kind, place, body } = d;
    // A RUMOR'S ID NAMES THE RUMOR ITSELF where the record holds a seed: a mark of lifting that names no rumor the record now
    // deals names no id of its set, and lifts nothing
    // (T-15 point 2 (f)); its mark is the door's draw on the rumor's own label (T-18 point 2 (a))
    const tag = tagOf(facts, kind, body);
    /** @type {Rumor} */ const r = { id: `rumor.${out.length + 1}${tag}`, kind, place, so: null, ...body };
    if (kind === 'false' && body.target) r.so = falseNoteOf(facts.s, body.target);
    if (rumorAdmitted(r, facts)) out.push({ d, r });
  }
  return out;
}

/** @typedef {{ at: number, kind: Rumor['kind'], place: Rumor['place'], body: RumorBody, key: string | null }} Dealt one place of the set: what was dealt to it, and the matter's key ('false' has none) */
/**
 * The set's places, each with what is dealt to it. @param {RumorFacts} facts @param {boolean} beside whether what the other pages say is asked before a
 * tale is called wrong @param {ReadonlyMap<number, Dealt>} [kept] places that hold what they held @returns {Dealt[]}
 */
function dealtOf(facts, beside, kept = new Map()) {
  const { s } = facts;
  const T = RUMORS_TUNING;
  const count = Object.hasOwn(T.countByTier, facts.tier) ? T.countByTier[/** @type {keyof typeof T.countByTier} */ (facts.tier)] : T.countDefault;
  const cap = Math.max(1, Math.ceil(count * T.sourceShare));
  const matters = mattersOf(facts, beside);
  const distrust = deadWrongDrawOf(s);
  const used = new Set([...kept.values()].map((d) => d.key).filter(Boolean));
  /** @type {Record<string, number>} */ const bySource = {};
  for (const d of kept.values()) if (d.key) bySource[d.body.source] = (bySource[d.body.source] || 0) + 1;
  let falseAt = 0;
  /** @type {Dealt[]} */ const out = [];
  let key = '';
  const totalWeight = RUMOR_KINDS.reduce((a, k) => a + T.kindWeights[/** @type {keyof typeof T.kindWeights} */ (k)], 0);
  /** @param {string} kind @param {number} i @returns {RumorBody | null} */
  const fill = (kind, i) => {
    if (kind === 'false') {
      if (falseAt >= distrust.length) return null;
      const target = distrust[falseAt];
      // the second named, where the matter names two: drawn from the same aim, never the target; where the aim holds no
      // second, the list's next matter that names one alone
      const others = distrust.filter((id) => id !== target);
      const other = others.length ? others[Math.floor(rumorDrawOf(facts, `rumors.false.other::${falseAt}`) * others.length)] : '';
      const at = Math.floor(rumorDrawOf(facts, `rumors.false::${falseAt}`) * FALSE_MATTERS.length);
      // IT STAYS WRONG: the one matter it would speak of is read, and passed over where the record holds it
      const ties = recordsOf(beside ? debtorFirst(s.relationships, s.npcs) : s.relationships);
      // a debt is held where a tie makes the one named a debtor, or where their own card says they owe (CARD_SAYS_OWES)
      const holds = (/** @type {string} */ m) => (m === 'debt' && (ties.some((t) => str(t?.type) === 'debtor_creditor' && str(t.from) === target) || cardSaysOwes(s, facts.people.get(target)) || ties.some((t) => str(t.tension).includes(`that ${str(facts.people.get(target)?.name)} is in debt`))))
        // a small tale is held where the person's own card or a hidden tie of theirs bears it out, or their trade has no such fault
        || (beside ? smallTaleHeld(s, facts.people.get(target), m) : m === 'sweetheart' && bondsOf(s).get(target)?.present?.kind === 'courting')
        || (m === 'cold-tie' && ties.some((t) => (TIE_GROUP[str(t?.type)] === 'rival' || (beside && isUneasyTie(t))) && [str(t.from), str(t.to)].includes(target) && [str(t.from), str(t.to)].includes(other)));
      // THE SECOND STEP: the powers and the trouble a dead wrong rumor of the town's powers names, drawn on keys alone; the
      // truth of its one matter is read (has this power a stake in this trouble; is there bad blood between these two), and
      // what the record holds is passed over
      const { first } = facts;
      const keyedPowers = (/** @type {string} */ what) => [...facts.roster]
        .sort((a, b) => rumorDrawOf(facts, `rumors.false.${what}::${falseAt}::${first(a)}`) - rumorDrawOf(facts, `rumors.false.${what}::${falseAt}::${first(b)}`) || (first(a) < first(b) ? -1 : 1));
      const powersOf = (/** @type {string} */ m) => {
        if (m === 'trouble') {
          const troubles = [...facts.troubles].sort((a, b) => rumorDrawOf(facts, `rumors.false.trouble::${falseAt}::${a}`) - rumorDrawOf(facts, `rumors.false.trouble::${falseAt}::${b}`) || (a < b ? -1 : 1));
          for (const trouble of troubles) {
            const staked = stakedOf(s, trouble);
            const power = keyedPowers('power').find((p) => !staked.has(p));
            if (power) return { trouble, power, card: { kind: /** @type {'power'} */ ('power'), id: power } };
          }
          return null;
        }
        const seconds = keyedPowers('other-power');
        for (const power of keyedPowers('power')) {
          const otherPower = seconds.find((q) => q !== power && !coldBetween(s, power, q, beside));
          if (otherPower) return { power, otherPower, card: { kind: /** @type {'power'} */ ('power'), id: power } };
        }
        return null;
      };
      for (let k = 0; k < FALSE_MATTERS.length; k += 1) {
        const matter = FALSE_MATTERS[(at + k) % FALSE_MATTERS.length];
        if (POWER_MATTERS.includes(matter)) {
          const named = powersOf(matter);
          if (!named) continue;
          falseAt += 1;
          return { source: 'false', matter, wrongIs: null, ...named };
        }
        if ((!other && TWO_NAMED.includes(matter)) || holds(matter)) continue;
        falseAt += 1;
        return { source: 'false', matter, target, ...(TWO_NAMED.includes(matter) ? { other } : {}), wrongIs: null, card: { kind: 'person', id: target } };
      }
      return null;
    }
    const order = SOURCE_TIERS.flatMap((tier) => [...tier].sort((a, b) => rumorDrawOf(facts, `rumors.source::${i}::${a}`) - rumorDrawOf(facts, `rumors.source::${i}::${b}`)));
    for (const src of order) {
      if ((bySource[src] || 0) >= cap) continue;
      const m = matters[src].find((x) => !used.has(x.key) && (kind === 'true' || x.half));
      const held = m && (kind === 'true' ? m.true : m.half);
      if (!m || !held) continue;
      used.add(m.key); key = m.key;
      bySource[src] = (bySource[src] || 0) + 1;
      return { source: src, wrongIs: null, ...held };
    }
    return null;
  };
  // THE MIX, HELD IN EVERY TOWN: each kind's share of the count by its weight, the remainders to the largest fractions;
  // the places in a keyed order. A place whose kind the record cannot fill takes another kind, so the count holds.
  const shares = RUMOR_KINDS.map((k) => ({ k, exact: (count * T.kindWeights[/** @type {keyof typeof T.kindWeights} */ (k)]) / totalWeight }));
  const quota = new Map(shares.map(({ k, exact }) => [k, Math.floor(exact)]));
  const left = count - [...quota.values()].reduce((a, n) => a + n, 0);
  shares.sort((a, b) => (b.exact % 1) - (a.exact % 1) || rumorDrawOf(facts, `rumors.quota::${a.k}`) - rumorDrawOf(facts, `rumors.quota::${b.k}`))
    .slice(0, left).forEach(({ k }) => quota.set(k, /** @type {number} */ (quota.get(k)) + 1));
  const slots = RUMOR_KINDS.flatMap((k) => Array.from({ length: /** @type {number} */ (quota.get(k)) }, () => k))
    .map((k, i) => ({ k, u: rumorDrawOf(facts, `rumors.order::${i}`) })).sort((a, b) => a.u - b.u).map((x) => x.k);
  for (let i = 0; i < slots.length; i += 1) {
    const stays = kept.get(i);
    if (stays) { out.push(stays); if (stays.kind === 'false') falseAt += 1; continue; }
    let kind = slots[i];
    let body = null;
    for (const k of [kind, ...RUMOR_KINDS.filter((x) => x !== kind)]) { key = ''; body = fill(k, i); if (body) { kind = k; break; } }
    if (!body) continue;
    const place = facts.places.length ? facts.places[Math.floor(rumorDrawOf(facts, `rumors.place::${i}`) * facts.places.length)] : null;
    out.push({ at: i, kind, place, body, key: key || null });
  }
  return out;
}
