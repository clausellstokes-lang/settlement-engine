/**
 * index.test.ts — EXECUTION test of the retention-warning-cron trust boundary + sweep.
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT vitest).
 * The endpoint emails accounts, so it is triple-gated like pricing-resync-cron. This
 * RUNS the real handler with injected deps and asserts:
 *   - GET (any non-POST) → 405
 *   - env secret unset → 503 (fail closed)
 *   - wrong / missing x-cron-secret → 403 (constant-time compare)
 *   - config enabled:false → 200 { skipped: 'disabled' }
 *   - config read error → 503 { skipped: 'config_unavailable' } (fail closed)
 *   - happy path → sweeps both asset tables, groups by (owner, expiry), claims the
 *     dedup slot, resolves the email, sends once, and reports the summary; a second
 *     run over an already-claimed slot SKIPS (at-most-once)
 *   - send failure → counted as failed and the dedup claim is RELEASED (retry)
 */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { installScopedTestEnv } from "../_shared/scopedTestEnv.ts";

const SECRET = "correct-horse-battery-staple";

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: "https://stub.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service_role_dummy",
  RETENTION_WARNING_CRON_SECRET: SECRET,
});

const { handleRetentionWarningCron } = await import("./index.ts");
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

interface AssetRow { user_id: string; retention_expires_at: string }

/**
 * Recording admin-client stub. Routes the exact call chains the handler uses:
 * system_config read/upsert, the two asset-table sweeps, the dedup ledger
 * claim/release, and write_audit. `preClaimed` seeds already-warned slots.
 */
