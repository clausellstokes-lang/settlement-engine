/**
 * seatsTransfers.pglite.test.js: migration 252, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `25200000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [SELLER, BUYER, THIRD, SECOND] = [1, 2, 3, 4].map(uid);
const mail = (who) => `person${Number(who.slice(-3))}@example.test`;

let chain;
let db;

const q = async (sql, params = []) => (await db.query(sql, params)).rows;
/** One call in the server's or a browser's own session; a refusal comes back as its code and words. */
async function as(who, role, sql, params) {
  await db.exec(`savepoint one; set local test.uid = '${who ?? ''}'; set local request.jwt.claim.role = '${role}'; set local role ${role};`);
  try {
    const { rows } = await db.query(sql, params);
    await db.exec('reset role; release savepoint one;');
    return rows;
  } catch (error) {
    await db.exec('rollback to savepoint one; release savepoint one; reset role;');
    return `${error.code} ${error.message}`;
  }
}
/** The server's call of one function by its name; its answer. */
async function call(name, ...args) {
  const rows = await as(null, 'service_role', `select public.${name}(${args.map((_, i) => `$${i + 1}`).join(', ')}) as r`, args);
  return typeof rows === 'string' ? rows : rows[0].r;
}
const profile = async (who) => (await q('select is_founder, tier from public.profiles where id = $1', [who]))[0];
const seatsOf = async (who) => (await q('select seat_id from public.founder_seats where holder_user_id = $1 order by 1', [who])).map((r) => r.seat_id);
const caseOf = async (id) => (await q('select state, payout_status, to_user from public.founder_transfer_cases where id = $1', [id]))[0];
const isoDay = async (sql, params) => (await q(`select to_char((${sql}), 'YYYY-MM-DD HH24:MI') as d`, params))[0].d;

