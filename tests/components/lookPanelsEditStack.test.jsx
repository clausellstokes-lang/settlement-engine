/** @vitest-environment jsdom */
/**
 * LOOK PANELS B 1, part 2: THE EDIT FACE'S STACK IN THE NEW LOOK (the guard of each panel's mount, one describe a panel).
 *
 * The owner's order of 2026-12-14 ("get rid of the old look now in favor for the new look on all surfaces"); the look's
 * laws: no filled box, no rounded corner, no shadow, no icon that is not a logo, no new colour. Each panel a maker meets
 * after pressing "Edit Dossier" on a saved page is drawn with the kit's devices on a page of the kit (`lk-page`), its own
 * few rules in the lane's sheet (`src/styles/organicEditStack.css`). Every word, press, save and confirm is kept.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

const storeState = vi.hoisted(() => ({ aiSettlement: null }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(storeState) : storeState);
  useStore.subscribe = () => () => {}; useStore.getState = () => storeState; useStore.setState = () => {};
  return { useStore, default: useStore };
});

vi.mock('../../src/domain/coherence/checkDraftEdit.js', () => ({
  checkDraftEdit: () => [
    { severity: 'mismatch', message: 'The granary feeds more mouths than live here.', suggestedFixes: ['Raise the population', 'Shrink the granary'] },
    { severity: 'suggestion', message: 'A town this size usually keeps a watch.' },
  ],
}));

afterEach(cleanup);

/** A drawn box: an inline fill, an edge all round, a rounded corner or a shadow. */
function boxedInline(/** @type {Element} */ root) {
  return [root, ...root.querySelectorAll('*')].filter((n) => {
    const s = /** @type {HTMLElement} */ (n).style;
    if (!s) return false;
    return (s.background && s.background !== 'none') || (s.backgroundColor && s.backgroundColor !== 'transparent')
      || (s.border && !/^(none|0(px)?( none)?)$/.test(s.border)) || s.borderRadius || s.boxShadow;
  });
}
const RAW_HEX = /#[0-9a-f]{3,8}\b/i;

