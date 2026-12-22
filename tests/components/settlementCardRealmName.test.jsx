/**
 * @vitest-environment jsdom
 *
 * settlementCardRealmName.test.jsx — the Library card's "name · world" line prints a
 * stored default realm name plain (point 129, ruling 129-S7).
 *
 * A member town's card names its realm after the name. A realm saved before the
 * default became plain keeps its old stored default; the card asks realmNameOf, so the
 * line reads "Instant Realm". A name a DM typed prints as typed.
 */

import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

// The card reads campaign actions during render; production renders it only behind the
// runtime preload (see settlementCardSignals.test.jsx), so the test satisfies the same gate.
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(cleanup);

const TOKEN = 'k3x9q2m1ab';
const baseProps = {
  allModifiers: new Map(),
  onView: vi.fn(),
  deleteId: null,
  setDeleteId: vi.fn(),
  deleteConfirmed: vi.fn(),
  addToCampaign: vi.fn(),
  removeFromCampaign: vi.fn(),
  onCanonize: vi.fn(),
};
const memberSave = {
  id: 's-member', name: 'Greenhollow', tier: 'town', timestamp: Date.now(),
  campaignState: { phase: 'draft' },
  settlement: {
    economicState: { prosperity: 'Comfortable' },
    config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] },
  },
};

/** The text after the name on the card's name line: the world's name, no mark before it (MEND 1 (J)). */
function worldLine(container) {
  const heading = container.querySelector('h3');
  expect(heading?.textContent, 'anchor: the card rendered its name heading').toBe('Greenhollow');
  const world = heading.nextElementSibling;
  expect(world, 'anchor: a member town prints its world after the name').toBeTruthy();
  return world.textContent;
}

describe('SettlementCard — the "name · world" line', () => {
  it('a member town of a realm with a stored default prints the plain realm name', () => {
    const campaigns = [{ id: 'c-old', name: `Instant Realm ${TOKEN}`, instantWorld: { seed: TOKEN }, settlementIds: ['s-member'] }];
    const { container } = render(
      <SettlementCard s={memberSave} {...baseProps} campaigns={campaigns} currentCampaignId="c-old" />,
    );
    expect(worldLine(container)).toBe('Instant Realm');
    expect(container.textContent.includes(TOKEN)).toBe(false);
  });

  it('a realm name the DM typed prints as typed', () => {
    const campaigns = [{ id: 'c-typed', name: 'The Shattered Coast', instantWorld: { seed: TOKEN }, settlementIds: ['s-member'] }];
    const { container } = render(
      <SettlementCard s={memberSave} {...baseProps} campaigns={campaigns} currentCampaignId="c-typed" />,
    );
    expect(worldLine(container)).toBe('The Shattered Coast');
  });
});
