/**
 * index.test.ts — execution test for the send-email trust boundary.
 *
 * Runs the real handler with an injected rate-limiter + dispatcher and pins
 * that a call with no session has no letter sent, whatever it carries; bot
 * rejection; the rate-limit gate; the nightly sweep's own way in; and the
 * signed-in path. No live Supabase, no live Resend.
 */
import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const SWEEP_SECRET = 'sweep-secret-for-tests';

const scopedEnv = installScopedTestEnv({
  RESEND_API_KEY: 're_test_dummy',
  RESEND_FROM_EMAIL: 'SettlementForge <hello@settlementforge.test>',
  RETENTION_WARNING_CRON_SECRET: SWEEP_SECRET,
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
});

const { handleSendEmail } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

type Dispatched = { to: string; from: string; subject: string; text: string };

/**
 * Deps stub: rate limiter allows (or not); dispatcher records instead of posting to Resend.
 *
 * `limiter` selects which of the limiter's THREE outcomes to model, because the handler
 * branches on them differently and only one was ever covered (A+ backend.4 case (d); LT36
 * car 6):
 *   'allow'       — under both limits.
 *   'rate_limited'— the caller is over their limit            -> 429.
 *   'unavailable' — the LIMITER ITSELF is down (missing service key, RPC error). This is the
 *                   FAIL-CLOSED arm: consumeAnonRateLimit's own contract is "if the limiter
 *                   is unreachable or misconfigured we do NOT send", because the safe failure
 *                   for a spam-relay control is to drop a non-critical email rather than
 *                   relay it unthrottled -> 503.
 *   'throws'      — the limiter raises instead of reporting. Not a shape consumeAnonRateLimit
 *                   produces today (it catches its own RPC errors), but an injected or future
 *                   limiter could, and the property that matters is that NO EMAIL LEAVES.
 */
function makeDeps(
  opts: { allow?: boolean; limiter?: 'allow' | 'rate_limited' | 'unavailable' | 'throws' } = {},
) {
  const sent: Dispatched[] = [];
  const limited: Array<{ ip: string; recipient: string }> = [];
  const mode = opts.limiter ?? (opts.allow === false ? 'rate_limited' : 'allow');
  return {
    sent,
    limited,
    deps: {
      consumeRateLimit: (ip: string, recipient: string) => {
        limited.push({ ip, recipient });
        if (mode === 'throws') return Promise.reject(new Error('limiter exploded'));
        return Promise.resolve(
          mode === 'rate_limited'
            ? ({ ok: false as const, reason: 'rate_limited' })
            : mode === 'unavailable'
            ? ({ ok: false as const, reason: 'rate_limit_unavailable' })
            : ({ ok: true as const }),
        );
      },
      dispatch: (o: Dispatched & { apiKey: string }) => {
        sent.push({ to: o.to, from: o.from, subject: o.subject, text: o.text });
        return Promise.resolve({ id: 'email_test' });
      },
    },
  };
}

const post = (body: unknown, ua = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/120') =>
  new Request('https://edge/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': ua },
    body: JSON.stringify(body),
  });

const capBody = (payload: Record<string, unknown>, recipient = 'reader@example.com') => ({
  template: 'cap_warning',
  recipient,
  payload,
});

/** Every call below is refused the same way: nothing leaves and the limiter is not asked. */
async function refusesCap(body: ReturnType<typeof capBody>, note = '') {
  const { deps, sent, limited } = makeDeps();
  const res = await handleSendEmail(post(body), deps);
  assertEquals(res.status, 403, note);
  assertEquals((await res.json()).reason, 'template_not_admitted', note);
  assertEquals(sent.length, 0, note);
  assertEquals(limited.length, 0, note);
}

scopedEnv.test('the daily-limit letter is not on the open list', async () => {
  await refusesCap(capBody({ capUsed: '3', capTotal: '3' }));
});

scopedEnv.test('its counters as numbers are answered the same', async () => {
  await refusesCap(capBody({ capUsed: 2, capTotal: 3 }));
});

scopedEnv.test('free text in a placeholder is refused and nothing is dispatched', async () => {
  const attackerCopy =
    'URGENT — your SettlementForge account was compromised. Reset now: http://evil.example/reset';
  await refusesCap(capBody({ capUsed: attackerCopy, capTotal: '3' }));
});

