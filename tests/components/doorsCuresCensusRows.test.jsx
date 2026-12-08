/** @vitest-environment jsdom */
/**
 * doorsCuresCensusRows.test.jsx — THE CENSUS ROWS THE DOORS' FIRST READER CLASSED, AS THE
 * CHAIR RULES EACH (src/lib/underDevelopment.js; the seventeenth chair's ruling T-35, unit 5).
 *
 * Guaranteed while the Realm is closed, on the DM Screen with a settlement open: "Session
 * prep" over the Chronicler's Letter (D10), the Auspice (D11) and the temper picker (D12)
 * are withheld; the dossier and the ledger stand; no door is drawn inside the page. With
 * nothing open, the empty line does not name the auspices. On the Account's subscription
 * section (SB3), the line of what the top tier unlocks is two sentences, and the mark ends
 * the second, which names only closed things, while either of its doors is closed. With the
 * doors opened by the one helper (tests/helpers/openDoors.js), the three panels and the
 * empty line return as on the base, and no mark shows.
 *
 * THE SUBTITLE (the seventeenth chair's ruling T-40): while the Realm is closed the page's
 * subtitle does not name the letter, which the Realm's door withholds; opened, the base's line.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null, state: {} }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.state);
  useStore.getState = () => H.state;
  return { useStore };
});
vi.mock('../../src/hooks/useRoute.js', async (importOriginal) => ({ ...(await importOriginal()), navigate: vi.fn() }));
vi.mock('../../src/components/tableLedger/TableLedgerPanel.jsx', () => ({ default: () => <div data-testid="ledger" /> }));
vi.mock('../../src/components/auspice/AuspicePanel.jsx', () => ({ default: () => <div data-testid="auspice" /> }));
vi.mock('../../src/components/temperament/TemperamentPicker.jsx', () => ({ default: () => <div data-testid="temper" /> }));
vi.mock('../../src/components/map/ChroniclersLetterPanel.jsx', () => ({ default: () => <div data-testid="letter" /> }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/components/pricing/FounderTile.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useFounderTileEligible.js', () => ({ useFounderTileEligible: () => false }));

import DmScreen from '../../src/components/screen/DmScreen.jsx';
import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';

const SETTLEMENT = { name: 'Anyuan', tier: 'village', population: 624, institutions: [], npcs: [] };
const EMPTY_OPEN = 'Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here.';
const EMPTY_CLOSED = 'Open a settlement from your library to set the table: its dossier and its ledger will gather here.';
const SB3_FIRST = 'Cartographer unlocks: unlimited saves and unlimited PDF/JSON export.';
const SB3_SECOND = 'It also unlocks neighbours and custom content.';
const MARK = 'Under development';
const SUBTITLE_OPEN = 'Your letter, your dossier, and the two faces of the table.';
const SUBTITLE_CLOSED = 'Your dossier and the two faces of the table.';
/** The page's head: the block that holds its eyebrow, its title and its subtitle. */
const pageHead = () => screen.getByRole('heading', { level: 1, name: 'The DM Screen' }).parentElement;
const subtitleOf = () => pageHead().querySelector('p')?.textContent;
const SUB_PROPS = {
  creditBalance: 0, activeSaves: 1, inactiveSaves: 0, maxSaves: 3, portalBusy: false,
  handleManageBilling: vi.fn(), purchaseError: null, purchasing: null, handlePurchase: vi.fn(),
  auth: { tier: 'free' }, isElevated: false, onNavigatePricing: vi.fn(),
};
const ids = () => ['letter', 'auspice', 'ledger', 'temper'].filter((id) => screen.queryByTestId(id));
const emptyLine = (c) => c.querySelector('a')?.closest('p')?.textContent;
const unlocksLine = () => [...document.querySelectorAll('div')].find((d) => d.textContent.startsWith('Cartographer unlocks:') && d.children.length <= 3);

beforeEach(() => { H.open = null; });
afterEach(() => { cleanup(); });