describe('the system state bar (SystemStateBar.jsx :: SystemStateGrid) in the new look', () => {
  const dim = (value, band, drivers = [], risks = []) => ({ value, band, drivers, risks });
  const STATE = {
    resilience: dim(62, 'stable', ['A walled market'], ['A thin granary']),
    volatility: dim(30, 'stable', ['Quiet guilds'], []),
    externalThreat: dim(55, 'strained', [], ['Raiders on the road']),
    resourcePressure: dim(20, 'stable'),
  };

  async function mount() {
    const { SystemStateGrid } = await import('../../src/components/settlement/SystemStateBar.jsx');
    const view = render(<SystemStateGrid systemState={STATE} />);
    return { view, grid: view.getByTestId('system-state-grid') };
  }

  test('a page of the kit with a section head; no box, no raw colour anywhere in it', async () => {
    const { grid } = await mount();
    expect(grid.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    const head = grid.querySelector('h2.lk-sechead__text');
    expect(head && head.textContent).toBe('Settlement state');
    expect(boxedInline(grid).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(grid.innerHTML), 'no raw colour').toBe(false);
    expect(grid.querySelectorAll('svg').length, 'no icon').toBe(0);
  });

  test('each dimension is a row of the kit: its label, the rating word with its measure, its figure', async () => {
    const { grid } = await mount();
    const rows = [...grid.querySelectorAll('[role="button"]')];
    expect(rows.length).toBe(4);
    const threat = rows.find((r) => r.title === 'External Threat: strained');
    expect(threat, 'the row keeps its title').toBeTruthy();
    expect(threat.querySelector('.lk-rating__word').textContent).toBe('Strained');
    expect(threat.querySelector('.lk-scale__fill').style.getPropertyValue('--lk-level')).toBe('55%');
    expect(threat.textContent).toContain('55');
  });

  test('a press opens the one row it presses, its description, drivers and risks; a second press elsewhere moves it', async () => {
    const { grid } = await mount();
    const rows = [...grid.querySelectorAll('[role="button"]')];
    fireEvent.click(rows[0]);
    expect(rows[0].textContent).toContain('Can the settlement absorb shocks?');
    expect(rows[0].textContent).toContain('Drivers:');
    expect(rows[0].textContent).toContain('A walled market');
    expect(rows[0].textContent).toContain('Risks:');
    fireEvent.keyDown(rows[2], { key: 'Enter' });
    // anchored: four lines above prove the first row printed 'Drivers:' while open, so this is a removal
    expect(rows[0].textContent).not.toContain('Drivers:');
    expect(rows[2].textContent).toContain('Raiders on the road');
  });
});

describe("the narrator's inline card (AIInlineCard.jsx) in the new look", () => {
  async function mount(extra = {}) {
    const AIInlineCard = (await import('../../src/components/settlement/AIInlineCard.jsx')).default;
    const onPolish = vi.fn();
    const view = render(<AIInlineCard settlement={{ name: 'Home' }} onPolish={onPolish} {...extra} />);
    return { view, onPolish, page: view.container.firstChild };
  }

  test('a page of the kit: its label, then its verbs; no card, no icon, no raw colour', async () => {
    const { page } = await mount({ creditCost: '2' });
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(page.querySelectorAll('svg').length, 'no icon').toBe(0);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
    expect(page.textContent).toContain('Want table-ready prose?');
    expect(page.textContent).toContain('Costs 2 credits.');
    expect(page.querySelectorAll('.lk-verb').length, 'the polish and the dismiss are verbs of the kit').toBe(2);
  });

  test('the polish calls its handler; the dismiss says its name in words and hides the card', async () => {
    const { view, onPolish } = await mount();
    fireEvent.click(view.getByRole('button', { name: 'Narrate with AI' })); // re-aimed: FRAME WORDS 1 (W-words, ruled) renamed the verb
    expect(onPolish).toHaveBeenCalled();
    const dismiss = view.getByRole('button', { name: 'Dismiss this suggestion for the session' });
    expect(dismiss.textContent.trim(), 'the shortest plain word its spoken name begins with (T-42 point 4 (c))').toBe('Dismiss');
    fireEvent.click(dismiss);
    expect(view.container.textContent).toBe('');
  });
});

describe('the provenance block (ProvenanceBlock.jsx) in the new look', () => {
  test("a page of the kit: its section head, then the kit's field list of its five rows; no card, no raw colour", async () => {
    Object.assign(storeState, { generatedAt: '2026-03-04T10:05:00Z', editedAt: null, canonizedAt: null, lastExportAt: null,
      getCampaignForSettlement: () => ({ name: 'The Iron Marches' }) });
    const ProvenanceBlock = (await import('../../src/components/settlement/ProvenanceBlock.jsx')).default;
    const { container } = render(<ProvenanceBlock save={{ id: 's1' }} />);
    const page = container.firstChild;
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.querySelector('h2.lk-sechead__text').textContent).toBe('Provenance');
    const labels = [...page.querySelectorAll('dl.lk-fields dt')].map((d) => d.textContent);
    expect(labels).toEqual(['Generated:', 'Last edited:', 'Canonized:', 'Last export:', 'Campaign:']);
    const values = [...page.querySelectorAll('dl.lk-fields dd')].map((d) => d.textContent);
    expect(values[2]).toBe('Draft');
    expect(values[4]).toBe('The Iron Marches');
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
  });
});

