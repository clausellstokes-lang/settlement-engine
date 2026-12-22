/** @vitest-environment jsdom */
/**
 * tests/ui/cardEyeShowFails.test.jsx: A SHOW OF A CARD DRAWN UNDER MORE THAN ONE ID THAT FAILS PART WAY (RENAME 3, the fresh reader's
 * first fault on the kit's card eye, label S4's second part): the page and the store's row read exactly what the server's row holds,
 * each address the show opened before the failure open, every other one closed. The kit's own eye is pressed
 * (`editKit/editKitState.js :: useEditKitState`), the server's door failing on its second call.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { CARD_KINDS, writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { cardEyeAddresses, closedCardAddresses, useEditKitState } from '../../src/components/editKit/editKitState.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

/** A quarrel drawn for visitors under one id more than its own (a party's name holds a hidden power's). */
const TWO = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Thornwood Compact', category: 'criminal', power: 20, hidden: true, desc: 'It keeps its counsel.', goals: ['reach'] },
    { faction: 'Thornwood Compact Loyalists', category: 'economic', power: 20, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
  ] },
  conflicts: [{ parties: ['Thornwood Compact Loyalists', 'Town Council'], issue: 'the tolls of the hemp quay', stakes: 'the quay', description: 'A quarrel over the hemp quay tolls.' }],
  institutions: [], npcs: [],
});
/** Two quarrels that meet under one true id after a rename and are drawn apart: that card is drawn under two ids more than its own. */
const HIDDEN = 'Brotherhood of the Salt Ring Smugglers';
const MEETING = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council of Saltford', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Qx', category: 'economic', power: 40, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
    { faction: HIDDEN, category: 'criminal', power: 20, hidden: true, desc: 'They run salt past the gate.', goals: ['coin'] },
  ] },
  conflicts: [
    { parties: ['Qx', 'Town Council of Saltford'], issue: 'tolls first year', description: 'The first quarrel.' },
    { parties: ['Qx', 'Town Council of Saltford'], issue: 'tolls second year', description: 'The second quarrel.' },
  ],
  institutions: [], npcs: [],
});
let THREE;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const town = MEETING();
  const r = applyTownChange({ id: 's', name: town.name, settlement: town }, { kind: 'rename-powers', renames: [['Qx', `Old ${HIDDEN} Quay Hall`]] });
  if (!r.ok) throw new Error(`the door refused: ${r.code}`);
  THREE = r.town.settlement;
}, 120_000);

const eyeOf = (town) => `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}`;
const closedAt = (overrides, every) => every.map((a) => closedCardAddresses(overrides).has(a));

/** Every address of the card closed on the server's row and the store's; the kit's eye pressed to show it, the door failing on its 2nd call. */
async function showFailingSecond(town) {
  const every = cardEyeAddresses(eyeOf(town), town);
  let server = writeShareVeil(null, every.map((address) => ({ address, hidden: true })));
  const store = { overrides: server };
  let calls = 0;
  const setEye = async (_id, address, closed) => {
    calls += 1;
    if (calls === 2) throw new Error('offline');
    server = writeShareVeil(server, [...readShareVeil(server).deltas.filter((d) => d.address !== address), { address, hidden: closed === true }]);
    return server;
  };
  const { result, rerender } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: store.overrides, edits: null, record: town,
    updateSavedSettlement: (_id, partial) => { store.overrides = partial.gallery_member_overrides; }, setEye }));
  expect(every.map((a) => result.current.isHidden(a))).toEqual(every.map(() => true));
  await act(async () => { await result.current.toggleHide(eyeOf(town)); });
  rerender();
  return { every, server, store, page: every.map((a) => result.current.isHidden(a)), calls, failed: result.current.failedEye(eyeOf(town)) };
}

describe('a show of a card drawn under more than one id that fails part way: the page reads what the row holds', () => {
  it('ANCHOR: the cards are drawn under two ids and under three', () => {
    expect(cardEyeAddresses(eyeOf(TWO()), TWO())).toHaveLength(2);
    expect(cardEyeAddresses(eyeOf(THREE), THREE)).toHaveLength(3);
  });

  it('under two ids: the first address open, the second closed, on the server, in the store and on the page', async () => {
    const { every, server, store, page, calls, failed } = await showFailingSecond(TWO());
    expect(calls).toBe(2);
    expect(closedAt(server, every)).toEqual([false, true]);
    expect(closedAt(store.overrides, every)).toEqual([false, true]);
    expect(page).toEqual([false, true]);
    expect(failed).toBe('show');
  });

  it('under three ids: the first address open, the other two closed, on the server, in the store and on the page', async () => {
    const { every, server, store, page, calls, failed } = await showFailingSecond(THREE);
    expect(calls).toBe(2);
    expect(closedAt(server, every)).toEqual([false, true, true]);
    expect(closedAt(store.overrides, every)).toEqual([false, true, true]);
    expect(page).toEqual([false, true, true]);
    expect(failed).toBe('show');
  });
});
