/**
 * tests/store/enhancedFollows.test.js: whichever road writes a saved record, the enhanced settlement beside it is laid again from today's record, on the row,
 * on the open page and in the account.
 */
import { beforeEach, expect, test, vi } from 'vitest';

const persistSaveUpdate = vi.hoisted(() => vi.fn(async () => true));
vi.mock('../../src/store/campaignSliceShared.js', () => ({ persistSaveUpdate }));
const held = vi.hoisted(() => ({ state: /** @type {any} */ ({}), heard: /** @type {any[]} */ ([]) }));
vi.mock('../../src/store/heldStore.js', () => ({
  whenStoreHeld: (/** @type {any} */ fn) => fn({ getState: () => held.state, setState: (/** @type {any} */ draw) => draw(held.state), subscribe: (/** @type {any} */ hear) => { held.heard.push(hear); } }),
}));
import { enhancedFollowed } from '../../src/store/enhancedFollows.js';

const PERSON = { id: 'n1', name: 'Ana', goal: { short: 'Leave the ferry.' } };
const RECORD = { name: 'Fell', npcs: [PERSON] };
const ENHANCEMENT = { id: 'e1', made_at: 'x', choice: 'fine', over: [], words: [{ part: 'card:npc:n1', field: ['goal', 'short'], was: 'Leave the ferry.', text: 'She means to be gone.' }] };
const enhancedOf = (/** @type {any} */ record, short = 'She means to be gone.') => ({ ...record, npcs: [{ ...record.npcs[0], goal: { short } }], thesis: 'T' });
const change = async (/** @type {any} */ row) => {
  const was = held.state;
  held.state = { ...was, savedSettlements: [row] };
  for (const hear of held.heard) hear(held.state, was);
  await enhancedFollowed();
};
beforeEach(() => {
  persistSaveUpdate.mockClear();
  held.state = { activeSaveId: 's1', aiSettlement: enhancedOf(RECORD), savedSettlements: [{ id: 's1', settlement: RECORD, aiData: { aiSettlement: enhancedOf(RECORD), enhancement: ENHANCEMENT, dossierNotes: { dmNotes: 'mine' } } }],
    updateSavedSettlement: (/** @type {any} */ _id, /** @type {any} */ patch) => { held.state = { ...held.state, savedSettlements: [{ ...held.state.savedSettlements[0], ...patch }] }; } };
});

test('a changed fact is on the enhanced settlement at once, the text of the changed place gone, and back with the change taken back', async () => {
  const row = held.state.savedSettlements[0];
  const now = { ...RECORD, population: 12, npcs: [{ ...PERSON, goal: { short: 'Buy the ferry.' } }] };
  await change({ ...row, settlement: now });
  const laid = held.state.savedSettlements[0].aiData;
  expect(laid.aiSettlement).toEqual({ ...enhancedOf(now, 'Buy the ferry.'), population: 12 });
  expect(held.state.aiSettlement).toEqual(laid.aiSettlement);
  expect(laid.enhancement).toBe(ENHANCEMENT);
  expect(persistSaveUpdate).toHaveBeenCalledWith('s1', { aiData: laid });
  expect(laid.dossierNotes).toEqual({ dmNotes: 'mine' });
  await change({ ...held.state.savedSettlements[0], settlement: RECORD });
  expect(held.state.savedSettlements[0].aiData.aiSettlement.npcs[0].goal.short).toBe('She means to be gone.');
});
test('a row that brings its own narration, one that did not change, and one without an enhancement are left alone', async () => {
  const row = held.state.savedSettlements[0];
  await change({ ...row, settlement: { ...RECORD, population: 3 }, aiData: { ...row.aiData } });
  await change({ ...held.state.savedSettlements[0], name: 'other' });
  await change({ ...row, settlement: { ...RECORD, population: 4 }, aiData: { aiSettlement: {}, enhancement: null } });
  expect(persistSaveUpdate).not.toHaveBeenCalled();
});
test('the stamp a save puts on the record writes nothing again', async () => {
  const row = held.state.savedSettlements[0];
  await change({ ...row, settlement: { ...RECORD, publicProse: { a: 1 } } });
  expect(persistSaveUpdate).not.toHaveBeenCalled();
});