describe('the edit of names (SettlementDetailEditNames.jsx) in the new look', () => {
  const SETTLEMENT = {
    name: 'Stoneford',
    npcs: [{ id: 'n1', name: 'Wren Ashdown', role: 'Miller' }],
    powerStructure: { factions: [{ faction: 'Merchant Guild', category: 'economy' }] },
  };
  async function mount(extra = {}) {
    const EditNames = (await import('../../src/components/settlementDetail/SettlementDetailEditNames.jsx')).default;
    const props = { settlement: SETTLEMENT, editNamesOpen: true, setEditNamesOpen: vi.fn(), editingName: null,
      setEditingName: vi.fn(), editDraft: '', setEditDraft: vi.fn(), isCanonLocked: false, handleApplyRename: vi.fn(),
      ...extra };
    const view = render(<EditNames {...props} />);
    return { view, props, page: view.container.firstChild };
  }

  test("a page of the kit: its fold a verb of the kit, the kit's group labels, a ruled line a name; no box", async () => {
    const { view, page, props } = await mount();
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    const fold = view.getByRole('button', { name: /Edit Names/ });
    expect(fold.classList.contains('lk-verb')).toBe(true);
    expect(fold.getAttribute('aria-expanded')).toBe('true');
    expect(fold.textContent).toContain('Names of people and powers only');
    expect([...page.querySelectorAll('h3.lk-group')].map((h) => h.textContent)).toEqual(['NPCs', 'Powers']);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
    expect(page.textContent).toContain('Wren Ashdown');
    expect(page.textContent).toContain('Merchant Guild');
    fireEvent.click(fold);
    expect(props.setEditNamesOpen).toHaveBeenCalled();
  });

  test('a rename opens its field; Save applies it; the refusal is said under the row', async () => {
    const { view, props } = await mount({ editingName: { type: 'npc', id: 'n1', oldName: 'Wren Ashdown' }, editDraft: 'Ada',
      renameRefusal: { id: 'n1', line: 'That name is taken.' } });
    expect(view.getByRole('textbox', { name: 'Rename NPC Wren Ashdown' })).toBeTruthy();
    expect(view.getByRole('alert').textContent).toBe('That name is taken.');
    fireEvent.click(view.getByRole('button', { name: 'Save' }));
    expect(props.handleApplyRename).toHaveBeenCalledWith('npc', 'n1', 'Wren Ashdown', 'Ada');
  });
});

describe('the panel of coherence (CoherencePanel.jsx) in the new look', () => {
  test("a page of the kit: its section head with the count, each warning a ruled line, its suggestions after; no icon", async () => {
    Object.assign(storeState, { phase: 'draft', settlement: { name: 'Stoneford' } });
    const CoherencePanel = (await import('../../src/components/settlement/CoherencePanel.jsx')).default;
    const { container } = render(<CoherencePanel />);
    const page = container.firstChild;
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.querySelector('h2.lk-sechead__text').textContent).toBe('Coherence checks · 2');
    const lines = [...page.querySelectorAll('.lk-edit-rows > li')];
    expect(lines.map((l) => l.textContent)).toEqual([
      'The granary feeds more mouths than live here.Suggestions: Raise the population · Shrink the granary',
      'A town this size usually keeps a watch.',
    ]);
    expect(page.querySelectorAll('svg').length, 'no icon').toBe(0);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
  });
});

describe('the pending intentions (PendingIntentions.jsx) in the new look', () => {
  test('a page of the kit: its head and count, each order a ruled line, Edit and Cancel verbs keeping their spoken names', async () => {
    const cancelQueuedEvent = vi.fn();
    const stageComposerIntent = vi.fn();
    Object.assign(storeState, {
      activeSaveId: 's1', settlement: { name: 'Stoneford' }, cancelQueuedEvent, stageComposerIntent,
      campaigns: [{ id: 'c1', settlementIds: ['s1'], worldState: { canonizedAt: '2026-01-01',
        pendingEvents: [{ queueId: 'q1', saveId: 's1', event: { type: 'PLAGUE' } }] } }],
    });
    const PendingIntentions = (await import('../../src/components/settlement/PendingIntentions.jsx')).default;
    const { container, getByRole } = render(<PendingIntentions />);
    const page = container.firstChild;
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.querySelector('h2.lk-sechead__text').textContent).toBe('Queued for next World Pulse');
    expect(page.textContent).toContain('1 pending');
    expect(page.querySelector('.lk-edit-rows > li').textContent).toContain('Plague');
    expect(page.textContent).toContain('These resolve simultaneously with every settlement when the world map advances time.');
    expect(page.querySelectorAll('svg').length, 'no icon').toBe(0);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const edit = getByRole('button', { name: 'Reopen this queued order in the composer. Applying replaces it in place' });
    expect(edit.textContent.trim()).toBe('Edit');
    fireEvent.click(edit);
    expect(stageComposerIntent).toHaveBeenCalled();
    const cancel = getByRole('button', { name: 'Cancel this queued intention before the next World Pulse' });
    expect(cancel.textContent.trim()).toBe('Cancel');
    fireEvent.click(cancel);
    expect(cancelQueuedEvent).toHaveBeenCalledWith('c1', 'q1');
  });
});

