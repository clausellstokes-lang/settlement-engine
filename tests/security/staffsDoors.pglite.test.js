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
const LIVE_ADMIN = ['a live admin', 'an admin without the second key'];
const LIVE_STAFF = [...LIVE_ADMIN, 'a live support'];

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
/** The server's own call, undone after unless kept; its answer, or its refusal. */
async function server(sql, params = [], keep = false) {
  await db.exec("savepoint two; set local test.uid = ''; set local request.jwt.claim.role = 'service_role'; set local role service_role;");
  try {
    const { rows } = await db.query(sql, params);
    await db.exec(`reset role; ${keep ? '' : 'rollback to savepoint two;'} release savepoint two;`);
    return rows[0]?.r ?? null;
  } catch (error) {
    await db.exec('rollback to savepoint two; release savepoint two; reset role;');
    return `${error.code} ${error.message}`;
  }
}
const REFUSED = /not authorized|Only admins can|permission denied|not privileged|not active/;
const RAISED = /^[0-9A-Z]{5} /;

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

/** Every table a staff rule opens, and the sign-ins that read it. */
const TABLES = { audit_log: LIVE_STAFF, internal_notes: LIVE_STAFF, warnings: LIVE_STAFF, support_ticket_events: LIVE_STAFF, deletion_requests: LIVE_STAFF, custom_content: LIVE_ADMIN };
/** Every staff function a page's own token may call, and the sign-ins it answers. */
const CALLS = [
  ['select public.admin_user_summary($1) as r', [id('owner')], LIVE_STAFF], ["select public.admin_user_full($1, 'words') as r", [id('owner')], LIVE_ADMIN],
  ['select id from public.admin_support_messages(null, 10)', [], LIVE_STAFF], ['select id from public.admin_list_warnings($1)', [id('owner')], LIVE_STAFF],
  ['select id from public.admin_list_internal_notes($1)', [id('owner')], LIVE_STAFF], ['select id from public.list_ticket_pool(null, 10)', [], LIVE_STAFF],
  ['select id from public.list_ticket_thread($1)', [TICKET], LIVE_STAFF], ["select report_id from public.list_gallery_reports('open', 10)", [], LIVE_ADMIN],
  ['select target_id from public.list_open_report_targets()', [], LIVE_ADMIN], ["select public.resolve_gallery_report($1, 'resolved', '')", [REPORT], LIVE_ADMIN],
  ["select public.resolve_report_target('settlement', $1, 'resolved', '')", [TOWN], LIVE_ADMIN],
  ['select public.set_curated($1, true, 1)', [TOWN], LIVE_ADMIN], ['select public.set_featured($1, true, 1)', [TOWN], LIVE_ADMIN], ['select public.set_featured_map($1, true, 1)', [MAP], LIVE_ADMIN],
  ["select 1 as r from public.get_ai_pricing() as p where p ? 'usd'", [], LIVE_ADMIN],
];

describe('3: the account stands, and the sign-in is its own', () => {
  it.each(Object.keys(SIGN_INS))('%s, at every table a staff rule opens', async (signIn) => {
    for (const [table, may] of Object.entries(TABLES)) {
      const said = await at(signIn, `select count(*)::int as n from public.${table}`);
      const n = typeof said === 'string' ? 0 : said.rows[0].n;
      if (may.includes(signIn)) expect(n, table).toBeGreaterThan(0); else expect(n, table).toBe(0);
    }
  });
  it.each(Object.keys(SIGN_INS))('%s, at every staff function a page calls', async (signIn) => {
    for (const [sql, params, may] of CALLS) {
      const said = await at(signIn, sql, params);
      if (may.includes(signIn)) expect(said.rows?.length, `${sql}: ${said}`).toBeGreaterThan(0);
      else if (typeof said === 'string') expect(said, sql).toMatch(REFUSED);
      else expect(said.rows, sql).toEqual([]);
    }
  });
  it('an account with no session on record, and a token that names none, are asked nothing more', async () => {
    await q('delete from public.current_account_session where user_id = $1', [id('admin')]);
    expect((await at({ who: 'admin', session: ELSEWHERE }, 'select public.current_user_is_privileged() as r')).rows).toEqual([{ r: true }]);
    await q('insert into public.current_account_session (user_id, session_id) values ($1, $2)', [id('admin'), HERE]);
    expect((await at({ who: 'admin', session: '' }, 'select public.current_user_is_highest() as r')).rows).toEqual([{ r: true }]);
    expect((await at({ who: 'admin', session: ELSEWHERE }, 'select public.current_user_is_highest() as r')).rows).toEqual([{ r: false }]);
  });
  it('a person reads their own request, warning and ticket whatever stands', async () => {
    for (const table of ['deletion_requests', 'warnings', 'support_messages']) expect((await at({ who: 'owner', session: ELSEWHERE }, `select count(*)::int as n from public.${table}`)).rows[0].n, table).toBe(1);
  });
});

