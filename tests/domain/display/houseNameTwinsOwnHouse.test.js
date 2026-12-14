/**
 * houseNameTwinsOwnHouse.test.js - A TWIN TOUCHES ITS OWN HOUSE'S LINES ALONE (NAMES ROWS BUILD 2, unit 3; the chair's N-29
 * point 3 (c)). The twins' file (`src/data/houseNameLinesByCulture.js`) is keyed by culture alone, so a phrase is read in
 * every line a town of the culture prints; the ruling is that each twin of a house changes that house's lines and no other's.
 *
 * A TWIN'S HOUSE is the group header above it in the twins' file (`// <stored name>`), the same header the walkers read
 * (NAMES BUILD 3's amendment). This test proves the header true: every twin stands under a header, the header is a house
 * whose ruled cell is built in that culture, and each twin (or its pair in the other case of its first letter) reads a line
 * of that house.
 *
 * THE HEADER RULE AMENDED, 2026-12-13, by the chair's N-42 point 5 (a) (N-39 point 7 amended by name; NAMES ROWS BUILD 4):
 * a twin's header is a house whose ruled cell is BUILT in that culture, whether the door's table prints it or today's label
 * already does. The test asks the ruled table (`houseNameCells.data.js`: a NEW or RULED cell, its culture built, the
 * house not waiting) and keeps no list of names of its own. Was: a house the door's table renames in that culture.
 *
 * THE LINES READ: every house's catalogue descriptions at each tier, their variants and late siblings, its services' names
 * and lines, AND ITS SIEGE LINES (the chair's T-12 point 2 (a), the guard refined, not weakened: a line of the house that a
 * sibling table keys, `DESC_VARIANT_SIBLINGS` or `DESC_LATE_SIBLINGS`, prints its `under_siege` twin in a town under siege,
 * and that twin is a line of the same house); and the services' index tables (`serviceCategoryTables.js :: SERVICE_CATEGORY_MAP`,
 * `crisisDependence.js :: SERVICE_DEPENDENCE` and `SERVICE_DEPENDENCE_BY_DESC`, `holderTable.js :: HOLDER_RECORDS`), whose
 * keys are a service's name or line, each a line of every house that holds that service, or of no house where none does
 * (the chair's N-31 point 6 (a)).
 *
 * A LINE SEVERAL HOUSES HOLD (the chair's ruling of 08:39 UTC on 2026-12-14 on NAMES ROWS BUILD 8's STOP, the guard refined, not
 * weakened): NO HOUSE'S LINE PRINTS A TWIN THAT DOES NOT NAME THAT HOUSE. A twin may read a line that more than one house
 * holds ONLY WHERE ITS HEADER NAMES EVERY HOLDER OF THAT LINE, the stored names joined by "; " (`// A; B; C`); a holder
 * left out is red, as before. Such a header is true where at least one house it names has its ruled cell built in that
 * culture and the twin reads a line of every house it names.
 *
 * THE INDEX TABLES' KEYS READ AS THEY ARE KEYED (the same ruling, NAMES ROWS BUILD 8, N-96 (b)): `SERVICE_DEPENDENCE_BY_DESC`
 * is keyed by a service's NAME, then by that row's line; its outer keys are read as service names and its inner keys as
 * service lines. Was: its outer keys read as service lines, so a service name it keys was held by no house.
 *
 * REDS WHEN, in a culture the twins' file keys: a twin stands under no header, or the parse of the file does not hold every
 * twin the module exports; a header names no house whose ruled cell is built in that culture; a twin and its case pair read
 * no line of their header's house; a twin reads a line that another house holds, or that no house holds, whether its
 * phrase matches the stored line or fires on it as the leaf reads the twins in order.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { INSTITUTION_FAMILIES, INSTITUTION_TIERS, familyNamesByTier, institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS, DESC_VARIANT_SIBLINGS } from '../../../src/data/institutionDescVariants.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { HOUSE_NAME_LINES_BY_CULTURE } from '../../../src/data/houseNameLinesByCulture.js';
import { HOUSE_NAME_CELLS, NOT_YET_BUILT, WAITING } from './houseNameCells.data.js';
import { SERVICE_CATEGORY_MAP } from '../../../src/generators/services/serviceCategoryTables.js';
import { SERVICE_DEPENDENCE, SERVICE_DEPENDENCE_BY_DESC } from '../../../src/data/crisisDependence.js';
import { HOLDER_RECORDS } from '../../../src/domain/prose/holderTable.js';

const SOURCE = readFileSync(new URL('../../../src/data/houseNameLinesByCulture.js', import.meta.url), 'utf8');

/** Each culture's twins' headers, in order, read from the file's text: one entry per `twin(` call, the nearest `// <name>`
 * above it within the culture's block; a header of several houses is their names joined by "; ".
 * @type {Record<string, Array<string | null>>} */