describe('what changed (WhatChangedPanel.jsx) in the new look', () => {
  const before = {
    id: 'w1', name: 'Beforeton', population: 1000, config: {},
    institutions: [{ name: 'Temple of Healing' }],
    powerStructure: { factions: [{ faction: 'Council', archetype: 'government', power: 50 }] },
    economicState: { foodSecurity: { deficitPct: 0 } },
    activeConditions: [],
  };
  const after = {
    ...before,
    economicState: { foodSecurity: { deficitPct: 60 } },
    activeConditions: [{ archetype: 'famine', severity: 0.9, label: 'Famine', affectedSystems: ['food_security'] }],
    populationHistory: [1000, 950, 900],
  };

  test('a page of the kit: its section head and hint, each change a ruled line, the arc and the lens in words; no box', async () => {
    const WhatChangedPanel = (await import('../../src/components/settlement/WhatChangedPanel.jsx')).default;
    const { getByTestId } = render(<WhatChangedPanel priorSettlement={before} settlement={after} />);
    const page = getByTestId('what-changed-panel');
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.querySelector('h2.lk-sechead__text').textContent).toBe('What changed & why');
    expect(page.textContent).toContain('since the world last moved');
    const list = getByTestId('what-changed-list');
    expect(list.classList.contains('lk-edit-rows'), 'each change a ruled line').toBe(true);
    const food = list.querySelector('[data-variable="food_security"]');
    expect(food.textContent).toMatch(/Food security/);
    expect(food.querySelector('.lk-edit-delta--worse'), 'a fall in the rubric ink, by class').not.toBeNull();
    expect(getByTestId('population-arc').textContent).toBe('Population: 1,000 → 900 (-100)');
    expect(getByTestId('trend-lenses').textContent).toMatch(/^Population /);
    expect(page.querySelectorAll('svg').length, 'no icon').toBe(0);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
    expect(page.querySelectorAll('[style*="color"]').length, 'no inline ink').toBe(0);
  });
});

