/**
 * tests/domain/townEdit/placeChange2.test.js: A CHANGED PLACE ON A THIRD OF THE SETTLEMENTS (the owner's orders 98 and 99 of 2026-12-24; domain/townEdit/placeChange.js).
 */
import { describe, expect, it } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { landOf, newFindings, placeChanges, placeTowns, wire } from './placeTowns.js';
import { popToTier } from '../../../src/data/constants.js';
import { resourcesOfLand } from '../../../src/domain/townEdit/placeFit.js';

const PART = 1;
const cases = placeTowns(PART, 3).flatMap((town, i) => Object.entries(placeChanges(town.settlement, i * 3 + PART)).map(([name, change]) => ({ label: `${town.label}: ${name}`, town, change })));
const names = (rows, key) => rows.map((row) => row[key]);

describe('a changed place, on every size and land', () => {
  it.each(cases)('$label', ({ town, change }) => {
    const result = applyTownChange(town.save, { kind: 'change-place', ...change });
    expect(result.ok, JSON.stringify(result.detail ?? result.code)).toBe(true);
    const [before, after] = [town.settlement, wire(result.town.settlement)];
    // R1: every difference is listed
    expect(unlistedDifferences(before, after, result.delta)).toEqual([]);
    // the settings hold what was chosen, where a birth puts it, and the size follows the population
    const c = after.config;
    expect([after.population, after.tier, c.tier]).toEqual(change.population ? [change.population, popToTier(change.population), popToTier(change.population)] : [before.population, before.tier, before.config.tier]);
    if (change.population) expect([c.settType, c.population, after._config.settType, after._config.population]).toEqual(['custom', change.population, 'custom', change.population]);
    if (change.terrain) expect([c.terrainType, c.terrainOverride, after._config.terrainOverride]).toEqual([change.terrain, change.terrain, change.terrain]);
    if (change.route) expect([c.tradeRouteAccess, c._routeIntent, after._config.tradeRouteAccess]).toEqual([change.route, 'explicit', change.route]);
    if (change.threat) expect([c.monsterThreat, after._config.monsterThreat]).toEqual([change.threat, change.threat]);
    // the institutions, the people, the crises and the past are the same rows
    expect(names(after.institutions, 'name')).toEqual(names(before.institutions, 'name'));
    expect(after.npcs.map((p) => [p.id, p.name, p.role, p.age ?? null])).toEqual(before.npcs.map((p) => [p.id, p.name, p.role, p.age ?? null]));
    expect((after.stress ?? []).map?.((s) => s.type)).toEqual((before.stress ?? []).map?.((s) => s.type));
    expect(after.history.historicalEvents).toEqual(before.history.historicalEvents);
    expect(after.history.founding).toEqual(before.history.founding);
    expect(after.powerStructure.seat?.name).toBe(before.powerStructure.seat?.name);
    // the resources: letter for letter, or none that the new land refuses
    if (change.resources === 'land') {
      const land = resourcesOfLand(c.terrainType, c.tradeRouteAccess);
      expect(c.nearbyResources.filter((key) => !land.has(key))).toEqual([]);
    } else expect(landOf(after)).toEqual(landOf(before));
    // no line of the record says what the site's own reading finds false, but the watch over an open settlement under constant attack (as at a birth)
    expect(newFindings(before, after)).toEqual([]);
  });
});
