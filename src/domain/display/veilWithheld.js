/**
 * domain/display/veilWithheld.js — what the gallery veil WITHHOLDS beyond the fields it
 * closes (the ledger-leak rulings LL-7, LL-8 and LL-11; galleryVeil.js :: applyVeil calls
 * it once, after the cards are trimmed and before the groupings).
 *
 * The veil removes a hidden fact at its home. These three passes remove the same fact where
 * the record ALSO states it, and nothing wider:
 *
 *   LL-8, THE COMPOSED FIELDS. Three sentences the generator composes FROM another card's
 *   field (`prominentRelationship.phrasing` and its `.tension` / `.full` copies from a tie's
 *   tension or description, `pressureSentence` from a tie's tension, `history.siegeNarrative`
 *   from a tension's description). When a closed eye removed words that a composed field
 *   holds, whole or inside the sentence, the composed field is WITHHELD WHOLE (fail closed).
 *   Another card's OWN field holding the same stock words is not a copy and is not touched.
 *
 *   LL-7, THE SERVED ECONOMY. The names of ROSTER HOUSES HIDDEN WHOLE for the audience, and
 *   nothing else. A string that names such a house (the name exactly, any case, whole words,
 *   the tier parenthesis kept) leaves `economicState`; a row of a list that names one is
 *   withheld whole (an income row, never a nameless one); a chain whose label names one, or
 *   whose every processor is one, is withheld whole; a chain a shown house works stays and
 *   loses only the hidden houses' entries. No figure is recomputed for the reader.
 *
 *   LL-12, THE CRIMINAL INCOME ROW (6d). The generator LABELS that row from the roster's
 *   criminal houses (`domain/criminalIncome.js`, the generator's own rule, one spelling): a
 *   guild gives "Thieves' Guild Revenue", a guild and a market "Criminal Syndicate Revenue",
 *   smuggling or fronts "Smuggling Network Revenue". The SAME rule judges the row over the
 *   houses the audience is shown: when the label it gives for the SHOWN houses is not the
 *   row's label (6i: a Syndicate row whose guild is hidden whole goes even while its market is
 *   shown) and no visible power carries the name (LL-11 (2): a power is never hidden), the row
 *   is withheld whole. A row no house labels (the generic black-market and shadow-economy
 *   rows) is not judged here. No percentage is recomputed. (6i: every criminal row, any label,
 *   ALSO leaves with the capture reading `block:power.criminalUnderside`, closed by default:
 *   galleryVeil.js :: GROUPING_REMOVERS. This rule acts while that block is open.)
 *
 *   THE PRESENCE FLAGS (FEED-CURE 6, the sixteenth chair's ruling H). The economy stores the roster's presence
 *   flags twice (`compound.inst` and `safetyProfile.compound.inst`), made at birth over every house by their one maker
 *   (`domain/facts/institutionFlags.js :: getInstitutionNames`). When at least one house is hidden whole, a flag stored
 *   `true` that the maker owns as a boolean takes the maker's answer over the houses the record shows: a flag only a
 *   hidden house set reads false; a flag a shown house also sets stays true. It can only CLEAR a flag: it never sets
 *   one, never adds a key, and touches no key the maker does not own; `names`, the counts and every figure are left as
 *   LL-7 leaves them. Guarantee: in the players' record, no presence flag reads true unless a house the record shows
 *   sets it.
 *
 *   LL-11, ROLES AND LEVERS. A person's `role` (on the person, the roster copies and the
 *   tie roles) and a crisis lever's `institution` that name such a house (the name, or the
 *   name less its tier parenthesis; any case; whole words) are withheld. A name that cannot
 *   say which house it means is withheld (the named limit Q1: identity by id is its cure).
 *
 * A house the DM opens is served again exactly as before: only the hidden set acts.
 * Pure over a projection the caller owns (it mutates that copy and nothing else).
 */

import { catalogIdForName, institutionalCatalog } from '../../data/institutionalCatalog.js';
import { isMaterializedCustomContent } from '../content/customContentSemanticAuthority.js';
import { criminalIncomeRowUnlabelled } from '../criminalIncome.js';
import { getInstitutionNames } from '../facts/institutionFlags.js';

