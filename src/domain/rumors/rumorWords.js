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
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { townRumorsOf, rumorFactsOf, rumorAdmitted, deadWrongDrawOf, rumorDrawOf, OPEN_MATTERS, POWER_MATTERS, RUMOR_KINDS } from './townRumors.js';
import { spokenNameOf } from '../voices/personGrounds.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { institutionSentenceNoun } from '../display/institutionSentenceNoun.js';
import { institutionDisplayNameShownIn } from '../display/institutionDisplayNameShown.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {Record<string, unknown> | null} a stored object (not a list), else null */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : null);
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
 * @param {string} name @param {Record<string, unknown>} s the town's record @returns {string}
 */
const houseNamed = (name, s) => {
  const noun = institutionSentenceNoun(name, s);
  return !noun ? '' : /^(?:the|a|an)\s/i.test(noun) ? noun : `the ${noun}`;
};
/** @param {string} pool @returns {string} the one line of a label pool */
const label = (pool) => str(RUMOR_LINES[pool]?.[0]?.text);
/**
 * THE KINDS OF TROUBLE THE MEASURE OPENED (RUMORS REDESIGN 2; start file point 3 (iv)): each shown taken by a rumor of
 * every kind over the measure's field of 528 towns, among the rumors liftable once every other class is closed. A trouble
 * of any other kind stays the maker's alone. MEASURED AGAIN after T-7 point 2 (RUMORS REDESIGN 3): a kind of trouble stays
 * opened only where all three kinds still take it; the war no longer does. MEASURED AGAIN on the one door's deal (RUMORS
 * REDESIGN 4; T-20 point 2 (a)): the town's debt no longer is, and is closed by label; no kind of trouble is opened.
 */
export const OPEN_TROUBLES = Object.freeze(/** @type {string[]} */ ([]));
/** The fields every rumor of the set carries, whatever its subject. */
const COMMON_FIELDS = Object.freeze(['id', 'kind', 'source', 'matter', 'wrongIs', 'place', 'so', 'card']);
/** The fields an opened subject's rumor may carry beside them (RUMORS REDESIGN 2): what it names, and the tie it reads. */
const SUBJECT_FIELDS = Object.freeze(/** @type {Record<string, readonly string[]>} */ ({
  'cold-tie': ['person', 'other', 'target', 'wrong', 'tie'], debt: ['person', 'other', 'target', 'wrong', 'tie'],
  trouble: ['trouble', 'power', 'rightPower'], 'cold-power': ['power', 'otherPower', 'rightPower'],
}));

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
 * @param {Record<string, unknown> | null | undefined} settlement @param {Record<string, unknown> | null | undefined} r
 * @returns {{ pool: string, at: number } | null}
 */
export function rumorFrameOf(settlement, r) {
  if (!settlement || typeof settlement !== 'object' || !r || typeof r !== 'object') return null;
  const matter = str(r.matter);
  const pool = OPEN_MATTERS.includes(matter) ? `tell.${matter}`
    : r.kind === 'false' ? `false.${matter}` : r.kind === 'half' && matter.startsWith('crime.') ? 'half.crime' : `true.${matter}`;
  const lines = RUMOR_LINES[pool] || [];
  if (!lines.length) return null;
  return { pool, at: Math.floor(rumorDrawOf(rumorFactsOf(settlement), `rumors.line::${str(r.id)}`) * lines.length) };
}

/**
 * THE ONE PREDICATE OF WHAT A MAKER MAY LIFT (RUMORS REDESIGN 1; the twentieth chair's T-1 point 3 (a), N-145 point 2):
 * A LIFTED RUMOR'S WORDS DO NOT TELL ITS KIND. A rumor of the town's own set is liftable only where neither its frame nor
 * its subject tells its kind: it is told from a frame every kind takes at one place, its subject is one every kind takes,
 * and every person it names is one a rumor of every kind may name. THE SECOND STEP (RUMORS REDESIGN 2): it reads every
 * thing a rumor names as it reads its persons: each power and the trouble it names is one a rumor of every kind may name
 * (a power of the town's roster, the seat's own included; a trouble the town holds), and a rumor of the town's powers
 * names no person; and the classes its measure found telling stay closed: a trouble that names the seat's own power, a
 * trouble of a kind not in OPEN_TROUBLES, bad blood in a town of two powers. It reads the town's own rumor by its id, never the fields a caller hands it, and FAILS CLOSED: a town,
 * a rumor, an id, a subject or a field it does not know is refused. NOT JUDGED HERE, and
 * judged at the save by the players' page's own builder: one that names a veiled card, a hidden power or a house the page
 * withholds; one whose matter is the powers' wants. The maker's own page keeps every rumor, lifted or not.
 * @param {Record<string, unknown> | null | undefined} settlement
 * @param {string | { id?: unknown } | null | undefined} rumorId the rumor's id (a rumor of the set is read by its id alone)
 * @returns {boolean}
 * @enforced-by tests/domain/rumors/rumorLiftable.test.js
 */
