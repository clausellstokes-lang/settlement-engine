/**
 * forgedValues.test.js: the values generation_completed may say of a new settlement. The lists of src/lib/forgedValues.js are the site's
 * own, the totals of the database hold the same, and a word from outside them is said as 'other'.
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BALANCE_MOMENTS, BALANCE_VALUES, CHOSEN_FIELDS, FORGED_VALUES, ageBand, chosenFields, saidOfChoices, withKnownValues } from '../../src/lib/forgedValues.js';
import { populationBand } from '../../src/lib/structuralFingerprint.js';
import { configArchetype } from '../../src/lib/constructionUsage.js';
import { USAGE_CODES } from '../../src/lib/usageCodes.js';
import { TIER_ORDER, PROSPERITY_TIERS, getMagicLevel } from '../../src/data/constants.js';
import { CULTURE_PROFILE_KEYS, resolveCultureProfileKey } from '../../src/data/cultureProfiles.js';
import { TERRAINS } from '../../src/data/worldFactOptions.js';
import { MONSTER_THREAT_TIERS } from '../../src/data/monsterThreat.js';
import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';
import { RELATIONSHIP_TYPES } from '../../src/store/neighbourSlice.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { GENERATION_CONTENT_PROFILES } from '../../src/domain/generationContentProfile.js';

const read = (/** @type {string} */ file) => readFileSync(join(process.cwd(), file), 'utf8');
const SQL = read('supabase/migrations/262_usage_totals.sql');
const slug = (/** @type {string} */ v) => v.toLowerCase().replace(/[^a-z0-9]+/g, '_');
const sorted = (/** @type {Iterable<string>} */ list) => [...new Set(list)].sort();
/** The closed list the totals hold for one field. @param {string} field */
const held = (field) => sorted((new RegExp(`^ +when '${field}' then '([a-z0-9_ ]+)'$`, 'm').exec(SQL)?.[1] ?? '').split(' '));

