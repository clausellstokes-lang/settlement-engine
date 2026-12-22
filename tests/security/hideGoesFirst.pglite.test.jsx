/** @vitest-environment jsdom */
/**
 * tests/security/hideGoesFirst.pglite.test.jsx: THE HIDE GOES FIRST, UNDER BOTH NAMES (LIFT 3, unit H1; READER 3's finding, the
 * chair's ruling and its amendment of 22:14 UTC on 2026-12-21).
 *
 * THE GUARANTEE. A share's hides are keyed by a power's name and by a person's place. When the maker renames a power or
 * regenerates the people of a town that holds share overrides, the row holds the hides under both names BEFORE the changed
 * record is sent, so whichever write is refused, no press serves what the maker hid, and no new holder of a place is shown by
 * a showing made for another person:
 *   (1) the row's read refused, or the first write refused: nothing moves, in the store or on the row, and the road says so;
 *   (2) the last write refused: the changed record is served with the old hidden words absent under the new name;
 *   (3) the last write takes out no hide: the old record landing again serves no hidden word under the old name, and a hide set
 *       by another device between the two writes stands.
 * The store's own actions run whole; every read and write of the row is laid on a migration-chain database, and the shared page
 * read there as anon after a press.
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
  before: /** @type {(what: string, nth: number) => Promise<unknown>} */ (async () => {}), count: /** @type {Record<string, number>} */ ({}),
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
const { galleryMemberKey } = await import('../../src/domain/display/publicSafe.js');
const { governingFactionOf } = await import('../../src/domain/rulingPower.js');

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const CFG = { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' };
const NEW = 'The Ashen Compact';
const WORDS = 'They keep the second ledger under the mill floor.';
const OTHER = 'field:institution:zq-house:description';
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
beforeEach(() => { H.log.length = 0; H.count = {}; H.refuse = () => false; H.before = async () => {}; });

const stub = () => ({
  auth: { user: { id: OWNER }, tier: 'premium', loading: false }, config: { ...CFG },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
});
/** The town shared in the Gallery with these overrides and pressed, and open in the maker's store. @param {any} overrides */
async function shared(overrides) {
  const { gallery } = await served.roads(town, []);
  const slug = gallery.public_slug;
  const id = (await served.q('select id from public.settlements where public_slug = $1', [slug]))[0].id;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(overrides)]);
  await served.press(slug);
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState({ settlement: clone(town), activeSaveId: id, phase: 'draft', eventLog: [],
    savedSettlements: [{ id, name: town.name, tier: town.tier, settlement: clone(town), gallery_member_overrides: clone(overrides), campaignState: { phase: 'draft', eventLog: [] } }] });
  const row = async () => (await served.q('select data, gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0];
  /** the shared page as anon, after the maker's press */
  const page = async () => {
    await served.press(slug);
    return served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  };
  return { id, store, row, page };
}
/** The record has landed, the hides' write after it has been answered, and nothing more reaches the row. */
const settled = async () => {
  await vi.waitFor(() => {
    expect(H.log).toContain('record');
    expect(H.log.filter((x) => x !== 'record').length).toBeGreaterThan(0);
  }, { timeout: 20_000 });
  for (let n = -1; n !== H.log.length;) { n = H.log.length; await new Promise((r) => { setTimeout(r, 400); }); }
};
/** Every write of the hides after the change has been laid in the store is refused. @param {any} store @param {(rec: any) => boolean} changed */
const refuseAfter = (store, changed) => { H.refuse = (w) => w === 'hides' && changed(store.getState().settlement); };
const hides = (/** @type {any} */ ov) => readShareVeil(ov).deltas.filter((d) => d.hidden).map((d) => d.address);
const powerNames = (/** @type {any} */ rec) => rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction || f.name);

