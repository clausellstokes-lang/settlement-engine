/**
 * generators/people/nameMaker.js: THE MAKER OF A PERSON'S NAME BY THEIR CULTURE'S OWN RULE (NAME FORMS BUILD 2, unit 4; the
 * nineteenth chair's N-15 point 4, N-18 points 3 and 5, N-19 point 8, N-20 points 6, 9 and 14, N-21 point 3).
 *
 * A PURE FUNCTION. It reads the two draws the birth already spent (the given name, and the second draw's value, which today
 * picks a second name) and the person and the town as the caller hands them, and returns the one stored string. EVERY FURTHER
 * CHOICE IS A KEYED HASH of the second draw's value and the card's id (N-20 point 9 (c)): no stream draws again, so no other
 * stream moves. A culture with no row in the table (`data/people/nameFormRows.js`) is named by today's rule, byte for byte.
 *
 * THE TOWN'S RULE (N-18 points 3 (c) and 5 (h)), read from what the caller hands: NO TWO PEOPLE OF A TOWN SHARE A WHOLE NAME AT
 * THE DRAW (a second pick within the form's own pool, keyed by the card's id); ONE NAME ALONE only where no card drawn before
 * bears that given name, and never for a given name the guard holds (N-19 point 8 (h)); A HOUSE'S NAME IS ONE POWER'S (N-20
 * point 6 (b)): `seatsFor` gives each noble power of the town its own seat, in the powers' order.
 * @enforced-by tests/generators/people/nameMaker.test.js
 */
import { fnv1a32 } from '../../kernel/proseHash.js';
import { NAMING_DATA } from '../../data/namingData.js';
import { readNameParts } from '../../data/people/nameParts.js';
import { africanName, offerAfrican } from './africanName.js';
import { ownNamesOf } from './ownNames.js';
import { isOwnParent, pickParent } from './ownParent.js';
import { familyFirstName, offerFamilyFirst } from './familyFirstName.js';
import { nameTakenInTown } from './townNames.js'; export { nameTakenInTown, townNameLedger, townNamesOf } from './townNames.js'; // a leaf of this module (the size rule, at the joining of the lanes)
import { joinTownHalves } from '../../data/people/townNameJoin.js'; import { plainLetters } from '../../domain/display/plainLetters.js'; // a name's shape is read by its plain letters
import {
  BISHOP_TITLES, HIGH_TITLES, LAND_AND_LOW_CRAFTS, NAME_FORM_ROWS, NOBLE_GOVERNING_POWERS, NOBLE_HOUSES, SERVANT_HOUSES, SOVEREIGN_HOUSES, VILLAGE_LAND,
} from '../../data/people/nameFormRows.js';

/** @typedef {import('../../data/people/nameFormRows.js').NameFormRow} NameFormRow */
/**
 * @typedef {{ culture: string, gender: string, given: string, second: string, value: number, id: string, title?: string | null,
 *   houseKey?: string | null, noblePower?: string | null, seat?: string | null, lordSeat?: string | null, veiled?: boolean, tier?: string, townName?: string | null,
 *   age?: string | null, takenNames?: ReadonlySet<string>, takenGivens?: ReadonlySet<string>, heldSeats?: ReadonlySet<string>,
 *   birth?: unknown }} NameInput the birth: the record's seed (`settlement._seed`), which keys a seat (N-43, find 2)
 */

/**
 * A keyed hash in [0, 1) of the second draw's value, the card's id and a label: the maker's only source of choice. Its high bits
 * are mixed (NAME FORMS BUILD 3): FNV-1a alone moves only its low bits when two labels differ in their last letter, so a retry
 * keyed `origin-a:0`, `origin-a:1`, and on, picked the same place each time (N-27 point 5 (b): the origin's skip fell back to
 * today's name).
 */
function keyed(/** @type {number} */ value, /** @type {string} */ id, /** @type {string} */ label) {
  return mixed(`${value}|${id}|${label}`) / 4294967296;
}
/** FNV-1a of a text, its high bits mixed (murmur3's 32-bit finalizer), unsigned. @param {string} text */
function mixed(text) {
  let h = fnv1a32(text);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}
/** Of an elder or a headman of the country, how often the name of honour stands (four in ten). */
const ELDER_HONOUR = 0.4;
/** Of a noble woman, how often her clan is a consort clan and not her house's own (half). */
const CONSORT_CLAN = 0.5;
/** Of the names offered for a person with no sex on the card, how often a woman's. */
const WOMAN_OFFERED = 0.5;

/** THE BIRTH A SEAT IS KEYED BY (N-43, find 2): the record's seed as text, or null where none is handed. @param {unknown} birth */
const birthKey = (birth) => (birth == null || birth === '' ? null : String(birth));
/** @template T @param {ReadonlyArray<T>} list @param {number} at @returns {T} */
const pickAt = (list, at) => list[Math.floor(at * list.length) % list.length];

/**
 * THE ROW A TOWN IS NAMED BY (NAME FORMS B 2): a row with `blocks` names its people by one block a town (the Slavic-inspired,
 * N-28 point 3 (l)), picked by a keyed hash of the birth (the record's seed) by the blocks' shares, so every seam of one birth
 * reads the same block; with no birth handed, its first block. A row without blocks is itself, unchanged.
 * @param {NameFormRow | undefined} row @param {unknown} birth @returns {NameFormRow | undefined}
 */
export function rowOfTown(row, birth) {
  const key = peopleOfTown(row, birth);
  if (!row?.blocks || key === null) return row;
  const block = row.blocks[key];
  return /** @type {NameFormRow} */ ({ ...row, forms: block.forms, standings: block.standings, alone: block.alone, pools: block.pools, marks: block.marks ?? row.marks });
}

/** The key of a town's one block, its people ('hausa', 'yoruba'); null for a row of one people. @param {NameFormRow | undefined} row @param {unknown} birth @returns {string | null} */
export function peopleOfTown(row, birth) {
  if (!row?.blocks) return null;
  const blocks = Object.entries(row.blocks);
  const salt = birthKey(birth);
  let roll = salt === null ? 0 : mixed(`${row.blockLabel || 'block'}|${salt}`) / 4294967296; // a row's own label (CULTURES WIRE 1: 'people')
  for (const [key, b] of blocks) { if (roll < b.share) return key; roll -= b.share; }
  return blocks[0][0];
}

/** THE NAME OF TODAY'S RULE: the given name and the second name the second draw picked. */
const todaysName = (/** @type {NameInput} */ input) => `${input.given} ${input.second}`;

/**
 * THE STANDING a row's weights are read by (NAME FORMS MEASURE 1's standings, N-18 points 3 and 5).
 * @param {NameInput} input
 * @returns {'sovereign' | 'noble' | 'servant' | 'bishop' | 'high' | 'middling' | 'country'}
 */
export function standingOf(input) {
  const title = String(input.title || '');
  const house = String(input.houseKey || '');
  const tier = String(input.tier || 'town');
  if (!input.veiled) {
    if (SOVEREIGN_HOUSES.includes(house)) return 'sovereign';
    // THE SERVANT'S ROW WINS OVER THE SEAT'S CARD (N-43, find 1): a servant's house reads the servant's row even as the town's
    // governing house of a noble power (NAME FORMS MEASURE 1 (1c)'s wiring amended by name)
    if (SERVANT_HOUSES.includes(house)) return 'servant';
    if (NOBLE_HOUSES.includes(house) || input.noblePower) return 'noble';
  }
  if (BISHOP_TITLES.includes(title)) return 'bishop';
  if (HIGH_TITLES.includes(title)) return 'high';
  if (tier === 'thorp' || tier === 'hamlet') return 'country';
  if (tier === 'village') return VILLAGE_LAND.includes(title) ? 'country' : 'middling';
  return LAND_AND_LOW_CRAFTS.includes(title) ? 'country' : 'middling';
}

/**
 * A standing's weights over the form keys at a tier, a mixed standing blended into its base by the house's share.
 * @param {NameFormRow} row @param {string} standing @param {string} tier
 * @returns {Record<string, number>}
 */
function weightsOf(row, standing, tier) {
  const own = row.standings[standing] || row.standings.middling;
  if (!own.mix) return /** @type {Record<string, number>} */ (Object.fromEntries(Object.entries(own).filter(([, v]) => typeof v === 'number')));
  const base = weightsOf(row, own.mix, tier);
  const total = Object.values(base).reduce((a, b) => a + b, 0);
  const share = !own.houseTiers || own.houseTiers.includes(tier) ? Number(own.house || 0) : 0;
  const out = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v * (1 - share)]));
  out.house = (out.house || 0) + total * share;
  return out;
}

/** The woman's ending "-in" on a second part ("Müller", "Müllerin"; "Lange", "Langin"). */
export const withWomansEnding = (/** @type {string} */ second) => (/in$/.test(second) ? second : `${second.replace(/e$/, '')}in`);
/** A kindred's daughter's form (NAME FORMS B 1, N-27 point 3 (a)): "O'Reilly", "Ní Reilly"; "MacQuarrie", "NicQuarrie". */
/**
 * THE SLAVIC-INSPIRED WOMAN'S FORM (NAME FORMS B 2, N-28 point 3 (d)): the endings' table's where it holds the word ("Petrov",
 * "Petrova"; "Vladimirovich", "Vladimirovna"); else "-sky" takes "-skaya", "-ić" stands as her brothers bear it, and "-a" follows
 * the rest ("Volkova", "Kuznetsova").
 * @param {string} second @param {Record<string, any>} pools
 */
export const withTableWoman = (second, pools) => pools?.womanOf?.[second]
  || (/ić$/.test(second) ? second : /sky$/.test(second) ? second.replace(/sky$/, 'skaya') : `${second}a`);
