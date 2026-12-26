/**
 * domain/rumors/rumorWords.js: THE TOWN'S OWN RUMORS, IN WORDS (RUMORS 1, N-108 point 2).
 *
 *   townRumorWordsOf(settlement)   every rumor of the town's one set, told: { id, telling, heard, kind, so, card }
 *   rumorFrameOf(settlement, rumor) the pool a rumor's telling is drawn from, and the line's keyed place in it
 *   rumorLiftable(settlement, id)   THE ONE PREDICATE OF WHAT A MAKER MAY LIFT (RUMORS REDESIGN 1)
 *   readyRumoursOf(settlement, id)  the ready rumours of one rumour's page, each its words and its truth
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
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js'; import { RUMOR_LINE_DECLARATIONS, TELLER_HOUSES } from '../../data/rumors/rumorLineDeclarations.js'; import { factsOf } from '../facts/factsOf.js'; import { declarationAdmits, declarationOf } from '../facts/factVocabulary.js';
import { asThePoolsSpell } from '../display/poolSpelling.js'; import { townRumorsOf, rumorFactsOf, rumorAdmitted, rumorMattersOf, falseNoteOf, deadWrongDrawOf, rumorDrawOf, gainersOf, OPEN_MATTERS, POWER_MATTERS, FALSE_MATTERS, RUMOR_KINDS } from './townRumors.js';
import { sameJson } from '../../kernel/sameJson.js';
import { spokenNameOf } from '../voices/personGrounds.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { institutionSentenceNoun } from '../display/institutionSentenceNoun.js';
import { houseNamedPlainly } from '../display/houseNamedPlainly.js';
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
/** The houses named by whoever keeps them ("the priest"), and the bodies of armed people, which are found at their post. */
const KEPT_BY = /(?:^|\s)(?:priest|midwife|healer|apothecary|pawnbroker|fishmonger|maltster|stable master|scribe|hedge wizard|trader|baker|money changer)s?$/;
const ARMED_BODY = /(?:^|\s)(?:levy|militia|watch|hired blades)$/;
/**
 * A HOUSE AS A PLACE ONE STANDS AT: "the inn" as it is named; a house named by its keeper is the keeper's ("Told at the priest's"); an armed body is met
 * at its post. A name of the maker's own stays as it was written.
 * @param {string} name @param {Record<string, unknown>} s the town's record @returns {string}
 */
const houseWhere = (name, s) => {
  const named = houseNamed(name, s);
  if (named !== named.toLowerCase()) return named;
  const post = ARMED_BODY.test(named);
  return post || KEPT_BY.test(named) ? `${named}${named.endsWith('s') ? "'" : "'s"}${post ? ' post' : ''}` : named;
};
/**
 * The lines of a pool a crisis of the town refuses (`rumorLineDeclarations.js`) are passed over where a line is told.
 * @param {Record<string, unknown>} s @returns {(line: { id: string }) => boolean}
 */
const tellableIn = (s) => {
  /** @type {ReturnType<typeof factsOf> | null} */ let facts = null;
  return ({ id }) => !Object.hasOwn(RUMOR_LINE_DECLARATIONS, id)
    || declarationAdmits(declarationOf(RUMOR_LINE_DECLARATIONS[id]), /** @type {never} */ (facts ??= factsOf(/** @type {never} */ (s)))).admitted;
};
/** The tellings of a trouble that say one power alone does well out of it. */
const ONE_GAINER = Object.freeze(['RUM.tell.trouble.2', 'RUM.tell.trouble.4']);
/**
 * Whether what a telling says of a rumour can stand beside the rest of the record: "everyone is worse off except" is said of a trouble that
 * exactly one power gains by, whatever the rumour's kind, so that the words stay blind to it.
 * @param {Record<string, unknown>} s @param {{ trouble?: unknown }} r @returns {(line: { id: string }) => boolean}
 */
const fitsTheStakes = (s, r) => ({ id }) => !ONE_GAINER.includes(id) || gainersOf(s, str(r.trouble)).size === 1;
/** Whether a teller is met at the house where the rumour is heard. @param {string} place the house's own name, '' for nowhere @returns {(line: { id: string }) => boolean} */
const metAt = (place) => ({ id }) => !place || !Object.hasOwn(TELLER_HOUSES, id) || TELLER_HOUSES[id].test(place);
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

