/** @vitest-environment jsdom */
/**
 * tests/ui/cardEyeDrawnServed.pglite.test.jsx: A CARD EYE THE KIT CLOSES HOLDS ON BOTH PUBLIC ROADS, FOR A CARD DRAWN FOR VISITORS
 * UNDER ANOTHER ID, WITH NO RENAME (RENAME 2, label S4, its second part, as far as the page's side reaches). The kit's own eye is
 * pressed (`editKit/editKitState.js :: useEditKitState`), the addresses it writes laid on the row, the row pressed and read as anon.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { chainDb } from '../security/migrationChainPglite.js';
import { servedRoads } from '../security/servedRecordPglite.js';
import { CARD_KINDS, writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const QUARREL = 'A quarrel over the hemp quay tolls.';
const ISSUE = 'the tolls of the hemp quay';

const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Thornwood Compact', category: 'criminal', power: 20, hidden: true, desc: 'It keeps its counsel.', goals: ['reach'] },
    { faction: 'Thornwood Compact Loyalists', category: 'economic', power: 20, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
  ] },
  conflicts: [{ parties: ['Thornwood Compact Loyalists', 'Town Council'], issue: ISSUE, stakes: 'the quay', description: QUARREL }],
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
});

let served;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The row with these writings, pressed, read as anon on the gallery road and on the players' link. */
async function serve(rec, overrides) {
  const r = await served.roads(rec, []);
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  await served.press(slug);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  if (!gallery || !link) throw new Error('a road served no row');
  return [JSON.stringify(gallery), JSON.stringify(link)];
}
const eyeOf = (town) => `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}`;

/** The kit's own eye pressed on the quarrel's card `times` times: the writings it leaves on the row. */
async function pressKitEye(town, times = 1) {
  let row = writeShareVeil(null, []);
  const setEye = async (_id, address, closed) => {
    row = writeShareVeil(row, [...readShareVeil(row).deltas.filter((d) => d.address !== address), { address, hidden: closed === true }]);
    return row;
  };
  const { result, rerender } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: row, edits: null, record: town,
    updateSavedSettlement: () => {}, setEye }));
  for (let i = 0; i < times; i += 1) {
    await act(async () => { await result.current.toggleHide(eyeOf(town)); });
    rerender();
  }
  return row;
}

describe('a card eye the kit closes holds on both public roads, for a card drawn under another id', () => {
  it('ANCHOR: with no eye the quarrel is served on both roads', async () => {
    const open = await serve(TOWN(), writeShareVeil(null, []));
    for (const text of [QUARREL, ISSUE]) for (const r of [0, 1]) expect(open[r]).toContain(text);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the kit\'s eye pressed on the quarrel withholds it on both roads', async () => {
    const town = TOWN();
    const open = await serve(town, writeShareVeil(null, []));
    const pressed = await serve(town, await pressKitEye(town));
    for (const text of [QUARREL, ISSUE]) for (const r of [0, 1]) expectPresentThenAbsent(open[r], pressed[r], text, `road ${r}`);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the kit\'s eye pressed again serves the quarrel again on both roads', async () => {
    const town = TOWN();
    const reopened = await serve(town, await pressKitEye(town, 2));
    for (const text of [QUARREL, ISSUE]) for (const r of [0, 1]) expect(reopened[r]).toContain(text);
  }, PGLITE_BOOT_TIMEOUT_MS);
});
