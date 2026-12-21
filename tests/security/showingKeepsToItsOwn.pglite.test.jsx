/** @vitest-environment jsdom */
/**
 * tests/security/showingKeepsToItsOwn.pglite.test.jsx: A SHOWING GOES NO FURTHER THAN THE PERSON OR THE NAME IT WAS MADE FOR
 * (LIFT 3, unit H4; READER 4's reading, the chair's ruling of 23:21 UTC on 2026-12-21).
 *
 * THE GUARANTEE, on the served page as a signed-out reader has it after a press, whatever the order the writes land in:
 *   (1) a showing carried across a change is on the row only once the changed record is;
 *   (2) at a power's new name a showing stands only where its name before showed the same part;
 *   (3) an eye closed on another device stays closed through a change made here;
 *   (4) every part of a person, not the secret alone, is shown for that person and for no later holder of their place;
 * and three guards of the close: a row it cannot see, a town made canon meanwhile, and the failure line of an earlier try.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';

const OWNER = '00000000-0000-0000-0000-0000000217a0';
/** What reached the row, in order: 'read', 'hides', 'record', and each refusal as `refused <what>`. */
const H = vi.hoisted(() => ({
  log: /** @type {string[]} */ ([]), q: /** @type {any} */ (null), refuse: /** @type {(what: string, nth: number) => boolean} */ (() => false),
  before: /** @type {(what: string, nth: number) => Promise<unknown>} */ (async () => {}), count: /** @type {Record<string, number>} */ ({}), unseen: false,
}));
vi.mock('../../src/lib/supabase.js', () => {
  const JSON_COLUMNS = ['data', 'campaign_state', 'version_history', 'gallery_member_overrides'];
  const run = async (/** @type {any} */ b) => {
    if (b.table !== 'settlements' || !b.id) return { data: [], error: null, count: 0 };
    const what = b.patch ? (b.patch.gallery_member_overrides ? 'hides' : b.patch.data ? 'record' : 'other') : b.columns === 'gallery_member_overrides' ? 'read' : 'other';
    const nth = (H.count[what] = (H.count[what] || 0) + 1);
    await H.before(what, nth);
    if (H.refuse(what, nth)) { H.log.push(`refused ${what}`); return { data: null, error: { message: 'refused' } }; }
    if (b.patch) {
      for (const c of JSON_COLUMNS) if (b.patch[c] !== undefined) await H.q(`update public.settlements set ${c} = $2::jsonb where id = $1`, [b.id, JSON.stringify(b.patch[c])]);
      if (what !== 'other') H.log.push(what);
      return { data: [{ id: b.id }], error: null };
    }
    if (what === 'read') H.log.push(what);
    if (what === 'read' && H.unseen) return { data: [], error: null };
    return { data: await H.q('select id, gallery_member_overrides, is_public, public_slug, unlisted_slug from public.settlements where id = $1', [b.id]), error: null };
  };
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.select = (/** @type {string} */ columns) => { b.columns = columns; return b; };
    b.eq = (/** @type {string} */ column, /** @type {any} */ v) => { if (column === 'id') b.id = String(v); return b; };
    b.update = (/** @type {any} */ patch) => { b.patch = patch; return b; };
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.then = (/** @type {any} */ ok, /** @type {any} */ no) => run(b).then(ok, no);
    return b;
  };
  const session = { user: { id: '00000000-0000-0000-0000-0000000217a0' } };
  return { isConfigured: true, supabase: { from: (/** @type {string} */ t) => builder(t), rpc: () => Promise.resolve({ data: null, error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: session.user }, error: null }), getSession: () => Promise.resolve({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
vi.mock('../../src/kernel/prng.js', async (importOriginal) => ({
  ...(/** @type {any} */ (await importOriginal())), generateSeed: () => 'pins-regen-remap-fixed',
}));

const { createSettlementSlice } = await import('../../src/store/settlementSlice.js');
const { activateOutboxOwner } = await import('../../src/store/outbox.js');
const { writeShareVeil, readShareVeil, CARD_KINDS } = await import('../../src/domain/display/galleryVeil.js');
const { applyFactionRenameToSettlement } = await import('../../src/domain/factionRename.js');
const { galleryMemberKey } = await import('../../src/domain/display/publicSafe.js');
const { governingFactionOf } = await import('../../src/domain/rulingPower.js');

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const CFG = { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' };
const NEW = 'The Ashen Compact';
const WORDS = 'They keep the second ledger under the mill floor.';
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @type {any} */ let town;
/** @type {Awaited<ReturnType<typeof servedRoads>>} */ let served;
beforeAll(async () => {
  served = await servedRoads((await chainDb()).db);
  H.q = served.q;
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  town = clone(generateSettlementPipeline(CFG, null, { seed: 'pins-store-regen-50', customContent: {} }));
  governingFactionOf(town).desc = WORDS;
  town.npcs[3]._authored = true;
  activateOutboxOwner(OWNER);
}, PGLITE_BOOT_TIMEOUT_MS * 2);
beforeEach(() => { H.log.length = 0; H.count = {}; H.refuse = () => false; H.before = async () => {}; H.unseen = false; });

const stub = () => ({
  auth: { user: { id: OWNER }, tier: 'premium', loading: false }, config: { ...CFG },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
});
/** A town shared in the Gallery with these overrides and pressed, and open in the maker's store, whose copy of the overrides is `mine`.
 * @param {any} overrides @param {{ rec?: any, mine?: any }} [how] */
async function shared(overrides, { rec = town, mine = overrides } = {}) {
  const { gallery } = await served.roads(rec, []);
  const slug = gallery.public_slug;
  const id = (await served.q('select id from public.settlements where public_slug = $1', [slug]))[0].id;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(overrides)]);
  await served.press(slug);
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState({ settlement: clone(rec), activeSaveId: id, phase: 'draft', eventLog: [],
    savedSettlements: [{ id, name: town.name, tier: town.tier, settlement: clone(rec), gallery_member_overrides: clone(mine), campaignState: { phase: 'draft', eventLog: [] } }] });
  const row = async () => (await served.q('select data, gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0];
  /** the shared page as anon, after the maker's press */
  const page = async () => {
    await served.press(slug);
    return served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  };
  return { id, store, row, page };
}
/** Nothing more reaches the row; `landed`: and the record has. */
const settled = async (landed = true) => {
  if (landed) await vi.waitFor(() => expect(H.log.some((x) => x.endsWith('record'))).toBe(true), { timeout: 20_000 });
  for (let n = -1; n !== H.log.length;) { n = H.log.length; await new Promise((r) => { setTimeout(r, 400); }); }
};
const told = (/** @type {any} */ ov) => Object.fromEntries(readShareVeil(ov).deltas.map((d) => [d.address, d.hidden]));
const of = (/** @type {Record<string, boolean>} */ w) => writeShareVeil(null, Object.entries(w).map(([address, hidden]) => ({ address, hidden })));
const powerNames = (/** @type {any} */ rec) => rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction || f.name);

const OLD = () => governingFactionOf(town).faction || governingFactionOf(town).name;
const part = (/** @type {string} */ name) => `field:faction:${CARD_KINDS.faction.idOf({ faction: name })}:description`;
const CLASS = 'class:faction:description';
const words = (/** @type {any} */ page) => JSON.stringify(page.data).includes(WORDS);
/** the town with its power under the new name */
const renamed = () => { const rec = clone(town); applyFactionRenameToSettlement(rec, OLD(), NEW, { storeKind: true, keepFormer: true }); return rec; };
const rename = (/** @type {any} */ store, /** @type {string} */ to) => store.getState().renameFaction(store.getState().settlement.powerStructure.factions.indexOf(governingFactionOf(store.getState().settlement)), to);
const at = (/** @type {any} */ rec, /** @type {string} */ key) => rec.npcs.find((/** @type {any} */ n) => galleryMemberKey(n) === key);

describe('(1) the last write waits for the record', () => {
  // the kept person moves to another's place: until the record lands, that place is still the other's
  const keeper = () => galleryMemberKey(town.npcs[3]);
  const SHOWN = () => of({ [`field:npc:${keeper()}:secret`]: false });
  const placeOf = (/** @type {any} */ t) => galleryMemberKey(t.store.getState().settlement.npcs.find((/** @type {any} */ n) => n.name === town.npcs[3].name));

  it('the record refused: the closed set stands, and the one who holds the place is not shown', async () => {
    const t = await shared(SHOWN());
    H.refuse = (w) => w === 'record';
    await t.store.getState().regenSection('npcs');
    await settled();
    const place = placeOf(t);
    expect(place).not.toBe(keeper());
    expect(at(town, place)?.secret, 'the place has a holder with a secret').toBeTruthy();
    expect(told((await t.row()).ov)).toEqual({});
    expect(told(t.store.getState().savedSettlements[0].gallery_member_overrides), 'the store agrees with the row').toEqual({});
    const page = await t.page();
    expect(at(page.data, place).name).toBe(at(town, place).name);
    expect(at(page.data, place).secret).toBeFalsy();
  }, 120_000);

  it('the record late: the showing reaches the row after it, and the person is shown at their new place', async () => {
    const t = await shared(SHOWN());
    /** @type {() => void} */ let go = () => {};
    const gate = new Promise((r) => { go = () => r(undefined); });
    H.before = async (what) => { if (what === 'record') await gate; };
    await t.store.getState().regenSection('npcs');
    await settled(false);
    expect(H.log).toEqual(['read', 'hides']);
    expect(at((await t.page()).data, placeOf(t)).secret).toBeFalsy();
    go();
    await settled();
    await vi.waitFor(() => expect(H.log.lastIndexOf('hides')).toBeGreaterThan(H.log.indexOf('record')), { timeout: 20_000 });
    const page = await t.page();
    expect(at(page.data, placeOf(t)).name).toBe(town.npcs[3].name);
    expect(at(page.data, placeOf(t)).secret).toBeTruthy();
  }, 120_000);

  it('a power renamed, the record refused: nothing is written after the closed set', async () => {
    const t = await shared(of({ [CLASS]: true, [part(OLD())]: false }));
    H.refuse = (w) => w === 'record';
    await rename(t.store, NEW);
    await settled();
    expect(H.log.filter((x) => x === 'hides')).toHaveLength(1);
    expect(told((await t.row()).ov)).toEqual({ [CLASS]: true, [part(OLD())]: false });
  }, 120_000);
});

describe('(2) a showing left at a name the power takes again', () => {
  it('the control: the part closed for every power and opened for one is served for that one', async () => {
    const t = await shared(of({ [CLASS]: true, [part(NEW)]: false }), { rec: renamed() });
    expect(words(await t.page())).toBe(true);
    expect(words(await (await shared(of({ [CLASS]: true, [part(OLD())]: false }), { rec: renamed() })).page())).toBe(false);
  }, 120_000);
  it('closed under the new name, then renamed back: not shown', async () => {
    const t = await shared(of({ [CLASS]: true, [part(OLD())]: false }), { rec: renamed() });
    expect((await rename(t.store, OLD())).changed).toBe(true);
    await settled();
    const page = await t.page();
    expect(governingFactionOf(page.data).faction || governingFactionOf(page.data).name).toBe(OLD());
    expect(words(page)).toBe(false);
  }, 120_000);
  it('the same with the part written hidden under the name before', async () => {
    const t = await shared(of({ [part(NEW)]: false, [part(OLD())]: true }));
    expect((await rename(t.store, NEW)).changed).toBe(true);
    await settled();
    expect(told((await t.row()).ov)).toEqual({ [part(OLD())]: true, [part(NEW)]: true });
    expect(words(await t.page())).toBe(false);
  }, 120_000);
});

describe('(3) an eye closed on another device', () => {
  it('stays closed through a rename here, though this store still holds it open', async () => {
    const t = await shared(of({ [CLASS]: true }), { mine: of({ [CLASS]: true, [part(OLD())]: false }) });
    expect((await rename(t.store, NEW)).changed).toBe(true);
    await settled();
    expect(told((await t.row()).ov)).toEqual({ [CLASS]: true });
    expect(words(await t.page())).toBe(false);
  }, 120_000);
});

describe('(4) every part of a person', () => {
  it.each(['personality', 'physical'])('%s: closed for all and opened for one, it is not served for the next holder of their place', async (field) => {
    const key = galleryMemberKey(town.npcs[0]);
    const t = await shared(of({ [`class:npc:${field}`]: true, [`field:npc:${key}:${field}`]: false }));
    const before = await t.page();
    expect(at(before.data, key)[field], 'the control: served for the one it was opened for').toBeTruthy();
    expect(before.data.npcs.filter((/** @type {any} */ n) => n[field]).length, 'and for no other').toBe(1);
    await t.store.getState().regenSection('npcs');
    await settled();
    const holder = at(t.store.getState().settlement, key);
    expect([holder.name !== town.npcs[0].name, !!holder[field]]).toEqual([true, true]);
    const page = await t.page();
    expect(at(page.data, key).name).toBe(holder.name);
    expect(at(page.data, key)[field]).toBeFalsy();
  }, 120_000);
});

describe('the guards of the close', () => {
  const HIDDEN = () => of({ [part(OLD())]: true });
  const roads = /** @type {const} */ ([
    ['a rename', async (/** @type {any} */ t) => (await rename(t.store, NEW)).changed === false],
    ['a regeneration', async (/** @type {any} */ t) => (await t.store.getState().regenSection('npcs'))?.ok === false],
  ]);
  it.each(roads)('%s: a row the read does not see refuses the change', async (_name, refusedBy) => {
    const t = await shared(HIDDEN());
    H.unseen = true;
    expect(await refusedBy(t)).toBe(true);
    await settled(false);
    expect(H.log).toEqual(['read']);
    expect(t.store.getState().settlement).toEqual(town);
  }, 120_000);
  it.each([['a rename', roads[0][1], HIDDEN], ['a regeneration', roads[1][1], () => of({ [`field:npc:${galleryMemberKey(town.npcs[0])}:secret`]: false })]])('%s: a town made canon while its row is written is not changed', async (_name, refusedBy, overrides) => {
    const t = await shared(overrides());
    H.before = async (what) => { if (what === 'hides') t.store.setState({ phase: 'canon' }); };
    expect(await refusedBy(t)).toBe(true);
    await settled(false);
    expect(H.log).toEqual(['read', 'hides']);
    expect(t.store.getState().settlement).toEqual(town);
  }, 120_000);
  it('a re-roll that lands takes back the line of the one before that failed', async () => {
    const t = await shared(HIDDEN());
    H.refuse = (w) => w === 'read';
    await t.store.getState().regenSection('npcs');
    expect(t.store.getState().lastRefusal?.reason).toBe('rerollFailed');
    H.refuse = () => false;
    await t.store.getState().regenSection('npcs');
    expect(t.store.getState().lastRefusal).toBe(null);
  }, 120_000);
});
