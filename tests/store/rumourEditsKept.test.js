/** @vitest-environment jsdom */
/**
 * tests/store/rumourEditsKept.test.js: THE MAKER'S CHOICES ON THE RUMOURS ARE KEPT ON EVERY ROAD OF THE MAKER'S OWN SAVE (RUMOURS
 * EDIT 2; the chair's condition (a) of 2026-12-21 on the store `dmNotes.rumours`).
 *
 * The working copy's own Save, the durable outbox and lib/saves.js run as they are; only the table is a stand-in that keeps each
 * row as JSON. Three roads: the save and a fresh read on another device; a save made offline, the page reloaded, the outbox's own
 * replay and a fresh read; the device's own library (no account), saved and reloaded. After each, the whole store stands as the
 * maker left it, the edited words and the added rumour are told, and the maker's truths are read back.
 */
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

const OWNER = 'u-maker';
const OWN = 'rumour.own.zq01';
const EDITED = 'Zq edited words of the miller.';
const ADDED = 'Zq added words of a wolf.';
const TRUTHS = ['Zq the miller owes nothing.', 'Zq a dog, in truth.'];
const clone = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));

/** The table's one stand-in: it outlives a reload (the modules are read anew, the table is not). */
const table = { /** @type {Map<string, any>} */ rows: new Map(), offline: false, writes: 0 };
function from() {
  const ask = { /** @type {any} */ update: null, /** @type {[string, any][]} */ eq: [] };
  const answer = () => {
    if (table.offline) return { data: null, error: { message: 'offline' } };
    const found = [...table.rows.values()].filter((row) => ask.eq.every(([k, v]) => k === 'user_id' || String(row[k]) === String(v)));
    if (ask.update) {
      table.writes += 1;
      for (const row of found) table.rows.set(row.id, { ...row, ...clone(ask.update) });
    }
    return { data: clone(found.map((row) => table.rows.get(row.id))), error: null };
  };
  /** @type {any} */ const chain = {
    select: () => chain, order: () => chain, limit: () => chain,
    eq: (/** @type {string} */ k, /** @type {any} */ v) => { ask.eq.push([k, v]); return chain; },
    update: (/** @type {any} */ u) => { ask.update = u; return chain; },
    maybeSingle: async () => { const { data, error } = answer(); return { data: data?.[0] ?? null, error }; },
    then: (/** @type {any} */ yes, /** @type {any} */ no) => Promise.resolve().then(answer).then(yes, no),
  };
  return chain;
}

/** @type {any} */ let TOWN;
/** @type {string} */ let madeId;
/** @type {any} */ let CHOICES;
/** THE MAKER'S SIGNATURE (2026-12-26): as the page hands them, and as the door keeps them, each saying which of its texts the maker typed. @type {any} */ let KEPT;
beforeAll(async () => {
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { townRumorsOf } = await import('../../src/domain/rumors/townRumors.js');
  await dens.loadGenerationLawPayloads();
  TOWN = clone(generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} }));
  const made = townRumorsOf(TOWN);
  madeId = made[0].id;
  const place = String(made.find((r) => r.place?.name)?.place?.name);
  CHOICES = { edits: { [madeId]: { words: EDITED, truth: TRUTHS[0] } }, added: [{ id: OWN, words: ADDED, truth: TRUTHS[1], place }] };
  const typed = ['words', 'truth'];
  KEPT = { edits: { [madeId]: { ...CHOICES.edits[madeId], typed } }, added: [{ ...CHOICES.added[0], typed }] };
}, 180_000);
beforeEach(() => { localStorage.clear(); table.rows.clear(); table.offline = false; table.writes = 0; });

