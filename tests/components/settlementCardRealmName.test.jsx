/**
 * @vitest-environment jsdom
 *
 * settlementCardRealmName.test.jsx — the Library prints a stored default realm name plain (point 129, ruling 129-S7).
 *
 * A realm saved before the default became plain keeps its old stored default; the Library asks realmNameOf, so it reads
 * "Instant Realm". A name a DM typed prints as typed.
 *
 * RE-AIMED (the second pass, sheet 8, row 789): the folder's head names the campaign, so a member town's row no longer repeats it.
 * RE-AIMED again (the owner, 2026-12-24: "The problem with action is that it creates a box"): the row's menu, whose "Move to" line
 * printed a realm's name, is gone. The two places of the Library that print one are read now: the head of the realm's folder, with
 * every press that names it to the ear, and "Add to campaign" in the Select bar. The row still names no realm.
 */

import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';
import BulkActionBar from '../../src/components/settlements/BulkActionBar.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

// The card reads campaign actions during render; production renders it only behind the
// runtime preload (see settlementCardSignals.test.jsx), so the test satisfies the same gate.
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(cleanup);

const TOKEN = 'k3x9q2m1ab';
const OLD = { id: 'c-old', name: `Instant Realm ${TOKEN}`, accessState: 'active', instantWorld: { seed: TOKEN }, settlementIds: ['s-member'], collapsed: true };
const TYPED = { id: 'c-typed', name: 'The Shattered Coast', accessState: 'active', instantWorld: { seed: TOKEN }, settlementIds: ['s-member'], collapsed: true };
const memberSave = {
  id: 's-member', name: 'Greenhollow', tier: 'town', timestamp: Date.now(),
  campaignState: { phase: 'draft' },
  settlement: {
    economicState: { prosperity: 'Comfortable' },
    config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] },
  },
};
const bulk = () => ({ selectedIds: new Set(['s-member']), addToCampaignBulk: vi.fn(), canonizeBulk: vi.fn(), exportBulk: vi.fn(),
  setDeleteConfirm: vi.fn(), clear: vi.fn(), confirmDelete: vi.fn(), deleteConfirm: false, exportError: null });

describe('the Library — a realm\'s name', () => {
  for (const [name, realm, printed] of [['a realm with a stored default prints the plain realm name', OLD, 'Instant Realm'], ['a realm name the DM typed prints as typed', TYPED, 'The Shattered Coast']]) {
    it(`${name}: at the head of its folder, and in every press there that names it`, () => {
      const { container } = render(<CampaignFolder campaign={realm} settlements={[memberSave]} allModifiers={new Map()} canManageCampaigns
        removeFromCampaign={() => {}} onViewSettlement={() => {}} toggleCollapsed={() => {}} />);
      expect(screen.getByText(printed)).toBeTruthy();
      for (const press of ['Rename', 'Delete', 'Expand']) expect(screen.getByRole('button', { name: `${press} ${printed}` }), press).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: `Delete ${printed}` }));
      expect(container.textContent).toContain(`Delete “${printed}”?`);
      fireEvent.click(screen.getByRole('button', { name: `Rename ${printed}` }));
      expect(screen.getByRole('textbox', { name: 'Campaign name' }).value).toBe(printed);
      expect(container.innerHTML.includes(TOKEN)).toBe(false);
    });

    it(`${name}: in the Select bar's "Add to campaign"`, () => {
      const { container } = render(<BulkActionBar bulk={bulk()} campaigns={[realm]} canManageCampaigns />);
      fireEvent.click(screen.getByRole('button', { name: /^Add to campaign/ }));
      expect(screen.getByRole('button', { name: printed })).toBeTruthy();
      expect(container.innerHTML.includes(TOKEN)).toBe(false);
    });
  }

  it('a member town\'s row names no realm: its folder does', () => {
    const { container } = render(<table><tbody><SettlementCard s={memberSave} allModifiers={new Map()} onView={vi.fn()} deleteId={null} setDeleteId={vi.fn()}
      deleteConfirmed={vi.fn()} removeFromCampaign={vi.fn()} onCanonize={vi.fn()} currentCampaignId="c-old" /></tbody></table>);
    const heading = container.querySelector('h3');
    expect(heading?.textContent, 'anchor: the card rendered its name heading').toBe('Greenhollow');
    expect(container.textContent.includes('Realm')).toBe(false);
  });
});
