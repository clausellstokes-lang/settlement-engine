/**
 * staffReadsOwnSignIn.pglite.test.js: the six reads of the staff's pages, on the WHOLE chain as the hosted platform
 * runs it (tests/security/hostedDefaultHarness.js).
 *
 *   1. The staff's function sends each of the six through the caller's own client. The name and the arguments asked
 *      below are read out of its text, so what is asked here is what it asks.
 *   2. Support, an admin and a developer are answered as each is allowed: all six for the two highest roles, five for
 *      support, to whom the full card is refused.
 *   3. A plain account and a visitor are refused all six.
 *   4. A full card read leaves one row in the log, which names the person who read it and their reason.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';
import { everyRow } from '../helpers/everyRow.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `e2000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [SUPPORT, ADMIN, DEVELOPER, PLAIN, PERSON] = [1, 2, 3, 4, 5].map(uid);
const PEOPLE = { support: SUPPORT, 'an admin': ADMIN, 'a developer': DEVELOPER, 'a plain account': PLAIN, 'a visitor': null };
const RAW_EMAIL = 'person.of.the.case@example.test';
const REASON = 'a support case';

const FULL_CARD = 'admin_user_full';
const SIX = ['admin_user_summary', FULL_CARD, 'admin_support_messages', 'admin_list_warnings', 'admin_list_internal_notes', 'list_ticket_pool'];

/** What the staff's function sends through the caller's own client: each call's name and the names of its arguments. */
const functionText = readFileSync(resolve(process.cwd(), 'supabase/functions/admin-actions/index.ts'), 'utf8');
const ownCalls = Object.fromEntries([...functionText.matchAll(/userClient\.rpc\("([a-z_]+)",\s*\{([^{}]*)\}/g)]
  .map(([, name, args]) => [name, [...args.matchAll(/([a-z_]+)\s*:/g)].map((m) => m[1])]));
/** The values this case gives those arguments. */
const VALUES = { target_user: PERSON, p_target: PERSON, p_reason: REASON, p_status: null, p_limit: 100 };

let db;
let chain;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
async function as(who, sql, params) {
  const role = who ? 'authenticated' : 'anon';
  await db.exec(`set test.uid = '${who ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;').catch(() => {}); }
}
/** One read, asked by the arguments' names as the function asks it. */
const ask = async (who, name) => {
  const args = ownCalls[name] ?? [];
  const named = args.map((a, i) => `${a} => $${i + 1}`).join(', ');
  const rows = await as(who, `select to_jsonb(r) as answer from public.${name}(${named}) as r`, args.map((a) => VALUES[a]));
  return rows.map((r) => r.answer);
};

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  const emails = { [SUPPORT]: 'support@example.test', [ADMIN]: 'admin@example.test', [DEVELOPER]: 'developer@example.test', [PLAIN]: 'plain@example.test', [PERSON]: RAW_EMAIL };
  for (const [id, email] of Object.entries(emails)) await q('insert into auth.users (id, email) values ($1, $2)', [id, email]);
  for (const [id, role] of [[SUPPORT, 'support'], [ADMIN, 'admin'], [DEVELOPER, 'developer']]) await q('update public.profiles set role = $2 where id = $1', [id, role]);
  await q("insert into public.warnings (user_id, issued_by, severity, reason) values ($1, $2, 'notice', 'Be civil')", [PERSON, ADMIN]);
  await q("insert into public.internal_notes (user_id, author_id, note) values ($1, $2, 'Wrote twice this week')", [PERSON, SUPPORT]);
  await as(PERSON, "insert into public.support_messages (user_id, email, subject, message) values ($1, $2, 'A question', 'How do I print it?')", [PERSON, RAW_EMAIL]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

it('the chain replays, and the five people stand as this case names them', async () => {
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  const roles = await q('select id, role from public.profiles where id = any($1) order by id', [[SUPPORT, ADMIN, DEVELOPER, PLAIN, PERSON]]);
  expect(roles.map((r) => r.role)).toEqual(['support', 'admin', 'developer', 'user', 'user']);
});

it("the staff's function sends each of the six through the caller's own client, with arguments this case can give", () => {
  expect(Object.keys(ownCalls)).toEqual(expect.arrayContaining(SIX));
  for (const name of SIX) expect([name, ownCalls[name].filter((a) => !(a in VALUES))]).toEqual([name, []]);
});

describe('the staff are answered as each is allowed', () => {
  it('%s reads the summary, the tickets, the warnings, the notes and the queue', () => everyRow(['support', 'an admin', 'a developer'], async (who) => {
    const me = PEOPLE[who];
    expect(await ask(me, 'admin_user_summary')).toMatchObject([{ id: PERSON, email_masked: 'p***@example.test', warnings: 1, tickets: 1, redacted: true }]);
    expect(await ask(me, 'admin_support_messages')).toMatchObject([{ user_id: PERSON, subject: 'A question', email_masked: 'p***@example.test' }]);
    expect(await ask(me, 'admin_list_warnings')).toMatchObject([{ reason: 'Be civil', issued_by: ADMIN }]);
    expect(await ask(me, 'admin_list_internal_notes')).toMatchObject([{ note: 'Wrote twice this week', author_id: SUPPORT }]);
    expect(await ask(me, 'list_ticket_pool')).toMatchObject([{ user_id: PERSON, subject: 'A question', email_masked: 'p***@example.test' }]);
  }));

  it('the full card is answered to an admin and a developer, each read logged under their own name, and refused to support', async () => {
    const logged = () => q("select actor_id, target_user_id, reason from public.audit_log where action = 'read_full_pii'");
    expect(await logged()).toEqual([]);
    await expect(ask(SUPPORT, FULL_CARD)).rejects.toThrow(/not authorized/);
    expect(await logged()).toEqual([]);
    for (const me of [ADMIN, DEVELOPER]) expect(await ask(me, FULL_CARD)).toMatchObject([{ id: PERSON, email: RAW_EMAIL, redacted: false }]);
    const rows = await logged();
    expect(rows).toHaveLength(2);
    expect(rows).toEqual(expect.arrayContaining([ADMIN, DEVELOPER].map((me) => ({ actor_id: me, target_user_id: PERSON, reason: REASON }))));
  });
});

describe('nobody else is answered', () => {
  it('%s is refused all six', () => everyRow(['a plain account', 'a visitor'], async (who) => {
    for (const name of SIX) await expect(ask(PEOPLE[who], name), name).rejects.toThrow(/not authorized|permission denied/);
  }));
});