/** A founder of 400 days who may transfer. */
async function founder(who) {
  expect((await call('claim_next_founder_seat', who)).assigned).toBe(true);
  await q("update public.profiles set is_founder = true, tier = 'premium' where id = $1", [who]);
  await q("update public.founder_seats set original_purchase_at = now() - interval '400 days', held_since = now() - interval '400 days', transfer_eligible_at = now() - interval '30 days' where holder_user_id = $1", [who]);
  return (await seatsOf(who))[0];
}
const open = async (from, email, form = 'connect_cash') => call('transfer_case_open', (await seatsOf(from))[0], from, email, form);
const give = async (id, party, purpose) => { const { code } = await call('issue_transfer_challenge', id, party, purpose); return call('verify_transfer_challenge', id, party, purpose, code); };
/** A transfer paid for, its seventy-two hours over. */
async function cooling(from, to, form = 'connect_cash') {
  const { case_id: id } = await open(from, mail(to), form);
  for (const [party, purpose] of [['outgoing', 'initiate'], ['incoming', 'nominee_verify']]) expect((await give(id, party, purpose)).ok).toBe(true);
  expect((await call('transfer_case_bind_nominee', id, to)).ok).toBe(true);
  expect((await call('transfer_case_mark_awaiting_payment', id, `cs_${id}`)).ok).toBe(true);
  expect((await call('transfer_case_mark_paid', id, `cs_${id}`, 9900)).ok).toBe(true);
  await q("update public.founder_transfer_cases set cooling_ends_at = now() - interval '1 minute' where id = $1", [id]);
  return id;
}
async function finished(from, to, form) { const id = await cooling(from, to, form); expect((await call('transfer_case_finalize', id)).ok).toBe(true); return id; }
const paid = (who, kind, status, ago) => q("insert into public.money_events (event_key, user_id, occurred_at, kind, amount_cents, description, status) values ($1, $2, now() - $3::interval, $4, 9900, 'a payment', $5)", [`k:${who}:${ago}`, who, ago, kind, status]);

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ${[SELLER, BUYER, THIRD, SECOND].map((id) => `('${id}', '${mail(id)}')`).join(', ')};`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec('begin'); });
afterEach(async () => { await db.exec('rollback'); });

describe('the chain with 252', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron; both switches stay off', async () => {
    expect(chain.files.some((f) => f.startsWith('252_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
    expect(await q("select public.founder_transfer_enabled() as t, public.founder_buyback_enabled() as b")).toEqual([{ t: false, b: false }]);
  });
  it('a transfer goes its whole road: opened, taken, paid for, finished, its payout claimed once', async () => {
    const seat = await founder(SELLER);
    const id = await finished(SELLER, BUYER);
    expect([await seatsOf(SELLER), await seatsOf(BUYER)]).toEqual([[], [seat]]);
    expect([await profile(SELLER), await profile(BUYER)]).toEqual([{ is_founder: false, tier: 'premium' }, { is_founder: true, tier: 'premium' }]);
    expect((await call('claim_due_transfer_payout')).reason).toBe('none_due');
    await q('update public.founder_transfer_cases set payout_due_at = now() where id = $1', [id]);
    expect(await call('claim_due_transfer_payout')).toMatchObject({ ok: true, case_id: id, payout_amount_cents: 4950 });
    expect((await call('claim_due_transfer_payout')).reason).toBe('none_due');
  });
});

describe('A: the invitation', () => {
  const seen = async (who) => as(who, 'authenticated', 'select viewer_role, state, counterparty_email from public.my_transfer_case_status()', []);
  it('is shown to the invited person once it is confirmed, and to nobody else but its sender', async () => {
    await founder(SELLER);
    await q('update auth.users set email = upper(email) where id = $1', [BUYER]);
    const { case_id: id } = await open(SELLER, mail(BUYER));
    expect(await seen(BUYER)).toEqual([]);
    expect(await seen(SELLER)).toEqual([{ viewer_role: 'outgoing', state: 'initiated', counterparty_email: mail(BUYER) }]);
    await give(id, 'outgoing', 'initiate');
    expect(await seen(BUYER)).toEqual([{ viewer_role: 'incoming', state: 'initiated', counterparty_email: null }]);
    expect(await seen(THIRD)).toEqual([]);
    expect(await seen(null)).toEqual([]);
    await call('transfer_case_abort', id, 'outgoing', 'no');
    expect(await seen(BUYER)).toEqual([]);
  });
});

describe('B: an ended pay page', () => {
  it('puts the transfer back where the invited person can begin again', async () => {
    await founder(SELLER);
    const id = await cooling(SELLER, BUYER);
    await q("update public.founder_transfer_cases set state = 'awaiting_payment' where id = $1", [id]);
    expect((await call('transfer_case_regress_awaiting_payment', `cs_${id}`)).ok).toBe(true);
    expect(await caseOf(id)).toMatchObject({ state: 'initiated', to_user: null });
    expect((await give(id, 'incoming', 'nominee_verify')).ok).toBe(true);
    expect((await call('transfer_case_bind_nominee', id, BUYER)).ok).toBe(true);
  });
});

describe('B2: a pay page that never opened', () => {
  it('puts the transfer back after ten minutes, and says so in its record', async () => {
    await founder(SELLER);
    const { case_id: id } = await open(SELLER, mail(BUYER));
    expect((await call('transfer_case_bind_nominee', id, BUYER)).ok).toBe(true);
    const aged = async (ago) => { await q('update public.founder_transfer_cases set updated_at = now() - $2::interval where id = $1', [id, ago]); expect(await call('expire_stale_transfer_cases')).toBe(0); return (await caseOf(id)).state; };
    expect(await aged('5 minutes')).toBe('nominee_verified');
    expect(await aged('1 hour')).toBe('initiated');
    expect(await q("select actor from public.founder_transfer_events where case_id = $1 and event = 'no_session_regress'", [id])).toEqual([{ actor: 'system' }]);
    expect((await call('transfer_case_bind_nominee', id, BUYER)).ok).toBe(true);
    expect((await call('transfer_case_mark_awaiting_payment', id, 'cs_x')).ok).toBe(true);
    expect(await aged('1 hour')).toBe('awaiting_payment');
  });
});

describe('C: a code', () => {
  const given = async (id) => (await q("select count(*)::int as n from public.founder_transfer_challenges where case_id = $1 and consumed_at is not null", [id]))[0].n;
  it('is marked as given by the right code alone', async () => {
    await founder(SELLER);
    const { case_id: id } = await open(SELLER, mail(BUYER));
    const first = (await call('issue_transfer_challenge', id, 'outgoing', 'initiate')).code;
    const second = (await call('issue_transfer_challenge', id, 'outgoing', 'initiate')).code;
    if (first !== second) expect((await call('verify_transfer_challenge', id, 'outgoing', 'initiate', first)).reason).toBe('bad_code');
    expect(await given(id)).toBe(0);
    expect((await call('verify_transfer_challenge', id, 'outgoing', 'initiate', second)).ok).toBe(true);
    expect(await given(id)).toBe(1);
    expect((await call('verify_transfer_challenge', id, 'outgoing', 'initiate', second)).reason).toBe('no_live_code');
  });
  it('is ended by five wrong tries, and not marked', async () => {
    await founder(SELLER);
    const { case_id: id } = await open(SELLER, mail(BUYER));
    const { code } = await call('issue_transfer_challenge', id, 'outgoing', 'initiate');
    const said = [];
    for (let i = 0; i < 5; i += 1) said.push((await call('verify_transfer_challenge', id, 'outgoing', 'initiate', 'wrong')).reason);
    expect(said).toEqual(['bad_code', 'bad_code', 'bad_code', 'bad_code', 'locked']);
    expect(await given(id)).toBe(0);
    await q("update public.founder_transfer_events set at = at - interval '2 hours' where case_id = $1", [id]);
    expect((await call('verify_transfer_challenge', id, 'outgoing', 'initiate', code)).reason).toBe('no_live_code');
    expect((await give(id, 'outgoing', 'initiate')).ok).toBe(true);
  });
});

describe('D: the seat at the end of the seventy-two hours', () => {
  it('does not pass to an account that has closed', async () => {
    const seat = await founder(SELLER);
    const id = await cooling(SELLER, BUYER);
    await q('update public.profiles set deleted_at = now() where id = $1', [BUYER]);
    expect(await call('transfer_case_finalize', id)).toEqual({ ok: false, reason: 'nominee_inactive' });
    expect((await caseOf(id)).state).toBe('cooling');
    expect(await seatsOf(SELLER)).toEqual([seat]);
  });
  it('does not pass to a person who holds one by then', async () => {
    const seat = await founder(SELLER);
    const id = await cooling(SELLER, BUYER);
    const own = (await call('claim_next_founder_seat', BUYER)).seat_id;
    expect(await call('transfer_case_finalize', id)).toEqual({ ok: false, reason: 'nominee_already_holder' });
    expect([await seatsOf(SELLER), await seatsOf(BUYER)]).toEqual([[seat], [own]]);
  });
});

describe('D2: the day a seat was paid for', () => {
  const bought = (seat) => isoDay('select original_purchase_at from public.founder_seats where seat_id = $1', [seat]);
  it("is the new holder's own payment, and after a reversal the first holder's again", async () => {
    const seat = await founder(SELLER);
    const first = await bought(seat);
    const id = await cooling(SELLER, BUYER);
    await q("update public.founder_transfer_cases set paid_at = now() - interval '3 days' where id = $1", [id]);
    await call('transfer_case_finalize', id);
    expect(await bought(seat)).toBe(await isoDay("now() - interval '3 days'"));
    expect((await call('transfer_case_reverse', id, 'dispute_or_refund')).ok).toBe(true);
    expect(await bought(seat)).toBe(first);
  });
  it('holds the payout of a seat sold back until its days are over', async () => {
    await founder(SELLER);
    await finished(SELLER, BUYER);
    expect((await call('claim_founder_seat_buyback', BUYER, 'account_credits')).ok).toBe(true);
    expect((await call('claim_due_buyback_payout')).reason).toBe('none_due');
    await q("update public.founder_seat_buybacks set original_purchase_at = now() - interval '121 days'");
    expect((await call('claim_due_buyback_payout')).ok).toBe(true);
  });
});

describe('D3: a seat its giver no longer holds', () => {
  it('stays where it is, with a third person or with nobody, and the transfer waits', async () => {
    const seat = await founder(SELLER);
    const id = await cooling(SELLER, BUYER);
    expect((await call('release_founder_seat_on_clawback', SELLER)).seat_id).toBe(seat);
    for (const holder of [null, THIRD]) {
      if (holder) expect((await call('claim_next_founder_seat', THIRD)).seat_id).toBe(seat);
      expect(await call('transfer_case_finalize', id)).toEqual({ ok: false, reason: 'seat_moved_on' });
      expect(await caseOf(id)).toMatchObject({ state: 'cooling', payout_status: 'none' });
      expect(await q('select holder_user_id from public.founder_seats where seat_id = $1', [seat])).toEqual([{ holder_user_id: holder }]);
      expect(await profile(BUYER)).toEqual({ is_founder: false, tier: 'free' });
    }
  });
  it('passes where the giver holds it still', async () => {
    const seat = await founder(SELLER);
    const id = await cooling(SELLER, BUYER);
    expect(await call('transfer_case_finalize', id)).toMatchObject({ ok: true, seat_id: seat, from_user: SELLER, to_user: BUYER });
    expect([await seatsOf(SELLER), await seatsOf(BUYER)]).toEqual([[], [seat]]);
  });
});

describe('E: a reversal', () => {
  it('gives the first holder the plan and the settlements it kept, and ends the plan that came with the seat', async () => {
    const seat = await founder(SELLER);
    await q("insert into public.settlements (user_id, name, tier, data) values ($1, 'town', 'village', '{}')", [SELLER]);
    const town = async () => (await q('select access_state, retention_expires_at is not null as dated from public.settlements where user_id = $1', [SELLER]))[0];
    const id = await finished(SELLER, BUYER);
    await call('handle_premium_downgrade', SELLER);
    expect(await town()).toEqual({ access_state: 'inactive_plan', dated: true });
    expect((await call('transfer_case_reverse', id, 'dispute_or_refund')).ok).toBe(true);
    expect(await town()).toEqual({ access_state: 'active', dated: false });
    expect([await profile(SELLER), await profile(BUYER)]).toEqual([{ is_founder: true, tier: 'premium' }, { is_founder: false, tier: 'free' }]);
    expect(await seatsOf(SELLER)).toEqual([seat]);
  });
  it('leaves a plan the other person pays for as it is', async () => {
    await founder(SELLER);
    await q("update public.profiles set tier = 'premium', stripe_subscription_id = 'sub_own' where id = $1", [BUYER]);
    const id = await finished(SELLER, BUYER);
    expect((await call('transfer_case_reverse', id, 'dispute_or_refund')).ok).toBe(true);
    expect(await profile(BUYER)).toEqual({ is_founder: false, tier: 'premium' });
  });
  it('stands where the first holder has closed the account', async () => {
    await founder(SELLER);
    const id = await finished(SELLER, BUYER);
    await q("update public.profiles set deleted_at = now(), tier = 'free' where id = $1", [SELLER]);
    expect((await call('transfer_case_reverse', id, 'dispute_or_refund')).ok).toBe(true);
    expect(await caseOf(id)).toMatchObject({ state: 'reversed', payout_status: 'held' });
    expect(await profile(SELLER)).toEqual({ is_founder: false, tier: 'free' });
  });
  it('leaves a seat that has gone on to a third person where it is', async () => {
    const seat = await founder(SELLER);
    const id = await finished(SELLER, BUYER);
    expect((await call('claim_founder_seat_buyback', BUYER, 'account_credits')).ok).toBe(true);
    expect((await call('claim_next_founder_seat', THIRD)).seat_id).toBe(seat);
    expect(await call('transfer_case_reverse', id, 'dispute_or_refund')).toEqual({ ok: false, reason: 'seat_moved_on' });
    expect(await seatsOf(THIRD)).toEqual([seat]);
    expect((await caseOf(id)).state).toBe('finalized');
  });
});

describe('E2: a payment taken back after the seat has gone on', () => {
  const gone = async (form) => {
    await founder(SELLER);
    const id = await finished(SELLER, BUYER, form);
    expect((await call('claim_founder_seat_buyback', BUYER, 'account_credits')).ok).toBe(true);
    expect((await call('claim_next_founder_seat', THIRD)).assigned).toBe(true);
    return id;
  };
  const record = (id) => q("select actor, detail->>'reason' as reason, detail->>'note' as note from public.founder_transfer_events where case_id = $1 and event = 'payment_taken_back'", [id]);
  const due = (id) => q("update public.founder_transfer_cases set payout_due_at = now() - interval '9 days', updated_at = now() - interval '2 days' where id = $1", [id]);
  it.each([['scheduled', 'connect_cash'], ['scheduled', 'account_credits'], ['held', 'connect_cash'], ['held', 'account_credits']])('a payout %s, %s, is stopped, said once, and never claimed or chosen again', async (status, form) => {
    const id = await gone(form);
    await q('update public.founder_transfer_cases set payout_status = $2 where id = $1', [id, status]);
    for (let twice = 0; twice < 2; twice += 1) expect(await call('transfer_case_reverse', id, 'dispute_or_refund')).toEqual({ ok: false, reason: 'seat_moved_on' });
    expect(await caseOf(id)).toMatchObject({ state: 'finalized', payout_status: 'failed' });
    expect(await record(id)).toEqual([{ actor: 'system', reason: 'dispute_or_refund', note: 'The payment was taken back after the seat had gone on; the payout was stopped.' }]);
    await due(id);
    expect((await call('claim_due_transfer_payout')).reason).toBe('none_due');
    expect((await call('reelect_transfer_payout', id, SELLER)).reason).toBe('not_reelectable');
  });
  it.each(['released', 'releasing'])('a payout %s stays as it is, and the record says so', async (status) => {
    const id = await gone('connect_cash');
    await q('update public.founder_transfer_cases set payout_status = $2 where id = $1', [id, status]);
    expect(await call('transfer_case_reverse', id, 'dispute_or_refund')).toEqual({ ok: false, reason: 'payout_released' });
    expect(await caseOf(id)).toMatchObject({ state: 'finalized', payout_status: status });
    expect((await record(id)).map((r) => r.note)).toEqual([`The payment was taken back after the seat had gone on; the payout stands as it is: ${status}.`]);
  });
  it('a reversal that gives the seat back writes no such line', async () => {
    await founder(SELLER);
    const id = await finished(SELLER, BUYER);
    expect((await call('transfer_case_reverse', id, 'dispute_or_refund')).ok).toBe(true);
    expect(await record(id)).toEqual([]);
  });
});

describe('F: a purchase', () => {
  it('holds the profile of its buyer before it looks for a seat, and answers with the same seat again', async () => {
    const { seat_id: seat } = await call('claim_next_founder_seat', BUYER);
    await db.exec('commit; begin;');
    try {
      const held = async () => (await q('select xmax::text as by from public.profiles where id = $1', [BUYER]))[0].by;
      const before = await held();
      expect(await call('claim_next_founder_seat', BUYER)).toEqual({ seat_id: seat, assigned: false });
      expect(await held()).not.toBe(before);
    } finally {
      await db.exec('rollback; begin;');
      await call('release_founder_seat_on_clawback', BUYER);
      await q('delete from public.founder_seat_transfers where from_holder = $1', [BUYER]);
      await db.exec('commit; begin;');
    }
  });
});

describe('G: the payout of a transfer', () => {
  it('held in credits is tried again once a day', async () => {
    await founder(SELLER);
    const id = await finished(SELLER, BUYER, 'account_credits');
    const aged = async (ago) => { await q("update public.founder_transfer_cases set payout_status = 'held', payout_due_at = now() - interval '9 days', updated_at = now() - $2::interval where id = $1", [id, ago]); return call('claim_due_transfer_payout'); };
    expect((await aged('23 hours')).reason).toBe('none_due');
    expect(await aged('2 days')).toMatchObject({ ok: true, case_id: id, payout_form: 'account_credits' });
    await q("update public.founder_transfer_cases set payout_form = 'connect_cash' where id = $1", [id]);
    expect((await aged('2 days')).reason).toBe('none_due');
  });
  it('is made for a finished transfer alone', async () => {
    await founder(SELLER);
    const id = await finished(SELLER, BUYER);
    await call('transfer_case_reverse', id, 'dispute_or_refund');
    await q("update public.founder_transfer_cases set payout_status = 'scheduled', payout_due_at = now() - interval '1 day' where id = $1", [id]);
    expect((await call('claim_due_transfer_payout')).reason).toBe('none_due');
  });
});

describe('H: a payout chosen again', () => {
  it('is that of a finished transfer alone', async () => {
    await founder(SELLER);
    const id = await finished(SELLER, BUYER);
    await q("update public.founder_transfer_cases set payout_status = 'held' where id = $1", [id]);
    await db.exec('savepoint standing');
    expect((await call('reelect_transfer_payout', id, SELLER)).ok).toBe(true);
    await db.exec('rollback to savepoint standing');
    await call('transfer_case_reverse', id, 'dispute_or_refund');
    expect(await call('reelect_transfer_payout', id, SELLER)).toEqual({ ok: false, reason: 'not_reelectable' });
  });
});

describe('I: the payout of a seat sold back', () => {
  const sold = async () => { await founder(SELLER); expect((await call('claim_founder_seat_buyback', SELLER, 'account_credits')).ok).toBe(true); };
  it('held is tried again once a day', async () => {
    await sold();
    const aged = async (ago) => { await q("update public.founder_seat_buybacks set state = 'held', updated_at = now() - $1::interval", [ago]); return call('claim_due_buyback_payout'); };
    expect((await aged('23 hours')).reason).toBe('none_due');
    expect((await aged('2 days')).ok).toBe(true);
  });
  it.each([['disputed', '399 days', false], ['refunded', '400 days', false], ['paid', '400 days', true], ['refunded', '700 days', true]])('a payment %s %s ago: made, %s', async (status, ago, made) => {
    await sold();
    await paid(SELLER, 'founder_seat', status, ago);
    await paid(THIRD, 'founder_seat', 'disputed', '400 days');
    expect((await call('claim_due_buyback_payout')).ok).toBe(made);
  });
});

describe('K: a refund', () => {
  it('releases every seat of the person, each with its own line of descent', async () => {
    const one = await founder(SELLER);
    const other = await founder(BUYER);
    await q("update public.founder_seats set display_name_optin = 'name ' || seat_id, display_name_status = 'approved' where holder_user_id = any($1)", [[SELLER, BUYER]]);
    await q('update public.founder_seats set holder_user_id = $1 where seat_id = $2', [SELLER, other]);
    expect(await call('release_founder_seat_on_clawback', SELLER)).toEqual({ released: true, seat_id: one });
    expect(await seatsOf(SELLER)).toEqual([]);
    expect(await q("select seat_id, from_display_name as name from public.founder_seat_transfers where note = 'clawback' and from_holder = $1 order by 1", [SELLER])).toEqual([{ seat_id: one, name: `name ${one}` }, { seat_id: other, name: `name ${other}` }]);
    expect(await call('release_founder_seat_on_clawback', SELLER)).toEqual({ released: false });
  });
});

describe('L: a seat given back for abandonment', () => {
  it.each([[null, 'free'], ['sub_own', 'premium']])('the plan paid for is %s: the tier after is %s', async (own, tier) => {
    await founder(SELLER);
    await q('update public.profiles set stripe_subscription_id = $2 where id = $1', [SELLER, own]);
    await q("insert into public.settlements (user_id, name, tier, data) values ($1, 'town', 'village', '{}')", [SELLER]);
    await q("update public.founder_seats set abandonment_notice_started_at = now() - interval '91 days', abandonment_notice_count = 3 where holder_user_id = $1", [SELLER]);
    await db.exec("set local session_replication_role = replica; update public.profiles set updated_at = now() - interval '6 years'; set local session_replication_role = origin");
    const rows = await as(null, 'service_role', 'select action, user_id from public.sweep_seat_abandonment()', []);
    expect(rows).toEqual([{ action: 'escheated', user_id: SELLER }]);
    expect(await profile(SELLER)).toEqual({ is_founder: false, tier });
    expect((await q('select access_state from public.settlements where user_id = $1', [SELLER]))[0].access_state).toBe(tier === 'free' ? 'inactive_plan' : 'active');
  });
});

describe('M: an address', () => {
  it('is named by one open transfer at a time', async () => {
    await founder(SELLER);
    await founder(SECOND);
    const { case_id: id } = await open(SELLER, mail(BUYER));
    expect(await open(SECOND, ` ${mail(BUYER).toUpperCase()} `)).toEqual({ ok: false, reason: 'nominee_in_live_case' });
    expect((await open(SELLER, mail(BUYER))).reason).toBe('live_case_exists');
    await call('transfer_case_abort', id, 'outgoing', 'no');
    expect((await open(SELLER, mail(BUYER))).ok).toBe(true);
    expect((await open(SECOND, mail(THIRD))).ok).toBe(true);
  });
});
