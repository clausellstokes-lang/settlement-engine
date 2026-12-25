/**
 * presumptionClasses.walker.test.js — THE PRESUMPTION-CLASSES WALKER: a line that presumes and declares nothing
 * fails (BAR6-GUARD; the chair's ruling BG1 of 2026-11-16, vetoable by the owner; designed by BAR6-AUDIT-G,
 * `docs/chair/2026-11-16/bar6/AUDIT/BAR6-AUDIT-G-HANDBACK.md` §4). The rule book is
 * `tests/lint/presumptionClasses.shared.mjs`; the register is `tests/lint/presumptionClasses.register.json`,
 * SHRINK-ONLY, written only by its door `scripts/presumption-classes-door.mjs`.
 *
 * It walks every prose literal (four words or more) under src/data, src/generators, src/domain and src/components
 * (the presumed-things walker's arm-1 roots; less `NOT_PAGE`, the surfaces that are no town page, by rule) and the six desks of the state annex, read structurally. A line holds a
 * PRESUMPTION CLASS when its words fall in one of thirteen classes (law 5's six crisis classes, and size, goods,
 * ease, threat, office, sovereign, resource): a word that presumes the town has a size, a trade, plenty, ease, no
 * threat, an office, a lord or a worked resource.
 *
 * THIS FILE REDS WHEN:
 *   • ARM 1: a line holds a class word and its declaration names no atom of a dimension that answers the class, and
 *     no register row banks it (a NEW undeclared line);
 *   • ARM 2: … where `crisis: any` is the only answer it gives a crisis class, or it is ruled `colour`;
 *   • ARM 3: … where only crisis KINDS answer a plenty, ease, threat or outside word and they leave its FAMILY open
 *     (`excludes: ['crisis: under_siege']` beside a famine);
 *   • ARM 4: … where a size word meets a tier band that admits a place too small (or too big) for it: districts,
 *     quarters, neighbourhoods and wards need a town or larger, streets and alleys a village or larger (BRIEF-BAR6,
 *     BAR6-DEFDESK's size atom), the small words ("a small group of traders") a town or smaller;
 *   • ARM 5 WIDENS: an exemption is a RULE (a negated mention; a line bound to its house, title or chain, for a goods,
 *     resource, office, iron or animals word only; the record's own fact printed back, `RECORD_FACT_POOLS`), never a
 *     row: the rules are pinned here as they stand; and THE VOICE SCOPE (the eleventh chair's ruling G1-3 of
 *     2026-11-28, his word under BG1 for this one rule), beside `NOT_PAGE`: under `src/data/voices/` a speaker's class
 *     in a SPOKEN text is no hit (a person may judge, the surveyor may not), a thing class is answered by the version's
 *     own atoms or by its card, and a version marked ineligible is never spoken;
 *   • the register holds a STALE row (a cure leaves its row: the round's close removes it through the door's
 *     `--shrink`; BG1: no other seat edits the walker or its register), a row of an unknown shape or status, or more
 *     rows than its ceiling, or the ceiling rises over the count banked at the base.
 * Every arm is EXECUTED against planted source in memory.
 */
import { POWER_SAYS_FILES } from './spokenFiles.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';

import {
  BOUND_CLASSES, SPEAKER_CLASSES, VOICE_ROOT, CLASS_DIMS, CLASS_FAMILIES, CLASS_IDS, NAMED_ATOMS, NOT_PAGE, RECORD_FACT_POOLS, REGISTER_REL, ROOTS, STOCK_STATUSES,
  bankedKeys, classesOf, gateAtomsOfPoolKey, hitsOf, knownDimension, listFiles, notPage, rowKey, scanAnnex, scanSource, scanTree,
} from './presumptionClasses.shared.mjs';
import { VOICES_FILES, unnamedVoicesFiles } from '../../scripts/gen-voices-lines.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
/** the debt banked at the base: the ceiling may only fall from here. The base moved once by the twenty-fifth chair's word of 2026-12-22, from
 * afa46d644 (1938 lines) to the whole copy at c9cd959862 (2170: the 1732 left and 438 written down as debt after the base); and a
 * second time, 2166 left and 12 lines banked by hand, by the twenty-sixth chair's ruling of 2026-12-23 (its handoff, AC-2, point 5).
 * 2178 -> 2123 on 2026-12-25, when the rows followed the words of the pass over every sentence: 432 rows carried to their new words,
 * 39 lines named one by one, 81 rows gone with their class word (the register's `about`) */
