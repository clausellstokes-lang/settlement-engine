/**
 * tests/security/shareOneWayPublishCollision.child.mjs: run as a child process by shareOneWay.pglite.test.js (PGlite honours no
 * statement timeout, so a publish that did not end would hold the test's own process). On the whole chain, a maker publishes a
 * settlement whose players' link another row already holds parked (a row written around the namespace, as one older than it),
 * a collision no new public slug can cure. It prints what the publish ended with, as one line of JSON, and exits.
 */
import { chainDb } from './migrationChainPglite.js';

const OWNER = '00000000-0000-0000-0000-000000002230';
const OTHER = '00000000-0000-0000-0000-000000002231';
const { db } = await chainDb({ through: 222 });
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
for (const id of [OWNER, OTHER]) {
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
}
const hasNamespace = (await q("select 1 from pg_trigger where tgname = 'trg_settlement_link_namespace'")).length > 0;
await q(`insert into public.settlements(id, user_id, name, tier, data, unlisted_slug, visibility)
  values ('00000000-0000-0000-0000-00000000223a', $1, 'Held', 'town', '{}'::jsonb, 'held-link', 'unlisted')`, [OWNER]);
if (hasNamespace) await q('alter table public.settlements disable trigger trg_settlement_link_namespace');
await q(`insert into public.settlements(id, user_id, name, tier, data, parked_unlisted_slug)
  values ('00000000-0000-0000-0000-00000000223b', $1, 'Other', 'town', '{}'::jsonb, 'held-link')`, [OTHER]);
if (hasNamespace) await q('alter table public.settlements enable trigger trg_settlement_link_namespace');
await db.exec(`set test.uid = '${OWNER}'`);
await db.exec('set role authenticated');
let out;
try {
  const slug = (await q("select public.publish_settlement('00000000-0000-0000-0000-00000000223a') as s"))[0].s;
  out = { ended: true, slug };
} catch (e) {
  out = { ended: true, code: e.code, message: e.message };
}
process.stdout.write(`${JSON.stringify(out)}\n`);
process.exit(0);