export function rumorLiftable(settlement, rumorId) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return false;
  const id = typeof rumorId === 'string' ? str(rumorId) : rumorId && typeof rumorId === 'object' ? str(rumorId.id) : '';
  const r = id ? townRumorsOf(settlement).find((x) => x.id === id) : undefined;
  const facts = rumorFactsOf(settlement);
  // RUMOURS EDIT 1 (the chair's ruling Q2 of 22:09 UTC on 2026-12-21): AN ADDED RUMOUR carries the same eye at its own address,
  // judged by the same rule: told, and every person chosen one a rumour of every kind may name
  if (facts.seeded && id.startsWith(OWN_RUMOUR_PREFIX)) return townRumorWordsOf(settlement).some((w) => w.id === id) && chosenMayBeNamed(settlement, id);
  // A TOWN THAT HOLDS NO SEED LIFTS NO RUMOR (T-13 point 2 (a)): its draws do not stand on a key no reader is served; whether
  // it holds one is asked of the door
  if (!facts.seeded || !r || !rumorAdmitted(r, facts) || !OPEN_MATTERS.includes(str(r.matter))) return false;
  // A FIELD IT DOES NOT KNOW, OR ONE OF ANOTHER SUBJECT, IS REFUSED (RUMORS REDESIGN 2)
  const known = [...COMMON_FIELDS, ...(SUBJECT_FIELDS[str(r.matter)] || [])];
  if (Object.entries(r).some(([k, v]) => !known.includes(k) && v !== undefined && v !== null && v !== '')) return false;
  const frame = rumorFrameOf(settlement, r);
  if (!frame || !RUMOR_KINDS.every((kind) => JSON.stringify(rumorFrameOf(settlement, { ...r, kind })) === JSON.stringify(frame))) return false;
  if (POWER_MATTERS.includes(str(r.matter))) {
    // EVERY THING IT NAMES, READ AS ITS PERSONS ARE: no person; each power one of the town's roster, which a rumor of
    // every kind may name (the seat's own included); the trouble one the town holds
    if ([r.person, r.other, r.target, r.wrong].some((x) => str(x))) return false;
    const powers = [r.power, r.otherPower, r.rightPower].map(str).filter(Boolean);
    if (!powers.length || !powers.every((p) => facts.roster.includes(p))) return false;
    if (str(r.matter) === 'trouble' ? !facts.troubles.includes(str(r.trouble)) : str(r.trouble)) return false;
    // THE CLASSES THE MEASURE CLOSED (start file point 3 (iv)): a trouble that names the seat's own power (no true rumor
    // names it over the field); a trouble of a kind the measure did not open; bad blood in a town of two powers (no half
    // right rumor can speak of it: it names a third power)
    if (str(r.matter) === 'trouble' && (powers.some((p) => facts.seatNames.has(p)) || !OPEN_TROUBLES.includes(str(r.trouble)))) return false;
    if (str(r.matter) === 'cold-power' && facts.roster.length < 3) return false;
  } else {
    const named = (r.kind === 'false' ? [r.target, r.other] : r.kind === 'half' && r.matter === 'secret' ? [r.wrong]
      : r.kind === 'half' && r.matter === 'cold-tie' ? [r.person, r.wrong] : [r.person, r.other]).map(str).filter(Boolean);
    const mayName = new Set(deadWrongDrawOf(settlement));
    if (!named.length || !named.every((p) => mayName.has(p))) return false;
  }
  // RUMOURS EDIT 1: a made rumour whose people the maker chose is lifted only where each one chosen may be named
  return townRumorWordsOf(settlement).some((w) => w.id === id) && chosenMayBeNamed(settlement, id);
}

/**
 * @param {Record<string, unknown> | null | undefined} settlement @returns {ReadonlyArray<RumorWords>}
 */
