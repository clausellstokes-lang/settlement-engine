/**
 * @vitest-environment jsdom
 *
 * settlementCardRealmName.test.jsx — the Library card's "name · world" line prints a
 * stored default realm name plain (point 129, ruling 129-S7).
 *
 * A member town's card names its realm after the interpunct. A realm saved before the
 * default became plain keeps its old stored default; the card asks realmNameOf, so the
 * line reads "Instant Realm". A name a DM typed prints as typed.
 */

import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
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

// RE-AIMED (the second pass, sheet 8, row 789): the folder's head names the campaign, so a row no longer repeats it. The
// realm's name is still printed by this card in its "Move to" line, which is where point 129 is read now.
function rowAndMenu(campaigns) {
  const { container } = render(
    <SettlementCard s={memberSave} {...baseProps} campaigns={[{ id: 'c-home', name: 'Home' }, ...campaigns]} currentCampaignId="c-home" />,
  );
  const heading = container.querySelector('h3');
  expect(heading?.textContent, 'anchor: the card rendered its name heading').toBe('Greenhollow');
  expect(heading.nextElementSibling, 'no campaign beside the name').toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Greenhollow' }));
  return container;
}

describe('SettlementCard — a realm\'s name on a member town\'s row', () => {
  it('a realm with a stored default prints the plain realm name', () => {
    const container = rowAndMenu([{ id: 'c-old', name: `Instant Realm ${TOKEN}`, instantWorld: { seed: TOKEN }, settlementIds: [] }]);
    expect(screen.getByRole('button', { name: 'Move to Instant Realm' })).toBeTruthy();
    expect(container.textContent.includes(TOKEN)).toBe(false);
  });

  it('a realm name the DM typed prints as typed', () => {
    rowAndMenu([{ id: 'c-typed', name: 'The Shattered Coast', instantWorld: { seed: TOKEN }, settlementIds: [] }]);
    expect(screen.getByRole('button', { name: 'Move to The Shattered Coast' })).toBeTruthy();
  });
});
