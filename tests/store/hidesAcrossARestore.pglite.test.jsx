// @ts-nocheck
/** tests/store/hidesAcrossARestore.pglite.test.jsx: WHAT ITS MAKER CLOSED STAYS CLOSED WHEN A VERSION COMES BACK (VERSIONS, 2026-12-24), on every migration, by the page's own road, there and by "Undo". */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { bootHostedChain } from '../security/hostedDefaultHarness.js';
import { servedRoads } from '../security/servedRecordPglite.js';
const MAKER = '00000000-0000-0000-0000-0000000217a0';
const H = vi.hoisted(() => ({ db: /** @type {any} */ (null) }));
vi.mock('../../src/lib/supabase.js', () => {
  const user = { id: '00000000-0000-0000-0000-0000000217a0' };
  const as = async (sql, params) => { await H.db.exec(`set test.uid = '${user.id}'; set role authenticated;`);
    try { return { data: (await H.db.query(sql, params)).rows, error: null }; } catch (e) { return { data: null, error: { code: e.code, message: e.message } }; } finally { await H.db.exec("reset role; set test.uid = '';"); } };
  const from = (table) => {
    const b = { cols: '*', where: [], order_: [], patch: null };
    const run = async () => {
      const w = b.where.map(([c], i) => `t.${c} = $${i + 1}`).join(' and ') || 'true';
      const vals = b.where.map(([, v]) => v);
      if (b.patch) {
        const keys = Object.keys(b.patch); const json = new Set(['data', 'ai_data', 'campaign_state', 'neighbour_links', 'dossier_edits', 'config', 'toggles', 'version_history', 'gallery_member_overrides']);
        const sets = keys.map((k, i) => `${k} = $${vals.length + i + 1}${json.has(k) ? '::jsonb' : ''}`).join(', ');
        return as(`update public.${table} t set ${sets} where ${w} returning t.id`, [...vals, ...keys.map((k) => (json.has(k) && b.patch[k] != null ? JSON.stringify(b.patch[k]) : b.patch[k]))]);
      }
      const { data, error } = await as(`select to_jsonb(t) as j from public.${table} t where ${w} ${b.order_.length ? `order by ${b.order_.join(', ')}` : ''} limit 100`, vals);
      if (error) return { data, error };
      const want = b.cols === '*' ? null : b.cols.split(',').map((c) => c.trim());
      return { data: data.map(({ j }) => (want ? Object.fromEntries(want.map((c) => [c, j[c]])) : j)), error: null };
    };
    for (const m of ['limit', 'neq', 'range', 'is']) b[m] = () => b;
    b.select = (c) => { b.cols = c; return b; }; b.update = (p) => { b.patch = p; return b; };
    b.eq = (c, v) => { b.where.push([c, v]); return b; };
    b.order = (c, o) => { b.order_.push(`${c} ${o?.ascending === false ? 'desc' : 'asc'}`); return b; };
    b.maybeSingle = b.single = async () => { const r = await run(); return { ...r, data: r.data?.[0] ?? null }; };
    b.then = (ok, no) => run().then(ok, no);
    return b;
  };
  const rpc = async (name, args) => { const ks = Object.keys(args); const { data, error } = await as(`select public.${name}(${ks.map((k, i) => `${k} => $${i + 1}${k === 'p_state' ? '::jsonb' : ''}`).join(', ')}) as r`, ks.map((k) => (k === 'p_state' ? JSON.stringify(args[k]) : args[k])));
    return error ? { data: null, error } : { data: data[0].r, error: null }; };
  return { isConfigured: true, supabase: { from, rpc, auth: { getUser: async () => ({ data: { user }, error: null }), getSession: async () => ({ data: { session: { user } }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});


import { layWholeState } from '../../src/store/wholeStateWrite.js';
import { layVersion, layState } from '../../src/domain/versions/layVersion.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { activateOutboxOwner } from '../../src/store/outbox.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const CFG = { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' };
const NEW = 'The Ashen Compact'; const WORDS = 'They keep the second ledger under the mill floor.';
const clone = (v) => JSON.parse(JSON.stringify(v));
let town; let served;
beforeAll(async () => {
  const { db } = await bootHostedChain(); H.db = db; served = await servedRoads(db);
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  town = clone(generateSettlementPipeline({ ...CFG, _seatLawVersion: 3 }, null, { seed: 'pins-store-regen-48', customContent: {} })); // a settlement of today
  governingFactionOf(town).desc = WORDS;
  activateOutboxOwner(MAKER);
}, PGLITE_BOOT_TIMEOUT_MS);
async function shared(rec, overrides) {
  const { gallery } = await served.roads(rec, []); const slug = gallery.public_slug;
  const id = (await served.q('select id from public.settlements where public_slug = $1', [slug]))[0].id;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(overrides)]);
  await served.press(slug);
  const page = async (press = true) => { if (press) await served.press(slug); return served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]); };
  return { id, slug, page };
}
const powerNames = (rec) => rec.powerStructure.factions.map((f) => f.faction || f.name);
const wordsIn = (page) => JSON.stringify(page.data).includes(WORDS);
const oldName = () => governingFactionOf(town).faction || governingFactionOf(town).name;
const hideOf = (name) => `field:faction:${CARD_KINDS.faction.idOf({ faction: name })}:description`;
const later = () => { const rec = clone(town); applyFactionRenameToSettlement(rec, oldName(), NEW, { storeKind: true, keepFormer: true }); rec.npcs[0].name = 'Zq Later'; return rec; };
const CLASS = 'class:faction:description';
const of = (w) => writeShareVeil(null, Object.entries(w).map(([address, hidden]) => ({ address, hidden })));
const key = () => galleryMemberKey(town.npcs[0]);
const at = (rec) => rec.npcs.find((n) => galleryMemberKey(n) === key());
const OV = () => writeShareVeil(null, [{ address: hideOf(NEW), hidden: true }, { address: `field:npc:${key()}:secret`, hidden: false }]);
const added = () => { const rec = later(); for (const f of rec.powerStructure.factions) delete f.formerNames; rec.powerStructure.factions.push({ faction: 'Zq Added', name: 'Zq Added', power: 1 }); return rec; };

describe.each([['nothing closed then', []], ['a state that cannot tell', null]])('a version with %s', (_c, closed) => {
  it.each([
    ['a hide made after a rename; a person shown since', () => later(), OV],
    ['no earlier name known, another length', added, OV],
    ['a showing left at the restored name', () => later(), () => of({ [CLASS]: true, [hideOf(oldName())]: false })],
    ['a part of a person shown for the one who holds the place now', () => later(), () => of({ 'class:npc:personality': true, [`field:npc:${key()}:personality`]: false, [hideOf(NEW)]: true })],
  ])('%s', async (_n, rec, row) => {
    const t = await shared(rec(), row());
    const store = create(immer((...a) => ({ ...createSettlementSlice(...a), savedSettlements: [{ id: t.id, name: town.name, settlement: rec() }], activeSaveId: t.id, settlement: rec(), auth: { user: { id: MAKER }, tier: 'premium' }, campaigns: [], campaignsLoaded: true })));
    const copy = closed === null ? { data: town } : { name: town.name, tier: town.tier, data: town, dossier_edits: [], narration: null, closed, closings: 0 };
    const done = await layWholeState(store.getState, (f) => store.setState(f), t.id, (r) => layVersion(copy, r));
    const page = await t.page();
    const say = { told: done.told, error: done.error?.message, restored: !powerNames(page.data).includes(NEW), words: wordsIn(page), secret: !!at(page.data)?.secret, personality: !!at(page.data)?.personality };
    expect(say).toMatchObject({ told: 'done', restored: true, words: false, secret: false });
    if (_n.startsWith('a part of a person')) expect(say.personality).toBe(false);
    const back = await layWholeState(store.getState, (f) => store.setState(f), t.id, (r) => layState({ ...done.before, over: done.after.eyes }, r));
    const page2 = await t.page();
    expect([back.told, wordsIn(page2)]).toEqual(['done', false]);
  }, 60000);
});