/** @typedef {Record<string, unknown>} Rec */

/** The composed fields (LL-8), each a dotted path from the settlement root. */
export const COMPOSED_FIELDS = Object.freeze([
  'prominentRelationship.phrasing',
  'prominentRelationship.tension',
  'prominentRelationship.full',
  'pressureSentence',
  'history.siegeNarrative',
]);

/** @param {unknown} v @returns {v is Rec} */
function isRec(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/** @param {unknown} v @returns {Rec[]} */
function recordsOf(v) {
  if (Array.isArray(v)) return v.filter(isRec);
  return isRec(v) ? [v] : [];
}

/** @param {string} text @returns {string} */
function escapeRe(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * A house's name less its tier parenthesis ("Thieves' guild (powerful)" -> "Thieves' guild").
 * @param {string} name @returns {string}
 */
export function nameLessTier(name) {
  return name.replace(/\s*\([^)]*\)\s*$/, '');
}

/**
 * A test for "this text names one of these names": whole words, any case.
 * @param {ReadonlyArray<string>} names @returns {(text: unknown) => boolean}
 */
export function namesAnyOf(names) {
  const list = [...new Set(names.filter(n => typeof n === 'string' && n.trim()))];
  if (!list.length) return () => false;
  const re = new RegExp(`(?:^|[^A-Za-z0-9])(?:${list.map(escapeRe).join('|')})(?:$|[^A-Za-z0-9])`, 'i');
  return (text) => typeof text === 'string' && re.test(text);
}

/** @param {Rec} root @param {string} path @returns {unknown} */
function valueAt(root, path) {
  /** @type {unknown} */
  let ref = root;
  for (const seg of path.split('.')) {
    if (!isRec(ref)) return undefined;
    ref = ref[seg];
  }
  return ref;
}

/** @param {Rec} root @param {string} path */
function deleteAt(root, path) {
  const segs = path.split('.');
  const last = segs.pop();
  const owner = segs.length ? valueAt(root, segs.join('.')) : root;
  if (isRec(owner) && last) delete owner[last];
}

/** @param {unknown} v @param {string[]} out @returns {string[]} */
function stringLeaves(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) stringLeaves(x, out);
  else if (isRec(v)) for (const x of Object.values(v)) stringLeaves(x, out);
  return out;
}

/**
 * LL-8: withhold every composed field that holds a removed text, whole or inside.
 * @param {Rec} s @param {ReadonlyArray<string>} removedTexts
 * @param {number} minLength  the shortest removed text looked for (a phrase, not a word)
 */
export function withholdComposedFields(s, removedTexts, minLength) {
  const texts = [...new Set(removedTexts.filter(t => typeof t === 'string' && t.length >= minLength))]
    .map(t => t.toLowerCase());
  if (!texts.length) return;
  for (const path of COMPOSED_FIELDS) {
    const leaves = stringLeaves(valueAt(s, path)).map(l => l.toLowerCase());
    if (leaves.some(l => texts.some(t => l.includes(t)))) deleteAt(s, path);
  }
}

/**
 * Does processor pattern `p` name house `h` (by its name, any case, or by its catalogue id)?
 * @param {string} p @param {Rec} h @returns {boolean}
 */
function patternNamesHouse(p, h) {
  if (typeof h.name === 'string' && p.toLowerCase() === h.name.toLowerCase()) return true;
  return typeof h.catalogId === 'string' && !!h.catalogId && catalogIdForName(p) === h.catalogId;
}

// ── 6c: THE PRODUCT's PROCESSOR JOIN, SPELLED HERE ───────────────────────────────────
// A chain's processors are catalogue PATTERNS, not roster names: a hidden "Thieves' guild
// chapter" works the pattern "Thieves' guild (powerful)" by catalogue id. The product's join
// is `src/generators/computeActiveChains.js :: institutionMatchesProcessor`, which the
// domain may not import (tests/lint/domainGeneratorsBoundary); it is spelled here, the same
// three steps, and pinned EQUAL to the product's by tests/security/veilProcessorJoin.test.js.
// The 12-character prefix is the product's frozen fuzzy rule (one site banked in
// tests/joins/labelJoins.test.js, with its reason).

