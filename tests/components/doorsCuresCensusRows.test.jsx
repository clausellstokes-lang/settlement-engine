/** @vitest-environment jsdom */
/**
 * doorsCuresCensusRows.test.jsx: THE CENSUS ROWS THE DOORS' FIRST READER CLASSED, AS THE
 * CHAIR RULES EACH (src/lib/underDevelopment.js; the seventeenth chair's ruling T-35, unit 5).
 *
 * Guaranteed while the Realm is closed, on the DM Screen with a settlement open: "Session
 * prep" over the Chronicler's Letter (D10), the Auspice (D11) and the temper picker (D12)
 * are withheld; the dossier and the ledger stand; no door is drawn inside the page. On the
 * Account's subscription section (SB3), the line of what the top tier unlocks is two
 * sentences, and the mark ends the second, which names only closed things, while either of
 * its doors is closed. With the doors opened by the one helper (tests/helpers/openDoors.js),
 * the three panels return as on the base, and no mark shows.
 *
 * WHILE THE REALM IS CLOSED THE DM SCREEN'S OWN WORDS NAME NEITHER THE AUSPICES NOR THE
 * LETTER, WITH NOTHING OPEN AND WITH A SETTLEMENT OPEN; AND ITS EMPTY LINE NEEDS NO VARIANT:
 * IT IS THE SAME LINE WITH THE REALM CLOSED AND WITH IT OPENED. (The chair's ruling of
 * 2026-12-08 on the fourth join's words: the empty line is one line and the page's head has
 * no subtitle; T-35's and T-40's variants are spent. DOORS 24 carried the negative into the
 * row with a settlement open.) Read off the page as rendered. With a settlement open, the
 * screen's own words are the page less the dossier's body (the town's name and its facts):
 * a made town may lawfully be named with either word, so the row's town is.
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
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const SETTLEMENT = { name: 'Anyuan', tier: 'village', population: 624, institutions: [], npcs: [] };
/** A made town whose own data lawfully holds both words: the dossier's body is outside the screen's own words. */
const TOWN_WITH_THE_WORDS = { name: 'Auspice Letterholt', tier: 'village', population: 624, institutions: [], npcs: [] };
const SB3_FIRST = 'Cartographer unlocks: unlimited saves and unlimited PDF/JSON export.';
const SB3_SECOND = 'It also unlocks neighbours and custom content.';
const MARK = 'Under development';
/** The auspices and the letter, in any of their forms ("auspice", "Auspices", "Letter"), read lower-cased. */
const CLOSED_THINGS = ['auspic', 'letter'];
const SUB_PROPS = {
  creditBalance: 0, activeSaves: 1, inactiveSaves: 0, maxSaves: 3, portalBusy: false,
  handleManageBilling: vi.fn(), purchaseError: null, purchasing: null, handlePurchase: vi.fn(),
  auth: { tier: 'free' }, isElevated: false, onNavigatePricing: vi.fn(),
};
const ids = () => ['letter', 'auspice', 'ledger', 'temper'].filter((id) => screen.queryByTestId(id));
const emptyLine = (c) => c.querySelector('a')?.closest('p')?.textContent;
/**
 * The screen's own words with a settlement open: its head, its faces' control, its panels' titles
 * and their lines; the page as rendered less the dossier's body, the town's name and its facts line.
 */
function screenOwnWords(container, town) {
  const copy = container.cloneNode(true);
  const name = [...copy.querySelectorAll('div')].find((d) => d.children.length === 0 && d.textContent === town.name);
  expect(name, "the dossier's name line").toBeTruthy();
  const facts = name.nextElementSibling;
  expect(facts?.textContent).toContain('souls');
  name.remove();
  facts.remove();
  return copy.textContent.toLowerCase();
}
const unlocksLine = () => [...document.querySelectorAll('div')].find((d) => d.textContent.startsWith('Cartographer unlocks:') && d.children.length <= 3);

beforeEach(() => { H.open = null; });
afterEach(() => { cleanup(); });

describe('the Realm closed: the DM Screen withholds D10, D11 and D12 and draws no door', () => {
  test("a settlement open: the dossier and the ledger stand; the letter, the Auspice and the temper picker are withheld; the screen's own words name neither the auspices nor the letter", () => {
    H.state = { settlement: TOWN_WITH_THE_WORDS, campaigns: [], activeCampaignId: null };
    const { container } = render(<DmScreen />);
    expect(screen.getByText('Dossier')).toBeTruthy();
    expect(ids()).toEqual(['ledger']);
    expect(screen.queryByText('Session prep')).toBeNull();
    expect(document.querySelector('[data-under-development]')).toBeNull();
    expect(document.querySelector('[data-under-development-mark]')).toBeNull();
    // The dossier's body lawfully holds both words; the screen's own words, its anchor the head, hold neither.
    const page = container.textContent.toLowerCase();
    const own = screenOwnWords(container, TOWN_WITH_THE_WORDS);
    for (const closedThing of CLOSED_THINGS) {
      expect(page).toContain(closedThing);
      expectAbsentWithAnchor(own, closedThing, 'the dm screen', 'the DM Screen, a settlement open');
    }
  });

  test('nothing open: the page as rendered names neither the auspices nor the letter', () => {
    H.state = { settlement: null, campaigns: [], activeCampaignId: null };
    const { container } = render(<DmScreen />);
    const line = emptyLine(container);
    expect(line).toBeTruthy();
    // The page's whole text, the empty line its anchor: the empty state is what rendered.
    const page = container.textContent.toLowerCase();
    for (const closedThing of CLOSED_THINGS) expectAbsentWithAnchor(page, closedThing, line.toLowerCase(), 'the DM Screen, nothing open');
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

  test('nothing open: the empty line needs no variant, the same line as with the Realm closed', () => {
    H.state = { settlement: null, campaigns: [], activeCampaignId: null };
    const closed = emptyLine(render(<DmScreen />).container);
    cleanup();
    H.open = [DOOR.REALM];
    const opened = emptyLine(render(<DmScreen />).container);
    expect(closed).toBeTruthy();
    expect(opened).toBe(closed);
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