/** @type {WeakMap<object, { of: object, out: ReadonlyArray<RumorWords> }>} the words of a copy, beside the stored record they were read with */ const MEMO = new WeakMap();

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
  if (facts.seeded && id.startsWith(OWN_RUMOUR_PREFIX)) return townRumorWordsOf(settlement).some((w) => w.id === id) && chosenMayBeNamed(settlement, id) && wordsMayBeShown(settlement, id);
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
  return townRumorWordsOf(settlement).some((w) => w.id === id) && chosenMayBeNamed(settlement, id) && wordsMayBeShown(settlement, id);
}

/**
 * @param {Record<string, unknown> | null | undefined} settlement @returns {ReadonlyArray<RumorWords>}
 */
export function townRumorWordsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return Object.freeze([]);
  const of = storedRecordOf(settlement);
  const held = MEMO.get(settlement);
  if (held?.of === of) return held.out;
  /** @type {Set<string>} WITHIN ONE TOWN NO SENTENCE PRINTS TWICE (N-112 point 1) */
  const said = new Set();
  const made = townRumorsOf(settlement).map((r) => tell(settlement, r, said)).filter((w) => w !== null);
  // RUMOURS EDIT 1: the maker's stored choices laid over the made set (`rumourEdits.js`); with none, the made set as it is
  const out = Object.freeze(layRumourEdits(settlement, /** @type {RumorWords[]} */ (made)));
  MEMO.set(settlement, { of, out: /** @type {ReadonlyArray<RumorWords>} */ (out) });
  return /** @type {ReadonlyArray<RumorWords>} */ (out);
}

/**
 * @param {Record<string, unknown>} s @param {import('./townRumors.js').Rumor} r @param {Set<string>} said the town's sentences so far
 * @returns {RumorWords | null}
 */
function tell(s, r, said) {
  const facts = rumorFactsOf(s);
  const tellable = tellableIn(s), fits = fitsTheStakes(s, r);
  let toldLine = '';
  /** a line of the pool, from its keyed place on, whose words the town has not yet said @returns {string} */
  const fresh = (/** @type {string} */ pool, /** @type {string} */ what, /** @type {Record<string, string>} */ values, /** @type {number} */ from = -1) => {
    const lines = RUMOR_LINES[pool] || [];
    const at = from >= 0 ? from : Math.floor(rumorDrawOf(facts, `rumors.${what}::${r.id}`) * lines.length);
    for (let k = 0; k < lines.length; k += 1) {
      const line = lines[(at + k) % lines.length], text = tellable(line) && fits(line) ? put(line.text, values) : '';
      if (text && !said.has(text)) { said.add(text); if (what === 'line') toldLine = line.id; return text; }
    }
    return '';
  };
  const person = (/** @type {unknown} */ id) => spokenNameOf(facts.people.get(str(id)));
  const houseOf = (/** @type {unknown} */ id) => liveInstitutions(s).find((/** @type {unknown} */ i) => str(rec(i)?.catalogId) === str(id) || str(rec(i)?.name) === str(id));
  const good = str(r.want) ? `${str(r.want).charAt(0).toLowerCase()}${str(r.want).slice(1)}` : '';
  const { fill, told } = fillOf(s, r);
  const frame = rumorFrameOf(s, r);
  const telling = frame ? fresh(frame.pool, 'line', told, frame.at) : '';
  if (!telling) return null;
  // WHERE IT IS HEARD
  const place = r.place && str(r.place.name) ? r.place : null;
  const heard = fresh(place ? 'heard' : 'heard.none', 'heard', { place: place ? houseWhere(str(place.name), s) : '', teller: tellerAt(s, r.id, place ? str(place.name) : '', place ? str(place.family) : '') });
  // THE MAKER'S FOLD
  const { kind, so } = soOf(s, r, fill, toldLine);
  const card = /** @type {{ kind: string, id: string }} */ (r.card);
  const cardName = card.kind === 'person' ? person(card.id) : card.kind === 'power' ? str(card.id)
    : card.kind === 'house' ? houseNamedPlainly(str(rec(houseOf(card.id))?.name) || str(card.id), s) : capital(good);
  return { id: str(r.id), telling, heard, kind, so, card: { tab: label(`card.${card.kind}`), name: str(cardName) } };
}

