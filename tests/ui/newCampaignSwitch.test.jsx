/** @vitest-environment jsdom */
/**
 * newCampaignSwitch.test.jsx: THE LIBRARY'S "NEW CAMPAIGN" BEHIND ITS SWITCH (config/bookmarkLines.js :: NEW_CAMPAIGN_SHOWN; the
 * owner, 2026-12-24: "Hide new campaign link"), and every sentence that would send a reader to it. Each case holds both branches:
 * CLOSED, as this build has it, neither the link nor its field is drawn, no page tells how to make a campaign, and where the plans
 * sell "Campaigns" the line wears "Under development"; OPENED, the link makes one and every sentence stands. What an account
 * already has is the same either way: its campaigns, their folders, "Add to campaign".
 */
import React, { act } from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const M = vi.hoisted(() => ({ open: false, phone: false, rows: [] }));
vi.mock('../../src/config/bookmarkLines.js', () => ({
  CANONIZE_LINE_SHOWN: false, FULL_EDITOR_LINE_SHOWN: false, get NEW_CAMPAIGN_SHOWN() { return M.open; },
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.phone, getIsMobile: () => M.phone }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => ({ ...(await importOriginal()), saves: new Proxy({}, {
  get: (_t, name) => () => Promise.resolve(name === 'list' ? M.rows : null),
}) }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import SettlementsPanel from '../../src/components/SettlementsPanel.jsx';
import BulkActionBar from '../../src/components/settlements/BulkActionBar.jsx';
import HowToUse from '../../src/components/HowToUse.jsx';
import AnonTierTeaser from '../../src/components/AnonTierTeaser.jsx';
import PlaceInRegionCard from '../../src/components/generate/PlaceInRegionCard.jsx';
import { ComparisonTable } from '../../src/components/pricing/PricingBands.jsx';
import { lineMarkOf } from '../../src/components/pricing/closedLines.js';
import { tp } from '../../src/copy/pricingPage.js';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
beforeEach(() => { M.open = false; M.phone = false; M.rows = []; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const town = (id, name) => ({ id, name, tier: 'town', timestamp: Date.now(), accessState: 'active', campaignState: { phase: 'draft' },
  settlement: { name, tier: 'town', config: {}, npcs: [], factions: [], neighbourNetwork: [], economicState: { prosperity: 'Comfortable' } } });
const REACH = { id: 'c1', name: 'The Reach', accessState: 'active', settlementIds: ['s-in'], collapsed: false, createdAt: '2026-12-01T00:00:00Z' };

/** The Library of a Cartographer who holds a campaign with one settlement in it, and one in none. */
async function library() {
  const createCampaign = vi.fn();
  M.rows = [town('s-in', 'Hearthfell'), town('s-out', 'Ashford')];
  useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'me' }, tier: 'premium', loading: false }, campaigns: [REACH], createCampaign,
    savedSettlements: [], savedSettlementsLoaded: false, savedSettlementsOwnerId: 'me' }));
  await act(async () => { render(<SettlementsPanel onNavigate={() => {}} />); await new Promise((r) => { setTimeout(r, 20); }); });
  expect(screen.getByRole('table', { name: 'Settlements in The Reach' }), 'anchor: the campaign stands').toBeTruthy();
  return createCampaign;
}

