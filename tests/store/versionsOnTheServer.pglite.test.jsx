// @ts-nocheck
/**
 * @vitest-environment jsdom
 *
 * tests/store/versionsOnTheServer.pglite.test.jsx: A VERSION FROM ITS TAKING TO ITS WAY BACK (VERSIONS, 2026-12-24): the browser's whole road against the server's own functions, on every migration. The Chronicle's entries
 * are read off the dossier's own pages, so the file stands in a browser's window and carries the site's frame that hands the writer its reader.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { bootHostedChain } from '../security/hostedDefaultHarness.js';

vi.unmock('../../src/domain/display/townPrinted.js'); // the pages as the site prints them
const MAKER = 'c266c266-0000-4000-8000-000000000001';
const H = vi.hoisted(() => ({ db: /** @type {any} */ (null) }));
vi.mock('../../src/lib/supabase.js', () => {
  const user = { id: 'c266c266-0000-4000-8000-000000000001' };
  // a call is one transaction with its own role, as on the live server: the Chronicle's writes run beside the case's own reads
  const as = async (sql, params) => {
    try { return { data: await H.db.transaction(async (tx) => { await tx.exec(`set local test.uid = '${user.id}'; set local role authenticated;`); return (await tx.query(sql, params)).rows; }), error: null }; } catch (e) { return { data: null, error: { code: e.code, message: e.message } }; } };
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

import { saves } from '../../src/lib/saves.js';
import { listVersions, nameVersion, readVersionCopy, takeSnapshot } from '../../src/lib/settlementVersions.js';
import { layWholeState } from '../../src/store/wholeStateWrite.js';
import { layVersion } from '../../src/domain/versions/layVersion.js';
import { lastChangeOf, rememberChange } from '../../src/store/lastChange.js';
import { pressLastChange } from '../../src/components/lastChange/pressLastChange.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { openSave } from '../../src/domain/openSettlement.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { activateOutboxOwner } from '../../src/store/outbox.js';
import { forgedTown } from '../helpers/oldSeatTowns.js';
import { forged } from '../helpers/forgedTown.js';
import '../../src/components/changeLog/ChronicleKeeper.jsx'; // the site's frame, which hands the writer the reader of the pages
import { fillEntry, forgetReading } from '../../src/components/changeLog/fillEntry.js';
import { logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { readDossier } from '../../src/components/changeLog/readPages.jsx';
import { readChange } from '../../src/lib/settlementChanges.js';
import { stateOfRow } from '../../src/store/stoodBefore.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { oneStepOfEach } from '../domain/townEdit/oneStepOfEach.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const ID = 'c266c266-0000-4000-8000-000000000011';
const clone = (v) => JSON.parse(JSON.stringify(v));
const seen = (r) => { const { publicProse: _p, ...s } = clone(r.settlement); return { name: r.name, tier: r.tier, s, words: r.dossier_edits, ai: r.aiData?.aiSettlement ? { ...clone(r.aiData), aiSettlement: { ...clone(r.aiData.aiSettlement), publicProse: null } } : r.aiData }; };

describe('on 266 itself', () => {
  let store; const get = () => store.getState(); const set = (fn) => store.setState(fn);
  const row = async () => saves.read(ID);
  const sql = (s, p = []) => H.db.query(s, p);
  beforeAll(async () => {
    const boot = await bootHostedChain(); H.db = boot.db;
    expect(boot.failures.filter((f) => /26[56]_/.test(f.file))).toEqual([]);
    await sql("insert into auth.users (id, email) values ($1, 'maker@example.test')", [MAKER]);
    await sql("update public.profiles set tier = 'premium' where id = $1", [MAKER]);
    activateOutboxOwner(MAKER);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(async () => { await logSettled(); await H.db?.close(); }, PGLITE_BOOT_TIMEOUT_MS); // no page is still being read when the window goes

  it('snapshot, name, change, restore, undo, redo; each letter for letter; a returning hidden card closed', async () => {
    const town = clone(openSave({ settlement: clone(forgedTown('town', 1)) }).settlement);
    const event = town.history.historicalEvents[0]; const addr = cardPartAddress('event', event);
    const ai = { dossierNotes: { dmNotes: 'mine' }, aiSettlement: { ...town, arrivalScene: 'Told then.' }, aiDailyLife: { morning: 'then' }, narrativeMode: 'narrated', narrativeGeneratedAt: '2026-12-01T10:00:00.000Z', narrativeSourceFingerprint: 'fp' };
    const words = [{ part: addr, field: ['description'], html: 'My words then.', font: 'lora', size: 'body', ink: 'ink' }];
    await sql('insert into public.settlements (id, user_id, name, tier, data, ai_data, dossier_edits, campaign_state) values ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb)', [ID, MAKER, town.name, 'town', JSON.stringify(town), JSON.stringify(ai), JSON.stringify(words), JSON.stringify({ phase: 'canon', eventLog: [], systemState: { x: 1 } })]);
    const eye = addr.replace(/^part:/, '');
    await H.db.exec(`set test.uid = '${MAKER}'; set role authenticated;`);
    const card = eye;
    const closedNow = async () => (await sql('select public._settlement_closed(gallery_member_overrides) as c from public.settlements where id=$1', [ID])).rows[0].c;
    await sql('select public.set_dossier_eye($1,$2,true)', [ID, card]);
    await H.db.exec("reset role; set test.uid = '';");
    expect(await closedNow()).toContain(card);
    const first = await row();
    store = create(immer((s, g) => ({ ...createSettlementSlice(s, g), savedSettlements: [clone(first)], activeSaveId: ID, settlement: clone(first.settlement), aiSettlement: null, auth: { user: { id: MAKER }, tier: 'premium' }, campaigns: [], campaignsLoaded: true })));

    const taken = await takeSnapshot(ID);
    expect(taken.kind).toBe('hand');
    expect(await nameVersion(taken.id, '  Before the siege ')).toBe('Before the siege');
    expect((await listVersions(ID)).map((v) => [v.id, v.kind, v.name])).toEqual([[taken.id, 'hand', 'Before the siege']]);

    // the maker goes on: another name, no such event, other words, no narration on the page
    const later = clone(first.settlement); later.name = 'Newname'; later.institutions = later.institutions.slice(1); later.history.historicalEvents = later.history.historicalEvents.slice(1);
    await H.db.exec(`set test.uid = '${MAKER}'; set role authenticated;`);
    await sql('update public.settlements set data=$2::jsonb, name=$3 where id=$1', [ID, JSON.stringify(later), 'Newname']);
    await H.db.exec("reset role; set test.uid = '';");
    const eyes = async () => (await row()).gallery_member_overrides;
    const changed = await row(); set((d) => { Object.assign(d.savedSettlements[0], clone(changed)); });

    const copy = await readVersionCopy(taken.id);
    expect(copy.closed).toContain(card);
    const drawn = layVersion(copy, changed);
    const done = await layWholeState(get, set, ID, (r) => layVersion(copy, r));
    expect([done.told, done.error?.message]).toEqual(['done', undefined]);
    rememberChange(get, set, ID, { road: 'version', before: done.before, after: done.after, version: { at: taken.at, name: null, kind: 'hand' } });
    const back = await row();
    expect(seen(back)).toEqual(seen({ ...first, name: town.name }));
    expect(seen(back).s).toEqual((({ publicProse: _p, ...s }) => s)(clone(drawn.settlement)));
    expect(await closedNow()).toContain(card);
    expect(get().savedSettlements[0].name).toBe(town.name);
    expect(get().savedSettlements[0].timestamp).toBe(back.timestamp);
    expect(back.campaignState).toMatchObject({ phase: 'canon' });

    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ undone: true, failed: false });
    expect(seen(await row())).toEqual(seen(changed));
    expect(await eyes(), 'the list of hides, letter for letter').toEqual(changed.gallery_member_overrides);
    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ undone: false, failed: false });
    expect(seen(await row())).toEqual(seen(back));
    expect(await eyes()).toEqual(back.gallery_member_overrides);
    expect(await closedNow()).toContain(card);

    // a row written elsewhere in between: read once more, and the state laid
    const again = await layWholeState(get, set, ID, (r) => layVersion(copy, r));
    expect(again.told).toBe('same');
  }, 120_000);

  it('the Chronicle holds one entry for the restore, one for "Undo" and one for "Redo"; its maker alone reads them', async () => {
    const kept = async () => (await sql('select head from public.settlement_changes where settlement_id = $1 order by at, entry_id', [ID])).rows;
    await vi.waitFor(async () => { expect(await kept()).toHaveLength(3); }, { timeout: 30_000, interval: 200 });
    const all = await kept();
    await logSettled(); // and what each opens to has come
    expect((await sql('select things is not null as told from public.settlement_changes where settlement_id = $1', [ID])).rows.map((e) => e.told)).toEqual([true, true, true]);
    expect(all.map((e) => [e.head.by, e.head.acts.map((a) => [a.act, a.of])])).toEqual([undefined, 'undo', 'redo'].map((by) => [by, [['restore', 'version']]]));
    const words = JSON.stringify(all);
    for (const own of ['"closings"', '"eyes"', '$veil', '"closed"']) expect(words.includes(own), own).toBe(false);
    for (const who of ['', 'c266c266-0000-4000-8000-000000000002']) {
      await H.db.exec(`set test.uid = '${who}'; set role ${who ? 'authenticated' : 'anon'};`);
      const rows = await sql('select 1 from public.settlement_changes').then((r) => r.rows.length, (e) => e.code).finally(() => H.db.exec("reset role; set test.uid = '';"));
      expect(who ? rows : [0, '42501'].includes(rows), who || 'a visitor').toBe(who ? 0 : true);
    }
  }, 120_000);

  it.each([['thorp', 12, false], ['town', 13, true]])('a %s: what the restore, its "Undo" and its "Redo" open to, read back from 265, is what the pages print of the two states', async (tier, n, narrated) => {
    const id = `c266c266-0000-4000-8000-0000000000${n}`;
    const read = async () => saves.read(id);
    const then = clone(openSave({ settlement: await forged(tier, `restored-${tier}`) }).settlement);
    // the maker goes on: every kind of the change pages this settlement takes, one after another
    let town = { id, name: then.name, tier, settlement: then, campaignState: { phase: 'draft' } }; const taken = [];
    for (const change of oneStepOfEach(then)) { const step = applyTownChange(town, change); if (step.ok) { town = step.town; taken.push(change.kind); } }
    const now = town.settlement;
    expect(taken.length).toBeGreaterThan(5);
    const words = (html) => JSON.stringify([{ part: 'part:history.founding', field: ['reason'], html, font: 'lora', size: 'body', ink: 'ink' }]);
    const ai = narrated ? { aiSettlement: { ...then, arrivalScene: 'Told then.' }, aiDailyLife: null, narrativeMode: 'narrated', narrativeGeneratedAt: '2026-12-01T10:00:00.000Z', narrativeSourceFingerprint: 'fp' } : {};
    await sql('insert into public.settlements (id, user_id, name, tier, data, ai_data, dossier_edits, campaign_state) values ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb)', [id, MAKER, then.name, tier, JSON.stringify(then), JSON.stringify(ai), words('My words then.'), JSON.stringify({ phase: 'draft', eventLog: [] })]);
    const version = await takeSnapshot(id);
    await sql('update public.settlements set data=$2::jsonb, tier=$3, ai_data=$4::jsonb, dossier_edits=$5::jsonb, name=$6 where id=$1', [id, JSON.stringify(now), now.tier, JSON.stringify(narrated ? { ...ai, narrativeMode: 'raw' } : {}), words('My words now.'), now.name]);
    const today = await read();
    const here = create(immer((s, g) => ({ ...createSettlementSlice(s, g), savedSettlements: [clone(today)], activeSaveId: id, settlement: clone(today.settlement), aiSettlement: null, auth: { user: { id: MAKER }, tier: 'premium' }, campaigns: [], campaignsLoaded: true })));
    const [get, set] = [here.getState, here.setState];

    const copy = await readVersionCopy(version.id);
    const done = await layWholeState(get, set, id, (r) => layVersion(copy, r));
    expect([done.told, done.error?.message]).toEqual(['done', undefined]);
    rememberChange(get, set, id, { road: 'version', before: done.before, after: done.after, version: { at: version.at, name: null, kind: 'hand' } });
    const rows = [today, await read()];
    for (const undone of [true, false]) { await pressLastChange(get, set); expect(lastChangeOf(get())).toMatchObject({ undone, failed: false }); rows.push(await read()); }

    const kept = async () => (await sql('select entry_id, things from public.settlement_changes where settlement_id = $1 order by at, entry_id', [id])).rows;
    await vi.waitFor(async () => { await logSettled(); expect((await kept()).map((e) => e.things !== null)).toEqual([true, true, true]); }, { timeout: 50_000, interval: 100 });
    // the page's own working out, from the rows as the server held them before and after each press; the same state is drawn once
    const drawn = new Map();
    const reads = (state) => { const key = JSON.stringify([state.settlement, state.dossierEdits, state.aiData]); if (!drawn.has(key)) drawn.set(key, readDossier(state)); return drawn.get(key); };
    const entries = [];
    for (const [i, { entry_id: entryId }] of (await kept()).entries()) {
      const entry = await readChange(id, entryId); entries.push(entry);
      const { changed: _worked, ...more } = entry.more || {};
      forgetReading();
      const whole = await fillEntry({ ...entry, more, things: null }, { before: stateOfRow(rows[i]), after: stateOfRow(rows[i + 1]), renames: [], cards: [] }, reads);
      expect(entry.missed, 'every page was drawn').toBe(undefined);
      expect(entry).toEqual(clone(whole));
      expect(entry.things.length).toBeGreaterThan(3);
    }
    expect(entries.map((e) => e.by)).toEqual([undefined, 'undo', 'redo']);
    const [restored, undone, redone] = entries.map((e) => JSON.stringify(e.things));
    expect(redone).toBe(restored);
    expect(undone).not.toBe(restored);
    for (const [told, was, stands] of [[restored, 'now', 'then'], [undone, 'then', 'now']]) { expect(told).toContain(`"was":"My words ${was}."`); expect(told).toContain(`"now":"My words ${stands}."`); }
  }, 60_000);

  it('an earlier snapshot, a record alone: today\'s words stay, and "Undo" gives it back', async () => {
    const before = await row();
    const old = clone(before.settlement); old.institutions = old.institutions.slice(0, 4); delete old.publicProse;
    const done = await layWholeState(get, set, ID, (r) => layVersion({ data: old }, r));
    expect([done.told, done.error?.message]).toEqual(['done', undefined]);
    const now = await row();
    expect(now.settlement.institutions).toHaveLength(4);
    expect(now.dossier_edits).toEqual(before.dossier_edits);
    expect(now.aiData.narrativeMode).toBe('raw');
    rememberChange(get, set, ID, { road: 'version', before: done.before, after: done.after, version: { at: 'x', name: null, kind: 'earlier' } });
    await pressLastChange(get, set);
    expect(lastChangeOf(get())).toMatchObject({ undone: true, failed: false });
    expect(seen(await row())).toEqual(seen(before));
  }, 60_000);
});
