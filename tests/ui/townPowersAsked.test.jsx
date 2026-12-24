/** @vitest-environment jsdom */
/**
 * WHAT A RULER OR A GOVERNMENT CHANGES IS ASKED OF THE SERVER BEFORE SAVE (useAsked.js), on "Change powers" in the build whose forge stands
 * there. The server here is the real door behind the real transport, and a case may have it wait or not answer.
 *
 * HELD: while an answer is awaited the page says so, Save rests, and the governments of the power chosen stand at once; one question is on its
 * way at a time, and a choice pressed away before its turn is never asked; a press that no server answered goes back to the choices that stood,
 * with its reason; a choice pressed again is told at once; Save writes the very record that was told, and asks nothing more.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act as settle, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: /** @type {any} */ (null), sent: /** @type {any[]} */ ([]), server: /** @type {any} */ (null) }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, saves: { ...real.saves, read: async () => watch.store.getState().savedSettlements[0] } };
});

import TownPowersPage from '../../src/components/townPages/TownPowersPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { bornAs } from '../helpers/townChangeRuns.js';

/** @type {any} */
let town;
/** Three powers that do not rule. @type {string[]} */
let others;
beforeAll(async () => {
  window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Element.prototype.scrollIntoView = () => {};
  window.scrollBy = /** @type {any} */ (() => {});
  await loadGenerationLawPayloads();
  town = bornAs({ settType: 'town' }, 'town-powers-asked');
  others = rulerChoicesOf(town).filter((c) => !c.on).map((c) => c.id).slice(0, 3);
}, 60_000);