const HEADERS = {};
{
  /** @type {string | null} */ let culture = null; /** @type {string | null} */ let header = null;
  for (const raw of SOURCE.split('\n')) {
    const line = raw.trim();
    const open = /^([a-z_]+): Object\.freeze\(\[$/.exec(line);
    if (open) { culture = open[1]; header = null; HEADERS[culture] = []; continue; }
    if (culture == null) continue;
    if (line === ']),') { culture = null; continue; }
    const h = /^\/\/ (.+)$/.exec(line);
    if (h) { header = h[1]; continue; }
    if (line.startsWith('twin(')) HEADERS[culture].push(header);
  }
}

/** A sibling a town under siege prints in place of the line that keys it (T-12 point 2 (a)). @param {any} sib */
const isSiegeLine = (sib) => Array.isArray(sib?.crisis) && sib.crisis.includes('under_siege') && typeof sib.text === 'string';

/** Every line that belongs to a house: its catalogue descriptions at each tier, their variants and late siblings, its
 * services' names and lines, and the siege lines its lines key (T-12 point 2 (a)). @param {string} name @returns {string[]} */
const linesOf = (name) => {
  const out = new Set();
  for (const tier of INSTITUTION_TIERS) for (const [shelf, block] of Object.entries(institutionalCatalog[tier] || {})) {
    if (!block[name]) continue;
    const fam = INSTITUTION_FAMILIES.find((fm) => fm.shelf === shelf && familyNamesByTier(fm).some((e) => e.tier === tier && e.name === name));
    const entry = fam ? { ...(fam.shared || {}), ...fam.at[tier] } : {};
    if (typeof entry.desc === 'string') out.add(entry.desc);
    const key = `${tier}|${shelf}|${name}`;
    (INSTITUTION_DESC_VARIANTS[key] || []).forEach((v, i) => {
      const text = typeof v === 'string' ? v : v?.text;
      if (typeof text === 'string') out.add(text);
      for (const sib of DESC_LATE_SIBLINGS?.[`variant:${key}#${i}`] || []) { const t = typeof sib === 'string' ? sib : sib?.text; if (typeof t === 'string') out.add(t); }
    });
  }
  for (const [svc, def] of Object.entries(INSTITUTION_SERVICES[name] || {})) { out.add(svc); if (typeof def?.desc === 'string') out.add(def.desc); }
  for (const line of [...out]) for (const table of [DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS]) for (const sib of table[line] || []) if (isSiegeLine(sib)) out.add(sib.text);
  return [...out];
};

/** Every catalogue house's name. */
const HOUSES = [...new Set(INSTITUTION_TIERS.flatMap((tier) => Object.values(institutionalCatalog[tier] || {}).flatMap((block) => Object.keys(block))))];

/** Every line the catalogue and the services hold, with the houses that hold it. @type {Map<string, Set<string>>} */
const HOLDERS = new Map();
/** @param {string} line @param {Iterable<string>} houses */
const hold = (line, houses) => {
  if (!HOLDERS.has(line)) HOLDERS.set(line, new Set());
  for (const h of houses) /** @type {Set<string>} */ (HOLDERS.get(line)).add(h);
};
for (const house of HOUSES) for (const line of linesOf(house)) hold(line, [house]);

/** The houses that hold a service, by its name and by its line. @type {Map<string, Set<string>>} */
const BY_SERVICE = new Map(); /** @type {Map<string, Set<string>>} */ const BY_SERVICE_LINE = new Map();
for (const [house, services] of Object.entries(INSTITUTION_SERVICES)) for (const [svc, def] of Object.entries(services)) {
  if (!BY_SERVICE.has(svc)) BY_SERVICE.set(svc, new Set()); /** @type {Set<string>} */ (BY_SERVICE.get(svc)).add(house);
  if (typeof def?.desc === 'string') { if (!BY_SERVICE_LINE.has(def.desc)) BY_SERVICE_LINE.set(def.desc, new Set()); /** @type {Set<string>} */ (BY_SERVICE_LINE.get(def.desc)).add(house); }
}
/** The services' index tables: each key a line of every house that holds that service, or of no house. */
const INDEX_KEYS = Object.freeze({
  'serviceCategoryTables.js': Object.keys(SERVICE_CATEGORY_MAP).map((k) => [k, BY_SERVICE]),
  'crisisDependence.js': [...Object.keys(SERVICE_DEPENDENCE).map((k) => [k, BY_SERVICE]), ...Object.keys(SERVICE_DEPENDENCE_BY_DESC).map((k) => [k, BY_SERVICE]),
    ...Object.values(SERVICE_DEPENDENCE_BY_DESC).flatMap((rows) => Object.keys(rows).map((k) => [k, BY_SERVICE_LINE]))],
  'holderTable.js': HOLDER_RECORDS.flatMap((r) => r.services.map((k) => [k, BY_SERVICE])),
});
for (const [file, keys] of Object.entries(INDEX_KEYS)) for (const [key, by] of /** @type {Array<[string, Map<string, Set<string>>]>} */ (keys)) {
  const houses = by.get(key);
  hold(key, houses && houses.size ? houses : [`(no house: ${file})`]);
}

/** @param {RegExp} re @param {string} s */
const hits = (re, s) => { re.lastIndex = 0; const r = re.test(s); re.lastIndex = 0; return r; };

/** The indices of a culture's twins that read a line: those whose phrase matches the stored line, and those that fire on it
 * as the leaf reads the twins in order (`churchLineShown`: each in turn replaces its phrase in the line as it stands).
 * @param {ReadonlyArray<{ re: RegExp, lines: ReadonlyArray<{ text: string }> }>} twins @param {string} line */
const readersOf = (twins, line) => {
  const read = new Set();
  let out = line;
  twins.forEach((t, i) => {
    if (hits(t.re, line)) read.add(i);
    if (hits(t.re, out)) { read.add(i); out = out.replace(t.re, t.lines[0].text); t.re.lastIndex = 0; }
  });
  return read;
};

/** The phrase of a twin with its first letter in the other case, as the file writes each phrase twice. @param {RegExp} re */
const casePairOf = (re) => {
  const m = /^(\^|\\b)([A-Za-z])/.exec(re.source);
  if (!m) return null;
  const c = m[2]; const flipped = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
  return re.source.slice(0, m[1].length) + flipped + re.source.slice(m[1].length + 1);
};

const CULTURES = Object.keys(HOUSE_NAME_LINES_BY_CULTURE);

/** The houses a header names: one stored name, or several joined by "; ". @param {string | null} header @returns {string[]} */
const housesOfHeader = (header) => (header == null ? [] : header.split('; '));

/** Every line a twin reads that a house its header does not name holds: NO HOUSE'S LINE PRINTS A TWIN THAT DOES NOT NAME
 * THAT HOUSE. @param {ReadonlyArray<{ re: RegExp, lines: ReadonlyArray<{ text: string }> }>} twins
 * @param {ReadonlyArray<string | null>} headers @returns {string[]} */
const reachOf = (twins, headers) => {
  const reach = [];
  for (const [line, holders] of HOLDERS) {
    for (const i of readersOf(twins, line)) {
      const named = housesOfHeader(headers[i]);
      const others = [...holders].filter((h) => !named.includes(h));
      if (others.length) reach.push(`${headers[i]}: ${String(twins[i].re)} reads "${line}" (${others.join(', ')})`);
    }
  }
  return reach;
};

/** N-42 point 5 (a): a house whose ruled cell is built in the culture: NEW or RULED in the ruled table, the culture built, the
 * house not waiting. @param {string} house @param {string} culture */
const ruledBuiltIn = (house, culture) => {
  const cell = Object.hasOwn(HOUSE_NAME_CELLS, house) ? HOUSE_NAME_CELLS[house][culture] : undefined;
  return !!cell && (cell.kind === 'NEW' || cell.kind === 'RULED') && !NOT_YET_BUILT.includes(culture) && !Object.hasOwn(WAITING[culture] || {}, house);
};

describe('A TWIN TOUCHES ITS OWN HOUSE\'S LINES ALONE (N-29 point 3 (c))', () => {
  test('the measure is not vacuous: the catalogue and the services hold lines, and the twins\' file keys cultures', () => {
    expect(HOLDERS.size).toBeGreaterThan(1000);
    for (const keys of Object.values(INDEX_KEYS)) expect(keys.length).toBeGreaterThan(0);
    expect(CULTURES.length).toBeGreaterThan(0);
  });

  test('the two twins NAMES BUILD 3 named read their own house\'s service alone: each index table that keys the line keys its house\'s own service (N-31 point 6 (a))', () => {
    // "Burial of the poor" (the South-Asian-inspired Almshouse's twin "Last rites of the poor"); "Citizen registration" (the
    // Democratic assembly's "Registration of members", struck with its cell in unit 2): held by one house each.
    for (const [line, house] of [['Burial of the poor', 'Almshouse'], ['Citizen registration', 'Democratic assembly']]) {
      expect([...(BY_SERVICE.get(line) || [])], line).toEqual([house]);
      expect(Object.entries(INDEX_KEYS).filter(([, keys]) => keys.some(([k]) => k === line)).length, line).toBeGreaterThan(0);
      expect([...(HOLDERS.get(line) || [])], line).toEqual([house]);
    }
  });

  test.each(CULTURES)('%s: every twin stands under a header, and the parse holds every twin the module exports', (culture) => {
    expect(HEADERS[culture]?.length).toBe(HOUSE_NAME_LINES_BY_CULTURE[culture].length);
    expect(HEADERS[culture].map((h, i) => (h ? null : i)).filter((i) => i != null)).toEqual([]);
  });

  test.each(CULTURES)('%s: the header is true: a house whose ruled cell is built in the culture, whose lines the twin reads', (culture) => {
    const twins = HOUSE_NAME_LINES_BY_CULTURE[culture];
    const wrong = [];
    twins.forEach((t, i) => {
      const header = /** @type {string} */ (HEADERS[culture][i]);
      const named = housesOfHeader(header);
      if (!named.some((house) => ruledBuiltIn(house, culture))) { wrong.push(`${header}: no ruled cell built in ${culture}`); return; }
      const pair = casePairOf(t.re);
      for (const house of named) {
        const own = linesOf(house);
        const reads = own.some((l) => readersOf(twins, l).has(i));
        const pairReads = pair != null && twins.some((u, j) => j !== i && u.re.source === pair && HEADERS[culture][j] === header && own.some((l) => readersOf(twins, l).has(j)));
        if (!reads && !pairReads) wrong.push(`${house}: ${String(t.re)} reads no line of its house`);
      }
    });
    expect(wrong).toEqual([]);
  });

  test.each(CULTURES)('%s: no twin reads a line another house holds', (culture) => {
    expect(reachOf(HOUSE_NAME_LINES_BY_CULTURE[culture], HEADERS[culture])).toEqual([]);
  });

  test('a house\'s siege lines are lines of that house (T-12 point 2 (a)): the burial house\'s two, and every siege line a sibling table keys by a line some house holds', () => {
    const own = linesOf('Burial grounds and charnel house');
    const siege = Object.values(DESC_VARIANT_SIBLINGS).flat().filter((sib) => isSiegeLine(sib) && /charnel house/.test(sib.text)).map((sib) => sib.text);
    expect(siege.length).toBe(2);
    for (const text of siege) expect(own, text).toContain(text);
    const keyed = [DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS].flatMap((table) => Object.entries(table).filter(([key]) => HOLDERS.has(key)).flatMap(([, sibs]) => sibs.filter(isSiegeLine)));
    expect(keyed.length).toBeGreaterThan(2);
    for (const sib of keyed) expect(HOLDERS.has(sib.text), sib.text).toBe(true);
  });

  test('a line several houses hold: a twin whose header leaves one holder out is red; one whose header names every holder is not (the chair, 08:39 UTC on 2026-12-14)', () => {
    // "Grave maintenance" is a service of the Burial ground and of the Graveyard alone; "Burial" of the five burial houses.
    expect([...(HOLDERS.get('Grave maintenance') || [])].sort()).toEqual(['Burial ground', 'Graveyard']);
    expect([...(HOLDERS.get('Burial') || [])].sort()).toEqual(['Burial ground', 'Burial grounds and charnel house', 'Cemetery network', 'Graveyard', 'Parish burial grounds']);
    const one = [Object.freeze({ re: /^Grave maintenance$/g, lines: Object.freeze([Object.freeze({ text: 'Ground keeping' })]) })];
    expect(reachOf(one, ['Burial ground'])).toEqual(['Burial ground: /^Grave maintenance$/g reads "Grave maintenance" (Graveyard)']);
    expect(reachOf(one, ['Burial ground; Graveyard'])).toEqual([]);
    const five = [Object.freeze({ re: /^Burial$/g, lines: Object.freeze([Object.freeze({ text: 'Funeral rites' })]) })];
    expect(reachOf(five, ['Burial ground; Graveyard; Parish burial grounds; Cemetery network'])).toEqual(['Burial ground; Graveyard; Parish burial grounds; Cemetery network: /^Burial$/g reads "Burial" (Burial grounds and charnel house)']);
    expect(reachOf(five, ['Burial ground; Graveyard; Parish burial grounds; Burial grounds and charnel house; Cemetery network'])).toEqual([]);
  });
});