export function townRumorWordsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return Object.freeze([]);
  const held = MEMO.get(settlement);
  if (held) return held;
  /** @type {Set<string>} WITHIN ONE TOWN NO SENTENCE PRINTS TWICE (N-112 point 1) */
  const said = new Set();
  const made = townRumorsOf(settlement).map((r) => tell(settlement, r, said)).filter((w) => w !== null);
  // RUMOURS EDIT 1: the maker's stored choices laid over the made set (`rumourEdits.js`); with none, the made set as it is
  const out = Object.freeze(layRumourEdits(settlement, /** @type {RumorWords[]} */ (made)));
  MEMO.set(settlement, /** @type {ReadonlyArray<RumorWords>} */ (out));
  return /** @type {ReadonlyArray<RumorWords>} */ (out);
}

/**
 * @param {Record<string, unknown>} s @param {import('./townRumors.js').Rumor} r @param {Set<string>} said the town's sentences so far
 * @returns {RumorWords | null}
 */
function tell(s, r, said) {
  const facts = rumorFactsOf(s);
  const pick = pickerOf(s, r.id);
  /** a line of the pool, from its keyed place on, whose words the town has not yet said @returns {string} */
  const fresh = (/** @type {string} */ pool, /** @type {string} */ what, /** @type {Record<string, string>} */ values, /** @type {number} */ from = -1) => {
    const lines = RUMOR_LINES[pool] || [];
    const at = from >= 0 ? from : Math.floor(rumorDrawOf(facts, `rumors.${what}::${r.id}`) * lines.length);
    for (let k = 0; k < lines.length; k += 1) {
      const text = put(lines[(at + k) % lines.length].text, values);
      if (text && !said.has(text)) { said.add(text); return text; }
    }
    return '';
  };
  const person = (/** @type {unknown} */ id) => spokenNameOf(facts.people.get(str(id)));
  const houseOf = (/** @type {unknown} */ id) => liveInstitutions(s).find((/** @type {unknown} */ i) => str(rec(i)?.catalogId) === str(id) || str(rec(i)?.name) === str(id));
  const matter = str(r.matter);
  const crime = matter.startsWith('crime.') ? matter.slice('crime.'.length) : '';
  const good = str(r.want) ? `${str(r.want).charAt(0).toLowerCase()}${str(r.want).slice(1)}` : '';
  const { fill, told } = fillOf(s, r);
  const frame = rumorFrameOf(s, r);
  const telling = frame ? fresh(frame.pool, 'line', told, frame.at) : '';
  if (!telling) return null;
  // WHERE IT IS HEARD
  const place = r.place && str(r.place.name) ? r.place : null;
  const tellers = place ? `teller.${str(place.family)}` : 'teller.none';
  const heard = fresh(place ? 'heard' : 'heard.none', 'heard', { place: place ? houseNamed(str(place.name), s) : '', teller: pick(tellers, 'teller') });
  // THE MAKER'S FOLD
  // a dead wrong rumor of a matter with a line of its own says what is so of that matter (RUMORS REDESIGN 2; T-6 point 3 (c))
  const soPool = r.kind === 'false' ? (label(`so.false.${matter}`) ? `so.false.${matter}` : `so.false.${r.so === 'something' ? 'something' : 'nothing'}`)
    : `so.${r.kind}.${crime ? 'crime' : matter}`;
  const so = put(label(soPool), fill);
  const card = /** @type {{ kind: string, id: string }} */ (r.card);
  const cardName = card.kind === 'person' ? person(card.id) : card.kind === 'power' ? str(card.id)
    : card.kind === 'house' ? institutionDisplayNameShownIn(houseOf(card.id) || str(card.id), s) : capital(good);
  return { id: str(r.id), telling, heard, kind: label(`kind.${r.kind}`), so, card: { tab: label(`card.${card.kind}`), name: str(cardName) } };
}

/**
 * A line of a label pool by the rumour's own keyed draw (`rumors.<what>::<id>`). @param {Record<string, unknown>} s @param {string} id
 * @returns {(pool: string, what: string) => string}
 */
function pickerOf(s, id) {
  const facts = rumorFactsOf(s);
  return (pool, what) => {
    const lines = RUMOR_LINES[pool] || [];
    return lines.length ? lines[Math.floor(rumorDrawOf(facts, `rumors.${what}::${id}`) * lines.length)].text : '';
  };
}

