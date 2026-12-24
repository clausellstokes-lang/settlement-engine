/**
 * formName.test.js: THE NAME THE FORGE FORM DRAWS (the owner, 00:01 UTC on 2026-12-22). By the forge's own maker, of the
 * chosen tradition; a tradition left to chance is drawn silently and the forge then rolls that very one, the record saying of
 * it what it says today; the name reaches the settlement letter for letter; nobody is from the very settlement.
 */
import { describe, expect, test } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { drawFormName, traditionRolled } from '../../src/lib/formName.js';
import { NAMING_DATA } from '../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../src/data/people/nameFormRows.js';
import { joinTownHalves } from '../../src/data/people/townNameJoin.js';
import { CHOSEN_CULTURES } from '../../src/domain/worldFactOptions.js';
import { CULTURE_PROFILE_KEYS } from '../../src/domain/cultureProfiles.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { originPlacesOf, townBlockOf, townNameYielding } from '../../src/generators/people/nameMaker.js';
import { runPipeline } from '../../src/generators/pipeline.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { createConfigSlice, DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';

const LIMIT = 25;

/** The forge's own first step, run for the tradition it rolls. */
function rolledByTheForge(config, seed) {
  let culture = null;
  const enough = new Error('the first step is all that is read');
  try {
    runPipeline({ config, importedNeighbour: null, _seed: seed, _traceClock: 0 }, createPRNG(seed), { onStep: (step, _ctx, patch) => { expect(step).toBe("resolveConfig"); culture = patch.culture; throw enough; } });
  } catch (e) { if (e !== enough) throw e; }
  return culture;
}

describe('the seed carries a tradition left to chance', () => {
  test('the tradition read from the seed is the one the forge\'s first step rolls, whatever else is chosen', () => {
    let n = 0;
    for (const settType of ['random', 'custom', 'village', 'metropolis'])
      for (const tradeRouteAccess of ['random_trade', 'port'])
        for (const terrainOverride of [undefined, 'auto', 'desert'])
          for (const monsterThreat of ['random_threat', 'plagued'])
            for (const _randomizePriorities of [true, false])
              for (const s of ['a', 'b', 'c', 'd']) {
                const config = { ...DEFAULT_CONFIG, settType, tradeRouteAccess, monsterThreat, _randomizePriorities, ...(terrainOverride ? { terrainOverride } : {}) };
                const seed = `${s}-${n}`;
                expect(traditionRolled(config, seed), JSON.stringify([settType, tradeRouteAccess, terrainOverride, monsterThreat, _randomizePriorities, seed])).toBe(rolledByTheForge(config, seed));
                n += 1;
              }
    expect(n).toBe(384);
  });

  test('a tradition of more than one people: the name is of one people alone, and the seed names the town\'s people by it', () => {
    for (const culture of ['slavic', 'mesoamerican', 'west_african']) {
      const seen = new Set();
      for (let i = 0; i < 60 && seen.size < 2; i += 1) seen.add(townBlockOf(culture, `people-${i}`));
      expect(seen.size, `${culture}: both peoples are met`).toBe(2);
      const row = NAME_FORM_ROWS[culture];
      const tags = (row.blocks ? Object.values(row.blocks)[0].pools : row.pools).townHalves;
      const { settlementPrefixes: pre, settlementSuffixes: suf } = NAMING_DATA[culture];
      for (const birth of ['people-0', 'people-1', 'people-2', 'people-3', 'people-4', 'people-5']) {
        const people = townBlockOf(culture, birth);
        const own = (h) => !tags[h] || tags[h] === people;
        const of = new Set(pre.filter(own).flatMap((a) => suf.filter(own).map((b) => joinTownHalves(a, b))));
        for (let k = 0; k < 40; k += 1) expect(of.has(townNameYielding(pre, suf, (k * 7) % pre.length, (k * 11) % suf.length, culture, null, undefined, birth))).toBe(true);
      }
    }
  });
});