describe("the narrative archive's panel (NarrativeArchivePanel.jsx) in the new look", () => {
  const save = (n) => ({
    aiData: { aiSettlement: { thesis: 'Now.' }, eventNarrativeSnapshots: Array.from({ length: n }, (_, i) => ({
      eventId: `e${i + 1}`, ts: '2026-03-0' + (i + 1) + 'T10:00:00Z', aiSettlement: { thesis: `Before event ${i + 1}.` } })) },
    campaignState: { eventLog: Array.from({ length: n }, (_, i) => ({ event: { id: `e${i + 1}`, type: 'X' }, narrativeSummary: `Calamity ${i + 1}` })) },
  });

  test('a page of the kit: its fold a verb with its hint, each stamp a ruled line, the empty state in words; no box, no icon', async () => {
    const NarrativeArchivePanel = (await import('../../src/components/settlement/NarrativeArchivePanel.jsx')).default;
    const { getByTestId, getByRole, getAllByTestId } = render(<NarrativeArchivePanel save={save(2)} />);
    const page = getByTestId('narrative-archive');
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    const fold = getByRole('button', { name: /narrative archive/i });
    expect(fold.classList.contains('lk-verb'), 'the fold a verb of the kit').toBe(true);
    expect(fold.textContent).toBe('Narrative Archive (2) what the prose said before each event');
    expect(fold.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(fold);
    expect(fold.getAttribute('aria-expanded')).toBe('true');
    const entries = getAllByTestId('narrative-archive-entry');
    expect(entries.map((e) => e.parentElement.classList.contains('lk-edit-rows'))).toEqual([true, true]);
    expect(entries[0].textContent).toContain('Before: Calamity 2');
    expect(entries[0].textContent).toContain('Before event 2.');
    expect(page.querySelectorAll('svg').length, 'no icon').toBe(0);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
    cleanup();
    const empty = render(<NarrativeArchivePanel save={save(0)} />);
    fireEvent.click(empty.getByRole('button', { name: /narrative archive/i }));
    const note = empty.getByRole('note', { name: 'No archived versions yet.' });
    expect(boxedInline(note), 'the empty state in words, no box').toEqual([]);
  });
});

describe("the network's effects (SettlementDetailNetworkEffectsPanel.jsx) in the new look", () => {
  const save = (id, name, neighbours = []) => ({ id, name, settlement: { name, neighbourNetwork: neighbours, tier: 'town' }, config: {}, tier: 'town' });
  const PAIR = [
    save('a', 'Aford', [{ id: 'b', neighbourName: 'Bton', relationshipType: 'hostile' }]),
    save('b', 'Bton', [{ id: 'a', neighbourName: 'Aford', relationshipType: 'hostile' }]),
  ];

  test("a page of the kit: its section head names the group, the advisory describes it, each category and source a ruled line; no box, no dot", async () => {
    Object.assign(storeState, { campaigns: [] });
    const { default: NetworkEffectsPanel, NETWORK_EFFECTS_ADVISORY } =
      await import('../../src/components/settlementDetail/SettlementDetailNetworkEffectsPanel.jsx');
    const { container } = render(<NetworkEffectsPanel settlementId="a" saves={PAIR} relColors={{ hostile: '#8b1a1a' }} />);
    const page = container.firstChild;
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.getAttribute('role')).toBe('group');
    const head = page.querySelector('h2.lk-sechead__text');
    expect(head.textContent).toBe('Network effects');
    expect(page.getAttribute('aria-labelledby')).toBe(head.id);
    expect(page.querySelector(`#${page.getAttribute('aria-describedby')}`).textContent).toBe(NETWORK_EFFECTS_ADVISORY);
    const rows = [...page.querySelectorAll('.lk-edit-rows')];
    expect(rows.length, 'the categories and the sources, each a list of ruled lines').toBe(2);
    expect(rows[1].textContent).toContain('Bton');
    expect(rows[1].querySelector('.lk-word'), "the relationship the clerk's word").not.toBeNull();
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box, no dot, no tinted chip').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
  });
});

describe("the versions' comparison panel (VersionDiffView.jsx) in the new look", () => {
  const earlier = { id: 'a', ts: '2024-03-01T00:00:00Z', label: 'Before session 3', snapshot: { name: 'Hollowmere', population: 2000 } };
  const later = { id: 'b', ts: '2024-03-10T00:00:00Z', label: 'After session 3', snapshot: { name: 'Hollowmere', population: 2400 } };

  test("a page of the kit: its head, the two points, Close a verb, what was written the kit's schedule; no box", async () => {
    const VersionDiffView = (await import('../../src/components/settlement/VersionDiffView.jsx')).default;
    const onClose = vi.fn();
    const { getByRole } = render(<VersionDiffView earlier={earlier} later={later} onClose={onClose} />);
    const page = getByRole('region', { name: 'Snapshot comparison' });
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.querySelector('.lk-sechead__text').textContent).toBe('Comparing two snapshots');
    const close = getByRole('button', { name: 'Close comparison' });
    expect(close.classList.contains('lk-verb'), 'Close a verb of the kit').toBe(true);
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalled();
    const table = page.querySelector('.lk-schedule table');
    expect(table, "what was written is the kit's schedule").not.toBeNull();
    expect([...table.querySelectorAll('thead th')].map((t) => t.textContent)).toEqual(['Part', 'Earlier', 'Later']);
    expect([...table.querySelectorAll('tbody tr')][0].textContent).toBe('Population2,0002,400');
    expect(page.textContent).toContain('Words and figures (1)');
    // The card of a regeneration's changes (`primitives/RegenerationDeltaCard.jsx`) is a shared part this lane does not
    // change: it is mounted as before, and the panel's own nodes alone are judged.
    const card = page.querySelector('[aria-label="Regeneration delta summary"]');
    expect(card, 'the card mounted as before').not.toBeNull();
    const own = boxedInline(page).filter((n) => !card.contains(n));
    expect(own.map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    const ownHtml = page.innerHTML.replace(card.outerHTML, '');
    expect(RAW_HEX.test(ownHtml), 'no raw colour').toBe(false);
  });
});