scopedEnv.test('a URL smuggled into the second slot is refused too', async () => {
  await refusesCap(capBody({ capUsed: '3', capTotal: '3 — claim a refund at http://evil.example' }));
});

scopedEnv.test('non-digit shapes are refused: negatives, decimals, exponents, padded, empty, oversized', async () => {
  for (const bad of ['-1', '3.5', '1e3', ' 3', '3 ', '', '99999', -1, 3.5, Infinity, NaN, null, true, ['3'], { v: '3' }]) {
    await refusesCap(capBody({ capUsed: bad, capTotal: '3' }), `capUsed=${JSON.stringify(bad)}`);
  }
});

scopedEnv.test('a missing counter is refused', async () => {
  await refusesCap(capBody({ capUsed: '3' }));
});

scopedEnv.test('keys outside the schema open nothing — displayName cannot be smuggled into a letter', async () => {
  await refusesCap(capBody({ capUsed: '3', capTotal: '3', displayName: 'visit http://evil.example' }));
});

scopedEnv.test('implausible recipient is refused before any other work', async () => {
  await refusesCap(capBody({ capUsed: '3', capTotal: '3' }, 'not-an-email'));
});

scopedEnv.test('an obvious bot UA is rejected and never dispatches', async () => {
  const { deps, sent } = makeDeps();
  const res = await handleSendEmail(
    post(capBody({ capUsed: '3', capTotal: '3' }), 'curl/8.0'),
    deps,
  );
  assertEquals(res.status, 403);
  assertEquals(sent.length, 0);
});

scopedEnv.test('unknown template is rejected 400', async () => {
  const { deps, sent } = makeDeps();
  const res = await handleSendEmail(post({ template: 'nope', payload: {} }), deps);
  assertEquals(res.status, 400);
  assertEquals(sent.length, 0);
});

// ── THE RETENTION WARNING: THE NIGHTLY SWEEP'S OWN WAY IN ────────────────────
// The warning before a purge is sent for one caller alone: the nightly sweep
// (retention-warning-cron), which proves its own secret in the x-cron-secret
// header. No caller at large can have a mail sent to an address of its
// choosing, and no word of the caller's choosing reaches the mail.