export const withDaughtersForm = (/** @type {string} */ second) => second.replace(/^O'(?=\p{Lu})/u, 'Ní ').replace(/^Mac(?=\p{Lu})/u, 'Nic'); // "Ní", with its accent (R92)
/** THE TOWN'S LORD'S KINDRED (NAME FORMS B 1, N-18 point 5 (b)): the governing power's seat where that power is a noble lord, else none. */
export const lordSeatOf = (/** @type {string | null | undefined} */ governing, /** @type {string | null | undefined} */ seat, /** @type {{ kind: string } | null | undefined} */ office = null) => (governing && (office ? office.kind === 'noble' : NOBLE_GOVERNING_POWERS.includes(governing)) && seat) || null; // the record's seat, where it names one (GOVERNMENT ONE 7)

/**
 * WHETHER THE ROW FORMS A COMPOUND of a prefix and an ending: never one of the ornamental shape of a later age (N-38 point 6 (f):
 * a prefix of `pools.notFormed` takes none of its endings), and never one word twice, a prefix equal to its ending (N-43, by
 * rule and not by list: "Steinstein").
 * @param {Record<string, any>} pools @param {string} prefix @param {string} ending
 */
const isFormed = (pools, prefix, ending) => plainLetters(prefix.toLowerCase()) !== plainLetters(ending.toLowerCase()) && !isHeldShape(pools, prefix, ending);
/** The shape of a later age, whose compounds are not formed. @param {Record<string, any>} pools @param {string} prefix @param {string} ending @returns {boolean} */
const isHeldShape = (pools, prefix, ending) => !!pools.notFormed?.prefixes.includes(prefix) && pools.notFormed.endings.includes(ending);
/**
 * EVERY COMPOUND THE ROW CAN FORM of a seat or of an origin's place, in the pools' order (prefix by ending), none of the shape
 * the row does not form.
 * @param {Record<string, any>} pools @param {'seat' | 'origin'} which
 * @param {(half: string) => boolean} [near] which halves are read (all of them by default)
 * @returns {string[]}
 */
export function formedCompounds(pools, which, near = () => true) {
  const [allPrefixes, allEndings] = which === 'seat' ? [pools.seatPrefixes, pools.seatEndings] : [pools.originPrefixes, pools.originEndings];
  const prefixes = allPrefixes.filter(near); const endings = allEndings.filter(near);
  const read = (/** @type {string} */ half) => plainLetters(half.toLowerCase()); const ends = endings.map((/** @type {string} */ e) => [e, read(e)]); // each half read once
  return prefixes.flatMap((/** @type {string} */ p) => { const own = read(p); return ends.filter(([e, bare]) => own !== bare && !isHeldShape(pools, p, e)).map(([e]) => `${p}${e}`); });
}

/**
 * THE SEATS OF A TOWN'S NOBLE POWERS, one each and never one shared (N-20 point 6 (b)), in the order handed: each power's seat is
 * its own keyed pick of the culture's seat words; a seat an earlier power holds is passed over. THE SEAT IS KEYED BY THE BIRTH AS
 * WELL (N-43, find 2): where a birth is handed, the pick is keyed by the record's seed and the power, a value no rename moves, so
 * one power bears another seat in another town and every seam of one birth reads the same seat for it; where none is handed
 * (a handed row's test), by the power alone, as before.
 * @param {string} culture @param {ReadonlyArray<string>} powers the noble powers' names, in the town's order
 * @param {Readonly<Record<string, NameFormRow>>} [rows] @param {ReadonlySet<string>} [heldSeats] seats the town already bears
 * @param {unknown} [birth] the record's seed
 * @returns {Map<string, string>}
 */
export function seatsFor(culture, powers, rows = NAME_FORM_ROWS, heldSeats = new Set(), birth = null) {
  const row = rowOfTown(rows[culture], birth);
  /** @type {Map<string, string>} */ const out = new Map();
  if (!row) return out;
  const formed = formedCompounds(row.pools, 'seat');
  if (!formed.length) return out; // a row with no seat words (the Norse-inspired: no form implies nobility) gives no seat
  // a founder's house beside the formed seat, one power in two by its key (the Slavic-inspired, N-28 point 3 (c))
  const founders = row.pools.founderHouses || null;
  const held = new Set(heldSeats);
  for (const power of powers) {
    if (out.has(power)) continue;
    const salt = birthKey(birth);
    const all = founders && (salt === null ? fnv1a32(`seat-kind|${power}`) : mixed(`seat-kind|${salt}|${power}`)) % 2 ? founders : formed;
    const start = (salt === null ? fnv1a32(`seat|${power}`) : mixed(`seat|${salt}|${power}`)) % all.length;
    let seat = all[start];
    for (let k = 1; held.has(seat) && k < all.length; k += 1) seat = all[(start + k) % all.length];
    held.add(seat);
    out.set(power, seat);
  }
  return out;
}

/**
 * A NAME IN THE POSSESSIVE, BEFORE "-son" OR "-dottir" (the Norse-inspired row, N-25 point 4 (d), N-27 point 4): a man's name in
 * "-bjorn" takes "-bjarnar"; a name of the table's "-ar" names or endings takes "-ar"; "-ir" takes "-is"; "-i" takes "-a"; a
 * woman's name in "-a" takes "-u", any other woman's name "-ar"; else "-s", never doubled.
 * @param {string} name @param {'male' | 'female'} sex @param {{ arNames: ReadonlyArray<string>, arEndings: ReadonlyArray<string> }} table
 * @returns {string}
 */
export function genitiveOf(name, sex, table) {
  const low = plainLetters(name.toLowerCase());
  if (sex === 'female') return /a$/.test(low) ? `${name.slice(0, -1)}u` : `${name}ar`;
  if (low.endsWith('bjorn')) return `${name.slice(0, -5)}${name.length === 5 ? 'B' : 'b'}jarnar`;
  if (table.arNames.includes(name) || table.arEndings.some((e) => low.endsWith(e))) return `${name}ar`;
  if (/ir$/.test(low)) return `${name.slice(0, -1)}s`;
  if (/i$/.test(low)) return `${name.slice(0, -1)}a`;
  return /[sxz]$/.test(low) ? name : `${name}s`;
}

/**
 * THE SECOND PART OF A FORM, its `k`th keyed pick within the form's own pool (k = 0 the first).
 * @param {NameFormRow} row @param {string} kind @param {NameInput} input @param {number} k
 * @returns {string | null} null where the form has no part to give
 */
function secondOf(row, kind, input, k) {
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, k ? `${label}:${k}` : label);
  const p = row.pools;
  switch (kind) {
    case 'tradeOwn': return k ? pickAt(p.trades, at('trade')) : p.tradeOf[String(input.title || '')] || null;
    case 'tradeInherited': return pickAt(p.trades, at('trade'));
    case 'father': {
      // a woman of the South block's no house: her father's given name, after "daughter of" (N-28 point 3 (g))
      const pool = input.gender === 'female' && p.womanFathers ? p.womanFathers : p.brittonic?.givens.includes(input.given) ? p.brittonic.fathers : p.fathers;
      const father = pickParent(p, pool, at, 'father', input.given);
      if (p.patronymic) return `${genitiveOf(father, 'male', p.genitive)}${p.patronymic[input.gender === 'female' ? 'female' : 'male']}`;
      return keyed(input.value, input.id, 'genitive') < p.fatherGenitive && !/[sxz]$/.test(father) ? `${father}s` : father;
    }
    case 'origin': {
      const town = String(input.townName || '').toLowerCase();
      for (let j = 0; j < 8; j += 1) {
        const prefix = pickAt(p.originPrefixes, at(`origin-a:${j}`)); const ending = pickAt(p.originEndings, at(`origin-b:${j}`));
        const place = `${prefix}${ending}`;
        // the Greek-inspired prints the place itself after "of" (`originBare`, NAME FORMS B 4); the others its "-er"
        if (isFormed(p, prefix, ending) && place.toLowerCase() !== town) return p.originBare ? place : /e$/.test(place) ? `${place}r` : `${place}er`;
      }
      return null;
    }
    case 'mother': return `${genitiveOf(pickParent(p, p.mothers, at, 'mother', input.given), 'female', p.genitive)}${p.patronymic[input.gender === 'female' ? 'female' : 'male']}`;
    case 'byname': return pickAt(input.gender === 'female' ? p.bynamesWomen : p.bynames, at('byname'));
    case 'tradeOrigin': {
      // N4: the face's own trade (never on a veiled card), else rarely the Skald, a woman as a man (N-132 point 2 (c)), else a home elsewhere
      const own = input.veiled ? null : p.tradeBynameOf[String(input.title || '')];
      if (!k && own) return own;
      if (!k && keyed(input.value, input.id, 'skald') < p.skald.share) return p.skald.byname;
      return pickAt(input.gender === 'female' && p.originsWomen ? p.originsWomen : p.origins, at('home')); // the woman's form of the same word (NAMES 4)
    }
    case 'dwelling': return pickAt(p.dwellings, at('dwelling'));
    case 'nickname': {
      // the bearer's own people's epithet, a woman's in the woman's form (NAMES 4): the same keyed pick, so the same word
      const welsh = p.brittonic?.givens.includes(input.given) ? p.brittonic : null; const female = input.gender === 'female';
      return pickAt((welsh && (female ? welsh.nicknamesWomen : welsh.nicknames)) || (female && p.nicknamesWomen) || p.nicknames, at('nickname'));
    }
    case 'office': return k ? null : p.officeOf[String(input.title || '')] || null;
    case 'kindred': return pickAt(p.kindreds, at('kindred'));
    case 'lordsKin': return k ? null : input.lordSeat || null;
    case 'ruler': return pickParent(p, p.fullFathers, at, 'father', input.given); // the ruler's father's full name (SL5, N-28 point 3 (f))
    default: return null;
  }
}

/**
 * THE NAME, by the person's culture's own rule.
 * @param {NameInput} input
 * @param {Readonly<Record<string, NameFormRow>>} [rows] the table's rows (the product's by default)
 * @param {number} [retry] where the row draws its own given names, the keyed re-pick a whole name already borne asks (NAME FORMS B 1)
 * @returns {{ name: string, form: string | null }}
 */
