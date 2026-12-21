/**
 * @vitest-environment jsdom
 *
 * customContentDrawComposer.test.jsx — THE EVENT COMPOSER UNDER THE CUSTOM CONTENT
 * DOOR (src/lib/customContentDraw.js; the owner's order of 2026-12-06).
 *
 * Guarantees, at `EventComposer.jsx` and `eventComposer/EventComposerTargetField.jsx`:
 *   CLOSED — the composer offers nothing from the account's library: no custom
 *            institution, faction or stressor is a target to add, and a staged event
 *            resolves no library deity; the words and the filter that sell a custom
 *            target are not rendered. What the town already carries stays a target,
 *            and a picked target still clears.
 *   OPENED — with the door opened by the shared helper, every library offer, word and
 *            filter returns as today.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

// The target field is the real one; its props are recorded so the offers the
// composer computes can be read whole.
const seen = vi.hoisted(() => ({ props: [] }));
vi.mock('../../src/components/settlement/eventComposer/EventComposerTargetField.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    EventComposerTargetField: (p) => { seen.props.push(p); return actual.EventComposerTargetField(p); },
  };
});

const LIBRARY = {
  institutions: [{ name: 'Ashen Chapter House', category: 'religious' }],
  factions: [{ name: 'Order of Ash', category: 'religious', description: 'Keepers of the pyre.' }],
  stressors: [{ name: 'The Grey Murrain', key: 'grey_murrain' }],
};

const storeState = {
  phase: 'canon',
  settlement: {
    name: 'Greenhollow',
    institutions: [{ id: 'abbey', name: 'Moonwell Abbey' }],
    npcs: [{ id: 'mira', name: 'Mira', importance: 'key' }],
    factions: [],
    powerStructure: { factions: [] },
    config: {},
  },
  previewEvent: vi.fn(),
  applyEvent: vi.fn((event) => ({ event })),
  dismissPreview: vi.fn(),
  pendingPreview: null,
  previewEventBatch: vi.fn(),
  applyEventBatch: vi.fn(() => ({ ok: true, warnings: [], logEntries: [] })),
  pendingBatchPreview: null,
  dismissBatchPreview: vi.fn(),
  customContent: LIBRARY,
  activeSaveId: 'save-1',
  canUseCustomContent: () => true,
  setPurchaseModalOpen: vi.fn(),
  savedSettlements: [],
  campaigns: [],
  aiSettlement: null,
  aiDailyLife: null,
};
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeState) }));

import EventComposer from '../../src/components/settlement/EventComposer.jsx';
import { EventComposerTargetField } from '../../src/components/settlement/eventComposer/EventComposerTargetField.jsx';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds what is drawn when the build shows that page, its assertions as they were; the hidden
// branch is held by tests/ui/compendiumCustomHidden.test.jsx and tests/components/eventComposerAuthorDeityHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

// The catalog's category pills: the row that holds its pressed 'All' pill.
const filterPills = () => [...screen.getByRole('button', { name: 'All', pressed: true }).parentElement.children]
  .map((b) => b.textContent);
const lastProps = () => seen.props[seen.props.length - 1];
const pickType = (t) => fireEvent.change(screen.getByLabelText('Event type'), { target: { value: t } });
function offers() {
  render(<EventComposer />);
  const p = lastProps();
  return {
    institutions: p.institutionCatalogItems.map((i) => i.name),
    factions: p.factionGroups.flatMap((g) => g.options.map((o) => o.name)),
    factionGroups: p.factionGroups.map((g) => g.category),
    stressors: p.stressorPickerItems.filter((i) => i.category === 'Custom').map((i) => i.name),
  };
}
// The field alone, for the words a full catalog never reaches (every power present).
function fieldText(type, extra = {}) {
  const { container } = render(
    <EventComposerTargetField
      type={type} target="" setTarget={() => {}} setDesc={() => {}} spec={{}} settlement={storeState.settlement}
      setAddCategory={() => {}} setStressorPick={() => {}} stressorPick={null}
      setCustomResourceName={() => {}} customResourceName="" setSwapWithNpcId={() => {}} swapWithNpcId=""
      institutionCatalogItems={[]} institutionCategories={[]} stressorPickerItems={[]} rulingPowerOptions={[]}
      factionGroups={[]} tradeGoodSuggestions={[]} resourceCatalogOptions={[]} npcSwapGroups={[]}
      {...extra}
    />,
  );
  return container.textContent;
}

beforeEach(() => { doors.open = false; seen.props.length = 0; });

describe('the event composer while the custom content page is closed', () => {
  it('closed: no custom institution, faction or stressor is offered as a target to add', () => {
    const o = offers();
    expect(o.institutions.length).toBeGreaterThan(0);
    expectAbsentWithAnchor(o.institutions, 'Ashen Chapter House', 'Access to parish church', 'closed: catalog institutions offered');
    expectAbsentWithAnchor(o.factions, 'Order of Ash', 'The Faithful Assembly', 'closed: catalog factions offered');
    expectAbsentWithAnchor(o.factionGroups, 'custom', 'religious', 'closed: catalog faction groups offered');
    expect(o.stressors).toEqual([]);
  });

  it('closed: the words and the filter that sell a custom target are not rendered', () => {
    expect(fieldText('ADD_FACTION')).toContain('Every catalogued power is already present.');
    expectAbsentWithAnchor(fieldText('ADD_FACTION'), 'Compendium', 'Every catalogued power is already present.', 'closed: the faction field');
    expectAbsentWithAnchor(fieldText('APPLY_STRESSOR'), 'incl. custom', 'Pick from the full catalog', 'closed: the stressor field');
    cleanup();
    render(<EventComposer />);
    pickType('APPLY_STRESSOR');
    fireEvent.click(screen.getByText(/Add from catalogue/));
    expect(filterPills()).toEqual(['All', 'Settlement', 'Campaign']);
  });

  it('closed: what the town already carries stays a target, and a picked target clears', () => {
    render(<EventComposer />);
    pickType('REMOVE_INSTITUTION');
    expect(screen.getByRole('option', { name: 'Moonwell Abbey' })).toBeTruthy();
    pickType('ADD_INSTITUTION');
    act(() => lastProps().setTarget('Granary'));
    expect(lastProps().target).toBe('Granary');
    fireEvent.click(screen.getByRole('button', { name: 'Remove institution' }));
    expect(lastProps().target).toBe('');
  });

  it('closed: the deity field is not rendered for a patron or a cult; opened, it returns', () => {
    render(<EventComposer />);
    pickType('SET_PRIMARY_DEITY');
    expect(screen.queryByText('Patron deity')).toBeNull();
    pickType('IMPOSE_CULT');
    expect(screen.queryByText(/^Cult/)).toBeNull();
    cleanup();
    doors.open = true;
    render(<EventComposer />);
    pickType('SET_PRIMARY_DEITY');
    expect(screen.getAllByText('Patron deity').length).toBeGreaterThan(0);
  });

  it('opened: every library offer, word and filter returns as today', () => {
    doors.open = true;
    const o = offers();
    expect(o.institutions).toContain('Ashen Chapter House');
    expect(o.factions).toContain('Order of Ash');
    expect(o.factionGroups).toContain('custom');
    expect(o.stressors).toEqual(['The Grey Murrain']);
    cleanup();
    expect(fieldText('ADD_FACTION')).toContain('Every catalogued power is already present. Author a new one in your Compendium and it appears here.');
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(fieldText('APPLY_STRESSOR')).toContain('Pick from the full catalogue (incl. custom)');
    cleanup();
    render(<EventComposer />);
    pickType('APPLY_STRESSOR');
    fireEvent.click(screen.getByText(/Add from catalogue/));
    expect(filterPills()).toEqual(['All', 'Settlement', 'Campaign', 'Custom']);
  });
});
