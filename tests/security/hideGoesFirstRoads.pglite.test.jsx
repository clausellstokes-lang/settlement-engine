/** @vitest-environment jsdom */
/**
 * tests/security/hideGoesFirstRoads.pglite.test.jsx: THE HIDE GOES FIRST ON TWO MORE ROADS (LIFT 3, units H2 and H3; the chair's
 * order of 22:57 UTC on 2026-12-21): a power renamed in the Library's "Edit names", and a version restored (its own road since VERSIONS, 2026-12-24).
 *
 * THE GUARANTEE, that of hideGoesFirst.pglite.test.jsx: the row holds the hides for the changed record before that record is sent,
 * so whichever write is refused, no press serves what the maker hid, and no showing passes to another person. A refused close
 * leaves the town as it was and is told by the road's own line; in the Library a neighbour refused stays and the others go on.
 * A VERSION RESTORED IS ONE WRITE (266): the server closes in the act that lays the record, so there is no hide before it; what is guaranteed is the same.
 * The Library's page and the store's action run whole; each read and write of a row is laid on a migration-chain database.
 */
import React, { act } from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';

const OWNER = '00000000-0000-0000-0000-0000000217a0';
/** What reached the row, in order: 'read', 'hides', 'record', and each refusal as `refused <what>`. */
const H = vi.hoisted(() => ({
  log: /** @type {string[]} */ ([]), q: /** @type {any} */ (null), refuse: /** @type {(what: string, nth: number) => boolean} */ (() => false),
  before: /** @type {(what: string, nth: number) => Promise<unknown>} */ (async () => {}), count: /** @type {Record<string, number>} */ ({}), restore: /** @type {(args: any) => Promise<any>} */ (async () => null), detail: /** @type {any} */ (null),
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
    if (/\bdata\b/.test(b.columns || '')) return { data: (await H.q('select to_jsonb(t) as j from public.settlements t where id = $1', [b.id])).map((/** @type {any} */ x) => x.j), error: null };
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
  return { isConfigured: true, supabase: { from: (/** @type {string} */ t) => builder(t), rpc: async (/** @type {string} */ name, /** @type {any} */ args) => {
    if (name === 'restore_settlement_state') {
      const nth = (H.count.record = (H.count.record || 0) + 1);
      await H.before('record', nth);
      if (H.refuse('record', nth)) { H.log.push('refused record'); return { data: null, error: { message: 'refused' } }; }
      const data = await H.restore(args);
      H.log.push('record');
      return { data, error: null };
    }
    if (name !== 'mutate_settlement_batch') return { data: null, error: null };
    if (H.refuse('batch', 1)) { H.log.push('refused batch'); return { data: null, error: { message: 'refused' } }; }
    for (const u of args.updates) await H.q('update public.settlements set data = $2::jsonb where id = $1', [u.id, JSON.stringify(u.data)]);
    H.log.push('record');
    return { data: args.updates.length, error: null };
  },
    auth: { getUser: () => Promise.resolve({ data: { user: session.user }, error: null }), getSession: () => Promise.resolve({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
/** the open town's page, for its one press here: the Library's own applyRename */
vi.mock('../../src/components/SettlementDetail', () => ({ default: (/** @type {any} */ props) => { H.detail = props; return <p>{props.detail?.settlement?.name}</p>; } }));

const { createSettlementSlice } = await import('../../src/store/settlementSlice.js');
const { activateOutboxOwner } = await import('../../src/store/outbox.js');
const { layWholeState } = await import('../../src/store/wholeStateWrite.js');
const { layState, layVersion } = await import('../../src/domain/versions/layVersion.js');
const { writeShareVeil, readShareVeil, CARD_KINDS } = await import('../../src/domain/display/galleryVeil.js');
const { applyFactionRenameToSettlement } = await import('../../src/domain/factionRename.js');
const { saves: savesService } = await import('../../src/lib/saves.js');
const { useStore } = await import('../../src/store/index.js');
const { default: SettlementsPanel } = await import('../../src/components/SettlementsPanel.jsx');
const { t: words } = await import('../../src/copy/index.js');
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
  H.restore = async (args) => {
    await served.db.exec(`set test.uid = '${OWNER}'; set role authenticated;`);
    try { return (await served.q('select public.restore_settlement_state(p_settlement => $1, p_seen => $2, p_state => $3::jsonb) as r', [args.p_settlement, args.p_seen, JSON.stringify(args.p_state)]))[0].r; } finally { await served.db.exec("reset role; set test.uid = '';"); }
  };
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  town = clone(generateSettlementPipeline(CFG, null, { seed: 'pins-store-regen-50', customContent: {} }));
  governingFactionOf(town).desc = WORDS;
  activateOutboxOwner(OWNER);
}, PGLITE_BOOT_TIMEOUT_MS * 2);
beforeEach(() => { H.log.length = 0; H.count = {}; H.refuse = () => false; H.before = async () => {}; H.detail = null; });
afterEach(cleanup);

const stub = () => ({
  auth: { user: { id: OWNER }, tier: 'premium', loading: false }, config: { ...CFG },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
});
/** A record shared in the Gallery with these overrides and pressed. @param {any} rec @param {any} overrides */
async function shared(rec, overrides) {
  const { gallery } = await served.roads(rec, []);
  const slug = gallery.public_slug;
  const id = (await served.q('select id from public.settlements where public_slug = $1', [slug]))[0].id;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(overrides)]);
  await served.press(slug);
  const row = async () => (await served.q('select data, gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0];
  /** the shared page as anon, after the maker's press */
  const page = async () => {
    await served.press(slug);
    return served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  };
  return { id, row, page };
}
/** A version in which nothing was closed, laid back by the page's own road (VERSIONS, 2026-12-24). @param {{ id: string, store: any }} t @param {any} then */
const restoreTo = (t, then) => layWholeState(t.store.getState, (f) => t.store.setState(f), t.id, (row) => layVersion({ name: then.name, tier: then.tier, data: clone(then), dossier_edits: [], narration: null, closed: [], closings: 0 }, row));
/** Nothing more reaches the rows (and the record has, where the road sends it). */
const settled = async (landed = false) => {
  if (landed) await vi.waitFor(() => expect(H.log.some((x) => x === 'record' || x === 'refused batch' || x === 'refused record')).toBe(true), { timeout: 20_000 });
  for (let n = -1; n !== H.log.length;) { n = H.log.length; await new Promise((r) => { setTimeout(r, 500); }); } };
const powerNames = (/** @type {any} */ rec) => rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction || f.name);
const wordsIn = (/** @type {any} */ page) => JSON.stringify(page.data).includes(WORDS);
const oldName = () => governingFactionOf(town).faction || governingFactionOf(town).name;
const hideOf = (/** @type {string} */ name) => `field:faction:${CARD_KINDS.faction.idOf({ faction: name })}:description`;
const hidden = (/** @type {string[]} */ ...names) => writeShareVeil(null, names.map((n) => ({ address: hideOf(n), hidden: true })));
const hides = (/** @type {any} */ ov) => readShareVeil(ov).deltas.filter((d) => d.hidden).map((d) => d.address);

/** The town as it stands after a rename and another person at the first place; its snapshot is the town. */
const later = () => {
  const rec = clone(town);
  applyFactionRenameToSettlement(rec, oldName(), NEW, { storeKind: true, keepFormer: true });
  rec.npcs[0].name = 'Zq Later';
  return rec;
};
const CLASS = 'class:faction:description';
const of = (/** @type {Record<string, boolean>} */ w) => writeShareVeil(null, Object.entries(w).map(([address, hidden]) => ({ address, hidden })));

describe('H2: a power renamed in the Library\'s "Edit names"', () => {
  const NEAR = 'field:npc:zq-near:secret';
  /** The Library open on the town, with a neighbour that names its power; both shared. */
  async function library({ rec = town, row = hidden(oldName()), mine = row } = {}) {
    const host = await shared(rec, row);
    const near = { name: 'Zq Near', tier: 'village', npcs: [], institutions: [], powerStructure: { factions: [] }, interSettlementRelationships: [{ partnerSettlement: town.name, partnerFactionName: oldName() }] };
    const partner = await shared(near, writeShareVeil(null, [{ address: NEAR, hidden: true }]));
    const rows = [[host, rec], [partner, near]].map(([at, one]) => ({ id: at.id, name: one.name, tier: one.tier, settlement: clone(one), access: 'active', accessState: 'active',
      gallery_member_overrides: one === rec ? clone(mine) : writeShareVeil(null, [{ address: NEAR, hidden: true }]), campaignState: { phase: 'draft', eventLog: [] } }));
    /** called once for each town the rename lays */ const laid = vi.fn();
    savesService.list = async () => rows;
    useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, user: { id: OWNER }, tier: 'premium', loading: false }, savedSettlementsOwnerId: OWNER, campaigns: [], campaignsLoaded: true,
      getSettlementDeletionBlock: () => null, getCampaignMembershipBlock: () => null, getCampaignMutationBlock: () => null, applyCosmeticRename: laid }));
    /** @type {any} */ let ui;
    await act(async () => { ui = render(<SettlementsPanel onNavigate={() => {}} routeId={host.id} />); });
    /** back on the shelf, where the Library says its failures */
    const shelf = () => act(async () => { ui.rerender(<SettlementsPanel onNavigate={() => {}} routeId={null} />); });
    await waitFor(() => expect(H.detail?.detail?.saveData?.id).toBe(host.id), { timeout: 20_000 });
    H.log.length = 0; H.count = {};
    const rename = async (landed = false, [from, to] = [oldName(), NEW]) => { await act(async () => { H.detail.applyRename('faction', 'x', from, to); await settled(landed); }); await shelf(); };
    const stored = (/** @type {string} */ id) => useStore.getState().savedSettlements.find((/** @type {any} */ r) => r.id === id);
    return { host, partner, rename, stored, laid };
  }

  it('the rename closes first and lands; the hidden words are served under neither name', async () => {
    const lib = await library();
    await lib.rename(true);
    expect(H.log.slice(0, 3)).toEqual(['read', 'hides', 'read']);
    expect(H.log.indexOf('hides')).toBeLessThan(H.log.indexOf('record'));
    expect(hides((await lib.host.row()).ov)).toEqual(expect.arrayContaining([hideOf(oldName()), hideOf(NEW)]));
    expect(hides(lib.stored(lib.host.id).gallery_member_overrides)).toEqual(expect.arrayContaining([hideOf(oldName()), hideOf(NEW)]));
    const page = await lib.host.page();
    expect(powerNames(page.data)).toContain(NEW);
    expect(wordsIn(page)).toBe(false);
    expect((await lib.partner.row()).data.interSettlementRelationships[0].partnerFactionName).toBe(NEW);
    expect(screen.queryByText(words('errors.persistFail'))).toBeNull();
  }, 180_000);

  it.each(['read', 'hides'])('the town\'s first %s refused: nothing moves in the Library or on a row, and the Library says so', async (what) => {
    const lib = await library();
    H.refuse = (w) => w === what;
    await lib.rename();
    expect(H.log).toEqual(what === 'read' ? ['refused read'] : ['read', 'refused hides']);
    expect(screen.getByText(words('errors.persistFail'))).toBeTruthy();
    expect(powerNames(lib.stored(lib.host.id).settlement)).toEqual(powerNames(town));
    expect(powerNames((await lib.host.row()).data)).toEqual(powerNames(town));
    expect(lib.stored(lib.partner.id).settlement.interSettlementRelationships[0].partnerFactionName).toBe(oldName());
    expect(wordsIn(await lib.host.page())).toBe(false);
  }, 180_000);

  it('the last write refused: the new name is served, the hidden words are not', async () => {
    const lib = await library();
    H.refuse = (w) => w === 'hides' && powerNames(lib.stored(lib.host.id).settlement).includes(NEW);
    await lib.rename(true);
    expect(H.log).toContain('refused hides');
    const page = await lib.host.page();
    expect(powerNames(page.data)).toContain(NEW);
    expect(wordsIn(page)).toBe(false);
  }, 180_000);

  it('a neighbour refused stays as it was and is told; the town goes on', async () => {
    const lib = await library();
    H.refuse = (w, nth) => w === 'read' && nth === 2;
    await lib.rename(true);
    expect(screen.getByText(words('errors.persistFail'))).toBeTruthy();
    expect(powerNames((await lib.host.row()).data)).toContain(NEW);
    expect(powerNames(lib.stored(lib.host.id).settlement)).toContain(NEW);
    expect((await lib.partner.row()).data.interSettlementRelationships[0].partnerFactionName).toBe(oldName());
    expect(lib.stored(lib.partner.id).settlement.interSettlementRelationships[0].partnerFactionName).toBe(oldName());
  }, 180_000);

  it('the batch refused after the close: the Library is as it was, and the hidden words are not served', async () => {
    const lib = await library();
    H.refuse = (w) => w === 'batch';
    await lib.rename(true);
    expect(H.log).toContain('refused batch');
    expect(H.log.filter((x) => x === 'hides'), 'nothing written after the closed set').toHaveLength(1);
    expect(powerNames(lib.stored(lib.host.id).settlement)).toEqual(powerNames(town));
    expect(screen.getByText(words('errors.persistFail'))).toBeTruthy();
    expect(wordsIn(await lib.host.page())).toBe(false);
  }, 180_000);

  /** @param {string} id @param {(row: any) => any} change what else moves in this store while the first close is written */
  const meanwhile = (id, change) => {
    let done = false;
    H.before = async (w) => {
      if (w !== 'hides' || done) return;
      done = true;
      act(() => { useStore.setState((/** @type {any} */ s) => ({ savedSettlements: s.savedSettlements.map((/** @type {any} */ r) => (r.id === id ? change(r) : r)) })); });
    };
  };
  const edited = (/** @type {any} */ r) => ({ ...r, settlement: { ...r.settlement, population: 7 } });

  it('the town moved while the rows were written: it is not written over, and nothing is sent', async () => {
    const lib = await library();
    meanwhile(lib.host.id, edited);
    await lib.rename();
    expect(H.log).not.toContain('record'); // anchored: the closes are in the log
    expect(H.log).toContain('hides');
    expect(lib.stored(lib.host.id).settlement.population).toBe(7);
    expect(powerNames(lib.stored(lib.host.id).settlement)).toEqual(powerNames(town));
    expect(screen.getByText(words('errors.persistFail'))).toBeTruthy();
  }, 180_000);

  it('a neighbour moved while the rows were written: it stays as it moved, and the town goes on', async () => {
    const lib = await library();
    meanwhile(lib.partner.id, edited);
    await lib.rename(true);
    expect(powerNames(lib.stored(lib.host.id).settlement)).toContain(NEW);
    expect(lib.stored(lib.partner.id).settlement.population).toBe(7);
    expect((await lib.partner.row()).data.interSettlementRelationships[0].partnerFactionName).toBe(oldName());
  }, 180_000);

  it('another session begun while the rows were written: nothing is laid or sent', async () => {
    const lib = await library();
    let done = false;
    H.before = async (w) => {
      if (w !== 'hides' || done) return;
      done = true;
      act(() => { useStore.setState((/** @type {any} */ s) => ({ savedSettlementsHydrationGeneration: s.savedSettlementsHydrationGeneration + 1 })); });
    };
    await lib.rename();
    expect(done).toBe(true);
    expect(lib.laid).toHaveBeenCalledTimes(0);
    expect(H.log.filter((x) => x === 'record' || x === 'refused batch')).toEqual([]);
    expect(powerNames(lib.stored(lib.host.id).settlement)).toEqual(powerNames(town));
  }, 180_000);

  it('a showing left at a name the power takes again is taken out', async () => {
    const lib = await library({ rec: later(), row: of({ [CLASS]: true, [hideOf(oldName())]: false }) });
    await lib.rename(true, [NEW, oldName()]);
    const page = await lib.host.page();
    expect(powerNames(page.data)).toContain(oldName());
    expect(wordsIn(page)).toBe(false);
  }, 180_000);

  it('an eye closed on another device stays closed, though this store holds it open', async () => {
    const lib = await library({ row: of({ [CLASS]: true }), mine: of({ [CLASS]: true, [hideOf(oldName())]: false }) });
    await lib.rename(true);
    const page = await lib.host.page();
    expect(powerNames(page.data)).toContain(NEW);
    expect(wordsIn(page)).toBe(false);
  }, 180_000);
});

describe('H3: a version restored', () => {
  // a settlement of today, as the page writes it
  /** @type {any} */ let other;
  beforeAll(async () => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    other = town;
    town = clone(generateSettlementPipeline({ ...CFG, _seatLawVersion: 3 }, null, { seed: 'pins-store-regen-48', customContent: {} }));
    governingFactionOf(town).desc = WORDS;
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(() => { town = other; });
  const key = () => galleryMemberKey(town.npcs[0]);
  const at = (/** @type {any} */ rec) => rec.npcs.find((/** @type {any} */ n) => galleryMemberKey(n) === key());
  const OV = () => writeShareVeil(null, [{ address: hideOf(NEW), hidden: true }, { address: `field:npc:${key()}:secret`, hidden: false }]);
  async function open(row = OV(), mine = row, rec = later()) {
    const t = await shared(rec, row);
    const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createSettlementSlice)(...a) })));
    store.setState({ settlement: clone(rec), activeSaveId: t.id, phase: 'draft', eventLog: [], savedSettlements: [{ id: t.id, name: town.name, tier: town.tier, settlement: clone(rec),
      gallery_member_overrides: clone(mine), campaignState: { phase: 'draft', eventLog: [] } }] });
    return { ...t, store, restore: () => restoreTo({ id: t.id, store }, town) };
  }

  it('the control: the page serves what the row says, for each record', async () => {
    const t = await open();
    const page = await t.page();
    expect([wordsIn(page), !!at(page.data).secret]).toEqual([false, true]);
    await served.q('update public.settlements set data = $2::jsonb where id = $1', [t.id, JSON.stringify(town)]);
    const bare = await t.page();
    expect([wordsIn(bare), !!at(bare.data).secret]).toEqual([true, true]);
  }, 180_000);

  it('the restore is one write and lands: the restored name\'s hidden words absent, the restored person not shown', async () => {
    const t = await open();
    const answer = await t.restore();
    await settled(true);
    expect(answer.told).toBe('done');
    expect(H.log).toEqual(['record']);
    const { ov } = await t.row();
    expect(hides(ov)).toEqual(expect.arrayContaining([hideOf(NEW), `card:faction:${CARD_KINDS.faction.idOf({ faction: oldName() })}`]));
    expect(t.store.getState().savedSettlements[0].gallery_member_overrides).toEqual(ov);
    const page = await t.page();
    expect(powerNames(page.data)).not.toContain(NEW);
    expect(at(page.data).name).toBe(town.npcs[0].name);
    expect([wordsIn(page), !!at(page.data).secret]).toEqual([false, false]);
  }, 180_000);

  it('"Undo": what stood is served as it was, and not the hidden words', async () => {
    const t = await open();
    const { ov } = await t.row();
    const done = await t.restore();
    const back = await layWholeState(t.store.getState, (f) => t.store.setState(f), t.id, (row) => layState({ .../** @type {any} */ (done.before), over: done.after?.eyes }, row));
    expect(back.told).toBe('done');
    expect(H.log).toEqual(['record', 'record']);
    expect((await t.row()).ov).toEqual(ov);
    const page = await t.page();
    expect(powerNames(page.data)).toContain(NEW);
    expect([wordsIn(page), !!at(page.data).secret]).toEqual([false, true]);
  }, 180_000);

  it('the town moved before the write: it is read once more, the version laid over it as it stands then, and what was closed stays closed', async () => {
    const t = await open();
    let moved = false;
    H.before = async (w) => { if (w === 'record' && !moved) { moved = true; await served.q("update public.settlements set data = jsonb_set(data, '{population}', '7') where id = $1", [t.id]); } };
    const answer = await t.restore();
    await settled();
    expect([answer.told, answer.before?.settlement.population]).toEqual(['done', 7]);
    expect(H.log).toEqual(['record', 'record']); // asked twice: the first wrote nothing
    const page = await t.page();
    expect([powerNames(page.data).includes(NEW), wordsIn(page), !!at(page.data).secret]).toEqual([false, false, false]);
  }, 180_000);

  it('an eye closed on another device just before the write: closed in what comes back', async () => {
    const t = await open(of({ [`field:npc:${key()}:goals`]: true }), undefined, town);
    await served.q('update public.settlements set data = jsonb_set(data, \'{arrivalScene}\', \'"Zq now."\') where id = $1', [t.id]);
    let laid = false;
    H.before = async (w) => { if (w === 'record' && !laid) { laid = true; await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [t.id, JSON.stringify(hidden(oldName()))]); } };
    expect((await t.restore()).told).toBe('done');
    expect([laid, wordsIn(await t.page())]).toEqual([true, false]);
  }, 180_000);

  it('a power known by no earlier name, in a list whose length moved: the restored power is served without the hidden words', async () => {
    const rec = later();
    for (const f of rec.powerStructure.factions) delete f.formerNames;
    rec.powerStructure.factions.push({ faction: 'Zq Added', name: 'Zq Added', power: 1 });
    const t = await open(undefined, undefined, rec);
    expect((await t.restore()).told).toBe('done');
    await settled(true);
    const page = await t.page();
    expect(powerNames(page.data)).not.toContain(NEW);
    expect(wordsIn(page)).toBe(false);
  }, 180_000);

  it('the record refused: nothing is restored, the road says so, the hidden words are not served, and the store agrees with the row', async () => {
    const t = await open();
    H.refuse = (w) => w === 'record';
    const before = t.store.getState().savedSettlements;
    expect((await t.restore()).told).toBe('refused');
    await settled();
    expect(H.log).toEqual(['refused record']);
    expect(t.store.getState().savedSettlements).toBe(before);
    const row = await t.row();
    expect([powerNames(t.store.getState().settlement).includes(NEW), powerNames(row.data).includes(NEW)]).toEqual([true, true]);
    expect(readShareVeil(before[0].gallery_member_overrides).deltas).toEqual(readShareVeil(row.ov).deltas);
    expect(wordsIn(await t.page())).toBe(false);
  }, 180_000);

  it.each([
    ['a showing left at the restored name is taken out', () => of({ [CLASS]: true, [hideOf(oldName())]: false }), undefined],
    ['an eye closed on another device stays closed', () => of({ [CLASS]: true }), () => of({ [CLASS]: true, [hideOf(oldName())]: false })],
    ['a part of a person shown for the one who holds the place now is not served for the one restored', () => of({ 'class:npc:personality': true, [`field:npc:${key()}:personality`]: false, [hideOf(NEW)]: true }), undefined],
  ])('%s', async (_name, row, mine) => {
    const t = await open(row(), mine ? mine() : undefined);
    expect((await t.restore()).told).toBe('done');
    await settled(true);
    const page = await t.page();
    expect(powerNames(page.data)).not.toContain(NEW);
    expect(wordsIn(page)).toBe(false);
    if (row()[`$veil`].deltas.some((/** @type {any} */ d) => d.address.endsWith(':personality'))) expect(at(page.data).personality).toBeFalsy();
  }, 180_000);
});
