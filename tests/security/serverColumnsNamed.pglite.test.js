/**
 * serverColumnsNamed.pglite.test.js: migration 236, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js), through the calls the pages and the server make.
 *
 *   1. The addresses and the day of sharing of a settlement and of a map are written by the server's own functions alone.
 *   2. The server's functions write them on every road a page asks for, and a page's ordinary writes are as they were.
 *   3. The Gallery's date, which the page writes itself, is held between 2000-01-01 and now.
 *   4. Dates stored ahead of today before 236 are today after it, and nothing else of any row moves.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, migrationFiles, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

const MAKER = '23600000-0000-4000-8000-000000000001';
const OTHER = '23600000-0000-4000-8000-000000000002';
const ADMIN = '23600000-0000-4000-8000-000000000003';
const ALONE = /is written by the server alone/;
let made = 0;
const newId = () => `23600000-0000-4000-8000-${String(1000 + (made += 1)).padStart(12, '0')}`;

let chain;
let db;

/** Run `sql` as `role` with `uid` as auth.uid(): { rows, count } or { error }. */
async function as(role, uid, sql, params = []) {
  await db.exec(`set test.uid = '${uid ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try {
    const r = await db.query(sql, params);
    return { rows: r.rows, count: r.affectedRows ?? 0 };
  } catch (e) {
    return { error: String(e?.message || e) };
  } finally {
    await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;');
  }
}
const visitor = (sql, params) => as('anon', null, sql, params);
const signedIn = (uid, sql, params) => as('authenticated', uid, sql, params);
/** A call that is answered: its one value, named s. */
const call = async (uid, sql, params) => {
  const r = await signedIn(uid, sql, params);
  expect(r.error, sql).toBeUndefined();
  return r.rows[0]?.s;
};
const town = async (id, owner, name, data = {}) => {
  const r = await signedIn(owner, "insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, $3, 'village', $4::jsonb)", [id, owner, name, JSON.stringify({ name, ...data })]);
  expect(r.error, name).toBeUndefined();
  return id;
};
const map = async (id, owner, name) => {
  const r = await signedIn(owner, "insert into public.saved_maps (id, user_id, name, map_data) values ($1, $2, $3, '{}'::jsonb)", [id, owner, name]);
  expect(r.error, name).toBeUndefined();
  return id;
};
const stored = async (table, id) => (await db.query(`select to_jsonb(t) as r from public.${table} t where id = $1`, [id])).rows[0]?.r;
/** The name an address opens, by the two reads the page asks in its order; null where it opens nothing. */
const opens = async (address) => {
  const listed = await visitor('select name from public.get_gallery_dossier($1)', [address]);
  expect(listed.error).toBeUndefined();
  if (listed.rows.length) return listed.rows[0].name;
  const link = await visitor("select public.get_unlisted_dossier($1) ->> 'name' as name", [address]);
  expect(link.error).toBeUndefined();
  return link.rows[0].name;
};

const NAMED = {
  settlements: { public_slug: "'an-address'", unlisted_slug: "'an-address'", parked_unlisted_slug: "'an-address'", published_at: "'2024-05-06T00:00:00Z'" },
  saved_maps: { public_slug: "'an-address'", unlisted_slug: "'an-address'", published_at: "'2024-05-06T00:00:00Z'" },
};

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test'), ('${OTHER}', 'other@example.test'), ('${ADMIN}', 'admin@example.test');
    update public.profiles set tier = 'premium' where id in ('${MAKER}', '${OTHER}');
    update public.profiles set role = 'admin' where id = '${ADMIN}';`);
}, PGLITE_BOOT_TIMEOUT_MS);

afterAll(async () => { await db?.close(); });

describe('the chain with 236', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('236_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
  it('every trigger of both tables is on', async () => {
    const off = await db.query(`select tgrelid::regclass::text || ': ' || tgname as t from pg_trigger
      where tgrelid in ('public.settlements'::regclass, 'public.saved_maps'::regclass) and tgenabled <> 'O'`);
    expect(off.rows).toEqual([]);
  });
});