const O = id('owner');
/** Every staff function the server calls with an actor: its call, and the least role. */
const ACTIONS = [
  ["service_update_profile_metadata($1, $2, '{\"display_name\":\"name\"}'::jsonb, 'words')", [O], 'admin'], ["service_set_credits($1, $2, 7, 'words')", [O], 'admin'], ["service_adjust_credits($1, $2, 3, 'words')", [O], 'admin'],
  ["issue_warning_with_message($1, $2, 'minor', 'words', 'subject', 'body')", [O], 'support'], ["add_internal_note($1, $2, 'words')", [O], 'support'],
  ["set_account_disabled($1, $2, true, 'words')", [O], 'admin'], ["set_account_banned_with_message($1, $2, true, 'words', 'subject', 'body')", [O], 'admin'],
  ["admin_soft_delete_settlement($1, $2, true, 'words')", [TOWN], 'admin'], ["admin_remove_gallery_item($1, $2, 'words')", [TOWN], 'admin'], ["admin_revoke_share_link($1, $2, 'words')", [TOWN], 'admin'],
  ["admin_soft_delete_map($1, $2, true, 'words')", [MAP], 'admin'], ["admin_remove_gallery_map($1, $2, 'words')", [MAP], 'admin'], ["admin_set_content_banned($1, 'settlement', $2, true, 'words')", [TOWN], 'admin'],
  ['admin_billing_summary($1, $2)', [O], 'support'], ['admin_diagnostic_bundle($1, $2, false, null)', [O], 'support'], ["admin_diagnostic_bundle($1, $2, true, 'words')", [O], 'admin'],
  ['process_account_deletions($1, 7, 10)', [], 'admin'], ['claim_ticket($1, $2)', [TICKET], 'support'], ["set_ticket_status($1, $2, 'triage', 'words')", [TICKET], 'support'],
  ["post_ticket_reply($1, $2, 'words', 'internal')", [TICKET], 'support'], ["link_ticket_faq($1, $2, 'faq')", [TICKET], 'support'],
  ["create_operator_direct_message($1, $2, 'service', 'subject', 'body', 'custom_service')", [O], 'admin'], ["queue_operator_broadcast($1, 'service', 'subject', 'body', 'custom_service', 'all', 60)", [], 'admin'],
];

describe("7: the staff's actions through the server", () => {
  it('a standing admin does every one, and a standing support its own', async () => {
    for (const [call, params, least] of ACTIONS) {
      const done = String(await server(`select to_jsonb(public.${call}) as r`, [id('admin'), ...params]));
      expect(done, call).toMatch(/\S/);
      expect(done, call).not.toMatch(RAISED); // anchored: the same answer is found returned on the line above
      const said = String(await server(`select to_jsonb(public.${call}) as r`, [id('support'), ...params]));
      expect(said, call).toMatch(/\S/);
      if (least === 'admin') expect(said, call).toMatch(REFUSED); else expect(said, call).not.toMatch(RAISED); // anchored: the same answer is found returned on the line above
    }
  });
  it.each([...Object.keys(PEOPLE).filter((p) => PEOPLE[p][2]), 'stranger', 'nobody'])('%s does none', async (who) => {
    const actor = who === 'nobody' ? uid(999) : id(who);
    for (const [call, params] of ACTIONS) expect(String(await server(`select to_jsonb(public.${call}) as r`, [actor, ...params])), call).toMatch(REFUSED);
  });
  it('a letter to every account asks for the second key', async () => {
    for (const age of [null, -61, 301]) expect(await server("select public.queue_operator_broadcast($1, 'service', 's', 'b', 'custom_service', 'all', $2) as r", [id('admin'), age])).toMatch(/fresh password verification/);
    for (const age of [-60, 0, 300]) expect((await server("select public.queue_operator_broadcast($1, 'service', 's', 'b', 'custom_service', 'all', $2) as r", [id('admin'), age])).status).toBe('queued');
  });
});