const BASE_CEILING = 2123;

/** The hits of a planted file, as `class:status` per text. @param {string} rel @param {string} src */
const planted = (rel, src) => hitsOf(scanSource(rel, src)).map((h) => `${h.cls}:${h.status} :: ${h.text}`);
const one = (rel, entry) => planted(rel, `export const POOL = [\n  ${entry},\n];\n`);

describe('the lexicon', () => {
  test('every answering dimension is a dimension of the facts\' vocabulary', () => {
    const bad = Object.entries(CLASS_DIMS).flatMap(([c, ds]) => ds.filter((d) => !knownDimension(d) && !NAMED_ATOMS[d]).map((d) => `${c}: ${d}`));
    expect(bad).toEqual([]);
    expect(Object.keys(CLASS_DIMS).sort()).toEqual([...CLASS_IDS].sort());
  });
  test('RULING CD1: the seats\' new atoms answer their classes (named until the joined vocabulary holds them)', () => {
    expect(Object.keys(NAMED_ATOMS).sort()).toEqual(['crime wave', 'exported', 'food surplus', 'force', 'legitimacy crisis', 'monster frontier', 'sovereign']);
    expect(one('src/data/plantedPool.js', `{ text: 'The watch walks its patrols every night.', needs: ['force: paid'] }`)).toEqual([]);
    expect(one('src/data/plantedPool.js', `{ text: 'Bales of wool leave by the river each spring.', needs: ['exported: wool'] }`)).toEqual(['resource:other :: Bales of wool leave by the river each spring.']);
    expect(one('src/data/plantedPool.js', `{ text: 'The lord holds the valley in an ordinary way.', excludes: ['legitimacy crisis'] }`)).toEqual([]);
    const F = 'src/data/plantedPool.js';
    expect(one(F, `{ text: 'The lord takes his dues at the harvest.' }`)).toEqual(['sovereign:none :: The lord takes his dues at the harvest.']);
    expect(one(F, `{ text: 'The lord takes his dues at the harvest.', needs: ['sovereign'] }`)).toEqual([]);
    expect(one(F, `{ text: 'Nothing threatens the town from the hills.', needs: ['no monster frontier'] }`)).toEqual([]);
    expect(one(F, `{ text: 'There is plenty on every table this week.', needs: ['food surplus'] }`)).toEqual([]);
    expect(one(F, `{ text: 'Crime is rare and doors are left unlocked.', excludes: ['crime wave'] }`)).toEqual([]);
  });
  test('the four misses of the audit are read (an arrival of goods, crop farming, small for big, "for this scale")', () => {
    expect(classesOf('Porters under loaded frames come past the gate at dusk.')).toContain('outside');
    expect(classesOf('Its terraces and raised fields feed the whole valley.')).toContain('resource');
    expect(classesOf('A small group of traders sets up by the well each morning.')).toContain('size');
    expect(classesOf('A heavy force for this scale, and its captain is heard in council.')).toContain('size');
  });
  test('three word senses are narrowed, and the presuming sense of each stands', () => {
    expect(classesOf('Protective wards are scratched into the lintels here.')).toEqual([]);
    expect(classesOf('The town is divided into four wards by the river.')).toEqual(['size']);
    expect(classesOf('The hills roll on as ever beyond the fields.')).toEqual([]);
    expect(classesOf('Anyone who is paid can be asked a favour here.')).toEqual([]);
    expect([classesOf('Buys at a quarter of the worth.'), classesOf('A checkpoint a quarter mile from the gate.'), classesOf('Every quarter of the city keeps a shrine.')]).toEqual([[], [], ['size']]);
    expect(classesOf('The guards are paid on the first of each month.')).toEqual(['office']);
  });
});

