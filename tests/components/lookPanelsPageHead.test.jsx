/** @vitest-environment jsdom */
/**
 * LOOK PANELS 1, part 2: THE SAVED PAGE'S HEAD STRIP AND THE PHASE'S CHIP IN THE NEW LOOK (the guard of their mount).
 *
 * The owner's order of 2026-12-14 ("get rid of the old look now in favor for the new look on all surfaces"); the look's
 * laws: no filled box, no pill, no rounded corner, no shadow, no icon that is not a logo, no new colour. The strip that
 * a saved settlement's page draws above the dossier (`SettlementDetail.jsx`: "Back to list", the name, the phase's chip,
 * the state's badge, the edited mark) and the phase's chip (`settlement/PhaseBadge.jsx`: Draft, Canon, Clock-bound)
 * stand as a plain line closed by one hairline: words in the page's own inks, read from the root. Every word, tip and
 * control is kept. Mounted on the pattern of `tests/ui/settlementdetail.smoke.test.jsx` (the store mocked).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

afterEach(cleanup);

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const storeState = {
  hydrateAiFromSave: vi.fn(),
  hydrateFromSave: vi.fn(),
  revertCurrentToRaw: vi.fn(() => Promise.resolve()),
  clearAiSettlement: vi.fn(),
  aiSettlement: null,
  aiDailyLife: null,
  phase: 'draft',
  editMode: false,
  toggleEditMode: vi.fn(),
  isSettlementEdited: () => true,
  countSettlementEdits: () => 2,
  auth: { tier: 'anon', user: null },
  isElevated: () => false,
  setPurchaseModalOpen: vi.fn(),
  setEditMode: vi.fn(),
  savedSettlements: [],
  systemState: {},
  eventLog: [{}, {}, {}],
  isFounder: () => false,
  requestNarrative: vi.fn(() => Promise.resolve()),
  markExported: vi.fn(),
  canonize: vi.fn(),
  uncanonize: vi.fn(),
  activeSaveId: 'save-1',
  isSettlementClockBound: () => false,
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const detail = {
  name: 'Stoneford',
  settlement: { name: 'Stoneford', npcs: [], factions: [], neighbourNetwork: [] },
  saveData: { id: 'save-1' },
  config: {},
  institutionToggles: {},
  categoryToggles: {},
};
const noop = () => {};
const ROOT_INK = /^var\(--oc-(ink-deepest|ink-strong|ink-body|ink-secondary|rubric|entry)\)$/;

function noBox(el, what) {
  expect(el, what).not.toBeNull();
  expect(el.style.background, `${what}: no filled box`).toBe('');
  expect(el.style.backgroundColor, `${what}: no filled box`).toBe('');
  expect(el.style.border, `${what}: no edge`).toBe('');
  expect(el.style.borderRadius, `${what}: no rounded corner`).toBe('');
  expect(el.style.boxShadow, `${what}: no shadow`).toBe('');
}

async function mountPage({ edit = false } = {}) {
  storeState.editMode = edit;
  const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
  const view = render(
    <SettlementDetail detail={detail} setDetail={noop} saves={[]} _setSaves={noop} linking={false} setLinking={noop}
      editNamesOpen={false} setEditNamesOpen={noop} handleLink={noop} removeNeighbour={noop} applyRename={noop} onLoad={noop} />,
  );
  storeState.editMode = false;
  const back = view.queryByRole('button', { name: /Back to list/ });
  const root = view.container.firstChild;
  const strip = back ? [...root.children].find((c) => c.contains(back)) : null;
  return { view, back, strip, root };
}

async function mountBadge(props = {}) {
  const PhaseBadge = (await import('../../src/components/settlement/PhaseBadge.jsx')).default;
  return render(<PhaseBadge {...props} />);
}

describe('the saved page head line: not drawn in read mode, whole in edit mode (T-43 point 6 (c))', () => {
  test('read mode: the line is not drawn where the dark bar stands (no way back, no phase mark, no raw mark)', async () => {
    const { view, back, root } = await mountPage();
    expect(back, 'no "Back to list" in read mode').toBeNull();
    expect(root.getAttribute('data-testid'), 'the page itself still stands').toBe('settlement-detail');
    expect(view.queryByTitle('In draft: changes are authorial, no timeline yet.'), 'no phase mark in read mode').toBeNull();
    expect(view.queryByTitle('No narrative'), 'no raw mark in read mode').toBeNull();
    const edited = [...root.querySelectorAll('span[title]')].find((s) => s.title.startsWith('This dossier contains hand-edited prose.'));
    expect(edited, 'the edited mark is the bar\'s in read mode').toBeUndefined();
  });

  test('edit mode: the strip draws no box, closes on one hairline, and carries no icon', async () => {
    const { strip } = await mountPage({ edit: true });
    noBox(strip, 'the strip');
    expect(strip.style.borderBottom, 'one hairline closes the strip').toMatch(/1px solid var\(--oc-ink-hairline\)/);
    expect(strip.querySelectorAll('svg').length, 'no icon in the strip').toBe(0);
  });

  test('edit mode: its words are kept, the phase mark the lifecycle\'s own label ("Saved", never "Draft")', async () => {
    const { strip, back } = await mountPage({ edit: true });
    expect(back.textContent.trim()).toBe('Back to list');
    expect(strip.textContent).toContain('Stoneford');
    const phase = strip.querySelector('span[title="In draft: changes are authorial, no timeline yet."]');
    expect(phase.textContent).toBe('Saved');
    expect(strip.textContent).toContain('Raw');
    const edited = [...strip.querySelectorAll('span[title]')].find((s) => s.title.startsWith('This dossier contains hand-edited prose.'));
    noBox(edited, 'the edited mark');
    expect(edited.textContent.trim()).toBe('Edited · 2');
    expect(edited.style.color).toMatch(ROOT_INK);
  });

  test('edit mode: the way back still goes back', async () => {
    const setDetail = vi.fn();
    storeState.editMode = true;
    const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
    const view = render(
      <SettlementDetail detail={detail} setDetail={setDetail} saves={[]} _setSaves={noop} linking={false} setLinking={noop}
        editNamesOpen={false} setEditNamesOpen={noop} handleLink={noop} removeNeighbour={noop} applyRename={noop} onLoad={noop} />,
    );
    storeState.editMode = false;
    fireEvent.click(view.getByRole('button', { name: /Back to list/ }));
    expect(setDetail).toHaveBeenCalledWith(null);
  });
});

describe('the dark bar carries the mark of hand-edited prose as one word of its facts', () => {
  const town = { name: 'Stoneford', tier: 'village', population: 120, config: {} };
  test('with a count, one word in the line of facts, its tip kept', async () => {
    const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
    const v = render(<DossierBar settlement={town} stressObj={null} saveId="save-1" readOnly edited={2} />);
    const word = v.getByTitle(/^This dossier contains hand-edited prose\./);
    expect(word.textContent).toBe('Edited · 2');
    expect(word.closest('.lk-db__facts'), 'in the bar\'s line of facts').not.toBeNull();
  });
  test('without one, nothing is drawn (the prop is additive)', async () => {
    const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
    const v = render(<DossierBar settlement={town} stressObj={null} saveId="save-1" readOnly />);
    expect(v.container.textContent).not.toContain('Edited');
  });
});

describe('the phase chip is a state word in the new look', () => {
  test('a saved draft reads "Saved" (the lifecycle label): no box, an ink of the page, its tip kept', async () => {
    storeState.phase = 'draft';
    const v = await mountBadge({ chipOnly: true });
    const chip = v.getByTitle('In draft: changes are authorial, no timeline yet.');
    noBox(chip, 'the Draft chip');
    expect(chip.style.color).toMatch(ROOT_INK);
    expect(chip.textContent).toBe('Saved');
  });

  test('Canon with its count, and Clock-bound: no box, inks of the page', async () => {
    storeState.phase = 'canon';
    storeState.isSettlementClockBound = () => true;
    const v = await mountBadge({ chipOnly: true });
    const chip = v.getByTitle('In canon: changes are logged as in-world events.');
    noBox(chip, 'the Canon chip');
    expect(chip.style.color).toMatch(ROOT_INK);
    expect(chip.textContent).toBe('Canon· 3');
    const clock = v.getByText('Clock-bound');
    noBox(clock, 'the Clock-bound mark');
    expect(clock.style.color).toMatch(ROOT_INK);
    storeState.phase = 'draft';
    storeState.isSettlementClockBound = () => false;
  });

  test('the Mark Canon verb is kept where the chip is not alone', async () => {
    storeState.phase = 'draft';
    const v = await mountBadge({ chipOnly: false });
    expect(v.getByRole('button', { name: /Mark Canon/ })).toBeTruthy();
  });
});
