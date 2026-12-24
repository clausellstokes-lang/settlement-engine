/**
 * tests/domain/compendium/compendiumEngineRows.test.js: what the engine holds has its row in the Compendium, read from the engine's own
 * tables, and the figures its sentences state are those tables' own. (The institutions' rows: tests/domain/supply/institutionSupply.test.js.)
 */
import { tieKindShown } from '../../../src/domain/relationships/cardTies.js';
import { describe, expect, it } from 'vitest';
import { COMPENDIUM_DATA as CD } from '../../../src/domain/compendium/generated/compendiumData.generated.js';
import { COMPENDIUM_INDEX, entryAt, searchCompendium } from '../../../src/domain/compendium/searchIndex.js';
import { CRISES, landName, PRICES_TEXT, RESOURCES } from '../../../src/domain/compendium/sectionLists.js';
import { TIE_READINGS } from '../../../src/domain/compendium/tiesOfPeople.js';
import { crisisPriceRows, landYieldText } from '../../../src/domain/supply/crisisPrices.js';
import { goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { PRICE_STEPS, PRICE_WORDS } from '../../../src/domain/display/priceWords.js';
import { resourceDisplayName } from '../../../src/domain/display/resourceDisplayName.js';
import { powerLabelOf } from '../../../src/domain/factions/powerBands.js';
import { getCompatibleResources } from '../../../src/domain/resourceTerrainCompatibility.js';
import { PLACE_ROUTES, PLACE_TERRAINS } from '../../../src/domain/townEdit/placeFit.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { RESOURCE_DATA } from '../../../src/data/resourceData.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { TIE_SIGNS } from '../../../src/generators/people/standing.js';

const curled = (s) => s.replace(/'/g, '\u2019');
const rowOf = (key) => RESOURCES.find((r) => r.name === curled(resourceDisplayName(key)));

describe('resources', () => {
  it('each of the table has one row, with its description as the table holds it, and a landing of its own the search finds', () => {
    const keys = Object.keys(RESOURCE_DATA);
    expect(RESOURCES).toHaveLength(keys.length);
    for (const key of keys) {
      const row = rowOf(key);
      expect(row?.desc, key).toBe(curled(RESOURCE_DATA[key].desc));
      expect(entryAt(row.id)?.term, key).toBe(row.name);
      expect(searchCompendium(row.name).map((e) => e.id), key).toContain(row.id);
    }
  });
  it('its lands are those the engine offers it in, "Any" where it asks none', () => {
    const offered = new Map(Object.keys(RESOURCE_DATA).map((key) => [key, new Set()]));
    for (const land of PLACE_TERRAINS) for (const route of PLACE_ROUTES) for (const r of getCompatibleResources(route, land)) if (r.offered) offered.get(r.key).add(land);
    for (const [key, lands] of offered) {
      const said = rowOf(key).land;
      if (said === 'Any') expect(lands.size, key).toBe(PLACE_TERRAINS.length);
      else expect(said.split(', ').sort(), key).toEqual([...lands].map((id) => landName({ id })).sort());
    }
  });
  it('gives no good the table of goods doesn’t have', () => {
    const goods = new Set(Object.values(SUPPLY_GOODS).map((g) => goodNamePrinted(g.name)));
    for (const { name, gives } of RESOURCES) for (const good of gives ? gives.split(', ') : []) expect(goods.has(good), `${name}: ${good}`).toBe(true);
  });
});

describe('crises', () => {
  it('each has its row, with what the tables do to prices', () => {
    expect(CRISES.map((c) => c.id).sort()).toEqual(Object.keys(STRESS_TYPE_MAP).sort());
    expect(Object.keys(CD.crisisPrices).sort()).toEqual(Object.keys(STRESS_TYPE_MAP).sort());
    for (const { id } of CRISES) expect(CD.crisisPrices[id], id).toEqual(crisisPriceRows(id));
  });
});

describe('ties between people', () => {
  it('every kind the engine can make has a row under its printed name, and no other', () => {
    const kinds = Object.keys(STRESS_ECONOMIC_EFFECTS).sort();
    expect(Object.keys(TIE_SIGNS).sort()).toEqual(kinds);
    expect(Object.keys(TIE_READINGS).sort()).toEqual(kinds);
    expect(CD.ties.map((t) => t.id).sort()).toEqual(kinds);
    for (const { id, label, reading } of CD.ties) {
      expect(label, id).toBe(tieKindShown(STRESS_ECONOMIC_EFFECTS[id].label));
      expect(reading, id).toMatch(/^[A-Z].*\.$/);
      expect(COMPENDIUM_INDEX.filter((e) => e.tab === 'power' && e.term === label), id).toHaveLength(1);
    }
  });
});

describe('the figures a sentence states', () => {
  it('what an abundant and a depleted resource give', () => { expect(CD.landText).toBe(landYieldText()); });
  it('the words for a price, all of them in their order, and how many', () => {
    const words = PRICE_STEPS.map((s) => PRICE_WORDS[s]);
    expect(words).toHaveLength(7);
    expect(PRICES_TEXT).toContain(`There are seven words for it: ${words.slice(0, -1).join(', ')} and ${words.at(-1)}.`);
  });
  it('the shares that carry the words for a power', () => {
    const { levels } = CD.bandLadders.find((l) => l.id === 'power-strength');
    expect(levels.map((l) => l.name)).toEqual(['Dominant', 'Strong', 'Significant', 'Minor', 'Suppressed']);
    for (const { name, reading } of levels) {
      const share = Number(/(\d+)%/.exec(reading)[1]);
      if (name === 'Suppressed') { expect(powerLabelOf(share - 1)).toBe(name); expect(powerLabelOf(share)).not.toBe(name); continue; }
      expect(powerLabelOf(share)).toBe(name);
      expect(powerLabelOf(share - 1)).not.toBe(name);
    }
  });
});