export function makeName(input, rows = NAME_FORM_ROWS, retry = 0) {
  const row = rowOfTown(rows[input.culture], input.birth);
  if (!row) return { name: todaysName(input), form: null };
  const tier = String(input.tier || 'town');
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, label);
  const standing = standingOf(input);
  if (row.pools.roman) return romanName(row, input, standing, tier, rows); // the Latin-inspired row's own forms (NAME FORMS BUILD 10)
  if (row.pools.devi) return plainName(row, input, standing, tier, rows); // the South-Asian-inspired row's own forms (NAME FORMS D 1)
  if (row.pools.nahua) return mesoamericanName(row, input, standing); // the Mesoamerican-inspired row's own forms (NAME FORMS D 3)
  if (row.pools.arabic) return arabicName(row, input, standing, tier, rows); // the Arabic-inspired row's own forms (NAME FORMS C 2)
  if (row.pools.steppe) return steppeName(row, input, standing, tier, rows); // the Steppe-inspired row's own forms (NAME FORMS C 4)
  if (row.pools.african) return africanName(row, input, standing, tier, { at, pickAt, taken: nameTakenInTown, fallback: todaysName }); // the African-inspired peoples' own forms (CULTURES WIRE 1)
  if (row.pools.familyFirst) return familyFirstName(row, input, { at, pickAt, taken: nameTakenInTown, fallback: todaysName }); // the East-Asian-inspired peoples' own form (NAMES WIRE 4)
  const female = input.gender === 'female';
  // THE ROW'S OWN GIVEN NAMES (the Norse-inspired): re-picked from the people's pool by the keyed hash, no draw
  // (a row with none of its own, the Germanic-inspired: the birth's draw; re-picked from the list that draw reads only where the name is taken)
  const drawn = row.pools.givens ? null : /** @type {Record<string, any>} */ (NAMING_DATA)[input.culture]?.[female ? 'femaleNames' : 'maleNames'] || null;
  let given = row.pools.givens ? pickAt(row.pools.givens[female ? 'female' : 'male'], at(retry ? `given:${retry}` : 'given')) : retry && drawn ? pickAt(drawn, at(`given:${retry}`)) : input.given;
  // NO WHOLE NAME TWICE AT THE DRAW where a form has one second part (a house's, the lord's kindred): the given name re-picked
  const again = (/** @type {string} */ name) => !!(row.pools.givens || drawn) && retry < 8 && nameTakenInTown(name, input.takenNames, input.takenGivens);
  const weights = weightsOf(row, standing, tier);
  // a veiled card never bears its own trade's or its office's word (what a served page withholds, N-20 point 9 (b))
  // (a row with no inherited trade, the Slavic-inspired South block's, folds the trade's share into the father's name)
  const fold = row.forms.tradeInherited ? 'tradeInherited' : 'father';
  if (input.veiled) { weights[fold] = (weights[fold] || 0) + (weights.tradeOwn || 0) + (weights.office || 0); delete weights.tradeOwn; delete weights.office; delete weights.house; delete weights.lordsKin; }
  if (weights.tradeOwn && !row.pools.tradeOf[String(input.title || '')]) { weights[fold] = (weights[fold] || 0) + weights.tradeOwn; delete weights.tradeOwn; }
  // the lord's kindred only where the town holds a noble lord (N-18 point 5 (b))
  if (!input.lordSeat) delete weights.lordsKin;
  // ONE NAME ALONE (N-18 point 3 (c), N-21 point 3 (a)): the countryfolk's row, under the guard and the condition
  const share = standing === 'country' ? Number(row.alone[tier] || 0) : standing === 'sovereign' ? 0 : Number(row.aloneElse || 0);
  const guarded = given.length < row.guard.shorterThan || row.guard.words.includes(given) || /\s/.test(given);
  if (share > 0 && !guarded && !input.takenGivens?.has(given)) {
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const key of Object.keys(weights)) weights[key] *= 1 - share;
    weights.alone = total * share;
  }
  const entries = Object.entries(weights).filter(([, v]) => v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  let roll = at('form') * sum;
  let form = entries[entries.length - 1][0];
  for (const [key, v] of entries) { if (roll < v) { form = key; break; } roll -= v; }
  // A WELSH-NAMED PERSON BEARS NO GAELIC KINDRED (N-27 point 3 (b)): the form is drawn first, at the design's share, then a name that
  // can bear it, so the count of Welsh names in the pool moves no share (the chair's ruling (d) for NAMES WIRE 3)
  let brittonic = row.pools.brittonic?.givens.includes(given) ? row.pools.brittonic : null;
  if (brittonic?.noForms.includes(form)) { given = pickAt(row.pools.kindredGivens[female ? 'female' : 'male'], at(retry ? `kindred-given:${retry}` : 'kindred-given')); brittonic = null; }
  const columns = row.forms[form];
  const kind = columns.kind;
  if (kind === 'alone') return { name: given, form };
  if (kind === 'sovereign') {
    if (row.pools.rulerBynames) return { name: `${given} ${pickAt((female && row.pools.rulerBynamesWomen) || row.pools.rulerBynames, at('ruler'))}`, form }; // the woman's form of the same word (NAMES 4)
    const numbered = !female && at('number') < row.numbers.share;
    const ruler = numbered ? `${given} ${pickAt(row.numbers.words, at('number-word'))}` : given;
    return again(ruler) ? makeName(input, rows, retry + 1) : { name: ruler, form };
  }
  const ending = female && !!columns.woman && at('woman') < row.womanEnding;
  const womans = (/** @type {string} */ second) => (columns.woman === 'daughter' ? withDaughtersForm(second)
    : columns.woman === 'table' ? withTableWoman(second, row.pools) : withWomansEnding(second));
  const lead = brittonic && kind === 'father' ? (female ? brittonic.womanParticle : brittonic.particle) : (female ? columns.womanParticle ?? columns.particle : columns.particle);
  const markOf = () => row.marks.find((m) => m.standings.includes(standing) && (m.sex === 'any' || m.sex === input.gender) && (!m.people || (m.people === 'brittonic') === !!brittonic)
    && !m.old && at(`mark:${plainLetters(m.mark)}`) < m.share);
  const whole = (/** @type {string} */ second) => { const mark = markOf(); return `${given} ${second}${mark ? ` ${mark.mark}` : ''}`; };
  if (kind === 'house') {
    // a noble power's card bears its power's seat (handed); any other bearer (a knightly servant, a great house's younger
    // child) a seat of its own, keyed by its id, that no power of the town and no earlier card bears
    // (N-43, find 1: a servant's house form bears a seat of his own even where his lord's is handed)
    const seatKey = String(input.id);
    const seat = (standing !== 'servant' && input.seat) || seatsFor(input.culture, [seatKey], rows, input.heldSeats, input.birth).get(seatKey);
    const house = ending ? womans(String(seat)) : seat;
    // a house's column with a particle bears the father's form before the house (the Greek-inspired kindred, NAME FORMS B 4:
    // "Kallias son of Hipponikos of the Sostratids"); a column with none, as before
    const sired = lead ? `${lead} ${secondOf(row, 'father', { ...input, given }, 0)} ` : '';
    const named = whole(`${sired}${row.pools.houseParticle ? `${row.pools.houseParticle} ${house}` : String(house)}`);
    // a house named from its founder prints as a father's name does ("Todor Todorović"): the given name is re-picked
    return again(named) || (retry < 8 && !!row.pools.givens && isOwnParent(row.pools, String(seat), given)) ? makeName(input, rows, retry + 1) : { name: named, form };
  }
  // NO WHOLE NAME TWICE AT THE DRAW: a second pick within the form's own pool, keyed by the card's id
  let name = null;
  for (let k = 0; k < 24; k += 1) {
    const second = secondOf(row, kind, { ...input, given }, k);
    if (!second) break;
    if (input.veiled && (second === row.pools.tradeOf[String(input.title || '')] || second === row.pools.officeOf[String(input.title || '')])) continue;
    // A NOBLE HOUSE'S NAME IS BORNE IN ITS TOWN BY THE HOUSE ALONE (the Slavic-inspired, N-28 point 3 (c)): no other form draws it
    if (row.houseAlone && input.heldSeats?.has(second)) continue;
    const formed = ending ? womans(second) : second;
    const candidate = whole(lead ? `${lead} ${formed}` : formed);
    name = name || candidate;
    if (!nameTakenInTown(candidate, input.takenNames, input.takenGivens)) return { name: candidate, form };
  }
  return name && again(name) ? makeName(input, rows, retry + 1) : { name: name || todaysName(input), form };
}

/**
 * THE LATIN-INSPIRED ROW'S NAME (NAME FORMS BUILD 10; N-23 point 4 and N-138 point 4 (a)): its forms are not a given name with
 * a second part, so the row reads its own pools here. A citizen bears a family name with a third name ("Antonius Balbus"), one
 * in ten a forename with a family name ("Gaius Terentius"); of the high, half all three. A woman bears her family name's
 * feminine with a feminine third name ("Domitia Crispa"), one in four the family name alone; never a forename. The noble
 * standing and the ruler bear a great family's pair, one to a noble house in a town ("Lucius Aemilius Calvus", "Aemilia
 * Calva"); no other name is a great family's pair, and no name is a pair of history. The humble bear one name with "son of" or
 * "daughter of"; the standing `servant` one name alone, never "son of", and no owner's name; the countryfolk's one name alone
 * by the town's size. "the Younger" on a man, rarely; no number; no grant form; no trade form.
 * @param {NameFormRow} row @param {NameInput} input @param {string} standing @param {string} tier
 * @param {Readonly<Record<string, NameFormRow>>} rows
 * @returns {{ name: string, form: string }}
 */
function romanName(row, input, standing, tier, rows) {
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, label);
  const p = row.pools;
  const female = input.gender === 'female';
  const taken = input.takenNames || new Set();
  const weights = weightsOf(row, standing, tier);
  const share = standing === 'country' ? Number(row.alone[tier] || 0) : 0;
  if (share > 0) {
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const key of Object.keys(weights)) weights[key] *= 1 - share;
    weights.alone = (weights.alone || 0) + total * share;
  }
  const entries = Object.entries(weights).filter(([, v]) => v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  let roll = at('form') * sum;
  let form = entries[entries.length - 1][0];
  for (const [key, v] of entries) { if (roll < v) { form = key; break; } roll -= v; }
  const feminine = (/** @type {string} */ family) => family.replace(/ius$/, 'ia');
  const mark = !female && row.marks.find((m) => m.standings.includes(standing) && at(`mark:${m.mark}`) < m.share);
  const marked = (/** @type {string} */ name) => (mark ? `${name} ${mark.mark}` : name);
  if (form === 'house') {
    // the noble power's card bears its power's pair (handed); any other bearer a pair no power of the town and no earlier card bears
    const held = new Set(input.heldSeats || []);
    for (const g of p.great) {
      const pair = `${g.family} ${g.branch}`;
      const hers = `${feminine(g.family)}${g.woman ? ` ${g.woman}` : ''}`.toLowerCase();
      if ([...taken].some((n) => n.endsWith(pair.toLowerCase()) || (g.woman && n === hers))) held.add(pair);
    }
    const seatKey = String(input.id);
    const twin = female && p.great.some((x) => `${x.family} ${x.branch}` === input.seat && taken.has(`${feminine(x.family)}${x.woman ? ` ${x.woman}` : ''}`.toLowerCase())) && held.add(String(input.seat)); // 2026-12-25: a woman's pair is her whole name, so a handed one another woman bears is passed over
    const seat = (!twin && input.seat) || seatsFor(input.culture, [seatKey], rows, held, input.birth).get(seatKey) || `${p.great[0].family} ${p.great[0].branch}`;
    const g = p.great.find((x) => `${x.family} ${x.branch}` === seat) || p.great[0];
    if (female) return { name: `${feminine(g.family)}${g.woman ? ` ${g.woman}` : ''}`, form };
    return { name: marked(`${pickAt(p.forenames, at('forename'))} ${seat}`), form };
  }
  const singles = female ? p.singleWomen : p.singleMen;
  /** @type {string | null} */ let first = null;
  for (let k = 0; k < 24; k += 1) {
    const pick = (/** @type {ReadonlyArray<string>} */ list, /** @type {string} */ label) => pickAt(list, at(k ? `${label}:${k}` : label));
    let name;
    if (form === 'alone') name = pick(singles, 'single');
    else if (form === 'humble') { const own = pick(singles, 'single'); name = `${own} ${female ? 'daughter of' : 'son of'} ${pickParent(p, p.singleMen, at, k ? `father:${k}` : 'father', own)}`; }
    else {
      const family = pick(p.families, 'family');
      if (female) name = at(k ? `woman-alone:${k}` : 'woman-alone') < p.womanFamilyAlone ? feminine(family) : `${feminine(family)} ${pick(p.thirdsWomen, 'third')}`;
      else if (form === 'citizen') name = `${pick(p.forenames, 'forename')} ${family}`;
      else if (form === 'three') name = `${pick(p.forenames, 'forename')} ${family} ${pick(p.thirds, 'third')}`;
      else name = `${family} ${pick(p.thirds, 'third')}`;
      const low = ` ${name.toLowerCase()}`;
      if (p.forbiddenPairs.some((/** @type {string} */ pair) => low.endsWith(` ${pair}`))) continue;
      if (form !== 'alone' && form !== 'humble') name = marked(name);
    }
    first = first || name;
    if (!nameTakenInTown(name, input.takenNames, input.takenGivens)) return { name, form };
  }
  return { name: first || todaysName(input), form };
}

