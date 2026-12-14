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
 * WHILE THE REALM IS CLOSED, THE ARM READS EVERY WORD THE DM SCREEN PRINTS WITH A SETTLEMENT
 * OPEN, ITS STANDING PANELS AND ITS SPOKEN NAMES INCLUDED, AND NAMES NEITHER THE AUSPICES NOR
 * THE LETTER; IT SETS ASIDE ONLY THE TOWN'S OWN DATA, NEVER THE LINES THAT CARRY IT. IT READS
 * WHAT THE SCREEN PRINTS AND SPEAKS THE WAY A PERSON MEETS IT (AMENDS CHECK 3, DOORS 26): A WORD
 * SPLIT ACROSS ELEMENTS IS ONE WORD TO IT; EVERY STATE A PERSON REACHES THROUGH THE SCREEN'S
 * CONTROLS IS WALKED, THE COMMONEST OUTCOME OF APPLYING THE LEDGER'S ENTRIES AMONG THEM; AND
 * EVERY ATTRIBUTE A SCREEN READER SPEAKS OR A SELECT DISPLAYS IS READ. NOT READ: text a style
 * sheet writes (the test's document computes none). WITH
 * NOTHING OPEN THE PAGE NAMES NEITHER; AND ITS EMPTY LINE NEEDS NO VARIANT: IT IS THE SAME LINE
 * WITH THE REALM CLOSED AND WITH IT OPENED. (The chair's ruling of 2026-12-08 on the fourth
 * join's words: the empty line is one line and the page's head has no subtitle; T-35's and
 * T-40's variants are spent. DOORS 24 carried the negative into the row with a settlement
 * open; DOORS 25 re-aimed it on the reader's amend.) In the row with a settlement open the
 * four panels are the real ones (each wrapped only so the row can see which mounted), the door
 * alone withholds the three it closes, and the ledger that stands is read whole: every text
 * node and every spoken name, on both faces, through each of the ledger's kinds and notes. The
 * town's own data is set aside by VALUE: each string of the fixture's town is taken out of
 * what is read, wherever it falls; the lines that carry it are read. A made town may lawfully
 * be named with either word, so the row's town is.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null, state: {}, real: false }));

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
// The four panels: stand-ins in the rows that ask only which mounted; in the row that reads the
// screen's words (H.real), the real panel inside a wrapper that carries the same mark and no word.
vi.mock('../../src/components/tableLedger/TableLedgerPanel.jsx', async (importOriginal) => {
  const { default: Real } = await importOriginal();
  return { default: (p) => <div data-testid="ledger">{H.real ? <Real {...p} /> : null}</div> };
});
vi.mock('../../src/components/auspice/AuspicePanel.jsx', async (importOriginal) => {
  const { default: Real } = await importOriginal();
  return { default: (p) => <div data-testid="auspice">{H.real ? <Real {...p} /> : null}</div> };
});
vi.mock('../../src/components/temperament/TemperamentPicker.jsx', async (importOriginal) => {
  const { default: Real } = await importOriginal();
  return { default: (p) => <div data-testid="temper">{H.real ? <Real {...p} /> : null}</div> };
});
vi.mock('../../src/components/map/ChroniclersLetterPanel.jsx', async (importOriginal) => {
  const { default: Real } = await importOriginal();
  return { default: (p) => <div data-testid="letter">{H.real ? <Real {...p} /> : null}</div> };
});
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/components/pricing/FounderTile.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useFounderTileEligible.js', () => ({ useFounderTileEligible: () => false }));

import DmScreen from '../../src/components/screen/DmScreen.jsx';
import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const SETTLEMENT = { name: 'Anyuan', tier: 'village', population: 624, institutions: [], npcs: [] };
/**
 * A made town whose own data lawfully holds both words, in its name and in an institution the
 * ledger's "Who or what" offers by name. Its strings are set aside by value; none is a bare word.
 */
const TOWN_WITH_THE_WORDS = {
  name: 'Auspice Letterholt', tier: 'village', population: 624, npcs: [],
  institutions: [{ id: 'inst-letterholt', name: 'The Auspice Letter Office of Letterholt' }],
};
/** One entry of the ledger's waiting, with no words of its own (so the screen prints the kind's hint). */
const WAITING = [{ id: 'entry-1', kind: 'table-event', ownerRef: { id: 'draft:current-draft' }, payload: { record: { kind: 'incident', flavor: '' } } }];
const SPOKEN = ['aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'alt', 'placeholder',
  'aria-placeholder', 'aria-keyshortcuts', 'aria-braillelabel', 'aria-brailleroledescription', 'label'];
/** Names given by reference: the words of the element each id names are spoken, wherever it stands. */
const BY_REFERENCE = ['aria-labelledby', 'aria-describedby', 'aria-details', 'aria-errormessage'];
/** An input whose value is the words a person sees on it. */
const VALUE_SHOWN = new Set(['button', 'submit', 'reset']);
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
/** Every string the fixture's town holds, at any depth: the town's own data. */
function townStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) townStrings(v, out);
  return out;
}
/**
 * What the screen shows and speaks as it stands now, the way a person meets it: the whole page
 * (a portal's included, read from the document's body), every text node, the page's text run
 * together as one string (so a word split across elements is one word), every spoken name or
 * shown label (an option's or optgroup's `label`, a button-like input's `value`, the braille
 * and shortcut names), and the words of every element a name points to by id. The town's own
 * strings are taken out of each by value (the line that carries one is still read).
 */
