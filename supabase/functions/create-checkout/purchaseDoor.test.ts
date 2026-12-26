/**
 * purchaseDoor.test.ts: what create-checkout holds to before a payment page is opened. The real handler runs over a
 * small database held in memory, whose filters hold as the real one's do, and a payment service that only records.
 * Nothing here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  PURCHASES_OPEN: 'true',
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  CLIENT_URL: 'https://settlementforge.com',
  STRIPE_PRICE_CREDITS_25: 'price_credits_25',
  STRIPE_PRICE_PREMIUM: 'price_premium',
  STRIPE_PRICE_SINGLE_DOSSIER: 'price_single_dossier',
  STRIPE_PRICE_SURVEYOR: 'price_surveyor',
  TURNSTILE_SECRET_KEY: null,
  CREDITS_OPEN: null,
});
const { handleCreateCheckout: door } = await import('./index.ts');
/** The single PDF is off sale (whatIsOnSale.test.ts); the road it was sold by stands, and is held open here to be tested. */
const handleCreateCheckout: typeof door = (r, deps = {}) => door(r, { singleDossierOnSale: true, ...deps });
scopedEnv.release();

type Row = Record<string, unknown>;
const ME = '11111111-1111-4111-8111-111111111111';

/** A subscription as the payment service has it. */
const plan = (status: string, product: string | null = 'premium', price = `price_${product}`): Row => ({ status, metadata: product ? { product } : {}, items: { data: [{ price: { id: price } }] } });