/**
 * WHAT IS SO of a rumour, for the maker alone: its kind in a word or two, and the town's fact. A dead wrong rumor of a matter with a line of its own
 * says what is so of that matter (RUMORS REDESIGN 2; T-6 point 3 (c)). THE WORD READS WHAT WAS SAID: a debt is answered by what its
 * tie holds beside what the telling says (`rumourEdits.js :: debtTruthOf`), and a trouble said to profit a power that loses by it
 * is false, not half right. @param {Record<string, unknown>} s @param {Record<string, any>} r @param {Record<string, string>} fill the right fill
 * @param {string} [line] the telling's id @returns {{ kind: string, so: string }}
 */
function soOf(s, r, fill, line = '') {
  const matter = str(r.matter);
  if (matter === 'debt' && r.kind !== 'false') return truthWordsOf(s, matter, { person: str(r.person), other: str(r.other) }, line) || { kind: '', so: '' };
  // bad blood is so only where the tie of the two says so: the verdict reads the tie's own kind (`rumourEdits.js`)
  const between = matter === 'cold-tie' && r.kind !== 'false' ? coldBetweenTwo(/** @type {Record<string, any>[]} */ (Array.isArray(s.relationships) ? s.relationships.filter((t) => rec(t)) : []), str(r.person), str(r.other)) : null;
  if (between && between !== 'enemies') return { kind: label(r.kind === 'half' ? 'kind.false' : 'kind.half'), so: put(label(r.kind === 'half' ? `so.cold.half.${between}` : `so.cold.${between}`), fill) };
  if (matter === 'cold-power' && r.kind !== 'false') {
    const { held, fits } = coldBetweenPowers(s, str(r.power), str(r.kind === 'half' ? r.rightPower : r.otherPower), line);
    if (held !== 'hostile') return { kind: label(r.kind === 'half' ? (fits ? 'kind.half' : 'kind.false') : fits ? 'kind.true' : 'kind.half'), so: put(label(`so.cold-powers.${r.kind === 'half' ? 'half.' : ''}${held}`), fill) };
  }
  const pool = r.kind === 'false' ? (label(`so.false.${matter}`) ? `so.false.${matter}` : `so.false.${r.so === 'something' ? 'something' : 'nothing'}`)
    : `so.${r.kind}.${matter.startsWith('crime.') ? 'crime' : matter}`;
  return { kind: label(r.kind === 'half' && matter === 'trouble' ? 'kind.false' : `kind.${r.kind}`), so: put(label(pool), fill) };
}

/**
 * A line of a label pool by the rumour's own keyed draw (`rumors.<what>::<id>`). @param {Record<string, unknown>} s @param {string} id
 * @returns {(pool: string, what: string, fits?: (line: { id: string }) => boolean) => string} '' where the pool holds none that may be said
 */
function pickerOf(s, id) {
  const facts = rumorFactsOf(s), tellable = tellableIn(s);
  return (pool, what, fits = () => true) => {
    const lines = RUMOR_LINES[pool] || [];
    if (!lines.length) return '';
    const at = Math.floor(rumorDrawOf(facts, `rumors.${what}::${id}`) * lines.length);
    return lines.map((_, k) => lines[(at + k) % lines.length]).find((l) => tellable(l) && fits(l))?.text || '';
  };
}

/**
 * WHO TELLS IT: one of those met at this house, by the rumour's own draw; where the house has none of its family's tellers, anybody.
 * @param {Record<string, unknown>} s @param {string} id @param {string} place the house's name, '' for nowhere @param {string} family @returns {string}
 */