describe('the addresses and the day of sharing: written by the server\'s functions alone', () => {
  for (const [table, columns] of Object.entries(NAMED)) {
    it(`${table}: a page's own write of one is refused, on a row that stands and on a new row; the row is as it was`, async () => {
      const id = await (table === 'settlements' ? town : map)(newId(), MAKER, 'Held');
      const was = await stored(table, id);
      for (const [column, value] of Object.entries(columns)) {
        expect((await signedIn(MAKER, `update public.${table} set ${column} = ${value} where id = $1`, [id])).error, column).toMatch(ALONE);
        const fresh = newId();
        const row = table === 'settlements' ? ["name, tier, data", "'New', 'village', '{}'::jsonb"] : ['name, map_data', "'New', '{}'::jsonb"];
        expect((await signedIn(MAKER, `insert into public.${table} (id, user_id, ${row[0]}, ${column}) values ($1, $2, ${row[1]}, ${value})`, [fresh, MAKER])).error, `${column}, a new row`).toMatch(ALONE);
        expect(await stored(table, fresh), column).toBeUndefined();
        expect(was[column], column).toBe(null);
      }
      expect(await stored(table, id)).toEqual(was);
    });
    it(`${table}: nor may a page clear one that stands`, async () => {
      const id = await (table === 'settlements' ? town : map)(newId(), MAKER, 'Stands');
      await call(MAKER, table === 'settlements' ? 'select public.publish_settlement($1) as s' : 'select public.publish_map($1) as s', [id]);
      const was = await stored(table, id);
      for (const column of ['public_slug', 'published_at']) {
        expect(was[column], column).not.toBe(null);
        expect((await signedIn(MAKER, `update public.${table} set ${column} = null where id = $1`, [id])).error, column).toMatch(ALONE);
      }
      expect(await stored(table, id)).toEqual(was);
    });
  }
});