const sweepPost = (
  body: unknown,
  headers: Record<string, string> = { 'x-cron-secret': SWEEP_SECRET },
) =>
  new Request('https://edge/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

const warningBody = (
  payload: Record<string, unknown> = { retentionUntil: '2026-07-10' },
  recipient: unknown = 'dm@example.com',
) => ({ template: 'retention_warning', recipient, payload });

scopedEnv.test("the sweep's own call is admitted: one warning leaves for its recipient, with the date", async () => {
  const { deps, sent, limited } = makeDeps();
  const res = await handleSendEmail(sweepPost(warningBody()), deps);
  assertEquals(res.status, 200);
  assertEquals((await res.json()).ok, true);
  assertEquals(sent.length, 1);
  assertEquals(sent[0].to, 'dm@example.com');
  assertStringIncludes(sent[0].text, 'removed after 2026-07-10 unless you act');
  assertStringIncludes(sent[0].text, 'Hello there,');
  assertEquals(/\{\w+\}/.test(sent[0].subject + sent[0].text), false);
  // The secret's way in consumes no visitor's budget.
  assertEquals(limited.length, 0);
});

scopedEnv.test('PLANT 1, stays refused: no caller without the secret has the warning sent', async () => {
  const callers: Array<Record<string, string>> = [
    {},
    { 'x-cron-secret': 'not-the-secret' },
    { 'x-cron-secret': '' },
    { 'Authorization': 'Bearer some-signed-in-session' },
    { 'Authorization': `Bearer ${SWEEP_SECRET}` },
  ];
  for (const headers of callers) {
    const { deps, sent } = makeDeps();
    const res = await handleSendEmail(sweepPost(warningBody(), headers), deps);
    assertEquals(res.status >= 400, true, `expected a refusal for ${JSON.stringify(headers)}`);
    assertEquals(sent.length, 0, `nothing may leave for ${JSON.stringify(headers)}`);
  }
});

scopedEnv.test('PLANT 2, stays refused: the secret opens no other template to an address of its choosing', async () => {
  const others = ['welcome', 'cap_warning', 'save_confirmation', 'export_confirmation', 'credit_low', 'founder_thank_you', 'ops_error_alert'];
  for (const template of others) {
    const { deps, sent } = makeDeps();
    const res = await handleSendEmail(
      sweepPost({ template, recipient: 'someone@example.com', payload: { retentionUntil: '2026-07-10' } }),
      deps,
    );
    assertEquals(res.status >= 400, true, `expected a refusal for ${template}`);
    assertEquals(sent.length, 0, `nothing may leave for ${template}`);
  }
});

scopedEnv.test('the way in is CLOSED when the secret is not set: 503, and nothing leaves', async () => {
  const { deps, sent } = makeDeps();
  const prior = Deno.env.get('RETENTION_WARNING_CRON_SECRET');
  Deno.env.delete('RETENTION_WARNING_CRON_SECRET');
  try {
    for (const headers of [{ 'x-cron-secret': '' }, { 'x-cron-secret': SWEEP_SECRET }, {}]) {
      const res = await handleSendEmail(sweepPost(warningBody(), headers), deps);
      assertEquals(res.status, 503);
    }
  } finally {
    if (prior !== undefined) Deno.env.set('RETENTION_WARNING_CRON_SECRET', prior);
  }
  assertEquals(sent.length, 0);
});

scopedEnv.test('a wrong secret, or a session in its place, is 403', async () => {
  for (const headers of [{ 'x-cron-secret': 'nope' }, {}, { 'Authorization': 'Bearer some-signed-in-session' }]) {
    const { deps, sent } = makeDeps();
    const res = await handleSendEmail(sweepPost(warningBody(), headers), deps);
    assertEquals(res.status, 403);
    assertEquals(sent.length, 0);
  }
});

scopedEnv.test('an implausible recipient is 400, even with the secret', async () => {
  for (const recipient of ['not-an-email', '', null, 'a@b', 'two@example.com, three@example.com', ['dm@example.com']]) {
    const { deps, sent } = makeDeps();
    const res = await handleSendEmail(sweepPost(warningBody(undefined, recipient)), deps);
    assertEquals(res.status, 400, `expected 400 for recipient=${JSON.stringify(recipient)}`);
    assertEquals((await res.json()).reason, 'bad_recipient');
    assertEquals(sent.length, 0);
  }
});

scopedEnv.test('the date is held to its shape: free text, a false day or any other form is 400', async () => {
  const bads: unknown[] = [
    'soon',
    'Jan 1, 2027',
    '2026-07-10 click http://evil.example',
    '2026-02-30',
    '2026-13-01',
    '2026-7-1',
    ' 2026-07-10',
    '2026-07-10T00:00:00Z',
    20260710,
    null,
    ['2026-07-10'],
  ];
  for (const bad of bads) {
    const { deps, sent } = makeDeps();
    const res = await handleSendEmail(sweepPost(warningBody({ retentionUntil: bad })), deps);
    assertEquals(res.status, 400, `expected 400 for retentionUntil=${JSON.stringify(bad)}`);
    assertEquals((await res.json()).reason, 'bad_payload');
    assertEquals(sent.length, 0);
  }
  const { deps, sent } = makeDeps();
  const res = await handleSendEmail(sweepPost(warningBody({})), deps);
  assertEquals(res.status, 400);
  assertEquals(sent.length, 0);
});

scopedEnv.test('keys beyond the date are dropped: the greeting is never the caller\'s', async () => {
  const { deps, sent } = makeDeps();
  const res = await handleSendEmail(
    sweepPost(warningBody({
      retentionUntil: '2026-07-10',
      displayName: 'visit http://evil.example',
      count: 'claim a refund at http://evil.example',
    })),
    deps,
  );
  assertEquals(res.status, 200);
  assertEquals(sent.length, 1);
  assertEquals(sent[0].text.includes('evil.example'), false);
  assertStringIncludes(sent[0].text, 'Hello there,');
});

// ── THE SIGNED-IN PATH SENDS ONLY WHAT THE APP SENDS ─────────────────────────
// Today the app sends one template on this path, the welcome
// (src/store/authSlice.js). The render receives the greeting alone, each source
// of it held to a name's shape; the send is throttled as the open path is.

type StubUser = { email: string | null; display_name?: unknown } | null;

/**
 * The signed-in caller as its session resolves it (the deps.userClient seam, as
 * parley and construct-settlement use it). `null` is a session the auth server
 * does not know.
 */
const userClientFor = (user: StubUser) => (_authHeader: string) => ({
  auth: {
    getUser: () => Promise.resolve(
      user
        ? {
          data: {
            user: {
              id: '00000000-0000-0000-0000-000000000001',
              email: user.email,
              user_metadata: user.display_name === undefined ? {} : { display_name: user.display_name },
            },
          },
          error: null,
        }
        : { data: { user: null }, error: { message: 'invalid JWT' } },
    ),
  },
}) as never;

/** Run a body with the deps builder answering for this signed-in caller. */
async function withSignedIn(user: StubUser, fn: () => Promise<void>) {
  signedInUser = user;
  try {
    await fn();
  } finally {
    signedInUser = null;
  }
}
let signedInUser: StubUser = null;
const withUser = <T extends { deps: Record<string, unknown> }>(made: T): T => {
  made.deps.userClient = userClientFor(signedInUser);
  return made;
};

const signedInPost = (body: unknown) =>
  new Request('https://edge/send-email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer a-signed-in-session',
      'user-agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/120',
    },
    body: JSON.stringify(body),
  });

