/**
 * domain/rumors/rumorWords.js: THE TOWN'S OWN RUMORS, IN WORDS (RUMORS 1, N-108 point 2).
 *
 *   townRumorWordsOf(settlement)   every rumor of the town's one set, told: { id, telling, heard, kind, so, card }
 *
 * THE TELLING is a line of its pool (`data/rumors/rumorLines.js`, generated from the table), chosen on the town's key and
 * the rumor's place in the set. A half right rumor is told in the true pool's words with its one wrong thing in place, so
 * no kind shows in its words; a dead wrong one in its small matter's pool. WHERE IT IS HEARD: a kind of person at a house
 * the town holds, never a name. THE MAKER'S FOLD (`kind`, `so`, `card`) holds labels and the town's facts alone: its
 * kind in a word or two; what is so, said as a fact, restating no secret; and the card that holds the matter, by its
 * printed name. A person is named through the voices' one name door (`personGrounds.js :: spokenNameOf`), a power by its
 * sentence name, a house by its sentence noun.
 *
 * Pure: no randomness, no clock, no write. Read by the Rumors tab on the maker's own page alone.
 * @enforced-by tests/domain/rumors/rumorWords.test.js
 */
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { townRumorsOf, rumorFactsOf } from './townRumors.js';
import { spokenNameOf } from '../voices/personGrounds.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { institutionSentenceNoun } from '../display/institutionSentenceNoun.js';
import { institutionDisplayName } from '../display/institutionDisplayName.js';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {string} key @returns {number} a draw in [0, 1) */
const drawOf = (key) => mix32(fnv1a32(key)) / 4294967296;
/** @param {string} t @returns {string} */
const capital = (t) => (t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}` : t);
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
 * @param {Record<string, any> | null | undefined} settlement @returns {ReadonlyArray<RumorWords>}
 */
export function townRumorWordsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return Object.freeze([]);
  const held = MEMO.get(settlement);
  if (held) return held;
  const out = Object.freeze(townRumorsOf(settlement).map((r) => tell(settlement, /** @type {any} */ (r))).filter((w) => w !== null));
  MEMO.set(settlement, /** @type {ReadonlyArray<RumorWords>} */ (out));
  return /** @type {ReadonlyArray<RumorWords>} */ (out);
}

/**
 * @param {Record<string, any>} s @param {Record<string, any>} r @returns {RumorWords | null}
 */
function tell(s, r) {
  const facts = rumorFactsOf(s);
  const pick = (/** @type {string} */ pool, /** @type {string} */ what) => {
    const lines = RUMOR_LINES[pool] || [];
    return lines.length ? lines[Math.floor(drawOf(`${facts.key}::rumors.${what}::${r.id}`) * lines.length)].text : '';
  };
  const person = (/** @type {unknown} */ id) => spokenNameOf(facts.people.get(str(id)));
  const power = (/** @type {unknown} */ name) => powerNameWithArticle(str(name), false);
  const houseOf = (/** @type {unknown} */ id) => (Array.isArray(s.institutions) ? s.institutions : []).find((/** @type {any} */ i) => str(i?.catalogId) === str(id) || str(i?.name) === str(id));
  const matter = str(r.matter);
  const crime = matter.startsWith('crime.') ? matter.slice('crime.'.length) : '';
  const good = str(r.want) ? `${str(r.want).charAt(0).toLowerCase()}${str(r.want).slice(1)}` : '';
  /** @type {Record<string, string>} the right fill, as the record holds it */
  const fill = {
    person: person(r.person), other: person(r.other), wrong: person(r.wrong), target: person(r.target),
    power: power(r.power), otherPower: power(r.otherPower), rightPower: power(r.rightPower),
    trouble: label(`noun.trouble.${str(r.trouble)}`), crime: crime ? label(`noun.crime.${crime}`) : '', good,
    house: r.house ? institutionSentenceNoun(str(houseOf(r.house)?.name) || str(r.house)) : '',
    wrongHouse: r.wrongHouse ? institutionSentenceNoun(str(r.wrongHouse)) : '',
  };
  // THE TELLING: a half right rumor of a person speaks of the wrong one in the true pool's words
  const said = { ...fill, ...(r.kind === 'half' && matter === 'secret' ? { person: fill.wrong } : {}),
    ...(r.kind === 'half' && matter === 'cold-tie' ? { other: fill.wrong } : {}),
    ...(r.kind === 'half' && crime ? { house: fill.wrongHouse } : {}) };
  const pool = r.kind === 'false' ? `false.${matter}` : r.kind === 'half' && crime ? 'half.crime' : `true.${matter}`;
  const put = (/** @type {string} */ text, /** @type {Record<string, string>} */ values) => {
    let missing = false;
    const out = text.replace(/\{([^}]*)\}/g, (_, k) => { const v = values[k] || ''; if (!v) missing = true; return v; });
    return missing ? '' : capital(out);
  };
  const telling = put(pick(pool, 'line'), said);
  if (!telling) return null;
  // WHERE IT IS HEARD
  const place = r.place && str(r.place.name) ? r.place : null;
  const tellers = place ? `teller.${str(place.family)}` : 'teller.none';
  const heard = put(pick(place ? 'heard' : 'heard.none', 'heard'), { place: place ? institutionSentenceNoun(str(place.name)) : '', teller: pick(tellers, 'teller') });
  // THE MAKER'S FOLD
  const soPool = r.kind === 'false' ? `so.false.${r.so === 'something' ? 'something' : 'nothing'}` : `so.${r.kind}.${crime ? 'crime' : matter}`;
  const so = put(label(soPool), fill);
  const card = /** @type {{ kind: string, id: string }} */ (r.card);
  const cardName = card.kind === 'person' ? person(card.id) : card.kind === 'power' ? str(card.id)
    : card.kind === 'house' ? institutionDisplayName(houseOf(card.id) || str(card.id)) : capital(good);
  return { id: str(r.id), telling, heard, kind: label(`kind.${r.kind}`), so, card: { tab: label(`card.${card.kind}`), name: str(cardName) } };
}
