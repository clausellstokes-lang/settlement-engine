/**
 * tests/security/removedNarrationSharedCopy.pglite.test.js: A NARRATION REMOVED BY ITS MAKER (row 463), the database's half, on
 * the WHOLE chain. The maker's removal writes the row's narration alone. THE GUARANTEE: what readers are sent stays exactly as
 * the last press sent it, the narrated page included, until the maker presses again; and where the narration was shared, the
 * maker's own answer (`shared_page_status`) says from then on that the shared page is not up to date.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000004630';
const NARRATED = '00000000-0000-0000-0000-00000000463a';
const SIMULATED = '00000000-0000-0000-0000-00000000463b';
const TOWN = { name: 'Reed Ford', tier: 'town', arrivalScene: 'SIMULATEDSCENE', npcs: [{ id: 'n1', name: 'Ana', role: 'Ferry warden' }] };
const TOLD = { ...TOWN, arrivalScene: 'NARRATEDSCENE' };
const KEPT = { chronicle: [], pinnedNpcs: ['n1'], dossierNotes: { dm: 'MAKERNOTE' } };

let w;
beforeAll(async () => {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  for (const [id, shared] of [[NARRATED, true], [SIMULATED, false]]) {
    await q(`insert into public.settlements(id, user_id, name, tier, data, ai_data, gallery_share_narrated)
      values ($1, $2, 'Reed Ford', 'town', $3::jsonb, $4::jsonb, $5)`,
    [id, OWNER, JSON.stringify(TOWN), JSON.stringify({ ...KEPT, aiSettlement: TOLD, narrativeMode: 'narrated' }), shared]);
    await owner('select public.publish_settlement($1)', [id]);
    await owner('select public.update_shared_page($1)', [id]);
  }
  const read = async (id) => {
    const slug = (await q('select public_slug from public.settlements where id = $1', [id]))[0].public_slug;
    return as('anon', '', async () => (await q('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d?.data ?? null);
  };
  const current = async (id) => (await owner('select public.shared_page_status($1) as s', [id]))[0].s;
  // the removal as the page writes it (store/aiSlice.js :: revertCurrentToRaw): the row's ai_data, and nothing else
  const remove = (id) => owner('update public.settlements set ai_data = $2::jsonb where id = $1',
    [id, JSON.stringify({ ...KEPT, aiSettlement: null, aiDailyLife: null, narrativeMode: 'raw' })]);
  w = { q, owner, read, current, remove };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('a narration removed by its maker, and the page readers are sent', () => {
  it('shared narrated: the page stays as it was pressed, and the maker is told that it is not up to date', async () => {
    const before = await w.read(NARRATED);
    expect(JSON.stringify(before), 'positive control: the narrated page is served').toContain('NARRATEDSCENE');
    expect((await w.current(NARRATED)).up_to_date).toBe(true);
    await w.remove(NARRATED);
    expect(await w.read(NARRATED)).toEqual(before);
    expect(await w.current(NARRATED)).toMatchObject({ shared: true, up_to_date: false });
    // the maker's next press sends the simulated text
    await w.owner('select public.update_shared_page($1)', [NARRATED]);
    const after = JSON.stringify(await w.read(NARRATED));
    expect(after).toContain('SIMULATEDSCENE');
    expect(after).not.toContain('NARRATEDSCENE'); // anchored: the same read holds the simulated scene, above
    expect((await w.current(NARRATED)).up_to_date).toBe(true);
  });

  it('shared as forged: readers were sent no narration, so nothing they are sent changes and the page stays up to date', async () => {
    const before = await w.read(SIMULATED);
    expect(JSON.stringify(before)).toContain('SIMULATEDSCENE');
    await w.remove(SIMULATED);
    expect(await w.read(SIMULATED)).toEqual(before);
    expect((await w.current(SIMULATED)).up_to_date).toBe(true);
  });

  it('the record and the maker\'s notes are as they were', async () => {
    const [row] = await w.q('select data, ai_data from public.settlements where id = $1', [NARRATED]);
    expect(row.data).toMatchObject(TOWN);
    expect(row.ai_data).toMatchObject(KEPT);
  });
});
