/**
 * deletionsByHand.test.ts: accounts waiting for deletion are closed by hand with the second key, never before the
 * promised day. The real handler runs over a database that only records. Nothing here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  OWNER_EMAIL: 'owner@example.test',
  DELETION_GRACE_DAYS: null,
  RESEND_API_KEY: null,
  RESEND_FROM_EMAIL: null,
});
const { handleAccountActions } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
const ME = '22222222-2222-4222-8222-222222222222';
const PHRASE = 'CLOSE ACCOUNTS';

/** A token whose claims name how, and how many seconds ago, its holder signed in. */
const bearer = (ageS: number, method = 'password') => {
  const claims = { amr: [{ method, timestamp: Math.floor(Date.now() / 1000) - ageS }] };
  return `Bearer h.${btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.s`;
};

/** The staff's desk: who calls, whether their account stands, and everything that was asked of the database. */
function makeDesk(o: { role?: string; email?: string; stands?: boolean | null } = {}) {
  const email = o.email ?? 'staff@example.test';
  const asked: Array<[string, Row]> = [];
  const client = {
    from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { role: o.role ?? 'admin', email }, error: null }) }) }) }),
    rpc: (fn: string, args: Row) => {
      asked.push([fn, args]);
      if (fn === 'account_is_active') {
        const stands = o.stands === undefined ? true : o.stands;
        return Promise.resolve({ data: stands, error: stands === null ? { message: 'no answer' } : null });
      }
      if (fn === 'process_account_deletions') return Promise.resolve({ data: { queued: 0, ids: [] }, error: null });
      return Promise.resolve({ data: [], error: null });
    },
  };
  const press = (body: Row = {}, authorization = bearer(0)) => handleAccountActions(
    new Request('https://edge/account-actions', {
      method: 'POST',
      headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: authorization },
      body: JSON.stringify({ action: 'process_deletions', confirm: { typedDeletionPhrase: PHRASE }, ...body }),
    }),
    {
      adminClient: () => client, stripeClient: () => null,
      userClient: () => ({ auth: { getUser: () => Promise.resolve({ data: { user: { id: ME, email } }, error: null }) } }),
      // deno-lint-ignore no-explicit-any
    } as any,
  );
  /** What the closing itself was asked: the processor first, then the queue. */
  const closings = () => asked.filter(([fn]) => fn !== 'account_is_active');
  return { asked, closings, press };
}

scopedEnv.test('waiting accounts are closed by hand by staff whose own account stands, with the phrase and a fresh password', async () => {
  for (const who of [{ role: 'admin' }, { role: 'developer' }, { role: 'user', email: 'owner@example.test' }]) {
    const desk = makeDesk(who);
    const res = await desk.press();
    assertEquals([res.status, (await res.json()).success], [200, true]);
    assertEquals(desk.closings()[0], ['process_account_deletions', { p_actor: ME, p_grace_days: 7, p_limit: 500 }]);
  }
});

scopedEnv.test('a caller whose own account does not stand closes none', async () => {
  for (const stands of [false, null]) {
    for (const who of [{ role: 'admin' }, { role: 'user', email: 'owner@example.test' }]) {
      const desk = makeDesk({ ...who, stands });
      const res = await desk.press();
      assertEquals([res.status, (await res.json()).error], [403, 'Account is not active']);
      assertEquals(desk.asked, [['account_is_active', { p_uid: ME }]]);
    }
  }
});

scopedEnv.test('a caller without the role closes none, whatever keys they bring', async () => {
  for (const role of ['user', 'support']) {
    const desk = makeDesk({ role });
    const res = await desk.press();
    assertEquals([res.status, (await res.json()).error], [403, 'Insufficient privileges']);
    assertEquals(desk.closings(), []);
  }
});

scopedEnv.test('no account is closed by hand without the typed phrase, letter for letter', async () => {
  const none = [
    undefined, null, 'CLOSE ACCOUNTS', [PHRASE], {}, { typedDeletionPhrase: null }, { typedDeletionPhrase: '' },
    { typedDeletionPhrase: 'close accounts' }, { typedDeletionPhrase: 'SEND TO ALL' }, { typedDeletionPhrase: [PHRASE] },
    { typedBroadcastPhrase: PHRASE }, { typedTargetId: PHRASE },
  ];
  for (const confirm of none) {
    const desk = makeDesk();
    assertEquals([(await desk.press({ confirm })).status, desk.closings()], [403, []], JSON.stringify(confirm));
  }
});

scopedEnv.test('no account is closed by hand without a fresh password', async () => {
  for (const authorization of ['Bearer jwt', bearer(400), bearer(-400), bearer(0, 'otp'), bearer(0, 'oauth')]) {
    const desk = makeDesk();
    assertEquals([(await desk.press({}, authorization)).status, desk.closings()], [403, []]);
  }
});

scopedEnv.test('the days are never fewer than the promised ones, whatever is asked', async () => {
  const askedAndTaken: Array<[unknown, number]> = [
    [undefined, 7], [0, 7], [1, 7], [6, 7], [6.9, 7], [-1, 7], [null, 7], ['', 7], ['0', 7], [false, 7], [[], 7], ['x', 7], [366, 7],
    [7, 7], [8, 8], ['30', 30], [365, 365],
  ];
  for (const [graceDays, taken] of askedAndTaken) {
    const desk = makeDesk();
    assertEquals((await desk.press({ graceDays })).status, 200);
    assertEquals(desk.closings()[0][1].p_grace_days, taken, `asked ${JSON.stringify(graceDays)}`);
  }
});

scopedEnv.test('where the mail promises more days, a closing by hand waits as long', async () => {
  const promisedAskedTaken: Array<[string, unknown, number]> = [
    ['14', undefined, 14], ['14', 0, 14], ['14', 7, 14], ['14', 30, 30],
    ['0', undefined, 7], ['0', 0, 7], ['3', 5, 7], ['3', 9, 9],
  ];
  for (const [promised, graceDays, taken] of promisedAskedTaken) {
    Deno.env.set('DELETION_GRACE_DAYS', promised);
    const desk = makeDesk();
    assertEquals((await desk.press({ graceDays })).status, 200);
    assertEquals(desk.closings()[0][1].p_grace_days, taken, `promised ${promised}, asked ${JSON.stringify(graceDays)}`);
  }
});