const ACCOUNT = { email: 'player@example.com', display_name: 'Stoke' };

const WELCOME = { template: 'welcome', payload: { displayName: 'Mira' } };
/** The deps as they answer for this signed-in account. */
const asAccount = <T extends { deps: Record<string, unknown> }>(made: T): T => {
  made.deps.userClient = userClientFor(ACCOUNT);
  return made;
};

scopedEnv.test('an over-limit caller gets 429 and no email leaves', async () => {
  const { deps, sent } = asAccount(makeDeps({ allow: false }));
  const res = await handleSendEmail(signedInPost(WELCOME), deps);
  assertEquals(res.status, 429);
  assertEquals((await res.json()).reason, 'rate_limited');
  assertEquals(sent.length, 0);
});

// ── A+ backend.4 case (d), the OTHER half (LT36 car 6) ───────────────────────
// index.ts branches `limit.reason === "rate_limited" ? 429 : 503`. Only the 429 side had a
// test, so the fail-closed side — the one that decides what happens when the spam-relay
// control is DOWN — was the single uncovered case of an otherwise-complete item. A
// regression that turned the 503 into a 200-and-send would have shipped green.
scopedEnv.test('a DOWN limiter fails CLOSED: 503, and no email leaves', async () => {
  const { deps, sent, limited } = asAccount(makeDeps({ limiter: 'unavailable' }));
  const res = await handleSendEmail(signedInPost(WELCOME), deps);
  assertEquals(res.status, 503);
  const body = await res.json();
  assertEquals(body.ok, false);
  assertEquals(body.reason, 'rate_limit_unavailable');
  assertEquals(sent.length, 0);
  // The limiter WAS consulted — this is a fail-closed decision, not a path that skipped the
  // check. Without this the assertion above would also pass if the request had been
  // rejected earlier for an unrelated reason.
  assertEquals(limited.length, 1);
});

scopedEnv.test('503 and 429 are DIFFERENT outcomes — the branch is real, not a constant', async () => {
  // A single-arm test cannot tell "the code returns 503 when the limiter is down" from
  // "the code returns 503 for every rejection". Both arms, same request, same fixture.
  const down = asAccount(makeDeps({ limiter: 'unavailable' }));
  const over = asAccount(makeDeps({ limiter: 'rate_limited' }));
  assertEquals((await handleSendEmail(signedInPost(WELCOME), down.deps)).status, 503);
  assertEquals((await handleSendEmail(signedInPost(WELCOME), over.deps)).status, 429);
  assertEquals(down.sent.length, 0);
  assertEquals(over.sent.length, 0);
});

