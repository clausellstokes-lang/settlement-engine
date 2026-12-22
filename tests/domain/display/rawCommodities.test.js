/**
 * tests/domain/display/rawCommodities.test.js: THE RAW COMMODITIES (the owner's word of 06:06 UTC on 2026-12-22: "Fishing grounds and
 * river fisheries are both resources and commodities ... commodities should be called raw commodities"). The list names what comes out of
 * the land: no ground a second time, no access, nothing a house has made of it.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { commoditiesListed, RAW_COMMODITY_OF } from '../../../src/domain/display/commoditiesShown.js';
import { RESOURCE_DISPLAY_LABELS } from '../../../src/domain/display/resourceDisplayName.js';
import { RESOURCE_DATA } from '../../../src/data/resourceData.js';

/** A record whose land has these grounds, as `resolveNearbyCommodities` stores it. @param {string[]} grounds */
const landOf = (grounds) => ({ resourceAnalysis: { availableResources: [...new Set(grounds.flatMap((g) => [g, ...(/** @type {any} */ (RESOURCE_DATA)[g].commodities || [])]))] } });
/** @param {string[]} grounds */
const listed = (grounds) => commoditiesListed(landOf(grounds)).map((c) => c.label);

describe('raw commodities', () => {
  it('a port lists its fish, salt and timber, and neither its grounds nor its harbour\'s access', () => {
    expect(listed(['fishing_grounds', 'deep_harbour', 'shipbuilding_timber', 'ancient_ruins'])).toEqual(['fish', 'salt', 'timber']);
  });

  it('no ground on its own ever names itself a second time, and no list holds an access or a worked good', () => {
    const grounds = new Set(Object.values(RESOURCE_DISPLAY_LABELS).map((l) => l.toLowerCase()));
    for (const g of Object.keys(RESOURCE_DATA)) {
      for (const label of listed([g])) {
        expect(grounds.has(label), `${g}: ${label}`).toBe(false);
        expect(['trade access', 'maritime access', 'water', 'luxury', 'flour', 'metalwork', 'pottery', 'processed textiles', 'glass'], g).not.toContain(label); // anchored: a literal list written here, held against each label the ground lists
      }
    }
  });

  it('the model\'s "luxury" prints by the ground it comes out of', () => {
    expect(listed(['precious_metals'])).toEqual(['precious metals']);
    expect(listed(['gemstone_deposits'])).toEqual(['gemstones']);
    expect(listed(['precious_metals', 'gemstone_deposits', 'iron_deposits'])).toEqual(['precious metals', 'gemstones', 'iron']);
    expect(listed(['glass_sand'])).toEqual(['sand']);
  });

  it('every good a ground can give is answered for: its raw name, or none', () => {
    const goods = new Set(Object.values(RESOURCE_DATA).flatMap((m) => /** @type {any} */ (m).commodities || []).map((c) => String(c).toLowerCase().replace(/_/g, ' ')));
    goods.delete('luxury');
    expect([...goods].filter((g) => !Object.hasOwn(RAW_COMMODITY_OF, g))).toEqual([]);
  });

  it('a town whose land gives nothing raw has no list', () => {
    expect(listed(['crossroads_position', 'defended_pass', 'hot_springs'])).toEqual([]);
  });

  it('the page calls it "Raw commodities"', () => {
    const tab = readFileSync(new URL('../../../src/components/new/tabs/ResourcesTab.jsx', import.meta.url), 'utf8');
    expect(tab).toContain('label="Raw commodities"');
    expect(tab).not.toContain('Commodities available'); // anchored: the same source is found to hold label="Raw commodities" on the line above
  });
});
