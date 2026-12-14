/**
 * send-email — Tier 8.5 lifecycle email dispatcher.
 *
 * Renders one of the lifecycle templates and posts to Resend
 * (https://resend.com/docs/api-reference/emails/send-email) via
 * RESEND_API_KEY. The client-facing entry point is
 * src/lib/emailLifecycle.js → supabase.functions.invoke('send-email').
 *
 * Authorization:
 *   - For every template EXCEPT cap_warning, the recipient is read
 *     from auth.uid() — only authenticated users can email themselves.
 *     This prevents a malicious client from spamming arbitrary
 *     addresses via the welcome/save/etc. paths.
 *   - cap_warning accepts an explicit `recipient` payload because
 *     anonymous users (who hit the cap) have no auth.uid(). To keep
 *     this from becoming a spam relay it is gated by a real per-IP
 *     AND per-recipient rate limit (consume_email_rate_limit, migration
 *     034) checked via the service-role client before dispatch, on top
 *     of the per-request botGuard. Its caller-supplied placeholders are
 *     schema-validated (digit-only counters) so the rendered mail can
 *     never carry attacker-controlled text.
 *   - retention_warning is sent for ONE caller alone: the nightly sweep
 *     (retention-warning-cron), which proves its own secret in the
 *     x-cron-secret header. See SWEEP_TEMPLATE below. The signed-in path
 *     does not send it.
 *
 * Templates: inlined here (kept in sync with src/lib/emailTemplates.js
 * — the client tests assert key parity). Edge function can't import
 * from src/ because Deno doesn't resolve Vite-aliased ESM at deploy
 * time; we pay one duplication for one-edge-deploy independence.
 *
 * Failure modes:
 *   - Missing RESEND_API_KEY → returns { ok: false, reason: 'unconfigured' }
 *     instead of throwing; client emailLifecycle.js handles null
 *     gracefully so the user action never blocks on email.
 *   - Resend API error → logged + returned as { ok: false, reason }.
 *   - Unknown template → 400.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.108.2";
import { botGuard } from "../_shared/requestMeta.ts";
// One CORS allowlist for every edge function (incl. Cloudflare Pages preview).
// This previously emitted "*"; the shared helper fails closed (echoes the
// matched origin, never "*") and accepts the Cloudflare Pages preview origin.
import { getCorsHeaders as sharedCorsHeaders } from "../_shared/cors.ts";
import { selectMailAdapter } from "../_shared/mailAdapter.ts";
import { logSafe, maskIp } from "../_shared/log.ts";
import { timingSafeEqualText } from "../_shared/cronWorkerPolicy.ts";

/** Per-request CORS headers from the shared allowlist (preserves prior Allow-Headers). */
function corsHeadersFor(req: Request): Record<string, string> {
  return sharedCorsHeaders(req);
}

