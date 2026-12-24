/**
 * tests/security/sendingPause.pglite.test.js: migration 263 on the whole chain, called as the browser calls it (role authenticated).
 * THE PAUSE: the same private message three times to one person or to five who never answered, or the same comment three times under
 * settlements of others, within a day, opens a ticket in the sender's own name and pauses that kind of sending until the ticket's first
 * Resolved or Closed. The copy of the words stands in the ticket while the pause lasts and no longer. A ticket's thread begins with its
 * own opening words, for every ticket.
 * PGlite holds one session: two sends at the same time are guarded here by the lock a send holds to its transaction's end.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const id = (n) => `c1c1c1c1-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ANN, BEN, CAT, STAFF, HELPER] = [1, 2, 3, 4, 5].map(id);
const CROWD = Array.from({ length: 9 }, (_, i) => id(100 + i));
const PEOPLE = { Ann_Writes: ANN, BenOfTheHill: BEN, Cat_Watches: CAT, Staff_One: STAFF, Helper_One: HELPER, ...Object.fromEntries(CROWD.map((u, i) => [`Crowd_${i}`, u])) };
const NAME = Object.fromEntries(Object.entries(PEOPLE).map(([name, u]) => [u, name]));
const [TOWN, SECOND_TOWN, ANNS_TOWN] = [901, 902, 903].map(id);

const WORDS = '<p>Come and see my new shop, it opens on Friday.</p>';
const PLAIN = 'Come and see my new shop, it opens on Friday.';
const COMMENT = 'Come and see my new shop, it opens on Friday.';
const REASON = 'If there was a good reason, reply here.';
const STILL = "You cannot send private messages until Support resolves this ticket. You still receive messages and can read all of them.";
const HIDDEN = "Those comments are hidden, and you cannot write new ones, until Support resolves this ticket.";
const toOne = (n, copy) => `An automatic check found the same private message sent to one person ${n} times within a day.\n\n${STILL}\n\n${REASON}\n\n${copy}`;
const toMany = (n, copy) => `An automatic check found the same private message sent to ${n} people who had not answered you, within a day.\n\n${STILL}\n\n${REASON}\n\n${copy}`;
const ofComments = (n, copy) => `An automatic check found the same comment posted ${n} times within a day.\n\n${HIDDEN}\n\n${REASON}\n\n${copy}`;
const GONE = 'The copy of the message has been deleted.';

describe('263: the pause after the same words many times', () => {
  let db;
  let key = 0;
  const account = {};
  const q = async (sql, params = []) => (await db.query(sql, params)).rows;
  const as = async (who, sql, params = []) => {
    await db.exec(`set test.uid = '${who ?? ''}'; set role authenticated;`);
    try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role; set test.uid = '';"); }
  };
  const code = (promise) => promise.then(() => 'no refusal', (e) => e.message);
  const nextKey = () => id(9e6 + (key += 1));

  const send = async (from, to, { body = WORDS, thread = null, byName = false, source = null, of = null, k = nextKey() } = {}) =>
    (await as(from, 'select * from public.send_private_message($1, $2, $3, $4, $5, $6, $7)', [k, body, thread ? null : byName ? NAME[to] : account[to], thread, thread ? null : 'A question', source, of]))[0];
  const times = async (n, more = {}, from = ANN, to = BEN) => { let last; for (let i = 0; i < n; i += 1) last = await send(from, to, more); return last; };
  const crowd = async (n, more = {}, first = 0) => { let last; for (const u of CROWD.slice(first, first + n)) last = await send(ANN, u, more); return last; };
  const comment = async (who, body = COMMENT, town = TOWN) => (await as(who, 'select public.add_gallery_comment($1, $2) as id', [town, body]))[0].id;
  const reply = async (who, to, body = COMMENT) => (await as(who, 'select public.reply_gallery_comment($1, $2) as id', [to, body]))[0].id;
  const comments = async (n, more, who = ANN) => { const ids = []; for (let i = 0; i < n; i += 1) ids.push(await comment(who, more, i % 2 ? SECOND_TOWN : TOWN)); return ids; };
  const shown = async (ids) => (await q('select id from public.gallery_comments where hidden_at is null and deleted_at is null and id = any($1)', [ids])).map((r) => r.id).sort();
  const settings = async (who) => (await as(who, 'select * from public.get_my_mail_settings()'))[0];
  const paused = async (who) => (await settings(who)).paused;

  const pauses = () => q('select user_id, kind, how, count, ended_at is null as open from public.sending_pauses order by started_at');
  const tickets = () => q('select id, user_id, ticket_number, email, subject, message, status, category, priority, metadata from public.support_messages order by created_at, ticket_number');
  const server = async (sql, params) => { await db.exec('set role service_role'); try { return (await db.query(sql, params)).rows; } finally { await db.exec('reset role'); } };
  const status = (ticket, to, by = HELPER) => server('select public.set_ticket_status($1, $2, $3)', [by, ticket, to]);
  const answer = (who, ticket, body = 'It was for my friends.') => server('select public.post_ticket_reply($1, $2, $3)', [who, ticket, body]);
  const threadOf = (who, ticket) => as(who, 'select * from public.list_ticket_thread($1)', [ticket]);
  const ageMessages = (h) => db.exec(`update public.private_messages set created_at = created_at - interval '${h} hours'; update public.private_threads set created_at = created_at - interval '${h} hours', last_at = last_at - interval '${h} hours';`);
  const clearRates = () => db.exec('truncate public.user_action_rate_limits');

  beforeAll(async () => {
    ({ db } = await bootHostedChain({ upTo: 263 }));
    for (const [name, u] of Object.entries(PEOPLE)) {
      await q('insert into auth.users (id, email) values ($1, $2)', [u, `${name.toLowerCase()}@example.test`]);
      await q('update public.profiles set external_name = $2 where id = $1', [u, name]);
    }
    await q("update public.profiles set role = 'admin' where id = $1", [STAFF]);
    await q("update public.profiles set role = 'support' where id = $1", [HELPER]);
    for (const r of await q('select id, account_number from public.profiles')) account[r.id] = r.account_number;
    await db.exec('alter table public.settlements disable trigger user;');
    for (const [town, maker, slug] of [[TOWN, CAT, 'p1'], [SECOND_TOWN, BEN, 'p2'], [ANNS_TOWN, ANN, 'p3']]) {
      await q("insert into public.settlements (id, user_id, name, tier, is_public, public_slug, data) values ($1, $2, 'Harrowmere', 'town', true, $3, '{}')", [town, maker, `harrowmere-${slug}`]);
    }
    await db.exec('alter table public.settlements enable trigger user;');
  }, PGLITE_BOOT_TIMEOUT_MS);

  beforeEach(async () => {
    await db.exec(`truncate public.private_threads, public.private_message_reports, public.private_blocks, public.sending_pauses, public.support_messages,
      public.gallery_comments, public.user_action_rate_limits, public.deletion_requests, public.operator_messages cascade;
      update public.profiles set private_messages_from = 'anyone', banned_at = null, disabled_at = null, deleted_at = null;`);
  });

  describe('it starts', () => {
    it('to one person: nothing at two, a pause at three, and that message is delivered', async () => {
      expect((await times(2)).paused).toBeNull();
      expect([await pauses(), await tickets()]).toEqual([[], []]);
      const k = nextKey();
      const third = await send(ANN, BEN, { k });
      const [t] = await tickets();
      expect(third).toMatchObject({ paused: t.ticket_number });
      expect(await pauses()).toEqual([{ user_id: ANN, kind: 'messages', how: 'one_person', count: 3, open: true }]);
      expect((await as(BEN, 'select * from public.get_my_mail_counts()'))[0].people).toBe(3);
      expect(await send(ANN, BEN, { k }), 'the same key again: the same answer, no refusal').toEqual(third);
      expect([await paused(ANN), await paused(BEN)]).toEqual([t.ticket_number, null]);
      expect((await as(ANN, 'select public.get_my_mail_export() as e'))[0].e.paused).toBe(t.ticket_number);
    });

    it('to people who never answered: nothing at four, a pause at five, whichever way they were found', async () => {
      await crowd(3, { byName: true });
      await crowd(1, {}, 3);
      expect(await pauses()).toEqual([]);
      await crowd(1, {}, 4);
      expect(await pauses()).toMatchObject([{ how: 'many_people', count: 5, open: true }]);
      expect((await tickets())[0].message).toBe(toMany(5, `The message:\n${PLAIN}`));
    });

    it('people who have answered do not count, in whichever conversation they did', async () => {
      await send(CROWD[0], ANN, { body: '<p>Hello.</p>' });
      await crowd(5);
      expect(await pauses()).toEqual([]);
      await crowd(1, {}, 5);
      expect(await pauses()).toMatchObject([{ how: 'many_people', count: 5 }]);
    });

    it('capitals, spaces, punctuation, unseen signs, tags, @names and the person\'s own name do not get around it', async () => {
      for (const body of ['<p>COME and see my new shop; it opens on Friday!!!</p>', '<h3>Come and see</h3><ul><li>my n\u200bew <b>sh</b>op...</li></ul>i t opens on fri\u00adday',
        '<p>Come and see my new shop, @Cat_Watches, it\u00a0opens \u2014 on Friday \u2026</p>']) await send(ANN, BEN, { body });
      expect(await pauses()).toMatchObject([{ how: 'one_person', count: 3 }]);
      for (const [i, u] of CROWD.slice(0, 5).entries()) await send(CAT, u, { body: `<p>Dear ${i % 2 ? NAME[u] : NAME[u].toLowerCase()}, come and see my new shop.</p>` });
      expect((await pauses())[1]).toMatchObject({ user_id: CAT, how: 'many_people', count: 5 });
    });

    it('short words do not count, 19 signs, and 20 do; nor do other words, in any alphabet', async () => {
      for (const body of ['<p>Thanks!</p>', '<p>abcde fghij, klmno pqrs!</p>', `<p>abcde fghij klmno, ${NAME[BEN]}</p>`]) await times(3, { body });
      for (const body of ['<p>Come and see my new shop, it opens on Monday.</p>', WORDS, '<p>Приходите посмотреть мою новую лавку в пятницу.</p>', '<p>Приходите посмотреть мою новую лавку в субботу.</p>']) await send(ANN, BEN, { body });
      expect(await pauses()).toEqual([]);
      await times(2, { body: '<p>ПРИХОДИТЕ посмотреть мою новую лавку: в пятницу!</p>' });
      expect(await pauses()).toMatchObject([{ count: 3 }]);
      await times(3, { body: '<p>abcde fghij, klmno pqrst!</p>' }, CAT);
      expect(await pauses()).toHaveLength(2);
    });

    it('a forward counts with the words written over it, and both stand in the ticket, plain', async () => {
      const { message: m } = await send(CAT, ANN, { body: '<p>A long tale of the <b>river</b></p><p>and its ferries.</p>' });
      for (const body of ['<p>See!</p>', '<p>Look!</p>', '<p>See!</p>']) await send(ANN, BEN, { body, source: 'person', of: m });
      expect(await pauses()).toEqual([]);
      await send(ANN, BEN, { body: '<p>See.</p>', source: 'person', of: m });
      expect((await tickets())[0].message).toBe(toOne(3, 'The message:\nSee.\n\nForwarded:\nA long tale of the river\nand its ferries.'));
    });

    it('only the last 24 hours count, and each sender alone', async () => {
      await times(2);
      await ageMessages(24);
      await times(2);
      await times(2, {}, CAT);
      expect(await pauses()).toEqual([]);
      await times(1);
      expect(await pauses()).toMatchObject([{ user_id: ANN, count: 3 }]);
    });

    it('what both have deleted counts no more', async () => {
      const { thread } = await times(1);
      for (const who of [ANN, BEN]) await as(who, "select public.set_my_mail_state('person', $1, 'deleted')", [[thread]]);
      expect(await q('select same_key, body from public.private_messages')).toEqual([{ same_key: null, body: null }]);
      await times(2);
      expect(await pauses()).toEqual([]);
    });

    it('two sends at once: the sender\'s lock is held to the end of the first, so one ticket opens; a comment holds one of its own', async () => {
      const locks = async (work) => {
        await db.exec('begin');
        try {
          await work();
          return (await q("select count(*)::int as n from pg_locks where locktype = 'advisory' and granted"))[0].n;
        } finally { await db.exec('rollback'); }
      };
      await times(2);
      expect(await locks(() => send(ANN, BEN))).toBe(1);
      expect(await locks(() => comment(ANN))).toBeGreaterThanOrEqual(1);
      for (const f of ['send_private_message', 'add_gallery_comment', 'reply_gallery_comment']) {
        const [{ src }] = await q('select prosrc as src from pg_proc where proname = $1', [f]);
        expect(src.indexOf('pg_advisory_xact_lock'), f).toBeGreaterThan(0);
        expect(src.indexOf('pg_advisory_xact_lock'), f).toBeLessThan(src.indexOf('_sending_pause'));
      }
      await expect(q("insert into public.sending_pauses (user_id, kind, ticket_id, how, count, started_at) select $1, 'messages', m.id, 'one_person', 3, now() from public.support_messages m", [ANN])).resolves.toEqual([]);
      await times(1);
      const second = (await q("insert into public.support_messages (user_id, email, subject, message) values ($1, 'x', 'x', 'x') returning id", [ANN]))[0].id;
      await expect(q("insert into public.sending_pauses (user_id, kind, ticket_id, how, count, started_at) values ($1, 'messages', $2, 'one_person', 3, now())", [ANN, second])).rejects.toThrow('sending_pauses_one_open_idx');
    });
  });

  describe('while it lasts', () => {
    it('a message, an answer and a forward are refused with mail_paused, and all else works', async () => {
      const { thread: bens, message: theirs } = await send(BEN, ANN, { body: '<p>Hello there.</p>' });
      const { thread } = await times(3);
      expect(await code(send(ANN, CAT, { body: '<p>Other words.</p>' }))).toBe('mail_paused');
      expect(await code(send(ANN, null, { thread: bens, body: '<p>Yes.</p>' }))).toBe('mail_paused');
      expect(await code(send(ANN, CAT, { source: 'person', of: theirs }))).toBe('mail_paused');
      // found and written to as before
      expect(await as(CAT, 'select * from public.find_person_to_write($1)', [NAME[ANN]])).toEqual([{ name: 'Ann_Writes' }]);
      expect((await as(CAT, 'select public.list_gallery_by_maker_name($1) as p', [NAME[ANN]]))[0].p.takes_messages).toBe(true);
      const { message } = await send(CAT, ANN, { body: '<p>A word to you.</p>' });
      expect((await as(ANN, 'select public.get_my_mail_thread($1) as t', [bens]))[0].t).toMatchObject({ can_write: true });
      expect(await as(ANN, 'select * from public.find_person_to_write($1)', [account[CAT]])).toEqual([{ name: 'Cat_Watches' }]);
      for (const to of ['read', 'archived', 'inbox', 'deleted']) expect((await as(ANN, "select public.set_my_mail_state('person', $1, $2) as n", [[bens], to]))[0].n, to).toBe(1);
      await as(ANN, "select public.report_private_message($1, 'spam', null)", [message]);
      await as(ANN, 'select public.block_person_in_mail($1)', [thread]);
      expect((await as(ANN, "select public.set_my_mail_from('id') as s"))[0].s).toBe('id');
      const [t] = await tickets();
      await answer(ANN, t.id);
      expect((await server("select public.create_ticket($1, 'A thing', 'Of my own', 'a@example.test') as r", [ANN]))[0].r.status).toBe('new');
      expect(await paused(ANN)).toBe(t.ticket_number);
    });

    it('one kind does not touch the other', async () => {
      await times(3);
      await comments(2);
      expect(await pauses()).toHaveLength(1);
      await comments(3, 'Quite another comment, long enough to count.', CAT).catch(() => {});
      await comment(BEN, 'Quite another comment, long enough to count.', TOWN);
      await comment(ANN);
      expect((await pauses()).map((p) => [p.user_id, p.kind])).toContainEqual([ANN, 'comments']);
      expect(await code(comment(ANN, 'Hello.'))).toMatch(/^You can't comment until your ticket SF-\d{6,} is resolved\./);
      const all = await tickets();
      const ofKind = (kind) => all.find((t) => t.user_id === ANN && t.metadata.automatic === kind);
      expect(await paused(ANN), 'the page of messages hears of its own alone').toBe(ofKind('messages').ticket_number);
      await status(ofKind('messages').id, 'resolved');
      await send(ANN, CAT, { body: '<p>Hello.</p>' });
      expect(await code(comment(ANN, 'Hello.'))).toContain(ofKind('comments').ticket_number);
      await status(ofKind('comments').id, 'resolved');
      await comment(ANN, 'Hello.');
    });
  });

  describe('its ticket', () => {
    it('stands in the person\'s own name, with the words and the staff\'s note, and names nobody it went to', async () => {
      await crowd(5);
      const [t, ...none] = await tickets();
      expect(none).toEqual([]);
      expect(t).toMatchObject({ user_id: ANN, email: 'ann_writes@example.test', subject: 'Your private messages are paused', status: 'new', category: 'account', priority: 'high', metadata: { automatic: 'messages' } });
      expect(t.ticket_number).toMatch(/^SF-\d{6,}$/);
      const opening = { id: t.id, author_role: 'automatic', kind: 'user_reply', visibility: 'user', body: toMany(5, `The message:\n${PLAIN}`) };
      expect(await threadOf(ANN, t.id)).toMatchObject([opening]);
      expect(await threadOf(ANN, t.id)).toHaveLength(1);
      for (const staff of [HELPER, STAFF]) {
        const seen = await threadOf(staff, t.id);
        expect(seen).toMatchObject([opening, { author_role: 'automatic', kind: 'internal_note', visibility: 'internal', body: 'Opened by the automatic check. Resolved or Closed: this person can send private messages again, and the copy of the message is deleted from this ticket.' }]);
        expect(seen).toHaveLength(2);
        for (const u of CROWD) expect(JSON.stringify(seen).includes(NAME[u]) || JSON.stringify(seen).includes(u) || JSON.stringify(seen).includes(account[u])).toBe(false);
      }
      for (const other of [CROWD[0], null]) expect(await threadOf(other, t.id)).toEqual([]);
      expect(await as(ANN, 'select ticket_number, subject, status from public.list_my_tickets()')).toEqual([{ ticket_number: t.ticket_number, subject: 'Your private messages are paused', status: 'new' }]);
    });

    it('its person answers it and rewrites none of it', async () => {
      await times(3);
      const [t] = await tickets();
      await as(ANN, "update public.support_messages set message = 'Nothing was wrong.', subject = 'x', metadata = '{}' where id = $1", [t.id]);
      expect(await tickets()).toEqual([t]);
      await answer(ANN, t.id);
      expect((await threadOf(ANN, t.id)).map((e) => [e.author_role, e.body])).toEqual([['automatic', t.message], ['user', 'It was for my friends.']]);
    });

    it('a ticket of a person\'s own opens no pause, holds none and ends none, whatever its metadata says', async () => {
      const own = async () => (await as(ANN, "insert into public.support_messages (user_id, email, subject, message, category, metadata) values ($1, 'a@example.test', 'Your private messages are paused', 'x', 'account', '{\"automatic\": \"messages\"}') returning id", [ANN]))[0].id;
      const first = await own();
      expect([await paused(ANN), await pauses()]).toEqual([null, []]);
      expect((await threadOf(ANN, first))[0], 'nor does it pass for the server\'s').toMatchObject({ author_role: 'user' });
      await times(3);
      const number = await paused(ANN);
      for (const to of ['resolved', 'closed']) await status(await own(), to);
      expect(await paused(ANN)).toBe(number);
      // nor by any write of their own to the table, or to the pause
      const [{ id: ticket }] = await q('select ticket_id as id from public.sending_pauses');
      for (const set of ["status = 'resolved'", "status = 'closed'"]) await as(ANN, `update public.support_messages set ${set} where id = $1`, [ticket]).catch(() => {});
      await as(ANN, 'delete from public.support_messages where id = $1', [ticket]).catch(() => {});
      for (const sql of ['update public.sending_pauses set ended_at = now()', 'delete from public.sending_pauses', 'select * from public.sending_pauses']) expect(await code(as(ANN, sql))).toContain('permission denied');
      expect(await code(as(ANN, "select public._start_pause($1, 'one_person', 3, 'x')", [CAT]))).toContain('permission denied');
      expect(await code(as(ANN, 'select hidden_pause_id from public.gallery_comments'))).toContain('permission denied');
      expect(await paused(ANN)).toBe(number);
    });

    it('every other ticket\'s thread begins with what was written in it, for its person and for staff', async () => {
      const [{ r }] = await server("select public.create_ticket($1, 'A map is blank', 'It has been blank since Monday.', 'a@example.test') as r", [ANN]);
      await answer(HELPER, r.id, 'Which map?');
      await answer(ANN, r.id, 'The first one.');
      for (const who of [ANN, HELPER]) {
        expect((await threadOf(who, r.id)).map((e) => [e.author_role, e.kind, e.body])).toEqual([['user', 'user_reply', 'It has been blank since Monday.'], ['support', 'user_reply', 'Which map?'], ['user', 'user_reply', 'The first one.']]);
      }
      expect(await threadOf(BEN, r.id)).toEqual([]);
      expect(await threadOf(HELPER, id(77))).toEqual([]);
    });
  });

  describe('it ends', () => {
    it.each(['resolved', 'closed'])('with the ticket %s: they send again, the copy leaves the ticket, and the count begins anew', async (to) => {
      await times(3);
      const [t] = await tickets();
      for (const s of ['triage', 'assigned', 'in_progress', 'waiting_on_user', 'reopened']) await status(t.id, s);
      expect(await paused(ANN)).toBe(t.ticket_number);
      expect((await tickets())[0].message).toBe(toOne(3, `The message:\n${PLAIN}`));
      await status(t.id, to);
      expect(await pauses()).toMatchObject([{ open: false }]);
      expect((await tickets())[0].message).toBe(toOne(3, GONE));
      expect(JSON.stringify([await q('select * from public.sending_pauses'), await tickets(), await q('select * from public.support_ticket_events')])).not.toContain('new shop'); // anchored: the words that stay stand above
      expect((await times(2)).paused).toBeNull();
      expect(await pauses()).toHaveLength(1);
      expect((await times(1)).paused).toMatch(/^SF-/);
      expect((await pauses()).map((p) => p.open)).toEqual([false, true]);
    });

    it('on every road by which a status changes, and once: a ticket reopened starts none, and its second end ends none', async () => {
      await times(3);
      const [t] = await tickets();
      await q("update public.support_messages set status = 'closed' where id = $1", [t.id]);
      expect(await paused(ANN)).toBeNull();
      const [{ ended_at: at }] = await q('select ended_at from public.sending_pauses');
      await answer(ANN, t.id);
      expect((await tickets())[0].status).toBe('reopened');
      expect(await paused(ANN)).toBeNull();
      await send(ANN, CAT, { body: '<p>Hello.</p>' });
      await status(t.id, 'resolved');
      expect((await q('select ended_at from public.sending_pauses'))[0].ended_at).toEqual(at);
      await times(3);
      expect((await tickets())[1].ticket_number).not.toBe(t.ticket_number);
      await status(t.id, 'closed');
      expect(await paused(ANN), 'the first ticket ends the first pause alone').toBe((await tickets())[1].ticket_number);
    });

    it('with the account: its pauses and the copies go, its tickets stay, and nobody else\'s is touched', async () => {
      await times(3);
      await comments(3);
      await times(3, {}, CAT, ANN);
      await q('update public.profiles set deleted_at = now() where id = $1', [ANN]);
      expect((await pauses()).map((p) => p.user_id)).toEqual([CAT]);
      const byWhom = (u) => tickets().then((l) => l.filter((t) => t.user_id === u).map((t) => t.message));
      expect(await byWhom(ANN)).toEqual([toOne(3, GONE), ofComments(3, 'The copy of the comment has been deleted.')]);
      expect(await byWhom(CAT)).toEqual([toOne(3, `The message:\n${PLAIN}`)]);
      expect((await threadOf(HELPER, (await tickets())[0].id))[0].author_role).toBe('automatic');
    });

    it('an account taken out of auth.users leaves no copy either', async () => {
      const EVE = id(950);
      await q('insert into auth.users (id, email) values ($1, $2)', [EVE, 'eve@example.test']);
      await times(3, {}, EVE);
      await q('delete from auth.users where id = $1', [EVE]);
      expect(await pauses()).toEqual([]);
      expect(await tickets()).toMatchObject([{ user_id: null, message: toOne(3, GONE) }]);
    });

    it('who wrote what was forwarded closes their account: the copy leaves the ticket, the pause stands', async () => {
      const { message: m } = await send(CAT, ANN, { body: '<p>A long tale of the river and its ferries.</p>' });
      await times(3, { body: '<p>See!</p>', source: 'person', of: m });
      await q('update public.profiles set deleted_at = now() where id = $1', [CAT]);
      expect((await tickets())[0].message).toBe(toOne(3, GONE));
      expect(await paused(ANN)).toBe((await tickets())[0].ticket_number);
      await q('update public.profiles set deleted_at = null where id = $1', [CAT]);
    });
  });

  describe('comments', () => {
    it('nothing at two; at three, a reply among them and under two settlements, all are hidden and a ticket opens', async () => {
      const [first, second] = await comments(2);
      const other = await comment(BEN, 'What a fine town, all in all.');
      expect(await pauses()).toEqual([]);
      const third = await reply(ANN, other, 'Come and see my new shop, @BenOfTheHill: it opens on FRIDAY!');
      expect(await pauses()).toEqual([{ user_id: ANN, kind: 'comments', how: 'comments', count: 3, open: true }]);
      expect(await shown([first, second, third, other])).toEqual([other]);
      const [t] = await tickets();
      expect(t).toMatchObject({ user_id: ANN, subject: 'Your comments are paused', category: 'gallery', priority: 'high', status: 'new', metadata: { automatic: 'comments' },
        message: ofComments(3, 'The comment:\nCome and see my new shop, @BenOfTheHill: it opens on FRIDAY!') });
      expect((await threadOf(HELPER, t.id))[1].body).toBe('Opened by the automatic check. Resolved: the hidden comments come back. Closed: they stay hidden. With either, this person can comment again and the copy of the comment is deleted from this ticket. The first of the two counts: choosing the other later changes nothing.');
      const line = `You can't comment until your ticket ${t.ticket_number} is resolved. It's in your account, under \u201cSupport\u201d.`;
      expect(await code(comment(ANN, 'Hello.'))).toBe(line);
      expect(await code(reply(ANN, other, 'Hello.'))).toBe(line);
      const page = await as(BEN, "select id, body, moderated from public.list_gallery_comments($1, 'newest')", [TOWN]);
      expect(page.find((c) => c.id === first)).toEqual({ id: first, body: null, moderated: true });
      expect(await as(BEN, 'select * from public.list_my_gallery_comment_notices()'), 'nor is it told to who was answered').toEqual([]);
    });

    it('short ones do not count, nor a maker\'s under their own settlement, nor another person\'s, nor one that stands no more', async () => {
      for (let i = 0; i < 4; i += 1) await comment(ANN, 'Great work!');
      const own = [];
      for (let i = 0; i < 4; i += 1) own.push(await comment(ANN, COMMENT, ANNS_TOWN));
      await reply(ANN, own[0]);
      const [first] = await comments(2);
      await comment(BEN);
      expect(await pauses()).toEqual([]);
      await as(ANN, 'select public.delete_gallery_comment($1)', [first]);
      await comment(ANN);
      expect(await pauses()).toEqual([]);
      await comment(ANN);
      expect(await pauses()).toMatchObject([{ user_id: ANN, count: 3 }]);
      expect(await shown(own), 'the maker\'s own stay').toHaveLength(4);
    });

    it('only the last 24 hours count', async () => {
      await comments(2);
      await q("update public.gallery_comments set created_at = created_at - interval '24 hours'");
      await comments(2);
      expect(await pauses()).toEqual([]);
      await comment(ANN);
      expect(await pauses()).toMatchObject([{ count: 3 }]);
      expect(await q('select count(*)::int as n from public.gallery_comments where hidden_at is null')).toEqual([{ n: 2 }]);
    });

    it('while it lasts they like, take back a comment of their own and write private messages', async () => {
      const other = await comment(BEN, 'What a fine town, all in all.');
      const mine = await comment(ANN, 'A short one.');
      const [hidden] = await comments(3);
      for (const c of [mine, hidden]) await as(ANN, 'select public.delete_gallery_comment($1)', [c]);
      await as(ANN, 'select public.toggle_gallery_comment_vote($1)', [other]);
      await send(ANN, CAT);
      expect(await paused(ANN)).toBeNull();
    });

    it('Resolved brings back exactly those; one that staff hid themselves, before or since, and one its writer took back, stay away', async () => {
      const hide = (c, on) => server("select public.set_gallery_comment_hidden($1, $2, 'Rude', $3)", [c, on, STAFF]);
      const before = await comment(ANN, 'A comment that staff hid, long enough to count.');
      await hide(before, true);
      const ids = await comments(3);
      const [since, taken] = ids;
      await hide(since, true);
      await as(ANN, 'select public.delete_gallery_comment($1)', [taken]);
      const [t] = await tickets();
      await status(t.id, 'resolved');
      expect(await shown([before, ...ids])).toEqual([ids[2]]);
      expect(await q('select hidden_reason, hidden_pause_id from public.gallery_comments where id = any($1) order by hidden_reason nulls last', [[before, since, ids[2]]])).toEqual([
        { hidden_reason: 'Rude', hidden_pause_id: null }, { hidden_reason: 'Rude', hidden_pause_id: null }, { hidden_reason: null, hidden_pause_id: null }]);
      expect((await tickets())[0].message).toBe(ofComments(3, 'The copy of the comment has been deleted.'));
      await comments(2);
      expect((await pauses()).map((p) => p.open), 'counted anew').toEqual([false]);
      await comment(ANN);
      expect((await pauses()).map((p) => [p.open, p.count])).toEqual([[false, 3], [true, 3]]);
    });

    it('one that staff show again while it lasts is theirs to show, and stays', async () => {
      const ids = await comments(3);
      await server('select public.set_gallery_comment_hidden($1, false)', [ids[0]]);
      await status((await tickets())[0].id, 'closed');
      expect(await shown(ids)).toEqual([ids[0]]);
    });

    it('Closed: they stay hidden, as a hide of staff\'s, whatever the ticket does after; the person comments again', async () => {
      const ids = await comments(3);
      const [t] = await tickets();
      await status(t.id, 'closed');
      expect(await shown(ids)).toEqual([]);
      await comment(ANN, 'Hello.');
      await answer(ANN, t.id);
      await status(t.id, 'resolved');
      expect(await shown(ids)).toEqual([]);
      await server('select public.set_gallery_comment_hidden($1, false)', [ids[1]]);
      expect(await shown(ids)).toEqual([ids[1]]);
    });

    it('the hourly number of comments stands as it was', async () => {
      await clearRates();
      for (let i = 0; i < 20; i += 1) await comment(ANN, `Short ${i}`);
      expect(await code(comment(ANN, 'One more'))).toContain('You are commenting too quickly');
    });
  });
});
