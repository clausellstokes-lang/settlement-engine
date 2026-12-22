/**
 * houseWork.test.js: the goods that need a house and its kind of defence (LINKS 2, point B; the chair's ruling of 04:06 UTC on
 * 2026-12-22), the two facts the small page of a house alone printed that its entry says now.
 */
import { readFileSync } from 'node:fs';
import { describe, test, expect } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { defenceKindOf, goodsNeeding } from '../../../src/domain/display/houseWork.js';

const city = generateSettlementPipeline({ settType: 'city', terrain: 'river', tradeRouteAccess: 'road' }, null, { seed: 'inst-profile-city', customContent: {} });

describe('goodsNeeding', () => {
  test('the goods of the settlement\'s own size alone, in the printed spelling, A to Z', () => {
    const metal = { name: 'Specialized metalworkers' };
    expect(goodsNeeding(metal, { tier: 'city' })).toEqual(['Advanced weapons and armour', 'Fine metalwork and jewellery']);
    expect(goodsNeeding(metal, { tier: 'metropolis' })).toEqual(['Master-crafted weapons']);
    expect(goodsNeeding(metal, { tier: 'village' })).toEqual([]);
    expect(goodsNeeding({ name: 'Craft guilds (30-80)' }, { tier: 'city' })).toEqual(['Books and manuscripts', 'Dyed cloth', 'Fine textiles', 'Specialized guild crafts']);
  });
  test('none where there is none', () => {
    expect(goodsNeeding({ name: 'The Broken Wheel Meetinghouse' }, city)).toEqual([]);
    expect(goodsNeeding(null, city)).toEqual([]);
    expect(goodsNeeding({ name: 'Mill' }, null)).toEqual([]);
  });
});

describe('defenceKindOf', () => {
  test('every house of the defence record has its kind, and no other house has one', () => {
    const names = new Set(Object.values(city.defenseProfile.institutions).filter(Array.isArray).flat().map((i) => i?.name).filter(Boolean));
    expect(names.size).toBeGreaterThan(2);
    for (const inst of city.institutions) expect(!!defenceKindOf(inst, city), inst.name).toBe(names.has(inst.name));
  });
  test('each kind is a head the Defence page prints, letter for letter', () => {
    const page = readFileSync('src/components/new/tabs/DefenseTab.jsx', 'utf8');
    // RE-AIMED (merge B): the five heads of arms are the labels of the one list the page sorts and prints (LISTS 2, Part 11).
    const groups = page.slice(page.indexOf('const forceGroups = orderByName(['), page.indexOf('], (g) => g.label);'));
    const heads = [...groups.matchAll(/\{ label: '([^']+)'/g)].map((m) => m[1]);
    expect(page).toContain('<GroupLabel>{label}</GroupLabel>');
    const buckets = { walls: 'Fortifications', garrison: 'Standing forces', militia: 'Standing forces', watch: 'Standing forces', mercenary: 'Contracted forces', charter: 'Monster response', magicDef: 'Arcane defence' };
    for (const [bucket, word] of Object.entries(buckets)) {
      expect(heads).toContain(word);
      expect(defenceKindOf({ name: 'The house' }, { defenseProfile: { institutions: { [bucket]: [{ name: 'The house' }] } } }), bucket).toBe(word);
    }
  });
});