function tellerAt(s, id, place, family) {
  const pick = pickerOf(s, id);
  return riteLineShown((place && pick(`teller.${family}`, 'teller', metAt(place))) || pick('teller.none', 'teller'), s);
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
    where: r.place && str(r.place.name) ? houseWhere(str(r.place.name), s) : str(s.name),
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
  if (!house) return put(pick('heard.none', 'heard'), { teller: tellerAt(s, id, '', '') });
  return put(pick('heard', 'heard'), { place: houseWhere(name, s), teller: tellerAt(s, id, name, houseFamilyOf(house) || '') });
}

/**
 * The words of a rumour whose people the maker chose: the truth read from the record for them (`rumourEdits.js ::
 * rumourTruthOf`), so a choice that makes it untrue says so. @param {Record<string, unknown>} s @param {string} matter
 * @param {Record<string, string>} ids @returns {{ kind: string, so: string, card: { tab: string, name: string } } | null}
 */
function truthWordsOf(s, matter, ids, line = '') {
  const t = rumourTruthOf(/** @type {Record<string, any>} */ (s), matter, ids, line);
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
  const { edits, added, removed } = editsHeldOf(s);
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
    if (e.words) {
      const ids = namedBesideWords(s, e, frame?.pool || '', r);
      // a rumour of the powers, a house or a trade keeps its card while the maker's words still name it
      const card = ids.length || namedSlotsOf(frame?.pool || '').length || !e.words.toLowerCase().includes(w.card.name.toLowerCase()) ? cardOf(ids) : w.card;
      return { ...w, telling, heard, kind: '', so: e.truth || '', card };
    }
    if (e.truth) return { ...w, telling, heard, kind: '', so: e.truth }; // the maker's truth of a rumour told as the settlement tells it
    // another line of the pool says another thing: what is so is read beside the line that is told
    const truth = e.people && frame ? truthWordsOf(s, matterOfPool(frame.pool), { ...toldIdsOf(r), ...e.people }, lines[at]?.id) : e.line !== undefined && lines[at] ? soOf(s, r, fillOf(s, r).fill, lines[at].id) : null;
    return { ...w, telling, heard, ...(truth || {}) };
  });
  for (const a of added) {
    if (!here(a.people)) continue;
    const heard = heardAt(s, a.id, a.place || '');
    if (!a.pool) { out.push({ id: a.id, telling: str(a.words), heard, kind: '', so: a.truth || '', card: cardOf(namedBesideWords(s, a, '')) }); continue; }
    const line = (RUMOR_LINES[a.pool] || [])[a.line ?? -1];
    const telling = a.words || (line ? put(line.text, names(a.people)) : '');
    if (!telling) continue;
    const truth = a.words ? { kind: '', so: a.truth || '', card: cardOf(namedBesideWords(s, a, a.pool)) } : truthWordsOf(s, matterOfPool(a.pool), a.people || {}, line?.id);
    if (truth) out.push({ id: a.id, telling, heard, ...truth, ...(a.truth ? { kind: '', so: a.truth } : {}) });
  }
  return out;
}
import { coldBetweenPowers, coldBetweenTwo, rumourEditsOf, rumourTruthOf, toldIdsOf, matterOfPool, OWN_RUMOUR_PREFIX, PERSON_SLOTS, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from './rumourEdits.js'; // RUMOURS EDIT 1: at the end, so no cited line moves
import { storedRecordOf } from '../display/storedRecord.js';
import { houseFamilyOf } from '../voices/houseFamily.js'; import { smallTaleHeld } from './heldByTheCard.js'; import { riteLineShown } from '../display/riteOfTheDead.js';

/** The maker's choices, read where they are stored: a narrated copy holds those of the day it was narrated. @param {Record<string, unknown>} s */
const editsHeldOf = (s) => rumourEditsOf(storedRecordOf(s));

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
 * The people a rumour in the maker's own words names, by id, each once: THOSE ITS WORDS NAME, by a name written whole, in the order they stand there (the
 * twenty-fifth chair, 2026-12-22: the page finds a name with "#" and sets it into the words, so the words say who is in it); where a choice of people is
 * stored beside them, as it was stored ('' for no one), a place the maker did not touch as the town's rumour tells it.
 * @param {Record<string, unknown>} s @param {import('./rumourEdits.js').RumourChoice} c @param {string} pool
 * @param {Record<string, any> | null} [r] the made rumour, for an edited one @returns {string[]}
 */
