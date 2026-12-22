/**
 * staffsDoors.pglite.test.js: migration 256, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): the staff's doors ask for the second key and leave a line.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `25600000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const HERE = uid(901);
const ELSEWHERE = uid(902);
const PEOPLE = {
  admin: [1, 'admin'], support: [2, 'support'],
  adminBanned: [11, 'admin', 'banned_at'], adminDisabled: [12, 'admin', 'disabled_at'], adminDeleted: [13, 'admin', 'deleted_at'],
  supportBanned: [21, 'support', 'banned_at'], supportDisabled: [22, 'support', 'disabled_at'], supportDeleted: [23, 'support', 'deleted_at'],
  stranger: [31, 'user'], owner: [32, 'user'],
};
const id = (name) => uid(PEOPLE[name][0]);
const [TOWN, MAP, TICKET, REPORT] = [51, 52, 53, 54].map(uid);
/** The sign-ins at each door: who, the session the token names, and whether a password was given in the last minutes. */
const SIGN_INS = {
  'a live admin': { who: 'admin' }, 'a live support': { who: 'support' },
  'an admin without the second key': { who: 'admin', key: false }, 'an admin whose session was replaced': { who: 'admin', session: ELSEWHERE },
  'a support whose session was replaced': { who: 'support', session: ELSEWHERE },
  ...Object.fromEntries(Object.keys(PEOPLE).filter((p) => PEOPLE[p][2]).map((p) => [p, { who: p }])),
  'a stranger': { who: 'stranger' }, 'a visitor': { who: null },
};

let chain;
let db;

const q = async (sql, params = []) => (await db.query(sql, params)).rows;
/** One statement in a person's own session, undone after unless kept; a refusal comes back as its code and words. */
async function at(signIn, sql, params = [], keep = false) {
  const { who, session = HERE, key = true } = SIGN_INS[signIn] ?? signIn;
  const role = who === null ? 'anon' : 'authenticated';
  const claims = who === null ? {} : { sub: id(who), session_id: session, amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - (key ? 60 : 9000) }] };
  await db.exec(`savepoint one; set local test.uid = '${who === null ? '' : id(who)}'; set local request.jwt.claim.role = '${role}';`);
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
  await db.exec(`set local role ${role}`);
  try {
    const { rows, affectedRows } = await db.query(sql, params);
    await db.exec(`reset role; ${keep ? '' : 'rollback to savepoint one;'} release savepoint one;`);
    return { rows, changed: affectedRows };
  } catch (error) {
    await db.exec('rollback to savepoint one; release savepoint one; reset role;');
    return `${error.code} ${error.message}`;
  }
}

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  for (const [name, [, role, end]] of Object.entries(PEOPLE)) {
    await q('insert into auth.users (id, email) values ($1, $2)', [id(name), `${name.toLowerCase()}@example.test`]);
    await q(`update public.profiles set role = $2${end ? `, ${end} = now()` : ''} where id = $1`, [id(name), role]);
    if (role !== 'user') await q('insert into public.current_account_session (user_id, session_id) values ($1, $2)', [id(name), HERE]);
  }
  await db.exec('set session_replication_role = replica');
  const owner = id('owner');
  await q("insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug) values ($1, $2, 'town', 'village', '{}', true, 'doors-town')", [TOWN, owner]);
  await q("insert into public.saved_maps (id, user_id, name, is_public, public_slug) values ($1, $2, 'map', true, 'doors-map')", [MAP, owner]);
  await q("insert into public.support_messages (id, user_id, email, subject, message, status, ticket_number) values ($1, $2, 'owner@example.test', 'help', 'words', 'new', 'SF-T-1')", [TICKET, owner]);
  await q("insert into public.support_ticket_events (ticket_id, author_role, kind, visibility, body) values ($1, 'admin', 'internal_note', 'internal', 'between us')", [TICKET]);
  await q("insert into public.deletion_requests (user_id, email) values ($1, 'owner@example.test')", [owner]);
  await q("insert into public.warnings (user_id, issued_by, severity, reason) values ($1, $2, 'minor', 'words')", [owner, id('admin')]);
  await q("insert into public.internal_notes (user_id, author_id, note) values ($1, $2, 'a note')", [owner, id('admin')]);
  await q("insert into public.audit_log (action, actor_id) values ('a line', $1)", [id('admin')]);
  await q("insert into public.admin_actions (action, actor_id) values ('a line', $1)", [id('admin')]);
  await q("insert into public.custom_content (user_id, category, data) values ($1, 'institutions', '{}')", [owner]);
  await q("insert into public.gallery_reports (id, settlement_id, user_id, reason) values ($1, $2, $3, 'other')", [REPORT, TOWN, id('stranger')]);
  await db.exec('set session_replication_role = origin');
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec('begin'); });
afterEach(async () => { await db.exec('rollback'); });

describe('the chain with 256', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('256_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe('1: requests and tickets', () => {
  it.each(Object.keys(SIGN_INS))('%s changes neither from a page', async (signIn) => {
    const standing = async () => [await q('select to_jsonb(d) as d from public.deletion_requests d'), await q('select to_jsonb(m) as m from public.support_messages m')];
    const before = await standing();
    for (const sql of ["update public.deletion_requests set requested_at = now() - interval '30 days'", "update public.deletion_requests set status = 'cancelled'",
      "update public.support_messages set status = 'closed'", 'update public.support_messages set linked_faq = null']) {
      const said = await at(signIn, sql, [], true);
      if (typeof said === 'string') expect(said, sql).toMatch(/^(42501|P0001)/); else expect(said.changed, sql).toBe(0);
    }
    expect(await standing()).toEqual(before);
  });
});

describe('2: credits and roles', () => {
  it.each(Object.keys(SIGN_INS))('%s gives neither from a page', async (signIn) => {
    expect(await at(signIn, 'select public.admin_grant_credits($1, 5, $2)', [id('stranger'), 'words'])).toMatch(/^42501 permission denied for function/);
    expect(await at(signIn, "select public.admin_set_role($1, 'admin')", [id('stranger')])).toMatch(/^42501 permission denied for function/);
  });
});

describe('5: the older table of staff actions', () => {
  it.each(Object.keys(SIGN_INS))('%s reads nothing of it', async (signIn) => {
    const said = await at(signIn, 'select count(*)::int as n from public.admin_actions');
    expect(typeof said === 'string' ? 0 : said.rows[0].n).toBe(0);
  });
});
