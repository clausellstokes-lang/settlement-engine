/** @vitest-environment jsdom */
/**
 * routeTerrainForm.test.jsx: THE FORM OFFERS WHAT THE SETTLEMENT WILL HAVE (PORTS 1, 2026-12-22). On Port, River and
 * Mountain pass, with the Terrain on "From the trade route", the terrain's own resources are offered without the note
 * "Only available in ... terrain"; with Random on, a resource the route or the terrain rules out stands dim, its note
 * the reason itself (the land it needs, or "Not available on this trade route"), and no longer "May be chosen at random". A route left to chance rules nothing
 * out: the draw may land on any route and any land.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NearbyResourcesPanel } from '../../src/components/ConfigurationPanel.jsx';
import { RESOURCE_DATA } from '../../src/data/resourceData.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { getCompatibleResources, getResourceTerrain } from '../../src/generators/terrainHelpers.js';

afterEach(cleanup);
/** The reasons a chip may give. */
const RULED_OUT = /^(?:Only available in .+ terrain|Only available at a crossroads|Not available on this trade route)$/;
const CHANCE = 'May be chosen at random';
// RE-AIMED 2026-12-22 (RUN 2, row 318): a chip prints the resource's own name, no longer its key with spaces
const chip = (key) => screen.getAllByRole('button').find((b) => b.textContent === resourceDisplayName(key));
const draw = (config, updateConfig = vi.fn()) => { render(<NearbyResourcesPanel config={config} updateConfig={updateConfig} />); return updateConfig; };
const OWN = [['port', ['fishing_grounds', 'salt_flats', 'deep_harbour', 'shipbuilding_timber']],
  ['river', ['river_mills', 'river_clay', 'fertile_floodplain', 'river_fish']],
  ['mountain_pass', ['alpine_pasture', 'mountain_timber', 'hot_springs_mineral', 'defended_pass']]];

describe('the list offers what the settlement will have', () => {
  it.each(OWN)('%s, by hand: its own land\'s resources are offered', (route, keys) => {
    draw({ tradeRouteAccess: route, terrainOverride: 'auto', nearbyResourcesRandom: false, nearbyResources: [] });
    for (const key of keys) expect(chip(key)?.getAttribute('title'), key).toBe('Not included');
    expect(chip('date_palms')?.getAttribute('title'), 'another land\'s stays ruled out').toBe('Only available in desert terrain');
  });

  it.each(OWN)('%s: Random switched off includes them', (route, keys) => {
    const updateConfig = draw({ tradeRouteAccess: route });
    fireEvent.click(screen.getByRole('button', { name: 'Random' }));
    expect(updateConfig.mock.calls[0][0].nearbyResources).toEqual(expect.arrayContaining(keys));
  });

  it.each([...OWN.map(([route]) => [route]), ['road'], ['crossroads'], ['isolated']])('%s, Random on: a note is the roll\'s own answer', (route) => {
    draw({ tradeRouteAccess: route, terrainOverride: 'auto', nearbyResourcesRandom: true });
    const rows = getCompatibleResources(route, getResourceTerrain(route));
    expect(new Set(rows.map((row) => row.offered)).size, 'anchored: some offered, some not').toBe(2);
    for (const row of rows) {
      const button = chip(row.key);
      expect(button?.getAttribute('title'), row.key).toBe(row.offered ? CHANCE : row.incompatibleReason);
      if (!row.offered) expect(button?.getAttribute('title'), row.key).toMatch(RULED_OUT);
      expect(Number(button?.style.opacity) < 1, `${row.key} dim`).toBe(!row.offered);
      expect(button?.hasAttribute('disabled')).toBe(true);
    }
  });

  it('a route left to chance rules nothing out; a chosen terrain still does', () => {
    draw({ tradeRouteAccess: 'random_trade', nearbyResourcesRandom: true });
    for (const key of Object.keys(RESOURCE_DATA)) expect(chip(key)?.getAttribute('title'), key).toBe(CHANCE);
    cleanup();
    draw({ tradeRouteAccess: 'random_trade', terrainOverride: 'mountain', nearbyResourcesRandom: true });
    for (const key of ['date_palms', 'fishing_grounds', 'river_fish']) expect(chip(key)?.getAttribute('title'), key).toMatch(/^Only available in /);
    for (const key of ['mountain_timber', 'defended_pass', 'crossroads_position']) expect(chip(key)?.getAttribute('title'), key).toBe(CHANCE);
  });
});
