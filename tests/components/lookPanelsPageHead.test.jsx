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
    const edited = [...root.querySelectorAll('span[title]')].find((s) => s.title.startsWith('Edited NPCs are kept when NPCs are regenerated'));
    expect(edited, 'the edited mark is the bar\'s in read mode').toBeUndefined();
  });

  // RE-AIMED (CURES REDS 2, unit 4): the twentieth chair's T-51 point 1 (i) (DRAFT ACTIONS 6, unit 2b) draws the head strip in
  // NEITHER mode: edit mode's verbs stand in the bookmarks' box, and the strip's words (the phase's label, the narrative's
  // state, the count of hand edits) stand in the dark bar's line of facts (DRAFT ACTIONS 4 unit 3 and 5). The way back is the
  // site's own "Library"; the bar is handed `onBack` and does not read it.
  test('edit mode: the strip is not drawn either (no way back, no phase mark, no raw mark, no edited mark on the page)', async () => {
    const { view, back, root } = await mountPage({ edit: true });
    expect(back, 'no "Back to list" in edit mode').toBeNull();
    expect(root.getAttribute('data-testid'), 'the page itself still stands').toBe('settlement-detail');
    expect(view.queryByTitle('No narrative'), 'no raw mark on the page').toBeNull();
    const edited = [...root.querySelectorAll('span[title]')].find((s) => s.title.startsWith('Edited NPCs are kept when NPCs are regenerated'));
    expect(edited, 'the edited mark is the bar\'s').toBeUndefined();
  });

  test('edit mode: the phase mark of a canon town stands in the bar\'s line of facts; a town not yet canon prints none (no "Saved", no "Draft")', async () => {
    storeState.phase = 'canon'; // RE-AIMED (the owner's order of 2026-12-23, "remove the word saved in the black bar"): "Canon" is the control now
    const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
    const PhaseBadge = (await import('../../src/components/settlement/PhaseBadge.jsx')).default;
    const town = { name: 'Stoneford', tier: 'village', population: 120, config: {} };
    const bar = () => render(<DossierBar settlement={town} stressObj={null} saveId="save-1" readOnly narrated={false} editedCount={2}
      chip={<PhaseBadge chipOnly />} />);
    const v = bar();
    storeState.phase = 'draft';
    const facts = v.container.querySelector('.lk-db__facts');
    expect(v.container.textContent).toContain('Stoneford');
    expect(v.getByTitle('Changes are logged as in-world events.').textContent).toBe('Canon· 3 events');
    // RE-AIMED (FIXES 6, (BB)): the owner's word of 2026-12-19, "Remove the raw in the black.": no "Raw" in the bar's facts; the
    // phase mark above is its positive control
    expect(facts.textContent).toContain('Canon');
    // anchored: the same line of facts is found to hold "Canon" on the line above
    expect(facts.textContent).not.toContain('Simulated'); // RE-AIMED (WORDS 2, group A row 3): the raw state's word is now "Simulated"
    // RE-AIMED (row 459): the count of hand edits left the bar; the phase mark above is its positive control
    expect(facts.textContent).not.toContain('hand edit'); // anchored: the same line of facts is found to hold "Canon" above
    expect([...facts.querySelectorAll('span[title]')].filter((s) => /^Edited NPCs/.test(s.title))).toEqual([]);
    expect(facts.querySelectorAll('svg').length, 'no icon in the line of facts').toBe(0);
    cleanup();
    const plain = bar();
    expect(plain.container.textContent, 'positive control: the bar is drawn').toContain('Stoneford');
    // anchored: the town's name is asserted in the same bar on the line above
    expect(plain.container.textContent).not.toMatch(/Saved|Draft|Canon/);
  });

  test('edit mode: the page draws no way back of its own and never leaves by itself', async () => {
    const setDetail = vi.fn();
    storeState.editMode = true;
    const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
    const view = render(
      <SettlementDetail detail={detail} setDetail={setDetail} saves={[]} _setSaves={noop} linking={false} setLinking={noop}
        editNamesOpen={false} setEditNamesOpen={noop} handleLink={noop} removeNeighbour={noop} applyRename={noop} onLoad={noop} />,
    );
    storeState.editMode = false;
    expect(view.queryByRole('button', { name: /Back to list/ })).toBeNull();
    expect(setDetail).not.toHaveBeenCalled();
  });
});

describe('the dark bar says nothing of hand edits (RE-AIMED, row 459: the count left it)', () => {
  const town = { name: 'Stoneford', tier: 'village', population: 120, config: {} };
  test('handed a count, it draws no word of it and no tip', async () => {
    const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
    const v = render(<DossierBar settlement={town} stressObj={null} saveId="save-1" readOnly editedCount={2} />);
    expect(v.container.textContent, 'positive control: the bar is drawn, with the town\'s name').toContain('Stoneford');
    expect(v.container.textContent).not.toContain('hand edit'); // anchored: the line above read this same bar
    expect(v.queryByTitle(/^Edited NPCs are kept/)).toBeNull();
  });
  test('without one, nothing is drawn (the prop is additive)', async () => {
    const DossierBar = (await import('../../src/components/organic/DossierBar.jsx')).default;
    const v = render(<DossierBar settlement={town} stressObj={null} saveId="save-1" readOnly />);
    expect(v.container.textContent, 'positive control: the bar is drawn, with the town\'s name').toContain('Stoneford');
    // anchored: the line above proves the bar's text was read
    expect(v.container.textContent).not.toContain('Edited');
  });
});

describe('the phase chip is a state word in the new look', () => {
  // RE-AIMED (the owner's order of 2026-12-23): the chip alone, which the dark bar prints, says nothing of a settlement not yet canon
  test('a saved draft: the chip alone draws nothing', async () => {
    storeState.phase = 'draft';
    const v = await mountBadge({ chipOnly: true });
    expect(v.container.childNodes).toHaveLength(0);
  });

  test('beside its verb a saved draft reads "Saved" (the lifecycle label): no box, an ink of the page', async () => {
    storeState.phase = 'draft';
    const v = await mountBadge({ chipOnly: false });
    // RE-AIMED (WORDS 2, group A row 11): the draft chip's hover note is cut; the chip is found by its word
    const chip = v.getByText('Saved');
    expect(chip.getAttribute('title'), 'the draft chip carries no hover note').toBeNull();
    noBox(chip, 'the Draft chip');
    expect(chip.style.color).toMatch(ROOT_INK);
    expect(chip.textContent).toBe('Saved');
  });

  test('Canon with its count, and Clock-bound: no box, inks of the page', async () => {
    storeState.phase = 'canon';
    storeState.isSettlementClockBound = () => true;
    const v = await mountBadge({ chipOnly: true });
    const chip = v.getByTitle('Changes are logged as in-world events.');
    noBox(chip, 'the Canon chip');
    expect(chip.style.color).toMatch(ROOT_INK);
    expect(chip.textContent).toBe('Canon· 3 events');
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
