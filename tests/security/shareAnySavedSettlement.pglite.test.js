/**
 * tests/security/shareAnySavedSettlement.pglite.test.js: migration 229, ANY SAVED SETTLEMENT CAN BE LISTED IN THE GALLERY, on
 * the WHOLE chain (MEND 1, unit (A); the twenty-fifth chair's ruling of 2026-12-21). The guarantees pinned here:
 *   A1  a settlement written exactly as the site saves it (the row src/lib/saves.js inserts) is listed by its owner in one
 *       call, and its page is served; before 229 the same call was refused.
 *   A2  every other refusal stands: a locked settlement, a stranger's, an account that is not active, a signed-out caller;
 *       each leaves the row as it was.
 *   A3  a second press keeps the address, and so does a share begun again after it was stopped.
 *   A4  a private link asked for afterwards behaves as before: one way at a time, the parked link comes back.
 *   A5  229 is 225's body less the canon test and its variable, and nothing else; the signature, the search_path, the
 *       definer's right and the grants are 225's.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002290';
const STRANGER = '00000000-0000-0000-0000-000000002291';
const S = '00000000-0000-0000-0000-00000000229a';

// the site's own save, its insert caught at the client: the row below is the one the database receives
const H = vi.hoisted(() => ({ rows: [], uid: '00000000-0000-0000-0000-000000002290' }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: H.uid } } }) },
    from: () => ({ insert: (row) => { H.rows.push(row); return { select: () => ({ single: async () => ({ data: { id: 'x' }, error: null }) }) }; } }),
  },
}));
import { saves } from '../../src/lib/saves.js';

const TOWN = { name: 'Plain Ford', tier: 'town', npcs: [{ id: 'n1', name: 'Ana', role: 'Ferry warden' }] };

async function savedRow() {
  H.rows.length = 0;
  await saves.save({ name: TOWN.name, tier: TOWN.tier, settlement: TOWN, config: { settType: 'town' } });
  expect(H.rows.length, 'the site made one insert').toBe(1);
  return JSON.parse(JSON.stringify(H.rows[0]));
}

async function boot(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  // Supabase's default table privileges, which the chain does not model (row security decides the rows)
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const id of [OWNER, STRANGER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const row = await savedRow();
  const cols = Object.keys(row);
  // the owner's own insert, a free account's, by the column names the site sends
  await as('authenticated', OWNER, () => q(
    `insert into public.settlements(id, ${cols.join(', ')}) select $1, ${cols.map((c) => `r.${c}`).join(', ')}
       from jsonb_populate_record(null::public.settlements, $2::jsonb) r`, [S, JSON.stringify(row)]));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  const call = (fn, uid = OWNER, role = 'authenticated') => as(role, uid, async () => (await q(`select public.${fn}($1) as s`, [S]))[0].s);
  const state = async () => (await q('select * from public.settlements where id = $1', [S]))[0];
  const page = async (slug) => (await as('anon', '', () => q('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug])))[0]?.d ?? null;
  const players = async (slug) => (await as('anon', '', () => q('select public.get_unlisted_dossier($1) as d', [slug])))[0]?.d ?? null;
  return { q, as, tryIt, call, state, page, players };
}

describe('229 on the whole chain', () => {
  let was;
  let w;
  beforeAll(async () => { was = await boot(225); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeAll(async () => { w = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);

  it('PRESENCE: the row is the site\'s own save, a draft, on a free account', async () => {
    for (const x of [was, w]) {
      expect((await x.state()).campaign_state).toMatchObject({ phase: 'draft', canonizedAt: null });
      expect((await x.state()).is_public).toBe(false);
      expect((await x.q('select tier from public.profiles where id = $1', [OWNER]))[0].tier).toBe('free');
    }
  });

  it('A2 a locked settlement, a stranger, an account that is not active and a signed-out caller are refused; the row is unchanged', async () => {
    const r0 = await w.state();
    expect(String((await w.tryIt(() => w.call('publish_settlement', STRANGER)))?.message)).toBe('Not found or not owned by caller');
    expect(String((await w.tryIt(() => w.call('publish_settlement', '')))?.message)).toBe('not authenticated');
    expect(await w.tryIt(() => w.call('publish_settlement', '', 'anon')), 'signed out').not.toBeNull();
    expect(await w.state()).toEqual(r0);
    for (const lock of ['inactive_plan', 'pending_delete']) {
      await w.q('update public.settlements set access_state = $2 where id = $1', [S, lock]);
      expect(String((await w.tryIt(() => w.call('publish_settlement')))?.message), lock).toBe('Not found or not owned by caller');
      expect((await w.state()).is_public, lock).toBe(false);
    }
    await w.q("update public.settlements set access_state = 'active' where id = $1", [S]);
    for (const [col, on, off] of [['banned_at', 'now()', 'null'], ['disabled_at', 'now()', 'null'], ['deleted_at', 'now()', 'null']]) {
      await w.q(`update public.profiles set ${col} = ${on} where id = $1`, [OWNER]);
      expect(String((await w.tryIt(() => w.call('publish_settlement')))?.message), col).toBe('account is not active');
      await w.q(`update public.profiles set ${col} = ${off} where id = $1`, [OWNER]);
    }
    expect((await w.state()).is_public).toBe(false);
  });

  it('A1 listed by its owner in one call, and served; before 229 the same call was refused', async () => {
    expect(String((await was.tryIt(() => was.call('publish_settlement')))?.message)).toMatch(/canonized/);
    expect((await was.state()).is_public).toBe(false);
    const slug = await w.call('publish_settlement');
    expect(slug).toBeTruthy();
    expect(await w.state()).toMatchObject({ is_public: true, public_slug: slug, visibility: 'public', unlisted_slug: null });
    expect((await w.state()).campaign_state.phase, 'it stays a draft: sharing canonizes nothing').toBe('draft');
    expect((await w.page(slug))?.data?.name).toBe('Plain Ford');
  });

  it('A3 a second press keeps the address, and so does a share begun again', async () => {
    const slug = (await w.state()).public_slug;
    expect(slug).toBeTruthy();
    expect(await w.call('publish_settlement')).toBe(slug);
    await w.call('stop_sharing_settlement');
    expect(await w.page(slug)).toBeNull();
    expect(await w.call('publish_settlement')).toBe(slug);
    expect((await w.page(slug))?.data?.name).toBe('Plain Ford');
  });

  it('A4 a private link asked for afterwards behaves as before', async () => {
    const slug = await w.call('publish_settlement');
    const link = await w.call('share_settlement_unlisted');
    expect(await w.state()).toMatchObject({ is_public: false, unlisted_slug: link, visibility: 'unlisted' });
    expect(await w.page(slug), 'the Gallery address stops').toBeNull();
    expect((await w.players(link))?.id).toBe(S);
    expect(await w.call('publish_settlement')).toBe(slug);
    expect(await w.state()).toMatchObject({ is_public: true, unlisted_slug: null, parked_unlisted_slug: link });
    expect(await w.players(link), 'parked: the players\' page is closed').toBeNull();
    expect(await w.call('share_settlement_unlisted'), 'the same link comes back').toBe(link);
  });

  it('A5 229 is 225 less the canon test and its variable; the signature, the search_path and the grants are 225\'s', async () => {
    const text = (n) => {
      const file = readdirSync(MIGRATIONS_DIR).find((f) => f.startsWith(`${n}_`));
      const txt = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
      const named = txt.lastIndexOf('function public.publish_settlement(target_id uuid)');
      expect(named, file).toBeGreaterThan(-1);
      const at = txt.lastIndexOf('\n', named) + 1; // the statement's own line, whole
      return txt.slice(at, txt.indexOf('\n$$;', at) + 4);
    };
    const old = text(225);
    const cut = (s, from, to) => { const a = s.indexOf(from); const b = s.indexOf(to, a); expect(a).toBeGreaterThan(-1); expect(b).toBeGreaterThan(a); return s.slice(0, a) + s.slice(b); };
    let want = cut(old, '  -- Canon gate (018', '  -- 222: one way at a time.');
    want = cut(want, '  state         jsonb;\n', '  taken         text;');
    want = want.replace('select public_slug, campaign_state into existing_slug, state\n', 'select public_slug into existing_slug\n');
    expect(text(229)).toBe(want);
    const shape = async (x) => (await x.q(`select pg_get_function_identity_arguments(oid) as args, pg_get_function_result(oid) as res, prosecdef,
      proconfig, proacl::text as acl from pg_proc where proname = 'publish_settlement'`));
    expect(await shape(w)).toEqual(await shape(was));
    expect((await shape(w)).length).toBe(1);
  });
});