describe('a power renamed', () => {
  const oldName = () => governingFactionOf(town).faction || governingFactionOf(town).name;
  const oldHide = () => `field:faction:${CARD_KINDS.faction.idOf(governingFactionOf(town))}:description`;
  const newHide = () => `field:faction:${CARD_KINDS.faction.idOf({ faction: NEW })}:description`;
  const hidden = () => writeShareVeil(null, [{ address: oldHide(), hidden: true }]);
  const rename = (/** @type {any} */ store) => store.getState().renameFaction(store.getState().settlement.powerStructure.factions.indexOf(governingFactionOf(store.getState().settlement)), NEW);

  it('the control: with no hide the page serves the words; with it, not', async () => {
    const open = await shared(writeShareVeil(null, []));
    expect(JSON.stringify((await open.page()).data)).toContain(WORDS);
    const shut = await shared(hidden());
    const page = await shut.page();
    expect(powerNames(page.data)).toContain(oldName());
    expect(JSON.stringify(page.data).includes(WORDS)).toBe(false);
  }, 120_000);

  it.each([['read', 'the row\'s read refused'], ['hides', 'the first write refused']])('(1) %s: %s, nothing moves and the road answers unchanged', async (what) => {
    const t = await shared(hidden());
    H.refuse = (w) => w === what;
    const answer = await rename(t.store);
    await new Promise((r) => { setTimeout(r, 300); });
    expect(answer.changed).toBe(false);
    expect(H.log).toEqual(what === 'read' ? ['refused read'] : ['read', 'refused hides']);
    expect(powerNames(t.store.getState().settlement)).toEqual(powerNames(town));
    expect(powerNames((await t.row()).data)).toEqual(powerNames(town));
    expect((await t.row()).ov).toEqual(hidden());
    const page = await t.page();
    expect(powerNames(page.data)).toContain(oldName());
    expect(JSON.stringify(page.data).includes(WORDS)).toBe(false);
  }, 120_000);

  it('(2) the last write refused: the new name is served, the hidden words are not', async () => {
    const t = await shared(hidden());
    refuseAfter(t.store, (rec) => powerNames(rec).includes(NEW));
    expect((await rename(t.store)).changed).toBe(true);
    await settled();
    expect(H.log).toContain('refused hides');
    const page = await t.page();
    expect(powerNames(page.data)).toContain(NEW);
    expect(JSON.stringify(page.data).includes(WORDS)).toBe(false);
  }, 120_000);

  it('(3) the last write keeps the old name\'s hide: the old record lands again and is served without the hidden words', async () => {
    const t = await shared(hidden());
    await rename(t.store);
    await settled();
    expect(hides((await t.row()).ov)).toEqual(expect.arrayContaining([oldHide(), newHide()]));
    expect(powerNames((await t.page()).data)).toContain(NEW);
    // RE-AIMED (the chair's yes by name, under the owner's signing of 19:28:49 UTC on 2026-12-20): the late record comes from the
    // maker's own device, so it is laid signed in, as the maker lays it; 228 carries a hide in a signed-in write
    await served.q('grant select, update on public.settlements to authenticated'); // the hosted default, which the bare chain lacks
    await served.q(`set test.uid = '${OWNER}'`);
    await served.q('set role authenticated');
    try { await served.q('update public.settlements set data = $2::jsonb where id = $1', [t.id, JSON.stringify(town)]); } finally { await served.q('reset role'); await served.q("set test.uid = ''"); }
    const page = await t.page();
    expect(powerNames(page.data)).toContain(oldName());
    expect(JSON.stringify(page.data).includes(WORDS)).toBe(false);
  }, 120_000);

  it('(3) a hide another device sets between the two writes stands after the last', async () => {
    const t = await shared(hidden());
    const otherDevice = async () => {
      const now = (await t.row()).ov;
      await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [t.id, JSON.stringify(writeShareVeil(now, [...readShareVeil(now).deltas, { address: OTHER, hidden: true }]))]);
    };
    // between the two: just before the last write's own reading of the row
    let set = false;
    H.before = async (what) => {
      if (what !== 'read' || set || !powerNames(t.store.getState().settlement).includes(NEW)) return;
      set = true;
      await otherDevice();
    };
    await rename(t.store);
    await settled();
    expect(hides((await t.row()).ov)).toEqual(expect.arrayContaining([oldHide(), newHide(), OTHER]));
    expect(set, 'the other device wrote').toBe(true);
  }, 120_000);
});

describe('the people regenerated, with a shown person who does not stay', () => {
  const key = () => galleryMemberKey(town.npcs[0]);
  const shownRow = () => writeShareVeil(null, [{ address: `field:npc:${key()}:secret`, hidden: false }]);
  const at = (/** @type {any} */ rec) => rec.npcs.find((/** @type {any} */ n) => galleryMemberKey(n) === key());

  it('the control: the page serves the shown person\'s secret, and would serve the next holder\'s by the same showing', async () => {
    const t = await shared(shownRow());
    expect(at((await t.page()).data).secret).toBeTruthy();
    await t.store.getState().regenSection('npcs');
    await settled();
    const next = at(t.store.getState().settlement);
    expect(next.name).not.toBe(town.npcs[0].name);
    await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [t.id, JSON.stringify(shownRow())]);
    expect(at((await t.page()).data).secret).toBeTruthy();
  }, 180_000);

  it.each([['read', 'the row\'s read refused'], ['hides', 'the first write refused']])('(1) %s: %s, nothing moves and the re-roll says it failed', async (what) => {
    const t = await shared(shownRow());
    H.refuse = (w) => w === what;
    const answer = await t.store.getState().regenSection('npcs');
    await new Promise((r) => { setTimeout(r, 300); });
    expect(answer?.ok).toBe(false);
    expect(t.store.getState().lastRefusal?.reason).toBe('rerollFailed');
    expect(H.log).toEqual(what === 'read' ? ['refused read'] : ['read', 'refused hides']);
    expect(t.store.getState().settlement).toEqual(town);
    expect((await t.row()).ov).toEqual(shownRow());
    expect(at((await t.page()).data).name).toBe(town.npcs[0].name);
  }, 180_000);

  it('(2) the last write refused: the new holder of the place is served and not shown', async () => {
    const t = await shared(shownRow());
    refuseAfter(t.store, (rec) => at(rec)?.name !== town.npcs[0].name);
    await t.store.getState().regenSection('npcs');
    await settled();
    expect(H.log).toContain('refused hides');
    const holder = at((await t.page()).data);
    expect(holder.name).toBe(at(t.store.getState().settlement).name);
    expect(holder.name).not.toBe(town.npcs[0].name);
    expect(holder.secret).toBeFalsy();
  }, 180_000);
});