describe('the five arms, planted', () => {
  const F = 'src/data/plantedPool.js';
  test('ARM 1: a class word with no answer is a hit; an answering atom clears it', () => {
    expect(one(F, `{ text: 'Caravans come in from the coast every week.' }`)).toEqual(['outside:none :: Caravans come in from the coast every week.']);
    expect(one(F, `{ text: 'Caravans come in from the coast every week.', needs: ['route: road'] }`)).toEqual([]);
    expect(one(F, `{ text: 'Caravans come in from the coast every week.', needs: ['prosperity: ≥ comfortable'] }`)).toEqual(['outside:other :: Caravans come in from the coast every week.']);
  });
  test('ARM 2: `crisis: any` answers no crisis class, and `colour` beside a class word is a hit', () => {
    expect(one(F, `{ text: 'There is plenty on every table this week.', crisis: ['any'] }`)).toEqual(['plenty:any :: There is plenty on every table this week.']);
    expect(one(F, `{ text: 'The old quarter smells of bread and smoke.', colour: true }`)).toEqual(['size:colour :: The old quarter smells of bread and smoke.']);
  });
  test('ARM 3: a crisis class needs its families, not one kind', () => {
    const t = 'There is plenty on every table this week.';
    expect(one(F, `{ text: '${t}', crisis: ['any'], excludes: ['crisis: under_siege'] }`)).toEqual([`plenty:one-kind :: ${t}`]);
    expect(one(F, `{ text: '${t}', crisis: ['any'], excludes: ['crisis: hunger'] }`)).toEqual([]);
    expect(one(F, `{ text: '${t}', crisis: ['any'], excludes: ['crisis: famine', 'crisis: under_siege'] }`)).toEqual([]);
    expect(one(F, `{ text: '${t}', excludes: ['crisis'] }`)).toEqual([]);
    expect(one(F, `{ text: '${t}', needs: ['crisis: calm'] }`)).toEqual([]);
    expect(CLASS_FAMILIES).toEqual({ plenty: ['hunger'], ease: ['threat', 'hunger'], threat: ['threat'], outside: ['threat'] });
  });
  test('ARM 4: a size word meets its band', () => {
    const n = 'Each neighbourhood keeps its own small shrine.';
    expect(one(F, `{ text: '${n}', needs: ['tier: ≥ village'] }`)).toEqual([`size:band :: ${n}`]);
    expect(one(F, `{ text: '${n}', needs: ['tier: ≥ town'] }`)).toEqual([]);
    expect(one(F, `{ text: '${n}', needs: ['population: ≥ middling'] }`)).toEqual([]);
    const s = 'Children chase each other down the narrow streets.';
    expect(one(F, `{ text: '${s}', needs: ['tier: ≥ village'] }`)).toEqual(['ease:other :: Children chase each other down the narrow streets.']);
    expect(one(F, `{ text: '${s}', needs: ['tier: ≥ hamlet'] }`)).toEqual(['ease:other :: Children chase each other down the narrow streets.', `size:band :: ${s}`]);
    const m = 'A small group of traders sets up by the well each morning.';
    expect(one(F, `{ text: '${m}', needs: ['tier: ≥ city'] }`)).toEqual([`size:band :: ${m}`]);
    expect(one(F, `{ text: '${m}', excludes: ['tier: ≥ city'] }`)).toEqual([]);
  });
  test('ARM 5: exempt by rule: a negated mention, a bound line (never for size), the record\'s own fact', () => {
    expect(one(F, `{ text: 'No caravans have come this way in years.' }`)).toEqual([]);
    const B = 'src/data/institutionServices.js';
    expect(one(B, `{ text: 'Sells wine and ale by the cask to all comers.' }`)).toEqual([]);
    expect(one(B, `{ text: 'Serves every quarter of the city from one counter.' }`)).toEqual(['size:none :: Serves every quarter of the city from one counter.']);
    expect([...BOUND_CLASSES].sort()).toEqual(['animals', 'goods', 'iron', 'office', 'resource']);
    expect(planted('src/generators/demandProfile.js', `const FACTION_DEMAND = {\n  government: ['Fine silk and embroidered cloth'],\n};\n`)).toEqual([]);
    expect(planted('src/generators/otherDemand.js', `const FACTION_DEMAND = {\n  government: ['Fine silk and embroidered cloth'],\n};\n`)).toEqual(['goods:none :: Fine silk and embroidered cloth']);
    expect(RECORD_FACT_POOLS.map((r) => `${r.file} :: ${r.pool} :: ${r.classes.join(',')}`)).toEqual([
      'src/generators/demandProfile.js :: FACTION_DEMAND :: goods',
      'src/generators/narrativeGenerator.js :: genArrivalDetail :: resource,outside,goods',
      'src/data/narrativeData.js :: TERRAIN_NARRATIVE_HOOKS :: resource,outside',
      'src/generators/narrative/settlementOriginProse.js :: ORIGIN_POOLS :: outside',
      'src/data/economicData.js :: TRADE_DEPENDENCY_NEEDS :: resource,goods',
      'src/data/supplyLineTables.js :: UPSTREAM_IMPORT_LABELS :: goods,resource',
      'src/data/supplyGoods.js :: SUPPLY_GOODS :: goods,resource,outside,plenty',
      'src/domain/display/wareNames.js :: WARE_NAMES :: goods,resource,outside,plenty,iron,animals',
      'src/generators/structuralValidator.js :: FUNDED_EMBATTLED :: office',
      'src/domain/display/printedNames.js :: OTHER_WORDS :: office',
      'src/domain/summary/settlementQuickGuide.js :: scopeAtSize :: size',
    ]);
    // THE VOICE SCOPE (the chair's ruling G1-3, 2026-11-28): by rule, beside NOT_PAGE; it banks no row. Since V-4 (G) it
    // covers the NAMED files alone (`scripts/gen-voices-lines.mjs :: VOICES_FILES`), never the whole prefix
    expect(VOICE_ROOT).toBe('src/data/voices/');
    expect([...SPEAKER_CLASSES].sort()).toEqual(['ease', 'plenty', 'threat', 'work']);
    expect([...VOICES_FILES]).toEqual(['src/data/voices/saidLines.js', 'src/data/voices/liarLines.js']);
    const V = 'src/data/voices/saidLines.js';
    const said = (/** @type {string} */ version, line = '') => planted(V, `export const SAID_LINES = {\n  'tension.graft': [\n    { id: 'SAID.tension.graft.9',${line} versions: {\n      welcoming: ${version},\n    } },\n  ],\n};\n`);
    const p = 'There is plenty on every table this week.';
    expect(said(`{ text: '${p}' }`)).toEqual([]); // a speaker's word passes in a voices file …
    expect(one(F, `{ text: '${p}' }`)).toEqual([`plenty:none :: ${p}`]); // … and still reds in a surveyor's line
    const g = 'They sell wine by the cask behind the hall.';
    expect(said(`{ text: '${g}' }`)).toEqual([`goods:none :: ${g}`]); // a thing word on a tension card, undeclared: red
    expect(said(`{ text: '${g}', needs: ['market'] }`)).toEqual([]); // answered by the version's own atom
    expect(said(`{ text: '${g}', card: ['weapons kept'] }`)).toEqual([]); // answered by its card (a word of cardWords.js)
    expect(said(`{ text: '${g}', card: ['a word no card keeps'] }`)).toEqual([`goods:none :: ${g}`]);
    expect(said(`{ text: '${g}', ineligible: ['wine'] }`)).toEqual([]); // never spoken
    const t = 'Travellers stop here on the way to the coast.';
    expect(said(`{ text: '${t}', card: ['weapons kept'] }`)).toEqual([`outside:none :: ${t}`]); // a card answers no outside word
    expect(said(`{ text: '${t}', excludes: ['crisis: under_siege'] }`)).toEqual([`outside:one-kind :: ${t}`]); // ARM 3 as for any line
    // a liar's `inTruth` is the surveyor's note: a speaker's word there reds; the LINE's own atoms answer it, never a version's
    expect(said(`{ text: 'Nothing to see.' }`, ` inTruth: 'there is plenty hidden in the cellar',`)).toEqual(['plenty:none :: there is plenty hidden in the cellar']);
    expect(said(`{ text: 'Nothing to see.', needs: ['route open'] }`, ` inTruth: 'smuggled goods come in at night',`)).toEqual(['outside:none :: smuggled goods come in at night']);
    expect(said(`{ text: 'Nothing to see.' }`, ` inTruth: 'smuggled goods come in at night', needs: ['house: smuggling'],`)).toEqual([]);
    // V-4 (G), THE READER'S PLANT: a NEW file under the prefix, not named, is a surveyor's file: a speaker's word reds there
    const U = 'src/data/voices/plantedLines.js';
    const unnamed = planted(U, `export const SAID_LINES = {\n  'tension.graft': [\n    { id: 'SAID.tension.graft.9', versions: {\n      welcoming: { text: '${p}' },\n    } },\n  ],\n};\n`);
    expect(unnamed).toEqual([`plenty:none :: ${p}`]);
    // … and in a named file the exemption is a said or liar line's VERSION text alone: a `text` under no temper is no voice
    expect(planted(V, `export const NOTES = [\n  { text: '${p}' },\n];\n`)).toEqual([`plenty:none :: ${p}`]);
  });
  // N-27 point 6, the amendment signed by the chair at 10:40 UTC on 2026-12-13 (N-30 point 3): `houseNameBinding.shared.mjs`
  test('N-27 point 6: the names\' three files are bound to their house, never for size; a size word meets its shelves', () => {
    const L = 'src/data/houseNameLinesByCulture.js';
    const lines = (/** @type {string} */ house, /** @type {string} */ text) => `export const HOUSE_NAME_LINES_BY_CULTURE = Object.freeze({\n  south_asian: Object.freeze([\n    // ${house}\n    twin(/\\bx\\b/g, '${text}'),\n  ]),\n});\n`;
    const q = 'Stepwells, great tanks, and channels to every quarter';
    expect(planted(L, lines('Advanced water infrastructure', q))).toEqual([]); // a metropolis's shelf: the band answers
    expect(planted(L, lines('Multiple water sources', q))).toEqual([`size:band :: ${q}`]); // a village's and a town's: below it
    expect(planted(L, lines('A house no catalogue holds', q))).toEqual([`size:none :: ${q}`]); // no house: read as today
    expect(planted('src/data/plantedLines.js', lines('Advanced water infrastructure', q))).toEqual([`size:none :: ${q}`]); // outside the three
    const N = 'src/data/houseNamesByCulture.js';
    const cell = (/** @type {string} */ house, /** @type {string} */ text) => `export const HOUSE_NAMES_BY_CULTURE = Object.freeze({\n  '${house}': Object.freeze({ south_asian: '${text}' }),\n});\n`;
    const g = 'Hall of the silk and spice sellers';
    expect(planted(N, cell('Opera house', g))).toEqual([]); // a class word in a name's cell: bound
    expect(planted('src/data/plantedNames.js', cell('Opera house', g))).toEqual([`goods:none :: ${g}`]); // outside the three
    const R = 'src/data/houseRoleWordsByCulture.js';
    const role = (/** @type {string} */ title, /** @type {string} */ text) => `export const HOUSE_ROLE_WORDS_BY_CULTURE = Object.freeze({\n  south_asian: Object.freeze({\n    '${title}': '${text}',\n  }),\n});\n`;
    const w = 'the keeper of every quarter';
    expect(planted(R, role('the madam', w))).toEqual([]); // the madam's houses stand at a town and above
    expect(planted(R, role('a title no face holds', w))).toEqual([`size:none :: ${w}`]);
  });
  test('V-4 (G): every file under src/data/voices/ is named, and the walker reads the named files', () => {
    const listing = readdirSync(join(ROOT, VOICE_ROOT)).map((f) => `${VOICE_ROOT}${f}`);
    expect(unnamedVoicesFiles(listing), 'a file under src/data/voices/ that VOICES_FILES does not name').toEqual([]);
    expect(unnamedVoicesFiles([...listing, 'src/data/voices/plantedLines.js']), 'the plant: a new file reds until named').toEqual(['src/data/voices/plantedLines.js']);
  });
  test('a key names its band or its gate: the verified tier key, and the annex pool keyed by its gate', () => {
    expect(planted(F, `const LAYOUT_BY_TIER = {\n  city: {\n    hills: 'Hill town: the old quarter below the heights',\n  },\n  hamlet: {\n    hills: 'A hamlet: the old quarter below the heights',\n  },\n};\n`))
      .toEqual(['size:band :: A hamlet: the old quarter below the heights']);
    expect(gateAtomsOfPoolKey('militia PRESENT (no garrison)')).toEqual(['militia']);
    expect(gateAtomsOfPoolKey('walls ABSENT')).toEqual([]);
    expect(gateAtomsOfPoolKey('DIRECTION: stable · CRISIS: famine')).toEqual(['crisis: famine']);
    expect(gateAtomsOfPoolKey('posture UNDER OCCUPATION')).toEqual(['crisis: occupied']);
  });
  test('the annex is read structurally: a variant\'s marks and its pool\'s rulings', () => {
    const block = (marks, pm = {}) => ({ B1: { pools: { calm: [{ text: 'The streets are quiet and nothing threatens the town.', marks }] }, poolMeta: { calm: pm } } });
    const rel = 'src/data/dossierStateProse/planted.generated.js';
    const st = (b) => hitsOf(scanAnnex(rel, b)).map((h) => `${h.cls}:${h.status}`);
    expect(st(block([]))).toEqual(['size:none', 'threat:none']);
    expect(st(block(['no threat', 'tier: ≥ village']))).toEqual([]);
    expect(st(block(['colour']))).toEqual(['size:colour', 'threat:colour']);
    expect(st(block([], { crisisScoped: true }))).toEqual(['size:none']);
  });
  test('what the powers say is left out by name, ten files and no other of their folder (the chair\'s ruling of 2026-12-25)', () => {
    expect(POWER_SAYS_FILES).toHaveLength(10);
    const read = listFiles(ROOT).filter((file) => file.startsWith('src/data/powerSays/'));
    expect(read).toEqual(['src/data/powerSays/index.js']);
  });
  test('the scope is the four roots, less the surfaces that are no town page (by rule, each present in the tree)', () => {
    expect(ROOTS).toEqual(['src/data', 'src/generators', 'src/domain', 'src/components']);
    expect(NOT_PAGE.map(([p]) => p).filter((p) => !existsSync(join(ROOT, p)))).toEqual([]);
    expect(NOT_PAGE.length).toBe(35); // 24 -> 35: the eleven word tables of the site's searches, matchers no page prints (the chair's ruling of 2026-12-25 09:37 UTC); 23 -> 24: the Compendium's screen beside its folder (the twenty-sixth chair's ruling of 2026-12-24); 22 -> 23: the public roadmap's ledger (the twenty-fifth chair's ruling of 2026-12-22); 19 -> 20: the closed list of venal secrets, by the chair's ruling of 2026-11-20 16:04 UTC (GOALS-3, R2); 20 -> 21: SURVEY S-C's table of exclusions (data, imported by no file under src; presumedThings' rule-book pin holds that); 21 -> 22: the generation wizard (`GenerateWizard.jsx`), by the seventeenth chair's ruling T-40 of 2026-12-08 (BG1, this one rule)
    expect([notPage('src/domain/worldPulse/heraldLines.js'), notPage('src/components/new/tabs/DefenseTab.jsx'), notPage('src/components/HomeHero.jsx'), notPage('src/components/GenerateWizard.jsx')]).toEqual([true, false, true, true]);
  });
});