/**
 * THE FILL OF A RUMOUR'S SLOTS: `fill` the right fill, as the record holds it; `told` the fill its telling speaks (a half right
 * rumour of a person speaks of the wrong one in the true pool's words; a dead wrong one of an opened subject names whom it is
 * aimed at in the subject's own slot).
 * @param {Record<string, unknown>} s @param {Record<string, any>} r @returns {{ fill: Record<string, string>, told: Record<string, string> }}
 */
function fillOf(s, r) {
  const facts = rumorFactsOf(s);
  const person = (/** @type {unknown} */ id) => spokenNameOf(facts.people.get(str(id)));
  const power = (/** @type {unknown} */ name) => powerNameWithArticle(str(name), false);
  const houseOf = (/** @type {unknown} */ id) => liveInstitutions(s).find((/** @type {unknown} */ i) => str(rec(i)?.catalogId) === str(id) || str(rec(i)?.name) === str(id));
  const matter = str(r.matter);
  const crime = matter.startsWith('crime.') ? matter.slice('crime.'.length) : '';
  const good = str(r.want) ? `${str(r.want).charAt(0).toLowerCase()}${str(r.want).slice(1)}` : '';
  /** @type {Record<string, string>} */
  const fill = {
    person: person(r.person), other: person(r.other), wrong: person(r.wrong), target: person(r.target),
    power: power(r.power), otherPower: power(r.otherPower), rightPower: power(r.rightPower),
    trouble: label(`noun.trouble.${str(r.trouble)}`), crime: crime ? label(`noun.crime.${crime}`) : '', good,
    house: r.house ? houseNamed(str(houseOf(r.house)?.name) || str(r.house), s) : '',
    wrongHouse: r.wrongHouse ? houseNamed(str(r.wrongHouse), s) : '',
    // the place by its kind: where the rumor is heard, else the town by its name
    where: r.place && str(r.place.name) ? houseNamed(str(r.place.name), s) : str(s.name),
  };
  const told = { ...fill, ...(r.kind === 'false' && OPEN_MATTERS.includes(matter) && !POWER_MATTERS.includes(matter) ? { person: fill.target } : {}),
    ...(r.kind === 'half' && matter === 'secret' ? { person: fill.wrong } : {}),
    ...(r.kind === 'half' && matter === 'cold-tie' ? { other: fill.wrong } : {}),
    ...(r.kind === 'half' && crime ? { house: fill.wrongHouse } : {}) };
  return { fill, told };
}

/**
 * WHERE A RUMOUR IS HEARD, at a house the maker chose by its name ('' for nowhere): the town's own lines, drawn on the rumour's id.
 * @param {Record<string, unknown>} s @param {string} id @param {string} name @returns {string}
 */
function heardAt(s, id, name) {
  const pick = pickerOf(s, id);
  const house = name ? liveInstitutions(s).find((/** @type {unknown} */ i) => str(rec(i)?.name) === name) : null;
  if (!house) return put(pick('heard.none', 'heard'), { teller: pick('teller.none', 'teller') });
  const family = houseFamilyOf(house) || '';
  const tellers = RUMOR_LINES[`teller.${family}`] ? `teller.${family}` : 'teller.none';
  return put(pick('heard', 'heard'), { place: houseNamed(name, s), teller: pick(tellers, 'teller') });
}

/**
 * The words of a rumour whose people the maker chose: the truth read from the record for them (`rumourEdits.js ::
 * rumourTruthOf`), so a choice that makes it untrue says so. @param {Record<string, unknown>} s @param {string} matter
 * @param {Record<string, string>} ids @returns {{ kind: string, so: string, card: { tab: string, name: string } } | null}
 */
function truthWordsOf(s, matter, ids) {
  const t = rumourTruthOf(/** @type {Record<string, any>} */ (s), matter, ids);
  if (!t) return null;
  const facts = rumorFactsOf(s);
  const names = Object.fromEntries(Object.entries(t.names).map(([k, id]) => [k, spokenNameOf(facts.people.get(id))]));
  const first = t.names.person || t.names.target;
  return { kind: label(`kind.${t.kind}`), so: put(label(t.so), names), card: { tab: label('card.person'), name: str(spokenNameOf(facts.people.get(first))) } };
}

/**
 * RUMOURS EDIT 1: THE MAKER'S STORED CHOICES LAID OVER THE MADE SET (`rumourEdits.js`), at view time; the made set unchanged. A
 * rumour whose chosen person has left the town goes back to the one the town made; an added one naming such a person is not told.
 * @param {Record<string, unknown>} s @param {RumorWords[]} made @returns {RumorWords[]}
 */