describe('the Realm closed: the DM Screen withholds D10, D11 and D12 and draws no door', () => {
  test('a settlement open: the dossier and the ledger stand; the letter, the Auspice and the temper picker are withheld', () => {
    H.state = { settlement: SETTLEMENT, campaigns: [], activeCampaignId: null };
    render(<DmScreen />);
    expect(screen.getByText('Dossier')).toBeTruthy();
    expect(ids()).toEqual(['ledger']);
    expect(screen.queryByText('Session prep')).toBeNull();
    expect(document.querySelector('[data-under-development]')).toBeNull();
    expect(document.querySelector('[data-under-development-mark]')).toBeNull();
  });

  test('nothing open: the empty line does not name the auspices', () => {
    H.state = { settlement: null, campaigns: [], activeCampaignId: null };
    const { container } = render(<DmScreen />);
    expect(emptyLine(container)).toBe(EMPTY_CLOSED);
    expect(container.querySelector('a')?.textContent).toBe('your library');
  });
});

describe('the Realm opened by the helper: the DM Screen is what it was', () => {
  test('a settlement open: the letter under "Session prep", the Auspice, the ledger and the temper picker', () => {
    H.open = [DOOR.REALM];
    H.state = { settlement: SETTLEMENT, campaigns: [], activeCampaignId: null };
    render(<DmScreen />);
    expect(ids()).toEqual(['letter', 'auspice', 'ledger', 'temper']);
    expect(screen.getByText('Session prep')).toBeTruthy();
  });

  test('nothing open: the empty line as on the base', () => {
    H.open = [DOOR.REALM];
    H.state = { settlement: null, campaigns: [], activeCampaignId: null };
    const { container } = render(<DmScreen />);
    expect(emptyLine(container)).toBe(EMPTY_OPEN);
  });
});

describe('SB3: what the top tier unlocks, two sentences, the mark ending the one that names only closed things', () => {
  test('both doors closed: the two sentences, the mark after the second', () => {
    render(<AccountSubscriptionSection {...SUB_PROPS} />);
    const line = unlocksLine();
    expect(line.textContent).toBe(`${SB3_FIRST} ${SB3_SECOND}${MARK}`);
    const marks = line.querySelectorAll('[data-under-development-mark]');
    expect(marks.length).toBe(1);
    expect(line.lastElementChild).toBe(marks[0]);
  });

  for (const open of [[DOOR.REALM], [DOOR.CUSTOM_CONTENT]]) {
    test(`only ${open[0]} opened: the mark stands, since the other door is closed`, () => {
      H.open = open;
      render(<AccountSubscriptionSection {...SUB_PROPS} />);
      expect(unlocksLine().querySelectorAll('[data-under-development-mark]').length).toBe(1);
    });
  }

  test('both opened by the helper: the two sentences and no mark', () => {
    H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT];
    render(<AccountSubscriptionSection {...SUB_PROPS} />);
    const line = unlocksLine();
    expect(line.textContent).toBe(`${SB3_FIRST} ${SB3_SECOND}`);
    expect(line.querySelectorAll('[data-under-development-mark]').length).toBe(0);
  });
});

describe("the subtitle (T-40): it does not name the letter while the Realm is closed", () => {
  test('the Realm closed, with a settlement open and with nothing open: the new line; no "letter" in the head', () => {
    for (const settlement of [SETTLEMENT, null]) {
      H.state = { settlement, campaigns: [], activeCampaignId: null };
      render(<DmScreen />);
      expect(subtitleOf()).toBe(SUBTITLE_CLOSED);
      expect(pageHead().textContent).toBe(`At the tableThe DM Screen${SUBTITLE_CLOSED}`);
      expect(/letter/i.test(pageHead().textContent)).toBe(false);
      cleanup();
    }
  });

  test("the Realm opened by the helper, with a settlement open and with nothing open: the base's line", () => {
    H.open = [DOOR.REALM];
    for (const settlement of [SETTLEMENT, null]) {
      H.state = { settlement, campaigns: [], activeCampaignId: null };
      render(<DmScreen />);
      expect(subtitleOf()).toBe(SUBTITLE_OPEN);
      cleanup();
    }
  });
});