describe('the values a new settlement may be counted under', () => {
  test('the lists are the site\'s own', () => {
    expect(sorted(FORGED_VALUES.tier)).toEqual(sorted(TIER_ORDER));
    expect(sorted(FORGED_VALUES.culture)).toEqual(sorted([...CULTURE_PROFILE_KEYS, resolveCultureProfileKey('something else')]));
    expect(sorted(FORGED_VALUES.terrainType)).toEqual(sorted(TERRAINS));
    expect(sorted(FORGED_VALUES.monsterThreat)).toEqual(sorted(MONSTER_THREAT_TIERS));
    expect(sorted(FORGED_VALUES.prosperity)).toEqual(sorted(PROSPERITY_TIERS));
    expect(sorted(FORGED_VALUES.neighbour_relationship_type)).toEqual(sorted(RELATIONSHIP_TYPES.map((t) => t.id)));
    expect(FORGED_VALUES.relationship_type).toBe(FORGED_VALUES.neighbour_relationship_type);
    expect(FORGED_VALUES.neighbour_tier).toBe(FORGED_VALUES.tier);
    expect(sorted(FORGED_VALUES.magicLevel)).toEqual(sorted(Array.from({ length: 101 }, (_, n) => getMagicLevel(n))));
    const routes = /const ROUTE_CHOICES=list\((\[.*\])\);/.exec(read('src/components/ConfigurationPanel.jsx'))?.[1] ?? '';
    expect(sorted(FORGED_VALUES.age)).toEqual(sorted([0, 1, 50, 200, 500].map(ageBand)));
    expect(sorted(FORGED_VALUES.content)).toEqual(sorted([...Object.keys(GENERATION_CONTENT_PROFILES), 'custom']));
    expect(sorted(['random_trade', ...FORGED_VALUES.tradeRouteAccess])).toEqual(sorted([...routes.matchAll(/\['([a-z_]+)','/g)].map((m) => m[1])));
  });

  test('the totals hold the same lists', () => {
    /** @type {Record<string, string>} */
    const fields = { size: 'tier', culture: 'culture', terrain: 'terrainType', trade_route: 'tradeRouteAccess', magic: 'magicLevel', monsters: 'monsterThreat', prosperity: 'prosperity',
      age: 'age', content: 'content', neighbour: 'neighbour', resources: 'resources' };
    for (const [field, prop] of Object.entries(fields)) expect(held(field), field).toEqual(sorted(FORGED_VALUES[prop].map(slug)));
    for (const [field, codes] of Object.entries(BALANCE_VALUES)) expect(held(field), field).toEqual(sorted(codes));
    // the rows of 'balance' read the same fields, in the same order, each by its own list
    expect([...SQL.matchAll(/\('([a-z_]+)', public\.usage_value\('([a-z_]+)', m\.props ->> '([a-z_]+)'\)\)/g)].map((m) => [m[1], m[2], m[3]])).toEqual(Object.keys(BALANCE_VALUES).map((f) => [f, f, f]));
    expect(SQL).toContain(`p.props ->> 'moment' in (${BALANCE_MOMENTS.map((m) => `'${m}'`).join(', ')})`);
    expect(held('population')).toEqual(sorted([1, 100, 500, 2000, 10000].map(populationBand)));
    const axes = ['Military', 'Economy', 'Religion', 'Magic', 'Criminal'];
    expect(held('priorities')).toEqual(sorted([configArchetype({}), ...axes.map((axis) => configArchetype(Object.fromEntries(axes.map((a) => [`priority${a}`, a === axis ? 95 : 10]))))].map(slug)));
    expect(held('crisis')).toEqual(sorted(['none', ...CRISIS_KINDS]));
    // a combination is written and read in one order, the one of CHOSEN_FIELDS
    const order = [...SQL.matchAll(/unnest\(array\[((?:'[a-z_]+'(?:, )?){12})\]\)/g)].map((m) => m[1].match(/[a-z_]+/g));
    expect(order).toEqual([[...CHOSEN_FIELDS], [...CHOSEN_FIELDS]]);
    expect([...SQL.matchAll(/\((\d+), '([a-z_]+)', p(?:\.|ublic\.usage_value\()/g)].map((m) => [Number(m[1]), m[2]])).toEqual(CHOSEN_FIELDS.map((field, i) => [i + 1, field]));
  });

  test('the admin call lets through the same fields, sizes and cultures, and no other', () => {
    const edge = read('supabase/functions/admin-actions/index.ts');
    const names = (/** @type {string} */ list) => new RegExp(`const ${list}[^[]*\\[([^\\]]*)\\]`).exec(edge)?.[1].match(/[a-z_]+/g);
    expect(names('USAGE_FIELDS')).toEqual([...CHOSEN_FIELDS]);
    expect(names('USAGE_SIZES')).toEqual([...FORGED_VALUES.tier]);
    expect(names('USAGE_CULTURES')).toEqual([...FORGED_VALUES.culture]);
    expect(sorted(names('USAGE_CRISES'))).toEqual(sorted(['none', ...CRISIS_KINDS, 'several']));
    expect(names('USAGE_MOMENTS')).toEqual([...BALANCE_MOMENTS]);
  });

  test('every code of the five events passes for a code in the totals', () => {
    expect(SQL).toContain("~ '^[a-z0-9][a-z0-9_]{0,39}$' and r.code !~ '[0-9a-f]{12}'");
    const codes = [...Object.entries(USAGE_CODES.tools).flatMap(([code, t]) => [code, ...Object.keys(t.acts), ...Object.keys(t.parts || {})]),
      ...Object.entries(USAGE_CODES.actions).flatMap(([code, a]) => [code, ...Object.keys(a.reasons)]), ...Object.keys(USAGE_CODES.pages), ...Object.keys(USAGE_CODES.speeds), ...Object.keys(USAGE_CODES.surfaces)];
    expect(codes.length).toBeGreaterThan(100);
    expect(codes.filter((c) => !/^[a-z0-9][a-z0-9_]{0,39}$/.test(c) || /[0-9a-f]{12}/.test(c))).toEqual([]);
  });

  test('a value outside its list is said as other, and nothing else is touched', () => {
    const said = { tier: 'town', culture: 'norse', terrainType: 'Lady Mirelle Wood', tradeRouteAccess: 'Mirelles Way', monsterThreat: 'Lord Vane', magicLevel: undefined, prosperity: 'Moderate', npc_count: 12 };
    expect(withKnownValues(said)).toEqual({ ...said, terrainType: 'other', tradeRouteAccess: 'other', monsterThreat: 'other' });
    expect(said.terrainType).toBe('Lady Mirelle Wood');
  });

  describe('which fields were chosen', () => {
    const sent = (/** @type {Record<string, any>} */ more = {}) => ({ ...DEFAULT_CONFIG, ...more });

    test('the form as it first stands has none, also with no settings at all', () => {
      expect(chosenFields(sent(), { size: 'random', rolledSliders: null })).toEqual([]);
      expect(chosenFields(sent({ _randomizePriorities: true, priorityMagic: 80 }), { size: 'random', rolledSliders: true })).toEqual([]);
      expect(chosenFields(null)).toEqual([]);
    });

    test('each field by itself, set by hand', () => {
      /** @type {Record<string, [Record<string, any>, Record<string, any>]>} */
      const by = {
        size: [{}, { size: 'custom' }], culture: [{ culture: 'norse' }, {}], terrain: [{ terrainOverride: 'hills' }, {}], trade_route: [{ tradeRouteAccess: 'port' }, {}],
        crisis: [{ selectedStressesRandom: false }, {}], monsters: [{ monsterThreat: 'plagued' }, {}], magic: [{ magicExists: false, priorityMagic: 0 }, {}],
        priorities: [{}, { rolledSliders: false }], age: [{ settlementAgeMode: 'new' }, {}], content: [{ contentProfile: 'grim' }, {}],
        neighbour: [{ _importedNeighbor: { name: 'Harrow' } }, {}], resources: [{ nearbyResourcesRandom: false }, {}],
      };
      expect(Object.keys(by)).toEqual([...CHOSEN_FIELDS]);
      for (const [field, [more, asked]] of Object.entries(by)) expect(chosenFields(sent(more), { size: 'random', rolledSliders: null, ...asked }), field).toEqual([field]);
      expect(chosenFields(sent(Object.assign({}, ...Object.values(by).map(([more]) => more))), { size: 'village', rolledSliders: false })).toEqual([...CHOSEN_FIELDS]);
    });

    test('a moved slider is a choice of priorities; the word of the form for chance is none', () => {
      expect(chosenFields(sent({ priorityMilitary: 90 }), { size: 'random', rolledSliders: null })).toEqual(['priorities']);
      expect(chosenFields(sent({ terrainOverride: 'auto', settlementAgeMode: 'auto', culture: 'random_culture' }), { size: 'random' })).toEqual([]);
    });

    test('a signed-out visitor chose nothing, no settlement is called a sample, and rolled traits are nobody\'s choice', () => {
      const settings = sent({ settType: 'town', culture: 'norse' });
      const asked = { size: 'town', rolledSliders: null, free: true };
      expect(saidOfChoices({ history: { age: 120 } }, settings, asked)).toEqual({ age: '50_to_199', content: 'grounded', neighbour: 'no', resources: 'left', chosen: ['size', 'culture'] });
      expect(saidOfChoices({}, settings, { ...asked, free: false }).chosen).toEqual([]);
      // RE-AIMED 2026-12-25 (SAMPLE WORDS I8): was { sample: true } for a visit's own forge; there is none any more, so the word moves nothing.
      expect(saidOfChoices({}, settings, { ...asked, sample: true })).toEqual(saidOfChoices({}, settings, asked));
      expect(saidOfChoices({}, { ...settings, tradeRouteAccess: 'port' }, { ...asked, traits: true }).chosen).toEqual(['trade_route']);
      expect(saidOfChoices({}, sent({ contentProfile: 'Lady Mirelle' }), asked).content).toBe('other');
    });
  });
});