/** The bodies that read a role from a profile, each with what it asks beside; a new one goes red here until it is read. */
const READS_A_ROLE = {
  'has_role(uuid,text[])': 'the account', 'current_user_is_privileged()': 'the account and the session', '_assert_service_admin_actor(uuid)': 'has_role',
  'set_curated(uuid,boolean,integer)': 'current_user_is_privileged', 'set_featured(uuid,boolean,integer)': 'current_user_is_privileged', 'set_featured_map(uuid,boolean,integer)': 'current_user_is_privileged',
  'create_operator_direct_message(uuid,uuid,text,text,text,text)': 'account_is_active', 'queue_operator_broadcast(uuid,text,text,text,text,text,integer)': 'account_is_active',
  'get_ai_pricing()': 'current_user_is_privileged', 'spend_credits(text,text,text)': 'account_is_active', 'post_ticket_reply(uuid,uuid,text,text)': 'has_role and account_is_active', 'set_ticket_status(uuid,uuid,text,text)': 'has_role',
  'spend_credits_at(text,integer,uuid)': 'account_is_active', // 271: as spend_credits
};
/** The rest, and why no staff right hangs on the role they read. */
const NO_STAFF_RIGHT = {
  'write_audit(text,uuid,text,text,text,jsonb,jsonb,boolean,boolean,boolean,uuid)': 'the label of a line',
  'admin_diagnostic_bundle(uuid,uuid,boolean,text)': "the target's own", 'admin_user_full(uuid,text)': "the target's own", 'admin_user_summary(uuid)': "the target's own", 'reconcile_credit_balances()': "the target's own",
  'admin_set_role(uuid,text)': 'the role it writes', 'service_update_profile_metadata(uuid,uuid,jsonb,text)': 'the role it writes',
  'current_user_has_premium_access()': "a person's own plan", 'profile_has_premium_access(uuid)': "a person's own plan", 'enforce_save_limit()': "a person's own plan", 'first_hundred_roll()': 'who the roll leaves out',
  'reserve_ai_spend(uuid,numeric)': "the size of a person's own day", 'list_founder_chairs_public()': 'the ring drawn on a chair',
  'report_usage(text,timestamp with time zone,timestamp with time zone,jsonb)': "the kind of account an AI call is counted under",
  'enhancement_numbers(date,date)': "whose credits are counted as outstanding: the staff's are not", // 271
};

describe('7: the bodies that read a role', () => {
  it('are named here, every one, and each asks what it says', async () => {
    const fns = await q("select p.oid::regprocedure::text as sig, p.prosrc as src from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'");
    const plain = (src) => src.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/auth\.role\(\)/g, '').replace(/'(?:[^']|'')*'/g, "''");
    const reads = fns.filter((f) => /\bprofiles\b/.test(plain(f.src)) && /\brole\b/.test(plain(f.src))).map((f) => f.sig).sort();
    expect(reads).toEqual([...Object.keys(READS_A_ROLE), ...Object.keys(NO_STAFF_RIGHT)].sort());
    const src = Object.fromEntries(fns.map((f) => [f.sig, plain(f.src)]));
    for (const [sig, asks] of Object.entries(READS_A_ROLE)) {
      for (const asked of asks.match(/has_role|current_user_is_privileged|account_is_active/g) ?? []) expect(src[sig], sig).toContain(`public.${asked}(`);
      if (/the account/.test(asks)) for (const column of ['banned_at', 'disabled_at', 'deleted_at']) expect(src[sig], sig).toContain(`${column} is null`);
      if (/the session/.test(asks)) expect(src[sig], sig).toContain('public.is_current_session()');
    }
    const rules = await q("select tablename || ': ' || policyname as rule from pg_policies where schemaname in ('public', 'storage') and coalesce(qual, '') || coalesce(with_check, '') ~ '\\mrole\\M'");
    expect(rules.map((r) => r.rule)).toEqual(['profiles: Users update own profile (safe preferences only)']);
  });
});

