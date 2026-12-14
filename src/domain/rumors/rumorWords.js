/**
 * domain/rumors/rumorWords.js: THE TOWN'S OWN RUMORS, IN WORDS (RUMORS 1, N-108 point 2).
 *
 *   townRumorWordsOf(settlement)   every rumor of the town's one set, told: { id, telling, heard, kind, so, card }
 *   rumorFrameOf(settlement, rumor) the pool a rumor's telling is drawn from, and the line's keyed place in it
 *   rumorLiftable(settlement, id)   THE ONE PREDICATE OF WHAT A MAKER MAY LIFT (RUMORS REDESIGN 1)
 *
 * THE TELLING is a line of its pool (`data/rumors/rumorLines.js`, generated from the table), chosen on the town's key and
 * the rumor's place in the set. THE WORDS ARE BLIND TO THE KIND (RUMORS REDESIGN 1; T-1 point 3 (a)): a rumor of an
 * opened subject (`townRumors.js :: OPEN_MATTERS`) is told from that subject's one pool (`tell.<matter>`) at one keyed
 * place, whatever its kind; a half right one with its one wrong thing in place, a dead wrong one naming whom it is aimed
 * at. Any other subject is told as before: a half right rumor in the true pool's words, a dead wrong one in its small
 * matter's pool. WHERE IT IS HEARD: a kind of person at a house
 * the town holds, never a name. THE MAKER'S FOLD (`kind`, `so`, `card`) holds labels and the town's facts alone: its
 * kind in a word or two; what is so, said as a fact, restating no secret; and the card that holds the matter, by its
 * printed name. A person is named through the voices' one name door (`personGrounds.js :: spokenNameOf`), a power by its
 * sentence name, a house by its sentence noun. A HOUSE'S NAME IS READ THROUGH THE ONE DOOR, handed the town's own record
 * (PEOPLE VOICES 5, unit 3; N-73 point 1 (c)): where the door holds the town's culture's own word for a house, the rumor
 * speaks it; a house of a faith and a house of crime keep the plain name, as the door holds them.
 *
 * Pure: no randomness, no clock, no write. Read by the Rumors tab on the maker's own page alone.
 * @enforced-by tests/domain/rumors/rumorWords.test.js
 */
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { townRumorsOf, rumorFactsOf, rumorAdmitted, deadWrongDrawOf, OPEN_MATTERS, RUMOR_KINDS } from './townRumors.js';
import { spokenNameOf } from '../voices/personGrounds.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { institutionSentenceNoun } from '../display/institutionSentenceNoun.js';
import { institutionDisplayNameShownIn } from '../display/institutionDisplayNameShown.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {string} key @returns {number} a draw in [0, 1) */
const drawOf = (key) => mix32(fnv1a32(key)) / 4294967296;
/** @param {string} t @returns {string} */
const capital = (t) => (t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}` : t);
/**
 * A line with its slots filled, its first letter raised; empty where a slot has no value.
 * @param {string} text @param {Record<string, string>} values @returns {string}
 */
const put = (text, values) => {
  let missing = false;
  const out = text.replace(/\{([^}]*)\}/g, (_, k) => { const v = values[k] || ''; if (!v) missing = true; return v; });
  return missing ? '' : capital(out);
};
/**
 * A HOUSE BY ITS DOOR, WITH ITS OWN ARTICLE (the chair's caution of 04:05 UTC: no article stands before a slot a house's
 * name fills, since a name may carry its own): the sentence noun, "the" put before it only where it holds none. The noun is
 * read through the door, handed the town's record.
 * @param {string} name @param {Record<string, any>} s the town's record @returns {string}
 */
const houseNamed = (name, s) => {
  const noun = institutionSentenceNoun(name, s);
  return !noun ? '' : /^(?:the|a|an)\s/i.test(noun) ? noun : `the ${noun}`;
};
/** @param {string} pool @returns {string} the one line of a label pool */
const label = (pool) => str(RUMOR_LINES[pool]?.[0]?.text);

/**
 * @typedef {object} RumorWords
 * @property {string} id
 * @property {string} telling the town's own words
 * @property {string} heard where it is heard, and from what kind of person
 * @property {string} kind the maker's label of its kind
 * @property {string} so what is so, as the town's fact
 * @property {{ tab: string, name: string }} card the card that holds the matter
 */

/** @type {WeakMap<object, ReadonlyArray<RumorWords>>} */ const MEMO = new WeakMap();

/**
 * THE FRAME: the pool a rumor's telling is drawn from, and the keyed place in it the draw starts at. An opened subject's
 * pool and place are drawn with no regard to the rumor's kind.
 * @param {Record<string, any> | null | undefined} settlement @param {Record<string, any> | null | undefined} r
 * @returns {{ pool: string, at: number } | null}
 */
export function rumorFrameOf(settlement, r) {
  if (!settlement || typeof settlement !== 'object' || !r || typeof r !== 'object') return null;
  const matter = str(r.matter);
  const pool = OPEN_MATTERS.includes(matter) ? `tell.${matter}`
    : r.kind === 'false' ? `false.${matter}` : r.kind === 'half' && matter.startsWith('crime.') ? 'half.crime' : `true.${matter}`;
  const lines = RUMOR_LINES[pool] || [];
  if (!lines.length) return null;
  return { pool, at: Math.floor(drawOf(`${rumorFactsOf(settlement).key}::rumors.line::${str(r.id)}`) * lines.length) };
}

/**
 * THE ONE PREDICATE OF WHAT A MAKER MAY LIFT (RUMORS REDESIGN 1; the twentieth chair's T-1 point 3 (a), N-145 point 2):
 * A LIFTED RUMOR'S WORDS DO NOT TELL ITS KIND. A rumor of the town's own set is liftable only where neither its frame nor
 * its subject tells its kind: it is told from a frame every kind takes at one place, its subject is one every kind takes,
 * and every person it names is one a rumor of every kind may name. It reads the town's own rumor by its id, never the
 * fields a caller hands it, and FAILS CLOSED: a town, a rumor or an id it does not know is refused. NOT JUDGED HERE, and
 * judged at the save by the players' page's own builder: one that names a veiled card, a hidden power or a house the page
 * withholds; one whose matter is the powers' wants. The maker's own page keeps every rumor, lifted or not.
 * @param {Record<string, any> | null | undefined} settlement
 * @param {string | { id?: unknown } | null | undefined} rumorId the rumor's id (a rumor of the set is read by its id alone)
 * @returns {boolean}
 * @enforced-by tests/domain/rumors/rumorLiftable.test.js
 */
export function rumorLiftable(settlement, rumorId) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return false;
  const id = typeof rumorId === 'string' ? str(rumorId) : rumorId && typeof rumorId === 'object' ? str(rumorId.id) : '';
  const r = /** @type {Record<string, any> | undefined} */ (id ? townRumorsOf(settlement).find((x) => x.id === id) : undefined);
  if (!r || !rumorAdmitted(r, rumorFactsOf(settlement)) || !OPEN_MATTERS.includes(str(r.matter))) return false;
  const frame = rumorFrameOf(settlement, r);
  if (!frame || !RUMOR_KINDS.every((kind) => JSON.stringify(rumorFrameOf(settlement, { ...r, kind })) === JSON.stringify(frame))) return false;
  const named = (r.kind === 'false' ? [r.target, r.other] : r.kind === 'half' && r.matter === 'secret' ? [r.wrong]
    : r.kind === 'half' && r.matter === 'cold-tie' ? [r.person, r.wrong] : [r.person, r.other]).map(str).filter(Boolean);
  const mayName = new Set(deadWrongDrawOf(settlement));
  if (!named.length || !named.every((p) => mayName.has(p))) return false;
  return townRumorWordsOf(settlement).some((w) => w.id === id);
}

/**
 * @param {Record<string, any> | null | undefined} settlement @returns {ReadonlyArray<RumorWords>}
 */
export function townRumorWordsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return Object.freeze([]);
  const held = MEMO.get(settlement);
  if (held) return held;
  /** @type {Set<string>} WITHIN ONE TOWN NO SENTENCE PRINTS TWICE (N-112 point 1) */
  const said = new Set();
  const out = Object.freeze(townRumorsOf(settlement).map((r) => tell(settlement, /** @type {any} */ (r), said)).filter((w) => w !== null));
  MEMO.set(settlement, /** @type {ReadonlyArray<RumorWords>} */ (out));
  return /** @type {ReadonlyArray<RumorWords>} */ (out);
}

/**
 * @param {Record<string, any>} s @param {Record<string, any>} r @param {Set<string>} said the town's sentences so far
 * @returns {RumorWords | null}
 */
function tell(s, r, said) {
  const facts = rumorFactsOf(s);
  const pick = (/** @type {string} */ pool, /** @type {string} */ what) => {
    const lines = RUMOR_LINES[pool] || [];
    return lines.length ? lines[Math.floor(drawOf(`${facts.key}::rumors.${what}::${r.id}`) * lines.length)].text : '';
  };
  /** a line of the pool, from its keyed place on, whose words the town has not yet said @returns {string} */
  const fresh = (/** @type {string} */ pool, /** @type {string} */ what, /** @type {Record<string, string>} */ values, /** @type {number} */ from = -1) => {
    const lines = RUMOR_LINES[pool] || [];
    const at = from >= 0 ? from : Math.floor(drawOf(`${facts.key}::rumors.${what}::${r.id}`) * lines.length);
    for (let k = 0; k < lines.length; k += 1) {
      const text = put(lines[(at + k) % lines.length].text, values);
      if (text && !said.has(text)) { said.add(text); return text; }
    }
    return '';
  };
  const person = (/** @type {unknown} */ id) => spokenNameOf(facts.people.get(str(id)));
  const power = (/** @type {unknown} */ name) => powerNameWithArticle(str(name), false);
  const houseOf = (/** @type {unknown} */ id) => liveInstitutions(s).find((/** @type {any} */ i) => str(i?.catalogId) === str(id) || str(i?.name) === str(id));
  const matter = str(r.matter);
  const crime = matter.startsWith('crime.') ? matter.slice('crime.'.length) : '';
  const good = str(r.want) ? `${str(r.want).charAt(0).toLowerCase()}${str(r.want).slice(1)}` : '';
  /** @type {Record<string, string>} the right fill, as the record holds it */
  const fill = {
    person: person(r.person), other: person(r.other), wrong: person(r.wrong), target: person(r.target),
    power: power(r.power), otherPower: power(r.otherPower), rightPower: power(r.rightPower),
    trouble: label(`noun.trouble.${str(r.trouble)}`), crime: crime ? label(`noun.crime.${crime}`) : '', good,
    house: r.house ? houseNamed(str(houseOf(r.house)?.name) || str(r.house), s) : '',
    wrongHouse: r.wrongHouse ? houseNamed(str(r.wrongHouse), s) : '',
    // the place by its kind: where the rumor is heard, else the town by its name
    where: r.place && str(r.place.name) ? houseNamed(str(r.place.name), s) : str(s.name),
  };
  // THE TELLING: a half right rumor of a person speaks of the wrong one in the true pool's words; a dead wrong one of an
  // opened subject names whom it is aimed at in the subject's own slot
  const told = { ...fill, ...(r.kind === 'false' && OPEN_MATTERS.includes(matter) ? { person: fill.target } : {}),
    ...(r.kind === 'half' && matter === 'secret' ? { person: fill.wrong } : {}),
    ...(r.kind === 'half' && matter === 'cold-tie' ? { other: fill.wrong } : {}),
    ...(r.kind === 'half' && crime ? { house: fill.wrongHouse } : {}) };
  const frame = rumorFrameOf(s, r);
  const telling = frame ? fresh(frame.pool, 'line', told, frame.at) : '';
  if (!telling) return null;
  // WHERE IT IS HEARD
  const place = r.place && str(r.place.name) ? r.place : null;
  const tellers = place ? `teller.${str(place.family)}` : 'teller.none';
  const heard = fresh(place ? 'heard' : 'heard.none', 'heard', { place: place ? houseNamed(str(place.name), s) : '', teller: pick(tellers, 'teller') });
  // THE MAKER'S FOLD
  const soPool = r.kind === 'false' ? `so.false.${r.so === 'something' ? 'something' : 'nothing'}` : `so.${r.kind}.${crime ? 'crime' : matter}`;
  const so = put(label(soPool), fill);
  const card = /** @type {{ kind: string, id: string }} */ (r.card);
  const cardName = card.kind === 'person' ? person(card.id) : card.kind === 'power' ? str(card.id)
    : card.kind === 'house' ? institutionDisplayNameShownIn(houseOf(card.id) || str(card.id), s) : capital(good);
  return { id: str(r.id), telling, heard, kind: label(`kind.${r.kind}`), so, card: { tab: label(`card.${card.kind}`), name: str(cardName) } };
}