/**
 * THE SOUTH-ASIAN-INSPIRED ROW'S NAME (NAME FORMS D 1; N-19 point 8, N-32 point 5 (b)): a given name of the row's own pools and
 * no family name, with a part in plain English: "son of" or "daughter of" a man of the men's pool (never the bearer's own
 * name), "the" and the card's own trade's word (the crafts and the trade alone, never on a veiled card), "from" a village of the
 * culture's halves (never the town's own name), "of" the house's seat (the noble power's card its power's seat; any other
 * bearer a seat of its own), or one name alone (the countryfolk's share, never a name of fewer than four letters, a famous
 * person's whole name or a given name the town already bears alone). A woman of a noble house bears her given name in "-devi";
 * any other woman about one in four. No whole name twice at the draw: the given name is re-picked, keyed by the card's id.
 * @param {NameFormRow} row @param {NameInput} input @param {string} standing @param {string} tier
 * @param {Readonly<Record<string, NameFormRow>>} rows
 * @returns {{ name: string, form: string }}
 */
function plainName(row, input, standing, tier, rows) {
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, label);
  const p = row.pools;
  const female = input.gender === 'female';
  const givens = p.givens[female ? 'female' : 'male'];
  const own = input.veiled ? null : p.tradeOf[String(input.title || '')] || null;
  const weights = weightsOf(row, standing, tier);
  if (weights.trade && !own) { weights.father = (weights.father || 0) + weights.trade; delete weights.trade; }
  if (input.veiled && weights.house) { weights.father = (weights.father || 0) + weights.house; delete weights.house; }
  const devi = (/** @type {string} */ g) => (g.endsWith(p.devi.ending) ? g : `${g}${p.devi.ending}`);
  const shown = (/** @type {string} */ g, /** @type {string} */ form) => (female && (form === 'house' || at('devi') < p.devi.share) ? devi(g) : g);
  const given = pickAt(givens, at('given'));
  const share = standing === 'country' ? Number(row.alone[tier] || 0) : 0;
  const alone = shown(given, 'alone');
  const guarded = alone.length < row.guard.shorterThan || p.famousAlone.includes(given) || p.famousAlone.includes(alone) || input.takenGivens?.has(alone);
  if (share > 0 && !guarded) {
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const key of Object.keys(weights)) weights[key] *= 1 - share;
    weights.alone = total * share;
  }
  const entries = Object.entries(weights).filter(([, v]) => v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  let roll = at('form') * sum;
  let form = entries[entries.length - 1][0];
  for (const [key, v] of entries) { if (roll < v) { form = key; break; } roll -= v; }
  if (form === 'alone' && !nameTakenInTown(alone, input.takenNames, input.takenGivens)) return { name: alone, form };
  if (form === 'alone') form = 'father'; // the one name alone is borne once in a town: else the father's form
  const seatKey = String(input.id);
  const seat = form === 'house' ? (standing !== 'servant' && input.seat) || seatsFor(input.culture, [seatKey], rows, input.heldSeats, input.birth).get(seatKey) : null;
  const town = String(input.townName || '').toLowerCase();
  const villages = form === 'from' ? formedCompounds(p, 'origin').filter((v) => v.toLowerCase() !== town) : [];
  /** @type {string | null} */ let first = null;
  for (let k = 0; k < 24; k += 1) {
    const pick = (/** @type {ReadonlyArray<string>} */ list, /** @type {string} */ label) => pickAt(list, at(k ? `${label}:${k}` : label));
    const g = k ? pick(givens, 'given') : given;
    const head = shown(g, form);
    let name;
    if (form === 'house') name = `${head} ${p.houseParticle} ${seat}`;
    else if (form === 'trade') name = `${head} the ${own}`;
    else if (form === 'from') name = `${head} from ${pick(villages, 'village')}`;
    else {
      const father = pick(p.fathers, 'father');
      if (father === g) continue;
      name = `${head} ${female ? 'daughter of' : 'son of'} ${father}`;
    }
    first = first || name;
    if (!nameTakenInTown(name, input.takenNames, input.takenGivens)) return { name, form };
  }
  return { name: first || todaysName(input), form };
}

/**
 * THE MESOAMERICAN-INSPIRED ROW'S BLOCK (N-19 point 8 (c), T-2 point 8 (a)): ONE BLOCK A TOWN, read from the record's seed by a
 * keyed hash and nothing stored; one town in five the day-name block (the row's tuning value), two in five the Maya-inspired
 * (NAMES 5), the rest the Nahua-inspired. Where no birth is handed (a handed row's test), the Nahua-inspired.
 * @param {unknown} birth the record's seed @param {Readonly<Record<string, NameFormRow>>} [rows]
 * @returns {'day' | 'maya' | 'nahua'}
 */
export function mesoamericanBlockOf(birth, rows = NAME_FORM_ROWS) {
  const salt = birthKey(birth);
  if (salt === null) return 'nahua';
  const roll = mixed(`block|${salt}`) / 4294967296;
  const day = Number(rows.mesoamerican?.pools.shares?.dayBlock || 0);
  const maya = rows.mesoamerican?.pools.maya ? Number(rows.mesoamerican?.pools.shares?.mayaBlock || 0) : 0;
  return roll < day ? 'day' : roll < day + maya ? 'maya' : 'nahua';
}

/** Whether a second part repeats the last word of the given name before it ("Ix Kauil", "Kauil"). @param {string} given @param {string} second @returns {boolean} */
const saysTwice = (given, second) => given.split(/[ -]/).pop() === second;

/**
 * THE MAYA-INSPIRED BLOCK'S NAME (NAMES 5; ROWS-1 (i) and the chair's ruling 1): a birth name and the lineage name after it, "Ah Kom
 * Pech", "Ix Kukil Xiu"; a lord, his kin and a quarter of the high (the row's own share of its `lord` form) a lord's name of the
 * mother's line and the lineage name, "Napot Xiu"; a lady bears everyone's women's names. The lineage walked whole from a keyed
 * start past every whole name the town bears; a namesake (the first keyed pick) only when all are borne.
 * @param {Record<string, ReadonlyArray<string>>} maya @param {'male' | 'female'} sex @param {Record<string, unknown>} weights
 * @param {(label: string) => number} at @param {(name: string) => boolean} free
 * @returns {{ name: string, form: string }}
 */
function mayaName(maya, sex, weights, at, free) {
  let total = 0;
  for (const v of Object.values(weights)) if (typeof v === 'number') total += v;
  const lord = sex === 'male' && at('form') < Number(weights.lord || 0) / total;
  const givens = lord ? maya.lords : sex === 'female' ? maya.women : maya.men;
  const given = pickAt(givens, at('maya-given'));
  const start = Math.floor(at('maya-lineage') * maya.lineages.length) % maya.lineages.length;
  const line = [...maya.lineages.slice(start), ...maya.lineages.slice(0, start)].filter((l) => !saysTwice(given, l));
  const name = `${given} ${line.find((l) => free(`${given} ${l}`)) || line[0]}`;
  return { name, form: lord ? 'lord' : 'lineage' };
}

/**
 * THE MESOAMERICAN-INSPIRED ROW'S NAME (NAME FORMS D 3; N-19 point 8 (c), (e) and (i), N-34 point 3 (d), T-2 point 8, T-5 point 5
 * (a)): ONE NAME and no family name. THE DAY-NAME BLOCK: every person a number word and a day sign in plain English ("Six Deer").
 * THE NAHUA-INSPIRED BLOCK: a man a name of everyone's pool, about one in twenty below the lords the numbered day name; a woman
 * one of everyone's, seven in ten of the draw a birth-order name first; the lords and their kin and a quarter of the high a name
 * of the high-born's or of everyone's with "-tzin" (the chronicles' own form where an entry declares one), never the countryfolk;
 * "the Younger" on a man, rarely. NO WHOLE NAME TWICE IN A TOWN while a pool or a day name is free: each list is walked whole from
 * a keyed start, past every name a card of the town bears whole or as its given name; everyone's used up, the next person takes
 * the numbered day name, a man or a woman; a namesake (the first keyed pick) only when both are used up.
 * @param {NameFormRow} row @param {NameInput} input @param {string} standing
 * @returns {{ name: string, form: string }}
 */
function mesoamericanName(row, input, standing) {
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, label);
  const p = row.pools;
  const sex = input.gender === 'female' ? 'female' : 'male';
  const free = (/** @type {string} */ name) => !nameTakenInTown(name, input.takenNames, input.takenGivens) && !input.takenGivens?.has(name);
  /** the first free name of a list walked whole from a keyed start, or null @param {ReadonlyArray<string>} list @param {string} label */
  const walk = (list, label) => {
    const start = Math.floor(at(label) * list.length) % list.length;
    for (let k = 0; k < list.length; k += 1) { const name = list[(start + k) % list.length]; if (free(name)) return name; }
    return null;
  };
  const days = p.dayNumbers.flatMap((/** @type {string} */ n) => p.daySigns.map((/** @type {string} */ s) => `${n} ${s}`));
  const day = () => ({ name: walk(days, 'day') || pickAt(days, at('day')), form: 'day' });
  const block = mesoamericanBlockOf(input.birth, { mesoamerican: row });
  // the day-name block keeps its numbered day names (NAMES 5: its Zapotec names held); the Maya-inspired block's own forms (ROWS-1 (i))
  if (block === 'day') { const z = p.zapotec.dayNumbers.flatMap((/** @type {string} */ n) => p.zapotec.daySigns.map((/** @type {string} */ s) => `${n} ${s}`)); return { name: walk(z, 'day') || pickAt(z, at('day')), form: 'day' }; }
  if (block === 'maya') return mayaName(p.maya, sex, row.standings[standing] || row.standings.middling, at, free);
  const mark = sex === 'male' && row.marks.find((m) => m.standings.includes(standing) && at(`mark:${m.mark}`) < m.share);
  const marked = (/** @type {string} */ name) => (mark ? `${name} ${mark.mark}` : name);
  const n = p.nahua;
  const everyone = n.everyone[sex];
  const weights = row.standings[standing] || row.standings.middling;
  let total = 0;
  for (const v of Object.values(weights)) if (typeof v === 'number') total += v;
  const lordShare = Number(weights.lord || 0) / total;
  if (lordShare > 0 && at('form') < lordShare) {
    const tzin = (/** @type {string} */ g) => n.tzin.declared[g] || (n.tzin.asStored.includes(g) ? g : `${g.replace(/(tli|tl|li)$/, '')}${n.tzin.ending}`);
    const name = walk([...new Set([...n.highBorn[sex], ...everyone].map(tzin))], 'lord');
    return name ? { name: marked(name), form: 'lord' } : day();
  }
  if (sex === 'male') {
    if (at('day-name') < p.shares.dayName) return day();
    const name = walk(everyone, 'one');
    return name ? { name: marked(name), form: 'alone' } : day();
  }
  const rest = everyone.filter((/** @type {string} */ g) => !n.birthOrder.includes(g));
  const lists = at('birth-order') < p.shares.birthOrder ? [n.birthOrder, rest] : [rest, n.birthOrder];
  for (const [i, list] of lists.entries()) { const name = walk(list, `one:${i}`); if (name) return { name, form: 'alone' }; }
  return day();
}