describe('no drawn name is longer than its line', () => {
  test(`every name every tradition can make stands in ${LIMIT} letters, with nothing at its ends for the forge to trim`, () => {
    const all = Object.keys(NAMING_DATA);
    expect(CULTURE_PROFILE_KEYS.filter((k) => !all.includes(k)), 'every tradition on the form has its lists').toEqual([]);
    const long = [];
    for (const k of all) {
      const { settlementPrefixes: pre, settlementSuffixes: suf } = NAMING_DATA[k];
      for (let i = 0; i < pre.length; i += 1) for (let j = 0; j < suf.length; j += 1) {
        const name = townNameYielding(pre, suf, i, j, k, null);
        if (name.length > LIMIT || name !== name.trim() || !name) long.push(name);
      }
    }
    expect(long).toEqual([]);
    // Mixed joins the first half of one tradition with the second of another
    const blended = all.filter((k) => NAMING_DATA[k].blend !== false);
    const longest = (key) => Math.max(...blended.flatMap((k) => NAMING_DATA[k][key].map((w) => w.length)));
    expect(longest('settlementPrefixes') + longest('settlementSuffixes')).toBeLessThanOrEqual(LIMIT);
  });

  test('never the same name twice running', () => {
    for (const culture of ['random_culture', 'greek', 'east_african', 'mixed']) {
      let last = '';
      for (let i = 0; i < 40; i += 1) { const { text } = drawFormName(culture, last); expect(text).toBeTruthy(); expect(text).not.toBe(last); last = text; }
    }
  });
});

describe('the name on the page is the settlement\'s', () => {
  const store = (config) => create(immer((...a) => ({
    auth: { user: { id: 'maker' }, tier: 'free', loading: false },
    institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {},
    importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {},
    isTierAllowed: () => true, canCustomizePreGeneration: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
    ...createConfigSlice(...a), ...createSettlementSlice(...a), config: { ...DEFAULT_CONFIG, settType: 'village', ...config },
  })));
  /** The keys of a record, a list's rows read as one. */
  const shape = (v, at = '', out = new Set()) => {
    if (Array.isArray(v)) v.forEach((x) => shape(x, `${at}[]`, out));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.add(`${at}.${k}`); shape(x, `${at}.${k}`, out); }
    return out;
  };

  test('letter for letter, its people of the tradition it was drawn from; the record still says the tradition was left to chance', async () => {
    // the traditions a name can be of, by the lists. RE-AIMED 2026-12-23 (RUN 25, d4c98b156a: a culture left to chance is any of the thirteen, was
    // the eleven): every tradition a maker may choose, a name of its lists for either of its peoples
    const names = new Map();
    for (const k of CHOSEN_CULTURES) names.set(k, new Set([null, 'people-0', 'people-1', 'people-2', 'people-3', 'people-4', 'people-5'].flatMap((birth) => NAMING_DATA[k].settlementPrefixes.flatMap((_, i) => NAMING_DATA[k].settlementSuffixes.map((__, j) => townNameYielding(NAMING_DATA[k].settlementPrefixes, NAMING_DATA[k].settlementSuffixes, i, j, k, null, undefined, birth ?? undefined))))));
    for (let i = 0; i < 6; i += 1) {
      const s = store({});
      const formName = drawFormName('random_culture');
      const town = await s.getState().generateSettlement(undefined, { form: true, formName });
      expect(town.name).toBe(formName.text);
      expect(names.get(town.config.culture).has(formName.text), `${formName.text} is a ${town.config.culture} name`).toBe(true);
      expect(town._config.culture).toBe('random_culture');
      expect(s.getState().config, 'the form\'s own config is untouched').toEqual({ ...DEFAULT_CONFIG, settType: 'village' });
      // the same town with the same name typed: the same keys and the same values, so nothing says which it was
      const typed = await store({ customName: formName.text }).getState().generateSettlement(town._seed, { form: true });
      expect([...shape(typed)].sort()).toEqual([...shape(town)].sort());
      expect(typed._config).toEqual(town._config);
    }
  });

  test('a typed name is the maker\'s: a drawn one handed beside it is not read', async () => {
    const town = await store({ customName: 'Ashford' }).getState().generateSettlement(undefined, { form: true, formName: drawFormName('greek') });
    expect(town.name).toBe('Ashford');
  });
});

describe('nobody is from the very settlement whose name was held first', () => {
  test('the one person whose place is the town\'s takes another place of the same rule; everyone else stands', async () => {
    await loadGenerationLawPayloads();
    const config = { ...DEFAULT_CONFIG, culture: 'greek', settType: 'town' };
    const seed = 'rate-16';
    const people = (customName) => generateSettlementPipeline({ ...config, customName }, null, { seed }).npcs.map((p) => p.name);
    const before = people('Elsewhere');
    const home = before.find((n) => / of Panporthmos$/.test(n));
    expect(home, 'the case stands: a person said to be of Panporthmos').toBeTruthy();
    const after = people('Panporthmos');
    const moved = after.filter((n, i) => n !== before[i]);
    expect(moved.length).toBe(1);
    expect(moved[0]).toMatch(/^\S+ of \S+$/);
    expect(originPlacesOf('greek', after.map((name) => ({ name }))).has('panporthmos')).toBe(false);
  });
});