const DOOR = (/** @type {any} */ { save, change }) => {
  const own = /** @type {any} */ (applyTownChange(save, change));
  return [200, { ...(own.ok ? { ok: true, settlement: own.town.settlement, delta: own.delta, left: own.left } : own), engineVersion: 'v1' }];
};
const LOST = () => { throw new TypeError('Failed to fetch'); };
beforeEach(() => {
  watch.sent.length = 0; watch.server = DOOR;
  vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://engine.example');
  vi.stubGlobal('fetch', async (/** @type {string} */ _url, /** @type {any} */ init) => {
    const body = JSON.parse(init.body);
    if (!body.change) return new Response('{}', { status: 200 });
    watch.sent.push(body);
    const [status, reply] = await watch.server(body);
    return new Response(JSON.stringify(reply), { status });
  });
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

/** An answer that waits until it is let go. */
function heldAnswers() {
  /** @type {Array<() => void>} */
  const waiting = [];
  watch.server = (/** @type {any} */ body) => new Promise((done) => { waiting.push(() => done(DOOR(body))); });
  return { count: () => waiting.length, letGo: () => settle(async () => { waiting.shift()?.(); }) };
}
async function draw() {
  const row = { id: 's1', name: town.name, timestamp: '2026-12-23T00:00:00.000Z', settlement: town };
  watch.store.setState((/** @type {any} */ d) => {
    d.savedSettlements = [row]; d.activeSaveId = 's1'; d.settlement = town; d.townEdit = null;
    d.updateSavedSettlement = (/** @type {any} */ _id, /** @type {any} */ partial) => { watch.store.setState((/** @type {any} */ x) => { Object.assign(x.savedSettlements[0], partial); }); return { ok: true }; };
  });
  const onClose = vi.fn();
  const { container: c } = render(<DossierRail name="A page" settlement={town}><TownPowersPage kind="powers" saveId="s1" onClose={onClose} /></DossierRail>);
  await waitFor(() => expect(c.querySelectorAll('[data-town-choice]').length).toBeGreaterThan(3));
  return { c, onClose };
}
const at = (/** @type {any} */ c, /** @type {string} */ key) => c.querySelector(`[data-town-choice="${key}"]`);
const press = (/** @type {any} */ c, /** @type {string} */ key) => settle(async () => { fireEvent.click(at(c, key)); });
const black = (/** @type {any} */ c) => [...c.querySelectorAll('[data-town-choice][aria-pressed="true"]')].map((b) => b.getAttribute('data-town-choice'));
const governments = (/** @type {any} */ c) => [...c.querySelectorAll('[data-town-government] [data-town-choice]')].map((b) => b.getAttribute('data-town-choice'));
const waits = (/** @type {any} */ c) => !!c.querySelector('[data-town-working]');
const idle = (/** @type {any} */ c) => waitFor(() => expect(waits(c)).toBe(false), { timeout: 20_000 });
const told = (/** @type {any} */ c) => c.querySelector('[data-town-changes]')?.textContent ?? '';
const act = (/** @type {any} */ c, /** @type {string} */ words) => /** @type {any} */ ([...c.querySelectorAll('button')].find((b) => b.textContent.trim() === words));
const asked = () => watch.sent.map((s) => s.change.power ?? s.change.name);
const saved = () => watch.store.getState().savedSettlements[0].settlement;

describe('what a ruler or a government changes, asked of the server', () => {
  test('while the answer is awaited the page says so, Save rests, and the governments of the power chosen stand at once', async () => {
    const { c } = await draw();
    const [own, stood] = [governments(c), black(c)];
    const server = heldAnswers();
    await press(c, `ruler:${others[0]}`);
    await waitFor(() => expect(server.count()).toBe(1));
    expect([waits(c), told(c)]).toEqual([true, 'What changesWorking out what changes\u2026']);
    expect(act(c, 'Save').disabled).toBe(true);
    expect(black(c)[0]).toBe(`ruler:${others[0]}`);
    expect(governments(c), 'the governments that power can have').not.toEqual(own);
    const shown = governments(c);
    await server.letGo();
    await idle(c);
    expect(governments(c), 'and the answer moves none of them').toEqual(shown);
    expect(told(c)).toContain(`, now ${others[0]}`);
    expect(act(c, 'Save').disabled).toBe(false);
    expect(black(c)).not.toEqual(stood);
  }, 60_000);

  test('one question at a time: a choice pressed away before its turn is never asked, and one pressed again is told at once', async () => {
    const { c } = await draw();
    const server = heldAnswers();
    for (const id of others) await press(c, `ruler:${id}`);
    await waitFor(() => expect(server.count()).toBe(1));
    expect(asked()).toEqual([others[0]]);
    await server.letGo();
    await waitFor(() => expect(asked()).toEqual([others[0], others[2]]));
    await server.letGo();
    await idle(c);
    expect(told(c)).toContain(`, now ${others[2]}`);
    await press(c, `ruler:${others[0]}`);
    expect([waits(c), asked().length]).toEqual([false, 2]);
    expect(told(c)).toContain(`, now ${others[0]}`);
  }, 60_000);

  test('a press the server does not answer goes back to the choices that stood and says why; pressed again it goes through', async () => {
    const { c } = await draw();
    await press(c, `ruler:${others[0]}`);
    await idle(c);
    const [stood, was] = [black(c), told(c)];
    watch.server = LOST;
    const next = governments(c).find((g) => !stood.includes(g));
    await press(c, String(next));
    await idle(c);
    expect(black(c)).toEqual(stood);
    expect(told(c)).toBe(was);
    expect(c.querySelector('[data-town-refusal="server_unreached"]')?.textContent).toBe('This was not changed. Check your connection, then try again.');
    expect(act(c, 'Save').disabled, 'what stands may be saved').toBe(false);
    watch.server = DOOR;
    await press(c, String(next));
    await idle(c);
    expect(black(c)).toContain(next);
    expect(c.querySelector('[data-town-refusal]')).toBeNull();
  }, 60_000);

  test('Save writes the very record that was told and asks nothing more', async () => {
    const { c, onClose } = await draw();
    await press(c, `ruler:${others[1]}`);
    const next = governments(c).find((g) => !black(c).includes(g));
    await press(c, String(next));
    await idle(c);
    expect(asked()).toEqual([others[1], String(next).slice('government:'.length)]);
    const first = DOOR(watch.sent[0])[1];
    const second = DOOR({ save: { ...watch.sent[1].save }, change: watch.sent[1].change })[1];
    expect(JSON.stringify(watch.sent[1].save.settlement) === JSON.stringify(first.settlement), 'the government is asked of the settlement under its new ruler').toBe(true);
    await settle(async () => { fireEvent.click(act(c, 'Save')); });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(asked()).toHaveLength(2);
    expect(JSON.stringify(saved()) === JSON.stringify(second.settlement)).toBe(true);
  }, 60_000);
});
