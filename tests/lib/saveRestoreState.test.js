/**
 * tests/lib/saveRestoreState.test.js: WHAT "Restore", ITS "Undo" AND ITS "Redo" SEND, AND WHAT THEY TAKE FROM THE ANSWER (VERSIONS, 2026-12-24;
 * lib/saveRestoreState.js), through lib/saves.js's own steps, the server a stand-in of its face.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ asked: /** @type {any[]} */ ([]), answer: /** @type {any} */ (null), user: 'me' }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {
  auth: { getUser: async () => ({ data: { user: { id: h.user } }, error: null }), getSession: async () => ({ data: { session: { user: { id: h.user } } }, error: null }) },
  rpc: async (/** @type {string} */ name, /** @type {any} */ given) => { h.asked.push([name, JSON.parse(JSON.stringify(given))]); return h.answer(given); },
} }));

import { saves } from '../../src/lib/saves.js';
import { readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { openSave } from '../../src/domain/openSettlement.js';
import { forgedTown } from '../helpers/oldSeatTowns.js';

const ID = '11111111-1111-4111-8111-111111111111';
const SEEN = '2026-12-24T13:00:00.123456+00:00';
const TOWN = JSON.parse(JSON.stringify(openSave({ settlement: JSON.parse(JSON.stringify(forgedTown('town', 1))) }).settlement));
const STATE = () => ({ name: 'Oldmoor', tier: 'town', settlement: { ...TOWN, name: 'Oldmoor', neighbourNetwork: [{ id: 'n' }] }, dossierEdits: [{ part: 'part:x', field: ['reason'], html: 'Then.' }], aiData: null, closed: ['card:event:e1'] });
const HOW = { campaignState: { phase: 'canon' }, closing: ['card:event:e1'], overrides: null, expectedOwnerId: 'me', isSessionCurrent: () => true };
/** The row as the server answers with it. */
const answers = (/** @type {any} */ given) => ({ data: { updated_at: '2026-12-24T14:00:00.5+00:00', name: given.p_state.name, tier: given.p_state.tier, data: given.p_state.data, neighbour_links: given.p_state.neighbour_links,
  ai_data: { dossierNotes: { dmNotes: 'mine' }, ...given.p_state.narration }, campaign_state: { phase: 'canon' }, dossier_edits: given.p_state.dossier_edits, gallery_member_overrides: { fromServer: true } }, error: null });
const lay = (/** @type {any} */ state = STATE(), /** @type {any} */ how = HOW) => /** @type {any} */ (saves).restoreState(ID, SEEN, state, how);

beforeEach(() => { Object.assign(h, { asked: [], answer: answers, user: 'me' }); });

describe('one whole state, in one act', () => {
  it('the time is sent as it was read, letter for letter; the state is whole; notes and what is shared are not named', async () => {
    await lay();
    expect(h.asked).toHaveLength(1);
    const [name, given] = h.asked[0];
    expect(name).toBe('restore_settlement_state');
    expect([given.p_settlement, given.p_seen]).toEqual([ID, SEEN]);
    expect(Object.keys(given.p_state).sort()).toEqual(['campaign_state', 'closed', 'data', 'dossier_edits', 'name', 'narration', 'neighbour_links', 'tier']);
    expect(given.p_state).toMatchObject({ name: 'Oldmoor', tier: 'town', neighbour_links: [{ id: 'n' }], closed: ['card:event:e1'], dossier_edits: [{ html: 'Then.' }] });
    expect(given.p_state.data.publicProse, 'the readers\' prose goes with the record, as at every save').toBeTruthy();
    expect(JSON.stringify(given)).not.toContain('dossierNotes'); // anchored: the state's own keys are read whole above
  });

  it('a state without a narration sends its fields empty and put away', async () => {
    await lay();
    expect(h.asked[0][1].p_state.narration).toEqual({ aiSettlement: null, aiDailyLife: null, narrativeMode: 'raw', narrativeGeneratedAt: null, narrativeSourceFingerprint: null });
  });

  it('every field comes from the answer', async () => {
    const { row } = await lay();
    expect(row).toMatchObject({ name: 'Oldmoor', tier: 'town', timestamp: '2026-12-24T14:00:00.5+00:00', gallery_member_overrides: { fromServer: true }, aiData: { dossierNotes: { dmNotes: 'mine' }, narrativeMode: 'raw' }, dossier_edits: [{ html: 'Then.' }] });
    expect(row.settlement.institutions).toHaveLength(TOWN.institutions.length);
    for (const key of ['id', 'versionHistory', 'is_public', 'public_slug', 'config']) expect(key in row, key).toBe(false);
  });

  it('a row that moved writes nothing and says so; a refusal is a fault; an answer that is no row is a fault', async () => {
    h.answer = () => ({ data: { moved: true }, error: null });
    expect(await lay()).toEqual({ moved: true });
    h.answer = () => ({ data: null, error: { code: 'SV422', message: 'version_state' } });
    await expect(lay()).rejects.toMatchObject({ message: 'version_state' });
    h.answer = () => ({ data: null, error: null });
    await expect(lay()).rejects.toMatchObject({ code: expect.any(String) });
  });

  it('another account, or a session that ended meanwhile: nothing is sent', async () => {
    h.user = 'else';
    await expect(lay()).rejects.toThrow();
    h.user = 'me';
    await expect(lay(STATE(), { ...HOW, isSessionCurrent: () => false })).rejects.toThrow();
    expect(h.asked).toEqual([]);
  });

  it('the readers\' prose is made with the cards that come back closed, and with the eyes of the row beside them', async () => {
    const { restoreState } = await import('../../src/lib/saveRestoreState.js');
    /** @type {any[]} */ const made = [];
    const road = { ownerOf: async () => 'me', stillOurs: () => {}, publicProseForRow: async (/** @type {any} */ row) => { made.push(row); return { data: {}, ai: {} }; },
      withPublicProse: (/** @type {any} */ s) => s, aiDataWithPublicProse: (/** @type {any} */ a) => a, admit: async (/** @type {any[]} */ rows) => ({ entries: rows }) };
    const today = writeShareVeil(null, [{ address: 'card:event:e0', hidden: true }]);
    await restoreState(road, ID, SEEN, STATE(), { ...HOW, overrides: today });
    expect(readShareVeil(made[0].memberOverrides).deltas).toEqual([{ address: 'card:event:e0', hidden: true }, { address: 'card:event:e1', hidden: true }]);
    await restoreState(road, ID, SEEN, STATE(), { ...HOW, overrides: today, closing: [] });
    expect(made[1].memberOverrides, 'nothing comes back: the row\'s own, untouched').toBe(today);
  });
});
