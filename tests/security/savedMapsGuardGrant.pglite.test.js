/**
 * savedMapsGuardGrant.pglite.test.js — THE SAVE'S GUARD IS GRANTED BY NAME (SERVER-VEIL 4, unit G; migration 217 (8)).
 *
 * THE GUARANTEE: a signed-in owner's write of their own `saved_maps` row that holds a world snapshot the checker
 * accepts is not refused for want of a privilege on the checker, on a chain with the hosted default privileges and on
 * one without the function default; and the grant opens nothing the guard forbids: a snapshot (or sections) the
 * checker refuses is still refused by the guard's own message on both chains.
 *
 * WHY: `trg_saved_maps_world_snapshot_guard` (091) runs the invoker function `_saved_maps_world_snapshot_guard`, which
 * calls `_gallery_world_snapshot_is_safe(jsonb)` as the writing user. 089..130 revoke that checker from public only and
 * 212 leaves it open by name with no grant statement, so before 217 the owner's write passed only by the hosted
 * project's default privileges. 217 states the grant to `authenticated` by name, and nothing else.
 *
 * THE CHAINS (tests/security/hostedDefaultHarness.js :: bootHostedChain, every migration on disk): one with the hosted
 * defaults; one with none, where the table's own privilege is then given by hand (no migration grants `saved_maps`
 * to `authenticated`; the hosted table default does), so the function's privilege is what this file reads.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

const OWNER = '7a1c0d5e-4b2f-4c1a-9e3d-5f6a7b8c9d01';
const ROW = '7a1c0d5e-4b2f-4c1a-9e3d-5f6a7b8c9d02';
const CHECKER = 'public._gallery_world_snapshot_is_safe(jsonb)';
const ACCEPTED = JSON.stringify({ schemaVersion: 1, towns: [{ name: 'Ashford', tier: 'town' }] });
const ACCEPTED_TOO = JSON.stringify({ schemaVersion: 1, towns: [{ name: 'Ashford', tier: 'city' }] });
const REFUSED = JSON.stringify({ schemaVersion: 1, towns: [{ name: 'Ashford', dmNotes: 'kept back' }] });
const REFUSED_SECTIONS = JSON.stringify([{ title: 'Ashford', dmNotes: 'kept back' }]);

const chains = {};

async function boot(hostedDefaults) {
  const chain = await bootHostedChain({ hostedDefaults });
  const { db } = chain;
  if (!hostedDefaults) await db.exec('grant select, insert, update on public.saved_maps to authenticated');
  await db.exec(`insert into auth.users (id, email) values ('${OWNER}', 'owner@example.test') on conflict do nothing`);
  const has = (await db.query(`select count(*)::int as n from public.profiles where id = '${OWNER}'`)).rows[0].n;
  if (!has) await db.exec(`insert into public.profiles (id) values ('${OWNER}')`);
  await db.exec(`update public.profiles set tier = 'premium' where id = '${OWNER}'`);
  await db.exec(`insert into public.saved_maps (id, user_id, name, gallery_world_snapshot)
                 values ('${ROW}', '${OWNER}', 'the owner''s map', '${ACCEPTED}'::jsonb)`);
  return chain;
}

/** One statement as the signed-in owner, in its own transaction; the error's message, or null when written. */
async function asOwner(db, sql, params = []) {
  await db.exec(`begin; set local role authenticated; select set_config('test.uid', '${OWNER}', true);
                 select set_config('request.jwt.claim.role', 'authenticated', true);`);
  try {
    await db.query(sql, params);
    await db.exec('commit');
    return null;
  } catch (e) {
    await db.exec('rollback');
    return String(e?.message || e);
  }
}

const privileges = async (db) => (await db.query(`select
    has_function_privilege('anon', '${CHECKER}', 'execute') as anon,
    has_function_privilege('authenticated', '${CHECKER}', 'execute') as authenticated,
    has_function_privilege('service_role', '${CHECKER}', 'execute') as service_role`)).rows[0];

beforeAll(async () => {
  chains.hosted = await boot(true);
  chains.withoutDefault = await boot(false);
}, PGLITE_BOOT_TIMEOUT_MS);

afterAll(async () => {
  await chains.hosted?.db.close();
  await chains.withoutDefault?.db.close();
});

describe.each([
  ['with the hosted defaults', 'hosted'],
  ['without the function default', 'withoutDefault'],
])("the owner's save holding a snapshot, on the chain %s", (_label, key) => {
  it('the chain replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chains[key].failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });

  it('a signed-in user may execute the checker the guard calls', async () => {
    expect((await privileges(chains[key].db)).authenticated).toBe(true);
  });

  it("the owner's insert of a row holding a snapshot the checker accepts is written", async () => {
    expect(await asOwner(chains[key].db, `insert into public.saved_maps (user_id, name, gallery_world_snapshot)
      values ('${OWNER}', 'a second map', $1::jsonb)`, [ACCEPTED])).toBeNull();
  });

  it("the owner's update of the snapshot is written", async () => {
    expect(await asOwner(chains[key].db, `update public.saved_maps set gallery_world_snapshot = $1::jsonb
      where id = '${ROW}'`, [ACCEPTED_TOO])).toBeNull();
  });

  it("the owner's update of another column of a row holding a snapshot is written", async () => {
    expect(await asOwner(chains[key].db, `update public.saved_maps set name = 'renamed' where id = '${ROW}'`)).toBeNull();
  });

  it("a snapshot the checker refuses is still refused, by the guard's own message", async () => {
    expect(await asOwner(chains[key].db, `insert into public.saved_maps (user_id, name, gallery_world_snapshot)
      values ('${OWNER}', 'refused', $1::jsonb)`, [REFUSED]))
      .toMatch(/^World snapshot contains a forbidden private key and cannot be stored/);
    expect(await asOwner(chains[key].db, `update public.saved_maps set gallery_world_snapshot = $1::jsonb
      where id = '${ROW}'`, [REFUSED]))
      .toMatch(/^World snapshot contains a forbidden private key and cannot be stored/);
  });

  it("sections the checker refuses are still refused, by the guard's own message", async () => {
    expect(await asOwner(chains[key].db, `insert into public.saved_maps (user_id, name, gallery_world_sections)
      values ('${OWNER}', 'refused', $1::jsonb)`, [REFUSED_SECTIONS]))
      .toMatch(/^World sections contain a forbidden private key and cannot be stored/);
  });
});

describe('the grant is to signed-in users alone', () => {
  it('without the default, a visitor and the service role are not granted the checker by 217', async () => {
    expect(await privileges(chains.withoutDefault.db)).toEqual({ anon: false, authenticated: true, service_role: false });
  });
});