function makeAdminClient(opts: {
  cfg?: Record<string, unknown> | null;
  cfgError?: boolean;
  assets?: Partial<Record<"settlements" | "saved_maps", AssetRow[]>>;
  preClaimed?: string[]; // "account|YYYY-MM-DD"
} = {}) {
  const upserts: Array<{ table: string; rows: Array<Record<string, unknown>> }> = [];
  const audits: Array<unknown> = [];
  const deletes: Array<{ account: string; date: string }> = [];
  const claimed = new Set<string>(opts.preClaimed ?? []);

  const thenable = (result: unknown) => {
    const b: Record<string, unknown> = {};
    for (const m of ["select", "eq", "not", "gt", "lte"]) b[m] = () => b;
    // deno-lint-ignore no-explicit-any
    (b as any).then = (res: (v: unknown) => void, rej?: (e: unknown) => void) =>
      Promise.resolve(result).then(res, rej);
    return b;
  };

  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => {
      if (table === "system_config") {
        return {
          select: () => ({
            eq: () => ({
              single: () =>
                opts.cfgError
                  ? Promise.resolve({ data: null, error: { message: "boom" } })
                  : Promise.resolve({ data: { value: opts.cfg }, error: null }),
            }),
          }),
          upsert: (rows: Array<Record<string, unknown>>) => {
            upserts.push({ table, rows });
            return Promise.resolve({ error: null });
          },
        };
      }
      if (table === "settlements" || table === "saved_maps") {
        return thenable({ data: opts.assets?.[table] ?? [], error: null });
      }
      if (table === "retention_warning_dispatch") {
        return {
          upsert: (rows: Array<{ account_id: string; warn_for_date: string }>) => ({
            select: () => {
              const fresh: Array<Record<string, unknown>> = [];
              for (const r of rows) {
                const k = `${r.account_id}|${r.warn_for_date}`;
                if (!claimed.has(k)) { claimed.add(k); fresh.push(r); }
              }
              return Promise.resolve({ data: fresh, error: null });
            },
          }),
          delete: () => ({
            eq: (_c1: string, account: string) => ({
              eq: (_c2: string, date: string) => {
                deletes.push({ account, date });
                claimed.delete(`${account}|${date}`);
                return Promise.resolve({ error: null });
              },
            }),
          }),
        };
      }
      throw new Error(`unexpected table ${table}`);
    },
    rpc: (fn: string, args: unknown) => {
      if (fn === "write_audit") audits.push(args);
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { client, upserts, audits, deletes, claimed };
}

const NOW = () => "2026-07-01T00:00:00.000Z";
const enabledCfg = { enabled: true, url: "u", secret: "s", warnWindowDays: 14 };

function req(method = "POST", secret: string | null = SECRET) {
  const headers = new Headers({ "User-Agent": "pg_net/0.14.0" });
  if (secret !== null) headers.set("x-cron-secret", secret);
  return new Request("https://x/retention-warning-cron", { method, headers });
}

scopedEnv.test("non-POST → 405", async () => {
  const res = await handleRetentionWarningCron(req("GET"), { envSecret: () => SECRET });
  assertEquals(res.status, 405);
});

scopedEnv.test("env secret unset → 503 (fail closed)", async () => {
  const res = await handleRetentionWarningCron(req(), { envSecret: () => undefined });
  assertEquals(res.status, 503);
});

scopedEnv.test("wrong x-cron-secret → 403", async () => {
  const res = await handleRetentionWarningCron(req("POST", "nope"), { envSecret: () => SECRET });
  assertEquals(res.status, 403);
});

scopedEnv.test("config enabled:false → skipped:disabled", async () => {
  const { client } = makeAdminClient({ cfg: { enabled: false, url: "u", secret: "s" } });
  const res = await handleRetentionWarningCron(req(), { envSecret: () => SECRET, adminClient: () => client });
  assertEquals(res.status, 200);
  assertEquals((await res.json()).skipped, "disabled");
});

scopedEnv.test("config read error → 503 config_unavailable (fail closed)", async () => {
  const { client } = makeAdminClient({ cfgError: true });
  const res = await handleRetentionWarningCron(req(), { envSecret: () => SECRET, adminClient: () => client });
  assertEquals(res.status, 503);
  assertEquals((await res.json()).skipped, "config_unavailable");
});

scopedEnv.test("happy path — sweeps, groups, claims, sends once", async () => {
  // Two rows for the same owner+expiry (one settlement, one map) → ONE warning.
  const { client, audits, upserts } = makeAdminClient({
    cfg: enabledCfg,
    assets: {
      settlements: [{ user_id: "u1", retention_expires_at: "2026-07-10T00:00:00Z" }],
      saved_maps: [{ user_id: "u1", retention_expires_at: "2026-07-10T12:00:00Z" }],
    },
  });
  const sends: Array<{ to: string; payload: Record<string, unknown> }> = [];
  const res = await handleRetentionWarningCron(req(), {
    envSecret: () => SECRET,
    adminClient: () => client,
    now: NOW,
    resolveEmail: () => Promise.resolve("dm@example.com"),
    sendWarning: (to, payload) => { sends.push({ to, payload }); return Promise.resolve({ ok: true }); },
  });
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.ok, true);
  assertEquals(body.candidates, 1); // grouped to one (owner, expiry-date)
  assertEquals(body.claimed, 1);
  assertEquals(body.sent, 1);
  assertEquals(sends.length, 1);
  assertEquals(sends[0].to, "dm@example.com");
  // Exactly the one placeholder the template reads, and nothing of the caller's beyond it.
  assertEquals(sends[0].payload, { retentionUntil: "2026-07-10" });
  // an audit row + a last-run summary were written
  assertEquals(audits.length, 1);
  assertEquals(upserts.some((u) => u.rows[0].key === "retention_warning_last_run"), true);
});

scopedEnv.test("already-warned slot is SKIPPED (at-most-once)", async () => {
  const { client } = makeAdminClient({
    cfg: enabledCfg,
    assets: { settlements: [{ user_id: "u1", retention_expires_at: "2026-07-10T00:00:00Z" }] },
    preClaimed: ["u1|2026-07-10"],
  });
  let sent = 0;
  const res = await handleRetentionWarningCron(req(), {
    envSecret: () => SECRET,
    adminClient: () => client,
    now: NOW,
    resolveEmail: () => Promise.resolve("dm@example.com"),
    sendWarning: () => { sent += 1; return Promise.resolve({ ok: true }); },
  });
  const body = await res.json();
  assertEquals(body.skipped, 1);
  assertEquals(body.sent, 0);
  assertEquals(sent, 0);
});