function layRumourEdits(s, made) {
  const { edits, added, removed } = rumourEditsOf(s);
  if (!Object.keys(edits).length && !added.length && !removed) return made;
  const facts = rumorFactsOf(s);
  const byId = new Map(townRumorsOf(s).map((r) => [r.id, r]));
  const here = (/** @type {Record<string, string> | undefined} */ people) => Object.values(people || {}).every((id) => !id || facts.people.has(id));
  // beside the maker's own words the people named are the card line of the DM's truth, and no word of the telling
  const cardOf = (/** @type {string[]} */ ids) => (ids.length ? { tab: label('card.person'), name: ids.map((id) => str(spokenNameOf(facts.people.get(id)))).join(', ') } : { tab: '', name: '' });
  const names = (/** @type {Record<string, string> | undefined} */ people) => Object.fromEntries(Object.entries(people || {}).map(([k, id]) => [k, spokenNameOf(facts.people.get(id))]));
  const out = made.filter((w) => !removed?.includes(w.id)).map((w) => { // REMOVING 1: a deleted one is told nowhere
    const e = edits[w.id];
    const r = byId.get(w.id);
    if (!e || !r || !here(e.people)) return w;
    const frame = rumorFrameOf(s, r);
    const lines = frame ? RUMOR_LINES[frame.pool] || [] : [];
    const { told } = fillOf(s, r);
    const was = lines.findIndex((l) => put(l.text, told) === w.telling);
    const at = e.line !== undefined && e.line < lines.length ? e.line : was >= 0 ? was : frame ? frame.at : 0;
    const retold = (e.line !== undefined || e.people) && lines[at] ? put(lines[at].text, { ...told, ...names(e.people) }) : '';
    const telling = e.words || retold || w.telling;
    const heard = e.place !== undefined ? heardAt(s, w.id, e.place) || w.heard : w.heard;
    if (e.words) return { ...w, telling, heard, kind: '', so: e.truth || '', ...(frame && namedSlotsOf(frame.pool).length ? { card: cardOf(namedBesideWords(e, frame.pool, r)) } : {}) };
    const truth = e.people && frame ? truthWordsOf(s, matterOfPool(frame.pool), { ...toldIdsOf(r), ...e.people }) : null;
    return { ...w, telling, heard, ...(truth || {}) };
  });
  for (const a of added) {
    if (!here(a.people)) continue;
    const heard = heardAt(s, a.id, a.place || '');
    if (!a.pool) { out.push({ id: a.id, telling: str(a.words), heard, kind: '', so: a.truth || '', card: cardOf(namedBesideWords(a, '')) }); continue; }
    const line = (RUMOR_LINES[a.pool] || [])[a.line ?? -1];
    const telling = a.words || (line ? put(line.text, names(a.people)) : '');
    if (!telling) continue;
    const truth = a.words ? { kind: '', so: a.truth || '', card: cardOf(namedBesideWords(a, a.pool)) } : truthWordsOf(s, matterOfPool(a.pool), a.people || {});
    if (truth) out.push({ id: a.id, telling, heard, ...truth });
  }
  return out;
}
import { rumourEditsOf, rumourTruthOf, toldIdsOf, matterOfPool, OWN_RUMOUR_PREFIX, PERSON_SLOTS } from './rumourEdits.js'; // RUMOURS EDIT 1: at the end, so no cited line moves
import { houseFamilyOf } from '../voices/houseFamily.js';

/**
 * THE PLACES OF A RUMOUR THAT NAME A PERSON (RUMOURS EDIT 2): the slots its pool's lines hold; beside the maker's own words
 * (`written`) a first and a second, the pool's own where it has them. A pool that names no person (the powers', a house's, a
 * trade's) has none either way.
 * @param {string} pool '' for a rumour of no pool @param {boolean} [written] @returns {string[]}
 */
export function namedSlotsOf(pool, written = false) {
  const own = PERSON_SLOTS.filter((k) => (RUMOR_LINES[pool] || []).some((l) => l.text.includes(`{${k}}`)));
  if (!written || (pool && !own.length)) return own;
  return [own[0] || 'person', own[1] || 'other'];
}