describe('the tree against its register', () => {
  const register = JSON.parse(readFileSync(join(ROOT, REGISTER_REL), 'utf8'));
  /** @type {Awaited<ReturnType<typeof scanTree>>} */ let hits = [];
  beforeAll(async () => { hits = await scanTree(ROOT); }, 120_000);

  test('the walk sees the tree (a blind walk would pass every arm below)', () => {
    expect(hits.length).toBeGreaterThan(1000);
    expect(new Set(hits.map((h) => h.file)).size).toBeGreaterThan(100);
  });
  test('no NEW undeclared line: every hit is banked (declare the line; the door never banks a new one)', () => {
    const banked = bankedKeys(register);
    const fresh = hits.filter((h) => !banked.has(h.key)).map((h) => `${h.file} · ${h.cls}:${h.status} · ${h.text.slice(0, 100)}`);
    expect(fresh).toEqual([]);
  });
  test('no stale row: a cured line leaves the register (the close runs `node scripts/presumption-classes-door.mjs --shrink`)', () => {
    const found = new Set(hits.map((h) => h.key));
    expect([...bankedKeys(register)].filter((k) => !found.has(k))).toEqual([]);
  });
  test('every named line is a row of the register, with its reason and the side of the pass it stood on', () => {
    const banked = bankedKeys(register);
    const named = Object.entries(register.named);
    expect(named.length).toBeLessThanOrEqual(39); // the lines without an old row, 2026-12-25: the list only shrinks
    expect(named.filter(([k, why]) => !banked.has(k) || !/^(?:pass|before): \S.{20,}$/.test(why))).toEqual([]);
  });
  test('every row is of the register\'s shape, unique, and the register only shrinks', () => {
    const rows = Object.entries(register.rows).flatMap(([f, rs]) => rs.map((r) => [f, r]));
    const bad = rows.filter(([, r]) => !(Array.isArray(r) && r.length === 4 && CLASS_IDS.includes(r[0]) && STOCK_STATUSES.includes(r[1]) && typeof r[2] === 'string' && /^[0-9a-f]{16}$/.test(r[3])));
    expect(bad).toEqual([]);
    expect(new Set(rows.map(([f, r]) => rowKey(f, r))).size).toBe(rows.length);
    expect(register.base).toBe('c9cd959862');
    expect(rows.length).toBeLessThanOrEqual(register.ceiling);
    expect(register.ceiling).toBeLessThanOrEqual(BASE_CEILING);
  });
});