scopedEnv.test("send failure releases the claim (retry next night)", async () => {
  const { client, deletes } = makeAdminClient({
    cfg: enabledCfg,
    assets: { settlements: [{ user_id: "u2", retention_expires_at: "2026-07-11T00:00:00Z" }] },
  });
  const res = await handleRetentionWarningCron(req(), {
    envSecret: () => SECRET,
    adminClient: () => client,
    now: NOW,
    resolveEmail: () => Promise.resolve("dm@example.com"),
    sendWarning: () => Promise.resolve({ ok: false, reason: "unknown_template" }),
  });
  const body = await res.json();
  assertEquals(body.failed, 1);
  assertEquals(body.sent, 0);
  assertEquals(deletes.length, 1); // the claim was released
  assertEquals(deletes[0].account, "u2");
});

/**
 * Record the sweep's real request to the mail function and answer it as given. The
 * mail function's own suite (send-email/index.test.ts, "the sweep's own call is
 * admitted") admits exactly the request pinned here; the two functions are not
 * imported into one test file because each binds the same port at import.
 */
async function withRecordedFetch(
  fn: (calls: Array<{ url: string; method: string; headers: Headers; body: unknown }>) => Promise<void>,
  answer: () => Response = () => new Response(JSON.stringify({ ok: true, id: "email_test" }), { status: 200 }),
) {
  const calls: Array<{ url: string; method: string; headers: Headers; body: unknown }> = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (input: Request | URL | string, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    calls.push({
      url,
      method: init?.method ?? "GET",
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body ?? "null")),
    });
    return Promise.resolve(answer());
  };
  try {
    await fn(calls);
  } finally {
    globalThis.fetch = realFetch;
  }
}

scopedEnv.test("THE CURE: the sweep's own request proves its secret and carries the date alone", async () => {
  const { client, deletes } = makeAdminClient({
    cfg: enabledCfg,
    assets: { settlements: [{ user_id: "u1", retention_expires_at: "2026-07-10T00:00:00Z" }] },
  });
  await withRecordedFetch(async (calls) => {
    const res = await handleRetentionWarningCron(req(), {
      envSecret: () => SECRET,
      adminClient: () => client,
      now: NOW,
      resolveEmail: () => Promise.resolve("dm@example.com"),
    });
    const body = await res.json();
    assertEquals(body.sent, 1);
    assertEquals(deletes.length, 0); // the claim stands: warned once
    assertEquals(calls.length, 1);
    assertEquals(calls[0].url, "https://stub.supabase.co/functions/v1/send-email");
    assertEquals(calls[0].method, "POST");
    assertEquals(calls[0].headers.get("x-cron-secret"), SECRET);
    // The secret alone: no bearer and no service key leave the sweep.
    assertEquals(calls[0].headers.get("authorization"), null);
    assertEquals(calls[0].headers.get("apikey"), null);
    assertEquals(calls[0].body, {
      template: "retention_warning",
      recipient: "dm@example.com",
      payload: { retentionUntil: "2026-07-10" },
    });
  });
});

scopedEnv.test("a warning is counted as sent only where the mail function answers ok: true", async () => {
  const answers: Array<[string, () => Response]> = [
    ["200 ok:false (no provider)", () => new Response(JSON.stringify({ ok: false, reason: "unconfigured" }), { status: 200 })],
    ["200 ok:false (provider error)", () => new Response(JSON.stringify({ ok: false, reason: "provider_error" }), { status: 200 })],
    ["200 with no ok", () => new Response(JSON.stringify({ id: "x" }), { status: 200 })],
    ["200 not JSON", () => new Response("ok", { status: 200 })],
    ["403", () => new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 })],
  ];
  for (const [label, answer] of answers) {
    const { client, deletes } = makeAdminClient({
      cfg: enabledCfg,
      assets: { settlements: [{ user_id: "u3", retention_expires_at: "2026-07-12T00:00:00Z" }] },
    });
    await withRecordedFetch(async () => {
      const res = await handleRetentionWarningCron(req(), {
        envSecret: () => SECRET,
        adminClient: () => client,
        now: NOW,
        resolveEmail: () => Promise.resolve("dm@example.com"),
      });
      const body = await res.json();
      assertEquals(body.sent, 0, label);
      assertEquals(body.failed, 1, label);
      assertEquals(deletes.length, 1, `${label}: the claim is released for a retry`);
    }, answer);
  }
});