/** Every catalogue house name, once. */
const CATALOG_NAMES = (() => {
  /** @type {Set<string>} */
  const names = new Set();
  for (const tier of Object.values(institutionalCatalog)) {
    for (const group of Object.values(/** @type {Record<string, Record<string, unknown>>} */ (tier))) {
      for (const name of Object.keys(group)) names.add(name);
    }
  }
  return [...names];
})();

/** @type {Map<string, Set<string>>} */
const PATTERN_IDS = new Map();

/** @param {string} lowerName @param {unknown} pattern @returns {boolean} */
function prefixMatch(lowerName, pattern) {
  return lowerName.includes(String(pattern || '').toLowerCase().slice(0, 12));
}

/** The catalogue ids a processor pattern resolves to (the product's processorPatternIdSet). @param {string} pattern */
function patternCatalogIds(pattern) {
  let set = PATTERN_IDS.get(pattern);
  if (!set) {
    set = new Set();
    for (const name of CATALOG_NAMES) {
      if (!prefixMatch(name.toLowerCase(), pattern)) continue;
      const id = catalogIdForName(name);
      if (id) set.add(id);
    }
    PATTERN_IDS.set(pattern, set);
  }
  return set;
}

/**
 * Does this house work this chain processor pattern? The product's join, spelled (6c).
 * @param {Rec} house @param {string} pattern @returns {boolean}
 */
export function houseWorksProcessor(house, pattern) {
  if (typeof house.catalogId === 'string' && house.catalogId) return patternCatalogIds(pattern).has(house.catalogId);
  const name = String(house.name || '');
  if (isMaterializedCustomContent(house)) return false;
  return prefixMatch(name.toLowerCase(), pattern);
}

const WITHHELD = Symbol('withheld');

/**
 * LL-7's sweep over the economy outside the chains: a string naming a hidden house leaves;
 * a record inside a list that names one anywhere is withheld whole (a row never goes
 * nameless); a record outside a list keeps its other keys.
 * @param {unknown} v @param {(t: unknown) => boolean} names @param {boolean} inList
 * @returns {unknown}
 */
function sweep(v, names, inList) {
  if (typeof v === 'string') return names(v) ? WITHHELD : v;
  if (Array.isArray(v)) return v.map(x => sweep(x, names, true)).filter(x => x !== WITHHELD);
  if (!isRec(v)) return v;
  if (inList && stringLeaves(v).some(names)) return WITHHELD;
  for (const [k, child] of Object.entries(v)) {
    const next = sweep(child, names, false);
    if (next === WITHHELD) delete v[k]; else v[k] = next;
  }
  return v;
}

/**
 * LL-12 (6d, 6i): the criminal income row whose label the shown houses do not give leaves,
 * unless a visible power carries the name. Judged on the criminal house labels AS SERVED BEFORE LL-7's
 * sweep (the sweep then removes the hidden ones from the list).
 * @param {Rec} s @param {Rec} es @param {(label: string) => boolean} hiddenEntry
 *   a criminal house label that names a house hidden whole and no shown house
 */
function withholdHouseLabelledIncome(s, es, hiddenEntry) {
  if (!Array.isArray(es.incomeSources)) return;
  const sp = isRec(es.safetyProfile) ? es.safetyProfile : {};
  const all = Array.isArray(sp.criminalInstitutions) ? sp.criminalInstitutions : [];
  const shownInsts = all.filter(p => !(typeof p === 'string' && hiddenEntry(p)));
  if (shownInsts.length === all.length) return;
  const ps = isRec(s.powerStructure) ? s.powerStructure : {};
  // a power's name: `powerStructure.factions[].faction` (THE CLOSE, 2026-12-02: master also read the served roster's
  // top-level `factions[].name`, which the working line retired and its public projection never serves)
  const powers = recordsOf(ps.factions).map(f => f.faction);
  es.incomeSources = es.incomeSources.filter((row) => {
    if (!isRec(row) || !criminalIncomeRowUnlabelled(row, all, shownInsts, sp.blackMarketCapture)) return true;
    const carriesName = namesAnyOf([String(row.source).replace(/\s+Revenue$/, '')]);
    return powers.some(carriesName);
  });
}

