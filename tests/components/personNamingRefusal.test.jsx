/** @vitest-environment jsdom */
/**
 * tests/components/personNamingRefusal.test.jsx — POINT 124d, CUT-3: K12-S22 (3) AND K12-S23 (the fourteenth chair's rulings of
 * 02:42 and 02:50 UTC on 2026-12-02). A DOOR THAT GIVES A NEW PERSON A NAME refuses, AT AUTHORING, a name another entity of the
 * town already goes by (the rename's guard with the new person standing in the town: `personRename.js ::
 * personNamingCollision`), each in its own form, visibly: the event composer's Apply and its batch cart (the refusal box; nothing
 * reaches the store), the card editor's add-person errand (its refusal line), the Surveyor's applied proposal (a veto the
 * command reports). NEVER in the mutator: a stored log holding such a person still replays whole (the mutator is the line's).
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EVENT_REGISTRY } from '../../src/domain/events/registryFull.js';
import { personNamingCollision } from '../../src/domain/personRename.js';
import { eventsNamingCollision } from '../../src/components/edit/personNameRefusal.js';
import { applyEvent as domainApplyEvent } from '../../src/domain/events/applyEvent.js';
import CardEditorDialog from '../../src/components/edit/CardEditorDialog.jsx';

let state;
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(state);
  useStore.getState = () => state;
  return { useStore };
});
import EventComposer from '../../src/components/settlement/EventComposer.jsx';

const TOWN = () => ({
  name: 'Greenhollow', config: {},
  npcs: [
    { id: 'n1', name: 'Fang Sun (the dairy farmer)', role: 'Dairy farmer', status: 'active' },
    { id: 'n2', name: 'Fang Sun (the stable keeper)', role: 'Stable keeper', status: 'active' },
    { id: 'n3', name: 'Peiyun Yang', role: 'Reeve', status: 'active' },
    { id: 'n4', name: 'Odo Brask', role: 'Miller', status: 'dead' },
  ],
  institutions: [{ id: 'i1', name: 'The Old Mill' }],
  powerStructure: { factions: [{ id: 'f1', faction: 'Merchant Guild', power: 40 }] },
});
const baseState = (overrides = {}) => ({
  phase: 'canon', settlement: TOWN(), previewEvent: vi.fn(), applyEvent: vi.fn((event) => ({ event })), dismissPreview: vi.fn(),
  pendingPreview: null, previewEventBatch: vi.fn(), applyEventBatch: vi.fn(() => ({ ok: true, warnings: [], logEntries: [] })),
  pendingBatchPreview: null, dismissBatchPreview: vi.fn(), customContent: {}, activeSaveId: 'save-1', canUseCustomContent: () => false,
  setPurchaseModalOpen: vi.fn(), savedSettlements: [], campaigns: [], requestNarrative: vi.fn(), aiSettlement: null, aiDailyLife: null,
  composerIntent: null, stageComposerIntent: vi.fn(), isSettlementClockBound: () => false, ...overrides,
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const B = 'Fang Sun is already how this settlement names Fang Sun (the dairy farmer), so the new person needs another name.';

describe('the domain: a new person standing in the town', () => {
  test('refused: x, b, a first name, a surname, a house, a power, the town, a DEAD card\'s name (K12-S22 (1)); free: a name no one goes by', () => {
    const rec = TOWN();
    for (const [name, held, kind, holder] of [['Fang Sun (the stable keeper)', true, 'person', 'Fang Sun (the stable keeper)'], ['Fang Sun', false, 'person', 'Fang Sun (the dairy farmer)'],
      ['Peiyun', false, 'person', 'Peiyun Yang'], ['Yang', false, 'person', 'Peiyun Yang'], ['The Old Mill', true, 'institution', 'The Old Mill'],
      ['Merchant Guild', true, 'power', 'Merchant Guild'], ['Greenhollow', true, 'town', 'Greenhollow'], ['Odo Brask', true, 'person', 'Odo Brask']]) {
      expect(personNamingCollision(rec, name), name).toEqual({ name, held, holder, kind });
    }
    expect(personNamingCollision(rec, 'Odalric Venn')).toBe(null);
  });
  test('the events: ADD_NPC; ASSIGN_NPC_TO_ROLE to an existing card names no one new; to an unknown colliding name refused; a batch reads its own earlier newcomers', () => {
    const rec = TOWN();
    expect(eventsNamingCollision(rec, [{ type: 'ADD_NPC', targetId: 'Fang Sun' }])?.collision.name).toBe('Fang Sun');
    expect(eventsNamingCollision(rec, [{ type: 'ASSIGN_NPC_TO_ROLE', targetId: 'Peiyun Yang' }])).toBe(null);
    expect(eventsNamingCollision(rec, [{ type: 'ASSIGN_NPC_TO_ROLE', targetId: 'Peiyun' }])?.collision.holder).toBe('Peiyun Yang');
    expect(eventsNamingCollision(rec, [{ type: 'ADD_NPC', targetId: 'Odalric Venn' }, { type: 'ADD_NPC', targetId: 'Venn' }])).toMatchObject({ index: 1, collision: { name: 'Venn', holder: 'Odalric Venn' } });
    expect(eventsNamingCollision(rec, [{ type: 'ADD_NPC', targetId: 'Odalric Venn' }, { type: 'KILL_NPC', targetId: 'Peiyun' }])).toBe(null);
  });
});

describe('the event composer refuses at authoring, in its own box; nothing reaches the store', () => {
  const typeName = (container, name) => {
    fireEvent.change(screen.getByLabelText('Event type'), { target: { value: 'ADD_NPC' } });
    fireEvent.change(screen.getByPlaceholderText(EVENT_REGISTRY.ADD_NPC.targetPrompt), { target: { value: name } });
  };
  test('Apply: "Fang Sun" refused with the line, the form kept; "Odalric Venn" applied', () => {
    state = baseState();
    const { container } = render(<EventComposer />);
    typeName(container, 'Fang Sun');
    fireEvent.click(screen.getByRole('button', { name: /Apply to Timeline/ }));
    expect(state.applyEvent).not.toHaveBeenCalled();
    expect(container.textContent).toContain(`✕ The world refuses: ${B}`);
    expect(screen.getByPlaceholderText(EVENT_REGISTRY.ADD_NPC.targetPrompt).value).toBe('Fang Sun');
    typeName(container, 'Odalric Venn');
    fireEvent.click(screen.getByRole('button', { name: /Apply to Timeline/ }));
    expect(state.applyEvent).toHaveBeenCalledTimes(1);
  });
  test('the batch cart: a cart holding a colliding newcomer applies nothing, keeps the cart and says the line once', () => {
    state = baseState();
    const { container } = render(<EventComposer />);
    typeName(container, 'Odalric Venn');
    fireEvent.click(screen.getByRole('button', { name: /Add to batch/ }));
    typeName(container, 'Venn');
    fireEvent.click(screen.getByRole('button', { name: /Add to batch/ }));
    fireEvent.click(screen.getByRole('button', { name: /Apply 2 to timeline/ }));
    expect(state.applyEventBatch).not.toHaveBeenCalled();
    expect(container.textContent).toContain('✕ Venn is already how this settlement names Odalric Venn, so the new person needs another name.');
    expect(container.textContent.includes('✕ ✕')).toBe(false);
  });
});

describe('FINAL 6 (7), K12-S33: AT AUTHORING THE GUARD READS THE QUEUE TOO (a clock-bound town\'s queued newcomers count as held)', () => {
  const queued = (...events) => ({ activeSaveId: 'save-1', campaigns: [{ id: 'c1', worldState: { pendingEvents: [
    ...events.map((event, i) => ({ queueId: `q${i}`, saveId: 'save-1', event })),
    { queueId: 'qx', saveId: 'save-OTHER', event: { type: 'ADD_NPC', targetId: 'Brannoc Hale' } }] } }] });
  test('the domain: a name already queued for another person here is held; another save\'s queue is not read; a bare base of a queued name is a form', () => {
    const st = queued({ type: 'ADD_NPC', targetId: 'Odalric Venn (the cook)' });
    expect(eventsNamingCollision(TOWN(), [{ type: 'ADD_NPC', targetId: 'Odalric Venn (the cook)' }], st)?.collision).toMatchObject({ name: 'Odalric Venn (the cook)', held: true, kind: 'person' });
    expect(eventsNamingCollision(TOWN(), [{ type: 'ADD_NPC', targetId: 'Odalric Venn' }], st)?.collision).toMatchObject({ name: 'Odalric Venn', holder: 'Odalric Venn (the cook)' });
    expect(eventsNamingCollision(TOWN(), [{ type: 'ADD_NPC', targetId: 'Brannoc Hale' }], st), 'another save\'s queue').toBe(null);
    expect(eventsNamingCollision(TOWN(), [{ type: 'ADD_NPC', targetId: 'Odalric Venn (the cook)' }], null), 'no state, no queue').toBe(null);
    // K12-S34 (3): the lookup arm reads the queue too: a case or spacing variant of a queued name
    for (const v of ['odalric venn (the cook)', 'Odalric  Venn (the cook)']) expect(eventsNamingCollision(TOWN(), [{ type: 'ADD_NPC', targetId: v }], st)?.collision, v).toMatchObject({ holder: 'Odalric Venn (the cook)' });
  });
  test('the composer\'s Apply: a second naming of a queued name is refused with the sentence, nothing reaches the store', () => {
    state = baseState(queued({ type: 'ADD_NPC', targetId: 'Odalric Venn' }));
    const { container } = render(<EventComposer />);
    fireEvent.change(screen.getByLabelText('Event type'), { target: { value: 'ADD_NPC' } });
    fireEvent.change(screen.getByPlaceholderText(EVENT_REGISTRY.ADD_NPC.targetPrompt), { target: { value: 'Odalric Venn' } });
    fireEvent.click(screen.getByRole('button', { name: /Apply to Timeline/ }));
    expect(state.applyEvent).not.toHaveBeenCalled();
    expect(container.textContent).toContain('✕ The world refuses: Odalric Venn is already the name of another person here, so the new person needs another name.');
  });
});

describe('FINAL 6 (10), Y15: the batch cart reads the TOWN, not only its own newcomers', () => {
  test('a cart of ONE newcomer named for another\'s bare base ("Fang Sun") applies nothing and says the line', () => {
    state = baseState();
    const { container } = render(<EventComposer />);
    fireEvent.change(screen.getByLabelText('Event type'), { target: { value: 'ADD_NPC' } });
    fireEvent.change(screen.getByPlaceholderText(EVENT_REGISTRY.ADD_NPC.targetPrompt), { target: { value: 'Fang Sun' } });
    fireEvent.click(screen.getByRole('button', { name: /Add to batch/ }));
    fireEvent.click(screen.getByRole('button', { name: /Apply 1 to timeline/ }));
    expect(state.applyEventBatch).not.toHaveBeenCalled();
    expect(container.textContent).toContain(`✕ ${B}`);
  });
});

describe('K12-S26: the composer reads the save\'s AI copy too (a name only the narration uses)', () => {
  const typeName = (name) => {
    fireEvent.change(screen.getByLabelText('Event type'), { target: { value: 'ADD_NPC' } });
    fireEvent.change(screen.getByPlaceholderText(EVENT_REGISTRY.ADD_NPC.targetPrompt), { target: { value: name } });
  };
  const PACT = 'The Ashen Pact already appears in this settlement\'s text, so the new person needs another name.';
  test('Apply and the batch cart: "The Ashen Pact", a name the copy\'s thesis uses, refused with the text line', () => {
    state = baseState({ aiSettlement: { ...TOWN(), thesis: 'The Ashen Pact still binds the valley.' } });
    expect(personNamingCollision(TOWN(), 'The Ashen Pact'), 'the premise: the record alone does not use it').toBe(null);
    const { container } = render(<EventComposer />);
    typeName('The Ashen Pact');
    fireEvent.click(screen.getByRole('button', { name: /Apply to Timeline/ }));
    expect(state.applyEvent).not.toHaveBeenCalled();
    expect(container.textContent).toContain(`✕ The world refuses: ${PACT}`);
    fireEvent.click(screen.getByRole('button', { name: /Add to batch/ }));
    fireEvent.click(screen.getByRole('button', { name: /Apply 1 to timeline/ }));
    expect(state.applyEventBatch).not.toHaveBeenCalled();
    expect(container.textContent).toContain(`✕ ${PACT}`);
  });
});

describe('the card editor\'s add-person errand says the refusal in its line', () => {
  test('a create refused `name_taken` shows the naming line, the door open', async () => {
    const collision = personNamingCollision(TOWN(), 'Fang Sun');
    const closed = vi.fn();
    const view = render(<CardEditorDialog open mode="create" cardType="npc" entityId="new" values={{}} world={{ institutions: [{ role: 'Reeve', name: 'The Reeve' }] }} seed="s" phase="draft" onClose={closed}
      create={async () => ({ ok: false, reason: 'name_taken', errors: [], collision })} />);
    const confirm = [...view.container.querySelectorAll('button')].find((b) => /Confirm|Create|Add/i.test(b.textContent));
    expect(confirm, 'the create errand renders its confirm').toBeTruthy();
    await act(async () => { fireEvent.click(confirm); });
    expect(view.container.textContent).toContain(B);
    expect(closed).toHaveBeenCalledTimes(0);
  });
});

describe('a REPLAY never meets the guard (K12-S23): the mutator is the line\'s', () => {
  test('a stored log holding a now-colliding added person replays whole: the person is added, no veto', () => {
    let rec = TOWN();
    const log = [{ id: 'ev_a', type: 'ADD_NPC', targetId: 'Fang Sun', payload: { role: 'Cook' } }, { id: 'ev_b', type: 'ADD_NPC', targetId: 'Peiyun' }];
    for (const event of log) {
      const out = domainApplyEvent({ settlement: rec, systemState: null, event });
      expect(out.veto ?? null, event.targetId).toBe(null);
      rec = out.nextSettlement;
    }
    expect(rec.npcs.map((n) => n.name)).toEqual([...TOWN().npcs.map((n) => n.name), 'Fang Sun', 'Peiyun']);
  });
  test('the mutator names no guard (a source scan, anchored)', () => {
    const src = readFileSync('src/domain/events/mutateEntities.js', 'utf8');
    expect(src.includes('function addNpc(s, event)'), 'anchor: the mutator read').toBe(true);
    expect(['npc_name_taken', 'personRename', 'namingGuard', 'personNamingCollision'].filter((w) => src.includes(w))).toEqual([]);
  });
});