describe('8: the line each leaves', () => {
  it.each([
    ['select public.set_curated($1, true, 1)', TOWN, 'gallery_curate', 'settlement'], ['select public.set_curated($1, false, null)', TOWN, 'gallery_uncurate', 'settlement'],
    ['select public.set_featured($1, true, 1)', TOWN, 'gallery_feature', 'settlement'], ['select public.set_featured_map($1, false, null)', MAP, 'gallery_unfeature_map', 'map'],
    ["select public.resolve_gallery_report($1, 'dismissed', 'words')", REPORT, 'gallery_report_dismissed', 'gallery_report'], ["select public.resolve_report_target('settlement', $1, 'resolved', 'words')", TOWN, 'report_group_resolved', 'settlement'],
  ])('%s', async (sql, target, action, type) => {
    expect(typeof await at('a live admin', sql, [target], true)).toBe('object');
    expect(await q("select action, target_type, target_id, actor_id, actor_role from public.audit_log where action <> 'a line'")).toEqual([{ action, target_type: type, target_id: target, actor_id: id('admin'), actor_role: 'admin' }]);
  });
});

describe('5: the older table of staff actions', () => {
  it.each(Object.keys(SIGN_INS))('%s reads nothing of it', async (signIn) => {
    const said = await at(signIn, 'select count(*)::int as n from public.admin_actions');
    expect(typeof said === 'string' ? 0 : said.rows[0].n).toBe(0);
  });
});

describe('6: a letter to every account', () => {
  const send = (over = {}) => {
    const l = { actor: id('admin'), cls: 'service', subject: 'subject', body: 'body', template: 'custom_service', ...over };
    return server("select public.queue_operator_broadcast($1, $2, $3, $4, $5, 'all', 60) as r", [l.actor, l.cls, l.subject, l.body, l.template], true);
  };
  const letters = async () => (await q("select count(*)::int as n from public.operator_messages where kind = 'broadcast'"))[0].n;
  it('goes once: the same letter of the same person is answered with the one that stands', async () => {
    const first = await send();
    expect(first.status).toBe('queued');
    expect(await send()).toEqual(first);
    expect(await send({ subject: ' subject ', body: ' body ' })).toEqual(first);
    await q("update public.operator_messages set status = 'sending' where kind = 'broadcast'");
    expect(await send()).toEqual({ ...first, status: 'sending' });
    expect(await letters()).toBe(1);
    expect((await q('select count(*)::int as n from public.operator_message_delivery_jobs'))[0].n).toBe(1);
    const sent = (ago) => q("update public.operator_messages set status = 'sent', sent_at = now() - $1::interval, created_at = now() - interval '1 day', send_after = now() - interval '1 day', audience_snapshot_at = now() - interval '1 day' where kind = 'broadcast'", [ago]);
    await sent('9 minutes');
    expect((await send()).message_id).toBe(first.message_id);
    await sent('11 minutes');
    expect((await send()).message_id).not.toBe(first.message_id);
    expect(await letters()).toBe(2);
  });
  it('another letter, another person and a letter called back are not held by it', async () => {
    await q("update public.profiles set role = 'developer' where id = $1", [id('owner')]);
    const first = await send();
    for (const over of [{ subject: 'other' }, { body: 'other' }, { actor: id('owner') }]) expect((await send(over)).message_id).not.toBe(first.message_id);
    expect(await letters()).toBe(4);
    expect(typeof await server('select to_jsonb(public.cancel_operator_broadcast($1, $2)) as r', [id('admin'), first.message_id], true)).toBe('object');
    expect((await send()).message_id).not.toBe(first.message_id);
  });
});