function readNow(_container, town) {
  const root = document.body;
  const aside = townStrings(town).map((t) => t.toLowerCase()).sort((a, b) => b.length - a.length);
  const lessTown = (words) => aside.reduce((left, t) => left.split(t).join(' '), String(words).toLowerCase());
  const read = [lessTown(root.textContent)];
  const walk = (node) => {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) read.push(lessTown(n.textContent));
      else if (n.nodeType === 1) {
        for (const a of SPOKEN) if (n.hasAttribute(a)) read.push(lessTown(n.getAttribute(a)));
        if (n.tagName === 'INPUT' && VALUE_SHOWN.has(String(n.getAttribute('type')).toLowerCase())) read.push(lessTown(n.value));
        for (const a of BY_REFERENCE) {
          for (const id of (n.getAttribute(a) || '').split(/\s+/).filter(Boolean)) {
            const named = document.getElementById(id);
            if (named) read.push(lessTown(named.textContent));
          }
        }
        walk(n);
      }
    }
  };
  walk(root);
  return read.join('\n');
}
/**
 * The screen's words through every state a person reaches with a settlement open: the DM face;
 * the ledger at each of its kinds, as a draft and again as canon; a record refused; "Apply them"
 * three times (refused, partly applied, and the commonest outcome, every entry applied, after
 * which the waiting list is gone); the waiting list back and "Discard" pressed; then the Player
 * face.
 */
async function everyWordWithASettlementOpen(container, town, rerender) {
  const reads = [readNow(container, town)];
  const everyKind = () => {
    const kinds = container.querySelector('select[aria-label="What happened"]');
    for (const kind of [...kinds.options].map((o) => o.value)) {
      fireEvent.change(kinds, { target: { value: kind } });
      reads.push(readNow(container, town));
    }
  };
  everyKind();
  const kinds = container.querySelector('select[aria-label="What happened"]');
  fireEvent.change(kinds, { target: { value: 'structure-harm' } });
  fireEvent.change(container.querySelector('select[aria-label="Who or what"]'), { target: { value: town.institutions[0].id } });
  await act(async () => { fireEvent.click(screen.getByText('Record it')); });
  reads.push(readNow(container, town));
  for (let press = 0; press < 3; press += 1) {
    await act(async () => { fireEvent.click(screen.getByText('Apply them')); });
    reads.push(readNow(container, town));
  }
  // Every entry applied: the store empties the waiting list.
  H.state = { ...H.state, pendingEditsQueue: [] };
  rerender(<DmScreen />);
  reads.push(readNow(container, town));
  // The waiting list back, and discarded.
  H.state = { ...H.state, pendingEditsQueue: WAITING };
  rerender(<DmScreen />);
  await act(async () => { fireEvent.click(screen.getByText('Discard')); });
  reads.push(readNow(container, town));
  // The same ledger on a canon settlement.
  H.state = { ...H.state, phase: 'canon' };
  rerender(<DmScreen />);
  everyKind();
  fireEvent.click(screen.getByText('Player view'));
  reads.push(readNow(container, town));
  return reads.join('\n');
}
const unlocksLine = () => [...document.querySelectorAll('div')].find((d) => d.textContent.startsWith('Cartographer unlocks:') && d.children.length <= 3);

beforeEach(() => { H.open = null; H.real = false; });
afterEach(() => { cleanup(); });

describe('the Realm closed: the DM Screen withholds D10, D11 and D12 and draws no door', () => {
  test("a settlement open: the dossier and the ledger stand; the letter, the Auspice and the temper picker are withheld; every word the screen prints and speaks, the ledger's included, names neither the auspices nor the letter", async () => {
    H.real = true;
    H.state = {
      settlement: TOWN_WITH_THE_WORDS, campaigns: [], activeCampaignId: null, phase: 'draft',
      pendingEditsQueue: WAITING, queueEdit: vi.fn(async () => false), revertPendingEdits: vi.fn(async () => ({})),
      commitPendingEdits: vi.fn()
        .mockResolvedValueOnce({ status: 'failed' })
        .mockResolvedValueOnce({ status: 'partial', applied: ['a'], failed: ['b'] })
        .mockResolvedValueOnce({ status: 'applied', applied: ['entry-1'], failed: [] }),
    };
    const { container, rerender } = render(<DmScreen />);
    expect(screen.getByText('Dossier')).toBeTruthy();
    expect(ids()).toEqual(['ledger']);
    expect(screen.queryByText('Session prep')).toBeNull();
    expect(document.querySelector('[data-under-development]')).toBeNull();
    expect(document.querySelector('[data-under-development-mark]')).toBeNull();
    // The page as rendered holds both words, in the town's own data; what is read holds neither.
    const page = container.textContent.toLowerCase();
    const read = await everyWordWithASettlementOpen(container, TOWN_WITH_THE_WORDS, rerender);
    // What is read is live: the facts line's own words, the ledger's, its notes, the spoken names, the Player face.
    for (const live of ['souls', 'named folk', 'the session ledger', 'record what happened at your table', 'those entries could not be applied',
      'entries reached the world', 'that entry could not be queued', 'screen audience', 'magnitude', 'player-safe']) {
      expect(read).toContain(live);
    }
    for (const closedThing of CLOSED_THINGS) {
      expect(page).toContain(closedThing);
      expectAbsentWithAnchor(read, closedThing, 'the dm screen', 'the DM Screen, a settlement open');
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