describe('the link and its field', () => {
  test('closed: neither is drawn; the campaign, its folder and its settlements stand', async () => {
    await library();
    expect(screen.queryByRole('button', { name: 'New campaign' })).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Campaign name' })).toBeNull();
    expect(within(screen.getByRole('table', { name: 'Settlements in The Reach' })).getByText('Hearthfell')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Rename The Reach' })).toBeTruthy();
  });

  test('opened: the link unfolds the field, which makes a campaign of the name typed; Escape and "Cancel" make none', async () => {
    M.open = true;
    const createCampaign = await library();
    const field = () => screen.queryByRole('textbox', { name: 'Campaign name' });
    fireEvent.click(screen.getByRole('button', { name: 'New campaign' }));
    expect(document.activeElement).toBe(field());
    expect(screen.getByRole('button', { name: 'Create' }).disabled, 'a campaign has a name').toBe(true);
    fireEvent.change(field(), { target: { value: 'The Marches' } });
    fireEvent.keyDown(field(), { key: 'Escape' });
    expect(field()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'New campaign' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(createCampaign).toHaveBeenCalledTimes(0);
    fireEvent.click(screen.getByRole('button', { name: 'New campaign' }));
    fireEvent.change(field(), { target: { value: 'The Marches' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(createCampaign.mock.calls).toEqual([['The Marches']]);
    expect(field()).toBeNull();
  });

  test('opened, at a phone\'s width: no campaign is made there, as before', async () => {
    M.open = true; M.phone = true;
    await library();
    expect(screen.queryByRole('button', { name: 'New campaign' })).toBeNull();
  });
});

describe('"Add to campaign" in the Select bar', () => {
  const bulk = () => ({ selectedIds: new Set(['a']), addToCampaignBulk: vi.fn(), canonizeBulk: vi.fn(), exportBulk: vi.fn(),
    setDeleteConfirm: vi.fn(), clear: vi.fn(), confirmDelete: vi.fn(), deleteConfirm: false, exportError: null });
  const press = () => screen.queryByRole('button', { name: /^Add to campaign/ });

  test('where the account has a campaign: drawn, whatever the switch', () => {
    for (const open of [false, true]) {
      M.open = open;
      render(<BulkActionBar bulk={bulk()} campaigns={[REACH]} canManageCampaigns />);
      fireEvent.click(press());
      expect(within(screen.getByRole('group', { name: 'Campaigns' })).getAllByRole('button').map((b) => b.textContent.trim()), `switch ${open}`).toEqual(['The Reach']);
      cleanup();
    }
  });

  test('where it has none: closed, no press and no line that names the hidden link; opened, both as before', () => {
    const { container } = render(<BulkActionBar bulk={bulk()} campaigns={[]} canManageCampaigns />);
    expect(screen.getByRole('button', { name: 'Delete' }), 'anchor: the bar stands').toBeTruthy();
    expect(press()).toBeNull();
    expect(container.textContent.includes('campaign')).toBe(false);
    cleanup(); M.open = true;
    render(<BulkActionBar bulk={bulk()} campaigns={[]} canManageCampaigns />);
    fireEvent.click(press());
    expect(screen.getByText('No campaigns yet. Create one with “New campaign”.')).toBeTruthy();
  });
});

describe('the lone "Select" of a Library of fewer than five', () => {
  test('puts a settlement into the campaign there is', async () => {
    const addToCampaign = vi.fn();
    useStore.setState({ addToCampaign });
    await library();
    fireEvent.click(screen.getByRole('button', { name: 'Select' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Ashford' }));
    fireEvent.click(screen.getByRole('button', { name: /^Add to campaign/ }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Campaigns' })).getByRole('button', { name: 'The Reach' }));
    expect(addToCampaign.mock.calls).toEqual([['c1', 's-out']]);
  });
  test('is not drawn where there is no campaign', async () => {
    await library();
    expect(screen.getByRole('button', { name: 'Select' }), 'anchor: it stands with one').toBeTruthy();
    await act(async () => { useStore.setState({ campaigns: [] }); });
    expect(screen.getByText('Ashford'), 'anchor: the settlements stand').toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Select' })).toBeNull();
  });
});

describe('the Guide', () => {
  const guide = () => render(<HowToUse />).container.textContent;
  test('closed: no entry on grouping settlements, no paragraph on a campaign\'s books, and no sentence that names the link', () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); // what opens with purchases is read too
    const text = guide();
    expect(text).toContain('Find a settlement'); // the entry's own neighbours stand
    expect(text).toContain('Export a dossier as a PDF');
    for (const gone of ['Group settlements', 'New campaign', 'Add to campaign', 'Books and export', 'World book']) expect(text.includes(gone), gone).toBe(false);
  });
  test('opened: both stand, and the entry tells the way there is now', () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    M.open = true;
    const text = guide();
    expect(text).toContain('Group settlements');
    expect(text).toContain('press “New campaign”, name it and press “Create”. Then press “Select”, mark the settlements and press “Add to campaign”.');
    expect(text).toContain('a campaign’s “Books and export” holds a “World book”');
  });
});

describe('where the plans sell "Campaigns"', () => {
  const MARK = 'Under development';
  /** Every line of the table that wears the mark, and the whole table's words without the marks. */
  const table = () => {
    const { container } = render(<ComparisonTable />);
    const marked = [...container.querySelectorAll('[data-under-development-mark]')].map((m) => m.parentElement.textContent.replace(MARK, '').trim());
    return { marked, words: container.textContent.replaceAll(MARK, '') };
  };
  test('the plan table: closed, the row wears the mark; opened, it does not; no other row and no figure changes', () => {
    const closed = table();
    cleanup(); M.open = true;
    const opened = table();
    expect(closed.marked).toContain(tp('band4.rows.campaigns'));
    expect(opened.marked).toEqual(closed.marked.filter((row) => row !== tp('band4.rows.campaigns')));
    expect(opened.words).toBe(closed.words);
  });
  test('the teaser on Create: its line "Campaigns" the same way, and no other line', () => {
    const lines = () => { const out = [...render(<AnonTierTeaser />).container.querySelectorAll('li')].map((li) => li.textContent); cleanup(); return out; };
    const closed = lines();
    M.open = true;
    const opened = lines();
    expect(opened).toContain('Campaigns');
    expect(closed).toEqual(opened.map((l) => (l === 'Campaigns' ? `Campaigns${MARK}` : l)));
  });
  test('it follows the switch, not a door: the cards read it from the same answer', () => {
    expect(lineMarkOf('Campaigns')).toEqual({ closed: true });
    M.open = true;
    expect(lineMarkOf('Campaigns')).toEqual({ closed: false });
    expect(lineMarkOf('30 credits every month'), 'a line that names nothing closed has none').toBeNull();
  });
});

describe('Create asks for a campaign', () => {
  const ask = (campaigns) => {
    useStore.setState({ campaigns, canUseCustomContent: () => true, config: {} });
    return render(<PlaceInRegionCard />).container;
  };
  test('closed: only where there is one to choose; opened: as before, with the way to make one', () => {
    expect(ask([]).firstChild).toBeNull();
    cleanup();
    expect(ask([REACH]).querySelector('#place-campaign')).toBeTruthy();
    expect(screen.queryByText(/Create one/)).toBeNull();
    cleanup(); M.open = true;
    expect(ask([]).querySelector('#place-campaign')).toBeTruthy();
    expect(screen.getByText('No campaigns yet. Create one in the Library.')).toBeTruthy();
  });
});

describe('no other sentence sends a reader to the hidden link', () => {
  // THE CENSUS. A file of the product whose words name the link, or tell a reader to make a campaign in the Library, reads the switch.
  const ROOT = join(import.meta.dirname, '../..');
  const files = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.(js|jsx)$/.test(e.name) ? [join(dir, e.name)] : []));
  const SAYS = /[“"'`>](?:Create a )?New campaign[”"'`<]|Create one in the Library|Create one with/;
  // The Guide's table of the controls it names (which file draws each) prints nothing itself: the Guide's sentence reads the switch.
  const TABLE = 'src/components/guideControls.js';
  test('every file that says so reads NEW_CAMPAIGN_SHOWN', () => {
    expect(readFileSync(join(ROOT, TABLE), 'utf8'), 'anchored: the table names the link').toMatch(/'New campaign': 'src\/components\/settlements\/NewCampaign\.jsx'/);
    const saying = files('src').filter((f) => f !== TABLE && SAYS.test(readFileSync(join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')));
    expect(saying.sort(), 'anchored: the census finds them').toEqual([
      'src/components/HowToUse.jsx', 'src/components/generate/PlaceInRegionCard.jsx', 'src/components/settlements/BulkActionBar.jsx',
      'src/components/settlements/NewCampaign.jsx',
      'src/lib/siteSearch/siteSections.generated.js' /* the search of the site: its line of the Guide waits for the switch too */]);
    expect(saying.filter((f) => !/\bNEW_CAMPAIGN_SHOWN\b/.test(readFileSync(join(ROOT, f), 'utf8')))).toEqual([]);
  });
});