// ── Templates (kept in sync with src/lib/emailTemplates.js) ─────────────────
const TEMPLATES: Record<string, { subject: string; text: string }> = {
  welcome: {
    subject: "Welcome to SettlementForge",
    text: [
      "Hello {displayName},",
      "",
      "Your SettlementForge account is live. A few orientation notes:",
      "",
      "  • Every settlement is simulated from constraints. Not AI-generated.",
      "    Each town is the only coherent settlement that satisfies the",
      "    constraints you set — sliders, terrain, trade, stress.",
      "",
      "  • Your first three saves are free. After that, sign up for a",
      "    Cartographer subscription.",
      "",
      "  • Narrative refinement (the optional prose layer) costs credits",
      "    per pass. Cartographer subscriptions include a monthly",
      "    allowance; credit packs top you up.",
      "",
      "Forge well.",
      "",
      "— SettlementForge",
      "https://settlementforge.com",
    ].join("\n"),
  },
  save_confirmation: {
    subject: "Saved: {settlementName}",
    text: [
      "Hello {displayName},",
      "",
      "Your settlement {settlementName} ({tier}) has been saved to your",
      "campaign library. You can find it any time at:",
      "",
      "  https://settlementforge.com/?view=settlements",
      "",
      "The save preserves the simulator state, your edits, and any",
      "narrative refinement passes you have run. Future regenerations",
      "will not overwrite locked entities.",
      "",
      "— SettlementForge",
    ].join("\n"),
  },
  export_confirmation: {
    subject: "Dossier exported: {settlementName}",
    text: [
      "Hello {displayName},",
      "",
      "Your {settlementName} ({tier}) dossier export is ready.",
      "",
      "The PDF includes the simulator output, your saved canon, and any",
      "narrative refinement you have layered on. If anything looks off,",
      "you can re-export from the settlement detail view at any time.",
      "",
      "— SettlementForge",
    ].join("\n"),
  },
  credit_low: {
    subject: "Narrative credits running low",
    text: [
      "Hello {displayName},",
      "",
      "Your narrative credit balance has dropped to {balance}. Each",
      "narrative refinement pass costs {narrativeCost} credits; each",
      "daily-life pass costs {dailyLifeCost}.",
      "",
      "Top up here:",
      "  https://settlementforge.com/?view=pricing",
      "",
      "Reminder: settlements themselves never use credits — only the",
      "optional narrative refinement layer does. Your simulator output",
      "continues to work as normal.",
      "",
      "— SettlementForge",
    ].join("\n"),
  },
  founder_thank_you: {
    subject: "Welcome, Founder",
    text: [
      "Hello {displayName},",
      "",
      "You are one of the first 30 supporters. Thank you.",
      "",
      "Your Founder Lifetime seat is permanent — Cartographer-tier",
      "access, unlimited saves, all current and future expansion packs.",
      "You also get the Founder badge on every dossier you publish.",
      "",
      "A direct line to the dev lives in Discord. The invite is on your",
      "account page.",
      "",
      "Forge well.",
      "",
      "— SettlementForge",
    ].join("\n"),
  },
  cap_warning: {
    subject: "Anonymous generation cap reached",
    text: [
      "Hello,",
      "",
      "You have hit the daily cap for anonymous settlement generation",
      "on SettlementForge ({capUsed} of {capTotal} used). The cap",
      "resets at midnight UTC.",
      "",
      "Sign up for a free account to unlock:",
      "  • Up to Town size (Capital with a Cartographer subscription)",
      "  • Saved settlements (3 free)",
      "  • Keep any saved dossier's PDF for $2.99, yours to re-download",
      "",
      "Sign up: https://settlementforge.com/?view=signin",
      "",
      "— SettlementForge",
    ].join("\n"),
  },

  // Retention warning (downgrade-transition audit 2.2) — kept in sync with
  // src/lib/emailTemplates.js. Sent only for the nightly sweep's own secret
  // (SWEEP_TEMPLATE below); its one caller-supplied placeholder is the date.
  retention_warning: {
    subject: "Your retained settlements expire soon",
    text: [
      "Hello {displayName},",
      "",
      "Your account has returned to the free tier, so settlements beyond your",
      "free slots are held in read-only retention. They will be permanently",
      "removed after {retentionUntil} unless you act.",
      "",
      "To keep them, you can:",
      "  • Reactivate or export a retained settlement from your library:",
      "    https://settlementforge.com/settlements",
      "  • Resubscribe to restore full access to every retained settlement:",
      "    https://settlementforge.com/pricing",
      "",
      "Your simulator output is untouched — retention only limits how many",
      "settlements stay in your live library.",
      "",
      "— SettlementForge",
    ].join("\n"),
  },

  // ops_error_alert — the item-A error-alert consumer (Wave E). Authenticated
  // only (NOT in ANON_OK_TEMPLATES — the ops alert must never widen the anon
  // mailer surface). Sent to the operator's own address; the numbers come from
  // report_client_error_alert() (migration 167). Kept in sync with
  // src/lib/emailTemplates.js.
  ops_error_alert: {
    subject: "SettlementForge: {distinctSignatures} distinct crash signatures in {windowMinutes} min",
    text: [
      "Client error alert.",
      "",
      "In the last {windowMinutes} minutes SettlementForge saw",
      "{distinctSignatures} distinct crash signature(s) — over the alert",
      "threshold of {threshold}.",
      "",
      "Open the admin panel → Client Errors for the grouped signatures,",
      "counts, and sample messages.",
      "",
      "— SettlementForge ops",
    ].join("\n"),
  },
};

