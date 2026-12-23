/**
 * tests/security/privateMessages.pglite.test.js: migration 263 on the whole chain, called as the browser calls it (role authenticated).
 * PRIVATE MESSAGES: a third person reaches nothing by any function; a search answers one and the same for every reason it finds
 * nobody; no answer holds an account's uuid; who can write to a person, the block, the closed account; the wait of who found somebody by
 * their public name; the limits; the format; delete on one side and on both; an account deleted; forwarding only what one can see; staff
 * read a reported message alone, and the one copy of a message sent many times.
 * PGlite holds one session: two sends at the same time are guarded here by the locks a send holds to its transaction's end.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { FUNCTION_CLASSES, SIGNED_IN_ONLY } from './functionGrantClasses.js';
import { ID_LIKE_NAMES, OTHER_NAMES } from '../helpers/idLikeNames.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const id = (n) => `c0c0c0c0-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ANN, BEN, CAT, DAN, STAFF, HELPER] = [1, 2, 3, 4, 5, 6].map(id);
const CROWD = Array.from({ length: 14 }, (_, i) => id(100 + i));
const PEOPLE = { Ann_Writes: ANN, BenOfTheHill: BEN, Cat_Watches: CAT, DanTheThird: DAN, Staff_One: STAFF, Helper_One: HELPER,
  ...Object.fromEntries(CROWD.map((u, i) => [`Crowd_${i}`, u])) };
const TABLES = ['private_threads', 'private_thread_people', 'private_messages', 'private_blocks', 'private_message_reports'];
const CALLS = ['get_my_mail_counts()', 'list_my_mail(text,text,integer,timestamp with time zone,text)', 'get_my_mail_thread(uuid)',
  'find_person_to_write(text)', 'send_private_message(uuid,text,text,uuid,text,text,uuid)', 'set_my_mail_state(text,uuid[],text)',
  'block_person_in_mail(uuid)', 'unblock_person_in_mail(uuid)', 'list_my_mail_blocks()', 'report_private_message(uuid,text,text)',
  'get_my_mail_settings()', 'set_my_mail_from(text)', 'get_my_mail_export()', 'read_reported_message(uuid)'];
const HELPERS = ['_private_forward_gone()', '_private_thread_unpaired()', '_purge_private_mail(uuid)', '_mail_plain(text,boolean)',
  '_mail_body_ok(text)', '_mail_open(uuid)', '_mail_may_write(uuid,uuid)', '_mail_find(uuid,text)', '_mail_name(uuid)',
  '_mail_conversations(uuid)', '_mail_notices(uuid)', '_mail_forwarded(text,uuid,timestamp with time zone,text,text)', '_mail_messages(uuid,uuid)',
  '_mail_wrote(uuid,uuid)', '_mail_waits(uuid,uuid,uuid)', '_mail_bare(text)', '_mail_same_key(text,text,text)', '_flag_same_message(uuid)'];

describe('263: private messages', () => {
  let db;
  let failures;
  let key = 0;
  const account = {};
  /** As the owner of the database: what stands in the tables. */
  const q = async (sql, params = []) => (await db.query(sql, params)).rows;
  /** Every answer and every error a person was given, for the case that looks for an uuid in them. */
  const said = [];
  /** As a signed-in person, in the browser's own role. */
  const as = async (who, sql, params = []) => {
    await db.exec(`set test.uid = '${who ?? ''}'; set role authenticated;`);
    try {
      const { rows } = await db.query(sql, params);
      said.push(JSON.stringify(rows));
      return rows;
    } catch (e) {
      said.push(JSON.stringify([e.message, e.detail, e.hint]));
      throw e;
    } finally {
      await db.exec("reset role; set test.uid = '';");
    }
  };
  /** The refusal a call ends in, whole. */
  const refusal = (promise) => promise.then(() => 'no refusal', (e) => ({ message: e.message, code: e.code, detail: e.detail, hint: e.hint }));
  const code = async (promise) => (await refusal(promise)).message ?? 'no refusal';

  const send = async (from, { to = null, thread = null, body = '<p>Good day.</p>', subject = to ? 'A question' : null, source = null, of = null, k = id(9e6 + (key += 1)) } = {}) =>
    (await as(from, 'select * from public.send_private_message($1, $2, $3, $4, $5, $6, $7)', [k, body, to && (account[to] ?? to), thread, subject, source, of]))[0];
  const list = (who, folder = 'inbox', source = null, limit = 50, before = null, beforeKey = null) =>
    as(who, 'select * from public.list_my_mail($1, $2, $3, $4, $5)', [folder, source, limit, before, beforeKey]);
  const thread = async (who, t) => (await as(who, 'select public.get_my_mail_thread($1) as t', [t]))[0].t;
  const counts = async (who) => (await as(who, 'select * from public.get_my_mail_counts()'))[0];
  const state = async (who, source, ids, to) => (await as(who, 'select public.set_my_mail_state($1, $2, $3) as n', [source, ids, to]))[0].n;
  const find = (who, accountId) => as(who, 'select * from public.find_person_to_write($1)', [accountId]);
  const from = async (who, choice) => (await as(who, 'select public.set_my_mail_from($1) as s', [choice]))[0].s;
  /** Closed to private messages, and open to everyone again. */
  const turn = (who, on) => from(who, on ? 'anyone' : 'nobody');
  const NAME = Object.fromEntries(Object.entries(PEOPLE).map(([name, u]) => [u, name]));
  const sendByName = (who, to, more = {}) => send(who, { to: NAME[to] ?? to, subject: 'By your name', ...more });
  const block = (who, t) => as(who, 'select public.block_person_in_mail($1)', [t]);
  const unblock = (who, b) => as(who, 'select public.unblock_person_in_mail($1)', [b]);
  const blocks = (who) => as(who, 'select * from public.list_my_mail_blocks()');
  const report = (who, m, reason = 'spam', note = null) => as(who, 'select public.report_private_message($1, $2, $3)', [m, reason, note]);
  const exported = async (who) => (await as(who, 'select public.get_my_mail_export() as e'))[0].e;
  const readReported = async (who, m) => (await as(who, 'select public.read_reported_message($1) as r', [m]))[0].r;
  const close = (who) => q('update public.profiles set deleted_at = now() where id = $1', [who]);
  /** All that stands in the five tables. */
  const all = async () => Object.fromEntries(await Promise.all(TABLES.map(async (t) => [t, await q(`select to_jsonb(x) as x from public.${t} x order by to_jsonb(x)::text`)])));
  const siteMessage = async (to, subject = 'A notice', body = 'Line one.\nTwo < three & four.') => (await q(
    "select public.insert_operator_direct_message($1, $2, 'admin', 'service', $3, $4) as r", [STAFF, to, subject, body]))[0].r;

  beforeAll(async () => {
    ({ db, failures } = await bootHostedChain({ upTo: 263 }));
    for (const [name, u] of Object.entries(PEOPLE)) {
      await q('insert into auth.users (id, email) values ($1, $2)', [u, `${name.toLowerCase()}@example.test`]);
      await q('update public.profiles set external_name = $2 where id = $1', [u, name]);
    }
    await q("update public.profiles set role = 'admin' where id = $1", [STAFF]);
    await q("update public.profiles set role = 'support' where id = $1", [HELPER]);
    for (const r of await q('select id, account_number from public.profiles')) account[r.id] = r.account_number;
  }, PGLITE_BOOT_TIMEOUT_MS);

  beforeEach(async () => {
    await db.exec(`truncate ${TABLES.map((t) => `public.${t}`).join(', ')}, public.user_action_rate_limits, public.deletion_requests, public.operator_messages,
      public.gallery_comment_notices, public.gallery_comments cascade;
      update public.profiles set private_messages_from = 'anyone', banned_at = null, disabled_at = null, deleted_at = null;`);
  });

  it('the file applies whole, and a second time', async () => {
    expect(failures.filter((f) => f.file.startsWith('263_'))).toEqual([]);
    const { readFileSync } = await import('node:fs');
    await db.exec(readFileSync('supabase/migrations/263_private_messages.sql', 'utf8'));
  });

  describe('the wall', () => {
    it('the five tables have row security, no policy and nothing granted to a browser\'s role', async () => {
      for (const t of TABLES) {
        const [r] = await q(`select relrowsecurity as on, (select count(*)::int from pg_policies where tablename = $1) as policies,
          has_table_privilege('anon', c.oid, 'select, insert, update, delete, truncate') as anon,
          has_table_privilege('authenticated', c.oid, 'select, insert, update, delete, truncate') as signed_in
          from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
        expect(r, t).toEqual({ on: true, policies: 0, anon: false, signed_in: false });
        await expect(as(ANN, `select * from public.${t}`), t).rejects.toThrow('permission denied');
      }
      await expect(as(ANN, "update public.profiles set private_messages_from = 'nobody' where id = $1", [ANN])).rejects.toThrow('permission denied');
      // nor is another person's choice read from the profiles
      expect(await as(ANN, 'select private_messages_from as s from public.profiles where id = any($1)', [[ANN, BEN]])).toEqual([{ s: 'anyone' }]);
    });

    it('a signed-in person has the calls and none of the helpers, a visitor neither', async () => {
      const may = async (role, f) => (await q("select has_function_privilege($1, ('public.' || $2)::regprocedure, 'execute') as y", [role, f]))[0].y;
      for (const f of CALLS) expect([f, await may('anon', f), await may('authenticated', f)]).toEqual([f, false, true]);
      for (const f of HELPERS) expect([f, await may('anon', f), await may('authenticated', f)]).toEqual([f, false, false]);
      for (const f of [...CALLS, ...HELPERS]) {
        const [d] = await q("select prosecdef, proconfig from pg_proc where oid = ('public.' || $1)::regprocedure", [f]);
        expect(d.proconfig, f).toEqual(['search_path=public, pg_temp']);
        if (CALLS.includes(f)) expect(d.prosecdef, f).toBe(true);
        expect(FUNCTION_CLASSES[f], f).toBeTruthy();
        expect(f in SIGNED_IN_ONLY, f).toBe(CALLS.includes(f));
      }
    });

    it('a call without a sign-in finds nothing, sends nothing and changes nothing', async () => {
      const { thread: t, message: m } = await send(ANN, { to: BEN });
      const before = await all();
      expect(await counts(null)).toEqual({ people: 0, site: 0, replies: 0 });
      for (const folder of ['inbox', 'sent', 'archive']) expect(await list(null, folder)).toEqual([]);
      expect(await thread(null, t)).toBeNull();
      expect(await find(null, account[BEN])).toEqual([]);
      expect(await code(send(null, { to: BEN }))).toBe('mail_off');
      expect(await state(null, 'person', [t], 'deleted')).toBe(0);
      expect(await code(block(null, t))).toBe('mail_gone');
      expect(await blocks(null)).toEqual([]);
      expect(await code(report(null, m))).toBe('mail_gone');
      expect(await as(null, 'select * from public.get_my_mail_settings()')).toEqual([]);
      expect(await turn(null, false)).toBe('nobody');
      expect(await turn(null, true)).toBe('nobody');
      expect(await exported(null)).toEqual({ who_can_write: null, blocked: [], conversations: [] });
      expect(await all()).toEqual(before);
    });

    it('a third person reaches no conversation, message, count or state of two others, by any call', async () => {
      const { thread: t, message: m } = await send(ANN, { to: BEN, subject: 'Between two', body: '<p>For Ben alone.</p>' });
      const { message: answer } = await send(BEN, { thread: t, body: '<p>For Ann alone.</p>' });
      await block(BEN, (await send(DAN, { to: BEN })).thread);
      const [{ id: bensBlock }] = await blocks(BEN);
      const site = await siteMessage(BEN);
      const before = await all();
      const receipts = await q('select * from public.operator_message_receipts');

      expect(await thread(CAT, t)).toBeNull();
      for (const folder of ['inbox', 'sent', 'archive']) expect(await list(CAT, folder)).toEqual([]);
      expect(await counts(CAT)).toEqual({ people: 0, site: 0, replies: 0 });
      for (const to of ['read', 'unread', 'archived', 'inbox', 'deleted']) {
        expect(await state(CAT, 'person', [t], to)).toBe(0);
        expect(await state(CAT, 'site', [site], to)).toBe(0);
      }
      expect(await code(send(CAT, { thread: t }))).toBe('mail_gone');
      for (const x of [m, answer]) {
        expect(await code(report(CAT, x))).toBe('mail_gone');
        expect(await code(send(CAT, { to: DAN, source: 'person', of: x }))).toBe('mail_forward');
      }
      expect(await code(send(CAT, { to: DAN, source: 'site', of: site }))).toBe('mail_forward');
      expect(await code(block(CAT, t))).toBe('mail_gone');
      await as(CAT, 'select public.unblock_person_in_mail($1)', [bensBlock]);
      expect(await blocks(CAT)).toEqual([]);
      expect(await exported(CAT)).toEqual({ who_can_write: 'anyone', blocked: [], conversations: [] });
      expect(await code(readReported(CAT, m))).toBe('Only admins can read reported messages');
      // the same answer as for a conversation that never was
      expect(await refusal(send(CAT, { thread: t }))).toEqual(await refusal(send(CAT, { thread: id(777) })));
      expect(await refusal(report(CAT, m))).toEqual(await refusal(report(CAT, id(777))));
      expect(await refusal(block(CAT, t))).toEqual(await refusal(block(CAT, id(777))));

      expect(await all()).toEqual(before);
      expect(await q('select * from public.operator_message_receipts')).toEqual(receipts);
      expect((await thread(ANN, t)).messages).toHaveLength(2); // and the two themselves do read it
    });
  });

  describe('the search', () => {
    it('finds by the exact account ID, without regard to case and to spaces around it, and says the public name alone', async () => {
      for (const written of [account[BEN], account[BEN].toLowerCase(), `  ${account[BEN]} \n`]) expect(await find(ANN, written)).toEqual([{ name: 'BenOfTheHill' }]);
      for (const near of [account[BEN].slice(0, -1), `${account[BEN]}2`, `%`, 'BenOfTheHil', 'BenOfTheHill_', 'Ben Of The Hill', 'B%', '_enOfTheHill', '', 'benofthehill@example.test', BEN]) expect(await find(ANN, near)).toEqual([]);
    });

    it('finds by the public name in any case of letters and with spaces around it, and says it in its true spelling', async () => {
      for (const written of ['BenOfTheHill', 'benofthehill', 'BENOFTHEHILL', ' \t benOfTheHill \n']) expect(await find(ANN, written)).toEqual([{ name: 'BenOfTheHill' }]);
      expect(await code(sendByName(ANN, '  BENofthehill '))).toBe('no refusal');
      expect(await list(ANN, 'sent')).toMatchObject([{ who: 'BenOfTheHill' }]);
    });

    it('each of the three choices, from both sides', async () => {
      const seen = async () => [(await find(ANN, 'BenOfTheHill')).length, (await find(ANN, account[BEN])).length, (await find(BEN, 'Ann_Writes')).length, (await find(BEN, account[ANN])).length];
      expect(await seen(), 'as every account begins').toEqual([1, 1, 1, 1]);
      expect(await from(BEN, 'id')).toBe('id');
      expect(await seen()).toEqual([0, 1, 1, 1]);
      expect([await code(sendByName(ANN, BEN)), await code(send(ANN, { to: BEN })), await code(sendByName(BEN, ANN))]).toEqual(['mail_not_found', 'no refusal', 'no refusal']);
      expect(await from(BEN, 'nobody')).toBe('nobody');
      expect(await seen()).toEqual([0, 0, 0, 0]);
      expect([await code(sendByName(CAT, BEN)), await code(send(CAT, { to: BEN })), await code(sendByName(BEN, CAT)), await code(send(BEN, { to: CAT }))])
        .toEqual(['mail_not_found', 'mail_not_found', 'mail_off', 'mail_off']);
      expect(await from(BEN, 'anyone')).toBe('anyone');
      expect(await seen()).toEqual([1, 1, 1, 1]);
      for (const wrong of [null, '', 'Anyone', 'true', 'none']) expect(await code(from(BEN, wrong))).toBe('mail_state');
    });

    it('answers letter for letter the same for every reason it finds nobody, and so does a send', async () => {
      const annToCat = (await send(ANN, { to: CAT })).thread;
      const danToAnn = (await send(DAN, { to: ANN })).thread;
      const nobody = 'SF-0000000';
      const asked = async (written) => {
        // the whole answer, its columns too, and the whole refusal
        await db.exec(`set test.uid = '${ANN}'; set role authenticated;`);
        const found = await db.query('select * from public.find_person_to_write($1)', [written]);
        await db.exec('reset role;');
        return JSON.stringify([found, await refusal(send(ANN, { to: written, subject: 'A question' }))]);
      };
      const none = await asked(nobody);
      expect(none).toContain('mail_not_found');
      expect(await asked('No_Such_Name')).toBe(none);
      const reasons = {
        'no ID at all': [null, async () => {}, ''],
        'my own': [ANN, async () => {}],
        'nobody may write': [BEN, () => turn(BEN, false)],
        'I blocked them': [DAN, () => block(ANN, danToAnn)],
        'they blocked me': [CAT, () => block(CAT, annToCat)],
        barred: [CROWD[0], () => q('update public.profiles set banned_at = now() where id = $1', [CROWD[0]])],
        disabled: [CROWD[1], () => q('update public.profiles set disabled_at = now() where id = $1', [CROWD[1]])],
        closed: [CROWD[2], () => close(CROWD[2])],
        'on its way out': [CROWD[3], () => q("insert into public.deletion_requests (user_id, status) values ($1, 'requested')", [CROWD[3]])],
        'being closed': [CROWD[4], () => q("insert into public.deletion_requests (user_id, status) values ($1, 'processing')", [CROWD[4]])],
      };
      for (const [reason, [who, make, written]] of Object.entries(reasons)) {
        await q("delete from public.user_action_rate_limits");
        for (const by of who && who !== ANN ? [account[who], NAME[who]] : []) expect(await find(ANN, by), `${reason}: found before`).toHaveLength(1);
        await make();
        for (const by of written === undefined ? [account[who], NAME[who], NAME[who].toUpperCase()] : [written]) expect(await asked(by), reason).toBe(none);
      }
      // and where only the account ID is taken, the name is no one's
      expect(await find(ANN, NAME[HELPER])).toHaveLength(1);
      await from(HELPER, 'id');
      expect(await asked(NAME[HELPER])).toBe(none);
      expect(await find(ANN, account[HELPER])).toHaveLength(1);
      // while my own choice is 'nobody' I find nobody, there or not
      await q("delete from public.user_action_rate_limits");
      expect(await find(ANN, account[CROWD[5]])).toHaveLength(1);
      await turn(ANN, false);
      const off = await asked(account[CROWD[5]]);
      expect(off).toBe(await asked(nobody));
      expect(off).toBe(await asked(NAME[CROWD[5]]));
      expect(JSON.parse(off)[0]).toEqual(JSON.parse(none)[0]);
    });

    it('is one query: the search and the send ask the same function', async () => {
      const [{ n }] = await q("select count(*)::int as n from pg_proc where pronamespace = 'public'::regnamespace and proname in ('find_person_to_write', 'send_private_message') and prosrc like '%public._mail_find(v_me, p\\_%'");
      expect(n).toBe(2);
      const [{ src }] = await q("select prosrc as src from pg_proc where proname = 'find_person_to_write'");
      expect(src.match(/account_number|profiles|private_blocks/g)).toBeNull();
      expect(src).toContain('_consume_action_rate_limit');
    });

    it('is closed after 30 in an hour', async () => {
      for (let i = 0; i < 30; i += 1) await find(ANN, account[BEN]);
      expect(await code(find(ANN, account[BEN]))).toBe('mail_limit_find');
      expect(await code(find(ANN, 'SF-0000000'))).toBe('mail_limit_find');
      expect(await find(BEN, account[ANN])).toHaveLength(1); // each has their own
    });
  });

  describe('writing and reading', () => {
    it('a conversation of two: the folders, the counts, the answer, oldest first', async () => {
      const { thread: t, message: first } = await send(ANN, { to: BEN, subject: '  A  question ', body: '<p>Is <b>this</b> &lt;yours&gt;?</p><p>Say so.</p>' });
      expect(await list(ANN)).toEqual([]);
      expect(await list(ANN, 'sent')).toMatchObject([{ key: `person:${t}`, source: 'person', id: t, who: 'BenOfTheHill', subject: 'A question', excerpt: 'Is this <yours>? Say so.', unread: false, archived: false }]);
      expect(await list(BEN)).toMatchObject([{ key: `person:${t}`, who: 'Ann_Writes', subject: 'A question', unread: true }]);
      expect([await counts(ANN), await counts(BEN)]).toEqual([{ people: 0, site: 0, replies: 0 }, { people: 1, site: 0, replies: 0 }]);
      await send(ANN, { thread: t, body: '<p>Still there?</p>' });
      expect((await counts(BEN)).people, 'a conversation counts once').toBe(1);
      expect(await state(BEN, 'person', [t], 'read')).toBe(1);
      expect(await state(BEN, 'person', [t], 'read')).toBe(0);
      expect((await counts(BEN)).people).toBe(0);
      expect(await state(BEN, 'person', [t], 'unread')).toBe(1);
      expect((await counts(BEN)).people).toBe(1);
      await state(BEN, 'person', [t], 'read');
      const answer = await send(BEN, { thread: t, body: '<p>Yes.</p>' });
      const seen = await thread(ANN, t);
      expect(seen).toMatchObject({ id: t, subject: 'A question', name: 'BenOfTheHill', can_write: true, blocked: false, archived: false });
      expect(seen.messages.map((m) => [m.id === first, m.mine, m.body])).toEqual([
        [true, true, '<p>Is <b>this</b> &lt;yours&gt;?</p><p>Say so.</p>'], [false, true, '<p>Still there?</p>'], [false, false, '<p>Yes.</p>']]);
      expect(Object.keys(seen.messages[0]).sort()).toEqual(['at', 'body', 'forwarded', 'id', 'mine', 'reported']);
      expect(await list(ANN)).toMatchObject([{ excerpt: 'Yes.', unread: true, at: answer.at }]);
      expect(await list(BEN, 'sent')).toMatchObject([{ excerpt: 'Yes.' }]);
    });

    it('the same key again gives the first answer and sends nothing, whatever else has changed', async () => {
      const first = await send(ANN, { to: BEN, k: id(42) });
      expect(await send(ANN, { to: BEN, k: id(42) })).toEqual(first);
      await turn(ANN, false);
      expect(await send(ANN, { to: CAT, body: '<p>Other words.</p>', k: id(42) })).toEqual(first);
      expect(await q('select 1 from public.private_messages')).toHaveLength(1);
      await turn(ANN, true);
      expect((await send(BEN, { to: ANN, k: id(42) })).message).not.toBe(first.message); // a key is its sender's own
    });

    it('one of p_to and p_thread, a key, and only the named folders, sources and states', async () => {
      const { thread: t } = await send(ANN, { to: BEN });
      for (const wrong of [{}, { to: BEN, thread: t }, { to: BEN, k: null }]) expect(await code(send(ANN, wrong))).toBe('mail_state');
      for (const args of [['outbox'], [null], ['inbox', 'people']]) expect(await code(list(ANN, ...args))).toBe('mail_state');
      for (const [s, ids, to] of [['people', [t], 'read'], ['person', [t], 'gone'], [null, [t], 'read'], ['person', [t], null], ['person', Array(101).fill(t), 'read']]) {
        expect(await code(state(ANN, s, ids, to))).toBe('mail_state');
      }
      expect(await state(ANN, 'person', null, 'read')).toBe(0);
    });

    it('the pages of a list hold every row once, through equal times', async () => {
      const made = [];
      for (const u of CROWD.slice(0, 5)) made.push((await send(u, { to: ANN })).thread);
      await siteMessage(ANN);
      await db.exec("update public.private_threads set created_at = '2026-01-01', last_at = '2026-01-01'; update public.private_messages set created_at = '2026-01-01';");
      const got = [];
      let last = {};
      for (let i = 0; i < 4; i += 1) {
        const page = await as(ANN, 'select *, at::text as cursor from public.list_my_mail($1, null, 2, $2::timestamptz, $3)', ['inbox', last.cursor ?? null, last.key ?? null]);
        got.push(...page.map((r) => r.key));
        last = page.at(-1) ?? last;
      }
      expect(got).toHaveLength(6);
      expect(new Set(got).size).toBe(6);
      expect(got.slice(1).sort()).toEqual(made.map((t) => `person:${t}`).sort());
    });

    it('closed to everyone: what stands stays readable, nobody writes to them and they write to nobody', async () => {
      const { thread: t } = await send(ANN, { to: BEN });
      expect(await as(BEN, 'select * from public.get_my_mail_settings()')).toEqual([{ messages_from: 'anyone', account_id: account[BEN], public_name: 'BenOfTheHill' }]);
      expect(await turn(BEN, false)).toBe('nobody');
      expect(await as(BEN, 'select * from public.get_my_mail_settings()')).toEqual([{ messages_from: 'nobody', account_id: account[BEN], public_name: 'BenOfTheHill' }]);
      expect((await thread(BEN, t))).toMatchObject({ can_write: false, messages: [{ mine: false }] });
      expect((await counts(BEN)).people).toBe(1);
      expect(await code(send(BEN, { thread: t }))).toBe('mail_off');
      expect(await code(send(BEN, { to: CAT }))).toBe('mail_off');
      expect(await code(send(ANN, { thread: t }))).toBe('mail_closed');
      expect((await thread(ANN, t)).can_write).toBe(false);
      await siteMessage(BEN); // the staff's still comes
      expect((await counts(BEN)).site).toBe(1);
      expect(await turn(BEN, true)).toBe('anyone');
      await send(ANN, { thread: t });
    });

    it('a conversation that stands goes on where only the account ID is taken, both ways', async () => {
      const { thread: t } = await sendByName(ANN, BEN);
      await from(BEN, 'id');
      await send(BEN, { thread: t });
      await from(ANN, 'id');
      await send(ANN, { thread: t });
      expect(await thread(ANN, t)).toMatchObject({ can_write: true });
      expect((await thread(BEN, t)).messages).toHaveLength(3);
    });

    it('a block closes both ways, never counts, is told to nobody, and is taken off by who set it alone', async () => {
      const { thread: t } = await send(ANN, { to: BEN });
      expect((await counts(BEN)).people).toBe(1);
      await block(BEN, t);
      await block(BEN, t);
      expect(await counts(BEN)).toEqual({ people: 0, site: 0, replies: 0 });
      expect(await list(BEN)).toMatchObject([{ unread: false }]);
      expect(await thread(BEN, t)).toMatchObject({ blocked: true, can_write: false });
      expect(await thread(ANN, t)).toMatchObject({ blocked: false, can_write: false });
      const shut = await refusal(send(ANN, { thread: t }));
      expect(shut.message).toBe('mail_closed');
      expect(await code(send(BEN, { thread: t }))).toBe('mail_closed');
      const mine = await blocks(BEN);
      expect(mine).toMatchObject([{ name: 'Ann_Writes' }]);
      expect(await blocks(ANN)).toEqual([]);
      await as(ANN, 'select public.unblock_person_in_mail($1)', [mine[0].id]);
      expect(await blocks(BEN)).toHaveLength(1);
      await as(BEN, 'select public.unblock_person_in_mail($1)', [mine[0].id]);
      expect(await blocks(BEN)).toEqual([]);
      expect((await counts(BEN)).people).toBe(1);
      // every reason a person gets nothing any more is one line
      await turn(BEN, false);
      expect(await refusal(send(ANN, { thread: t }))).toEqual(shut);
      await turn(BEN, true);
      for (const column of ['banned_at', 'disabled_at']) {
        await db.exec(`update public.profiles set ${column} = now() where id = '${BEN}'`);
        expect(await refusal(send(ANN, { thread: t })), column).toEqual(shut);
        expect(await code(send(BEN, { thread: t })), column).toBe('mail_off');
        expect(await turn(BEN, false), column).toBe('anyone'); // an account that is not active changes nothing
        await db.exec(`update public.profiles set ${column} = null where id = '${BEN}'`);
      }
      await q("insert into public.deletion_requests (user_id, status) values ($1, 'requested')", [BEN]);
      expect(await refusal(send(ANN, { thread: t }))).toEqual(shut);
      expect(await code(send(BEN, { thread: t }))).toBe('mail_off');
      await q("update public.deletion_requests set status = 'cancelled'");
      await send(ANN, { thread: t });
    });
  });

  describe('the limits', () => {
    it('10 new people in 24 hours; those written to before, and answers, go on', async () => {
      const old = (await send(ANN, { to: BEN })).thread;
      await db.exec("update public.private_messages set created_at = created_at - interval '25 hours'; update public.private_threads set created_at = created_at - interval '25 hours', last_at = last_at - interval '25 hours';");
      const toAnn = (await send(CROWD[13], { to: ANN })).thread;
      await send(ANN, { thread: toAnn });
      for (const u of CROWD.slice(0, 10)) await send(ANN, { to: u });
      expect(await code(send(ANN, { to: CROWD[10] }))).toBe('mail_limit_new');
      expect(await code(send(ANN, { to: 'SF-0000000' })), 'and tells nobody apart').toBe('mail_limit_new');
      await send(ANN, { to: BEN });
      await send(ANN, { to: CROWD[0] });
      await send(ANN, { thread: old });
      await send(ANN, { thread: toAnn });
      expect(await q('select 1 from public.private_threads')).toHaveLength(14);
      await send(CAT, { to: CROWD[10] });
      await db.exec("update public.private_messages m set created_at = m.created_at - interval '24 hours'; update public.private_threads set created_at = created_at - interval '24 hours', last_at = last_at - interval '24 hours';");
      await send(ANN, { to: CROWD[10] });
    });

    it('10 stay 10 when their conversations are deleted', async () => {
      for (const u of CROWD.slice(0, 10)) {
        const { thread: t } = await send(ANN, { to: u });
        await state(ANN, 'person', [t], 'deleted');
        await state(u, 'person', [t], 'deleted');
      }
      expect(await code(send(ANN, { to: CROWD[10] }))).toBe('mail_limit_new');
    });

    it('60 messages an hour', async () => {
      const { thread: t } = await send(ANN, { to: BEN });
      for (let i = 1; i < 60; i += 1) await send(ANN, { thread: t });
      expect(await code(send(ANN, { thread: t }))).toBe('mail_limit');
      expect(await code(send(ANN, { to: CAT }))).toBe('mail_limit');
      await send(BEN, { thread: t });
      expect((await thread(BEN, t)).messages).toHaveLength(61);
      await db.exec("update public.private_messages set created_at = created_at - interval '1 hour'");
      await send(ANN, { thread: t });
    });

    it('30 reports an hour', async () => {
      const { message: m } = await send(ANN, { to: BEN });
      for (let i = 0; i < 30; i += 1) await report(BEN, m);
      expect(await code(report(BEN, m))).toBe('mail_limit_report');
    });

    it('a send holds one lock of its sender, and both accounts, until its transaction ends', async () => {
      const t = (await send(ANN, { to: BEN })).thread;
      const held = () => q("select classid::text || ':' || objid::text as k from pg_locks where locktype = 'advisory' and granted order by 1");
      const sendIn = async (who) => {
        await db.exec('begin');
        try {
          await db.exec(`set local test.uid = '${who}'; set local role authenticated;`);
          await db.query('select * from public.send_private_message($1, $2, null, $3)', [id(9e6 + (key += 1)), '<p>Good day.</p>', t]);
          await db.exec('reset role');
          const locks = await held();
          // xmax: a row somebody holds a share lock on carries that transaction there
          const rows = await q("select count(*)::int as n from public.profiles where id = any($1) and xmax::text = (pg_current_xact_id()::xid)::text", [[ANN, BEN]]);
          return { locks, rows: rows[0].n };
        } finally {
          await db.exec('rollback');
        }
      };
      const [ann, again, ben] = [await sendIn(ANN), await sendIn(ANN), await sendIn(BEN)];
      expect(ann.locks).toHaveLength(1);
      expect(ann.rows).toBe(2);
      expect(again.locks).toEqual(ann.locks);
      expect(ben.locks).toHaveLength(1);
      expect(ben.locks).not.toEqual(ann.locks);
      expect(await held()).toEqual([]);
    });

    it('a forward and a report hold the accounts whose words they copy until their transaction ends', async () => {
      const { message: first } = await send(ANN, { to: BEN });
      const { thread: t } = await send(BEN, { to: CAT, source: 'person', of: first });
      const copy = (await thread(CAT, t)).messages[0].id;
      const holds = async (sql, params) => {
        await db.exec('begin');
        try {
          await db.exec(`set local test.uid = '${CAT}'; set local role authenticated;`);
          await db.query(sql, params);
          await db.exec('reset role');
          return (await q('select external_name as n from public.profiles where xmax::text = (pg_current_xact_id()::xid)::text order by 1')).map((r) => r.n);
        } finally {
          await db.exec('rollback');
        }
      };
      // Cat reads what Ben sent, with Ann's words in it
      expect(await holds('select * from public.send_private_message($1, $2, $3, null, $4, $5, $6)', [id(9e6 + (key += 1)), '<p>See.</p>', account[DAN], 'See', 'person', copy]))
        .toEqual(['Ann_Writes', 'BenOfTheHill', 'Cat_Watches', 'DanTheThird']);
      expect(await holds('select public.report_private_message($1, $2, $3)', [copy, 'spam', null])).toEqual(['Ann_Writes', 'BenOfTheHill', 'Cat_Watches']);
    });

    it('the choice and a block take their person\'s row before they read it, so that a closing under way is seen', async () => {
      for (const [name, then] of [['set_my_mail_from', 'update public.profiles'], ['block_person_in_mail', 'insert into public.private_blocks']]) {
        const [{ src }] = await q('select prosrc as src from pg_proc where proname = $1', [name]);
        expect(src.indexOf('for no key update'), name).toBeGreaterThan(0);
        expect(src.indexOf('for no key update'), name).toBeLessThan(src.indexOf(then));
      }
    });

    it('a sender\'s lock is taken before anything is counted or checked', async () => {
      const [{ src }] = await q("select prosrc as src from pg_proc where proname = 'send_private_message'");
      const places = ["pg_advisory_xact_lock(hashtextextended('private_mail:' || v_me::text, 0))", 'm.sender_key = p_key', '_mail_open(v_me)', "'mail_limit'", "'mail_limit_new'", 'p.id in (v_me, v_other)', '_mail_may_write(v_me, v_other)', 'insert into public.private_messages'].map((x) => src.indexOf(x));
      expect(places.every((p) => p > 0)).toBe(true);
      expect([...places].sort((a, b) => a - b)).toEqual(places);
      // a person who closes while a send to their account ID is under way is not found, as before it
      expect(src.slice(src.indexOf('p.id in (v_me, v_other)'))).toMatch(/if p_to is not null then raise exception 'mail_not_found'; end if;\s+raise exception 'mail_closed'/);
    });
  });

  describe('the words', () => {
    const ok = (body) => send(ANN, { to: BEN, body }).then(() => 'sent', (e) => e.message);

    it('the editor\'s bare tags pass and stand as given', async () => {
      const body = '<h3>One</h3><h4>Two</h4><p><b>a</b><strong>b</strong><i>c</i><em>d</em><u>e</u><br>f</p><ul><li>g</li></ul><ol><li>h</li></ol><blockquote>i &amp; j&nbsp;&lt;k&gt; &quot;l&quot; &#39;m&#39;</blockquote>';
      const { thread: t } = await send(ANN, { to: BEN, body });
      expect((await thread(BEN, t)).messages[0].body).toBe(body);
      expect((await list(BEN))[0].excerpt).toBe('One Two abcde f g h i & j <k> "l" \'m\'');
      expect(await ok('Plain words & nothing more')).toBe('sent');
    });

    it.each([
      ['an attribute', '<p class="x">a</p>'], ['an event', '<b onclick="x()">a</b>'], ['a link', '<a href="https://example.test">a</a>'], ['a picture', '<img src=x>'],
      ['a script', '<script>x</script>'], ['a tag made of what is left', '<scr<b>ipt>x</scr</b>ipt>'], ['a big letter', '<P>a</P>'], ['a space in a tag', '<p >a</p>'], ['a comment', '<!-- a -->b'],
      ['a lone <', 'a < b'], ['a lone >', 'a > b'], ['a reference that hides a letter', '&#102;air'], ['a reference by name', '&Tab;a'], ['a reference with no end', '&lt script'],
      ['nothing', ''], ['no body', null], ['blanks', ' \n\t '], ['blanks in tags', '<p>&nbsp;<br></p>'], ['unseen characters', '<p>\u200b\ufeff\u00a0</p>'],
      ['5,001 seen characters', 'ab cd'.repeat(1000) + '.'], ['20,001 with the tags', '<b></b>'.repeat(2857) + 'ab'],
    ])('%s is refused', async (_what, body) => {
      expect(await ok(body)).toBe('mail_body');
      expect(await q('select 1 from public.private_messages')).toEqual([]);
    });

    it('5,000 seen characters pass, a reference counting as one', async () => {
      expect(await ok(`<p>${'ab cd'.repeat(999)}&amp;&lt;xyz</p>`)).toBe('sent');
      expect(await ok(`<b></b>${'<i></i>'.repeat(2855)}abcdefghi`.slice(0, 20000))).toBe('sent');
    });

    it('the subject: 1 to 80 characters', async () => {
      const subject = (s) => send(ANN, { to: BEN, subject: s }).then(() => 'sent', (e) => e.message);
      for (const s of [null, '', '  \n ', 'x'.repeat(81)]) expect(await subject(s)).toBe('mail_subject');
      for (const s of ['x', 'x'.repeat(80), ` ${'x'.repeat(80)} `]) expect(await subject(s)).toBe('sent');
    });

    it('the civility guard of comments reads the subject and the words, through the tags', async () => {
      const [{ term }] = await q('select term from public.civility_terms order by length(term), term limit 1');
      expect(await ok(`<p>You ${term}.</p>`)).toBe('mail_words');
      expect(await ok(`<p>You ${term.slice(0, 2)}<b>${term.slice(2)}</b>.</p>`)).toBe('mail_words');
      expect(await code(send(ANN, { to: BEN, subject: term }))).toBe('mail_words');
    });
  });

  describe('archive and delete', () => {
    it('archived leaves the inbox and the count, and a new message brings it back to who it reaches', async () => {
      const { thread: t } = await send(ANN, { to: BEN });
      expect(await state(BEN, 'person', [t], 'archived')).toBe(1);
      expect(await state(BEN, 'person', [t], 'archived')).toBe(0);
      expect([await list(BEN), (await counts(BEN)).people]).toEqual([[], 0]);
      expect(await list(BEN, 'archive')).toMatchObject([{ id: t, archived: true }]);
      await state(ANN, 'person', [t], 'archived');
      expect(await list(ANN, 'sent')).toMatchObject([{ id: t, archived: true }]);
      await send(ANN, { thread: t, body: '<p>Again.</p>' });
      expect(await list(BEN)).toMatchObject([{ id: t, excerpt: 'Again.', archived: false }]);
      expect((await thread(ANN, t)).archived).toBe(true);
      expect(await state(ANN, 'person', [t], 'inbox')).toBe(1);
      expect(await list(ANN, 'archive')).toEqual([]);
    });

    it('delete takes one copy alone; once both have, the words are gone for good', async () => {
      const { thread: t, message: m } = await send(ANN, { to: BEN, subject: 'Two copies', body: '<p>First words.</p>' });
      await send(BEN, { thread: t, body: '<p>Second words.</p>' });
      expect(await state(ANN, 'person', [t], 'deleted')).toBe(1);
      expect(await state(ANN, 'person', [t], 'deleted')).toBe(0);
      expect(await thread(ANN, t)).toBeNull();
      for (const folder of ['inbox', 'sent', 'archive']) expect(await list(ANN, folder)).toEqual([]);
      expect((await counts(ANN)).people).toBe(0);
      expect(await code(send(ANN, { thread: t }))).toBe('mail_gone');
      expect(await code(send(ANN, { to: CAT, source: 'person', of: m }))).toBe('mail_forward');
      expect((await thread(BEN, t)).messages.map((x) => x.body)).toEqual(['<p>First words.</p>', '<p>Second words.</p>']);

      await send(BEN, { thread: t, body: '<p>Third words.</p>' });
      expect((await thread(ANN, t)).messages.map((x) => x.body), 'only what came after').toEqual(['<p>Third words.</p>']);
      expect((await exported(ANN)).conversations[0].messages).toHaveLength(1);
      await state(BEN, 'person', [t], 'deleted');
      const left = JSON.stringify(await q('select * from public.private_messages'));
      expect(left).toContain('Third words.');
      expect(left).not.toContain('First words.'); // anchored: the row that stays was found above
      expect(left).not.toContain('Second words.'); // anchored: the row that stays was found above
      await state(ANN, 'person', [t], 'deleted');
      expect(await q('select body, forward_body from public.private_messages where body is not null or forward_body is not null')).toEqual([]);
      expect(await q('select subject from public.private_threads')).toEqual([{ subject: null }]);
      expect([await thread(ANN, t), await thread(BEN, t)]).toEqual([null, null]);
    });

    it('a deleted account takes its conversations from both sides, its blocks, its reports, and its words out of every copy', async () => {
      const { thread: t, message: m } = await send(ANN, { to: BEN, subject: 'Anns subject', body: '<p>Anns words.</p>' });
      await send(BEN, { thread: t, body: '<p>Bens words.</p>' });
      const { thread: copy } = await send(BEN, { to: CAT, body: '<p>Look.</p>', source: 'person', of: m });
      const { thread: second, message: again } = await send(CAT, { to: DAN, body: '<p>Look here.</p>', source: 'person', of: (await thread(CAT, copy)).messages[0].id });
      await report(DAN, again);
      await report(BEN, m);
      const { thread: other } = await send(CAT, { to: ANN, subject: 'Cats subject' });
      await block(CAT, other);
      expect((await thread(DAN, second)).messages[0].forwarded).toMatchObject({ from: 'Ann_Writes', subject: null, body: '<p>Anns words.</p>' });

      await close(ANN);
      expect([await thread(BEN, t), await thread(CAT, other)]).toEqual([null, null]);
      expect(await blocks(CAT)).toEqual([]);
      for (const [who, x] of [[CAT, copy], [DAN, second]]) {
        const [message] = (await thread(who, x)).messages;
        expect(message.forwarded).toEqual({ gone: true });
        expect(message.body).toContain('Look');
      }
      expect((await readReported(STAFF, again)).forwarded).toEqual({ gone: true });
      expect(await code(readReported(STAFF, m))).toBe('Report not found');
      const left = JSON.stringify(await all());
      expect(left).toContain('Look here.');
      for (const gone of [ANN, 'Anns', 'Cats subject']) expect(left).not.toContain(gone); // anchored: the words that stay were found above
    });

    it('an account taken out of auth.users does the same by the foreign keys', async () => {
      const EVE = id(900);
      await q('insert into auth.users (id, email) values ($1, $2)', [EVE, 'eve@example.test']);
      [{ account_number: account[EVE] }] = await q('select account_number from public.profiles where id = $1', [EVE]);
      const { thread: t, message: m } = await send(EVE, { to: BEN, body: '<p>Eves words.</p>' });
      const { thread: copy } = await send(BEN, { to: CAT, body: '<p>Look.</p>', source: 'person', of: m });
      await report(BEN, m);
      await q('delete from auth.users where id = $1', [EVE]);
      expect(await thread(BEN, t)).toBeNull();
      expect((await thread(CAT, copy)).messages[0].forwarded).toEqual({ gone: true });
      const left = JSON.stringify(await all());
      expect(left).toContain('Look.');
      expect(left).not.toContain('Eves words.'); // anchored: the words that stay were found above
      expect(left).not.toContain(EVE); // anchored: the words that stay were found above
    });
  });

  describe('forwarding', () => {
    it('the server makes the copy and its writer\'s name; a copy of a copy keeps the first writer', async () => {
      const { message: m } = await send(ANN, { to: BEN, subject: 'The first', body: '<p>Mine <b>first</b>.</p>' });
      const { thread: t2, message: m2 } = await send(BEN, { to: CAT, body: '<p>See this.</p>', source: 'person', of: m });
      const inThread = (await thread(CAT, t2)).messages[0];
      expect(inThread).toMatchObject({ body: '<p>See this.</p>', forwarded: { from: 'Ann_Writes', subject: null, body: '<p>Mine <b>first</b>.</p>' } });
      expect(Object.keys(inThread.forwarded).sort()).toEqual(['at', 'body', 'from', 'subject']);
      const { thread: t3 } = await send(CAT, { to: DAN, source: 'person', of: m2 });
      expect((await thread(DAN, t3)).messages[0].forwarded).toEqual(inThread.forwarded);
      expect((await exported(DAN)).conversations[0].messages[0].forwarded).toEqual(inThread.forwarded);
    });

    it('the subject is its opener\'s: a forward of a person\'s message carries none, a report only where the reported person opened', async () => {
      const { thread: t, message: opened } = await send(ANN, { to: BEN, subject: 'Words of Ann' });
      const { message: answer } = await send(BEN, { thread: t, body: '<p>An answer.</p>' });
      const { message: later } = await send(ANN, { thread: t, body: '<p>Once more.</p>' });
      const subjectOf = async (from, of) => (await thread(DAN, (await send(from, { to: DAN, source: 'person', of })).thread)).messages[0].forwarded;
      for (const from of [ANN, BEN]) {
        expect(await subjectOf(from, opened)).toMatchObject({ from: 'Ann_Writes', subject: null });
        expect(await subjectOf(from, later)).toMatchObject({ from: 'Ann_Writes', subject: null, body: '<p>Once more.</p>' });
        expect(await subjectOf(from, answer)).toMatchObject({ from: 'BenOfTheHill', subject: null, body: '<p>An answer.</p>' });
      }
      await report(ANN, answer);
      await report(BEN, later);
      expect(await readReported(STAFF, answer)).toMatchObject({ subject: null, words: 'An answer.', writer: { name: 'BenOfTheHill' } });
      expect(await readReported(STAFF, later)).toMatchObject({ subject: 'Words of Ann', words: 'Once more.', writer: { name: 'Ann_Writes' } });
    });

    it('a message of the site to me, its words made safe; none that was to another, dismissed, or of no named source', async () => {
      const mine = await siteMessage(ANN);
      const { thread: t } = await send(ANN, { to: BEN, source: 'site', of: mine });
      expect((await thread(BEN, t)).messages[0].forwarded).toMatchObject({ from: 'SettlementForge', subject: 'A notice', body: '<p>Line one.<br>Two &lt; three &amp; four.</p>' });
      // and the copy of that copy keeps the site's subject
      const { thread: t2 } = await send(BEN, { to: CAT, subject: 'Of my own', source: 'person', of: (await thread(BEN, t)).messages[0].id });
      expect((await thread(CAT, t2)).messages[0].forwarded).toMatchObject({ from: 'SettlementForge', subject: 'A notice' });
      const his = await siteMessage(BEN);
      for (const wrong of [{ source: 'site', of: his }, { source: 'site', of: null }, { source: null, of: mine }, { source: 'reply', of: mine }, { source: 'person', of: mine }]) {
        expect(await code(send(ANN, { to: BEN, ...wrong }))).toBe('mail_forward');
      }
      await state(ANN, 'site', [mine], 'deleted');
      expect(await code(send(ANN, { to: BEN, source: 'site', of: mine }))).toBe('mail_forward');
    });
  });

  describe('the site\'s messages and the replies to comments', () => {
    it('the staff\'s messages: listed, counted, read, archived, brought back, dismissed', async () => {
      const m = await siteMessage(ANN);
      expect(await list(ANN)).toMatchObject([{ key: `site:${m}`, source: 'site', id: m, who: 'SettlementForge', subject: 'A notice', excerpt: 'Line one. Two < three & four.', unread: true, kind: 'direct', message_class: 'service' }]);
      expect(await counts(ANN)).toEqual({ people: 0, site: 1, replies: 0 });
      expect(await list(ANN, 'inbox', 'person')).toEqual([]);
      expect(await state(ANN, 'site', [m], 'read')).toBe(1);
      expect((await counts(ANN)).site).toBe(0);
      expect(await state(ANN, 'site', [m], 'unread')).toBe(1);
      expect(await state(ANN, 'site', [m], 'archived')).toBe(1);
      expect((await counts(ANN)).site).toBe(0);
      expect([await list(ANN), (await list(ANN, 'archive', 'site')).length, await list(ANN, 'sent')]).toEqual([[], 1, []]);
      expect(await state(ANN, 'site', [m], 'inbox')).toBe(1);
      expect(await state(ANN, 'site', [m], 'deleted')).toBe(1);
      expect([await list(ANN), await list(ANN, 'archive')]).toEqual([[], []]);
      expect(await q('select read_at is not null as r, dismissed_at is not null as d from public.operator_message_receipts')).toEqual([{ r: true, d: true }]);
    });

    it('a reply to a comment: as 221 lists it, own notices alone, none that the page no longer shows', async () => {
      const [{ id: town }] = await q(`insert into public.settlements (id, user_id, name, tier, is_public, public_slug, data) values (gen_random_uuid(), $1, 'Harrowmere', 'town', false, 'harrowmere-x1', '{}') returning id`, [CAT]);
      await db.exec('alter table public.settlements disable trigger user;');
      await q('update public.settlements set is_public = true where id = $1', [town]);
      await db.exec('alter table public.settlements enable trigger user;');
      const [{ id: comment }] = await as(ANN, 'select public.add_gallery_comment($1, $2) as id', [town, 'A fair town.']);
      const [{ id: reply }] = await as(BEN, 'select public.reply_gallery_comment($1, $2) as id', [comment, 'So it\n is.']);
      const [notice] = await as(ANN, 'select * from public.list_my_gallery_comment_notices()');
      expect(await list(ANN)).toMatchObject([{ key: `reply:${notice.id}`, source: 'reply', id: notice.id, who: notice.author_label, excerpt: 'So it is.', unread: true, kind: 'reply', settlement_slug: 'harrowmere-x1', settlement_name: notice.settlement_name, subject: notice.settlement_name }]);
      expect(await counts(ANN)).toEqual({ people: 0, site: 0, replies: 1 });
      expect(await counts(BEN)).toEqual({ people: 0, site: 0, replies: 0 });
      for (const to of ['read', 'archived', 'deleted']) expect(await state(BEN, 'reply', [notice.id], to)).toBe(0);
      expect(await state(ANN, 'reply', [notice.id], 'archived')).toBe(1);
      expect([(await counts(ANN)).replies, await list(ANN), (await list(ANN, 'archive')).length]).toEqual([0, [], 1]);
      expect(await state(ANN, 'reply', [notice.id], 'inbox')).toBe(1);
      expect(await state(ANN, 'reply', [notice.id], 'read')).toBe(1);
      expect(await state(ANN, 'reply', [notice.id], 'unread')).toBe(1);
      await q('update public.gallery_comments set hidden_at = now() where id = $1', [reply]);
      expect([(await counts(ANN)).replies, await list(ANN)]).toEqual([0, []]);
      expect(await state(ANN, 'reply', [notice.id], 'deleted')).toBe(1);
      expect(await q('select 1 from public.gallery_comment_notices')).toEqual([]);
    });
  });

  it('a reply by a person I blocked is neither listed nor counted for me; it is there again after an unblock', async () => {
    const [{ id: town }] = await q(`insert into public.settlements (id, user_id, name, tier, is_public, public_slug, data) values (gen_random_uuid(), $1, 'Harrowmere', 'town', false, 'harrowmere-x2', '{}') returning id`, [CAT]);
    await db.exec('alter table public.settlements disable trigger user;');
    await q('update public.settlements set is_public = true where id = $1', [town]);
    await db.exec('alter table public.settlements enable trigger user;');
    const [{ id: comment }] = await as(ANN, 'select public.add_gallery_comment($1, $2) as id', [town, 'A fair town.']);
    const [{ id: bens }] = await as(BEN, 'select public.reply_gallery_comment($1, $2) as id', [comment, 'So it is.']);
    await as(DAN, 'select public.reply_gallery_comment($1, $2) as id', [comment, 'I think so too.']);
    const { thread: t } = await send(BEN, { to: ANN });
    const repliesOf = async () => (await list(ANN, 'inbox', 'reply')).map((r) => r.excerpt).sort();
    expect([await repliesOf(), (await counts(ANN)).replies]).toEqual([['I think so too.', 'So it is.'], 2]);
    await block(ANN, t);
    expect([await repliesOf(), (await counts(ANN)).replies]).toEqual([['I think so too.'], 1]);
    expect(await q('select hidden_at, deleted_at from public.gallery_comments where id = $1', [bens])).toEqual([{ hidden_at: null, deleted_at: null }]);
    await unblock(ANN, (await blocks(ANN))[0].id);
    expect([await repliesOf(), (await counts(ANN)).replies]).toEqual([['I think so too.', 'So it is.'], 2]);
  });

  describe('a public name', () => {
    const wants = async (who, name) => code(as(who, 'select public.update_external_name($1) as n', [name]));
    const nameOf = async (who) => (await q('select external_name as n from public.profiles where id = $1', [who]))[0].n;

    it('nobody takes a name that passes for the site or its staff', async () => {
      for (const name of ['SettIementForge', 'Sett1ementForge', 'SettlernentForge', 'S3ttl3m3ntF0rg3', 'Settlement_Forge', 'SettlementForge_', 'SettlementForgeStaff', 'The_SettlementForge',
        'Staff_', 'Support1', '_Admin_', 'Moderator99', 'Settlement_7']) {
        expect(await wants(DAN, name), name).toBe('That name is reserved');
      }
      expect(await nameOf(DAN)).toBe('DanTheThird');
    });

    it('nobody takes a name in the form of an account ID, by any road; names that only hold the letters stand', async () => {
      const byServer = async (name) => {
        await db.exec('set role service_role;');
        try { return await code(db.query('update public.profiles set external_name = $2 where id = $1', [DAN, name])); } finally { await db.exec('reset role;'); }
      };
      for (const name of ID_LIKE_NAMES) expect([await wants(DAN, name), await byServer(name)], name).toEqual(['That name reads as an account ID', 'That name reads as an account ID']);
      expect(await nameOf(DAN)).toBe('DanTheThird');
      for (const name of [...OTHER_NAMES, 'DanTheThird']) expect(await wants(DAN, name), name).toBe('no refusal');
      const ids = await q('select public.gen_account_number() as n from generate_series(1, 200)'); // every ID the site gives reads as one
      expect((await q('select count(*)::int as c from unnest($1::text[]) as n where not public._reads_as_an_id(n)', [ids.map((r) => r.n.replace('-', '_'))]))[0].c).toBe(0);
    });

    it('a name that had the form before gets one the site gives, and no other name moves', async () => {
      const sql = readFileSync(join(process.cwd(), 'supabase/migrations/263_private_messages.sql'), 'utf8');
      const from = sql.indexOf('do $$', sql.indexOf('_reads_as_an_id(text) from public')); const mend = sql.slice(from, sql.indexOf('$$;', from) + 3);
      expect(mend).toMatch(/gen_external_name\(\)/); // anchored: the block is the file's own
      const others = () => q('select id, external_name from public.profiles where id <> $1 order by id', [DAN]);
      const before = await others();
      await db.exec('alter table public.profiles disable trigger user;');
      await q("update public.profiles set external_name = 'SF_7K2MQ9X' where id = $1", [DAN]);
      await db.exec('alter table public.profiles enable trigger user;');
      try {
        await db.exec(mend);
        expect(await nameOf(DAN)).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/);
        expect(await others()).toEqual(before);
      } finally {
        await q("update public.profiles set external_name = 'DanTheThird' where id = $1", [DAN]);
      }
    });

    it('other names stand, and every name the site itself gives', async () => {
      for (const name of ['QuietForge12', 'SettlementFox', 'StaffordGreen', 'Forge_Master', 'DanTheThird']) expect(await wants(DAN, name), name).toBe('no refusal');
      const [{ src }] = await q("select prosrc as src from pg_proc where proname = 'gen_external_name'");
      const [adjectives, nouns] = [...src.matchAll(/array\[([^\]]+)\]/g)].map((m) => [...m[1].matchAll(/'([^']+)'/g)].map((w) => w[1]));
      expect([adjectives.length, nouns.length]).toEqual([24, 24]);
      await db.exec('begin');
      try {
        const given = adjectives.flatMap((a) => nouns.map((n) => `${a}${n}`));
        for (const number of [100, 517, 999]) {
          await db.query(`do $do$ declare v text; begin
            foreach v in array '{${given.join(',')}}'::text[] loop update public.profiles set external_name = v || '${number}' where id = '${DAN}'; end loop; end $do$`);
        }
        expect(await nameOf(DAN)).toBe(`${given.at(-1)}999`);
      } finally {
        await db.exec('rollback');
      }
    });

    it('whoever holds a name keeps it, and the server\'s own role is asked the same', async () => {
      await db.exec('alter table public.profiles disable trigger user;');
      await q("update public.profiles set external_name = 'Support_1' where id = $1", [DAN]);
      await db.exec('alter table public.profiles enable trigger user;');
      try {
        await q('update public.profiles set external_name = external_name, avatar_url = null, updated_at = now() where id = $1', [DAN]);
        expect(await wants(DAN, 'Support_1')).toBe('no refusal');
        expect(await wants(DAN, 'Support_2')).toBe('That name is reserved');
        await db.exec('set role service_role;');
        const byServer = (name) => code(db.query('update public.profiles set external_name = $2 where id = $1', [DAN, name]));
        expect(await byServer('Support_2')).toBe('That name is reserved');
        expect(await byServer('DanTheThird')).toBe('no refusal');
      } finally {
        await db.exec('reset role;');
        await q("update public.profiles set external_name = 'DanTheThird' where id = $1", [DAN]);
      }
    });
  });

  describe('the wait of who found somebody by their public name', () => {
    const waits = async (who, t) => { const c = await thread(who, t); return [c.can_write, c.waits, c.by_name]; };

    it('takes one message, no second one and no second conversation, until the other person answers', async () => {
      const { thread: t } = await sendByName(ANN, BEN);
      expect([await waits(ANN, t), await waits(BEN, t)]).toEqual([[false, true, false], [true, false, true]]);
      expect(await code(send(ANN, { thread: t }))).toBe('mail_wait');
      expect(await code(sendByName(ANN, BEN))).toBe('mail_wait');
      expect(await code(sendByName(ANN, ' BENOFTHEHILL '))).toBe('mail_wait');
      expect(await q('select 1 from public.private_messages')).toHaveLength(1);
      await sendByName(ANN, CAT); // each person has their own
      await send(BEN, { thread: t, body: '<p>Yes.</p>' });
      expect([await waits(ANN, t), await waits(BEN, t)]).toEqual([[true, false, false], [true, false, false]]);
      for (let i = 0; i < 3; i += 1) await send(ANN, { thread: t });
      await sendByName(ANN, BEN);
      await sendByName(ANN, BEN);
    });

    it('writing by the account ID waits for nothing, before, beside and after it', async () => {
      const byId = (await send(ANN, { to: BEN })).thread;
      await send(ANN, { thread: byId });
      expect(await waits(ANN, byId)).toEqual([true, false, false]);
      expect(await waits(BEN, byId)).toEqual([true, false, false]);
      const byName = (await sendByName(ANN, BEN)).thread;
      expect(await code(send(ANN, { thread: byName }))).toBe('mail_wait');
      await send(ANN, { thread: byId });
      await send(ANN, { to: BEN });
      expect(await waits(ANN, byId)).toEqual([true, false, false]);
      expect(await waits(ANN, byName)).toEqual([false, true, false]);
    });

    it('an answer in another conversation ends it for good, and one that came first leaves none to begin', async () => {
      const { thread: t } = await sendByName(ANN, BEN);
      const other = (await send(BEN, { to: ANN })).thread;
      expect([await waits(ANN, t), await waits(BEN, t)]).toEqual([[true, false, false], [true, false, false]]);
      await send(ANN, { thread: t });
      for (const who of [ANN, BEN]) for (const x of [t, other]) await state(who, 'person', [x], 'deleted');
      await sendByName(ANN, BEN); // for good: also once what they wrote is deleted
      await sendByName(ANN, BEN);
      await sendByName(CAT, DAN);
      expect(await code(sendByName(CAT, DAN))).toBe('mail_wait');
      const back = (await sendByName(DAN, CAT)).thread; // who answers by a name does not wait either
      await send(DAN, { thread: back });
      await sendByName(CAT, DAN);
    });

    it('two sends at once: the second waits for the first by the lock of their sender, and is asked the wait after it', async () => {
      const [{ src }] = await q("select prosrc as src from pg_proc where proname = 'send_private_message'");
      const at = (words) => { const i = src.indexOf(words); expect(i, words).toBeGreaterThan(0); return i; };
      for (const asked of ['_mail_waits(v_me, v_other, v_thread)', '_mail_waits(v_me, p.id)']) expect(at(asked)).toBeGreaterThan(at('pg_advisory_xact_lock'));
      const first = await sendByName(ANN, BEN, { k: id(77) });
      expect(await sendByName(ANN, BEN, { k: id(77) }), 'the same key again is no second message').toEqual(first);
    });

    it('a deletion on either side, a block, a choice changed and an account barred change nothing of it, and the one who waits is told nothing', async () => {
      const { thread: t } = await sendByName(ANN, BEN);
      const told = async () => JSON.stringify([await thread(ANN, t), await list(ANN, 'sent'), await refusal(send(ANN, { thread: t })), await refusal(sendByName(ANN, BEN))]);
      const before = await told();
      expect(before).toContain('mail_wait');
      let theirs;
      for (const [what, change, back] of [
        ['a deletion', () => state(BEN, 'person', [t], 'deleted')],
        ['only by ID', () => from(BEN, 'id'), () => from(BEN, 'anyone')],
        ['no one', () => from(BEN, 'nobody'), () => from(BEN, 'anyone')],
        ['barred', () => q('update public.profiles set banned_at = now() where id = $1', [BEN]), () => q('update public.profiles set banned_at = null where id = $1', [BEN])],
        ['on its way out', () => q("insert into public.deletion_requests (user_id, status) values ($1, 'requested')", [BEN]), () => q('delete from public.deletion_requests')],
        ['a block', async () => { theirs = (await send(ANN, { to: BEN })).thread; await block(BEN, theirs); }, async () => unblock(BEN, (await blocks(BEN))[0].id)],
      ]) {
        await change();
        const now = await told();
        if (theirs) expect(JSON.parse(now).filter((_, i) => i !== 1), what).toEqual(JSON.parse(before).filter((_, i) => i !== 1)); // the sent folder holds the second one
        else expect(now, what).toBe(before);
        await back?.();
        expect(await code(send(ANN, { thread: t })), `${what}, taken back`).toBe('mail_wait');
      }
      await state(ANN, 'person', [t], 'deleted');
      expect(await thread(ANN, t)).toBeNull();
      expect(await code(sendByName(ANN, BEN)), 'also once both have deleted it').toBe('mail_wait');
    });

    it('10 new people a day counts both ways together', async () => {
      for (const [i, u] of CROWD.slice(0, 10).entries()) await (i % 2 ? send(ANN, { to: u }) : sendByName(ANN, u));
      expect([await code(sendByName(ANN, CROWD[10])), await code(send(ANN, { to: CROWD[10] })), await code(sendByName(ANN, 'No_Such_Name'))]).toEqual(Array(3).fill('mail_limit_new'));
      expect(await code(sendByName(ANN, CROWD[0])), 'who waits hears the wait').toBe('mail_wait');
    });

    it('it goes with a closed account, and nothing of it is left', async () => {
      await sendByName(ANN, BEN);
      await close(BEN);
      expect(await q('select 1 from public.private_threads')).toEqual([]);
      expect(await code(sendByName(ANN, BEN))).toBe('mail_not_found');
    });
  });

  describe('a person\'s page in the Gallery says whether they take messages', () => {
    const takes = async (who, name = 'BenOfTheHill') => {
      await db.exec(`set test.uid = '${who ?? ''}'; set role ${who ? 'authenticated' : 'anon'};`);
      try { return (await db.query('select public.list_gallery_by_maker_name($1) as r', [name])).rows[0].r; } finally { await db.exec("reset role; set test.uid = '';"); }
    };
    it('for each choice, an account on its way out and a closed one; and nothing of a block', async () => {
      for (const who of [ANN, null]) {
        for (const [choice, says] of [['anyone', true], ['id', false], ['nobody', false]]) {
          await from(BEN, choice);
          expect(await takes(who), choice).toEqual({ maker_name: 'BenOfTheHill', settlement_count: 0, takes_messages: says, settlements: [] });
        }
        await from(BEN, 'anyone');
        await q("insert into public.deletion_requests (user_id, status) values ($1, 'requested')", [BEN]);
        expect((await takes(who)).takes_messages).toBe(false);
        await q('delete from public.deletion_requests');
        await q('update public.profiles set banned_at = now() where id = $1', [BEN]);
        expect(await takes(who)).toBeNull();
        await q('update public.profiles set banned_at = null where id = $1', [BEN]);
      }
      const { thread: t } = await send(ANN, { to: BEN });
      const before = await takes(ANN);
      expect(before.takes_messages).toBe(true);
      await block(BEN, t);
      expect(await takes(ANN)).toEqual(before);
    });
  });

  describe('the same message sent many times', () => {
    const WORDS = '<p>Come and see my new shop, it opens on Friday.</p>';
    const flags = () => q('select automatic, automatic_count as n, status, reporter_id, reported_id, reason, body, subject, message_id, same_key from public.private_message_reports where automatic is not null order by created_at, id');
    const times = async (n, more = {}, from_ = ANN, to = BEN) => { let last; for (let i = 0; i < n; i += 1) last = await send(from_, { to, body: WORDS, ...more }); return last; };
    const toCrowd = async (n, body = () => WORDS, more = {}) => { let last; for (const u of CROWD.slice(0, n)) last = await sendByName(ANN, u, { body: body(u), ...more }); return last; };
    const age = (hours) => db.exec(`update public.private_messages set created_at = created_at - interval '${hours} hours'; update public.private_threads set created_at = created_at - interval '${hours} hours', last_at = last_at - interval '${hours} hours';`);
    const settle = async (m, to) => (await as(STAFF, 'select public.resolve_report_target($1, $2, $3) as n', ['message', m, to]))[0].n;
    const queue = () => as(STAFF, 'select * from public.list_open_report_targets()');

    it('to one person: none at two, a flag at three, and the count goes on', async () => {
      await times(2);
      expect(await flags()).toEqual([]);
      const third = await times(1, { subject: 'The third' });
      expect(await flags()).toMatchObject([{ automatic: 'one_person', n: 3, status: 'open', reporter_id: null, reported_id: ANN, reason: 'repeated_message', body: WORDS, subject: 'The third', message_id: third.message }]);
      await times(1);
      expect(await flags()).toMatchObject([{ n: 4, message_id: third.message }]);
    });

    it('to people who never answered: none at four, a flag at five, whichever way they were found', async () => {
      await toCrowd(3);
      await send(ANN, { to: CROWD[3], body: WORDS });
      expect(await flags()).toEqual([]);
      await send(ANN, { to: CROWD[4], body: WORDS });
      expect(await flags()).toMatchObject([{ automatic: 'many_people', n: 5 }]);
      await send(ANN, { to: CROWD[5], body: WORDS });
      expect(await flags()).toMatchObject([{ automatic: 'many_people', n: 6 }]);
    });

    it('people who have written to the sender, in any conversation, do not count', async () => {
      await send(CROWD[0], { to: ANN });
      await toCrowd(5);
      expect(await flags()).toEqual([]);
      const t = (await list(CROWD[1]))[0].id;
      await send(CROWD[1], { thread: t });
      await send(ANN, { to: CROWD[5], body: WORDS });
      expect(await flags(), 'six written to, two of them have answered').toEqual([]);
      await send(ANN, { to: CROWD[6], body: WORDS });
      expect(await flags()).toMatchObject([{ automatic: 'many_people', n: 5 }]);
    });

    it('capitals, spaces, punctuation, unseen signs, tags and the person\'s own name do not get around it', async () => {
      for (const body of ['<p>COME and see my new shop; it opens on Friday!!!</p>', '<h3>Come and see</h3><ul><li>my n\u200bew <b>sh</b>op...</li></ul>i t opens on fri\u00adday',
        '<p>Come and see my new shop, it\u00a0opens \u2014 on Friday \u2026</p>']) await send(ANN, { to: BEN, body });
      expect(await flags()).toMatchObject([{ automatic: 'one_person', n: 3 }]);
      await db.exec('truncate public.private_message_reports; truncate public.private_threads cascade;');
      await toCrowd(5, (u) => `<p>Dear ${CROWD.indexOf(u) % 2 ? NAME[u] : NAME[u].toLowerCase()}, come and see my new shop.</p>`);
      expect(await flags()).toMatchObject([{ automatic: 'many_people', n: 5 }]);
    });

    it('other words are other words, in every alphabet', async () => {
      for (const body of ['<p>Come and see my new shop, it opens on Monday.</p>', WORDS, '<p>Приходите посмотреть мою новую лавку в пятницу.</p>', '<p>Приходите посмотреть мою новую лавку в субботу.</p>']) await send(ANN, { to: BEN, body });
      expect(new Set((await q('select same_key from public.private_messages')).map((m) => m.same_key)).size).toBe(4);
      expect(await flags()).toEqual([]);
      await times(2, { body: '<p>ПРИХОДИТЕ посмотреть мою новую лавку: в пятницу!</p>' });
      expect(await flags()).toMatchObject([{ n: 3 }]);
    });

    it('a very short message does not count: 19 signs, and 20 do', async () => {
      await times(4, { body: '<p>Thanks!</p>' });
      await times(4, { body: '<p>abcde fghij, klmno pqrs!</p>' });
      await times(4, { body: `<p>abcde fghij klmno, ${NAME[BEN]}</p>` });
      expect(await flags()).toEqual([]);
      expect(await q('select 1 from public.private_messages where same_key is not null')).toEqual([]);
      await times(3, { body: '<p>abcde fghij, klmno pqrst!</p>' });
      expect(await flags()).toMatchObject([{ n: 3 }]);
    });

    it('a forwarded message counts with the words written over it', async () => {
      const { message: m } = await send(CAT, { to: ANN, body: '<p>A long tale of the river and its ferries.</p>' });
      for (let i = 0; i < 2; i += 1) await send(ANN, { to: BEN, body: '<p>See!</p>', source: 'person', of: m });
      await send(ANN, { to: BEN, body: '<p>Look!</p>', source: 'person', of: m });
      expect(await flags()).toEqual([]);
      await send(ANN, { to: BEN, body: '<p>See.</p>', source: 'person', of: m });
      expect(await flags()).toMatchObject([{ automatic: 'one_person', n: 3, body: '<p>See.</p>' }]);
      expect((await readReported(STAFF, (await flags())[0].message_id)).forwarded).toMatchObject({ from: 'Cat_Watches', body: 'A long tale of the river and its ferries.' });
      // the first writer's account closes: their words, and the key made of them, go from the messages
      await close(CAT);
      expect(await q('select 1 from public.private_messages where same_key is not null or forward_body is not null')).toEqual([]);
      expect((await readReported(STAFF, (await flags())[0].message_id)).forwarded).toEqual({ gone: true });
    });

    it('only the last 24 hours count, and each sender alone', async () => {
      await times(2);
      await age(24);
      await times(2);
      await times(2, {}, CAT);
      expect(await flags()).toEqual([]);
      await times(1);
      expect(await flags()).toMatchObject([{ n: 3, reported_id: ANN }]);
      await toCrowd(4);
      await age(24);
      await db.exec('truncate public.private_message_reports');
      await sendByName(ANN, CROWD[4], { body: WORDS });
      expect(await flags()).toEqual([]);
    });

    it('nothing is refused, nobody is blocked, and the sender is told nothing', async () => {
      const { thread: t } = await times(5);
      expect(await flags()).toHaveLength(1);
      const own = JSON.stringify([await thread(ANN, t), await list(ANN, 'sent'), await exported(ANN), await as(ANN, 'select * from public.get_my_mail_settings()')]);
      expect(own).toContain('Come and see');
      expect(own).not.toMatch(/automatic|repeated|same_key|"reported":true/); // anchored: the answers hold the words above
      expect((await thread(BEN, t)).messages[0].reported, 'nor is who it went to').toBe(false);
      expect(await q('select 1 from public.private_blocks')).toEqual([]);
      expect(await code(as(ANN, 'select public._flag_same_message($1)', [id(1)]))).toContain('permission denied');
      await report(BEN, (await thread(BEN, t)).messages[0].id, 'repeated_message');
      expect(await q('select reason from public.private_message_reports where automatic is null'), 'the reason is the automatic rows\' own').toEqual([{ reason: 'other' }]);
    });

    it('staff see the one copy, that it is automatic, its count and its time, and never to whom the others went', async () => {
      await toCrowd(5);
      const [{ message_id: m }] = await flags();
      expect(await queue()).toMatchObject([{ kind: 'message', target_id: m, label: 'Private message', report_count: 1, reasons: ['repeated_message'] }]);
      await db.exec('truncate public.audit_log cascade');
      const read = await readReported(STAFF, m);
      expect(read).toMatchObject({ id: m, subject: 'By your name', words: 'Come and see my new shop, it opens on Friday.', writer: { name: 'Ann_Writes', account_id: account[ANN] } });
      expect(read.reports).toEqual([{ automatic: 'many_people', count: 5, at: expect.any(String) }]);
      const said_ = JSON.stringify(read);
      for (const u of CROWD) expect(said_.includes(NAME[u]) || said_.includes(account[u])).toBe(false);
      expect(await q('select actor_id, target_user_id, action from public.audit_log')).toEqual([{ actor_id: STAFF, target_user_id: ANN, action: 'read_reported_message' }]);
      for (const who of [ANN, CROWD[0], HELPER, null]) expect(await code(readReported(who, m))).toBe('Only admins can read reported messages');
      // a person's report of the same message stands beside it, each as what it is
      await report(CROWD[4], m, 'spam', 'Again.');
      expect((await readReported(STAFF, m)).reports).toEqual([{ automatic: 'many_people', count: 5, at: expect.any(String) },
        expect.objectContaining({ name: 'Crowd_4', reason: 'spam', note: 'Again.', status: 'open' })]);
      expect(await queue()).toMatchObject([{ target_id: m, report_count: 2, reasons: ['repeated_message', 'spam'] }]);
    });

    it('a sender\'s automatic rows stand in a line of their own in the queue, not in the line of what they reported', async () => {
      const mine = [];
      for (let i = 0; i < 3; i += 1) mine.push((await send(BEN, { to: ANN, body: `<p>Note ${i}</p>` })).message);
      for (const m of mine) await report(ANN, m);
      await times(3);
      const [{ message_id: flagged }] = await flags();
      await db.exec("update public.private_message_reports set created_at = '2026-01-01'::timestamptz + (case when automatic is null then interval '0' else interval '1 day' end)");
      const order = (await queue()).map((x) => x.target_id);
      expect(order).toHaveLength(4);
      expect(order.indexOf(flagged), 'the first of its line, so before anyone\'s second').toBeLessThan(2);
    });

    it('dismissed: the copy goes, the key, the count and the times stay, and the same words are not flagged again', async () => {
      await times(3);
      const [{ message_id: m, same_key: k }] = await flags();
      await report(BEN, m, 'spam');
      expect(await settle(m, 'dismissed')).toBe(2);
      const [row] = await q('select * from public.private_message_reports where automatic is not null');
      expect(row).toMatchObject({ message_id: null, subject: null, body: null, forward_kind: null, forward_body: null, note: '', same_key: k, automatic: 'one_person', automatic_count: 3, status: 'dismissed' });
      expect(row.sent_at && row.created_at && row.updated_at).toBeTruthy();
      expect(await q('select body, status from public.private_message_reports where automatic is null'), 'a person\'s report keeps its copy').toEqual([{ body: WORDS, status: 'dismissed' }]);
      await times(2);
      await toCrowd(5);
      expect(await flags()).toMatchObject([{ status: 'dismissed', n: 3 }]);
      expect(await queue()).toEqual([]);
      await times(3, { body: '<p>Other words, of which there are enough to count.</p>' });
      expect((await flags()).map((f) => f.status)).toEqual(['dismissed', 'open']);
    });

    it('resolved: the row stays as it is, and the next hit opens a new one', async () => {
      await times(3);
      const [{ message_id: m }] = await flags();
      expect(await settle(m, 'resolved')).toBe(1);
      expect(await flags()).toMatchObject([{ status: 'resolved', message_id: m, body: WORDS }]);
      const next = await times(1);
      expect(await flags()).toMatchObject([{ status: 'resolved', n: 3 }, { status: 'open', n: 4, message_id: next.message }]);
      await times(1);
      expect((await flags()).map((f) => f.n)).toEqual([3, 5]);
    });

    it('the key goes with the words when both have deleted them, and what is gone counts no more', async () => {
      const { thread: t } = await times(1);
      await state(ANN, 'person', [t], 'deleted');
      expect(await q('select same_key is null as gone from public.private_messages')).toEqual([{ gone: false }]);
      await state(BEN, 'person', [t], 'deleted');
      expect(await q('select same_key, body from public.private_messages')).toEqual([{ same_key: null, body: null }]);
      await times(2);
      expect(await flags()).toEqual([]);
    });

    it('a closed account takes its flags with it, and a table holds no row that is half a report and half a flag', async () => {
      await times(3);
      await times(3, {}, CAT);
      await close(ANN);
      expect((await flags()).map((f) => f.reported_id)).toEqual([CAT]);
      for (const set of ['automatic = null', `reporter_id = '${BEN}'`, "reason = 'spam'", 'automatic_count = null', 'same_key = null', 'body = null', 'message_id = null']) {
        await expect(q(`update public.private_message_reports set ${set}`), set).rejects.toThrow('private_message_reports_shape');
      }
    });
  });

  describe('the staff', () => {
    it('a report: of a message to me, once a person and message, with the reasons of a comment\'s report', async () => {
      const { thread: t, message: m } = await send(ANN, { to: BEN });
      const { message: mine } = await send(BEN, { thread: t });
      expect(await code(report(BEN, mine))).toBe('mail_gone');
      await report(BEN, m, 'unsafe_content', '  Look at this. ');
      expect((await thread(BEN, t)).messages.map((x) => x.reported)).toEqual([true, false]);
      expect((await thread(ANN, t)).messages.map((x) => x.reported), 'its writer is not told').toEqual([false, false]);
      await report(BEN, m, 'words of my own', 'x'.repeat(3000));
      expect(await q('select reason, length(note) as n, status from public.private_message_reports')).toEqual([{ reason: 'other', n: 2000, status: 'open' }]);
    });

    it('staff read a reported message alone, by one function that writes the audit, and nobody else does', async () => {
      const { thread: t, message: m } = await send(ANN, { to: BEN, subject: 'The subject', body: '<p>Bad <b>words</b>.</p><p>And more.</p>' });
      const { message: other } = await send(ANN, { thread: t, body: '<p>Unreported words.</p>' });
      await report(BEN, m, 'spam', 'Please look.');
      await db.exec('truncate public.audit_log cascade');

      const queue = await as(STAFF, 'select * from public.list_open_report_targets()');
      expect(queue).toMatchObject([{ kind: 'message', target_id: m, label: 'Private message', is_public: false, report_count: 1, reasons: ['spam'] }]);
      expect(await readReported(STAFF, m)).toMatchObject({
        id: m, subject: 'The subject', words: 'Bad words.\nAnd more.', forwarded: null, writer: { name: 'Ann_Writes', account_id: account[ANN] },
        reports: [{ name: 'BenOfTheHill', account_id: account[BEN], reason: 'spam', note: 'Please look.', status: 'open' }],
      });
      expect(await q('select actor_id, target_user_id, action, target_type, target_id from public.audit_log')).toEqual([
        { actor_id: STAFF, target_user_id: ANN, action: 'read_reported_message', target_type: 'message', target_id: m }]);
      expect(JSON.stringify(await q('select * from public.audit_log'))).not.toContain('Bad'); // anchored: the row stands above

      expect(await code(readReported(STAFF, other))).toBe('Report not found');
      expect(await thread(STAFF, t)).toBeNull();
      for (const who of [ANN, BEN, HELPER, null]) {
        expect(await code(readReported(who, m))).toBe('Only admins can read reported messages');
        expect(await as(who, 'select * from public.list_open_report_targets()')).toEqual([]);
      }

      // the words reported stand when both have deleted the conversation
      for (const who of [ANN, BEN]) await state(who, 'person', [t], 'deleted');
      expect((await readReported(STAFF, m)).words).toBe('Bad words.\nAnd more.');
      expect((await as(STAFF, "select public.resolve_report_target('message', $1, 'resolved', '') as n", [m]))[0].n).toBe(1);
      expect(await as(STAFF, 'select * from public.list_open_report_targets()')).toEqual([]);
      expect(await code(as(BEN, "select public.resolve_report_target('message', $1)", [m]))).toBe('Only admins can resolve reports');
    });
  });

  it('one\'s own data: who can write, the names blocked, the conversations as one sees them', async () => {
    const { thread: t } = await send(ANN, { to: BEN, subject: 'Kept' });
    await send(BEN, { thread: t, body: '<p>Yes.</p>' });
    await block(ANN, t);
    const e = await exported(ANN);
    expect(e).toMatchObject({ who_can_write: 'anyone', blocked: [{ name: 'BenOfTheHill' }], conversations: [{ id: t, subject: 'Kept', name: 'BenOfTheHill', archived: false, messages: [{ mine: true }, { mine: false, body: '<p>Yes.</p>' }] }] });
    expect(Object.keys(e.blocked[0]).sort()).toEqual(['at', 'name']);
  });

  it('no answer and no error of all the calls above held the uuid of an account or an e-mail address', () => {
    expect(said.length).toBeGreaterThan(400);
    const everything = said.join('\n');
    expect(everything).toContain('Ann_Writes');
    expect(everything).toContain('mail_not_found');
    for (const [name, u] of Object.entries(PEOPLE)) {
      expect(everything.includes(u), `the uuid of ${name}`).toBe(false);
      expect(everything.includes(`${name.toLowerCase()}@example.test`), `the address of ${name}`).toBe(false);
    }
  });
});
