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
 *   (5) a showing of a tie stands for its two people and what the tie says, and one of a rumour for the words it was made on, across a regeneration and
 *       a restore alike;
 *   (6) a showing of a thing of the town's history, or of a house, a power or a quarrel, stands for the words it was made on;
 * and the guards of the close: a row it cannot see, a town made canon meanwhile, the failure line of an earlier try,
 * and a re-roll that ends with no record sent.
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
  before: /** @type {(what: string, nth: number) => Promise<unknown>} */ (async () => {}), count: /** @type {Record<string, number>} */ ({}), restore: /** @type {(args: any) => Promise<any>} */ (async () => null), unseen: false,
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
    return { data: null, error: null };
  },
    auth: { getUser: () => Promise.resolve({ data: { user: session.user }, error: null }), getSession: () => Promise.resolve({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
vi.mock('../../src/kernel/prng.js', async (importOriginal) => ({
  ...(/** @type {any} */ (await importOriginal())), generateSeed: () => 'pins-regen-remap-fixed',
}));

const { createSettlementSlice } = await import('../../src/store/settlementSlice.js');
const { activateOutboxOwner } = await import('../../src/store/outbox.js');
const { layWholeState } = await import('../../src/store/wholeStateWrite.js');
const { layVersion } = await import('../../src/domain/versions/layVersion.js');
const { writeShareVeil, readShareVeil, CARD_KINDS } = await import('../../src/domain/display/galleryVeil.js');
const { applyFactionRenameToSettlement } = await import('../../src/domain/factionRename.js');
const { galleryMemberKey } = await import('../../src/domain/display/publicSafe.js');
const { governingFactionOf } = await import('../../src/domain/rulingPower.js');

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const CFG = { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' };
const NEW = 'The Ashen Compact';
const WORDS = 'They keep the second ledger under the mill floor.';
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** The one person of the town the maker keeps, by their place in its list. */
const KEPT = 6;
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
  // a settlement of today: the power in its seat stands on the page by its own row, words and all
  // The lowest pins-store-regen-# with a person who moves, under the pinned mint, to the place of one who has a secret: the abbess, to the hospital's place.
  // RE-KEYED 2026-12-24 from the twelfth person of -48 (who somebody is goes by their institution now, so most kept people keep their place)
  town = clone(generateSettlementPipeline({ ...CFG, _seatLawVersion: 3 }, null, { seed: 'pins-store-regen-0', customContent: {} }));
  governingFactionOf(town).desc = WORDS;
  town.npcs[KEPT]._authored = true;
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
/** A version in which nothing was closed, laid back by the page's own road (VERSIONS, 2026-12-24). @param {{ id: string, store: any }} t @param {any} then */
const restoreTo = (t, then) => layWholeState(t.store.getState, (f) => t.store.setState(f), t.id, (row) => layVersion({ name: then.name, tier: then.tier, data: clone(then), dossier_edits: [], narration: null, closed: [] }, row));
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
  const keeper = () => galleryMemberKey(town.npcs[KEPT]);
  const SHOWN = () => of({ [`field:npc:${keeper()}:secret`]: false });
  const placeOf = (/** @type {any} */ t) => galleryMemberKey(t.store.getState().settlement.npcs.find((/** @type {any} */ n) => n.name === town.npcs[KEPT].name));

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
    expect(at(page.data, placeOf(t)).name).toBe(town.npcs[KEPT].name);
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

describe('(5) a tie and a rumour', () => {
  const DEBT = 'debtor_creditor';
  const tieAt = (/** @type {any} */ rec, /** @type {string} */ id) => (rec.relationships || []).find((/** @type {any} */ t) => t.id === id);
  /** the town after its re-roll, worked aside on the same draw */
  const rolled = async (/** @type {any} */ rec) => {
    const { regenNPCsPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const { _preservation, ...parts } = /** @type {any} */ (regenNPCsPipeline(clone(rec), rec.config, { locks: {} }));
    return { after: clone({ ...rec, ...parts }), to: new Map((_preservation?.preserved || []).map((/** @type {any} */ x) => [x.fromId, x.id])) };
  };
  /** a tie whose place holds a debt after the re-roll, itself a debt before it */
  const debtTown = async () => {
    const { after } = await rolled(town);
    const id = after.relationships.find((/** @type {any} */ t) => t.type === DEBT && t.tension && tieAt(town, t.id)?.tension).id;
    const rec = clone(town);
    tieAt(rec, id).type = DEBT;
    return { rec, id };
  };

  it.each([['its tension', 'field', ':tension'], ['a debt shown whole', 'card', '']])('%s: served for the two it was opened for, not for the next two at its place', async (_name, type, field) => {
    const { rec, id } = await debtTown();
    const t = await shared(of({ [`${type}:relationship:${id}${field}`]: false, ...(type === 'field' ? { [`card:relationship:${id}`]: false } : {}) }), { rec });
    const before = tieAt((await t.page()).data, id);
    expect(type === 'field' ? before?.tension : before?.id, 'the control').toBeTruthy();
    await t.store.getState().regenSection('npcs');
    await settled();
    const now = tieAt(t.store.getState().settlement, id);
    expect([now.type, now.npc1Name === tieAt(rec, id).npc1Name]).toEqual([DEBT, false]);
    const page = await t.page();
    expect(page.data.npcs.map((/** @type {any} */ n) => n.name)).toContain(now.npc1Name);
    expect(tieAt(page.data, id)).toBeUndefined();
  }, 120_000);

  it('a tie\'s tension, its card open to all: the next two\'s is not served', async () => {
    const { after } = await rolled(town);
    const open = (/** @type {any} */ t) => t?.tension && ![DEBT, 'political'].includes(t.type);
    const id = after.relationships.find((/** @type {any} */ t) => open(t) && open(tieAt(town, t.id))).id;
    const t = await shared(of({ [`field:relationship:${id}:tension`]: false }));
    expect(tieAt((await t.page()).data, id).tension).toBeTruthy();
    await t.store.getState().regenSection('npcs');
    await settled();
    const shown = tieAt((await t.page()).data, id);
    expect(shown.npc1Name).toBe(tieAt(after, id).npc1Name);
    expect(shown.tension).toBeFalsy();
  }, 120_000);

  it.each([['says the same keeps its showing', true], ['says other words loses it', false]])('a tie whose two people both stayed and that %s', async (_name, same) => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const { galleryPayloadFor } = await import('../../src/domain/display/galleryVeil.js');
    const pair = (/** @type {any[]} */ ends) => [...ends].sort().join();
    /** a tie a reader's copy holds @param {any} r @param {string} id */
    const read = (r, id) => !!tieAt(galleryPayloadFor(r), id);
    /** @type {any} */ let rec; /** @type {any} */ let found;
    for (let i = same ? 40 : 0; !found && i < 60; i += 1) {
      rec = clone(generateSettlementPipeline(CFG, null, { seed: `zq-tie-${i}`, customContent: {} }));
      for (const n of rec.npcs) n._authored = true;
      const { after, to } = await rolled(rec);
      found = after.relationships.find((/** @type {any} */ t) => {
        const was = tieAt(rec, t.id);
        if (!t.tension || !was?.tension || !read(rec, t.id) || !read(after, t.id) || [t.type, was.type].some((k) => [DEBT, 'political'].includes(k)) || pair([to.get(was.from), to.get(was.to)]) !== pair([t.from, t.to])) return false;
        return same ? was.type === t.type && was.tension === t.tension && was.description === t.description : was.tension !== t.tension;
      });
    }
    expect(found, 'the draw holds such a tie').toBeTruthy();
    const t = await shared(of({ [`field:relationship:${found.id}:tension`]: false }), { rec });
    expect(tieAt((await t.page()).data, found.id).tension, 'the control').toBeTruthy();
    await t.store.getState().regenSection('npcs');
    await settled();
    expect(told((await t.row()).ov)).toEqual(same ? { [`field:relationship:${found.id}:tension`]: false } : {});
    const now = tieAt((await t.page()).data, found.id);
    expect(now.npc1Name).toBe(found.npc1Name);
    expect(!!now.tension).toBe(same);
  }, 120_000);

  // A person of the version who had left stands hidden after the restore until the maker shows them again (change 266), and their ties with them.
  it.each([['joins two others', true], ['joins the same two', false]])('a version restored whose tie %s', async (_name, others) => {
    const id = town.relationships.find((/** @type {any} */ t) => t.tension && ![DEBT, 'political'].includes(t.type)).id;
    const rec = clone(town);
    rec.population += 1;
    if (others) { rec.npcs.find((/** @type {any} */ n) => n.id === tieAt(rec, id).from).name = 'Zq Later'; tieAt(rec, id).npc1Name = 'Zq Later'; }
    const t = await shared(of({ [`field:relationship:${id}:tension`]: false }), { rec });
    expect(tieAt((await t.page()).data, id).tension).toBeTruthy();
    expect((await restoreTo(t, town)).told).toBe('done');
    await settled();
    const back = tieAt((await t.page()).data, id);
    expect(tieAt((await t.row()).data, id).npc1Name, 'the restore laid the tie of the version').toBe(tieAt(town, id).npc1Name);
    if (others) expect(back).toBeUndefined();
    else expect([back.npc1Name, back.tension]).toEqual([tieAt(town, id).npc1Name, tieAt(town, id).tension]);
  }, 120_000);

  it('a rumour shown: the one that comes back at its place about others is not served', async () => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
    const { composePublicProse } = await import('../../src/components/new/publicProseCompose.js');
    const rec = clone(generateSettlementPipeline({ ...CFG, settType: 'village' }, null, { seed: 'zq-lift-107', customContent: {} })); // RE-KEYED 2026-12-24 from zq-lift-94 (its rumours were dealt anew): the lowest zq-lift-# whose rumour comes back at its place about others
    const { after } = await rolled(rec);
    const say = (/** @type {any} */ r) => new Map(townRumorWordsOf(r).filter((w) => rumorLiftable(r, w.id)).map((w) => [w.id, w.telling]));
    const [was, now] = [say(rec), say(after)];
    const id = /** @type {string} */ ([...was.keys()].find((k) => now.has(k) && now.get(k) !== was.get(k)));
    expect(id, 'a rumour of the town comes back at its place about others').toBeTruthy();
    const ov = of({ [`card:rumor:${id}`]: false });
    const t = await shared(ov, { rec: { ...rec, publicProse: composePublicProse(rec, { memberOverrides: ov }) } });
    expect(JSON.stringify((await t.page()).data)).toContain(was.get(id));
    await t.store.getState().regenSection('npcs');
    await settled();
    expect(say(t.store.getState().settlement).get(id)).toBe(now.get(id));
    const page = await t.page();
    expect(page.data.npcs[0].name).toBe(after.npcs[0].name);
    expect(JSON.stringify(page.data).includes(/** @type {string} */ (now.get(id)))).toBe(false);
  }, 120_000);
});

describe('(6) a showing stands for the words it was made on', () => {
  const eventAt = (/** @type {any} */ rec, /** @type {string} */ id) => (rec.history.historicalEvents || []).find((/** @type {any} */ e) => CARD_KINDS.event.idOf(e) === id);
  /** a town whose history, rolled, holds an event of the same name with another description, and its key */
  const retold = async () => {
    const { generateSettlementPipeline, regenHistoryPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    for (let i = 0; i < 20; i += 1) {
      const rec = clone(generateSettlementPipeline(CFG, null, { seed: `zq-past-${i}`, customContent: {} }));
      const after = clone({ ...rec, .../** @type {any} */ (regenHistoryPipeline(clone(rec), rec.config)) });
      const e = after.history.historicalEvents.find((/** @type {any} */ x) => { const was = eventAt(rec, CARD_KINDS.event.idOf(x)); return was?.description && x.description && was.description !== x.description; });
      if (e) return { rec, after, id: CARD_KINDS.event.idOf(e) };
    }
    throw new Error('no such town in the draw');
  };
  const OPEN = (/** @type {string} */ id, /** @type {boolean} */ whole) => of({ 'class:event:description': true, [whole ? `card:event:${id}` : `field:event:${id}:description`]: false });

  it.each([['one part', false], ['the whole card', true]])('an event\'s description closed for all and opened for one by %s: the same name retold is not served', async (_name, whole) => {
    const { rec, after, id } = await retold();
    const t = await shared(OPEN(id, whole), { rec });
    const before = (await t.page()).data;
    expect(eventAt(before, id).description, 'the control').toBe(eventAt(rec, id).description);
    expect(before.history.historicalEvents.filter((/** @type {any} */ e) => e.description).length).toBe(1);
    await t.store.getState().regenSection('history');
    await settled();
    expect(H.log.slice(0, 2)).toEqual(['read', 'hides']);
    const page = (await t.page()).data;
    expect(eventAt(page, id).name).toBe(eventAt(after, id).name);
    expect(eventAt(page, id).description).toBeFalsy();
    expect(told((await t.row()).ov)).toEqual({ 'class:event:description': true });
  }, 120_000);

  it.each(['read', 'hides'])('the history\'s roll: the first %s refused, nothing lands and the re-roll says it failed', async (what) => {
    const { rec, id } = await retold();
    const t = await shared(OPEN(id, false), { rec });
    H.log.length = 0; H.count = {};
    H.refuse = (w) => w === what;
    expect((await t.store.getState().regenSection('history')).ok).toBe(false);
    expect(t.store.getState().lastRefusal?.reason).toBe('rerollFailed');
    expect(t.store.getState().settlement).toEqual(rec);
    expect(eventAt((await t.row()).data, id).description).toBe(eventAt(rec, id).description);
  }, 120_000);

  it('the history\'s roll, the last write refused or the record refused: the retold event is not served', async () => {
    const { rec, id } = await retold();
    for (const refuse of [(/** @type {string} */ w, /** @type {number} */ nth) => w === 'hides' && nth === 2, (/** @type {string} */ w) => w === 'record']) {
      const t = await shared(OPEN(id, false), { rec });
      H.log.length = 0; H.count = {}; H.refuse = refuse;
      await t.store.getState().regenSection('history');
      await settled();
      expect(eventAt((await t.page()).data, id).description).toBeFalsy();
    }
  }, 120_000);

  it('a version restored whose event says other words: not served', async () => {
    const id = CARD_KINDS.event.idOf(town.history.historicalEvents.find((/** @type {any} */ e) => e.description));
    const rec = clone(town);
    eventAt(rec, id).description = 'Zq told another way.';
    const t = await shared(OPEN(id, false), { rec });
    expect(eventAt((await t.page()).data, id).description).toBe('Zq told another way.');
    expect((await restoreTo(t, town)).told).toBe('done');
    await settled();
    const back = eventAt((await t.page()).data, id);
    expect(back.name).toBe(eventAt(town, id).name);
    expect(back.description).toBeFalsy();
  }, 120_000);

  it('a tension closed for all and opened for one: the same name retold is not served', async () => {
    const { generateSettlementPipeline, regenHistoryPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const tensionAt = (/** @type {any} */ rec, /** @type {string} */ id) => (rec.history.currentTensions || []).find((/** @type {any} */ e) => CARD_KINDS.tension.idOf(e) === id);
    /** @type {any} */ let rec; /** @type {any} */ let next;
    for (let i = 0; !next && i < 60; i += 1) {
      rec = clone(generateSettlementPipeline(CFG, null, { seed: `zq-feud-${i}`, customContent: {} }));
      const after = clone(regenHistoryPipeline(clone(rec), rec.config));
      next = after.history.currentTensions.find((/** @type {any} */ e) => { const was = tensionAt(rec, CARD_KINDS.tension.idOf(e)); return was?.description && e.description && was.description !== e.description; });
    }
    expect(next, 'the draw holds such a tension').toBeTruthy();
    const id = CARD_KINDS.tension.idOf(next);
    const t = await shared(of({ 'class:tension:description': true, [`field:tension:${id}:description`]: false }), { rec });
    expect(tensionAt((await t.page()).data, id).description, 'the control').toBe(tensionAt(rec, id).description);
    await t.store.getState().regenSection('history');
    await settled();
    expect(tensionAt(t.store.getState().settlement, id).description).toBe(next.description);
    const page = (await t.page()).data;
    expect(tensionAt(page, id)).toBeTruthy();
    expect(tensionAt(page, id).description).toBeFalsy();
  }, 120_000);

  // R39: a restore brings back a thing's older words under a showing made on its newer ones
  const QUARREL = { parties: ['The Tanners', 'The Millers'], issue: 'the weir', stakes: 'The water.', description: 'A quarrel over water.' };
  it.each([
    ['a house', 'institution', 'description', (/** @type {any} */ rec) => rec.institutions[0], 'desc'],
    ['a power', 'faction', 'description', (/** @type {any} */ rec) => rec.powerStructure.factions[0], 'desc'],
    ['a quarrel', 'conflict', 'stakes', (/** @type {any} */ rec) => rec.conflicts[0], 'stakes'],
  ])('a version restored: %s that says other words is not served, one that says the same is', async (_what, kind, field, pick, home) => {
    for (const same of [false, true]) {
      const older = { ...clone(town), conflicts: [clone(QUARREL)] };
      pick(older)[home] = 'Zq old words.';
      const rec = clone(older);
      rec.population += 1;
      if (!same) pick(rec)[home] = 'Zq new words.';
      const id = CARD_KINDS[kind].idOf(pick(rec));
      const t = await shared(of({ [`class:${kind}:${field}`]: true, [`field:${kind}:${id}:${field}`]: false }), { rec });
      expect(JSON.stringify((await t.page()).data), 'the control').toContain(same ? 'Zq old words.' : 'Zq new words.');
      expect((await restoreTo(t, older)).told).toBe('done');
      await settled();
      const page = await t.page();
      expect(page.data.population).toBe(older.population);
      expect(JSON.stringify(page.data).includes('Zq old words.')).toBe(same);
    }
  }, 120_000);

  it('the people of a house, closed for all and opened for one: the next people\'s place in it is not served', async () => {
    const linked = (/** @type {any} */ page) => page.data.npcs.filter((/** @type {any} */ n) => n.institution).map((/** @type {any} */ n) => n.name);
    const all = await (await shared(of({}))).page();
    const { cardHouseOf } = await import('../../src/domain/people/cardPowers.js');
    const { isHideableHouse } = await import('../../src/domain/people/cardVeil.js');
    const house = town.institutions.find((/** @type {any} */ h) => !isHideableHouse(h) && town.npcs.some((/** @type {any} */ n) => (cardHouseOf(n) || n.institution) === h.name && linked(all).includes(n.name)));
    const t = await shared(of({ 'class:institution:people': true, [`field:institution:${CARD_KINDS.institution.idOf(house)}:people`]: false }));
    /** the people a reader sees in the house that was opened */
    const inIt = (/** @type {any} */ page) => page.data.npcs.filter((/** @type {any} */ n) => (cardHouseOf(n) || n.institution) === house.name).map((/** @type {any} */ n) => n.name);
    const first = await t.page();
    expect(inIt(first).length, 'the control').toBeGreaterThan(0);
    expect(linked(first).length).toBeLessThan(linked(all).length);
    await t.store.getState().regenSection('npcs');
    await settled();
    expect(t.store.getState().settlement.npcs.some((/** @type {any} */ n) => (cardHouseOf(n) || n.institution) === house.name)).toBe(true);
    const page = await t.page();
    expect(page.data.npcs[0].name).toBe(t.store.getState().settlement.npcs[0].name);
    expect(inIt(page)).toEqual([]);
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
  it('a re-roll that ends with no record sent does not hold the next change of the save', async () => {
    const t = await shared(of({ [part(OLD())]: true, [`field:npc:${galleryMemberKey(town.npcs[0])}:secret`]: false }));
    // the town is closed on screen after the people landed and before the record is sent
    const off = t.store.subscribe((/** @type {any} */ s) => { if (s.lastRegenerationDelta && s.activeSaveId) t.store.setState({ activeSaveId: null }); });
    await t.store.getState().regenSection('npcs');
    off();
    await settled(false);
    // the row itself, not the log: an earlier case's refused record may be tried again meanwhile
    expect((await t.row()).data.npcs[0].name, 'no record was sent').toBe(town.npcs[0].name);
    expect(t.store.getState().settlement.npcs[0].name).not.toBe(town.npcs[0].name);
    t.store.setState({ activeSaveId: t.id });
    const went = await Promise.race([rename(t.store, NEW).then((/** @type {any} */ r) => r.changed), new Promise((r) => { setTimeout(() => r('held'), 10_000); })]);
    expect(went).toBe(true);
  }, 120_000);
});