/**
 * THE ARABIC-INSPIRED ROW'S NAME (NAME FORMS C 2; N-20 points 3 and 6, N-34 point 3, N-141 point 4 (d)). A given name of the
 * people's own pools and, most often, the father's after it ("Yusuf ibn Ahmad", "Layla bint Ahmad"); else one further name: the own
 * trade's word (only where the face has one, never on a veiled card), the father's trade ("ibn al-Haddad"), a home elsewhere, a
 * family, a tribe, a nickname in plain English, or a name of honour before the name ("Abu Ali Yusuf", "Umm Ali Layla": doubled
 * for a woman, four in ten for an elder or headman). The noble bears the father's with the house's name, the noble power's own;
 * the sovereign a title of reign before the name ("al-Malika" for a woman), never a pair of history; a fifth of the high men a
 * court's honorific before the name; the lord's servants six in ten the house served (the first house the town holds). A woman's
 * name of belonging ends "-iyya". NO ONE NAME ALONE. A veiled card bears no own trade, no house and no honorific. A form a card
 * may not bear gives its weight to the everyday forms, in proportion; the own trade's goes whole to the father's.
 * @param {NameFormRow} row @param {NameInput} input @param {string} standing @param {string} tier
 * @param {Readonly<Record<string, NameFormRow>>} rows
 * @returns {{ name: string, form: string }}
 */
function arabicName(row, input, standing, tier, rows) {
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, label);
  const p = row.pools;
  const female = input.gender === 'female';
  const title = String(input.title || '');
  const taken = input.takenNames || new Set();
  const served = [...(input.heldSeats || [])].find((s) => p.houses.includes(s)) || null;
  const weights = weightsOf(row, standing, tier);
  const table = Object.values(weights).reduce((a, b) => a + b, 0);
  const everyday = ['father', 'tradeOwn', 'tradeInherited', 'origin', 'family', 'tribe', 'nickname', 'kunya'];
  const drop = (/** @type {string} */ key) => {
    const w = weights[key] || 0; delete weights[key];
    const keys = everyday.filter((k) => weights[k]); const sum = keys.reduce((a, k) => a + weights[k], 0);
    for (const k of keys) weights[k] += (w * weights[k]) / sum;
  };
  // the own trade's form where the card has none to bear: its weight is the father's, whole (the chair's ruling of 21:2x UTC on 2026-12-21)
  if (weights.tradeOwn && (!p.tradeOf[title] || input.veiled)) { weights.father = (weights.father || 0) + weights.tradeOwn; delete weights.tradeOwn; }
  if (female || input.veiled) drop('honorific');
  if (input.veiled) drop('house');
  if (!served) drop('client');
  // A NICKNAME IS BORNE ONCE IN A TOWN (the chair, 17:02 UTC on 2026-12-14): one borne already is not drawn; with none left, the form drops
  // (NAMES 4: a woman's in the woman's form, the same keyed pick; borne once in either form)
  const nicknames = (female && p.nicknamesWomen ? p.nicknamesWomen : p.nicknames).filter((/** @type {string} */ _n, /** @type {number} */ i) =>
    ![p.nicknames[i], p.nicknamesWomen?.[i]].some((n) => n && [...taken].some((t) => t.endsWith(` ${n.toLowerCase()}`))));
  if (!nicknames.length) drop('nickname');
  // THE NAME OF HONOUR: four in ten of an elder or headman; else the table's share, doubled for a woman (N-20 point 3 (c)), however
  // the forms a card may not bear moved; the rest in proportion
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const kunya = /\b(elder|eldest|headman)\b/.test(title) && standing === 'country' ? ELDER_HONOUR : (female ? 2 : 1) * ((weightsOf(row, standing, tier).kunya || 0) / table);
  if (weights.kunya) { for (const k of Object.keys(weights)) weights[k] *= (1 - kunya) / (1 - weights.kunya / total); weights.kunya = total * kunya; }
  const entries = Object.entries(weights).filter(([, v]) => v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  let roll = at('form') * sum;
  let form = entries[entries.length - 1][0];
  for (const [key, v] of entries) { if (roll < v) { form = key; break; } roll -= v; }
  const iyya = (/** @type {string} */ w) => (female ? w.replace(/[iī]$/, 'iyya') : w);
  const kin = female ? 'bint' : 'ibn';
  const town = plainLetters(String(input.townName || '').toLowerCase());
  const places = Object.entries(p.places).filter(([half]) => !town.includes(plainLetters(half.toLowerCase()))).map(([, word]) => word);
  const house = form === 'house' ? (standing !== 'servant' && input.seat) || seatsFor(input.culture, [String(input.id)], rows, input.heldSeats, input.birth).get(String(input.id)) : null;
  /** @type {string | null} */ let first = null;
  for (let k = 0; k < 24; k += 1) {
    const pick = (/** @type {ReadonlyArray<string>} */ list, /** @type {string} */ label) => pickAt(list, at(k ? `${label}:${k}` : label));
    const given = pick(p.givens[female ? 'female' : 'male'], 'given');
    let name;
    if (form === 'father') name = `${given} ${kin} ${pick(p.givens.male, 'father')}`;
    else if (form === 'tradeOwn') name = `${given} ${p.tradeOf[title]}`;
    else if (form === 'tradeInherited') { const trade = pick(p.trades, 'trade'); if (input.veiled && trade === p.tradeOf[title]) continue; name = `${given} ${kin} ${trade}`; }
    else if (form === 'origin') name = `${given} ${iyya(pick(places, 'origin'))}`;
    else if (form === 'family') name = `${given} ${iyya(pick(p.families, 'family'))}`;
    else if (form === 'tribe') name = `${given} ${iyya(pick(p.tribes, 'tribe'))}`;
    else if (form === 'nickname') name = `${given} ${pick(nicknames, 'nickname')}`;
    else if (form === 'kunya') { const son = pick(p.kunyaSons, 'son'); if (son === given) continue; name = `${female ? 'Umm' : 'Abū'} ${son} ${given}`; }
    else if (form === 'house') name = `${given} ${kin} ${pick(p.givens.male, 'father')} ${iyya(String(house))}`;
    else if (form === 'sovereign') name = `${female ? p.regnalWoman : pick(p.regnal, 'regnal')} ${given}`;
    else if (form === 'honorific') name = `${pick(p.honorifics, 'honorific')} ${given}`;
    else name = `${given} ${iyya(String(served))}`;
    if (p.pairsOfHistory.some((/** @type {string} */ pair) => pair.toLowerCase() === name.toLowerCase())) continue;
    // NO SECOND PART FORMED ON THE BEARER'S OWN GIVEN NAME, AND NO FATHER'S NAME THE BEARER'S OWN (the chair, 17:02 UTC on 2026-12-14)
    const words = name.split(' '); const own = plainLetters(given.toLowerCase()).replace(/a$/, '');
    if (['family', 'tribe', 'origin', 'client', 'house'].includes(form) && plainLetters(words[words.length - 1].toLowerCase()).replace(/^al-/, '').replace(/iyya$|i$/, '') === own) continue;
    if ((form === 'father' || form === 'house') && words[2] === given) continue;
    first = first || name;
    if (!nameTakenInTown(name, input.takenNames, input.takenGivens)) return { name, form };
  }
  return { name: first || todaysName(input), form };
}

/**
 * THE STEPPE-INSPIRED ROW'S NAME (NAME FORMS C 4; N-20 points 4 and 6, N-34 point 3 (b)). ONE NAME of the people's own pools and no
 * family name; where a second word is needed, a tag in plain English: the clan ("Badai of the Jalayir", a woman her birth clan), the
 * town's noble power's clan for its poorer clansmen (only where the town holds one: the first clan among the seats it holds), the
 * father ("Temur son of Bayan", "daughter of"), a trait ("the Wise"; never "Bayan the Rich"), a town of the culture's own halves for
 * a townsman ("of Qaratala", never the town's own name). Three in ten of the countryfolk bear the one name alone, never a given name
 * another card of the town bears. The noble bears the house's great clan, the noble power's own; a noble woman half of them a consort
 * clan of her own; a quarter of the high a great clan of its own as its younger kin; the ruler "of the Golden Kin". A veiled card
 * bears no house. A form a card may not bear gives its weight to the everyday forms, in proportion. No whole name twice; no father's
 * name the bearer's own (the chair's rule of 17:02 UTC on 2026-12-14, as the Arabic-inspired row bears it).
 * @param {NameFormRow} row @param {NameInput} input @param {string} standing @param {string} tier
 * @param {Readonly<Record<string, NameFormRow>>} rows
 * @returns {{ name: string, form: string }}
 */
function steppeName(row, input, standing, tier, rows) {
  const at = (/** @type {string} */ label) => keyed(input.value, input.id, label);
  const p = row.pools;
  const female = input.gender === 'female';
  const held = new Set(input.heldSeats || []);
  const lord = [...held].find((s) => p.clans.includes(s)) || null;
  const weights = weightsOf(row, standing, tier);
  const everyday = ['clan', 'father', 'trait', 'town'];
  const drop = (/** @type {string} */ key) => {
    const w = weights[key] || 0; delete weights[key];
    const keys = everyday.filter((k) => weights[k]); const sum = keys.reduce((a, k) => a + weights[k], 0);
    for (const k of keys) weights[k] += (w * weights[k]) / sum;
  };
  if (!lord) drop('lordClan');
  if (input.veiled) drop('house');
  // ONE NAME ALONE (N-20 point 4 (b)): three in ten of the countryfolk, the rest of the row in proportion
  const alone = standing === 'country' ? Number(row.alone[tier] || 0) : 0;
  if (alone > 0) {
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const key of Object.keys(weights)) weights[key] *= 1 - alone;
    weights.alone = (weights.alone || 0) + total * alone;
  }
  const entries = Object.entries(weights).filter(([, v]) => v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  let roll = at('form') * sum;
  let form = entries[entries.length - 1][0];
  for (const [key, v] of entries) { if (roll < v) { form = key; break; } roll -= v; }
  const town = String(input.townName || '').toLowerCase();
  const places = form === 'town' ? formedCompounds(p, 'origin').filter((w) => w.toLowerCase() !== town) : []; // formed for the one form that reads them
  const clans = p.clans.filter((/** @type {string} */ c) => !held.has(c));
  const house = form === 'house' ? (standing === 'noble' && input.seat) || seatsFor(input.culture, [String(input.id)], rows, held, input.birth).get(String(input.id)) : null;
  /** @type {string | null} */ let first = null;
  for (let k = 0; k < 24; k += 1) {
    const pick = (/** @type {ReadonlyArray<string>} */ list, /** @type {string} */ label) => pickAt(list, at(k ? `${label}:${k}` : label));
    const given = pick(p.givens[female ? 'female' : 'male'], 'given');
    let name;
    if (form === 'alone') { if (input.takenGivens?.has(given)) continue; name = given; }
    else if (form === 'clan') name = `${given} of the ${pick(clans, 'clan')}`;
    else if (form === 'lordClan') name = `${given} of the ${lord}`;
    else if (form === 'father') { const father = pick(p.fathers, 'father'); if (father === given) continue; name = `${given} ${female ? 'daughter of' : 'son of'} ${father}`; }
    else if (form === 'trait') { const trait = pick(p.traits, 'trait'); if (saysTwice(given, trait)) continue; name = `${given} ${trait}`; }
    else if (form === 'town') name = `${given} of ${pick(places, 'town')}`;
    else if (form === 'sovereign') name = `${given} ${p.goldenKin}`;
    else {
      // the noble woman: half her house's great clan, half a consort clan of her own (N-20 point 4 (d))
      const consort = female && standing === 'noble' && at('consort') < CONSORT_CLAN ? p.consortClans.filter((/** @type {string} */ c) => c !== house) : [];
      name = `${given} of the ${consort.length ? pick(consort, 'consort') : house}`;
    }
    if (p.refused.includes(name)) continue;
    first = first || name;
    if (!nameTakenInTown(name, input.takenNames, input.takenGivens)) return { name, form };
  }
  return { name: first || todaysName(input), form };
}