function namedBesideWords(s, c, pool, r = null) {
  if (!c.people) {
    const words = ` ${lettersOf(c.words)} `;
    // by the name the copy has, and by the one the stored record has: the words may be younger than a narrated copy
    const now = rumorFactsOf(storedRecordOf(s)).people;
    const at = (/** @type {Record<string, unknown> | undefined} */ n) => (n && spokenNameOf(n) ? words.indexOf(` ${lettersOf(spokenNameOf(n))} `) : -1);
    return [...rumorFactsOf(s).people].map(([id, n]) => ({ id, at: Math.max(at(n), at(now.get(id))) }))
      .filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map((x) => x.id);
  }
  const own = namedSlotsOf(pool);
  const told = r ? toldIdsOf(r) : {};
  return [...new Set(namedSlotsOf(pool, true).map((k) => c.people?.[k] ?? (own.includes(k) ? told[k] || '' : '')).filter(Boolean))];
}

/** The maker's choice on a rumour, or an added rumour's own. @param {Record<string, unknown>} s @param {string} id @returns {import('./rumourEdits.js').RumourChoice | undefined} */
function choiceOn(s, id) {
  const { edits, added } = editsHeldOf(s);
  return id.startsWith(OWN_RUMOUR_PREFIX) ? added.find((a) => a.id === id) : edits[id];
}

/**
 * RUMOURS EDIT 1: every person the maker chose for a rumour (an edit's or an added rumour's) is one a rumour of every kind may name
 * (`townRumors.js :: deadWrongDrawOf`, as the lift's own name check reads it); a rumour with none chosen passes.
 * @param {Record<string, unknown>} s @param {string} id @returns {boolean}
 */
function chosenMayBeNamed(s, id) {
  const chosen = Object.values(choiceOn(s, id)?.people || {}).filter(Boolean);
  if (!chosen.length) return true;
  const mayName = new Set(deadWrongDrawOf(s));
  return chosen.every((p) => mayName.has(p));
}

/**
 * RUMOURS EDIT 1: WHAT A TOLD RUMOUR NAMES, after the maker's choices: the people, the powers and the house where it is heard, by
 * the record's own keys (for the stamp's check that each stands on the share's page). A made rumour the maker did not change
 * names what it names; one whose people the maker chose names them in its telling's slots; an added rumour names its people
 * chosen. BESIDE THE MAKER'S OWN WORDS the people named are those the words name (`namedBesideWords`). Null for an id the town does not tell.
 * @param {Record<string, unknown>} s @param {string} id
 * @returns {{ people: string[], powers: string[], place: string } | null}
 */
export function rumourNamesOf(s, id) {
  if (!townRumorWordsOf(s).some((w) => w.id === id)) return null;
  const { edits, added } = editsHeldOf(s);
  if (id.startsWith(OWN_RUMOUR_PREFIX)) {
    const a = added.find((x) => x.id === id);
    return a ? { people: a.words ? namedBesideWords(s, a, a.pool || '') : Object.values(a.people || {}), powers: [], place: str(a.place) } : null;
  }
  const r = /** @type {Record<string, any> | undefined} */ (townRumorsOf(s).find((x) => x.id === id));
  if (!r) return null;
  const e = edits[id];
  const people = e?.words ? namedBesideWords(s, e, rumorFrameOf(s, r)?.pool || '', r) : e?.people ? Object.values({ ...toldIdsOf(r), ...e.people }) : [r.person, r.other, r.target, r.wrong].map(str).filter(Boolean);
  const place = e && e.place !== undefined ? e.place : str(r.place?.name);
  return { people, powers: [r.power, r.otherPower, r.rightPower].map(str).filter(Boolean), place };
}

/**
 * REMOVING 1, (m): A RUMOUR'S READY WORDS, for its own page: every line of its pool, by its place, told with the people it names now (the
 * maker's choice, else the town's). None for an id the town does not hold, and for a rumour of the maker's own words alone.
 * @param {Record<string, unknown>} s @param {string} id @returns {Array<{ line: number, text: string }>}
 */