/**
 * The people a rumour in the maker's own words names, by id, each once: as the maker chose them ('' for no one), a place the maker
 * did not touch as the town's rumour tells it. @param {import('./rumourEdits.js').RumourChoice} c @param {string} pool
 * @param {Record<string, any> | null} [r] the made rumour, for an edited one @returns {string[]}
 */
function namedBesideWords(c, pool, r = null) {
  const own = namedSlotsOf(pool);
  const told = r ? toldIdsOf(r) : {};
  return [...new Set(namedSlotsOf(pool, true).map((k) => c.people?.[k] ?? (own.includes(k) ? told[k] || '' : '')).filter(Boolean))];
}

/**
 * RUMOURS EDIT 1: every person the maker chose for a rumour (an edit's or an added rumour's) is one a rumour of every kind may name
 * (`townRumors.js :: deadWrongDrawOf`, as the lift's own name check reads it); a rumour with none chosen passes.
 * @param {Record<string, unknown>} s @param {string} id @returns {boolean}
 */
function chosenMayBeNamed(s, id) {
  const { edits, added } = rumourEditsOf(s);
  const chosen = Object.values((id.startsWith(OWN_RUMOUR_PREFIX) ? added.find((a) => a.id === id) : edits[id])?.people || {}).filter(Boolean);
  if (!chosen.length) return true;
  const mayName = new Set(deadWrongDrawOf(s));
  return chosen.every((p) => mayName.has(p));
}

/**
 * RUMOURS EDIT 1: WHAT A TOLD RUMOUR NAMES, after the maker's choices: the people, the powers and the house where it is heard, by
 * the record's own keys (for the stamp's check that each stands on the share's page). A made rumour the maker did not change
 * names what it names; one whose people the maker chose names them in its telling's slots; an added rumour names its people
 * chosen. BESIDE THE MAKER'S OWN WORDS (READER 4's F3) the people named are those the page names there: chosen, or not yet
 * changed from the town's own; the words themselves are the maker's and are not read for names. Null for an id the town does not tell.
 * @param {Record<string, unknown>} s @param {string} id
 * @returns {{ people: string[], powers: string[], place: string } | null}
 */
export function rumourNamesOf(s, id) {
  if (!townRumorWordsOf(s).some((w) => w.id === id)) return null;
  const { edits, added } = rumourEditsOf(s);
  if (id.startsWith(OWN_RUMOUR_PREFIX)) {
    const a = added.find((x) => x.id === id);
    return a ? { people: a.words ? namedBesideWords(a, a.pool || '') : Object.values(a.people || {}), powers: [], place: str(a.place) } : null;
  }
  const r = /** @type {Record<string, any> | undefined} */ (townRumorsOf(s).find((x) => x.id === id));
  if (!r) return null;
  const e = edits[id];
  const people = e?.words ? namedBesideWords(e, rumorFrameOf(s, r)?.pool || '', r) : e?.people ? Object.values({ ...toldIdsOf(r), ...e.people }) : [r.person, r.other, r.target, r.wrong].map(str).filter(Boolean);
  const place = e && e.place !== undefined ? e.place : str(r.place?.name);
  return { people, powers: [r.power, r.otherPower, r.rightPower].map(str).filter(Boolean), place };
}

/**
 * REMOVING 1, (m): A RUMOUR'S READY WORDS, for its own page: every line of its pool, by its place, told with the people it names now (the
 * maker's choice, else the town's). None for an id the town does not hold, and for a rumour of the maker's own words alone.
 * @param {Record<string, unknown>} s @param {string} id @returns {Array<{ line: number, text: string }>}
 */
export function readyWordsOf(s, id) {
  const { edits, added } = rumourEditsOf(s);
  const facts = rumorFactsOf(s);
  const names = (/** @type {Record<string, string> | undefined} */ people) => Object.fromEntries(Object.entries(people || {}).map(([k, who]) => [k, spokenNameOf(facts.people.get(who))]));
  const own = added.find((a) => a.id === id);
  if (own) return (RUMOR_LINES[own.pool || ''] || []).map((l, line) => ({ line, text: put(l.text, names(own.people)) }));
  const r = townRumorsOf(s).find((x) => x.id === id);
  const frame = r ? rumorFrameOf(s, r) : null;
  if (!r || !frame) return [];
  const told = { ...fillOf(s, r).told, ...names(edits[id]?.people) };
  return (RUMOR_LINES[frame.pool] || []).map((l, line) => ({ line, text: put(l.text, told) }));
}
