/**
 * townEditServerDoor.test.js: THE WORKING COPY IN A BUILD WHOSE FORGE STANDS ON THE SERVER (EDIT SERVICE, 2026-12-23).
 *
 * The guarantee: each kind of change that works a settlement over is sent, and lands in the working copy exactly as the browser's own door
 * lays it; every other kind is worked here and nothing is sent; without the flag nothing is ever sent. A change that is not answered
 * adds no step and moves nothing. An answer that comes after the copy was thrown away lands in no other copy, the same settlement's
 * among them. A session another device has claimed is evicted, as for a re-roll.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve('save-1')), isConfigured: false } }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'mine' } } }) } }, isConfigured: false }));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, cancelTownEdit, layBackTownEdit, stepBackTownEdit, TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { bornAs, everyKind, savedRow, wire } from '../helpers/townChangeRuns.js';

/** @type {any} */
let town;
/** @type {any[]} */
let sent;
/** What the server does with a request; the door's own answer by default. @type {(body: any) => any} */
let server;
beforeAll(async () => { await loadGenerationLawPayloads(); town = bornAs({ settType: 'village' }, 'server-door'); }, 60_000);
const theDoor = (/** @type {any} */ { save, change }) => {
  const own = /** @type {any} */ (applyTownChange(save, change));
  return [200, { ...(own.ok ? { ok: true, settlement: own.town.settlement, delta: own.delta, left: own.left } : own), engineVersion: 'v1' }];
};
beforeEach(() => {
  sent = [];
  server = theDoor;
  vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://engine.example');
  vi.stubGlobal('fetch', async (/** @type {string} */ url, /** @type {any} */ init) => {
    const body = JSON.parse(init.body);
    sent.push({ url, body, headers: init.headers });
    const [status, reply] = await server(body);
    return new Response(JSON.stringify(reply), { status });
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

function opened(settlement = town, extra = {}) {
  const row = savedRow(settlement);
  const store = create(immer((set, get) => ({ ...createSettlementSlice(/** @type {any} */ (set), /** @type {any} */ (get)), savedSettlements: [row], ...extra })));
  const { getState: get, setState: set } = /** @type {any} */ (store);
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  return { get, set, row };
}
const CRISIS = { kind: 'add-crisis', type: 'famine' };

describe('the working copy in the server-forging build', () => {
  it('each of the twelve kinds is sent, and its step is the browser\'s own door\'s', async () => {
    for (const [settlement, change] of everyKind(town)) {
      const { get, set, row } = opened(settlement);
      const before = sent.length;
      const result = await applyTownEditChange(get, set, change);
      const own = /** @type {any} */ (applyTownChange(row, change));
      const [step] = get()[TOWN_EDIT_KEY].steps;
      expect([change.kind, sent.length - before, result.ok]).toEqual([change.kind, 1, true]);
      expect([change.kind, JSON.stringify([step.town, step.delta, step.left]) === JSON.stringify([wire(own.town), own.delta, own.left])]).toEqual([change.kind, true]);
      expect(Object.keys(sent.at(-1).body.save).sort()).toEqual(['campaignState', 'dossier_edits', 'gallery_member_overrides', 'phase', 'settlement']);
      expect(sent.at(-1).headers.Authorization).toBe('Bearer mine');
    }
  }, 60_000);

  it('every other kind is worked here, and with the flag shut the eight are too', async () => {
    const { get, set } = opened();
    expect(await applyTownEditChange(get, set, { kind: 'remove-person', id: String(town.npcs[1].id) })).toMatchObject({ ok: true, count: 1 });
    expect(await applyTownEditChange(get, set, { kind: 'no-such-kind' })).toEqual({ ok: false, code: 'unknown_kind' });
    expect(sent).toEqual([]);
    vi.stubEnv('VITE_ENGINE_REMOTE', '');
    expect(await applyTownEditChange(get, set, CRISIS)).toMatchObject({ ok: true, count: 2 });
    expect(sent).toEqual([]);
    vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
    // the same change once more: the server's door says what the browser's would
    expect(await applyTownEditChange(get, set, CRISIS)).toEqual({ ok: false, code: 'crisis_held' });
    expect(sent).toHaveLength(1);
  }, 60_000);

  it('a change that is not answered adds no step and moves nothing, and the next press is worked', async () => {
    const { get, set } = opened();
    expect(await applyTownEditChange(get, set, CRISIS)).toMatchObject({ ok: true });
    const stood = get()[TOWN_EDIT_KEY];
    server = () => { throw new TypeError('Failed to fetch'); };
    expect(await applyTownEditChange(get, set, { kind: 'add-crisis', type: 'plague_onset' })).toEqual({ ok: false, code: 'server_unreached' });
    expect(get()[TOWN_EDIT_KEY]).toEqual(stood);
    expect(get()[TOWN_EDIT_KEY].steps).toBe(stood.steps);
    server = theDoor;
    expect(await applyTownEditChange(get, set, { kind: 'add-crisis', type: 'plague_onset' })).toMatchObject({ ok: true, count: 2 });
  }, 60_000);

  it('an answer that comes late lands in no other copy, not even one begun again on the same settlement', async () => {
    const { get, set } = opened();
    let answer = () => {};
    server = (body) => new Promise((done) => { answer = () => done(theDoor(body)); });
    const pressed = applyTownEditChange(get, set, CRISIS);
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    cancelTownEdit(get, set);
    beginTownEdit(get, set, 'save-1');
    server = () => new Promise(() => {});
    void applyTownEditChange(get, set, { kind: 'add-crisis', type: 'plague_onset' });
    answer();
    expect(await pressed).toEqual({ ok: false, code: 'no_edit' });
    expect([get()[TOWN_EDIT_KEY].steps.length, get()[TOWN_EDIT_KEY].inFlight]).toEqual([0, true]);
  }, 60_000);

  it('a session another device has claimed is evicted', async () => {
    const evictSession = vi.fn();
    const { get, set } = opened(town, { evictSession });
    server = () => [401, { error: 'session_superseded' }];
    expect(await applyTownEditChange(get, set, CRISIS)).toEqual({ ok: false, code: 'session_superseded' });
    expect(evictSession).toHaveBeenCalledTimes(1);
    server = () => [401, { error: 'sign_in_required' }];
    expect(await applyTownEditChange(get, set, CRISIS)).toEqual({ ok: false, code: 'signed_out' });
    expect(evictSession).toHaveBeenCalledTimes(1);
  });

  it('the steps of a press that could not be worked to its end are laid back, into the copy they came from alone', async () => {
    const { get, set } = opened();
    await applyTownEditChange(get, set, CRISIS);
    const before = get()[TOWN_EDIT_KEY];
    stepBackTownEdit(get, set);
    expect(get()[TOWN_EDIT_KEY].steps).toHaveLength(0);
    expect(layBackTownEdit(get, set, before)).toEqual({ ok: true });
    expect(get()[TOWN_EDIT_KEY]).toEqual(before);
    cancelTownEdit(get, set);
    expect(layBackTownEdit(get, set, before)).toEqual({ ok: false, code: 'no_edit' });
  }, 60_000);
});
