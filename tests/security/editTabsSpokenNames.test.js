/**
 * A GUARD OF A MEASURE SENT BY MESSAGE (EDIT TABS 10). WHAT IS GUARANTEED: no catalogue name that a matcher of the shared copy's
 * rules (225) or of the readers' page can meet is changed by the size word the settlement speaks: each such name, spoken under every
 * size word by the product's own speaker, reads as it was written. A name that would change goes red here, naming its catalogue.
 * (EDIT TABS 10, unit 2b) IT READS TWO NETS over every catalogue under `src/data`: a net by key (a value under a name's key, and the
 * keys of a table held under one, beside the house catalogue 225 holds and every form the page prints for a house) and a net by
 * shape (every string at any depth, and the keys of every table, shaped like a name). The catalogues' own pools are asserted by
 * name, so a renamed key or a moved file cannot take one out of the guard silently.
 */
import { describe, expect, it } from 'vitest';
import { TIER_ORDER } from '../../src/data/constants.js';
import { speakTierNoun } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { ALL_CATALOG_NAMES } from '../../src/domain/institutions/institutionCategory.js';
import { INSTITUTION_DISPLAY_NAMES, HOUSE_LABEL_PLURALS, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../src/data/houseNamesByCulture.js';
import { houseNameFormsOf } from '../../src/domain/display/churchLinesElsewhere.js';

/** Every module of the data catalogues, read whole. */
const DATA = import.meta.glob('../../src/data/**/*.js', { eager: true });
/** A key whose values are names: of a person, a house, a good or a place (`...name`, `...names`), a power (`faction`, `factions`,
 * `power`), or the parts a settlement's name is made of (`...Prefixes`, `...Suffixes`). */
const NAME_KEY = /(?:names?|factions?|^power|prefixes|suffixes)$/i;

/** Every string a catalogue holds as a name: a value under a name's key, at any depth, and the keys of a table held under one. */
function namesIn(v, key, out, seen) {
  if (typeof v === 'string') { if (key && NAME_KEY.test(key) && v.trim()) out.add(v); return; }
  if (!v || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  if (Array.isArray(v)) { for (const x of v) namesIn(x, key, out, seen); return; }
  if (key && NAME_KEY.test(key)) for (const k of Object.keys(v)) if (k.trim()) out.add(k);
  for (const [k, x] of Object.entries(v)) namesIn(x, k, out, seen);
}

/** Each catalogue a matcher can meet, by where it is read, with its names. */
function catalogues() {
  /** @type {Map<string, Set<string>>} */
  const out = new Map();
  for (const [path, mod] of Object.entries(DATA)) {
    const names = new Set();
    for (const [k, v] of Object.entries(mod)) namesIn(v, k, names, new Set());
    if (names.size) out.set(path.replace('../../', ''), names);
  }
  // the house catalogue 225 holds (catalogIds.mjs), and every form the page prints for a house of a catalogue name (pageForms.mjs)
  out.set('the house catalogue (225)', new Set(ALL_CATALOG_NAMES));
  const keys = [...new Set([...ALL_CATALOG_NAMES, ...Object.keys(INSTITUTION_DISPLAY_NAMES), ...Object.keys(HOUSE_LABEL_PLURALS), ...Object.keys(HOUSE_NAMES_BY_CULTURE)])];
  out.set('the page\'s house forms (225, the page)', new Set(keys.flatMap((k) => [k, institutionHouseLabel(k), ...houseNameFormsOf(k)]).filter((f) => typeof f === 'string' && f.trim())));
  return out;
}

/** Shaped like a name: at most six words, beginning with a capital letter, a digit or "the ", with no full stop, question mark,
 * colon or semicolon. */
const SHAPED = (t) => typeof t === 'string' && t.trim() !== '' && t.trim().split(/\s+/).length <= 6 && /^(?:[\p{Lu}\p{N}]|the )/u.test(t) && !/[.?:;]/.test(t);
/** Every name-shaped string a value holds, at any depth, and the keys of every table in it. */
function shapedIn(v, out = new Set(), seen = new Set()) {
  if (typeof v === 'string') { if (SHAPED(v)) out.add(v); return out; }
  if (!v || typeof v !== 'object' || seen.has(v)) return out;
  seen.add(v);
  if (!Array.isArray(v)) for (const k of Object.keys(v)) if (SHAPED(k)) out.add(k);
  for (const x of Object.values(v)) shapedIn(x, out, seen);
  return out;
}
/** The net by shape, by catalogue. */
const byShape = () => new Map(Object.entries(DATA).map(([path, mod]) => [path.replace('../../', ''), shapedIn(Object.values(mod))]));
/** Strings the net by shape reaches that are not names, each by its exact text with its reason. */
const NOT_NAMES = new Map([
  ["A council of the town's elders", 'a phrase pair'],
  ["the town's notables", 'a phrase pair'],
  ["The town's notables", 'a phrase pair'],
  ["the town's leading notables", 'a phrase pair'],
  ["The town's leading notables", 'a phrase pair'],
  ["the rolls and the town's records", 'a phrase pair'],
  ["The rolls and the town's records", 'a phrase pair'],
  ["the town's debt", "a rumour's phrase"],
]);
/** The catalogues' own pools, by the export that holds each. */
const POOLS = [
  ['the powers\' pool', 'src/data/powerData.js', (m) => m.FACTION_DESCRIPTORS],
  ['the powers\' extra pool', 'src/data/powerData.js', (m) => m.FACTION_DESCRIPTORS_EXTRA],
  ['the powers\' sibling names', 'src/data/powerData.js', (m) => m.FACTION_NAME_SIBLINGS && Object.keys(m.FACTION_NAME_SIBLINGS)],
  ['the house catalogue', 'src/data/institutionalCatalog.js', (m) => m.institutionalCatalog],
  ['the persons\' name pools', 'src/data/namingData.js', (m) => m.NAMING_DATA && Object.values(m.NAMING_DATA).map((c) => [c?.maleNames, c?.femaleNames, c?.surnames])],
  ['the parts of a settlement\'s name', 'src/data/namingData.js', (m) => m.NAMING_DATA && Object.values(m.NAMING_DATA).map((c) => [c?.settlementPrefixes, c?.settlementSuffixes])],
  ['the goods\' catalogue', 'src/data/supplyGoods.js', (m) => m.SUPPLY_GOODS],
];

/** The size words under which the name reads otherwise. */
const spokenAs = (name) => TIER_ORDER.filter((size) => speakTierNoun(name, size) !== name);

/** Every string a value holds, at any depth. */
function flat(v, out = [], seen = new Set()) {
  if (typeof v === 'string') { out.push(v); return out; }
  if (!v || typeof v !== 'object' || seen.has(v)) return out;
  seen.add(v);
  for (const x of Object.values(v)) flat(x, out, seen);
  return out;
}

describe('a guard of a measure sent by message', () => {
  it('positive control: the speaker rewords a line that holds its pattern', () => {
    expect(spokenAs('Everyone in the whole town knows it.').length, 'the speaker speaks').toBeGreaterThan(0);
  });

  it('no catalogue name a matcher can meet is changed by the size word the settlement speaks', () => {
    const all = catalogues();
    const count = [...all.values()].reduce((n, s) => n + s.size, 0);
    expect(count, 'positive control: the catalogues are read').toBeGreaterThan(4000);
    const spoken = [...all].flatMap(([where, names]) => [...names].filter((n) => spokenAs(n).length).map((n) => `${where}: ${n}`));
    expect(spoken, 'a catalogue name that the size word would change: a matcher that compares a stored name would miss it').toEqual([]);
  });

  it('no name-shaped string of any catalogue is changed by the size word the settlement speaks, but the phrases listed', () => {
    const all = byShape();
    const count = [...all.values()].reduce((n, x) => n + x.size, 0);
    expect(count, 'positive control: the catalogues are read by shape').toBeGreaterThan(10000);
    const hits = [...all].flatMap(([where, names]) => [...names].filter((n) => spokenAs(n).length).map((n) => [where, n]));
    expect([...NOT_NAMES.values()].every((why) => why.split(' ').length <= 3), 'a reason is three words or fewer').toBe(true);
    expect(hits.filter(([, n]) => !NOT_NAMES.has(n)).map(([w, n]) => `${w}: ${n}`), 'a name-shaped string that the size word would change: a matcher that compares a stored name would miss it').toEqual([]);
    const met = new Set(hits.map(([, n]) => n));
    expect([...NOT_NAMES.keys()].filter((n) => !met.has(n)), 'a listed phrase the net no longer meets: take it off the list').toEqual([]);
  });

  it('each of the catalogues\' own pools gives the nets at least one name', () => {
    const net = new Set([...[...catalogues().values()].flatMap((x) => [...x]), ...[...byShape().values()].flatMap((x) => [...x])]);
    const missing = POOLS.filter(([, path, pick]) => {
      const mod = DATA[`../../${path}`];
      const pool = mod ? pick(mod) : undefined;
      return !pool || !flat(pool).some((n) => net.has(n));
    }).map(([what, path]) => `${what} (${path})`);
    expect(missing, 'a pool the guard no longer reads: a renamed key or a moved file').toEqual([]);
  });
});