/** A device's page opened anew: every module read again, nothing of the last one's memory kept. @param {boolean} account */
async function opened(account) {
  vi.resetModules();
  vi.doMock('../../src/lib/supabase.js', () => ({ isConfigured: account, supabase: account
    ? { from, rpc: async () => ({ data: null, error: null }), auth: { getUser: async () => ({ data: { user: { id: OWNER } } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } }
    : {} }));
  const { useStore } = await import('../../src/store/index.js');
  const { saves } = await import('../../src/lib/saves.js');
  const session = await import('../../src/store/townEditSession.js');
  const outbox = await import('../../src/store/outbox.js');
  const shared = await import('../../src/store/campaignSliceShared.js');
  return { useStore, saves, session, outbox, shared };
}
/** The library as the page reads it, and the maker's choices taken through the one door and saved. @param {any} page @param {string} id */
async function saveTheChoices({ useStore, saves, session }, id) {
  useStore.setState({ savedSettlements: await saves.list() });
  expect(session.beginTownEdit(useStore.getState, useStore.setState, id)).toEqual({ ok: true });
  expect((await session.applyTownEditChange(useStore.getState, useStore.setState, { kind: 'edit-rumours', rumours: clone(CHOICES) })).ok).toBe(true);
  return session.saveTownEdit(useStore.getState, useStore.setState);
}
/** The choices as a page reads them back: the whole store, and what the Rumours tab tells of it. @param {any} settlement */
async function expectKept(settlement) {
  expect(settlement?.dmNotes?.rumours).toEqual(KEPT);
  const { townRumorWordsOf } = await import('../../src/domain/rumors/rumorWords.js');
  const told = new Map(townRumorWordsOf(settlement).map((/** @type {any} */ w) => [w.id, w]));
  expect([told.get(madeId)?.telling, told.get(OWN)?.telling]).toEqual([EDITED, ADDED]);
  expect([told.get(madeId)?.so, told.get(OWN)?.so]).toEqual(TRUTHS);
}
const seatRow = () => table.rows.set('row-1', { id: 'row-1', user_id: OWNER, name: TOWN.name, tier: TOWN.tier, data: clone(TOWN), config: clone(TOWN.config || {}),
  access_state: 'active', campaign_state: null, created_at: '2026-12-21T00:00:00.000Z', updated_at: '2026-12-21T00:00:00.000Z' });

describe('the maker\'s choices on the rumours, kept by the maker\'s own save', () => {
  test('saved to the account: the row written holds the whole store, and another device reads it back whole', async () => {
    seatRow();
    const page = await opened(true);
    await page.shared.initOutbox(OWNER);
    expect(await saveTheChoices(page, 'row-1')).toMatchObject({ ok: true, written: true });
    expect(table.writes).toBe(1);
    expect(table.rows.get('row-1').data.dmNotes.rumours).toEqual(KEPT);
    expect(page.outbox.peekOps()).toEqual([]);

    localStorage.clear(); // another device: nothing of the first one's browser
    const other = await opened(true);
    await expectKept((await other.saves.list()).find((/** @type {any} */ r) => r.id === 'row-1')?.settlement);
    await expectKept((await other.saves.read('row-1'))?.settlement);
  }, 180_000);

  // RE-AIMED at the merge: a Save the account refused leaves nothing waiting (townEditSession.js), so Save is pressed again
  test('saved offline: nothing waits behind the refusal, and Save pressed again writes the whole store to the row', async () => {
    seatRow();
    const page = await opened(true);
    await page.shared.initOutbox(OWNER);
    page.useStore.setState({ savedSettlements: await page.saves.list() });
    const list = page.saves.list;
    page.saves.list = async () => { const rows = await list(); table.offline = true; return rows; };
    expect(await saveTheChoices(page, 'row-1')).toEqual({ ok: false, code: 'save_failed' });
    expect(table.rows.get('row-1').data.dmNotes).toBeUndefined();
    expect(page.outbox.peekOps()).toEqual([]);

    table.offline = false;
    expect(await page.session.saveTownEdit(page.useStore.getState, page.useStore.setState)).toMatchObject({ ok: true, written: true });
    expect(table.writes).toBe(1);
    expect(page.outbox.peekOps()).toEqual([]);
    page.saves.list = list;

    const again = await opened(true); // the page reloaded: only the browser's storage is kept
    await expectKept((await again.saves.list()).find((/** @type {any} */ r) => r.id === 'row-1')?.settlement);
  }, 180_000);

  test('saved on the device\'s own library: the page reloaded reads the whole store back', async () => {
    const page = await opened(false);
    const id = String(await page.saves.save({ name: TOWN.name, tier: TOWN.tier, settlement: clone(TOWN), config: clone(TOWN.config || {}) }));
    expect(await saveTheChoices(page, id)).toMatchObject({ ok: true, written: true });
    const again = await opened(false);
    await expectKept((await again.saves.list()).find((/** @type {any} */ r) => String(r.id) === id)?.settlement);
  }, 180_000);
});
