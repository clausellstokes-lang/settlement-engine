/** @vitest-environment jsdom */
/**
 * defenseRuinListedNowhere.test.jsx: A RUINED HOUSE IS LISTED BY NEITHER THE PAGE NOR THE PRINT. The Defence page's force
 * entries read the same groups the print reads (`defenseDisplay.js :: deriveArmedForces`), which leave a ruin out.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

describe('the Defence page lists no ruined house', () => {
  test('a wall thrown down leaves the fortifications, as in print', () => {
    const town = generateSettlementPipeline({ settType: 'city' }, null, { seed: 'ruin-1', customContent: {} });
    const wall = town.defenseProfile.institutions.walls[0];
    expect(wall?.name, 'anchored: the town holds a wall').toBeTruthy();
    const name = wall.name;
    const standing = render(<DefenseTab settlement={town} />).container.textContent || '';
    expect(standing.toLowerCase()).toContain(String(name).toLowerCase());
    cleanup();
    const ruined = { ...town, institutions: town.institutions.map((i) => (i.name === name ? { ...i, status: 'ruined', _worldPulseInactive: true } : i)) };
    const after = render(<DefenseTab settlement={ruined} />).container.textContent || '';
    expect(after.toLowerCase()).not.toContain(String(name).toLowerCase()); // anchored: the same page names it while it stands, asserted above
  });
});