/**
 * THE GOVERNING POWER'S SEAT, the same at every seam of one birth: keyed by its name and the birth (the record's seed, N-43,
 * find 2), before any other card draws one.
 * @param {string} culture @param {string | null | undefined} governing
 * @param {Readonly<Record<string, NameFormRow>>} [rows] @param {unknown} [birth] the record's seed
 * @returns {string | null}
 */
export function governingSeatOf(culture, governing, rows = NAME_FORM_ROWS, birth = null) {
  return governing ? seatsFor(culture, [String(governing)], rows, new Set(), birth).get(String(governing)) || null : null;
}

/** @type {WeakMap<object, Set<string>>} the places a row's pools form, built once a row */ const ORIGIN_PLACES = new WeakMap();
/**
 * THE PLACES THE TOWN'S PEOPLE ARE SAID TO COME FROM (N-27 point 5 (b)): every second part of a cast's names read back to a
 * place of the culture's origin pools (the woman's "-in" and the origin's "-er" or "-r" set aside), lower-case. A culture with no
 * row bears no origin, so the set is empty and today's town name stands byte for byte.
 * @param {string} culture @param {Iterable<{ name?: unknown } | null | undefined> | null | undefined} cast
 * @param {Readonly<Record<string, NameFormRow>>} [rows]
 * @returns {Set<string>}
 */
export function originPlacesOf(culture, cast, rows = NAME_FORM_ROWS) {
  /** @type {Set<string>} */ const out = new Set();
  const row = rows[culture];
  if (!row || !cast) return out;
  let places = ORIGIN_PLACES.get(row.pools);
  if (!places) { places = new Set(formedCompounds(row.pools, 'origin').map((w) => w.toLowerCase())); ORIGIN_PLACES.set(row.pools, places); }
  if (!places.size) return out; // a row that forms no place says no person comes from one
  for (const card of cast) {
    const second = readNameParts(String(card?.name || '').replace(/\s+\([^()]*\)$/, '')).second;
    if (!second) continue;
    const bare = second.toLowerCase().replace(/in$/, '');
    for (const place of [bare.replace(/er$/, ''), bare.replace(/r$/, '')]) if (places.has(place)) out.add(place);
  }
  return out;
}

/**
 * THE HALVES OF THE TOWN'S OWN BLOCK (NAMES 5): the block read from what the town already stores, its people's names (no seed is
 * handed to the town's name): the Mesoamerican-inspired row's block whose names most of the cast bears, or the Slavic-inspired
 * row's block whose own given names most of the cast bears; that block's halves of the lists by the row's tags, a half of no
 * block known in both. Null where no block is read or the block has no halves of its own.
 * @param {ReadonlyArray<string>} prefixes @param {ReadonlyArray<string>} suffixes @param {string} culture
 * @param {Iterable<{ name?: unknown } | null | undefined> | null | undefined} cast @param {Readonly<Record<string, NameFormRow>>} rows
 * @returns {{ prefixes: ReadonlyArray<string>, suffixes: ReadonlyArray<string> } | null}
 */
function townHalvesOf(prefixes, suffixes, culture, cast, rows) {
  const row = rows[culture];
  if (row?.blocks && cast) { // the Slavic-inspired: the block whose own given names (none of another block's) most of the cast bears
    const blocks = Object.entries(row.blocks);
    const tags = blocks[0]?.[1].pools.townHalves;
    if (!tags && !blocks.some(([, b]) => b.pools.ownHalves)) return null;
    const own = ownNamesOf(row.blocks);
    /** @type {Record<string, number>} */ const count = {};
    for (const card of cast) {
      const { given, second } = readNameParts(String(card?.name || '').replace(/\s+\([^()]*\)$/, ''));
      for (const o of own) if (o.givens.has(given) || o.seconds.has(second || '')) count[o.key] = (count[o.key] || 0) + 1;
    }
    const ranked = Object.entries(count).sort((a, b) => b[1] - a[1]);
    // a row of one people a town (CULTURES WIRE 1, `strictHalves`) never joins two peoples' halves: with no block read, its first
    const block = !ranked.length || (ranked[1] && ranked[1][1] === ranked[0][1]) ? (row.strictHalves ? blocks[0][0] : null) : ranked[0][0];
    if (!block) return null;
    if (row.blocks[block].pools.ownHalves) return row.blocks[block].pools.ownHalves; // the people's own lists, apart from the culture's (NAMES WIRE 4)
    if (!tags) return null;
    const ofBlock = (/** @type {string} */ h) => !tags[h] || [tags[h]].flat().includes(block); // a half two peoples write is tagged with both (NAMES WIRE 4)
    const halves = { prefixes: prefixes.filter(ofBlock), suffixes: suffixes.filter(ofBlock) };
    return halves.prefixes.length && halves.suffixes.length ? halves : null;
  }
  const p = row?.pools;
  if (!p?.townHalves || !p.maya || !cast) return null;
  const n = p.nahua;
  const tzin = (/** @type {string} */ g) => n.tzin.declared[g] || (n.tzin.asStored.includes(g) ? g : `${g.replace(/(tli|tl|li)$/, '')}${n.tzin.ending}`);
  const maya = new Set([...p.maya.men, ...p.maya.women, ...p.maya.lords]);
  const nahua = new Set([...n.everyone.male, ...n.everyone.female, ...[...n.highBorn.male, ...n.highBorn.female, ...n.everyone.male, ...n.everyone.female].map(tzin)]);
  const days = new Set(p.dayNumbers);
  const count = { maya: 0, nahua: 0 };
  for (const card of cast) {
    const given = readNameParts(String(card?.name || '').replace(/\s+\([^()]*\)$/, '')).given;
    if (maya.has(given)) count.maya += 1;
    else if (nahua.has(given) || days.has(given.split(' ')[0])) count.nahua += 1;
  }
  const block = count.maya > count.nahua ? 'maya' : count.nahua > count.maya ? 'nahua' : null;
  if (!block) return null;
  const ofBlock = (/** @type {string} */ h) => !p.townHalves[h] || p.townHalves[h] === block;
  const own = { prefixes: prefixes.filter(ofBlock), suffixes: suffixes.filter(ofBlock) };
  return own.prefixes.length && own.suffixes.length ? own : null;
}

/**
 * THE BLOCK A TOWN'S PEOPLE WILL BE NAMED BY, read from the seed it is born of, by the rules its people's names read it by
 * (`rowOfTown`, `mesoamericanBlockOf`); null for a culture of no blocks.
 * @param {string} culture @param {unknown} birth @param {Readonly<Record<string, NameFormRow>>} [rows] @returns {string | null}
 */
export function townBlockOf(culture, birth, rows = NAME_FORM_ROWS) {
  const row = rows[culture];
  if (row?.blocks) { const own = rowOfTown(row, birth); return Object.entries(row.blocks).find(([, b]) => b.pools === own?.pools)?.[0] ?? null; }
  return row?.pools.maya ? (mesoamericanBlockOf(birth, rows) === 'maya' ? 'maya' : 'nahua') : null;
}

/** That block's halves of the lists, as `townHalvesOf` reads them; null where the row tags no halves. */
function halvesOfBlock(/** @type {ReadonlyArray<string>} */ prefixes, /** @type {ReadonlyArray<string>} */ suffixes, /** @type {string} */ culture, /** @type {string | null} */ block, /** @type {Readonly<Record<string, NameFormRow>>} */ rows) {
  const row = rows[culture];
  const tags = (row?.blocks ? Object.values(row.blocks)[0]?.pools : row?.pools)?.townHalves;
  if (!tags || block === null) return null;
  const ofBlock = (/** @type {string} */ h) => !tags[h] || tags[h] === block;
  const own = { prefixes: prefixes.filter(ofBlock), suffixes: suffixes.filter(ofBlock) };
  return own.prefixes.length && own.suffixes.length ? own : null;
}

/**
 * A PERSON'S NAME BESIDE A TOWN'S NAME ALREADY HELD (FORM 1 (e8), the owner's words of 00:01 UTC on 2026-12-22). A town that
 * draws its own name yields to an origin its people bear (`townNameYielding`); a name typed or drawn on the form cannot, so
 * the person's origin gives way: the name is made again past the town's, by the maker's own rule for a town whose name is
 * known, and only for a person who would be from the very town. No draw.
 * @param {NameInput & { heldTown?: unknown }} input @returns {{ name: string, form: string }}
 */
export function makeNameBesideTown(input) {
  const made = makeName(input);
  const town = typeof input.heldTown === 'string' ? input.heldTown.trim() : '';
  return town && originPlacesOf(input.culture, [made]).has(town.toLowerCase()) ? makeName({ ...input, townName: town }) : made;
}

/**
 * THE TOWN'S NAME YIELDS (N-27 point 5 (b), N-33 point 4): the name today's two draws picked, unless a person of the cast is
 * said to come from a place of that name; then the next pair in the culture's own order (the suffix's, then the prefix's) that
 * no person is said to come from. No draw more: the caller has spent today's two, and the people keep their names.
 * @param {ReadonlyArray<string>} prefixes @param {ReadonlyArray<string>} suffixes
 * @param {number} i @param {number} j the indices today's two draws picked
 * @param {string} culture @param {Iterable<{ name?: unknown } | null | undefined> | null | undefined} cast
 * @param {Readonly<Record<string, NameFormRow>>} [rows]
 * @param {unknown} [birth] the seed the town will be born of, where its name is drawn before its people (the Forge form, FORM 1): with no cast to read, the block is that seed's own
 * @returns {string}
 */