export function readyWordsOf(s, id) {
  const { edits, added } = editsHeldOf(s);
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

/** Words as their letters alone: no capital, no mark, one space between two, so that they compare however they are typed. @param {unknown} words @returns {string} */
const lettersOf = (words) => str(words).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
/** A telling's letters in the pools' own spelling: a line kept before the pools were turned is the same line; a name is compared as it is typed (above). @param {unknown} words @returns {string} */
const lineLettersOf = (words) => lettersOf(asThePoolsSpell(str(words)));

/** THE TELLING POOLS: every pool a rumour's words are drawn from. */
const TELLING = Object.keys(RUMOR_LINES).filter((pool) => /^(?:tell|true|half|false)\./.test(pool));
/** The telling pools a rumour of every kind takes and whose lines name nobody but persons: a share may show their words, where the persons may be named. */
const SHOWN_AS_WRITTEN = Object.freeze(['tell.cold-tie', 'tell.debt']);
/** @type {Array<{ pool: string, says: RegExp }> | null} */ let shapes = null;
/** Each line of the telling pools as the words that say it, whatever name stands in a slot. @returns {Array<{ pool: string, says: RegExp }>} */
const shapesOf = () => (shapes ??= TELLING.flatMap((pool) => RUMOR_LINES[pool].map((l) => ({ pool, says: new RegExp(`^ ${l.text.split(/\{[^}]*\}/).map(lineLettersOf).join(' .+ ')} $`.replace(/ {2,}/g, ' '), 'u') }))));

/**
 * A READY TEXT KEEPS ITS OWN POOL'S RULE ON SHARING (R103): the maker's words that are, name for name, a line of a telling pool are held as that pool's
 * lines are: shown where every kind of rumour takes them and each person named is one a rumour of every kind may name, else the maker's alone. One word
 * changed by the maker and they are the maker's own. Read from the words themselves, so nothing is stored for it.
 * @param {Record<string, unknown>} s @param {string} id @returns {boolean}
 */
function wordsMayBeShown(s, id) {
  const c = choiceOn(s, id);
  if (!c?.words) return true;
  const words = ` ${lineLettersOf(c.words)} `;
  const pools = shapesOf().filter((x) => x.says.test(words)).map((x) => x.pool);
  if (!pools.length) return true;
  const named = namedBesideWords(s, c, '');
  const mayName = new Set(deadWrongDrawOf(s));
  return pools.every((pool) => SHOWN_AS_WRITTEN.includes(pool)) && named.length > 0 && named.every((p) => mayName.has(p));
}

/** The most ready rumours of one source that stand in the list. */
const READY_OF_A_SOURCE = 12;
/** The small matters of a dead wrong rumour that name one person alone. */
const SMALL_MATTERS = FALSE_MATTERS.filter((m) => (RUMOR_LINES[`false.${m}`] || []).length > 0);

/**
 * THE READY RUMOURS of one rumour's page (R103, R113; the owner's words of 2026-12-22, about 13:58 and 15:35 UTC: "just five below drawn from all
 * available pools", "preselected as qualifying for this (and not duplicated elsewhere in the dossier"): whole ones, each its words and the truth of
 * them. First the rumour's own matter in its pool's other words (`line`: it stays the settlement's own rumour); then every matter the record holds that no
 * rumour of the settlement tells, true and half right; then dead wrong ones of a small matter, aimed as the set aims its own. Each source is a block,
 * a matter at a time before a second telling of any, so that a hand taken at even steps shows different kinds. Every one passes the set's guard.
 * @param {Record<string, unknown>} s @param {string} [id] the rumour the page is of; none for a new one
 * @returns {Array<{ words: string, truth: string, line?: number }>}
 */
export function readyRumoursOf(s, id = '') {
  const facts = rumorFactsOf(s);
  const set = townRumorsOf(s);
  const said = new Set(townRumorWordsOf(s).filter((w) => w.id !== id).map((w) => lineLettersOf(w.telling)));
  const truthOf = (/** @type {Record<string, any>} */ r, /** @type {Record<string, string>} */ fill, /** @type {string} */ line = '') => { const { kind, so } = soOf(s, r, fill, line); return kind && so ? `${kind}. ${so}` : ''; };
  const own = set.find((r) => r.id === id);
  const ownPool = own ? RUMOR_LINES[rumorFrameOf(s, own)?.pool || ''] || [] : [];
  const ownTruth = (/** @type {number} */ line) => (own ? truthOf(own, fillOf(s, own).fill, ownPool[line]?.id) : '');
  /** @type {Array<{ words: string, truth: string, line?: number }>} */
  const every = readyWordsOf(s, id).filter((l) => l.text && !said.has(lineLettersOf(l.text))).map((l) => ({ words: l.text, truth: ownTruth(l.line), line: l.line }));
  const fitsOwn = own ? fitsTheStakes(s, own) : () => true;
  /** @type {Array<{ words: string, truth: string, line?: number }>} */
  const out = every.filter(({ line }) => { const told = line === undefined ? undefined : ownPool[line]; return !told || fitsOwn(told); });
  // a matter some rumour of the set tells: every fact of it stands in that rumour
  const tells = (/** @type {Record<string, any>} */ held) => set.some((r) => Object.entries(held).every(([k, v]) => sameJson(/** @type {Record<string, any>} */ (r)[k], v)));
  /** @param {Array<Record<string, any>>} bodies in the order they are to stand @returns {void} */
  const block = (bodies) => {
    const told = bodies.map((body, i) => {
      const place = facts.places.length ? facts.places[Math.floor(rumorDrawOf(facts, `rumors.ready.place::${i}::${body.matter}`) * facts.places.length)] : null;
      const r = /** @type {any} */ ({ id: `ready.${i}`, wrongIs: null, so: null, place, ...body });
      const frame = rumorAdmitted(r, facts) ? rumorFrameOf(s, r) : null;
      if (!frame) return null;
      const { fill, told: speaks } = fillOf(s, r);
      const fits = fitsTheStakes(s, r);
      const lines = RUMOR_LINES[frame.pool].map((l) => (fits(l) ? put(l.text, speaks) : ''));
      return lines.some((l) => l && said.has(lineLettersOf(l))) ? null : { lines, truths: RUMOR_LINES[frame.pool].map((l) => truthOf(r, fill, l.id)) };
    }).filter((x) => x !== null);
    let left = READY_OF_A_SOURCE;
    const longest = Math.max(0, ...told.map((x) => x.lines.length));
    for (let turn = 0; turn < longest && left > 0; turn += 1) {
      told.forEach(({ lines, truths }, i) => {
        const words = lines[(i + turn) % lines.length];
        const truth = truths[(i + turn) % lines.length];
        if (left <= 0 || turn >= lines.length || !words || !truth || words.length > RUMOUR_WORDS_MAX || truth.length > RUMOUR_TRUTH_MAX || out.some((x) => x.words === words)) return;
        out.push({ words, truth });
        left -= 1;
      });
    }
  };
  for (const [source, matters] of Object.entries(rumorMattersOf(s))) {
    const free = matters.filter((m) => !tells(m.true) && !(m.half && tells(m.half)));
    const asKind = (/** @type {'true' | 'half'} */ kind) => (/** @type {any} */ m) => (m[kind] ? [{ kind, source, ...m[kind] }] : []);
    // every other matter is told half right first, where it can be
    block([...free.flatMap((m, i) => asKind(i % 2 && m.half ? 'half' : 'true')(m)), ...free.flatMap((m, i) => (i % 2 && m.half ? asKind('true') : asKind('half'))(m))]);
  }
  const accused = new Set(set.map((r) => r.target));
  // each of the first of its turn's matters that the card of the one named does not bear out
  block(deadWrongDrawOf(s).filter((who) => !accused.has(who)).flatMap((target, i) => {
    const matter = SMALL_MATTERS.map((_, k) => SMALL_MATTERS[(i + k) % SMALL_MATTERS.length]).find((m) => !smallTaleHeld(s, facts.people.get(target), m));
    return matter ? [{ kind: 'false', source: 'false', matter, target, so: falseNoteOf(s, target), card: { kind: 'person', id: target } }] : [];
  }));
  return out;
}