/**
 * The served economy without the hidden houses (LL-7).
 * @param {Rec} s @param {ReadonlyArray<Rec>} hidden @param {ReadonlyArray<Rec>} shown
 * @param {{ worksProcessor?: (house: Rec, pattern: string) => boolean }} [join]
 */
export function withholdHiddenHousesInEconomy(s, hidden, shown, join = {}) {
  const es = s.economicState;
  if (!isRec(es) || !hidden.length) return;
  const names = namesAnyOf(hidden.map(h => (typeof h.name === 'string' ? h.name : '')));
  /** @param {string} p */
  const hiddenEntry = (p) => (names(p) || hidden.some(h => patternNamesHouse(p, h)))
    && !shown.some(h => patternNamesHouse(p, h));
  withholdHouseLabelledIncome(s, es, hiddenEntry);
  const works = join.worksProcessor;
  if (Array.isArray(es.activeChains)) {
    es.activeChains = es.activeChains.filter((chain) => {
      if (!isRec(chain)) return true;
      if (names(chain.label)) return false;
      const procs = Array.isArray(chain.processingInstitutions)
        ? chain.processingInstitutions.filter(p => typeof p === 'string') : [];
      if (procs.length && procs.every(hiddenEntry)) return false;
      if (works && procs.length
        && procs.some(p => hidden.some(h => works(h, p)))
        && !procs.some(p => shown.some(h => works(h, p)))) return false;
      if (Array.isArray(chain.processingInstitutions)) {
        chain.processingInstitutions = chain.processingInstitutions.filter(p => !(typeof p === 'string' && hiddenEntry(p)));
      }
      for (const [k, child] of Object.entries(chain)) {
        if (k === 'processingInstitutions') continue;
        const next = sweep(child, names, false);
        if (next === WITHHELD) delete chain[k]; else chain[k] = next;
      }
      return true;
    });
  }
  for (const [k, child] of Object.entries(es)) {
    if (k === 'activeChains') continue;
    const next = sweep(child, names, false);
    if (next === WITHHELD) delete es[k]; else es[k] = next;
  }
  clearFlagsNoShownHouseSets(es, shown);
}

/**
 * THE PRESENCE FLAGS (FEED-CURE 6, ruling H): in both homes, a flag stored `true` that the maker owns as a boolean takes
 * the maker's answer over the houses the record shows. It can only clear a flag; no other key is read or written.
 * Called by `withholdHiddenHousesInEconomy` only when a house is hidden whole.
 * @param {Rec} es  the served economy @param {ReadonlyArray<Rec>} shown  the roster houses the record shows
 */
export function clearFlagsNoShownHouseSets(es, shown) {
  /** @type {Record<string, unknown>} */
  const answer = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (getInstitutionNames(/** @type {Array<{name: string}>} */ ([...shown]))));
  const sp = isRec(es.safetyProfile) ? es.safetyProfile : {};
  for (const compound of [es.compound, sp.compound]) {
    const inst = isRec(compound) ? compound.inst : null;
    if (!isRec(inst)) continue;
    for (const [k, v] of Object.entries(inst)) {
      if (v === true && typeof answer[k] === 'boolean') inst[k] = answer[k];
    }
  }
}

/**
 * LL-11: roles and levers naming a hidden house (the name, or the name less its tier
 * parenthesis; any case; whole words) are withheld.
 * @param {Rec} s @param {ReadonlyArray<Rec>} hidden @param {ReadonlyArray<Rec>} people
 *   every person card (npcs[] and the roster copies)
 */
