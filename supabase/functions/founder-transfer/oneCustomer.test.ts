/**
 * oneCustomer.test.ts: one account, one customer. The person who takes a seat over is given a payment page; the
 * customer it stands for is the one that their account names. The real handler runs, its switch on, over a small
 * database held in memory, whose filters hold as the real one's do, and a payment service that only records. Nothing
 * here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  PURCHASES_OPEN: 'true',
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  STRIPE_PRICE_SEAT_TRANSFER: 'price_transfer',
});
const { handleFounderTransfer } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
type Answer = { data: Row | null; error: { message: string } | null };
const ME = '33333333-3333-4333-8333-333333333333';

/** One account at the last step before the page. `refuse` names what the database refuses: a read, or a write. */
function makeSeat(profile: Row | null, refuse: { read?: boolean; write?: boolean } = {}) {
  const profiles = profile ? [{ id: ME, ...profile }] : [];
  const made: string[] = [];
  const removed: string[] = [];
  const pages: Row[] = [];
  /** What happens meanwhile: while a customer is made, and while one is taken away. */
  const hold: { making?: () => Promise<void> | void; removing?: () => void } = {};
  const from = (table: string) => {
    const wants: Array<(r: Row) => boolean> = [];
    let set: Row | null = null;
    const run = (): Answer => {
      if (table !== 'profiles') return { data: null, error: null };
      if (set ? refuse.write : refuse.read) return { data: null, error: { message: 'refused' } };
      const row = profiles.find((r) => wants.every((want) => want(r)));
      if (row && set) Object.assign(row, set);
      return { data: row ? { ...row } : null, error: null };
    };
    const q = {
      select: () => q,
      update: (values: Row) => { set = values; return q; },
      eq: (c: string, v: unknown) => { wants.push((r) => r[c] === v); return q; },
      is: (c: string, v: unknown) => { wants.push((r) => (r[c] ?? null) === v); return q; },
      maybeSingle: () => Promise.resolve(run()),
      then: (done: (a: Answer) => unknown) => Promise.resolve(run()).then(done),
    };
    return q;
  };
  const rpc = (fn: string) => Promise.resolve({ data: fn === 'founder_transfer_enabled' || fn === 'ingest_check_rate' ? true : { ok: true }, error: null });
  const stripeClient = {
    customers: {
      create: async () => { const id = `cus_new_${made.length + 1}`; made.push(id); await hold.making?.(); return { id }; },
      del: async (id: string) => { removed.push(id); await hold.removing?.(); return { id, deleted: true }; },
    },
    checkout: { sessions: { create: (page: Row) => { pages.push(page); return Promise.resolve({ id: `cs_${pages.length}`, url: 'https://pay.test/1' }); } } },
  };
  const press = async () => {
    const res = await handleFounderTransfer(
      new Request('https://edge/founder-transfer', {
        method: 'POST',
        headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
        body: JSON.stringify({ action: 'nominee_confirm', case_id: 'case-1', code: '123456' }),
      }),
      {
        adminClient: () => ({ from, rpc }),
        userClient: () => ({ auth: { getUser: () => Promise.resolve({ data: { user: { id: ME, email: 'me@example.test' } }, error: null }) } }),
        // deno-lint-ignore no-explicit-any
        stripeClient: stripeClient as any,
      },
    );
    return [res.status, (await res.json()).error ?? null];
  };
  return { me: profiles[0] as Row, made, removed, pages, hold, press };
}

scopedEnv.test('an account that names a customer makes no other, and its page is that customer\'s', async () => {
  const seat = makeSeat({ stripe_customer_id: 'cus_mine' });
  assertEquals(await seat.press(), [200, null]);
  assertEquals([seat.made, seat.removed, seat.me.stripe_customer_id, seat.pages[0].customer], [[], [], 'cus_mine', 'cus_mine']);
});

scopedEnv.test('an account that names none is made one, and names it', async () => {
  const seat = makeSeat({ stripe_customer_id: null });
  assertEquals(await seat.press(), [200, null]);
  assertEquals([seat.made, seat.removed, seat.me.stripe_customer_id, seat.pages[0].customer], [['cus_new_1'], [], 'cus_new_1', 'cus_new_1']);
});

scopedEnv.test('a customer that the account came to name meanwhile stands: its page is that one\'s, and the new one is taken away', async () => {
  for (const removing of [undefined, () => { throw new Error('the payment service did not answer'); }]) {
    const seat = makeSeat({ stripe_customer_id: null });
    seat.hold.making = () => { seat.me.stripe_customer_id = 'cus_first'; };
    seat.hold.removing = removing;
    assertEquals(await seat.press(), [200, null]);
    assertEquals([seat.removed, seat.me.stripe_customer_id, seat.pages[0].customer], [['cus_new_1'], 'cus_first', 'cus_first']);
  }
});

scopedEnv.test('two pages opened at once are the same customer\'s, and the other is taken away', async () => {
  const seat = makeSeat({ stripe_customer_id: null });
  let go = () => {};
  const both = new Promise<void>((resolve) => { go = resolve; });
  seat.hold.making = () => { if (seat.made.length === 2) go(); return both; };
  assertEquals(await Promise.all([seat.press(), seat.press()]), [[200, null], [200, null]]);
  assertEquals(seat.pages.map((page) => page.customer), [seat.me.stripe_customer_id, seat.me.stripe_customer_id]);
  assertEquals(seat.removed, seat.made.filter((id) => id !== seat.me.stripe_customer_id));
});

scopedEnv.test('an account that could not be read makes no customer and opens no page', async () => {
  for (const seat of [makeSeat({ stripe_customer_id: 'cus_mine' }, { read: true }), makeSeat(null)]) {
    assertEquals(await seat.press(), [500, 'transfer_request_failed']);
    assertEquals([seat.made, seat.pages], [[], []]);
  }
});

scopedEnv.test('a customer that could not be written on the account is taken away, and no page is opened', async () => {
  const seat = makeSeat({ stripe_customer_id: null }, { write: true });
  assertEquals(await seat.press(), [500, 'transfer_request_failed']);
  assertEquals([seat.made, seat.removed, seat.me.stripe_customer_id, seat.pages], [['cus_new_1'], ['cus_new_1'], null, []]);
});

scopedEnv.test('where no customer stands in the end, no page is opened', async () => {
  const seat = makeSeat({ stripe_customer_id: null });
  seat.hold.making = () => { seat.me.stripe_customer_id = 'cus_first'; };
  seat.hold.removing = () => { seat.me.stripe_customer_id = null; };
  assertEquals(await seat.press(), [500, 'transfer_request_failed']);
  assertEquals([seat.made, seat.removed, seat.pages], [['cus_new_1'], ['cus_new_1'], []]);
});

scopedEnv.test('while purchases are closed no payment page is opened and no customer is made', async () => {
  const seat = makeSeat({ stripe_customer_id: null });
  Deno.env.delete('PURCHASES_OPEN');
  try {
    assertEquals(await seat.press(), [403, 'purchases_not_open']);
    assertEquals([seat.made, seat.pages], [[], []]);
  } finally {
    Deno.env.set('PURCHASES_OPEN', 'true');
  }
  assertEquals((await seat.press())[0], 200);
});