export function townNameYielding(prefixes, suffixes, i, j, culture, cast, rows = NAME_FORM_ROWS, birth = null) {
  // A TOWN'S NAME FROM ITS OWN BLOCK (NAMES 5): where the cast is named by one block of the row, the halves of that block alone,
  // today's two draws read within them; no draw more
  const own = cast || birth === null ? townHalvesOf(prefixes, suffixes, culture, cast, rows) : halvesOfBlock(prefixes, suffixes, culture, townBlockOf(culture, birth, rows), rows);
  if (own) { i %= own.prefixes.length; j %= own.suffixes.length; prefixes = own.prefixes; suffixes = own.suffixes; }
  const drawn = joinTownHalves(prefixes[i], suffixes[j]);
  const borne = originPlacesOf(culture, cast, rows);
  for (const b of [rows[culture], ...Object.values(rows[culture]?.blocks || {})]) for (const whole of b?.pools?.refusedTowns || []) borne.add(whole.toLowerCase()); // a real town's whole (CULTURES WIRE 1); a row of one people has no blocks
  if (!borne.has(drawn.toLowerCase())) return drawn;
  const n = prefixes.length * suffixes.length;
  for (let k = 1; k < n; k += 1) {
    const at = (i * suffixes.length + j + k) % n;
    const name = joinTownHalves(prefixes[Math.floor(at / suffixes.length)], suffixes[at % suffixes.length]);
    if (!borne.has(name.toLowerCase())) return name;
  }
  return drawn;
}

/**
 * @typedef {{ culture: string, gender?: unknown, birth?: unknown, title?: unknown, houseKey?: unknown, veiled?: unknown, tier?: unknown,
 *   noble?: unknown, drawn: { male: ReadonlyArray<string>, female: ReadonlyArray<string>, seconds: ReadonlyArray<string> } }} OfferedFor
 *   the person as the editor reads them from the card; `noble`: the card stands for a noble power; `drawn`: the lists the
 *   birth's two draws read (`npcGenerator.js :: drawName`), for a row that draws no given name of its own
 */
/**
 * WHAT THE EDITOR MAY OFFER FOR A PERSON (the twenty-fifth chair's rulings of 04:50 and 23:04 UTC on 2026-12-21): every name the rules
 * of a name's making can make for a person of the town's own block, the sex and the standing the card gives. NO LIST OF WHOLE NAMES IS
 * BUILT OR HELD (the grown pools make millions): the walk below hands each name to `add` and keeps none. `nameIsOffered` walks only the
 * given and family names that stand in the name asked about, so it answers exactly as the whole walk would; `drawOfferedName` makes
 * one name by the maker itself. A culture with no row in the table pairs the lists the birth's two draws read.
 * @param {OfferedFor} person @param {Readonly<Record<string, NameFormRow>>} rows @param {(name: string) => void} add
 * @param {(part: string) => boolean} [near] which given or family names are walked (all of them by default)
 */
export function walkOfferedNames(person, rows, add, near = () => true) {
  const row = rowOfTown(rows[person.culture], person.birth);
  const sexes = person.gender === 'female' ? ['female'] : person.gender ? ['male'] : ['male', 'female'];
  const tier = String(person.tier || 'town');
  const standing = standingOf({ culture: person.culture, gender: '', given: '', second: '', value: 0, id: '', title: String(person.title || ''), tier, veiled: !!person.veiled,
    houseKey: person.houseKey == null ? null : String(person.houseKey), noblePower: person.noble ? 'noble' : null });
  const day = row?.pools.nahua ? mesoamericanBlockOf(person.birth, { mesoamerican: row }) : '';
  const out = { add };
  for (const sex of /** @type {Array<'male' | 'female'>} */ (sexes)) {
    if (!row) { for (const g of person.drawn[sex].filter(near)) for (const s of person.drawn.seconds) add(`${g} ${s}`); continue; }
    // the forms the standing's row weighs, with the townsfolk's and the countryfolk's (a card's title, as held, need not be the
    // one it was born under); the one name alone by the town's size, as each maker shares it
    const forms = new Set([standing, 'middling', 'country'].flatMap((st) => Object.entries(weightsOf(row, st, tier)).filter(([, v]) => v > 0).map(([k]) => k)));
    if (Number(row.alone[tier] || 0) > 0) forms.add('alone');
    if (row.pools.roman) offerRoman(row, sex, forms, out, near);
    else if (row.pools.devi) offerPlain(row, sex, forms, out, near);
    else if (row.pools.nahua) offerMesoamerican(row, sex, forms, day, out);
    else if (row.pools.arabic) offerArabic(row, sex, forms, out, near);
    else if (row.pools.steppe) offerSteppe(row, sex, forms, out, near);
    else if (row.pools.african) offerAfrican(row, sex, out); // CULTURES WIRE 1
    else if (row.pools.familyFirst) offerFamilyFirst(row, sex, out, near); // NAMES WIRE 4
    else offerByForms(row, sex, forms, standing, person.drawn[sex], out, near);
  }
}

/**
 * WHETHER A NAME IS ONE THE EDITOR MAY OFFER for a person: the walk above, over the given and family names that stand in it.
 * @param {string} name @param {OfferedFor} person @param {Readonly<Record<string, NameFormRow>>} [rows] @returns {boolean}
 */
export function nameIsOffered(name, person, rows = NAME_FORM_ROWS) {
  let found = false;
  walkOfferedNames(person, rows, (made) => { if (made === name) found = true; }, (part) => name.includes(part));
  return found;
}

/**
 * ONE NAME FOR THE EDITOR'S DIE: the maker's own (`makeName`), keyed by the birth and the key handed, no stream drawn. A person with
 * no gender is given either sex's by the key. Null where the maker's name is not one the walk offers (a form with no part to give).
 * @param {OfferedFor} person @param {string} key @param {Readonly<Record<string, NameFormRow>>} [rows] @returns {string | null}
 */
export function drawOfferedName(person, key, rows = NAME_FORM_ROWS) {
  const salt = `${birthKey(person.birth) ?? ''}|${key}`;
  const at = (/** @type {string} */ label) => mixed(`${label}|${salt}`) / 4294967296;
  const sex = person.gender === 'female' ? 'female' : person.gender ? 'male' : at('sex') < WOMAN_OFFERED ? 'female' : 'male';
  const { drawn } = person;
  if (!drawn[sex].length || (!drawn.seconds.length && !rows[person.culture])) return null; // a culture whose names hold no second list (the African-inspired) is named by its row
  const value = at('second');
  const { name } = makeName({ culture: person.culture, gender: sex, given: pickAt(drawn[sex], at('given')), second: pickAt(drawn.seconds, value) || '', value, id: key, birth: person.birth,
    title: String(person.title || ''), tier: String(person.tier || 'town'), houseKey: person.houseKey == null ? null : String(person.houseKey), veiled: !!person.veiled, noblePower: person.noble ? 'noble' : null }, rows);
  return nameIsOffered(name, { ...person, gender: sex }, rows) ? name : null;
}

/**
 * A row of a given name and a second part by its forms (`makeName`'s own body).
 * @param {NameFormRow} row @param {'male' | 'female'} sex @param {Set<string>} forms @param {string} standing
 * @param {ReadonlyArray<string>} drawn @param {{ add: (name: string) => void }} out @param {(part: string) => boolean} near
 */
function offerByForms(row, sex, forms, standing, drawn, out, near) {
  const p = row.pools;
  const female = sex === 'female';
  const givens = (p.givens ? p.givens[sex] : drawn).filter(near);
  if (!givens.length) return;
  // the forms a card that may not bear one folds into (a veiled card, a face with no trade's word, a Welsh-named person)
  forms.add(row.forms.tradeInherited ? 'tradeInherited' : 'father');
  if (standing !== 'sovereign' && Number(row.aloneElse || 0) > 0) forms.add('alone');
  const marksOf = (/** @type {boolean} */ welsh) => row.marks.filter((m) => (m.sex === 'any' || m.sex === sex) && (!m.people || (m.people === 'brittonic') === welsh)).map((m) => m.mark);
  const marks = marksOf(false); const welshMarks = marksOf(true);
  // a part that prints as it stands is walked only where it is near; a seat or a father's name the row alters (a woman's form, a
  // patronymic) is walked whole
  const altered = Object.values(row.forms).some((c) => (c.kind === 'house' || c.kind === 'lordsKin') && c.woman);
  const seats = [...formedCompounds(p, 'seat', altered ? undefined : near), ...(p.founderHouses || [])];
  /** @type {Map<string, string>} the parent's word each second part of a parent's form is made of (`isOwnParent`) */ const parents = new Map();
  const said = (/** @type {string} */ second, /** @type {string} */ parent) => { parents.set(second, parent); return second; };
  const fathersOf = (/** @type {ReadonlyArray<string>} */ pool) => (p.patronymic ? pool : pool.filter(near)).flatMap((f) => (p.patronymic ? [said(`${genitiveOf(f, 'male', p.genitive)}${p.patronymic[sex]}`, f)]
    : p.fatherGenitive > 0 && !/[sxz]$/.test(f) ? [said(f, f), said(`${f}s`, f)] : [said(f, f)]));
  const own = (/** @type {Record<string, string> | undefined} */ table) => [...new Set(Object.values(table || {}))];
  /** the second parts of a kind, its pool whole (`secondOf`) @param {string} kind @param {Record<string, any> | null} brittonic @returns {string[]} */
  const secondsOf = (kind, brittonic) => {
    switch (kind) {
      case 'tradeOwn': return [...own(p.tradeOf), ...(p.trades || [])];
      case 'tradeInherited': return p.trades || [];
      case 'father': return fathersOf(female && p.womanFathers ? p.womanFathers : brittonic ? brittonic.fathers : p.fathers);
      case 'origin': return formedCompounds(p, 'origin', near).map((place) => (p.originBare ? place : /e$/.test(place) ? `${place}r` : `${place}er`));
      case 'mother': return p.mothers.map((/** @type {string} */ m) => said(`${genitiveOf(m, 'female', p.genitive)}${p.patronymic[sex]}`, m));
      case 'byname': return female ? p.bynamesWomen : p.bynames;
      case 'tradeOrigin': return [...own(p.tradeBynameOf), p.skald.byname, ...(female && p.originsWomen ? p.originsWomen : p.origins)];
      case 'dwelling': return p.dwellings || [];
      case 'nickname': return (brittonic && (female ? brittonic.nicknamesWomen : brittonic.nicknames)) || (female && p.nicknamesWomen) || p.nicknames || [];
      case 'office': return own(p.officeOf);
      case 'kindred': return p.kindreds || [];
      case 'lordsKin': return seats;
      case 'ruler': return (p.fullFathers || []).map((/** @type {string} */ f) => said(f, f));
      default: return [];
    }
  };
  /** every part after the given name, by form @param {Record<string, any> | null} brittonic @returns {{ bare: string[], marked: Array<[string, string | null]> }} each with the parent it names */
  const tailsOf = (brittonic) => {
    /** @type {string[]} */
    const bare = [];
    /** @type {Array<[string, string | null]>} */
    const marked = [];
    for (const [form, columns] of Object.entries(row.forms)) {
      if (brittonic ? brittonic.noForms.includes(form) || !(forms.has(form) || form === 'father' || form === 'nickname') : !forms.has(form)) continue;
      const kind = columns.kind;
      if (kind === 'alone') { bare.push(''); continue; }
      if (kind === 'sovereign') { bare.push(...((female && p.rulerBynamesWomen) || p.rulerBynames || ['', ...(female ? [] : row.numbers?.words || [])])); continue; }
      const womans = (/** @type {string} */ second) => (!female || !columns.woman ? [second] : [second, columns.woman === 'daughter' ? withDaughtersForm(second)
        : columns.woman === 'table' ? withTableWoman(second, p) : withWomansEnding(second)]);
      const lead = brittonic && kind === 'father' ? (female ? brittonic.womanParticle : brittonic.particle) : (female ? columns.womanParticle ?? columns.particle : columns.particle);
      if (kind === 'house') {
        /** @type {Array<[string, string | null]>} */ const sired = lead ? secondsOf('father', brittonic).map((f) => [`${lead} ${f} `, parents.get(f) ?? null]) : [['', null]];
        for (const [s, parent] of sired) for (const seat of seats) for (const house of womans(seat)) marked.push([`${s}${p.houseParticle ? `${p.houseParticle} ${house}` : house}`, parent ?? seat]);
        continue;
      }
      const named = ['father', 'mother', 'ruler'].includes(kind);
      for (const second of secondsOf(kind, brittonic)) for (const formed of womans(second)) marked.push([lead ? `${lead} ${formed}` : formed, named ? parents.get(second) ?? null : null]);
    }
    return { bare, marked };
  };
  const plain = tailsOf(null);
  const welsh = p.brittonic ? tailsOf(p.brittonic) : plain;
  for (const g of givens) {
    const tails = p.brittonic?.givens.includes(g) ? welsh : plain;
    for (const t of tails.bare) out.add(t ? `${g} ${t}` : g);
    for (const [t, parent] of tails.marked) {
      if (parent && isOwnParent(p, parent, g)) continue; // no parent bears the person's own name
      out.add(`${g} ${t}`); for (const m of tails === plain ? marks : welshMarks) out.add(`${g} ${t} ${m}`);
    }
  }
}

