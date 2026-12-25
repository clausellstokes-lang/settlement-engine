/**
 * ownRoute.test.js: a house has lost its road or its water exactly where the page that adds a house says that its row refuses the route
 * (`institutionFit.js`): over every name of the catalogue, every size, every route and the lands a row names.
 */
import { describe, expect, test } from 'vitest';
import { INSTITUTION_TIERS } from '../../../src/data/institutionalCatalog.js';
import { ownRouteGone } from '../../../src/domain/institutions/ownRoute.js';
import { institutionFit } from '../../../src/domain/townEdit/institutionFit.js';
import { allInstitutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';

const ROUTES = ['road', 'crossroads', 'river', 'port', 'mountain_pass', 'isolated'];
const LANDS = ['plains', 'riverside', 'coastal'];
const NAMES = allInstitutionSizes().map((s) => s.name);
const town = (/** @type {string} */ tier, /** @type {string} */ route, /** @type {string} */ land, /** @type {any[]} */ institutions = []) => ({ tier, population: 5000, config: { tradeRouteAccess: route, terrainType: land, nearbyResources: [] }, institutions });
const refused = (/** @type {any} */ s, /** @type {string} */ name) => institutionFit(s, name).reasons.some((r) => r.code === 'route-needed' || r.code === 'route-forbidden');

describe('a house whose own road or water is gone', () => {
  test('is one whose row refuses today\'s route, by the rule of the page that adds a house', () => {
    /** @type {string[]} */ const apart = [];
    let gone = 0;
    for (const tier of INSTITUTION_TIERS) for (const route of ROUTES) for (const land of LANDS) {
      const s = town(tier, route, land);
      for (const name of NAMES) { const lost = ownRouteGone(s, name); if (lost) gone += 1; if (lost !== refused(s, name)) apart.push(`${tier} ${route} ${land} ${name}`); }
    }
    expect(gone).toBeGreaterThan(100);
    expect(apart).toEqual([]);
  });
  test('an airship keeps the docks at work; a maker\'s house and a place that names no route have lost nothing', () => {
    const airship = [{ name: 'Airship docking (high magic)' }];
    expect([ownRouteGone(town('city', 'road', 'plains'), 'Docks/port facilities'), ownRouteGone(town('city', 'road', 'plains', airship), 'Docks/port facilities')]).toEqual([true, false]);
    expect(ownRouteGone(town('town', 'isolated', 'plains'), 'Coaching inn')).toBe(true);
    expect([ownRouteGone(town('town', 'isolated', 'plains'), 'The Lantern House'), ownRouteGone({ tier: 'town', config: {} }, 'Coaching inn'), ownRouteGone(null, 'Coaching inn'), ownRouteGone(town('town', 'random_trade', 'plains'), 'Coaching inn')]).toEqual([false, false, false, false]);
  });
});