describe('the roads the pages ask for are open as before', () => {
  it('a settlement is published, stopped, given a private link, given another, and published again', async () => {
    const id = await town(newId(), MAKER, 'Roads');
    const slug = await call(MAKER, 'select public.publish_settlement($1) as s', [id]);
    expect(await opens(slug)).toBe('Roads');
    await call(MAKER, 'select public.unpublish_settlement($1) as s', [id]);
    expect(await opens(slug)).toBe(null);
    const link = await call(MAKER, 'select public.share_settlement_unlisted($1) as s', [id]);
    expect(await opens(link)).toBe('Roads');
    const next = await call(MAKER, 'select public.rotate_settlement_unlisted_slug($1) as s', [id]);
    expect(await opens(link)).toBe(null);
    expect(await opens(next)).toBe('Roads');
    expect(await call(MAKER, 'select public.publish_settlement($1) as s', [id]), 'the address it had').toBe(slug);
    expect(await opens(slug)).toBe('Roads');
    await call(MAKER, 'select public.update_shared_page($1) as s', [id]);
    expect(await call(MAKER, 'select public.share_settlement_unlisted($1) as s', [id]), 'the link it had').toBe(next);
    await call(MAKER, 'select public.revoke_settlement_unlisted($1) as s', [id]);
    expect(await opens(next)).toBe(null);
    await call(MAKER, 'select public.publish_settlement($1) as s', [id]);
    await call(MAKER, 'select public.stop_sharing_settlement($1) as s', [id]);
    expect(await opens(slug)).toBe(null);
    expect(await stored('settlements', id)).toMatchObject({ is_public: false, unlisted_slug: null, parked_unlisted_slug: null, public_slug: slug });
  });
  it('the preview of each way is answered and leaves the addresses as they were', async () => {
    const id = await town(newId(), MAKER, 'Preview');
    const was = await stored('settlements', id);
    for (const way of ['gallery', 'link']) expect((await call(MAKER, 'select public.preview_shared_page($1, $2) as s', [id, way])).name, way).toBe('Preview');
    expect(await stored('settlements', id)).toEqual(was);
  });
  it('a map is published, stopped, given a link, given another, and the link ended', async () => {
    const id = await map(newId(), MAKER, 'The Marches');
    const slug = await call(MAKER, 'select public.publish_map($1) as s', [id]);
    expect((await visitor('select name from public.list_gallery_maps()')).rows).toContainEqual({ name: 'The Marches' });
    await call(MAKER, 'select public.unpublish_map($1) as s', [id]);
    expect((await visitor('select name from public.list_gallery_maps()')).rows).not.toContainEqual({ name: 'The Marches' });
    const link = await call(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    const next = await call(MAKER, 'select public.rotate_map_unlisted_slug($1) as s', [id]);
    expect(next).not.toBe(link);
    expect(await stored('saved_maps', id)).toMatchObject({ public_slug: slug, unlisted_slug: next });
    await call(MAKER, 'select public.revoke_map_unlisted($1) as s', [id]);
    expect(await stored('saved_maps', id)).toMatchObject({ unlisted_slug: null });
  });
  it('a taken-down settlement is put back, its private link parked and given back by the switch', async () => {
    const id = await town(newId(), MAKER, 'Back');
    const link = await call(MAKER, 'select public.share_settlement_unlisted($1) as s', [id]);
    for (const [down, open] of [[true, null], [false, null]]) {
      expect((await as('service_role', null, `select public.admin_soft_delete_settlement('${ADMIN}', $1, $2, 'staff')`, [id, down])).error).toBeUndefined();
      expect(await opens(link), `taken down: ${down}`).toBe(open);
    }
    expect(await call(MAKER, 'select public.share_settlement_unlisted($1) as s', [id])).toBe(link);
    expect(await opens(link)).toBe('Back');
  });
  it('a page\'s ordinary writes of a settlement: made, saved, its card laid, one part edited, saved in a batch, imported, deleted', async () => {
    const id = await town(newId(), MAKER, 'Plain', { history: { founding: { reason: 'A ford.' } } });
    const wrote = async (sql, params) => {
      const r = await signedIn(MAKER, sql, params);
      expect(r.error, sql).toBeUndefined();
      expect(r.count, sql).toBe(1);
    };
    await wrote("update public.settlements set name = 'Plainer', data = jsonb_set(data, '{population}', '90') where id = $1", [id]);
    const slug = await call(MAKER, 'select public.publish_settlement($1) as s', [id]);
    // the page writes its own columns alone while the addresses stand
    await wrote("update public.settlements set name = 'Plain', version_history = '[]'::jsonb, campaign_state = null where id = $1", [id]);
    await wrote("update public.settlements set gallery_title = 'Plain by the Water', gallery_description = '<p>A ford.</p>', gallery_importable = true, gallery_updated_at = now() where id = $1", [id]);
    await wrote(`insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Plain', 'village', '{"name": "Plain"}'::jsonb)
      on conflict (id) do update set name = excluded.name, tier = excluded.tier, data = excluded.data`, [id, MAKER]);
    await call(MAKER, "select public.save_dossier_part($1, 'part:history.founding', '[{\"field\": [\"reason\"], \"html\": \"A bridge.\"}]'::jsonb) as s", [id]);
    await call(MAKER, 'select public.update_shared_page($1) as s', [id]);
    expect(await opens(slug)).toBe('Plain by the Water');
    const taken = await signedIn(OTHER, 'select name, tier, data from public.import_gallery_dossier($1)', [slug]);
    expect(taken.error).toBeUndefined();
    expect(taken.rows.length).toBe(1);
    await town(newId(), OTHER, taken.rows[0].name, taken.rows[0].data);
    const twin = newId();
    expect(await call(MAKER, 'select public.mutate_settlement_batch($1, $2::jsonb, $3::uuid[], $4::jsonb) as s', [MAKER,
      JSON.stringify([{ id, name: 'Plain again' }]), [], JSON.stringify([{ id: twin, name: 'Twin', tier: 'village', data: { name: 'Twin' } }])])).toBe(2);
    expect(await stored('settlements', id)).toMatchObject({ name: 'Plain again', public_slug: slug, is_public: true });
    await wrote('delete from public.settlements where id = $1', [twin]);
    await wrote('delete from public.settlements where id = $1', [id]);
  });
  it('a page\'s ordinary writes of a map: made, saved again, its card laid while it is shared, deleted', async () => {
    const id = await map(newId(), MAKER, 'Plain map');
    const slug = await call(MAKER, 'select public.publish_map($1) as s', [id]);
    for (const sql of [`insert into public.saved_maps (id, user_id, name, map_data) values ($1, '${MAKER}', 'Plain map two', '{}'::jsonb) on conflict (id) do update set name = excluded.name, map_data = excluded.map_data`,
      "update public.saved_maps set gallery_description = '<p>Three towns.</p>', gallery_tags = array['war'], gallery_importable = true where id = $1"]) {
      expect(await signedIn(MAKER, sql, [id]), sql).toMatchObject({ count: 1 });
    }
    expect(await stored('saved_maps', id)).toMatchObject({ name: 'Plain map two', public_slug: slug, gallery_tags: ['war'] });
    expect(await signedIn(MAKER, 'delete from public.saved_maps where id = $1', [id])).toMatchObject({ count: 1 });
  });
});

describe('an address belongs to the settlement the server gave it to', () => {
  it('a players\' link, a link that has ended, and the address of a page that is gone: another account\'s row takes none of them', async () => {
    const [held, ended, gone, theirs] = [await town(newId(), MAKER, 'Held'), await town(newId(), MAKER, 'Ended'), await town(newId(), MAKER, 'Gone'), await town(newId(), OTHER, 'Theirs')];
    const addresses = [
      [await call(MAKER, 'select public.share_settlement_unlisted($1) as s', [held]), 'Held'],
      [await call(MAKER, 'select public.share_settlement_unlisted($1) as s', [ended]), null],
      [await call(MAKER, 'select public.publish_settlement($1) as s', [gone]), null],
    ];
    await call(MAKER, 'select public.revoke_settlement_unlisted($1) as s', [ended]);
    expect(await signedIn(MAKER, 'delete from public.settlements where id = $1', [gone])).toMatchObject({ count: 1 });
    await call(OTHER, 'select public.publish_settlement($1) as s', [theirs]);
    for (const [address, name] of addresses) {
      expect(await opens(address), String(name)).toBe(name);
      for (const column of ['public_slug', 'unlisted_slug', 'parked_unlisted_slug']) {
        expect((await signedIn(OTHER, `update public.settlements set ${column} = $2 where id = $1`, [theirs, address])).error, column).toMatch(ALONE);
      }
      expect(await opens(address), String(name)).toBe(name);
    }
  });
});

describe('the Gallery\'s date, which the page writes itself', () => {
  const read = async (id) => (await db.query(`select gallery_updated_at is null as none, gallery_updated_at::text as at, gallery_updated_at <= now() as past, gallery_updated_at > now() - interval '1 minute' as fresh
    from public.settlements where id = $1`, [id])).rows[0];
  const lay = async (id, value) => {
    const r = await signedIn(MAKER, `update public.settlements set gallery_updated_at = ${value} where id = $1`, [id]);
    expect(r.error, value).toBeUndefined();
    expect(r.count, value).toBe(1);
    return read(id);
  };
  it('is the day it is written, or earlier; a row without one keeps none', async () => {
    const id = await town(newId(), MAKER, 'Dated');
    expect((await signedIn(MAKER, "update public.settlements set name = 'Dated two' where id = $1", [id])).count).toBe(1);
    expect((await read(id)).none, 'a save that writes no date').toBe(true);
    expect((await lay(id, 'null')).none).toBe(true);
    expect((await lay(id, "'2024-05-06T00:00:00Z'")).at).toMatch(/^2024-05-06/);
    for (const ahead of ["'3000-01-01'", "'infinity'", "now() + interval '1 hour'"]) {
      await lay(id, "'2024-05-06T00:00:00Z'");
      expect(await lay(id, ahead), ahead).toMatchObject({ past: true, fresh: true });
    }
    expect(new Date((await lay(id, "'-infinity'")).at).toISOString()).toBe('2000-01-01T00:00:00.000Z');
    const fresh = newId();
    expect((await signedIn(MAKER, "insert into public.settlements (id, user_id, name, tier, data, gallery_updated_at) values ($1, $2, 'New', 'village', '{}'::jsonb, '3000-01-01')", [fresh, MAKER])).count).toBe(1);
    expect(await read(fresh), 'a new row').toMatchObject({ past: true, fresh: true });
  });
  it('a page written later stands before one that wrote a date ahead', async () => {
    const [ahead, later] = [await town(newId(), MAKER, 'Ahead'), await town(newId(), MAKER, 'Later')];
    for (const id of [ahead, later]) await call(MAKER, 'select public.publish_settlement($1) as s', [id]);
    await lay(ahead, "'3000-01-01'");
    await lay(later, 'now()');
    const r = await visitor("select name from public.list_gallery_dossiers(0, 60, 'recently_updated', '', '{}'::jsonb, false)");
    expect(r.error).toBeUndefined();
    const order = r.rows.map((x) => x.name).filter((n) => ['Ahead', 'Later'].includes(n));
    expect(order).toEqual(['Later', 'Ahead']);
  });
});

describe('a date stored ahead of today, before 236', () => {
  it('is today after it; every other date, every other column and every trigger is as it was', async () => {
    const file = migrationFiles().find((f) => f.startsWith('236_'));
    const old = (await bootHostedChain({ upTo: Math.max(...migrationFiles().map((f) => Number(f.slice(0, 3))).filter((n) => n < 236)) })).db;
    try {
      await old.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test');
        alter table public.settlements disable trigger user; alter table public.saved_maps disable trigger user;
        insert into public.settlements (id, user_id, name, tier, data, gallery_updated_at, published_at) values
          ('${MAKER.slice(0, -1)}1', '${MAKER}', 'Both ahead', 'village', '{"population": 7}'::jsonb, '3000-01-01', 'infinity'),
          ('${MAKER.slice(0, -1)}2', '${MAKER}', 'One ahead', 'village', '{}'::jsonb, '3000-01-01', null),
          ('${MAKER.slice(0, -1)}3', '${MAKER}', 'Past', 'village', '{}'::jsonb, '2024-05-06', '2023-05-06'),
          ('${MAKER.slice(0, -1)}4', '${MAKER}', 'None', 'village', '{}'::jsonb, null, null);
        insert into public.saved_maps (id, user_id, name, map_data, published_at) values
          ('${MAKER.slice(0, -1)}5', '${MAKER}', 'Ahead', '{}'::jsonb, 'infinity'),
          ('${MAKER.slice(0, -1)}6', '${MAKER}', 'Past', '{}'::jsonb, '2023-05-06'),
          ('${MAKER.slice(0, -1)}7', '${MAKER}', 'None', '{}'::jsonb, null);
        alter table public.settlements enable trigger user; alter table public.saved_maps enable trigger user;`);
      const read = async () => (await old.query(`select 'town ' || name as what, to_jsonb(s) as r from public.settlements s
        union all select 'map ' || name, to_jsonb(m) from public.saved_maps m order by 1`)).rows;
      const triggers = async () => (await old.query(`select tgrelid::regclass::text as t, tgname, tgenabled from pg_trigger
        where tgrelid in ('public.settlements'::regclass, 'public.saved_maps'::regclass) order by 1, 2`)).rows;
      const [was, on] = [await read(), await triggers()];
      const start = Date.now();
      await old.exec(readFileSync(join(MIGRATIONS_DIR, file), 'utf8'));
      const now = await read();
      expect(now.length).toBe(7);
      const moved = {};
      for (const [i, row] of now.entries()) {
        for (const key of Object.keys(row.r)) {
          if (JSON.stringify(row.r[key]) === JSON.stringify(was[i].r[key])) continue;
          (moved[row.what] ??= []).push(key);
          expect(Math.abs(new Date(row.r[key]).getTime() - start), `${row.what}, ${key}`).toBeLessThan(120_000);
        }
      }
      expect(moved).toEqual({ 'town Both ahead': expect.arrayContaining(['gallery_updated_at', 'published_at']), 'town One ahead': ['gallery_updated_at'], 'map Ahead': ['published_at'] });
      expect(moved['town Both ahead'].length).toBe(2);
      expect(await triggers()).toEqual(on);
    } finally {
      await old.close();
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
});