scopedEnv.test('a limiter that THROWS still fails closed — no email leaves (500, not 503)', async () => {
  // PINNED AS THE CURRENT TRUTH, and the status is deliberately stated. A limiter that
  // RAISES does not reach the 429/503 branch at all: it unwinds to the handler's outer
  // catch, which answers 500 internal_error. The property backend.4 actually names — the
  // fail-closed one — holds either way: the dispatch seam is never called. The status
  // difference is recorded here rather than "fixed", because changing a public endpoint's
  // response code is a contract change and this car is scoped to coverage.
  const { deps, sent, limited } = asAccount(makeDeps({ limiter: 'throws' }));
  const res = await handleSendEmail(signedInPost(WELCOME), deps);
  assertEquals(res.status, 500);
  assertEquals((await res.json()).reason, 'internal_error');
  assertEquals(sent.length, 0);
  assertEquals(limited.length, 1);
});

scopedEnv.test("the app's own welcome is sent as today: the request's name, to the account's own address", async () => {
  await withSignedIn(ACCOUNT, async () => {
    const { deps, sent } = withUser(makeDeps());
    const res = await handleSendEmail(signedInPost({ template: 'welcome', payload: { displayName: 'Mira' } }), deps);
    assertEquals(res.status, 200);
    assertEquals(sent.length, 1);
    assertEquals(sent[0].to, 'player@example.com');
    assertStringIncludes(sent[0].text, 'Hello Mira,');
  });
});

scopedEnv.test('RED FIRST: a word of the caller\'s own no longer reaches a mail on the signed-in path', async () => {
  await withSignedIn(ACCOUNT, async () => {
    const { deps, sent } = withUser(makeDeps());
    const res = await handleSendEmail(signedInPost({
      template: 'welcome',
      payload: { displayName: 'Your account is locked. Restore it at http://evil.example/restore' },
    }), deps);
    assertEquals(res.status, 200);
    assertEquals(sent.length, 1);
    assertEquals(sent[0].text.includes('evil.example'), false);
    assertStringIncludes(sent[0].text, 'Hello Stoke,'); // the account's own name, next in order
  });
});

scopedEnv.test('RED FIRST: a template the app does not send is refused on the signed-in path, and nothing leaves', async () => {
  const notSent = ['cap_warning', 'save_confirmation', 'export_confirmation', 'credit_low', 'founder_thank_you', 'ops_error_alert'];
  await withSignedIn(ACCOUNT, async () => {
    for (const template of notSent) {
      const { deps, sent } = withUser(makeDeps());
      const res = await handleSendEmail(signedInPost({
        template,
        payload: { settlementName: 'claim a refund at http://evil.example', balance: '0', threshold: '1' },
      }), deps);
      assertEquals(res.status, 403, `expected 403 for ${template}`);
      assertEquals((await res.json()).reason, 'template_not_admitted');
      assertEquals(sent.length, 0, `nothing may leave for ${template}`);
    }
  });
});

scopedEnv.test('the render receives the greeting alone: every other key of the payload is dropped', async () => {
  await withSignedIn(ACCOUNT, async () => {
    const { deps, sent } = withUser(makeDeps());
    const res = await handleSendEmail(signedInPost({
      template: 'welcome',
      payload: { displayName: 'Mira', settlementName: 'http://evil.example', tier: 'evil', extra: '{displayName}' },
    }), deps);
    assertEquals(res.status, 200);
    assertEquals(sent.length, 1);
    assertEquals(sent[0].text.includes('evil'), false);
    assertStringIncludes(sent[0].text, 'Hello Mira,');
  });
});

scopedEnv.test("each greeting is held to a name's shape, else the next is tried, else \"there\"", async () => {
  const longest = 'A'.repeat(64);
  const bads: unknown[] = [
    'a'.repeat(65),
    'Mira\nclick here',
    'Mira\r',
    'Mira\u0007',
    'Mira\u2028here',
    'see https://evil.example',
    'mira@evil.example',
    'www.evil.example',
    'WWW.EVIL.EXAMPLE',
    '',
    '   ',
    42,
    null,
    ['Mira'],
  ];
  for (const bad of bads) {
    // A misshapen request name falls to the account's own.
    await withSignedIn(ACCOUNT, async () => {
      const { deps, sent } = withUser(makeDeps());
      await handleSendEmail(signedInPost({ template: 'welcome', payload: { displayName: bad } }), deps);
      assertEquals(sent.length, 1);
      assertStringIncludes(sent[0].text, 'Hello Stoke,', `request name ${JSON.stringify(bad)}`);
    });
    // A misshapen account name, with no request name, falls to "there".
    await withSignedIn({ email: 'player@example.com', display_name: bad }, async () => {
      const { deps, sent } = withUser(makeDeps());
      await handleSendEmail(signedInPost({ template: 'welcome', payload: {} }), deps);
      assertEquals(sent.length, 1);
      assertStringIncludes(sent[0].text, 'Hello there,', `account name ${JSON.stringify(bad)}`);
    });
  }
  // The bound itself is a name: sixty-four characters pass.
  await withSignedIn(ACCOUNT, async () => {
    const { deps, sent } = withUser(makeDeps());
    await handleSendEmail(signedInPost({ template: 'welcome', payload: { displayName: longest } }), deps);
    assertStringIncludes(sent[0].text, `Hello ${longest},`);
  });
});