// Templates that don't require an authenticated caller. These accept
// `recipient` in the request body.
//
// SECURITY NOTE: cap_warning is an unauthenticated mailer to a caller-supplied
// recipient, so it is defended in depth:
//   1. botGuard rejects obvious bots (does NOT throttle — that's why it alone
//      was insufficient).
//   2. consume_email_rate_limit (migration 034) enforces a real fixed-window
//      per-IP AND per-recipient limit via the service-role client BEFORE any
//      send. A caller over either limit gets 429 and no email leaves.
//   3. ANON_PLACEHOLDER_RULES below rejects any payload value that is not the
//      exact shape the template calls for (cap_warning: two small counters).
//      An anonymous caller therefore cannot place ANY free text — no URLs, no
//      phishing copy — into an email sent from our Resend identity.
// The blast radius is also bounded by design: a single fixed-content "you hit
// your cap" template with no caller-supplied body. Do NOT add free-text
// templates here, and do NOT add a template to this set without a rate-limit
// path AND a placeholder rule set of its own.
const ANON_OK_TEMPLATES = new Set(["cap_warning"]);

// THE SIGNED-IN PATH SENDS ONLY WHAT THE APP SENDS. Today the app sends one
// template on it, the welcome (src/store/authSlice.js, on a first sign-in). Any
// other template's name on this path is refused; each gets its way in when its
// sender is built, with its own rule. On this path the render receives the
// greeting alone, every other key of the payload dropped, and the send consumes
// the same limiter as the open path (by the caller's address and the account's
// own address), failing closed as it does.
const SESSION_TEMPLATES = new Set(["welcome"]);

// A greeting's name: trimmed, at most the app's own bound for a display name
// (64 characters, update_display_name in migration 195), no line break or
// control character, no "://", no "@", no "www.". Null when it is anything else.
const GREETING_MAX = 64;
function asGreetingName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (/[\p{Cc}\u2028\u2029]/u.test(value)) return null;
  const name = value.trim();
  if (!name || [...name].length > GREETING_MAX) return null;
  if (/:\/\/|@|www\./i.test(name)) return null;
  return name;
}

// Rate-limit defaults for the anonymous path. Kept in the function (not the DB
// signature defaults) so the policy is visible at the call site; passed
// explicitly to consume_email_rate_limit.
const ANON_RATE_LIMIT = {
  windowSeconds:  3600, // 1 hour
  ipLimit:        5,    // sends per IP per window
  recipientLimit: 3,    // sends per recipient address per window
} as const;