function makeDoor(profile: Row = {}, plans: Row[] = []) {
  const tables: Record<string, Row[]> = {
    profiles: [{ id: ME, tier: 'free', is_founder: false, banned_at: null, disabled_at: null, deleted_at: null, stripe_customer_id: null, stripe_subscription_id: null, ...profile }],
    dossier_purchases: [],
  };
  const made: string[] = [];
  const removed: string[] = [];
  const pages: Row[] = [];
  const asked: Array<[string, Row]> = [];
  const hold: { customers?: Promise<void> } = {};
  /** A table that cannot be read. */
  const unread = new Set<string>();
  /** What the write of a customer answers; the row is written before it is asked. */
  const written: { answer?: () => { data: Row | null; error: { message: string } | null } } = {};
  /** The pages as the payment service has them; `stuck` ones cannot be ended, and `onEnd` is asked before one is. */
  const service = { pages: [] as Array<Row & { id: string }>, stuck: false, clock: 0, onEnd: (_id: string) => {} };
  const openPages = () => service.pages.filter((p) => p.status === 'open').map((p) => p.id);
  const from = (table: string) => {
    const wants: Array<(r: Row) => boolean> = [];
    let set: Row | null = null;
    const run = () => {
      const rows = (tables[table] ??= []).filter((r) => wants.every((w) => w(r)));
      if (set) for (const r of rows) Object.assign(r, set);
      return rows.map((r) => ({ ...r }));
    };
    const one = () => {
      const row = run()[0] ?? null;
      if (set?.stripe_customer_id && written.answer) return Promise.resolve(written.answer());
      return Promise.resolve(!set && unread.has(`${table} after the write`) && made.length ? { data: null, error: { message: 'no answer' } } : { data: row, error: null });
    };
    const q = {
      select: () => q,
      limit: () => q,
      update: (vals: Row) => { set = vals; return q; },
      eq: (c: string, v: unknown) => { wants.push((r) => r[c] === v); return q; },
      is: (c: string, v: unknown) => { wants.push((r) => (r[c] ?? null) === v); return q; },
      single: one,
      maybeSingle: one,
      upsert: (row: Row, o: { onConflict: string; ignoreDuplicates?: boolean }) => {
        const stood = (tables[table] ??= []).find((r) => r[o.onConflict] === row[o.onConflict]);
        if (!stood) tables[table].push({ ...row });
        else if (!o.ignoreDuplicates) Object.assign(stood, row);
        return Promise.resolve({ data: null, error: null });
      },
      then: (done: (v: unknown) => unknown) => Promise.resolve(unread.has(table) ? { data: null, error: { message: 'no answer' } } : { data: run(), error: null }).then(done),
    };
    return q;
  };
  const rate = new Map<string, number>();
  const client = {
    from,
    rpc: (fn: string, args: Row) => {
      asked.push([fn, args]);
      if (fn === 'ingest_check_rate') {
        const n = (rate.get(args.p_key as string) ?? 0) + 1;
        rate.set(args.p_key as string, n);
        return Promise.resolve({ data: n <= (args.p_max as number), error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  const stripeClient = {
    customers: {
      create: async () => { const id = `cus_${made.length + 1}`; made.push(id); await hold.customers; return { id }; },
      del: (id: string) => { removed.push(id); return Promise.resolve({ id, deleted: true }); },
    },
    subscriptions: { list: (_p: Row) => Promise.resolve({ data: plans.map((x) => ({ ...x })) }) },
    checkout: { sessions: {
      create: (p: Row) => {
        pages.push(p);
        const page = { id: `cs_${pages.length}`, url: `https://pay.test/${pages.length}`, created: service.clock, status: 'open', customer: p.customer, metadata: p.metadata, payment_status: 'unpaid' };
        service.pages.push(page);
        return Promise.resolve({ ...page });
      },
      list: (p: Row) => Promise.resolve({ data: service.pages.filter((x) => x.status === p.status && x.customer === p.customer).map((x) => ({ ...x })) }),
      retrieve: (id: string) => Promise.resolve({ ...service.pages.find((x) => x.id === id) }),
      expire: (id: string) => {
        const page = service.pages.find((x) => x.id === id)!;
        service.onEnd(id);
        if (service.stuck && id === 'cs_1') return Promise.reject(new Error('no answer'));
        if (page.status !== 'open') return Promise.reject(new Error('only an open page can be ended'));
        page.status = 'expired';
        return Promise.resolve({ ...page });
      },
    } },
  };
  /** The platform knows the token, or no longer does. */
  const session = { known: true };
  const press = (body: Row, signedIn = true) => handleCreateCheckout(
    new Request('https://edge/create-checkout', { method: 'POST', headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', ...(signedIn ? { Authorization: 'Bearer jwt' } : {}) }, body: JSON.stringify(body) }),
    {
      stripeClient, adminClient: () => client, rateLimit: () => Promise.resolve(true),
      userClient: () => ({ auth: { getUser: () => Promise.resolve(session.known ? { data: { user: { id: ME, email: 'me@example.test' } }, error: null } : { data: { user: null }, error: { message: 'signed out' } }) }, rpc: () => Promise.resolve({ data: false, error: null }) }),
      // deno-lint-ignore no-explicit-any
    } as any,
  );
  return { tables, me: tables.profiles[0], made, removed, pages, asked, hold, client, press, plans, service, openPages, stripeClient, session, unread, written };
}

scopedEnv.test('one account, one customer: two pages opened at once are the same customer\'s, and the other is taken away', async () => {
  const d = makeDoor();
  let go = () => {};
  d.hold.customers = new Promise<void>((r) => { go = r; });
  const both = [d.press({ product: 'credits_25' }), d.press({ product: 'credits_25' })];
  while (d.made.length < 2) await new Promise((r) => setTimeout(r, 1));
  go();
  assertEquals((await Promise.all(both)).map((r) => r.status), [200, 200]);
  assertEquals(d.pages.map((p) => p.customer), [d.me.stripe_customer_id, d.me.stripe_customer_id]);
  assertEquals(d.removed, d.made.filter((id) => id !== d.me.stripe_customer_id));
});

scopedEnv.test('one account, one customer: an account that names one makes no other', async () => {
  const d = makeDoor({ stripe_customer_id: 'cus_mine' });
  assertEquals((await d.press({ product: 'credits_25' })).status, 200);
  assertEquals([d.made, d.me.stripe_customer_id, d.pages[0].customer], [[], 'cus_mine', 'cus_mine']);
});

scopedEnv.test('an account opens thirty payment pages an hour, whatever it buys; the next is refused and makes nothing', async () => {
  const d = makeDoor();
  const buys = [{ product: 'credits_25' }, { product: 'single_dossier', checkoutToken: 't'.repeat(40) }];
  for (let i = 0; i < 30; i++) assertEquals((await d.press(buys[i % 2])).status, 200);
  for (const buy of buys) {
    const res = await d.press(buy);
    assertEquals([res.status, (await res.json()).error], [429, 'Too many checkout attempts. Try again later.']);
  }
  assertEquals(d.pages.length, 30);
  const counted = d.asked.filter(([fn]) => fn === 'ingest_check_rate').map(([, a]) => a);
  assertEquals(new Set(counted.map((a) => JSON.stringify(a))), new Set([JSON.stringify({ p_key: `cco:u:${ME}`, p_max: 30, p_window_seconds: 3600 })]));
  // A buyer without an account is held by the address's own limit, not by an account's.
  assertEquals((await d.press(buys[1], false)).status, 200);
});

scopedEnv.test('a count that could not be read opens no page (429)', async () => {
  const d = makeDoor();
  d.client.rpc = () => Promise.resolve({ data: null, error: { message: 'no answer' } } as never);
  assertEquals((await d.press({ product: 'credits_25' })).status, 429);
  assertEquals([d.made, d.pages], [[], []]);
});

scopedEnv.test('one payment\'s token carries one settlement: the first one sent with it stands', async () => {
  const d = makeDoor();
  const buy = (name: string) => d.press({ product: 'single_dossier', checkoutToken: 't'.repeat(40), settlement: { name } }, false);
  for (const name of ['Ashford', 'Bramble', 'Coldwater']) assertEquals((await buy(name)).status, 200);
  assertEquals(d.tables.dossier_purchases.map((r) => r.settlement), [{ name: 'Ashford' }]);
  // Another purchase has a token of its own, and carries its own.
  await d.press({ product: 'single_dossier', checkoutToken: 'u'.repeat(40), settlement: { name: 'Bramble' } }, false);
  assertEquals(d.tables.dossier_purchases.length, 2);
});

const MINE = { stripe_customer_id: 'cus_mine' };
const refused = async (res: Response) => [res.status, (await res.json()).error];

scopedEnv.test('a Founder holds the plan for life: refused, and nothing is made', async () => {
  for (const names of [MINE, {}]) {
    const d = makeDoor({ ...names, tier: 'premium', is_founder: true });
    assertEquals(await refused(await d.press({ product: 'premium', redeemCode: 'SFC-ANYCODE00000' })), [409, 'already_subscribed']);
    assertEquals([d.made, d.pages, d.asked.some(([fn]) => fn === 'reserve_redemption')], [[], [], false]);
    // What it does not hold is sold to it as before.
    for (const product of ['surveyor', 'credits_25']) assertEquals((await d.press({ product })).status, 200, product);
  }
});

scopedEnv.test('the payment service is the judge: where it knows no standing plan one is sold, whatever the account\'s record says', async () => {
  for (const [names, plans] of [[MINE, []], [MINE, [plan('canceled')]], [{}, []]] as Array<[Row, Row[]]>) {
    const d = makeDoor({ ...names, tier: 'premium', stripe_subscription_id: 'sub_unknown' }, plans);
    assertEquals([(await d.press({ product: 'premium' })).status, d.pages.length], [200, 1]);
  }
  // And where one stands there it refuses, whatever the record says.
  assertEquals(await refused(await makeDoor({ ...MINE, tier: 'free' }, [plan('active')]).press({ product: 'premium' })), [409, 'already_subscribed']);
});

scopedEnv.test('a plan that stands at the payment service is a plan, whether or not its notice was heard; one that is over is not', async () => {
  for (const status of ['active', 'trialing', 'past_due', 'unpaid', 'paused']) {
    for (const own of [plan(status), plan(status, null), plan(status, null, 'price_of_old')]) {
      const d = makeDoor(MINE, [own]);
      assertEquals(await refused(await d.press({ product: 'premium' })), [409, 'already_subscribed'], status);
      assertEquals(d.pages, []);
      assertEquals((await d.press({ product: 'surveyor' })).status, 200);
    }
    for (const own of [plan(status, 'surveyor'), plan(status, null, 'price_surveyor')]) {
      const d = makeDoor(MINE, [own]);
      assertEquals(await refused(await d.press({ product: 'surveyor' })), [409, 'already_subscribed'], status);
      assertEquals((await d.press({ product: 'premium' })).status, 200);
    }
  }
  for (const status of ['canceled', 'incomplete', 'incomplete_expired']) assertEquals((await makeDoor(MINE, [plan(status)]).press({ product: 'premium' })).status, 200, status);
});

scopedEnv.test('one page for a plan: a newer one ends the older of the same plan, and no other', async () => {
  const d = makeDoor(MINE);
  for (const product of ['premium', 'surveyor', 'credits_25', 'credits_25', 'premium', 'premium']) {
    d.service.clock += 1;
    const res = await d.press({ product });
    assertEquals([res.status, (await res.json()).url], [200, `https://pay.test/${d.pages.length}`]);
  }
  assertEquals(d.openPages(), ['cs_2', 'cs_3', 'cs_4', 'cs_6']);
});

scopedEnv.test('two tabs at the same moment: one page stays open, and both are led to it', async () => {
  const d = makeDoor(MINE);
  const both = await Promise.all([d.press({ product: 'premium' }), d.press({ product: 'premium' })]);
  const urls = await Promise.all(both.map(async (r) => (await r.json()).url));
  assertEquals([d.openPages(), urls], [['cs_2'], ['https://pay.test/2', 'https://pay.test/2']]);
});

scopedEnv.test('an older page paid at that very moment: the plan stands, listed by then or not, and no page is made', async () => {
  for (const listed of [[plan('active')], [plan('incomplete')], []]) {
    const d = makeDoor(MINE);
    await d.press({ product: 'premium' });
    d.service.clock += 1;
    d.service.onEnd = () => { d.service.pages[0].status = 'complete'; d.plans.push(...listed); };
    assertEquals(await refused(await d.press({ product: 'premium', redeemCode: 'SFC-ANYCODE00000' })), [409, 'already_subscribed']);
    assertEquals([d.pages.length, d.openPages(), d.asked.some(([fn]) => fn === 'reserve_redemption')], [1, [], false]);
  }
});

scopedEnv.test('a page opened beside this one and paid at that very moment: the plan stands, and this one is ended', async () => {
  for (const older of [true, false]) {
    const d = makeDoor(MINE);
    // It is opened after this customer's open pages were asked for, and before this page was made.
    const list = d.stripeClient.checkout.sessions.list;
    let asked = 0;
    d.stripeClient.checkout.sessions.list = (q: Row) => {
      if (++asked === 2) d.service.pages.push({ id: 'cs_0', url: 'https://pay.test/0', created: older ? -1 : 1, status: 'open', customer: 'cus_mine', metadata: { product: 'premium' } });
      return list(q);
    };
    d.service.onEnd = (id) => { if (id === 'cs_0') d.service.pages.find((x) => x.id === 'cs_0')!.status = 'complete'; };
    const res = await d.press({ product: 'premium' });
    // Where the other one is the newer, both are led to it, and it is the one that stays.
    if (older) assertEquals(await refused(res), [409, 'already_subscribed']);
    else assertEquals([res.status, (await res.json()).url], [200, 'https://pay.test/0']);
    assertEquals(d.openPages(), older ? [] : ['cs_0']);
  }
});

scopedEnv.test('a question the payment service does not answer is loud: no page is made, or the one made is ended', async () => {
  const silent = () => Promise.reject(new Error('no answer'));
  const plans = makeDoor(MINE);
  plans.stripeClient.subscriptions.list = silent;
  const pages = makeDoor(MINE);
  pages.stripeClient.checkout.sessions.list = silent;
  for (const d of [plans, pages]) {
    assertEquals((await d.press({ product: 'premium' })).status, 400);
    assertEquals(d.pages, []);
  }
  const later = makeDoor(MINE);
  const list = later.stripeClient.checkout.sessions.list;
  let asked = 0;
  later.stripeClient.checkout.sessions.list = (q: Row) => ++asked === 2 ? silent() : list(q);
  assertEquals((await later.press({ product: 'premium' })).status, 400);
  assertEquals([later.pages.length, later.openPages()], [1, []]);
});

scopedEnv.test('an older page that could not be ended: no new one is made', async () => {
  const d = makeDoor(MINE);
  await d.press({ product: 'premium' });
  d.service.clock += 1;
  d.service.stuck = true;
  assertEquals((await d.press({ product: 'premium' })).status, 400);
  assertEquals([d.pages.length, d.openPages()], [1, ['cs_1']]);
});

scopedEnv.test('a purchase for a saved settlement is its account\'s: a session that is no longer known is refused before anything is sold', async () => {
  const d = makeDoor(MINE);
  d.tables.settlements = [{ id: 'save_1', user_id: ME }];
  const buy = { product: 'single_dossier', checkoutToken: 't'.repeat(40), saveId: 'save_1' };
  d.session.known = false;
  assertEquals((await d.press(buy)).status, 400);
  assertEquals((await d.press(buy, false)).status, 400); // and one that sends no session at all
  assertEquals(d.pages, []);
  // A settlement of the page itself is sold to such a buyer as to one without an account.
  assertEquals((await d.press({ product: 'single_dossier', checkoutToken: 'u'.repeat(40), settlement: { name: 'Ashford' } })).status, 200);
  assertEquals((d.pages[0].metadata as Row).anonymous, 'true');
  // Signed in, it is bound to the settlement.
  d.session.known = true;
  assertEquals((await d.press(buy)).status, 200);
  assertEquals([(d.pages[1].metadata as Row).save_id, (d.pages[1].metadata as Row).supabase_user_id], ['save_1', ME]);
});

scopedEnv.test('a settlement of up to a mebibyte is sold, and a larger one is refused before anything is made', async () => {
  const d = makeDoor();
  const buy = (kib: number, token: string) => d.press({ product: 'single_dossier', checkoutToken: token.repeat(40), settlement: { blob: 'x'.repeat(kib * 1024) } }, false);
  assertEquals((await buy(1000, 'a')).status, 200);
  assertEquals((await buy(1025, 'b')).status, 413);
  assertEquals([d.pages.length, d.tables.dossier_purchases.length], [1, 1]);
});

scopedEnv.test('a token that was paid with takes no settlement any more: signed in or not, while its settlement is kept and after', async () => {
  const token = 't'.repeat(40);
  const kept = { name: 'Ashford' };
  for (const signedIn of [true, false]) {
    for (const row of [{ settlement: kept }, { settlement: null }]) {
      const d = makeDoor(MINE);
      const paid = { checkout_token: token, stripe_session_id: 'cs_paid', ...row };
      d.tables.dossier_purchases = [{ ...paid }];
      for (const settlement of [kept, { name: 'Bramble' }, undefined]) {
        assertEquals((await d.press({ product: 'single_dossier', checkoutToken: token, settlement }, signedIn)).status, 400);
      }
      assertEquals([d.pages, d.tables.dossier_purchases], [[], [paid]]);
      // Another purchase has a token of its own.
      assertEquals((await d.press({ product: 'single_dossier', checkoutToken: 'u'.repeat(40), settlement: kept }, signedIn)).status, 200);
    }
  }
  // Not paid yet, it opens a page again: turned back at the payment, a buyer is not turned away here.
  const open = makeDoor();
  for (let i = 0; i < 2; i++) assertEquals((await open.press({ product: 'single_dossier', checkoutToken: token, settlement: kept }, false)).status, 200);
  const unread = makeDoor();
  unread.unread.add('dossier_purchases');
  assertEquals((await unread.press({ product: 'single_dossier', checkoutToken: token, settlement: kept }, false)).status, 400);
  assertEquals([unread.pages, unread.tables.dossier_purchases], [[], []]);
});

scopedEnv.test('a plan that begins to stand between the page\'s making and its handing out: refused, and the page is ended', async () => {
  const d = makeDoor(MINE);
  const { create } = d.stripeClient.checkout.sessions;
  d.stripeClient.checkout.sessions.create = (q: Row) => { d.plans.push(plan('active')); return create(q); };
  assertEquals(await refused(await d.press({ product: 'premium' })), [409, 'already_subscribed']);
  assertEquals([d.pages.length, d.openPages()], [1, []]);
});

scopedEnv.test('a customer whose writing had no answer: the account is asked, and it is taken away only where the account names another or none', async () => {
  const lost = () => ({ data: null, error: { message: 'no answer' } });
  // It was written after all: it is the one that is used, and it stays.
  const d = makeDoor();
  d.written.answer = lost;
  assertEquals((await d.press({ product: 'credits_25' })).status, 200);
  assertEquals([d.pages[0].customer, d.me.stripe_customer_id, d.removed], ['cus_1', 'cus_1', []]);
  // The account cannot be asked either: nothing is taken away, and nothing is sold.
  const unknown = makeDoor();
  unknown.written.answer = lost;
  unknown.unread.add('profiles after the write');
  assertEquals((await unknown.press({ product: 'credits_25' })).status, 400);
  assertEquals([unknown.pages, unknown.removed], [[], []]);
  // It names none: the new one is taken away, and nothing is sold.
  const none = makeDoor();
  none.written.answer = () => { none.me.stripe_customer_id = null; return lost(); };
  assertEquals((await none.press({ product: 'credits_25' })).status, 400);
  assertEquals([none.pages, none.removed], [[], ['cus_1']]);
});

scopedEnv.test('one page for one saved settlement: a newer one ends the older, two at the same moment are led to one, and one just paid refuses', async () => {
  const door = () => { const d = makeDoor(MINE); d.tables.settlements = [{ id: 'save_1', user_id: ME }, { id: 'save_2', user_id: ME }]; return d; };
  const buy = (saveId: string, token: string) => ({ product: 'single_dossier', checkoutToken: token.repeat(40), saveId });
  const d = door();
  for (const [saveId, token] of [['save_1', 'a'], ['save_2', 'b'], ['save_1', 'c']]) { d.service.clock += 1; assertEquals((await d.press(buy(saveId, token))).status, 200); }
  // A PDF of the page itself is no saved settlement's, and holds none up.
  await d.press({ product: 'single_dossier', checkoutToken: 'd'.repeat(40), settlement: { name: 'Ashford' } });
  assertEquals(d.openPages(), ['cs_2', 'cs_3', 'cs_4']);

  const together = door();
  const urls = await Promise.all((await Promise.all([together.press(buy('save_1', 'a')), together.press(buy('save_1', 'b'))])).map(async (r) => (await r.json()).url));
  assertEquals([together.openPages(), urls], [['cs_2'], ['https://pay.test/2', 'https://pay.test/2']]);

  const paid = door();
  await paid.press(buy('save_1', 'a'));
  paid.service.onEnd = () => { paid.service.pages[0].status = 'complete'; };
  assertEquals(await refused(await paid.press(buy('save_1', 'b'))), [409, 'already_entitled']);
  assertEquals([paid.pages.length, paid.openPages()], [1, []]);
});

/** One code, whose seat is bound to a page; `lost` answers of the binding are refused first. */
function withACode(lost: number) {
  const d = makeDoor(MINE);
  const { rpc } = d.client;
  const seat = { session: null as string | null, status: 'free', asked: 0 };
  d.client.rpc = (fn: string, args: Row) => {
    const say = (data: unknown) => Promise.resolve({ data, error: null } as never);
    if (fn === 'reserve_redemption') { if (seat.status === 'reserved') return say({ ok: false, reason: 'checkout_open', stripe_session_id: seat.session }); Object.assign(seat, { status: 'reserved', session: null }); return say({ ok: true, redemption_id: 'red_1', kind: 'free_month', stripe_coupon_id: 'coupon' }); }
    if (fn === 'bind_redemption_session') {
      if (++seat.asked <= lost) return Promise.resolve({ data: null, error: { message: 'no answer' } } as never);
      seat.session = args.p_session_id as string;
      return say({ ok: true });
    }
    if (fn === 'revert_redemption') { if (seat.session !== args.p_session_id) return say({ ok: false }); seat.status = 'reverted'; return say({ ok: true }); }
    return rpc(fn, args);
  };
  return { d, seat };
}

scopedEnv.test('a code whose page could not be written on its seat: asked once more, then the page is ended, and the seat is given back', async () => {
  const buy = { product: 'premium', redeemCode: 'SFC-MONTH0000000' };
  const once = withACode(1);
  assertEquals((await once.d.press(buy)).status, 200);
  assertEquals([once.seat.session, once.d.openPages()], ['cs_1', ['cs_1']]);
  const twice = withACode(2);
  assertEquals((await twice.d.press(buy)).status, 400);
  assertEquals([twice.d.openPages(), twice.seat.status], [[], 'reverted']);
});

scopedEnv.test('led to another press\'s page, a buyer whose code rode the one that ended is told that it does not ride this one', async () => {
  const { d } = withACode(0);
  const list = d.stripeClient.checkout.sessions.list;
  let asked = 0;
  d.stripeClient.checkout.sessions.list = (q: Row) => {
    if (++asked === 2) d.service.pages.push({ id: 'cs_0', url: 'https://pay.test/0', created: 1, status: 'open', customer: 'cus_mine', metadata: { product: 'premium' } });
    return list(q);
  };
  const res = await (await d.press({ product: 'premium', redeemCode: 'SFC-MONTH0000000' })).json();
  assertEquals(res, { url: 'https://pay.test/0', redeemNotice: 'That code could not be applied, so this purchase continues at the regular price.' });
  // Its own page tells nothing: the code rides it.
  assertEquals('redeemNotice' in await (await withACode(0).d.press({ product: 'premium', redeemCode: 'SFC-MONTH0000000' })).json(), false);
});

scopedEnv.test('purchases are closed unless PURCHASES_OPEN is exactly true, and a pack of credits where CREDITS_OPEN is false: nothing is asked, stored or opened', async () => {
  const opened = Deno.env.get('PURCHASES_OPEN');
  try {
    for (const value of [null, '', 'True', '1', 'yes', ' true']) {
      if (value === null) Deno.env.delete('PURCHASES_OPEN'); else Deno.env.set('PURCHASES_OPEN', value);
      Deno.env.set('CREDITS_OPEN', 'false');
      const d = makeDoor();
      for (const buy of [{ product: 'credits_25' }, { product: 'premium' }, { product: 'single_dossier', checkoutToken: 't'.repeat(40), settlement: { name: 'Vale' } }]) {
        const res = await d.press(buy);
        assertEquals([res.status, await res.json()], [403, { error: 'purchases_not_open' }]);
      }
      assertEquals([d.pages, d.made, d.asked, d.me.stripe_customer_id ?? null], [[], [], [], null]);
    }
  } finally {
    Deno.env.set('PURCHASES_OPEN', opened ?? 'true');
    Deno.env.delete('CREDITS_OPEN');
  }
  assertEquals((await makeDoor().press({ product: 'credits_25' })).status, 200);
});