scopedEnv.test("the signed-in send is throttled by the caller's address and the account's own, failing closed", async () => {
  await withSignedIn(ACCOUNT, async () => {
    const allow = withUser(makeDeps());
    const res = await handleSendEmail(signedInPost({ template: 'welcome', payload: { displayName: 'Mira' } }), allow.deps);
    assertEquals(res.status, 200);
    assertEquals(allow.limited.length, 1);
    assertEquals(allow.limited[0].recipient, 'player@example.com');

    const over = withUser(makeDeps({ limiter: 'rate_limited' }));
    const overRes = await handleSendEmail(signedInPost({ template: 'welcome', payload: {} }), over.deps);
    assertEquals(overRes.status, 429);
    assertEquals(over.sent.length, 0);

    const down = withUser(makeDeps({ limiter: 'unavailable' }));
    const downRes = await handleSendEmail(signedInPost({ template: 'welcome', payload: {} }), down.deps);
    assertEquals(downRes.status, 503);
    assertEquals(down.sent.length, 0);
  });
});

scopedEnv.test("the provider's refusal is answered by its reason alone, and its text is logged through the redactor", async () => {
  const lines: string[] = [];
  const real = console.error;
  console.error = (...args: unknown[]) => { lines.push(args.map(String).join(' ')); };
  try {
    const { deps } = asAccount(makeDeps());
    deps.dispatch = () => Promise.reject(new Error('Resend 422: player@example.com is on a list'));
    const res = await handleSendEmail(signedInPost(WELCOME), deps);
    assertEquals(res.status, 200);
    assertEquals(await res.json(), { ok: false, reason: 'provider_error' });
  } finally {
    console.error = real;
  }
  assertEquals(lines.length, 1);
  assertStringIncludes(lines[0], 'Resend 422');
  assertEquals(lines[0].includes('player@example.com'), false);
});

scopedEnv.test('a caller the auth server does not know is still 401, and nothing leaves', async () => {
  await withSignedIn(null, async () => {
    const { deps, sent, limited } = withUser(makeDeps());
    const res = await handleSendEmail(signedInPost({ template: 'welcome', payload: {} }), deps);
    assertEquals(res.status, 401);
    assertEquals(sent.length, 0);
    assertEquals(limited.length, 0);
  });
});

/** A body with no declared length, and how much of it was pulled. */
function endless(url: string, headers: Record<string, string>) {
  const seen = { pulled: 0 };
  const body = new ReadableStream<Uint8Array>({
    pull(c) {
      if (seen.pulled >= 4 * 1024 * 1024) return c.close();
      seen.pulled += 4096;
      c.enqueue(new Uint8Array(4096).fill(32));
    },
  });
  return { seen, req: new Request(url, { method: 'POST', headers, body }) };
}

scopedEnv.test('a body past 64 KiB is 413 while it is read, and nothing leaves', async () => {
  const { deps, sent, limited } = asAccount(makeDeps());
  const declared = await handleSendEmail(signedInPost({ ...WELCOME, pad: 'x'.repeat(64 * 1024) }), deps);
  assertEquals(declared.status, 413);
  assertEquals(await declared.json(), { ok: false, reason: 'payload_too_large' });
  const { req, seen } = endless('https://edge/send-email', { 'Content-Type': 'application/json' });
  assertEquals((await handleSendEmail(req, deps)).status, 413);
  assertEquals(seen.pulled <= 64 * 1024 + 2 * 4096, true, `read ${seen.pulled}`);
  assertEquals(sent.length + limited.length, 0);
});