function interpolate(str: string, vars: Record<string, unknown>): string {
  return str.replace(/\{(\w+)\}/g, (m, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m
  );
}

// A cap-usage counter: a small non-negative integer, as a number or a digit
// string (the client sends `String(capUsed ?? 3)`). Returns the canonical
// digit string, or null when the value is anything else.
function asBoundedCount(value: unknown): string | null {
  const str =
    typeof value === "number" && Number.isFinite(value) ? String(value) : value;
  if (typeof str !== "string" || !/^\d{1,4}$/.test(str)) return null;
  return str;
}

// Strict placeholder schema for the anonymous templates, whose payload values
// are caller-supplied and get interpolated into the rendered email. A previous
// revision merely stripped control chars and length-capped each value, which
// still let an anonymous caller inject ~200 chars of arbitrary visible text
// (URLs, phishing copy) PER SLOT into mail sent from our Resend identity.
// Now each anonymous template declares the exact shape of every placeholder it
// accepts; anything that doesn't match is rejected with 400 before rendering.
// cap_warning's two placeholders are usage counters, so only small
// non-negative integers pass.
const ANON_PLACEHOLDER_RULES: Record<
  string,
  Record<string, (value: unknown) => string | null>
> = {
  cap_warning: {
    capUsed: asBoundedCount,
    capTotal: asBoundedCount,
  },
};

// THE NIGHTLY SWEEP'S OWN WAY IN, apart from the open set above and from the
// signed-in path. The retention warning is sent only for a caller that proves
// the sweep's own secret (the env value retention-warning-cron is itself gated
// on) in the x-cron-secret header: closed when the secret is not set (503); the
// secret compared in constant time (403); this one template alone; the recipient
// held to a plausible address (400); the one placeholder the caller supplies
// held to its exact shape, a real calendar date (400). Every other key is
// dropped, so the greeting is never the caller's. The decision rests on the
// secret alone, never on a bearer. No value of the secret is logged.
const SWEEP_TEMPLATE = "retention_warning";
const SWEEP_SECRET_ENV = "RETENTION_WARNING_CRON_SECRET";
const SWEEP_SECRET_HEADER = "x-cron-secret";

// A calendar date as the sweep writes it: YYYY-MM-DD, and a day that exists.
function asCalendarDate(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const day = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return null;
  return day.toISOString().slice(0, 10) === value ? value : null;
}

const SWEEP_PLACEHOLDER_RULES: Record<string, (value: unknown) => string | null> = {
  retentionUntil: asCalendarDate,
};

// Validate a caller-supplied anonymous payload against its template's rules.
// Every declared placeholder must be present and pass its rule; keys outside
// the schema are dropped (interpolate() would never read them, but we don't
// let them near the renderer either — in particular a caller cannot smuggle a
// displayName override). Returns the validated string map, or null (reject).
function validateAnonPayload(
  template: string,
  payload: Record<string, unknown>,
): Record<string, string> | null {
  const rules = ANON_PLACEHOLDER_RULES[template];
  if (!rules) return null; // no declared schema → fail closed
  return validateByRules(rules, payload);
}

// The one rule both caller-supplied ways in keep: each declared placeholder
// present and of its shape, every other key dropped. Null means reject.
function validateByRules(
  rules: Record<string, (value: unknown) => string | null>,
  payload: Record<string, unknown>,
): Record<string, string> | null {
  const out: Record<string, string> = {};
  for (const [key, rule] of Object.entries(rules)) {
    const value = rule(payload?.[key]);
    if (value === null) return null;
    out[key] = value;
  }
  return out;
}

// Plausible-email check for the caller-supplied recipient on the anonymous
// path. Deliberately conservative (single @, non-empty local + dotted domain,
// no whitespace/control chars) – a stricter gate than the prior ".includes('@')".
function isPlausibleEmail(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Default dispatcher. Name/signature retained for the deps.dispatch test seam;
// the body now delegates to the env-selected provider adapter (Resend default,
// Postmark via EMAIL_PROVIDER) so the mail seam is provider-neutral. `from`/
// `apiKey` are carried by the seam contract but the adapter owns the transport.
async function sendViaResend(opts: {
  to: string;
  from: string;
  subject: string;
  text: string;
  apiKey: string;
}): Promise<{ id: string | null }> {
  return selectMailAdapter().send({ to: opts.to, subject: opts.subject, text: opts.text });
}

/**
 * Consume one unit of the anonymous-path rate limit for (ip, recipient).
 *
 * Returns `{ ok: true }` when the caller is under both limits and the send may
 * proceed, or `{ ok: false, reason }` otherwise. FAILS CLOSED: if the limiter
 * is unreachable or misconfigured (missing service-role key, RPC error) we do
 * NOT send. cap_warning is non-critical by design, so the safe failure for a
 * spam-relay control is to drop the email rather than relay it unthrottled.
 */
async function consumeAnonRateLimit(
  ip: string,
  recipient: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    console.error("[send-email] rate limiter unavailable: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set");
    return { ok: false, reason: "rate_limit_unavailable" };
  }

  const admin = createClient(supabaseUrl, serviceKey);
  const { data, error } = await admin.rpc("consume_email_rate_limit", {
    p_ip: ip,
    p_recipient: recipient,
    p_window_seconds: ANON_RATE_LIMIT.windowSeconds,
    p_ip_limit: ANON_RATE_LIMIT.ipLimit,
    p_recipient_limit: ANON_RATE_LIMIT.recipientLimit,
  });

  if (error || !data) {
    // RPC failed or returned nothing — a limiter malfunction, not a caller
    // over their limit. Fail closed.
    console.error("[send-email] rate limiter error:", error?.message ?? "no data returned");
    return { ok: false, reason: "rate_limit_unavailable" };
  }
  if (data.allowed !== true) {
    // Over limit on IP and/or recipient. Log enough to spot abuse spikes in
    // the function logs without a separate pipeline.
    //
    // A+ backend.6, SECOND SITE. This read `ip=${ip}` through a bare console.warn — the
    // same raw-client-IP-in-a-log-line defect backend.6 names at requestMeta.ts, at a site
    // the record does not mention. It was found by the guard scripts/edgeLogGuard.mjs arm 2
    // added in LT36 car 2, not by the register, which is the whole argument for the guard.
    // The /24 keeps the abuse-spike signal; the counters were never PII and are unchanged.
    logSafe("warn", "send-email", {
      event: "cap_warning_rate_limited",
      ip: maskIp(ip),
      ip_count: data.ip_count,
      recipient_count: data.recipient_count,
    });
    return { ok: false, reason: "rate_limited" };
  }
  return { ok: true };
}

/** The signed-in caller's own client: its session decides who the caller is. */
function defaultUserClient(authHeader: string) {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
}

/**
 * Exported handler with an injectable `deps` seam (production passes nothing)
 * so the anonymous-path trust boundary — bot reject, recipient plausibility,
 * strict placeholder schema, rate limit, rendered-output shape — is
 * execution-testable without a live Supabase or a live Resend key.
 */
export async function handleSendEmail(
  req: Request,
  deps: {
    consumeRateLimit?: typeof consumeAnonRateLimit;
    dispatch?: typeof sendViaResend;
    userClient?: (authHeader: string) => ReturnType<typeof createClient>;
  } = {},
): Promise<Response> {
  const consumeRateLimit = deps.consumeRateLimit ?? consumeAnonRateLimit;
  const makeUserClient = deps.userClient ?? defaultUserClient;
  const dispatch = deps.dispatch ?? sendViaResend;

  const corsHeaders = corsHeadersFor(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const guard = botGuard(req, "send-email");
  if (guard.reject) return guard.reject;
  const { ip } = guard.meta;

  try {
    const { template, payload = {}, recipient = null } = await req.json();

    // Template validation
    if (!template || !TEMPLATES[template]) {
      return new Response(
        JSON.stringify({ ok: false, reason: "unknown_template" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Recipient resolution. Authenticated paths read the user's email
    // from auth; anonymous paths (cap_warning) accept an explicit
    // recipient string from the payload.
    let to: string | null = null;
    let displayName: string | null = null;
    let anonPayload: Record<string, string> | null = null;
    let sweepPayload: Record<string, string> | null = null;

    if (template === SWEEP_TEMPLATE) {
      // The nightly sweep's own way in (see SWEEP_TEMPLATE): the secret alone
      // decides; a bearer is never read here.
      const expected = (Deno.env.get(SWEEP_SECRET_ENV) || "").trim();
      if (!expected) {
        console.error("[send-email] retention warning refused: the sweep's secret is not set");
        return new Response(
          JSON.stringify({ ok: false, reason: "secret_unconfigured" }),
          { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const provided = req.headers.get(SWEEP_SECRET_HEADER) || "";
      if (!(await timingSafeEqualText(provided, expected))) {
        return new Response(
          JSON.stringify({ ok: false, reason: "forbidden" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (!isPlausibleEmail(recipient)) {
        return new Response(
          JSON.stringify({ ok: false, reason: "bad_recipient" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      sweepPayload = validateByRules(
        SWEEP_PLACEHOLDER_RULES,
        (payload ?? {}) as Record<string, unknown>,
      );
      if (sweepPayload === null) {
        return new Response(
          JSON.stringify({ ok: false, reason: "bad_payload" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      to = recipient;
    } else if (ANON_OK_TEMPLATES.has(template)) {
      // Caller-supplied recipient: require a plausible single-address email
      // (stricter than ".includes('@')") and reject control chars/whitespace.
      if (!isPlausibleEmail(recipient)) {
        return new Response(
          JSON.stringify({ ok: false, reason: "bad_recipient" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // Strict placeholder schema: every value the caller supplies must match
      // the exact shape the template declares (cap_warning: digit-only
      // counters). Rejected before the rate limit is consumed — an invalid
      // payload never costs the caller budget and never reaches the renderer.
      anonPayload = validateAnonPayload(
        template,
        (payload ?? {}) as Record<string, unknown>,
      );
      if (anonPayload === null) {
        return new Response(
          JSON.stringify({ ok: false, reason: "bad_payload" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // Real rate limit (per-IP AND per-recipient) before this unauthenticated
      // path can dispatch. botGuard above only blocks obvious bots; this is the
      // throttle that keeps cap_warning from becoming a spam relay. Consumed
      // here (not after a successful send) so a caller can't probe for free.
      const limit = await consumeRateLimit(ip, recipient);
      if (!limit.ok) {
        // 429 for an over-limit caller; 503 when the limiter itself is down
        // (fail-closed — see consumeAnonRateLimit). Either way, no email sent.
        const status = limit.reason === "rate_limited" ? 429 : 503;
        return new Response(
          JSON.stringify({ ok: false, reason: limit.reason }),
          { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      to = recipient;
    } else {
      // Authenticated path: read email + display_name from auth.uid()
      if (!SESSION_TEMPLATES.has(template)) {
        return new Response(
          JSON.stringify({ ok: false, reason: "template_not_admitted" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) {
        return new Response(
          JSON.stringify({ ok: false, reason: "auth_required" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const userClient = makeUserClient(authHeader);
      const { data: { user }, error: userErr } = await userClient.auth.getUser();
      if (userErr || !user) {
        return new Response(
          JSON.stringify({ ok: false, reason: "auth_invalid" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      to = user.email ?? null;
      // The greeting, in today's order: the request's name, else the account's
      // own, else "there"; each held to a name's shape before it is used.
      displayName =
        asGreetingName((payload as Record<string, unknown> | null)?.displayName) ??
        asGreetingName(user.user_metadata?.display_name);
      if (!to) {
        return new Response(
          JSON.stringify({ ok: false, reason: "no_email_on_account" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const limit = await consumeRateLimit(ip, to);
      if (!limit.ok) {
        const status = limit.reason === "rate_limited" ? 429 : 503;
        return new Response(
          JSON.stringify({ ok: false, reason: limit.reason }),
          { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Provider config via the provider-neutral adapter (EMAIL_PROVIDER selects;
    // default 'resend', 'postmark' as a second). Each provider reads its own
    // secrets (e.g. RESEND_API_KEY + RESEND_FROM_EMAIL) and is INERT when unset:
    //   npx supabase secrets set RESEND_API_KEY=re_xxx
    //   npx supabase secrets set RESEND_FROM_EMAIL="SettlementForge <hello@settlementforge.com>"
    const mailer = selectMailAdapter();
    if (!mailer.configured) {
      // Soft fail — emails are non-blocking by design. Surface in logs
      // but return 200 so the client doesn't retry.
      console.warn(`[send-email] mail provider '${mailer.id}' is not configured`);
      return new Response(
        JSON.stringify({ ok: false, reason: "unconfigured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const fromEmail = mailer.from;
    const apiKey = mailer.token;

    // Render. For the anonymous path only the schema-validated payload
    // (digit-only counters for cap_warning) reaches the renderer; the raw
    // caller payload never does. The sweep's way in passes its one validated
    // date. The signed-in path passes nothing of the payload: the greeting
    // alone, already held to a name's shape above.
    const safePayload = template === SWEEP_TEMPLATE
      ? sweepPayload!
      : ANON_OK_TEMPLATES.has(template)
      ? anonPayload!
      : {};
    const fullPayload = { displayName: displayName || "there", ...safePayload };
    const tmpl = TEMPLATES[template];
    const subject = interpolate(tmpl.subject, fullPayload);
    const text = interpolate(tmpl.text, fullPayload);

    try {
      const result = await dispatch({ to: to!, from: fromEmail, subject, text, apiKey });
      return new Response(
        JSON.stringify({ ok: true, id: result?.id || null }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } catch (e) {
      console.error("[send-email] provider error:", (e as Error).message);
      return new Response(
        JSON.stringify({ ok: false, reason: "provider_error", detail: (e as Error).message }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (e) {
    console.error("[send-email] handler error:", (e as Error).message);
    return new Response(
      JSON.stringify({ ok: false, reason: "internal_error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
}

serve((req) => handleSendEmail(req));