describe("the page of decrees (edit/DecreeRegistryPage.jsx) in the new look", () => {
  const entry = (id, status, orderIndex, extra = {}) => ({ id, status, orderIndex, addedBy: 'dm', op: { type: 'raise', target: { kind: 'wall', id } }, ...extra });
  const DECREES = [
    entry('d1', 'pending', 0),
    entry('d2', 'pending', 1, { addedBy: 'guard', op: { type: 'build', requires: ['mason'] } }),
    entry('d3', 'applied', 0),
    entry('d4', 'withdrawn', 0, { withdrawnReason: { was: 'the old gate' } }),
  ];
  const VERDICT = { guards: [{ id: 'g1', entryId: 'd2', kind: 'prerequisite', message: 'A mason is wanted first.', offers: ['fulfil', 'self'] }], unevaluated: ['tithes'] };

  test("a page of the kit: its section head, each status the kit's group label, each entry a ruled line, each control a verb; no box", async () => {
    const DecreeRegistryPage = (await import('../../src/components/edit/DecreeRegistryPage.jsx')).default;
    const reorder = vi.fn(); const withdraw = vi.fn(); const onReopen = vi.fn(); const onGuardOffer = vi.fn();
    const { getByTestId } = render(
      <DecreeRegistryPage saveId="s1" decrees={DECREES} verdict={VERDICT} actions={{ reorder, withdraw }} onReopen={onReopen}
        onGuardOffer={onGuardOffer} chronicleHref={() => '#chronicle'} rewindLimit={3} realmRung />,
    );
    const page = getByTestId('decree-registry-page');
    expect(page.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(page.querySelector('h2.lk-sechead__text').textContent).toBe('Decrees');
    expect([...page.querySelectorAll('h3.lk-group')].map((h) => h.textContent)).toEqual(['Waiting', 'Applied', 'Withdrawn']);
    expect([...page.querySelectorAll('ol.lk-edit-rows > li[data-testid="decree-entry"]')].length, 'each entry a ruled line').toBe(4);
    const buttons = [...page.querySelectorAll('button')];
    expect(buttons.length).toBe(10);
    expect(buttons.filter((b) => !b.classList.contains('lk-verb')).map((b) => b.textContent), 'each control a verb of the kit').toEqual([]);
    expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
    expect(page.querySelectorAll('svg').length, 'no icon').toBe(0);
    // Every press reaches its seam as before.
    fireEvent.click(page.querySelector('[data-testid="decree-move-down"]'));
    expect(reorder).toHaveBeenCalledWith({ saveId: 's1', entryId: 'd1', toIndex: 1 });
    fireEvent.click(page.querySelector('[data-testid="decree-guard-offer"][data-offer="fulfil"]'));
    expect(onGuardOffer).toHaveBeenCalledWith(VERDICT.guards[0], 'fulfil');
    expect(page.querySelector('[data-testid="decree-chronicle-link"]').textContent).toBe('Read its chronicle line');
  });
});

describe("the card's dialog (edit/CardEditorDialog.jsx) in the new look", () => {
  test("its body a page of the kit: the notice a line of the kit in the rubric ink, Save the kit's main verb; no box", async () => {
    const CardEditorDialog = (await import('../../src/components/edit/CardEditorDialog.jsx')).default;
    const { t } = await import('../../src/copy/index.js');
    const view = render(
      <CardEditorDialog open cardType="npc" entityId="npc-1" values={{ name: 'Mara' }} world={null} seed="s" phase="canon"
        apply={async () => ({ ok: true })} onClose={() => {}} />,
    );
    const body = view.baseElement.querySelector('[role="dialog"] .lk-page');
    expect(body, 'the body a page of the kit').not.toBeNull();
    const notice = body.querySelector('.lk-edit-notice');
    expect(notice, 'the canon notice a line of the kit').not.toBeNull();
    expect(notice.querySelector('.lk-edit-kicker').textContent).toBe(t('edit.dialog.refusalRubric'));
    expect(notice.textContent).toBe(`${t('edit.dialog.refusalRubric')}${t('edit.dialog.canonNotice')}`);
    const save = [...body.querySelectorAll('button')].find((b) => b.textContent === t('edit.dialog.save'));
    expect(save.classList.contains('lk-verb--main'), "Save the kit's main verb").toBe(true);
    expect(save.disabled).toBe(true);
    expect([body, notice, ...notice.querySelectorAll('*')].filter((n) => boxedInline(n).includes(n)).map((n) => n.outerHTML.slice(0, 80)),
      'no drawn box').toEqual([]);
    expect(body.getAttribute('style'), 'no inline layout on the body').toBeNull();
  });
});

describe('the edit shell (edit/EditModeShell.jsx) in the new look', () => {
  const SETTLEMENT = {
    id: 'save-1', name: 'Stoneford', tier: 'town', culture: 'germanic',
    npcs: [{ id: 'npc-1', name: 'Alda', role: 'Reeve', status: 'active', note: '' }],
    institutions: [{ id: 'inst-1', name: 'The Mill', category: 'trade', state: 'sound' }],
    powerStructure: { governingName: 'Alda', factions: [{ id: 'fac-1', faction: 'The Guild', category: 'trade', power: 40 }] },
    config: { terrainType: 'plains', culture: 'germanic' },
  };
  function seat(admitted) {
    Object.assign(storeState, {
      userPrefs: { editorMode: 'plain' }, settlement: SETTLEMENT, savedSettlements: [], activeSaveId: 'save-1',
      lastSeed: 'seed-1', phase: 'draft', canEditSettlement: () => admitted, setUserPref: () => {}, lastRefusal: null,
    });
  }
  afterEach(() => { for (const key of Object.keys(storeState)) if (key !== 'aiSettlement') delete storeState[key]; });

  test("a page of the kit: its head, the register's four group labels, every control a verb, Done the main verb; no box", async () => {
    seat(true);
    const EditModeShell = (await import('../../src/components/edit/EditModeShell.jsx')).default;
    const { t } = await import('../../src/copy/index.js');
    const { container } = render(<EditModeShell />);
    const shell = container.querySelector('section');
    expect(shell.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    expect(shell.querySelector(':scope > .lk-sechead h2.lk-sechead__text').textContent).toBe(t('edit.shell.title'));
    expect([...shell.querySelectorAll(':scope > h3.lk-group')].map((h) => h.textContent))
      .toEqual(['edit.shell.cardsHead', 'edit.shell.actsHead', 'edit.shell.counterpartiesHead', 'edit.shell.derivedHead'].map((k) => t(k)));
    const own = [...shell.querySelectorAll('button')].filter((b) => !b.closest('[data-testid="decree-registry-page"]'));
    expect(own.length).toBeGreaterThan(10);
    expect(own.filter((b) => !b.classList.contains('lk-verb')).map((b) => b.textContent), 'each control a verb of the kit').toEqual([]);
    const done = own.find((b) => b.textContent === t('edit.shell.done'));
    expect(done.classList.contains('lk-verb--main'), "Done the kit's main verb").toBe(true);
    expect(boxedInline(shell).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect([shell, ...shell.querySelectorAll('*')].filter((n) => n.getAttribute('style') && !n.closest('button')).map((n) => n.outerHTML.slice(0, 80)),
      'no inline layout').toEqual([]);
    expect(RAW_HEX.test(shell.innerHTML), 'no raw colour').toBe(false);
  });

  test('the refused face: the head and one notice of the kit, its role alert kept', async () => {
    seat(false);
    const EditModeShell = (await import('../../src/components/edit/EditModeShell.jsx')).default;
    const { t } = await import('../../src/copy/index.js');
    const { container, getAllByRole } = render(<EditModeShell />);
    const shell = container.querySelector('section');
    expect(shell.classList.contains('lk-page'), 'a page of the kit').toBe(true);
    const alerts = getAllByRole('alert');
    expect(alerts.length).toBe(1);
    expect(alerts[0].classList.contains('lk-edit-notice')).toBe(true);
    expect(alerts[0].textContent).toBe(`${t('edit.shell.refusalRubric')}${t('edit.shell.refusalGated')}`);
    expect(boxedInline(shell).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
  });
});