/** The Latin-inspired row (`romanName`). @param {NameFormRow} row @param {'male' | 'female'} sex @param {Set<string>} forms @param {{ add: (name: string) => void }} out @param {(part: string) => boolean} near */
function offerRoman(row, sex, forms, out, near) {
  const p = row.pools;
  const feminine = (/** @type {string} */ family) => family.replace(/ius$/, 'ia');
  const marks = sex === 'male' ? row.marks.map((m) => m.mark) : [];
  const add = (/** @type {string} */ name) => {
    if (p.forbiddenPairs.some((/** @type {string} */ pair) => ` ${name.toLowerCase()}`.endsWith(` ${pair}`))) return;
    out.add(name); for (const m of marks) out.add(`${name} ${m}`);
  };
  for (const s of sex === 'female' ? p.singleWomen : p.singleMen) {
    if (!near(s)) continue;
    if (forms.has('alone')) out.add(s);
    if (forms.has('humble')) for (const f of p.singleMen.filter(near)) if (f !== s) out.add(`${s} ${sex === 'female' ? 'daughter of' : 'son of'} ${f}`);
  }
  if (forms.has('house')) for (const g of p.great) {
    if (sex === 'female') out.add(`${feminine(g.family)}${g.woman ? ` ${g.woman}` : ''}`);
    else for (const fore of p.forenames) { out.add(`${fore} ${g.family} ${g.branch}`); for (const m of marks) out.add(`${fore} ${g.family} ${g.branch} ${m}`); }
  }
  if (!['everyday', 'citizen', 'three'].some((f) => forms.has(f))) return;
  const thirds = p.thirds.filter(near); const thirdsWomen = p.thirdsWomen.filter(near); const forenames = p.forenames.filter(near);
  for (const family of p.families) {
    if (!near(sex === 'female' ? feminine(family) : family)) continue;
    if (sex === 'female') { add(feminine(family)); for (const t of thirdsWomen) add(`${feminine(family)} ${t}`); continue; }
    if (forms.has('everyday')) for (const t of thirds) add(`${family} ${t}`);
    for (const fore of forenames) { if (forms.has('citizen')) add(`${fore} ${family}`); if (forms.has('three')) for (const t of thirds) add(`${fore} ${family} ${t}`); }
  }
}

/** The South-Asian-inspired row (`plainName`). @param {NameFormRow} row @param {'male' | 'female'} sex @param {Set<string>} forms @param {{ add: (name: string) => void }} out @param {(part: string) => boolean} near */
function offerPlain(row, sex, forms, out, near) {
  const p = row.pools;
  const seats = forms.has('house') ? formedCompounds(p, 'seat', near) : []; const villages = forms.has('from') ? formedCompounds(p, 'origin', near) : [];
  const fathers = p.fathers.filter(near);
  const trades = forms.has('trade') ? [...new Set(Object.values(p.tradeOf))] : [];
  for (const g of p.givens[sex].filter(near)) {
    for (const head of sex === 'female' && !g.endsWith(p.devi.ending) ? [g, `${g}${p.devi.ending}`] : [g]) {
      if (forms.has('alone')) out.add(head);
      for (const f of fathers) if (f !== g) out.add(`${head} ${sex === 'female' ? 'daughter of' : 'son of'} ${f}`); // the form the others fold into
      for (const t of trades) out.add(`${head} the ${t}`);
      for (const v of villages) out.add(`${head} from ${v}`);
      for (const s of seats) out.add(`${head} ${p.houseParticle} ${s}`);
    }
  }
}

/**
 * The Mesoamerican-inspired row, its town's one block (`mesoamericanName`).
 * @param {NameFormRow} row @param {'male' | 'female'} sex @param {Set<string>} forms @param {string} block @param {{ add: (name: string) => void }} out
 */
function offerMesoamerican(row, sex, forms, block, out) {
  const p = row.pools; const n = p.nahua;
  if (block === 'day') { for (const number of p.zapotec.dayNumbers) for (const sign of p.zapotec.daySigns) out.add(`${number} ${sign}`); return; }
  if (block === 'maya') { // NAMES 5: the Maya-inspired block's birth names, and a lord's, each with every lineage name
    for (const g of [...(sex === 'female' ? p.maya.women : p.maya.men), ...(sex === 'male' && forms.has('lord') ? p.maya.lords : [])]) for (const l of p.maya.lineages) if (!saysTwice(g, l)) out.add(`${g} ${l}`);
    return;
  }
  for (const number of p.dayNumbers) for (const sign of p.daySigns) out.add(`${number} ${sign}`);
  const marks = sex === 'male' ? [...new Set(row.marks.map((m) => m.mark))] : [];
  const tzin = (/** @type {string} */ g) => n.tzin.declared[g] || (n.tzin.asStored.includes(g) ? g : `${g.replace(/(tli|tl|li)$/, '')}${n.tzin.ending}`);
  for (const name of [...n.everyone[sex], ...(forms.has('lord') ? [...n.highBorn[sex], ...n.everyone[sex]].map(tzin) : [])]) { out.add(name); for (const m of marks) out.add(`${name} ${m}`); }
}

/** The Arabic-inspired row (`arabicName`). @param {NameFormRow} row @param {'male' | 'female'} sex @param {Set<string>} forms @param {{ add: (name: string) => void }} out @param {(part: string) => boolean} near */
function offerArabic(row, sex, forms, out, near) {
  const p = row.pools;
  const female = sex === 'female';
  const iyya = (/** @type {string} */ w) => (female ? w.replace(/[iī]$/, 'iyya') : w);
  const kin = female ? 'bint' : 'ibn';
  const add = (/** @type {string} */ name) => { if (!p.pairsOfHistory.some((/** @type {string} */ pair) => pair.toLowerCase() === name.toLowerCase())) out.add(name); };
  const belonging = [...(forms.has('origin') ? Object.values(p.places) : []), ...(forms.has('family') ? p.families : []), ...(forms.has('tribe') ? p.tribes : []),
    ...(forms.has('client') ? p.houses : [])].map((w) => iyya(String(w)));
  const houses = forms.has('house') ? formedCompounds(p, 'seat').map(iyya) : [];
  const fathers = p.givens.male.filter(near); const sons = p.kunyaSons.filter(near);
  for (const g of p.givens[sex].filter(near)) {
    for (const f of fathers) if (f !== g) { if (forms.has('father')) add(`${g} ${kin} ${f}`); for (const h of houses) add(`${g} ${kin} ${f} ${h}`); }
    if (forms.has('tradeOwn')) for (const t of new Set(Object.values(p.tradeOf))) add(`${g} ${t}`);
    if (forms.has('tradeInherited')) for (const t of p.trades) add(`${g} ${kin} ${t}`);
    for (const w of belonging) add(`${g} ${w}`);
    if (forms.has('nickname')) for (const n of female && p.nicknamesWomen ? p.nicknamesWomen : p.nicknames) add(`${g} ${n}`);
    if (forms.has('kunya')) for (const son of sons) if (son !== g) add(`${female ? 'Umm' : 'Abū'} ${son} ${g}`);
    if (forms.has('sovereign')) for (const r of female ? [p.regnalWoman] : p.regnal) add(`${r} ${g}`);
    if (forms.has('honorific') && !female) for (const h of p.honorifics) add(`${h} ${g}`);
  }
}

/** The Steppe-inspired row (`steppeName`). @param {NameFormRow} row @param {'male' | 'female'} sex @param {Set<string>} forms @param {{ add: (name: string) => void }} out @param {(part: string) => boolean} near */
function offerSteppe(row, sex, forms, out, near) {
  const p = row.pools;
  const add = (/** @type {string} */ name) => { if (!p.refused.includes(name)) out.add(name); };
  const clans = [...new Set([...(forms.has('clan') || forms.has('lordClan') ? p.clans : []), ...(forms.has('house') ? [...formedCompounds(p, 'seat', near), ...p.consortClans] : [])])];
  const places = forms.has('town') ? formedCompounds(p, 'origin', near) : []; const fathers = p.fathers.filter(near);
  for (const g of p.givens[sex].filter(near)) {
    if (forms.has('alone')) add(g);
    for (const c of clans) add(`${g} of the ${c}`);
    if (forms.has('father')) for (const f of fathers) if (f !== g) add(`${g} ${sex === 'female' ? 'daughter of' : 'son of'} ${f}`);
    if (forms.has('trait')) for (const t of p.traits) if (!saysTwice(g, t)) add(`${g} ${t}`);
    for (const w of places) add(`${g} of ${w}`);
    if (forms.has('sovereign')) add(`${g} ${p.goldenKin}`);
  }
}