export function withholdRolesAndLevers(s, hidden, people) {
  const houseNames = hidden.map(h => (typeof h.name === 'string' ? h.name : '')).filter(Boolean);
  if (!houseNames.length) return;
  const names = namesAnyOf([...houseNames, ...houseNames.map(nameLessTier)]);
  for (const person of people) if (names(person.role)) delete person.role;
  for (const tie of recordsOf(s.relationships)) {
    for (const key of ['npc1Role', 'npc2Role']) if (names(tie[key])) delete tie[key];
  }
  for (const crisis of [...recordsOf(s.stress), ...recordsOf(s.stressors)]) {
    const cast = crisis.cast;
    if (!isRec(cast)) continue;
    for (const lever of recordsOf(cast.levers)) if (names(lever.institution)) delete lever.institution;
  }
}

/**
 * VEIL-CURE, THE LINE'S RULE OVER THE WHOLE RECORD: a string of the record that names a house the veil hid whole, in any
 * form the product prints for it (`forms`: its stored name, its label, the label the event registry
 * prints for its id), whole words and the exact form, is WITHHELD WHOLE, whatever wrote it, as the page's chronicle
 * already withholds a line (`galleryVeil.js :: veilChronicle`). Never a mask word inside a sentence. A form a shown house
 * also carries is the page's own, and is not one of them (`shownForms`). The row that held the string stays: a record's
 * key is withheld by its absence; a list of strings keeps its other entries.
 * SERVER-VEIL (unit 5): A SHOWN HOUSE KEEPS ITS OWN NAME. At each place in a string the longest house name standing there
 * decides: a hidden form that stands inside a SHOWN house's own longer form (whole words, the exact form) is that shown
 * house's name, not the hidden house's, and withholds nothing; a string is withheld when a hidden form stands in it on its own.
 * Pure over a projection the caller owns (it mutates that copy and nothing else).
 * @param {Rec} s @param {ReadonlyArray<string>} forms @param {ReadonlyArray<string>} shownForms
 */
export function withholdStringsNamingHiddenHouses(s, forms, shownForms) {
  const shown = new Set(shownForms);
  const list = [...new Set(forms.filter(f => typeof f === 'string' && f.trim() && !shown.has(f)))];
  if (!list.length) return;
  const longer = [...shown].filter(f => typeof f === 'string' && f.trim() && list.some(h => f.length > h.length && f.includes(h)));
  const names = longer.length ? { test: (/** @type {string} */ t) => namesOnItsOwn(t, list, longer) } : wholeWordsOf(list);
  /** @param {unknown} v */
  const walk = (v) => {
    if (Array.isArray(v)) {
      for (let i = v.length - 1; i >= 0; i--) {
        if (typeof v[i] === 'string') { if (names.test(v[i])) v.splice(i, 1); } else walk(v[i]);
      }
    } else if (isRec(v)) {
      for (const [k, child] of Object.entries(v)) {
        if (typeof child !== 'string') walk(child);
        else if (names.test(child)) delete v[k];
      }
    }
  };
  walk(s);
}

/** Whole words (no letter or digit on either side), the exact form, any of `list`. @param {ReadonlyArray<string>} list */
function wholeWordsOf(list) {
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.map(escapeRe).join('|')})(?![\\p{L}\\p{N}])`, 'u');
}

/** Every place [start, end) a form stands in a text, whole words, the exact form. @param {string} text @param {string} form */
function placesOf(text, form) {
  const re = new RegExp(wholeWordsOf([form]).source, 'gu');
  /** @type {Array<[number, number]>} */
  const out = [];
  for (let m = re.exec(text); m; m = re.exec(text)) { out.push([m.index, m.index + form.length]); re.lastIndex = m.index + 1; }
  return out;
}

/**
 * Does a hidden form stand in the text on its own: at a place no SHOWN house's longer form covers? (`shownLonger` holds
 * only forms longer than a hidden one, so a place one covers is the longer name's.)
 * @param {string} text @param {ReadonlyArray<string>} hidden @param {ReadonlyArray<string>} shownLonger
 */
function namesOnItsOwn(text, hidden, shownLonger) {
  const shownPlaces = shownLonger.flatMap(f => placesOf(text, f));
  return hidden.some(h => placesOf(text, h).some(([a, b]) => !shownPlaces.some(([c, d]) => c <= a && d >= b)));
}
