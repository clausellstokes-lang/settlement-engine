/** @vitest-environment jsdom */
/**
 * A PRESS THE SERVER DOES NOT ANSWER LOSES NOTHING (EDIT SERVICE, 2026-12-23), on the adding pages in the build whose forge stands on the
 * server. The server here is the real door behind the real transport, and a case may have it not answer.
 *
 * HELD: a name pressed "Yes" that no server answered is not chosen, everything chosen before it still is, and one line says why; a name
 * pressed off, where one of the later names could not be laid again, comes back with all of them, the working copy to the letter; a refusal of
 * the door alone lets a name go; "Save" rests while a press is worked; the line goes with the next press; each line is the page's own way
 * of saying a refusal, the name first.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act as settle, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: /** @type {any} */ (null), writes: /** @type {any[]} */ ([]), sent: /** @type {any[]} */ ([]), server: /** @type {any} */ (null) }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { bornAs } from '../helpers/townChangeRuns.js';

/** @type {any} */
let town;
beforeAll(async () => {
  window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Element.prototype.scrollIntoView = () => {};
  window.scrollBy = /** @type {any} */ (() => {});
  await loadGenerationLawPayloads();
  town = bornAs({ settType: 'village' }, 'town-pages-server');
}, 60_000);

const DOOR = (/** @type {any} */ { save, change }) => {
  const own = /** @type {any} */ (applyTownChange(save, change));
  return [200, { ...(own.ok ? { ok: true, settlement: own.town.settlement, delta: own.delta, left: own.left } : own), engineVersion: 'v1' }];
};
const LOST = () => { throw new TypeError('Failed to fetch'); };
beforeEach(() => {
  watch.writes.length = 0; watch.sent.length = 0; watch.server = DOOR;
  vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://engine.example');
  vi.stubGlobal('fetch', async (/** @type {string} */ _url, /** @type {any} */ init) => {
    const body = JSON.parse(init.body);
    watch.sent.push(body);
    const [status, reply] = await watch.server(body);
    return new Response(JSON.stringify(reply), { status });
  });
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

async function draw(kind = 'crisis') {
  const row = { id: 's1', name: town.name, timestamp: '2026-12-23T00:00:00.000Z', settlement: town };
  watch.store.setState((/** @type {any} */ d) => {
    d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = town; d.townEdit = null;
    d.updateSavedSettlement = (/** @type {any} */ _id, /** @type {any} */ partial) => { watch.writes.push(partial); watch.store.setState((/** @type {any} */ x) => { Object.assign(x.savedSettlements[0], partial); }); return { ok: true }; };
  });
  const onClose = vi.fn();
  const page = (/** @type {string} */ saveId) => <DossierRail name="A page" settlement={town}><TownAddingPage kind={kind} saveId={saveId} onClose={onClose} /></DossierRail>;
  const { container: c, rerender } = render(page('s1'));
  await waitFor(() => expect(c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
  return { c, onClose, hand: (/** @type {string} */ saveId) => rerender(page(saveId)) };
}
const entry = (/** @type {any} */ c, /** @type {string} */ id) => [...c.querySelectorAll('[data-town-choice]')].find((b) => b.getAttribute('data-town-choice') === id);
const isOn = (/** @type {any} */ b) => b.getAttribute('aria-pressed') === 'true';
const on = (/** @type {any} */ c) => [...c.querySelectorAll('[data-town-choice]')].filter(isOn).map((b) => b.getAttribute('data-town-choice')).sort();
const free = (/** @type {any} */ c) => [...c.querySelectorAll('[data-town-choice]')].filter((b) => !isOn(b)).map((b) => b.getAttribute('data-town-choice'));
const idle = (/** @type {any} */ c) => waitFor(() => expect(c.querySelector('[data-town-working]')).toBeNull(), { timeout: 20_000 });
const press = async (/** @type {any} */ c, /** @type {string} */ id) => { await settle(async () => { fireEvent.click(entry(c, id)); }); await idle(c); };
const lines = (/** @type {any} */ c) => [...c.querySelectorAll('[data-town-refusal]')].map((p) => [p.getAttribute('data-town-refusal'), p.textContent]);
const act = (/** @type {any} */ c, /** @type {string} */ words) => /** @type {any} */ ([...c.querySelectorAll('button')].find((b) => b.textContent.trim() === words));
const copy = () => watch.store.getState().townEdit;
const nameOf = (/** @type {any} */ c, /** @type {string} */ id) => entry(c, id).textContent;

describe('a press the server does not answer', () => {
  test('the first press, the connection lost: nothing is chosen, one line says why, and the press goes through once it is back', async () => {
    const { c } = await draw();
    const [a] = free(c);
    const stood = on(c);
    watch.server = LOST;
    await press(c, a);
    expect(on(c)).toEqual(stood);
    expect(copy().steps).toEqual([]);
    expect(lines(c)).toEqual([[a, `${nameOf(c, a)}: This was not changed. Check your connection, then try again.`]]);
    expect(act(c, 'Save').disabled).toBe(true);
    watch.server = DOOR;
    await press(c, a);
    expect([isOn(entry(c, a)), lines(c), act(c, 'Save').disabled]).toEqual([true, [], false]);
    expect(watch.writes).toEqual([]);
  }, 60_000);

  test('a "No" with later choices, the connection lost in the middle: the copy and every name come back whole', async () => {
    const { c } = await draw();
    const [a, b, d] = free(c);
    for (const id of [a, b, d]) await press(c, id);
    const chosen = on(c);
    const stood = copy();
    const told = c.querySelector('.tp-changes')?.textContent;
    expect(stood.steps.map((/** @type {any} */ s) => s.change.type)).toEqual([a, b, d]);
    // the first of the two later ones is laid again, the second is not answered
    watch.server = (/** @type {any} */ body) => (body.change.type === d ? LOST() : DOOR(body));
    watch.sent.length = 0;
    await press(c, a);
    expect(watch.sent.map((/** @type {any} */ s) => s.change.type), 'NOT VACUOUS: one was laid again').toEqual([b, d]);
    expect(on(c)).toEqual(chosen);
    expect(copy().steps).toEqual(stood.steps);
    expect(copy().inFlight).toBe(false);
    expect(c.querySelector('.tp-changes')?.textContent).toBe(told);
    expect(lines(c)).toEqual([[a, `${nameOf(c, a)}: This was not changed. Check your connection, then try again.`]]);
    // and "Save" writes what stands
    expect(act(c, 'Save').disabled).toBe(false);
    await settle(async () => { fireEvent.click(act(c, 'Save')); });
    await waitFor(() => expect(watch.writes).toHaveLength(1));
    expect(JSON.stringify(watch.writes[0].settlement) === JSON.stringify(stood.steps[2].town.settlement)).toBe(true);
  }, 90_000);

  test('a refusal by the door lets the name go, and on a press that is not answered in the end it lets none go', async () => {
    const { c } = await draw();
    const [a, b, d] = free(c);
    for (const id of [a, b, d]) await press(c, id);
    const held = (/** @type {any} */ body) => (body.change.type === b ? [200, { ok: false, code: 'crisis_held', engineVersion: 'v1' }] : null);
    watch.server = (/** @type {any} */ body) => held(body) ?? LOST();
    await press(c, a);
    expect(copy().steps.map((/** @type {any} */ s) => s.change.type)).toEqual([a, b, d]);
    expect(lines(c).map(([id]) => id)).toEqual([a]);
    watch.server = (/** @type {any} */ body) => held(body) ?? DOOR(body);
    await press(c, a);
    expect(copy().steps.map((/** @type {any} */ s) => s.change.type)).toEqual([d]);
    expect([isOn(entry(c, a)), isOn(entry(c, b)), isOn(entry(c, d))]).toEqual([false, false, true]);
    expect(lines(c)).toEqual([[b, `${nameOf(c, b)}: ${town.name} already faces this crisis.`]]);
  }, 90_000);

  test('"Save" rests while a press is worked', async () => {
    const { c } = await draw();
    const [a, b] = free(c);
    await press(c, a);
    let answer = () => {};
    watch.server = (/** @type {any} */ body) => new Promise((done) => { answer = () => done(DOOR(body)); });
    await settle(async () => { fireEvent.click(entry(c, b)); });
    await waitFor(() => expect(watch.sent).toHaveLength(2));
    expect(act(c, 'Save').disabled).toBe(true);
    await settle(async () => { answer(); });
    await idle(c);
    expect(act(c, 'Save').disabled).toBe(false);
  }, 60_000);

  test('a page handed another settlement begins anew: what was still being worked for the first lands nowhere', async () => {
    const { c, hand } = await draw();
    const [a, b, d] = free(c);
    for (const id of [a, b, d]) await press(c, id);
    // the first is pressed off, and the later two wait for the server, as the page is handed the other settlement
    /** @type {Array<() => void>} */
    const answers = [];
    watch.server = (/** @type {any} */ body) => new Promise((done) => { answers.push(() => done(DOOR(body))); });
    await settle(async () => { fireEvent.click(entry(c, a)); });
    await waitFor(() => expect(answers).toHaveLength(1));
    watch.store.setState((/** @type {any} */ x) => { x.savedSettlements = [...x.savedSettlements, { ...x.savedSettlements[0], id: 's2' }]; x.activeSaveId = 's2'; });
    await settle(async () => { hand('s2'); });
    await waitFor(() => expect(copy()?.saveId).toBe('s2'));
    await settle(async () => { for (const answer of answers) answer(); });
    await settle(async () => { await new Promise((done) => { setTimeout(done, 50); }); });
    expect([copy().saveId, copy().steps]).toEqual(['s2', []]);
    expect([isOn(entry(c, a)), isOn(entry(c, b)), isOn(entry(c, d))]).toEqual([false, false, false]);
    expect(act(c, 'Save').disabled).toBe(true);
  }, 90_000);

  test('each other failure has its own line, and what is chosen stays', async () => {
    for (const [status, reply, line] of /** @type {Array<[number, any, string]>} */ ([
      [429, { error: 'rate_limited' }, 'Too many changes were made from here. Wait a while, then press it again.'],
      [401, { error: 'sign_in_required' }, 'You are signed out. Sign in, then try again.'],
      [403, { error: 'Account is not active' }, 'Account not active. The settlement is unchanged. If this is wrong, write to Support.'],
      [413, { error: 'payload_too_large' }, 'This settlement is too large to change here. Trying again meets the same limit.'],
      [409, { error: 'engine_version_retired', engineVersion: 'v2' }, 'SettlementForge was updated. Press \u201cSave\u201d to keep what you have, then reload the page.'],
    ])) {
      watch.server = () => [status, reply];
      const { c } = await draw('trade');
      const [a, b] = free(c);
      await press(c, a);
      expect(lines(c)).toEqual([[a, `${nameOf(c, a)}: ${status === 409 ? 'SettlementForge was updated. Reload the page.' : line}`]]);
      watch.server = DOOR;
      await press(c, a);
      const stood = [on(c), copy().steps];
      watch.server = () => [status, reply];
      await press(c, b);
      expect(lines(c)).toEqual([[b, `${nameOf(c, b)}: ${line}`]]);
      expect([on(c), copy().steps]).toEqual(stood);
      expect(act(c, 'Save').disabled).toBe(false);
      cleanup();
    }
  }, 120_000);
});
