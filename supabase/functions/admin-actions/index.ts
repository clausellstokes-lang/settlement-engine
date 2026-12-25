/**
 * admin-actions — Edge function for developer/admin operations.
 *
 * Actions:
 *   update_user_metadata — Update profile-backed auth metadata (tier, role)
 *   update_user_credits  — Set a user's credit balance through the ledger
 *   list_users           — List all users (with profiles)
 *   get_stats            — System-wide statistics
 *   mint_redeem_code     — Mint an operator redeem code (migration 107)
 *   send_operator_message — Persist a direct notice, then best-effort email
 *   queue/cancel/list_operator_broadcasts — Audited mass-message controls
 *
 * Authorization: Only users with role='developer' or role='admin'
 * in the profiles table (or the OWNER_EMAIL identity) can invoke this function.
 *
 * Env (optional, both default to the historical behaviour if unset):
 *   OWNER_EMAIL     — privileged owner-override email (was hardcoded in source).
 *   ALLOWED_ORIGINS — comma-separated origins ADDED to the shared fail-closed CORS
 *                     allowlist (_shared/cors.ts). The allowlist never emits a
 *                     wildcard; a disallowed origin is pinned to the first host
 *                     and rejected by the browser.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.108.2";
// Stripe — same pinned client + apiVersion as stripe-webhook (the money path is
// pinned EXACT, never a floating major). Used ONLY by the one-time
// backfill_money_events verb (moves no money — it reads history + upserts rows).
import Stripe from "https://esm.sh/stripe@14.14.0?target=deno";
// Tier 0.10 — abuse defense baseline (shared with every edge function).
import { botGuard } from "../_shared/requestMeta.ts";
// One CORS allowlist for every edge function (incl. Cloudflare Pages preview).
import { getCorsHeaders as sharedCorsHeaders } from "../_shared/cors.ts";
// Structured server-side error logging — the real (possibly internal) detail is
// logged here; clients only ever see a generic message.
import { logError } from "../_shared/logError.ts";
import { threadWithPictures } from "../_shared/supportPictures.ts";
import { deviceLabelFromRequest, isSessionSuperseded } from "../_shared/sessionGate.ts";
// AI pricing resync — the deterministic core (parsers, merge guards, calibration)
// lives in a shared PURE module (_shared/pricingResync.ts) so BOTH the manual
// admin action here AND the nightly pricing-resync-cron function import the same
// unit-tested math (cross-function reuse is the _shared/ pattern in this repo,
// alongside cors.ts / logError.ts / requestMeta.ts). It's testable without
// fetch/env/db.
import { runPricingResync } from "../_shared/pricingResync.ts";
import { readBrokenSettlements } from "./brokenSettlements.ts";
// The account-level two-key rule (owner-ordered 2026-07-21): premium/tier/
// entitlement changes + ban/disable + role changes require a retyped target id
// AND a fresh GoTrue password amr on the caller's JWT. The frozen action manifest
// (PROTECTED / MODERATION / UNGATED) + the pure guard core live in the shared,
// unit-tested module so the walker (tests/edgeFunctions/adminActionTwoKeyWalker)
// classifies every switch case against the SAME single source of truth.
import {
  checkBroadcastTwoKey,
  checkTwoKey,
  decodeJwtAmr,
  isBroadcastAction,
  isMintAction,
  isProtectedAction,
  MINT_CONFIRMATION_PHRASE,
} from "../_shared/twoKey.ts";
import {
  selectMailAdapter,
  type MailAdapter,
} from "../_shared/mailAdapter.ts";
import {
  renderOperatorMessageEmail,
  type OperatorMessageClass,
} from "../_shared/operatorMessageEmail.ts";

// CORS: fail CLOSED via the shared allowlist (_shared/cors.ts) — NEVER "*" for
// this admin endpoint. The endpoint is independently protected by JWT auth +
// role gating + botGuard, so the allowlist is defense-in-depth, but a
// misconfigured deploy must not silently allow any origin to drive admin actions
// from a victim's authenticated browser context. The shared module honors
// ALLOWED_ORIGINS / CLIENT_URL and accepts the Cloudflare Pages preview origin.
function corsHeadersFor(req: Request): Record<string, string> {
  return sharedCorsHeaders(req);
}

const ALLOWED_ROLES = ["user", "support", "developer", "admin"];
const ALLOWED_TIERS = ["free", "premium"];
const ALLOWED_METADATA_KEYS = ["role", "tier", "display_name", "is_founder"];
// Owner-override email — configurable via the OWNER_EMAIL env var ONLY. No
// hardcoded fallback: a missing env var FAILS CLOSED (owner override disabled,
// access falls back to profiles.role), never fails privileged. Deployments that
// want the override must set OWNER_EMAIL explicitly.
const OWNER_EMAIL = (Deno.env.get("OWNER_EMAIL") || "").trim().toLowerCase();

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

/** The names report_usage (migration 262) answers to. */
const USAGE_REPORTS: ReadonlySet<string> = new Set([
  "headline", "days", "errors", "actions", "speed", "tools", "pages", "road", "forged", "returns", "ai", "jobs", "versions", "lost",
  "combos", "chosen", "suggestions", "picks", "place", "balance",
]);
const USAGE_ACCOUNTS: ReadonlySet<string> = new Set(["signed_out", "free", "cartographer", "founder", "staff"]);
const USAGE_DEVICES: ReadonlySet<string> = new Set(["phone", "tablet", "desktop"]);
/** The settings of a forge that may be put together, and the sizes and cultures a report may be asked for (src/lib/forgedValues.js). */
const USAGE_FIELDS: ReadonlySet<string> = new Set([
  "size", "culture", "terrain", "trade_route", "crisis", "monsters", "magic", "priorities", "age", "content", "neighbour", "resources",
]);
const USAGE_WAYS: ReadonlySet<string> = new Set(["out", "chosen"]);
const USAGE_SIZES: ReadonlySet<string> = new Set(["thorp", "hamlet", "village", "town", "city", "metropolis"]);
const USAGE_CULTURES: ReadonlySet<string> = new Set([
  "germanic", "latin", "celtic", "arabic", "norse", "slavic", "east_asian", "mesoamerican", "south_asian", "steppe", "greek",
  "west_african", "east_african", "mixed",
]);
/** The crises and the moments the report of how settlements stand may be asked for ("several": more than one crisis at once). */
const USAGE_CRISES: ReadonlySet<string> = new Set([
  "none", "under_siege", "famine", "occupied", "politically_fractured", "indebted", "recently_betrayed", "infiltrated", "plague_onset",
  "succession_void", "monster_pressure", "insurgency", "religious_conversion", "slave_revolt", "wartime", "mass_migration", "several",
]);
const USAGE_MOMENTS: ReadonlySet<string> = new Set(["forged", "changed"]);

/** A range in milliseconds, its end left out: two days (the last one whole) or two instants. The last 30 days without one. */
function usageRange(from: unknown, to: unknown): { from: number; to: number } | null {
  const DAY_MS = 864e5;
  const midnight = Math.floor(Date.now() / DAY_MS) * DAY_MS;
  const read = (value: unknown, fallback: number, wholeDay: number) => {
    if (value === undefined || value === null || value === "") return fallback;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(T[0-9:.]+(Z|[+-]\d{2}:\d{2}))?$/.test(value)) return NaN;
    return Date.parse(value) + (value.length === 10 ? wholeDay : 0);
  };
  const start = read(from, midnight - 29 * DAY_MS, 0);
  const end = read(to, midnight + DAY_MS, DAY_MS);
  return start < end && end - start <= 800 * DAY_MS ? { from: start, to: end } : null;
}

/** The filter as report_usage takes it, each value of a closed list; null when one is not. */
function usageReportFilter(value: unknown): Record<string, unknown> | null {
  if (value === undefined || value === null) return { staff: false };
  if (!isRecord(value)) return null;
  const list = (asked: unknown, known: ReadonlySet<string>): string[] | null | undefined => {
    if (asked === undefined || asked === null) return null;
    return Array.isArray(asked) && asked.every((v) => typeof v === "string" && known.has(v)) ? asked : undefined;
  };
  const account = list(value.account, USAGE_ACCOUNTS);
  const device = list(value.device, USAGE_DEVICES);
  const version = value.version === undefined || value.version === "" ? null : value.version;
  if (account === undefined || device === undefined) return null;
  if (version !== null && (typeof version !== "string" || !/^[A-Za-z0-9._-]{1,40}$/.test(version))) return null;
  // What the reports of people's choices are asked for: names of closed lists, and a field of the edit pages in the form of a code.
  const fields = list(value.fields, USAGE_FIELDS);
  if (fields === undefined) return null;
  const more: Record<string, unknown> = fields ? { fields } : {};
  for (const [key, known] of [["way", USAGE_WAYS], ["size", USAGE_SIZES], ["culture", USAGE_CULTURES], ["crisis", USAGE_CRISES], ["moment", USAGE_MOMENTS]] as const) {
    const asked = value[key];
    if (asked === undefined || asked === null || asked === "") continue;
    if (typeof asked !== "string" || !known.has(asked)) return null;
    more[key] = asked;
  }
  if (value.field !== undefined && value.field !== null && value.field !== "") {
    if (typeof value.field !== "string" || !/^[a-z0-9][a-z0-9_]{0,39}$/.test(value.field)) return null;
    more.field = value.field;
  }
  return { account, device, version, staff: value.staff === true, ...more };
}

function hasOwn(record: Record<string, unknown>, key: string) {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function firstRecord(value: unknown): Record<string, unknown> {
  const candidate = Array.isArray(value) ? value[0] : value;
  return isRecord(candidate) ? candidate : {};
}

function resultMessageId(value: unknown): string | null {
  const row = firstRecord(value);
  const id = row.messageId ?? row.message_id ?? row.id;
  return typeof id === "string" && id ? id : null;
}

function requiredOperatorText(
  value: unknown,
  label: string,
  maxLength: number,
): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) throw new Error(`${label} is required`);
  if (text.length > maxLength) throw new Error(`${label} is too long`);
  return text;
}

function operatorMessageClass(value: unknown): OperatorMessageClass {
  if (value === "service" || value === "announcement") return value;
  throw new Error("Invalid operator message class");
}

// Template keys are a delivery-policy boundary, not cosmetic metadata. Keep the
// class binding closed here as defense-in-depth with migration 194: a caller may
// not relabel product mail as transactional service mail (or vice versa).
const OPERATOR_MESSAGE_TEMPLATE_CLASSES: Readonly<Record<string, OperatorMessageClass>> =
  Object.freeze({
    product_update: "announcement",
    service_notice: "service",
    moderation_notice: "service",
    report_outcome: "service",
    avatar_removed: "service",
    display_name_reset: "service",
    warning: "service",
    ban_notice: "service",
    custom_service: "service",
    custom_announcement: "announcement",
  });

function operatorMessageTemplate(
  templateValue: unknown,
  classValue: unknown,
): { template: string; messageClass: OperatorMessageClass } {
  const template = typeof templateValue === "string" ? templateValue.trim() : "";
  if (!template || !hasOwn(OPERATOR_MESSAGE_TEMPLATE_CLASSES, template)) {
    throw new Error("Invalid operator message template");
  }
  const messageClass = operatorMessageClass(classValue);
  const registeredClass = OPERATOR_MESSAGE_TEMPLATE_CLASSES[template];
  if (messageClass !== registeredClass) {
    throw new Error("Operator message template and class do not match");
  }
  return { template, messageClass: registeredClass };
}

/** The foot of a mail about a ticket: where it is read and answered, and who writes. */
const TICKET_FOOT = () =>
  `Read and reply in Account, under Support:\n${
    (Deno.env.get("CLIENT_URL") || "https://settlementforge.com").replace(/\/$/, "")
  }/account?section=support\n\nSettlementForge`;

const OPERATOR_MESSAGE_RPCS = Object.freeze({
  direct: "create_operator_direct_message",
  queueBroadcast: "queue_operator_broadcast",
  cancelBroadcast: "cancel_operator_broadcast",
  listBroadcasts: "list_operator_broadcasts",
  issueWarning: "issue_warning_with_message",
  setBanned: "set_account_banned_with_message",
  recordEmail: "record_operator_message_email_result",
});

// Crockford base32 (no I/L/O/U): unambiguous when a code is read aloud or
// retyped from paper. 32 symbols divide 256 evenly, so `byte % 32` carries no
// modulo bias — each of the 12 characters is a full 5 bits (60 bits of
// entropy per code, far beyond guessable at any request rate botGuard allows).
const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** High-entropy operator redeem code: 'SFC-' + 12 Crockford base32 chars. */
function generateRedeemCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let body = "";
  for (const b of bytes) body += CROCKFORD_ALPHABET[b % 32];
  return `SFC-${body}`;
}

/** Default user-scoped client (anon key + the caller's JWT) — verifies identity. */
function defaultUserClient(authHeader: string) {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
}

/** Default service-role client (bypasses RLS for the role gate + RPC dispatch). */
function defaultAdminClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

function buildProfilePatch(metadata: Record<string, unknown>) {
  const unsupported = Object.keys(metadata).filter((key) =>
    !ALLOWED_METADATA_KEYS.includes(key)
  );
  if (unsupported.length) {
    throw new Error(`Unsupported metadata keys: ${unsupported.join(", ")}`);
  }

  const patch: Record<string, unknown> = {};

  if (hasOwn(metadata, "role")) {
    const role = String(metadata.role);
    if (!ALLOWED_ROLES.includes(role)) throw new Error(`Invalid role: ${role}`);
    patch.role = role;
  }

  if (hasOwn(metadata, "tier")) {
    const tier = String(metadata.tier);
    if (!ALLOWED_TIERS.includes(tier)) throw new Error(`Invalid tier: ${tier}`);
    patch.tier = tier;
  }

  if (hasOwn(metadata, "display_name")) {
    const rawName = metadata.display_name;
    if (rawName === null || rawName === undefined) {
      patch.display_name = null;
    } else {
      const displayName = String(rawName).trim();
      if (displayName.length > 64) {
        throw new Error("display_name too long (max 64 chars)");
      }
      patch.display_name = displayName || null;
    }
  }

  if (hasOwn(metadata, "is_founder")) {
    if (typeof metadata.is_founder !== "boolean") {
      throw new Error("is_founder must be boolean");
    }
    patch.is_founder = metadata.is_founder;
  }

  if (Object.keys(patch).length === 0) {
    throw new Error("No supported metadata keys supplied");
  }

  return patch;
}

// The Stripe surface the money backfill needs — a structural subset of the pinned
// Stripe client (checkout.sessions.list + invoices.list, both cursor-paged). The
// real client satisfies it; the test injects a stub.
interface StripeListPage { data: Array<Record<string, unknown>>; has_more?: boolean }
interface MoneyBackfillStripe {
  checkout: { sessions: { list: (params: Record<string, unknown>) => Promise<StripeListPage> } };
  invoices: { list: (params: Record<string, unknown>) => Promise<StripeListPage> };
}

// Description text for a backfilled money_events row (the UI maps kind→label itself;
// this is only the durable NOT-NULL audit string). Mirrors the webhook's describeMoneyKind.
const MONEY_KIND_DESC: Record<string, string> = {
  credit_pack: "Credit pack",
  founder_seat: "Founder Lifetime seat",
  single_dossier: "Single dossier export",
  subscription_start: "Cartographer subscription",
  subscription_renewal: "Cartographer subscription renewal",
  surveyor_start: "Surveyor subscription",
};

// Exported (not just inlined into serve) so the privilege gate can be EXECUTION-
// tested: index.test.ts feeds requests with injected supabase stubs and asserts a
// non-privileged caller is REJECTED (403) before any RPC runs, and that a valid
// admin action routes to the right RPC. `deps` is the optional injection seam
// (userClient verifies the JWT, adminClient dispatches); production passes nothing
// so behavior is identical to the previous inline handler.
export async function handleAdminActions(
  req: Request,
  deps: {
    userClient?: (authHeader: string) => ReturnType<typeof createClient>;
    adminClient?: () => ReturnType<typeof createClient>;
    // Injection seam for the backfill_money_events verb's Stripe reads (tests stub
    // the list pages); production passes nothing → the pinned Stripe client is built.
    stripeClient?: MoneyBackfillStripe;
    /** Provider-neutral mail seam; tests inject a recording adapter. */
    mailAdapter?: () => MailAdapter;
  } = {},
): Promise<Response> {
  const makeUserClient = deps.userClient ?? defaultUserClient;
  const makeAdminClient = deps.adminClient ?? defaultAdminClient;
  const makeMailAdapter = deps.mailAdapter ?? selectMailAdapter;
  // CORS + JSON helper are per-request so the allowed Origin can reflect the
  // caller (when an allowlist is configured).
  const cors = corsHeadersFor(req);
  const jsonHeaders = { ...cors, "Content-Type": "application/json" };
  const json = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: jsonHeaders });
  // Genericize internal errors before they reach the client: a Supabase
  // PostgrestError / thrown-error `.message` can echo table/constraint/function
  // names and object state. We log the real detail server-side (greppable by the
  // "admin-actions" fn tag) and return a fixed, non-leaky string to the caller.
  // Status code is preserved by the caller. Deliberate validation messages
  // (e.g. buildProfilePatch) are NOT routed through here.
  const adminFail = (detail: unknown, status = 500) => {
    logError("admin-actions", null, detail);
    return json({ error: "Admin action failed" }, status);
  };

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  // Tier 0.10 — obvious-bot guard. Admin actions are role-gated, but
  // bots probing for admin endpoints should be rejected at the door.
  const guard = botGuard(req, "admin-actions");
  if (guard.reject) return guard.reject;

  try {
    // Get the user's JWT from the Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Missing authorization" }, 401);
    }

    // Create a client with the user's JWT to verify their identity
    const userClient = makeUserClient(authHeader);

    // Verify the calling user
    const {
      data: { user: callingUser },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !callingUser) {
      return json({ error: "Invalid token" }, 401);
    }

    // Check that the calling user has an elevated role
    const adminClient = makeAdminClient();
    const { data: callerProfile } = await adminClient
      .from("profiles")
      .select("role, email, banned_at, disabled_at, deleted_at")
      .eq("id", callingUser.id)
      .single();

    const callerEmail = String(callingUser.email || callerProfile?.email || "")
      .trim()
      .toLowerCase();
    // Owner override applies ONLY when OWNER_EMAIL is configured AND matches —
    // an empty OWNER_EMAIL can never match (so an empty caller email can't
    // accidentally equal an empty owner email and bypass the role gate).
    const ownerOverride = OWNER_EMAIL !== "" && callerEmail === OWNER_EMAIL;
    // A3: `support` is an elevated role for REDACTED reads / ticket triage, but
    // NOT for user-management writes or full-PII. `admin`/`developer` (the
    // "highest" roles) get everything. We track both so each action can pick its
    // own gate below.
    const callerRole = callerProfile?.role || "";
    const isHighestRole = ["developer", "admin"].includes(callerRole);
    const hasElevatedRole = isHighestRole || callerRole === "support";
    if (!ownerOverride && !hasElevatedRole) {
      return json({ error: "Insufficient privileges" }, 403);
    }
    // A STANDING SESSION AND A STANDING ACCOUNT, both asked above the reading of the
    // body: the shared single-session gate (161), then the caller's own profile, which
    // must have been read and carry none of the three flags (057's account_is_active).
    if (await isSessionSuperseded(adminClient, callingUser.id, authHeader, deviceLabelFromRequest(req))) {
      return json({ error: "session_superseded" }, 401);
    }
    if (
      !callerProfile || callerProfile.banned_at != null ||
      callerProfile.disabled_at != null || callerProfile.deleted_at != null
    ) {
      return json({ error: "Account is not active" }, 403);
    }
    // Highest-role gate (full-PII + user-management writes). Owner override
    // counts as highest. Used by the write/full-PII switch arms below.
    const isHighest = ownerOverride || isHighestRole;

    // A3: append-only audit writer. Every mutating action writes exactly one
    // row through the SECURITY DEFINER write_audit RPC (the ONLY insert path
    // into audit_log). before/after are REDACTED snapshots — never raw PII.
    const writeAudit = async (entry: {
      action: string;
      targetUserId?: string | null;
      targetType?: string | null;
      targetId?: string | null;
      before?: unknown;
      after?: unknown;
      destructive?: boolean;
      reversible?: boolean;
      notified?: boolean;
    }) => {
      const { error: auditErr } = await adminClient.rpc("write_audit", {
        p_action: entry.action,
        p_target_user_id: entry.targetUserId ?? null,
        p_target_type: entry.targetType ?? null,
        p_target_id: entry.targetId ?? null,
        p_reason: auditReason,
        p_before: entry.before ?? null,
        p_after: entry.after ?? null,
        p_was_destructive: entry.destructive ?? false,
        p_was_reversible: entry.reversible ?? true,
        p_user_notified: entry.notified ?? false,
        p_actor_id: callingUser.id,
      });
      if (auditErr) {
        console.warn("[admin-actions] audit write failed:", auditErr.message);
      }
    };

    // Parse the request body
    const {
      action, userId, metadata, credits, reason, dashboard,
      from: fromDate, to: toDate,
      // Usage reports (migration 262 report_usage)
      report: usageReport, filter: usageFilter, compare: usageCompare,
      // Trends-panel params (migration 040 report_* functions)
      metric, field, granularity, rowField, colField, limit,
      // System-mutation params (migration 041 report_* functions)
      configSignature,
      // A4 user-management params
      severity, note, settlementId, mapId, commentId, enabled, full,
      // Operator Messages (migration 194).
      messageClass: rawMessageClass, subject: rawMessageSubject,
      messageBody: rawMessageBody, messageTemplate: rawMessageTemplate,
      messageId, audience,
      // A5 ticket-queue params
      ticketId, status, body: replyBody, visibility, faq,
      // Redeem-code minting params (migration 107)
      kind, stripe_coupon_id: mintCouponId, credit_amount: mintCreditAmount,
      max_uses: mintMaxUses, expires_at: mintExpiresAt, applies_to: mintAppliesTo,
      // AI pricing resync (migration 114)
      dryRun: pricingDryRun,
      // Two-key confirmation envelope: { typedTargetId } for a protected action.
      confirm: twoKeyConfirm,
      // Moderation-suite params (contentKind for the map/campaign verbs; banned
      // flag; report id for a queue resolution).
      contentKind, banned: banFlag, reportId,
      // Durable external-obligation operations (migration 182). Keys are opaque
      // job/payment/event identities; the edge never receives user or payment
      // details from the report RPC.
      obligationSource, obligationKey, clear: clearAcknowledgement,
    } = await req.json();
    const auditReason = typeof reason === "string" && reason.trim()
      ? reason.trim()
      : null;

    // A4: resolve the target user's email server-side (NEVER returned to the
    // client) so we can notify them on an action. Returns null if the profile or
    // email is missing. Used only by the notify path; the client never sees it.
    const resolveTargetEmail = async (target: string): Promise<string | null> => {
      const { data } = await adminClient
        .from("profiles").select("email").eq("id", target).single();
      const email = data?.email;
      return typeof email === "string" && email.includes("@") ? email : null;
    };

    type TargetMailResult = {
      status: "sent" | "failed" | "skipped";
      sent: boolean;
      reason: string | null;
      provider: string;
      providerId: string | null;
    };

    // A4: notify a target by email after the authoritative database action. The
    // adapter is provider-neutral and inert when unconfigured. Existing support
    // notification callers use the boolean wrapper below; Operator Messages use
    // the detailed result to update their receipt without minting a second audit.
    const deliverTargetEmail = async (
      target: string,
      subject: string,
      text: string,
      headers?: Record<string, string>,
    ): Promise<TargetMailResult> => {
      const mailer = makeMailAdapter();
      try {
        if (!mailer.configured) {
          return { status: "skipped", sent: false, reason: "provider_unconfigured", provider: mailer.id, providerId: null };
        }
        const to = await resolveTargetEmail(target);
        if (!to) {
          return { status: "skipped", sent: false, reason: "no_email_on_account", provider: mailer.id, providerId: null };
        }
        const result = await mailer.send({ to, subject, text, headers });
        return { status: "sent", sent: true, reason: null, provider: mailer.id, providerId: result.id };
      } catch (e) {
        // Provider responses can echo an address or other request detail. Route
        // them through the structured redactor and expose only the closed
        // `provider_error` receipt reason to clients/storage.
        logError("admin-actions", target, e, { stage: "mail_provider_send" });
        return { status: "failed", sent: false, reason: "provider_error", provider: mailer.id, providerId: null };
      }
    };

    const notifyTargetEmail = async (
      target: string,
      subject: string,
      text: string,
    ): Promise<boolean> => (await deliverTargetEmail(target, subject, text)).sent;

    const recordOperatorEmailResult = async (
      operatorMessageId: string | null,
      target: string,
      result: TargetMailResult,
    ): Promise<void> => {
      if (!operatorMessageId) return;
      const { error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.recordEmail, {
        p_message_id: operatorMessageId,
        p_user_id: target,
        p_status: result.status,
        p_provider: result.provider,
        p_provider_id: result.providerId,
        p_failure_reason: result.reason,
      });
      if (error) {
        console.warn("[admin-actions] operator email result write failed:", error.message);
      }
    };

    const deliverOperatorMessage = async (input: {
      target: string;
      messageId: string | null;
      messageClass: OperatorMessageClass;
      subject: string;
      body: string;
      accountClosed?: boolean;
    }): Promise<TargetMailResult> => {
      let unsubscribeUrl: string | null = null;
      if (input.messageClass === "announcement") {
        const { data: allowed, error: allowedError } = await adminClient.rpc(
          "can_email_user",
          { p_user_id: input.target, p_category: "product_updates" },
        );
        if (allowedError || allowed !== true) {
          const skipped: TargetMailResult = {
            status: allowedError ? "failed" : "skipped",
            sent: false,
            reason: allowedError ? "consent_check_failed" : "announcement_opt_out",
            provider: makeMailAdapter().id,
            providerId: null,
          };
          await recordOperatorEmailResult(input.messageId, input.target, skipped);
          return skipped;
        }
        const { data: token, error: tokenError } = await adminClient.rpc(
          "get_or_mint_unsubscribe_token",
          { p_user_id: input.target },
        );
        if (tokenError || typeof token !== "string" || !token) {
          const skipped: TargetMailResult = {
            status: "failed",
            sent: false,
            reason: "unsubscribe_token_unavailable",
            provider: makeMailAdapter().id,
            providerId: null,
          };
          await recordOperatorEmailResult(input.messageId, input.target, skipped);
          return skipped;
        }
        const base = (Deno.env.get("SUPABASE_URL") || "").replace(/\/$/, "");
        unsubscribeUrl = `${base}/functions/v1/unsubscribe?token=${encodeURIComponent(token)}&category=product_updates`;
      }
      const clientUrl = (Deno.env.get("CLIENT_URL") || "https://settlementforge.com").replace(/\/$/, "");
      const rendered = renderOperatorMessageEmail({
        messageClass: input.messageClass,
        subject: input.subject,
        body: input.body,
        accountUrl: `${clientUrl}/?view=account&section=messages`,
        unsubscribeUrl,
        accountClosed: input.accountClosed,
      });
      const result = await deliverTargetEmail(
        input.target,
        rendered.subject,
        rendered.text,
        rendered.headers,
      );
      await recordOperatorEmailResult(input.messageId, input.target, result);
      return result;
    };

    // Layer 2 (review B16 #1): toggle GoTrue's NATIVE ban via the service-role
    // admin client. A native ban invalidates the user's refresh tokens/sessions at
    // the auth provider, so a banned/disabled account's LIVE JWT stops working —
    // something the profiles.banned_at flag alone never did. `'876000h'` (~100y) is
    // the conventional "permanent" ban_duration; `'none'` clears it on un-ban/enable.
    // Returns whether the auth call succeeded; the caller treats a false as
    // soft-fail (the DB flag + RLS/trigger gate already closed the write boundary).
    const setGoTrueBan = async (target: string, banned: boolean): Promise<boolean> => {
      try {
        // An account can carry several locks and the sign-in has one, so a lift opens the
        // sign-in only when the database answers that no lock on the account is left (057).
        let closed = banned;
        if (!closed) {
          const { data: active, error: activeErr } = await adminClient.rpc("account_is_active", { p_uid: target });
          if (activeErr) {
            console.warn("[admin-actions] lock read failed; the sign-in is left as it is:", activeErr.message);
            return false;
          }
          closed = active !== true;
        }
        const { error: banErr } = await adminClient.auth.admin.updateUserById(
          target,
          { ban_duration: closed ? "876000h" : "none" },
        );
        if (banErr) {
          console.warn("[admin-actions] GoTrue ban toggle failed:", banErr.message);
          return false;
        }
        return true;
      } catch (e) {
        console.warn("[admin-actions] GoTrue ban toggle threw:", errorMessage(e));
        return false;
      }
    };

    // Shared date defaults for the analytics reads (last 30 days).
    const today = new Date().toISOString().slice(0, 10);
    const monthAgo = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const asDate = (v: unknown, fallback: string) =>
      typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : fallback;
    const pFrom = asDate(fromDate, monthAgo);
    const pTo = asDate(toDate, today);

    // ── THE TWO-KEY GATE (owner-ordered 2026-07-21) ─────────────────────────
    // Runs at the TOP of the switch dispatch for any ACCOUNT-level destructive
    // action (isProtectedAction): premium/tier/entitlement change, ban / disable,
    // role change. ACTION-bound, not role-bound — an admin OR a developer invoking
    // one passes the identical gate. Both keys are checked server-side: (1) the
    // caller retyped the target's EXACT user id (confirm.typedTargetId), and (2)
    // the caller's already-verified JWT carries a `password` amr fresher than the
    // window (a token refresh preserves the ORIGINAL amr timestamp, so a stale
    // session cannot fake freshness — the password itself never reaches us). Fail
    // CLOSED: a rejection returns the fixed non-leaky "Admin action failed" while
    // logging the real reason server-side only (via adminFail). The amr age rides
    // the per-action A3 audit row as { twoKey:true, amrAgeS }.
    let twoKeyAmrAgeS: number | null = null;
    let broadcastAmrAgeS: number | null = null;
    // Only gate when a concrete target is present: a protected action with no
    // userId does nothing (its case returns 400), so we let that natural
    // validation stand rather than masking it with a two-key rejection.
    if (isProtectedAction(action) && userId) {
      const twoKey = checkTwoKey({
        action,
        targetUserId: userId, // every protected action targets `userId`
        typedTargetId: isRecord(twoKeyConfirm) ? twoKeyConfirm.typedTargetId : undefined,
        amr: decodeJwtAmr(String(authHeader || "").replace(/^Bearer\s+/i, "")),
        nowS: Math.floor(Date.now() / 1000),
      });
      if (!twoKey.ok) {
        // Distinct audited detail (server-side only); caller sees the fixed error.
        return adminFail(`two-key gate rejected ${String(action)}: ${twoKey.reason}`, 403);
      }
      twoKeyAmrAgeS = twoKey.amrAgeS;
    }

    // Mass delivery has its own closed confirmation target. It shares the fresh
    // password proof but requires the exact server-owned phrase SEND TO ALL;
    // no client-supplied audience label participates in the comparison.
    if (isBroadcastAction(action)) {
      const broadcastTwoKey = checkBroadcastTwoKey({
        action,
        typedBroadcastPhrase: isRecord(twoKeyConfirm)
          ? twoKeyConfirm.typedBroadcastPhrase
          : undefined,
        amr: decodeJwtAmr(String(authHeader || "").replace(/^Bearer\s+/i, "")),
        nowS: Math.floor(Date.now() / 1000),
      });
      if (!broadcastTwoKey.ok) {
        return adminFail(
          `broadcast two-key gate rejected ${String(action)}: ${broadcastTwoKey.reason}`,
          403,
        );
      }
      broadcastAmrAgeS = broadcastTwoKey.amrAgeS;
    }

    // A mint names no account either: its target is the server-owned phrase MINT A CODE,
    // retyped exactly, with the same fresh password proof.
    if (isMintAction(action)) {
      const mintTwoKey = checkTwoKey({
        action,
        targetUserId: MINT_CONFIRMATION_PHRASE,
        typedTargetId: isRecord(twoKeyConfirm) ? twoKeyConfirm.typedMintPhrase : undefined,
        amr: decodeJwtAmr(String(authHeader || "").replace(/^Bearer\s+/i, "")),
        nowS: Math.floor(Date.now() / 1000),
      });
      if (!mintTwoKey.ok) {
        return adminFail(`mint two-key gate rejected ${String(action)}: ${mintTwoKey.reason}`, 403);
      }
      twoKeyAmrAgeS = mintTwoKey.amrAgeS;
    }

    switch (action) {
      // Read-only analytics dashboards (migration 038 report_* functions). The
      // privilege gate above already enforced developer/admin/owner. The edge
      // function assembles NO SQL — it only dispatches to a fixed report fn.
      case "get_analytics_dashboard": {
        const REPORT_FNS: Record<string, string> = {
          funnel: "report_funnel",
          preferences: "report_preferences",
          edit_heatmap: "report_edit_heatmap",
          ai_usage: "report_ai_usage",
          retention: "report_retention",
          // The engine service's cost line (migration 205, ENGINE-5): today and this month
          // by op and outcome; fixed windows, so it takes no range, like report_retention.
          engine_generations: "report_engine_generations",
        };
        const NO_RANGE_FNS = new Set(["report_retention", "report_engine_generations"]);
        const fn = typeof dashboard === "string" ? REPORT_FNS[dashboard] : undefined;
        if (!fn) return json({ error: "Unknown dashboard" }, 400);
        const args = NO_RANGE_FNS.has(fn) ? {} : { p_from: pFrom, p_to: pTo };
        const { data, error } = await adminClient.rpc(fn, args);
        if (error) return adminFail(error, 500);
        return json({ success: true, dashboard, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      // The usage reports of the developer page (migration 262). One fixed function, a closed list of names; no SQL here. A range is
      // two days, both counted, or two instants. With compare, the period of the same length before it comes in `before`.
      case "get_usage_report": {
        const report = typeof usageReport === "string" && USAGE_REPORTS.has(usageReport) ? usageReport : null;
        if (!report) return json({ error: "Unknown report" }, 400);
        // What the site costs and how its timed jobs run are the operator's, as get_operational_health is.
        if ((report === "ai" || report === "jobs") && !isHighest) return json({ error: "Insufficient privileges" }, 403);
        const range = usageRange(fromDate, toDate);
        if (!range) return json({ error: "Invalid range" }, 400);
        const filter = usageReportFilter(usageFilter);
        if (!filter) return json({ error: "Invalid filter" }, 400);
        const read = (from: number, to: number) => adminClient.rpc("report_usage", {
          p_report: report, p_from: new Date(from).toISOString(), p_to: new Date(to).toISOString(), p_filter: filter,
        });
        const { data, error } = await read(range.from, range.to);
        if (error) return adminFail(error, 500);
        let before: unknown[] | null = null;
        if (usageCompare === true) {
          const earlier = await read(2 * range.from - range.to, range.from);
          if (earlier.error) return adminFail(earlier.error, 500);
          before = Array.isArray(earlier.data) ? earlier.data : [];
        }
        return json({ success: true, report, rows: Array.isArray(data) ? data : [], before, refreshedAt: new Date().toISOString() });
      }

      // ── Client error reports (migration 156). Same posture as
      // get_analytics_dashboard: the privilege gate above already enforced
      // developer/admin/owner, and the edge function assembles NO SQL — it calls
      // the two fixed SECURITY DEFINER reads over client_error_events (081).
      // Returns the grouped-by-signature rows PLUS the last-hour alert summary
      // that drives the always-visible over-threshold banner in the panel.
      case "get_client_error_dashboard": {
        const { data, error } = await adminClient.rpc("report_client_errors", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        const { data: alertData } = await adminClient.rpc("report_client_error_alert");
        const alert = Array.isArray(alertData) ? (alertData[0] ?? null) : (alertData ?? null);
        // The settlements that broke, one by one (brokenSettlements.ts); the rest of the answer stands where they cannot be read.
        const settlements = await readBrokenSettlements(adminClient).catch(() => null);
        return json({
          success: true, rows: data || [], alert, broken: settlements?.broken ?? null, brokenLastHour: settlements?.lastHour ?? null,
          refreshedAt: new Date().toISOString(),
        });
      }

      // ── Trends panel (migration 040). Same posture as get_analytics_dashboard:
      // the privilege gate above already enforced developer/admin/owner, and the
      // edge function assembles NO SQL — it forwards scalar args to fixed report
      // functions whose own allowlists reject any metric/field outside the set.
      case "get_analytics_trend": {
        if (typeof metric !== "string") return json({ error: "Missing metric" }, 400);
        const { data, error } = await adminClient.rpc("report_trend", {
          p_metric: metric,
          p_granularity: typeof granularity === "string" ? granularity : "day",
          p_from: pFrom,
          p_to: pTo,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, metric, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_analytics_distribution": {
        if (typeof field !== "string") return json({ error: "Missing field" }, 400);
        const args: Record<string, unknown> = { p_field: field, p_from: pFrom, p_to: pTo };
        if (typeof granularity === "string" && granularity) args.p_granularity = granularity;
        if (Number.isFinite(Number(limit))) args.p_limit = Math.trunc(Number(limit));
        const { data, error } = await adminClient.rpc("report_distribution", args);
        if (error) return adminFail(error, 500);
        return json({ success: true, field, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_analytics_summary": {
        const { data, error } = await adminClient.rpc("report_summary", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      // One read surface over durable account-deletion, payment-refund, and
      // Stripe-webhook obligations (migration 182). Keep it highest-role even
      // though the RPC returns no PII: these lifecycle facts belong to the
      // production operator, not the support queue.
      case "get_operational_health": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        const { data: health, error: healthError } = await adminClient.rpc(
          "report_operational_obligation_health",
          { p_stale_minutes: 30 },
        );
        if (healthError) return adminFail(healthError, 500);
        const { data: attention, error: attentionError } = await adminClient.rpc(
          "list_operational_obligation_attention",
          { p_limit: 100, p_stale_minutes: 30 },
        );
        if (attentionError) return adminFail(attentionError, 500);
        return json({
          success: true,
          health: health || null,
          attention: Array.isArray(attention) ? attention : [],
          refreshedAt: new Date().toISOString(),
        });
      }

      // An acknowledgement is explicitly NOT resolution: the database overlay
      // cannot change, retry, hide, or complete the obligation. The RPC verifies
      // the opaque key still names exceptional work and writes its own audit row.
      case "acknowledge_operational_obligation": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (
          typeof obligationSource !== "string" ||
          typeof obligationKey !== "string" ||
          !obligationKey.trim()
        ) {
          return json({ error: "Missing operational obligation identity" }, 400);
        }
        const { data, error } = await adminClient.rpc(
          "acknowledge_operational_obligation",
          {
            p_source: obligationSource,
            p_obligation_key: obligationKey,
            p_actor: callingUser.id,
            p_note: typeof note === "string" ? note : null,
            p_clear: clearAcknowledgement === true,
          },
        );
        if (error) return adminFail(error, 500);
        if (data !== true) {
          return json({ error: "Operational obligation is no longer active" }, 409);
        }
        return json({
          success: true,
          acknowledged: clearAcknowledgement !== true,
          refreshedAt: new Date().toISOString(),
        });
      }

      case "get_analytics_crosstab": {
        if (typeof rowField !== "string" || typeof colField !== "string") {
          return json({ error: "Missing rowField or colField" }, 400);
        }
        const { data, error } = await adminClient.rpc("report_crosstab", {
          p_row: rowField,
          p_col: colField,
          p_from: pFrom,
          p_to: pTo,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, rowField, colField, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      // ── System-mutation reports (migration 041). Same posture: fixed report
      // functions whose own allowlists reject out-of-set input; no SQL here.
      case "get_pulse_mutations": {
        const { data, error } = await adminClient.rpc("report_pulse_mutations", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_stressor_genesis": {
        const { data, error } = await adminClient.rpc("report_stressor_genesis", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_proposal_decisions": {
        const { data, error } = await adminClient.rpc("report_proposal_decisions", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_config_variance": {
        if (typeof configSignature !== "string" || !configSignature) {
          return json({ error: "Missing configSignature" }, 400);
        }
        const { data, error } = await adminClient.rpc("report_config_variance", {
          p_config_signature: configSignature, p_from: pFrom, p_to: pTo,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, configSignature, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      // ── Regional / NPC reports (migration 042) ──────────────────────────────
      case "get_regional_impacts": {
        const { data, error } = await adminClient.rpc("report_regional_impacts", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_channel_funnel": {
        const { data, error } = await adminClient.rpc("report_channel_funnel", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_regional_arcs": {
        const { data, error } = await adminClient.rpc("report_regional_arcs", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_regional_propagation": {
        const { data, error } = await adminClient.rpc("report_regional_propagation", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      // ── Referral funnel (migration 199, WEB-3). Read-only over the referral
      // tables themselves — the money-grade record — so the conversion half of
      // the funnel needs no analytics event on the money path (§402 C5).
      case "get_referral_funnel": {
        const { data, error } = await adminClient.rpc("report_referral_funnel", { p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "get_npc_distribution": {
        if (typeof field !== "string") return json({ error: "Missing field" }, 400);
        const { data, error } = await adminClient.rpc("report_npc_distribution", { p_field: field, p_from: pFrom, p_to: pTo });
        if (error) return adminFail(error, 500);
        return json({ success: true, field, rows: data || [], refreshedAt: new Date().toISOString() });
      }

      case "update_user_metadata": {
        // HIGHEST role only — defense-in-depth parity with grant_credits and the
        // account ban/disable cases. service_update_profile_metadata re-checks
        // privilege at the DB (and gates role/tier/is_founder writes), but this
        // user-management write must also fail closed at the edge so a
        // `support`-role caller never reaches the RPC.
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId || !metadata) {
          return json({ error: "Missing userId or metadata" }, 400);
        }
        if (!isRecord(metadata)) {
          return json({ error: "metadata must be an object" }, 400);
        }

        let profilePatch: Record<string, unknown>;
        try {
          profilePatch = buildProfilePatch(metadata);
        } catch (e) {
          return json({ error: errorMessage(e) }, 400);
        }

        const { data: profileResult, error: profileError } =
          await adminClient.rpc("service_update_profile_metadata", {
            actor_user: callingUser.id,
            target_user: userId,
            profile_patch: profilePatch,
            reason: auditReason,
          });

        if (profileError) {
          return adminFail(profileError, 500);
        }
        // The answer holds the changed fields alone, as the database left them.
        const after = firstRecord(firstRecord(profileResult).after);
        const profile = Object.fromEntries(Object.keys(profilePatch).map((key) => [key, after[key] ?? null]));

        // profiles is the source of truth; auth metadata is a compatibility
        // mirror for legacy JWT/display-name surfaces.
        const { error: mirrorError } =
          await adminClient.auth.admin.updateUserById(userId, {
            user_metadata: profilePatch,
          });

        // A3: audit the mutation. Snapshot is REDACTED — only the patched keys
        // and the actor/target, never raw email/payment ids. A role change is
        // reversible; none of these patches are destructive.
        await writeAudit({
          action: "update_user_metadata",
          targetUserId: userId,
          targetType: "profile",
          targetId: String(userId),
          after: { keys: Object.keys(profilePatch), twoKey: true, amrAgeS: twoKeyAmrAgeS },
          destructive: false,
          reversible: true,
        });

        if (mirrorError) {
          console.warn("[admin-actions] user_metadata mirror failed:", mirrorError.message);
          return json({
            success: true,
            profile,
            warning: "Profile updated, but auth metadata mirror failed",
          });
        }

        return json({ success: true, profile });
      }

      case "list_users": {
        const rawSearch = typeof metadata?.search === "string"
          ? metadata.search.trim()
          : "";
        // Strip PostgREST logical-filter metacharacters so caller-supplied search
        // can't break out of the .or() expression (commas/parens/operator tokens),
        // AND the two SQL LIKE wildcards, which are not break-out characters but turn
        // an intended LITERAL substring search into a pattern-matching oracle: `%`
        // matches any run and `_` any single character, so an elevated admin could probe
        // the profile table for email shapes instead of searching for a string they
        // already hold. `*` was already stripped because PostgREST accepts it as an
        // alias for `%`; `%` and `_` reach the pattern untouched and were the gap.
        // ⚠ Behaviour: a literal `_` in a search no longer matches (it becomes a space),
        // the same cost `*` has always carried here. Deliberate — the box is a literal
        // substring search, and PostgREST's ilike exposes no in-value escape.
        const search = rawSearch.replace(/[,()*\\%_]/g, " ").trim();

        // A3: REDACTED BY DEFAULT. Select an explicit non-PII column set — never
        // `select("*")` (which leaked raw email + stripe_customer_id to every
        // elevated role). The raw email for a single user is reachable only via
        // the audited get_user_full action below (highest role + reason).
        let query = adminClient
          .from("profiles")
          .select("id, role, tier, is_founder, credits, display_name, email, created_at")
          .order("created_at", { ascending: false })
          .limit(100);

        // An exact user id (UUID) is matched on the id column; anything else is
        // the email / display-name substring search. Support works from ticket
        // rows and the moderation tools from ids, so the box takes either. The
        // UUID test runs on the already-stripped value, which cannot carry a
        // PostgREST metacharacter, and `.eq` takes it as one literal value.
        const UUID_SHAPE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (search && UUID_SHAPE.test(search)) {
          query = query.eq("id", search);
        } else if (search) {
          query = query.or(`email.ilike.%${search}%,display_name.ilike.%${search}%`);
        }

        const { data, error } = await query;
        if (error) return adminFail(error, 500);

        // Mask the email in the response; the raw value is used ONLY server-side
        // for the search filter, never returned. No payment ids are selected.
        const masked = (data || []).map((u: Record<string, unknown>) => {
          const email = typeof u.email === "string" ? u.email : "";
          const at = email.indexOf("@");
          const email_masked = at > 0
            ? (email.length && at >= 1 ? email[0] + "***" : "*") + email.slice(at)
            : null;
          const { email: _raw, ...rest } = u;
          return { ...rest, email_masked, redacted: true };
        });

        return json({ users: masked });
      }

      // A3: REDACTED per-user summary (support+). Masked email, counts, status —
      // no raw PII. The default "open a user" read.
      case "get_user_summary": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        const { data, error } = await userClient.rpc("admin_user_summary", {
          target_user: userId,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, summary: data });
      }

      // A3: FULL-PII per-user read (HIGHEST role only + reason + audited). The
      // RPC itself re-checks the role and writes the audit row; we also gate at
      // the edge so support never reaches it.
      case "get_user_full": {
        if (!isHighest) return json({ error: "Insufficient privileges for full PII" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        if (!auditReason) return json({ error: "A reason is required to read full PII" }, 400);
        const { data, error } = await userClient.rpc("admin_user_full", {
          target_user: userId,
          p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, user: data });
      }

      // A3: REDACTED support-ticket list (support+). Masked sender email.
      case "list_support_messages": {
        const status = typeof metadata?.status === "string" ? metadata.status : null;
        const { data, error } = await userClient.rpc("admin_support_messages", {
          p_status: status,
          p_limit: 100,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, messages: data || [] });
      }

      case "update_user_credits": {
        // HIGHEST role only — defense-in-depth parity with grant_credits and the
        // account ban/disable cases. The service_set_credits RPC re-checks
        // privilege at the DB, but a setting-real-money action must also fail
        // closed at the edge so a `support`-role caller never reaches the RPC.
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId || credits === undefined) {
          return json({ error: "Missing userId or credits" }, 400);
        }

        const newCredits = parseInt(String(credits), 10);
        if (!Number.isFinite(newCredits) || Number.isNaN(newCredits) || newCredits < 0) {
          return json({ error: "credits must be a non-negative integer" }, 400);
        }

        const { data: result, error: creditError } =
          await adminClient.rpc("service_set_credits", {
            actor_user: callingUser.id,
            target_user: userId,
            new_credits: newCredits,
            reason: auditReason,
          });

        if (creditError) {
          return adminFail(creditError, 500);
        }

        // A3: audit the credit change. before/after balances are not PII; we log
        // them for accountability. Reversible (a credit set can be re-set).
        await writeAudit({
          action: "update_user_credits",
          targetUserId: userId,
          targetType: "profile",
          targetId: String(userId),
          before: result && typeof result === "object" && "prev" in result
            ? { credits: (result as Record<string, unknown>).prev }
            : null,
          after: { credits: newCredits, twoKey: true, amrAgeS: twoKeyAmrAgeS },
          destructive: false,
          reversible: true,
        });

        return json({ success: true, ...(result || {}) });
      }

      case "get_stats": {
        // The header figures FAIL LOUDLY. This arm used to destructure only
        // `data` from one `select("tier, role, credits")`, so a failed read
        // answered 200 with confident zeros, and counting by fetching every row
        // let PostgREST's max_rows cap `total` silently once the table outgrew
        // it. Users are now counted by head-only count queries (no rows cross
        // the wire) and any read error is returned to the client as a refusal.
        const head = { count: "exact" as const, head: true };
        const [all, premium, staff] = await Promise.all([
          adminClient.from("profiles").select("id", head),
          adminClient.from("profiles").select("id", head).eq("tier", "premium"),
          adminClient.from("profiles").select("id", head).in("role", ["developer", "admin"]),
        ]);
        const countError = all.error || premium.error || staff.error;
        if (countError) return adminFail(countError, 500);
        if (all.count == null || premium.count == null || staff.count == null) {
          return adminFail("get_stats: a count query returned no count", 500);
        }
        const total = all.count;
        const premiumCount = premium.count;
        const developerCount = staff.count;

        // The credits pool is a SUM, which a count query cannot give. Page by
        // whatever size the server actually returns and stop only on an empty
        // page, so a max_rows below the requested page size cannot end the walk
        // early and undercount.
        const CREDITS_PAGE = 1000;
        let totalCredits = 0;
        for (let from = 0; ;) {
          const { data: page, error: pageError } = await adminClient
            .from("profiles")
            .select("credits")
            .order("id")
            .range(from, from + CREDITS_PAGE - 1);
          if (pageError) return adminFail(pageError, 500);
          const rows = Array.isArray(page) ? page : [];
          if (rows.length === 0) break;
          for (const p of rows) totalCredits += Number((p as { credits?: unknown }).credits) || 0;
          from += rows.length;
        }

        return json({
          total,
          premiumCount,
          totalCredits,
          developerCount,
        });
      }

      // ── A4 user-management action set ───────────────────────────────────────
      // Each forwards the SERVER-VERIFIED actor id (callingUser.id) to a SECURITY
      // DEFINER RPC that re-checks the role AND writes its OWN single audit row.
      // We DON'T double-audit here — the RPC owns the audit so the role snapshot
      // and reason are written in one place. Soft-delete-first throughout.

      // Issue a warning (support+). The database atomically inserts the warning,
      // its in-app service notice (outward sender=system), and the ONE real-actor
      // audit row. Email is attempted only after that transaction commits.
      case "issue_warning": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        if (!auditReason) return json({ error: "A warning reason is required" }, 400);
        const sev = typeof severity === "string" ? severity : "notice";
        const warningSubject = "A notice about your SettlementForge account";
        const warningBody = `SettlementForge has given your account a ${sev} warning.\n\nReason: ${auditReason}\n\nIf this is wrong, write to Support.`;
        const { data, error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.issueWarning, {
          p_actor: callingUser.id, p_target: userId,
          p_severity: sev, p_reason: auditReason,
          p_message_subject: warningSubject,
          p_message_body: warningBody,
        });
        if (error) return adminFail(error, 500);
        const operatorMessageId = resultMessageId(data);
        const delivery = await deliverOperatorMessage({
          target: userId,
          messageId: operatorMessageId,
          messageClass: "service",
          subject: warningSubject,
          body: warningBody,
        });
        const result = firstRecord(data);
        return json({
          success: true,
          warningId: result.warningId ?? result.warning_id ?? null,
          messageId: operatorMessageId,
          notified: delivery.sent,
          emailReason: delivery.reason,
        });
      }

      // Add an internal note about a user (support+). The user can never read it.
      case "add_internal_note": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        if (typeof note !== "string" || !note.trim()) {
          return json({ error: "A note body is required" }, 400);
        }
        const { data, error } = await adminClient.rpc("add_internal_note", {
          p_actor: callingUser.id, p_target: userId, p_note: note,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, noteId: data });
      }

      // Read warning / internal-note history (support+). Notes are gated in the
      // RPC; the requesting user can never reach their own notes.
      case "list_warnings": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        const { data, error } = await userClient.rpc("admin_list_warnings", { p_target: userId });
        if (error) return adminFail(error, 500);
        return json({ success: true, warnings: data || [] });
      }
      case "list_internal_notes": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        const { data, error } = await userClient.rpc("admin_list_internal_notes", { p_target: userId });
        if (error) return adminFail(error, 500);
        return json({ success: true, notes: data || [] });
      }

      // Grant / refund credits — applies a DELTA (grant +N / refund −N)
      // ATOMICALLY via service_adjust_credits (migration 103): the RPC locks the
      // profile row, reads the balance from the LEDGER (get_credit_balance),
      // clamps at zero, and dual-writes ledger + cache in one transaction. The
      // previous shape read profiles.credits here, computed next in TypeScript,
      // and called the ABSOLUTE-set service_set_credits — a concurrent user
      // spend between the read and the write was silently clobbered, and the
      // delta was derived from the legacy cached counter. HIGHEST role only.
      case "grant_credits": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        const delta = parseInt(String(credits), 10);
        if (!Number.isFinite(delta) || Number.isNaN(delta) || delta === 0) {
          return json({ error: "credits delta must be a non-zero integer" }, 400);
        }
        const { data: result, error: creditError } =
          await adminClient.rpc("service_adjust_credits", {
            actor_user: callingUser.id, target_user: userId,
            delta, reason: auditReason,
          });
        if (creditError) return adminFail(creditError, 500);
        const adjusted = (result && typeof result === "object"
          ? result
          : {}) as Record<string, unknown>;
        // service_adjust_credits audits to admin_actions; mirror a row into the
        // A3 append-only log so the unified trail captures grant/refund too.
        await writeAudit({
          action: delta > 0 ? "grant_credits" : "refund_credits",
          targetUserId: userId, targetType: "profile", targetId: String(userId),
          before: { credits: adjusted.prev ?? null },
          after: { credits: adjusted.next ?? null, twoKey: true, amrAgeS: twoKeyAmrAgeS },
          destructive: false, reversible: true,
        });
        return json({ success: true, ...adjusted });
      }

      // ── Redeem-code minting (migration 107) ─────────────────────────────────
      // Inserts an operator redeem code into redeem_codes via the service role
      // (the table has NO client policies, so this action is the only mint path
      // short of SQL). HIGHEST role only: a code is deferred money — a 100%-off
      // month or a credit grant — so it gets the same edge gate as
      // grant_credits, and the code itself is returned to the minting operator
      // exactly once, never written to the audit log (it is a bearer secret).
      //
      // For kind='free_month' the OPERATOR supplies stripe_coupon_id and must
      // create that coupon in the Stripe dashboard FIRST (percent_off: 100,
      // duration: 'once'), or reuse the existing 'referral_free_month' coupon
      // the webhook lazily maintains. This function never talks to Stripe; a
      // typo'd coupon id surfaces as a Stripe error at checkout-create time.
      case "mint_redeem_code": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);

        if (kind !== "free_month" && kind !== "credits") {
          return json({ error: "kind must be free_month or credits" }, 400);
        }
        const couponId = typeof mintCouponId === "string" ? mintCouponId.trim() : "";
        if (kind === "free_month" && !couponId) {
          return json({ error: "free_month codes require a stripe_coupon_id (create the coupon in Stripe first, or reuse referral_free_month)" }, 400);
        }
        const creditAmount = kind === "credits" ? parseInt(String(mintCreditAmount), 10) : null;
        if (kind === "credits" && (!Number.isFinite(creditAmount) || (creditAmount as number) <= 0)) {
          return json({ error: "credits codes require a positive integer credit_amount" }, 400);
        }
        const maxUses = parseInt(String(mintMaxUses ?? 1), 10);
        if (!Number.isFinite(maxUses) || maxUses <= 0) {
          return json({ error: "max_uses must be a positive integer" }, 400);
        }
        let expiresAt: string | null = null;
        if (mintExpiresAt !== undefined && mintExpiresAt !== null && mintExpiresAt !== "") {
          const parsed = new Date(String(mintExpiresAt));
          if (Number.isNaN(parsed.getTime())) {
            return json({ error: "expires_at must be an ISO timestamp" }, 400);
          }
          expiresAt = parsed.toISOString();
        }
        // applies_to gates WHICH checkout mode the code can ride (enforced by
        // create-checkout against the session mode). Default free_month codes
        // to 'subscription': a 100%-off coupon minted for a free month must
        // not zero a one-time purchase (founder seat, credit pack) unless the
        // operator widens the scope explicitly.
        const APPLIES_TO_VALUES = ["subscription", "one_time", "any"];
        const appliesTo = typeof mintAppliesTo === "string" && APPLIES_TO_VALUES.includes(mintAppliesTo)
          ? mintAppliesTo
          : (kind === "free_month" ? "subscription" : "any");

        const code = generateRedeemCode();
        const { error: insertErr } = await adminClient.from("redeem_codes").insert({
          code,
          kind,
          // A credits code's coupon column is meaningless — keep it null even
          // if one was supplied, so the row shape stays unambiguous.
          stripe_coupon_id: kind === "free_month" ? couponId : null,
          credit_amount: creditAmount,
          applies_to: appliesTo,
          max_uses: maxUses,
          expires_at: expiresAt,
        });
        if (insertErr) return adminFail(insertErr, 500);

        // Audit the mint WITHOUT the code: the A3 log is a broad-read surface
        // and the code is a bearer value. Shape only.
        await writeAudit({
          action: "mint_redeem_code",
          targetType: "redeem_code",
          after: {
            kind,
            applies_to: appliesTo,
            max_uses: maxUses,
            credit_amount: creditAmount,
            expires_at: expiresAt,
            twoKey: true,
            amrAgeS: twoKeyAmrAgeS,
          },
          destructive: false,
          reversible: true, // active=false deactivates a leaked code via SQL
        });

        return json({ success: true, code, kind, appliesTo, maxUses, expiresAt });
      }

      // ── AI pricing resync (migration 114) ───────────────────────────────────
      // Re-fetch provider list prices, merge them (with the >3x-jump / manual-
      // override guards), aggregate real usage COGS over the knob window, and
      // recalibrate per-model credit costs by ±1 step. HIGHEST-role only —
      // support may READ pricing via get_ai_pricing but never re-price. The
      // deterministic math lives in pricingResync.ts (unit-tested); this arm
      // owns the auth gate, the bounded provider fetch, and the audit.
      case "ai_pricing_resync": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        // Default FALSE (apply). The admin panel checkbox defaults to a dry run;
        // an explicit dryRun:true is a preview that writes nothing.
        const dryRun = pricingDryRun === true;

        // Provider fetch with a 10s AbortSignal timeout each (Promise.allSettled
        // in the module means one provider being down is a warning, not a throw).
        const fetchText = async (url: string): Promise<string> => {
          const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
          if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
          return await res.text();
        };

        let report;
        try {
          report = await runPricingResync({
            fetchText,
            adminClient,
            now: () => new Date().toISOString(),
            actorUserId: callingUser.id,
            dryRun,
          });
        } catch (resyncErr) {
          return adminFail(resyncErr, 500);
        }

        // Audit only on a real apply (a dry run mutates nothing). Store the COMPACT
        // before/after summaries the module built (counts + changed entries only),
        // never the whole price book. Reversible: an operator can resync again or
        // hand-set ai_credit_costs (updatedBy 'manual').
        if (!dryRun) {
          await writeAudit({
            action: "ai_pricing_resync",
            targetType: "system_config",
            targetId: "ai_price_book+ai_credit_costs",
            before: report.auditBefore,
            after: report.auditAfter,
            destructive: false,
            reversible: true,
          });
        }
        if (report.saveError) return adminFail(report.saveError, 500);

        // The audit summaries are for the log, not the client — strip them.
        const { auditBefore: _b, auditAfter: _a, ...clientReport } = report;
        return json(clientReport);
      }

      // ── AI pricing NIGHTLY cron status (migration 115) ──────────────────────
      // Read-only view of the pricing_resync_cron config + the last cron run, for
      // the admin panel's "Nightly auto-resync" block. HIGHEST-role only (same gate
      // as the manual resync). NEVER returns the url or secret VALUES — only whether
      // both are set (configured). Secret redaction is a hard requirement.
      case "ai_pricing_cron_status": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        const { data, error } = await adminClient
          .from("system_config")
          .select("key, value")
          .in("key", ["pricing_resync_cron", "pricing_resync_last_run"]);
        if (error) return adminFail(error, 500);
        let cronCfg: Record<string, unknown> = {};
        let lastRun: unknown = null;
        for (const row of (Array.isArray(data) ? data : [])) {
          if (row.key === "pricing_resync_cron" && row.value && typeof row.value === "object") {
            cronCfg = row.value as Record<string, unknown>;
          } else if (row.key === "pricing_resync_last_run") {
            lastRun = row.value ?? null;
          }
        }
        const url = typeof cronCfg.url === "string" ? cronCfg.url.trim() : "";
        const secret = typeof cronCfg.secret === "string" ? cronCfg.secret.trim() : "";
        return json({
          success: true,
          // Redacted view: NEVER echo url/secret; report only that both are present.
          enabled: cronCfg.enabled === true,
          configured: Boolean(url && secret),
          timezone: typeof cronCfg.timezone === "string" ? cronCfg.timezone : "America/New_York",
          applyCreditCosts: cronCfg.applyCreditCosts !== false,
          lastDispatchedOn: cronCfg.lastDispatchedOn ?? null,
          lastRun,
        });
      }

      // ── AI pricing NIGHTLY cron enable/disable (migration 115) ──────────────
      // Flip ONLY the `enabled` flag on the cron config (the kill switch the panel
      // toggles) — never touches url/secret/timezone. HIGHEST-role only + audited.
      case "ai_pricing_cron_set": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (typeof enabled !== "boolean") {
          return json({ error: "enabled must be boolean" }, 400);
        }
        const { data: existing, error: readErr } = await adminClient
          .from("system_config")
          .select("value")
          .eq("key", "pricing_resync_cron")
          .single();
        if (readErr) return adminFail(readErr, 500);
        const prev = (existing?.value && typeof existing.value === "object"
          ? existing.value
          : {}) as Record<string, unknown>;
        const wasEnabled = prev.enabled === true;
        const nextValue = { ...prev, enabled };
        const { error: writeErr } = await adminClient
          .from("system_config")
          .update({ value: nextValue })
          .eq("key", "pricing_resync_cron");
        if (writeErr) return adminFail(writeErr, 500);
        await writeAudit({
          action: "ai_pricing_cron_toggle",
          targetType: "system_config",
          targetId: "pricing_resync_cron",
          before: { enabled: wasEnabled },
          after: { enabled },
          destructive: false,
          reversible: true,
        });
        return json({ success: true, enabled });
      }

      // Review billing — REDACTED Stripe summary (support+, masked customer id).
      case "review_billing": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        const { data, error } = await adminClient.rpc("admin_billing_summary", {
          p_actor: callingUser.id, p_target: userId,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, billing: data });
      }

      // Disable / enable account — reversible soft flag. HIGHEST role only.
      // `enabled` semantics: pass enabled:true to RE-ENABLE; anything else (the
      // default) disables.
      case "set_account_disabled": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        const wantDisabled = !(enabled === true);
        const { data, error } = await adminClient.rpc("set_account_disabled", {
          p_actor: callingUser.id, p_target: userId,
          p_disabled: wantDisabled, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        // Layer 2 (review B16 #1): invalidate the user's tokens/sessions at the
        // auth provider so the live JWT dies too. The DB profiles.disabled_at flag
        // (above) + the RLS/trigger account-status gate (migrations 057/059) reject
        // a disabled account's writes even with a valid JWT, but GoTrue's native ban
        // also kills the SESSION so the locked account can't keep reading either.
        // Soft-fails: if the admin call errors we still report success — the DB +
        // RLS layer already closed the write boundary.
        const authBan = await setGoTrueBan(userId, wantDisabled);
        return json({ success: true, sessionRevoked: authBan, ...(data || {}) });
      }

      // Ban / unban account — reversible soft flag. HIGHEST role only. A ban's
      // service notice and audit commit in the same RPC; courier mail follows.
      case "set_account_banned": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        const wantBanned = !(enabled === true);
        // A ban that stands is not laid again and its owner is not written to again;
        // the sign-in is closed again all the same.
        if (wantBanned) {
          const { data: standing } = await adminClient
            .from("profiles").select("banned_at").eq("id", userId).single();
          if (standing?.banned_at) {
            const sessionRevoked = await setGoTrueBan(userId, true);
            return json({
              success: true, banned: true, notified: false, emailReason: "already_banned",
              sessionRevoked, messageId: null,
            });
          }
        }
        const banSubject = "Your SettlementForge account has been suspended";
        const banBody = `Your account has been suspended.${auditReason ? `\n\nReason: ${auditReason}` : ""}\n\nIf this is wrong, write to Support.`;
        const { data, error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.setBanned, {
          p_actor: callingUser.id, p_target: userId,
          p_banned: wantBanned, p_reason: auditReason,
          p_message_subject: wantBanned ? banSubject : null,
          p_message_body: wantBanned ? banBody : null,
        });
        if (error) return adminFail(error, 500);
        // Layer 2 (review B16 #1): a still-valid JWT no longer grants WRITE access
        // once banned_at is set — spend_credits / mutate_settlement_batch (057), the
        // direct-table RLS/trigger gate (059), and the AI edge functions'
        // account_is_active gate all reject a banned account. This ALSO eagerly
        // revokes the live session at the auth provider (GoTrue native ban) so the
        // SESSION dies, not just write access — closing the gap the profiles flag
        // alone never could. Soft-fails: the DB+RLS layer stands even if it errors.
        const sessionRevoked = await setGoTrueBan(userId, wantBanned);
        const operatorMessageId = wantBanned ? resultMessageId(data) : null;
        const delivery: TargetMailResult = wantBanned
          ? await deliverOperatorMessage({
            target: userId,
            messageId: operatorMessageId,
            messageClass: "service",
            subject: banSubject,
            body: banBody,
            accountClosed: true,
          })
          : { status: "skipped", sent: false, reason: "not_applicable", provider: makeMailAdapter().id, providerId: null };
        return json({
          ...firstRecord(data),
          success: true,
          notified: delivery.sent,
          emailReason: delivery.reason,
          sessionRevoked,
          messageId: operatorMessageId,
        });
      }

      // Soft-delete / restore a settlement — reversible. HIGHEST role only.
      case "soft_delete_settlement": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!settlementId) return json({ error: "Missing settlementId" }, 400);
        const del = !(enabled === true); // enabled:true ⇒ restore
        const { data, error } = await adminClient.rpc("admin_soft_delete_settlement", {
          p_actor: callingUser.id, p_id: settlementId,
          p_delete: del, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // Remove a public gallery item — unpublish (reversible). HIGHEST role only.
      case "remove_gallery_item": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!settlementId) return json({ error: "Missing settlementId" }, 400);
        const { data, error } = await adminClient.rpc("admin_remove_gallery_item", {
          p_actor: callingUser.id, p_id: settlementId, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // Revoke a public share link — clears the slug (reversible). HIGHEST role.
      case "revoke_share_link": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!settlementId) return json({ error: "Missing settlementId" }, 400);
        const { data, error } = await adminClient.rpc("admin_revoke_share_link", {
          p_actor: callingUser.id, p_id: settlementId, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // ── Map / campaign moderation (171). Twins of the settlement verbs above
      // for saved_maps (a shared campaign IS a saved_maps row). HIGHEST role only;
      // each RPC re-checks the role and writes its own audit row. Soft-delete-first.
      case "soft_delete_map": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!mapId) return json({ error: "Missing mapId" }, 400);
        const del = !(enabled === true); // enabled:true ⇒ restore
        const { data, error } = await adminClient.rpc("admin_soft_delete_map", {
          p_actor: callingUser.id, p_id: mapId, p_delete: del, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // Set a map/campaign private — unpublish (reversible). HIGHEST role only.
      case "remove_gallery_map": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!mapId) return json({ error: "Missing mapId" }, 400);
        const { data, error } = await adminClient.rpc("admin_remove_gallery_map", {
          p_actor: callingUser.id, p_id: mapId, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // Reversible BAN across both content kinds (171). p_ban toggles; the RPC
      // takes the item down AND blocks re-publish via the enforce_moderation_ban
      // trigger. HIGHEST role only.
      case "set_content_banned": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        const kind = contentKind === "map" ? "map" : "settlement";
        const cid = kind === "map" ? mapId : settlementId;
        if (!cid) return json({ error: "Missing content id" }, 400);
        const { data, error } = await adminClient.rpc("admin_set_content_banned", {
          p_actor: callingUser.id, p_kind: kind, p_id: cid,
          p_ban: banFlag === true, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // Moderate a gallery comment — hide/unhide (169 columns + 172 tombstone
      // read). The set_gallery_comment_hidden RPC is the sole hidden_* writer; it
      // does not self-audit, so we mirror one A3 row here. HIGHEST role only.
      case "moderate_comment": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!commentId) return json({ error: "Missing commentId" }, 400);
        const hide = !(enabled === true); // enabled:true ⇒ unhide
        const { error } = await adminClient.rpc("set_gallery_comment_hidden", {
          target_comment_id: commentId, hide,
          hidden_reason_text: auditReason, moderator_id: callingUser.id,
        });
        if (error) return adminFail(error, 500);
        await writeAudit({
          action: hide ? "moderate_comment_hide" : "moderate_comment_unhide",
          targetType: "gallery_comment", targetId: String(commentId),
          after: { hidden: hide },
          destructive: hide, reversible: true,
        });
        return json({ success: true, hidden: hide });
      }

      // Diagnostic bundle — REDACTED by default (support+). full:true ⇒ a FULL
      // debug copy: HIGHEST role + a justification (reason). The RPC enforces
      // both and audits which variant it produced.
      case "diagnostic_bundle": {
        if (!userId) return json({ error: "Missing userId" }, 400);
        const wantFull = full === true;
        if (wantFull && !isHighest) {
          return json({ error: "A full debug copy requires admin or developer" }, 403);
        }
        if (wantFull && !auditReason) {
          return json({ error: "A justification is required for a full debug copy" }, 400);
        }
        const { data, error } = await adminClient.rpc("admin_diagnostic_bundle", {
          p_actor: callingUser.id, p_target: userId,
          p_full: wantFull, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, bundle: data, full: wantFull });
      }

      // Direct operator notice. The Account message is authoritative and commits
      // with its real-actor audit before the provider-neutral courier is touched.
      case "send_operator_message": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        let messageClass: OperatorMessageClass;
        let subject: string;
        let body: string;
        let template: string;
        try {
          const registeredTemplate = operatorMessageTemplate(
            rawMessageTemplate,
            rawMessageClass,
          );
          messageClass = registeredTemplate.messageClass;
          template = registeredTemplate.template;
          subject = requiredOperatorText(rawMessageSubject, "Subject", 160);
          body = requiredOperatorText(rawMessageBody, "Message body", 10000);
        } catch (validationError) {
          return json({ error: errorMessage(validationError) }, 400);
        }
        const { data, error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.direct, {
          p_actor: callingUser.id,
          p_target: userId,
          p_class: messageClass,
          p_subject: subject,
          p_body: body,
          p_template: template,
        });
        if (error) return adminFail(error, 500);
        const operatorMessageId = resultMessageId(data);
        const delivery = await deliverOperatorMessage({
          target: userId,
          messageId: operatorMessageId,
          messageClass,
          subject,
          body,
        });
        return json({
          success: true,
          messageId: operatorMessageId,
          notified: delivery.sent,
          emailReason: delivery.reason,
        });
      }

      case "queue_operator_broadcast": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (audience !== "all") return json({ error: "Broadcast audience must be all" }, 400);
        let messageClass: OperatorMessageClass;
        let subject: string;
        let body: string;
        let template: string;
        try {
          const registeredTemplate = operatorMessageTemplate(
            rawMessageTemplate,
            rawMessageClass,
          );
          messageClass = registeredTemplate.messageClass;
          template = registeredTemplate.template;
          subject = requiredOperatorText(rawMessageSubject, "Subject", 160);
          body = requiredOperatorText(rawMessageBody, "Message body", 10000);
        } catch (validationError) {
          return json({ error: errorMessage(validationError) }, 400);
        }
        const { data, error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.queueBroadcast, {
          p_actor: callingUser.id,
          p_class: messageClass,
          p_subject: subject,
          p_body: body,
          p_template: template,
          p_audience: "all",
          p_two_key_amr_age_s: broadcastAmrAgeS,
        });
        if (error) return adminFail(error, 500);
        const result = firstRecord(data);
        return json({
          success: true,
          messageId: resultMessageId(data),
          sendAfter: result.sendAfter ?? result.send_after ?? null,
          audienceCount: result.audienceCount ?? result.audience_count ?? null,
        });
      }

      case "cancel_operator_broadcast": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (typeof messageId !== "string" || !messageId) {
          return json({ error: "A messageId is required" }, 400);
        }
        const { data, error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.cancelBroadcast, {
          p_actor: callingUser.id,
          p_message_id: messageId,
        });
        if (error) return adminFail(error, 500);
        return json({ ...firstRecord(data), success: true });
      }

      case "list_operator_broadcasts": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        const { data, error } = await adminClient.rpc(OPERATOR_MESSAGE_RPCS.listBroadcasts, {
          p_limit: 25,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, broadcasts: Array.isArray(data) ? data : [] });
      }

      // ── A5 support-ticket agent queue ───────────────────────────────────────
      // The queue + claim/assign/transition/reply/link surface for support+.
      // Each mutation forwards the SERVER-VERIFIED actor (callingUser.id) to a
      // SECURITY DEFINER RPC that re-checks the support role AND writes its OWN
      // audit row where material (claim / status / link). The lifecycle email is
      // sent here via notifyTargetEmail (service-role-resolved, soft-fail).

      // List the ticket pool (support+), filter by status. Masked sender email.
      case "list_ticket_pool": {
        const filter = typeof status === "string" && status ? status : null;
        const { data, error } = await userClient.rpc("list_ticket_pool", {
          p_status: filter, p_limit: 100,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, tickets: data || [] });
      }

      // Read the full thread of a ticket (support+ sees ALL events including
      // internal notes). We call the RPC as the verified support agent via a
      // user-scoped client so its current_user_is_support_or_higher() resolves.
      case "list_ticket_thread": {
        if (typeof ticketId !== "string" || !ticketId) {
          return json({ error: "A ticketId is required" }, 400);
        }
        const { data, error } = await userClient.rpc("list_ticket_thread", { p_id: ticketId });
        if (error) return adminFail(error, 500);
        const events = await threadWithPictures(userClient, adminClient.storage, ticketId, data, (m) => logError("admin-actions", callingUser.id, m));
        return json({ success: true, events });
      }

      // Claim a ticket — assign to the calling agent. Audited in the RPC.
      case "claim_ticket": {
        if (typeof ticketId !== "string" || !ticketId) {
          return json({ error: "A ticketId is required" }, 400);
        }
        const { data, error } = await adminClient.rpc("claim_ticket", {
          p_actor: callingUser.id, p_id: ticketId,
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // Transition status — audited in the RPC. Fires the lifecycle email to the
      // ticket owner on the notable transitions (assigned/waiting/resolved/etc).
      case "set_ticket_status": {
        if (typeof ticketId !== "string" || !ticketId) {
          return json({ error: "A ticketId is required" }, 400);
        }
        if (typeof status !== "string" || !status) {
          return json({ error: "A status is required" }, 400);
        }
        const { data, error } = await adminClient.rpc("set_ticket_status", {
          p_actor: callingUser.id, p_id: ticketId, p_status: status, p_reason: auditReason,
        });
        if (error) return adminFail(error, 500);
        // Resolve the ticket owner to notify them of the lifecycle change.
        let notified = false;
        const NOTIFY_STATES: Record<string, string> = {
          assigned: "Support is now looking at your ticket.",
          waiting_on_user: "Support needs more information from you.",
          resolved: "Your ticket is resolved.",
          closed: "Your ticket has been closed.",
          reopened: "Your ticket has been reopened.",
        };
        // A state that stands already is not mailed again (`previous` is the one before).
        if (NOTIFY_STATES[status] && firstRecord(data).previous !== status) {
          const { data: ticketRow } = await adminClient
            .from("support_messages").select("user_id, ticket_number").eq("id", ticketId).single();
          const ownerId = ticketRow?.user_id;
          if (ownerId) {
            notified = await notifyTargetEmail(
              ownerId,
              `Update on your support ticket ${ticketRow?.ticket_number ?? ""}`,
              `${NOTIFY_STATES[status]}${auditReason ? `\n\nNote: ${auditReason}` : ""}\n\n` +
              TICKET_FOOT(),
            );
          }
        }
        return json({ success: true, notified, ...(data || {}) });
      }

      // Post a reply — agent may post a user-visible reply OR an internal note.
      // An internal note is NEVER visible to the ticket owner (enforced in the
      // RPC + RLS). On a user-visible reply we notify the owner by email.
      case "post_ticket_reply": {
        if (typeof ticketId !== "string" || !ticketId) {
          return json({ error: "A ticketId is required" }, 400);
        }
        if (typeof replyBody !== "string" || !replyBody.trim()) {
          return json({ error: "A reply body is required" }, 400);
        }
        const vis = visibility === "internal" ? "internal" : "user";
        const { data, error } = await adminClient.rpc("post_ticket_reply", {
          p_actor: callingUser.id, p_id: ticketId, p_body: replyBody.trim(), p_visibility: vis,
        });
        if (error) return adminFail(error, 500);
        let notified = false;
        if (vis === "user") {
          const { data: ticketRow } = await adminClient
            .from("support_messages").select("user_id, ticket_number").eq("id", ticketId).single();
          const ownerId = ticketRow?.user_id;
          if (ownerId) {
            notified = await notifyTargetEmail(
              ownerId,
              `New reply on your support ticket ${ticketRow?.ticket_number ?? ""}`,
              `Support replied to your ticket.\n\n${TICKET_FOOT()}`,
            );
          }
        }
        return json({ success: true, notified, ...(data || {}) });
      }

      // Link an FAQ article to a ticket when answering (support+). Audited.
      case "link_ticket_faq": {
        if (typeof ticketId !== "string" || !ticketId) {
          return json({ error: "A ticketId is required" }, 400);
        }
        if (typeof faq !== "string" || !faq.trim()) {
          return json({ error: "An FAQ slug is required" }, 400);
        }
        const { data, error } = await adminClient.rpc("link_ticket_faq", {
          p_actor: callingUser.id, p_id: ticketId, p_faq: faq.trim(),
        });
        if (error) return adminFail(error, 500);
        return json({ success: true, ...(data || {}) });
      }

      // ── Surveyor provisioning (159, §5) — the concierge path that replaces manual
      // SQL, LIVE ON DEPLOY (moves no money, needs no Stripe price). Highest-role,
      // audited, target by user id. grant/revoke go through the 159 service RPCs.
      case "grant_surveyor": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        const { error: gErr } = await adminClient.rpc("grant_surveyor_entitlement", {
          p_user: userId, p_source: "grant", p_subscription_id: null, p_customer_id: null,
        });
        if (gErr) return adminFail(gErr, 500);
        await writeAudit({
          action: "grant_surveyor",
          targetUserId: userId, targetType: "surveyor_entitlement", targetId: String(userId),
          after: { status: "active", source: "grant", twoKey: true, amrAgeS: twoKeyAmrAgeS },
          destructive: false, reversible: true,
        });
        return json({ success: true });
      }

      case "revoke_surveyor": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        if (!userId) return json({ error: "Missing userId" }, 400);
        const { data: revoked, error: rErr } = await adminClient.rpc("revoke_surveyor_entitlement", {
          p_user: userId, p_reason: auditReason,
        });
        if (rErr) return adminFail(rErr, 500);
        await writeAudit({
          action: "revoke_surveyor",
          targetUserId: userId, targetType: "surveyor_entitlement", targetId: String(userId),
          after: { status: "revoked", twoKey: true, amrAgeS: twoKeyAmrAgeS },
          destructive: true, reversible: true,
        });
        return json({ success: true, revoked: Boolean(revoked) });
      }

      // ── Money-spine backfill (156/157 money_events, DESIGN_MONEY_WAVE §2/§11) ──
      // One-time, highest-role, audited. Pages Stripe's historical checkout
      // sessions + invoices and upserts money_events rows through the SAME
      // event_key shield the webhook uses, so it is IDEMPOTENT — safe to re-run and
      // safe to overlap live webhook writes (a row the webhook already wrote is a
      // no-op here). Moves NO money, so it is live-on-deploy (no Stripe price
      // needed) but does need the Stripe SECRET key to READ history.
      case "backfill_money_events": {
        if (!isHighest) return json({ error: "Insufficient privileges" }, 403);
        const secretKey = Deno.env.get("STRIPE_SECRET_KEY") || "";
        if (!secretKey && !deps.stripeClient) {
          return json({ error: "Stripe is not configured" }, 400);
        }
        const stripe: MoneyBackfillStripe = deps.stripeClient
          ?? (new Stripe(secretKey, { apiVersion: "2023-10-16" }) as unknown as MoneyBackfillStripe);

        let sessionsProcessed = 0, invoicesProcessed = 0, rowsUpserted = 0;
        const upsertRow = async (row: Record<string, unknown>) => {
          const { error: upErr } = await adminClient
            .from("money_events")
            .upsert(row, { onConflict: "event_key", ignoreDuplicates: true });
          if (upErr) console.warn("[admin-actions] backfill upsert failed:", upErr.message);
          else rowsUpserted += 1;
        };
        // Resolve a Stripe customer → our user id (cached; invoice rows have no
        // metadata.supabase_user_id, so the renewal row's owner comes from here —
        // without it a renewal row would be invisible to the owner-SELECT policy).
        const userForCustomer = new Map<string, string | null>();
        const resolveUser = async (customerId: string | null): Promise<string | null> => {
          if (!customerId) return null;
          if (userForCustomer.has(customerId)) return userForCustomer.get(customerId) ?? null;
          const { data: prof } = await adminClient
            .from("profiles").select("id").eq("stripe_customer_id", customerId).maybeSingle();
          const uid = (prof?.id as string | null) ?? null;
          userForCustomer.set(customerId, uid);
          return uid;
        };
        const asId = (v: unknown): string | null =>
          typeof v === "string" ? v : (v && typeof v === "object" ? ((v as { id?: string }).id ?? null) : null);

        // Checkout sessions — one-time products + subscription starts.
        let sAfter: string | undefined;
        for (let guard = 0; guard < 1000; guard += 1) {
          const page = await stripe.checkout.sessions.list({ limit: 100, ...(sAfter ? { starting_after: sAfter } : {}) });
          const rows = Array.isArray(page?.data) ? page.data : [];
          for (const s of rows) {
            sessionsProcessed += 1;
            const paymentStatus = s.payment_status as string | undefined;
            if (paymentStatus && paymentStatus !== "paid" && paymentStatus !== "no_payment_required") continue;
            const md = (s.metadata as Record<string, string> | undefined) ?? {};
            const product = md.product;
            const credits = parseInt(md.credits || "0", 10);
            let kind: string | null = null;
            if (product === "premium") kind = "subscription_start";
            else if (product === "founder_lifetime") kind = "founder_seat";
            else if (product === "single_dossier") kind = "single_dossier";
            else if (product === "surveyor") kind = "surveyor_start";
            else if (credits > 0) kind = "credit_pack";
            if (!kind) continue;
            const created = typeof s.created === "number" ? new Date(s.created * 1000).toISOString() : new Date().toISOString();
            await upsertRow({
              event_key: `sess:${s.id}`,
              user_id: md.supabase_user_id || null,
              occurred_at: created,
              kind,
              amount_cents: typeof s.amount_total === "number" ? s.amount_total : 0,
              currency: (s.currency as string) || "usd",
              description: MONEY_KIND_DESC[kind] ?? "Purchase",
              stripe_session_id: s.id as string,
              stripe_invoice_id: asId(s.invoice),
              stripe_payment_intent_id: asId(s.payment_intent),
              metadata: { backfilled: true },
            });
          }
          if (!page?.has_more || rows.length === 0) break;
          sAfter = rows[rows.length - 1].id as string;
        }

        // Invoices — subscription RENEWALS (starts come from the session rows above).
        let iAfter: string | undefined;
        for (let guard = 0; guard < 1000; guard += 1) {
          const page = await stripe.invoices.list({ status: "paid", limit: 100, ...(iAfter ? { starting_after: iAfter } : {}) });
          const rows = Array.isArray(page?.data) ? page.data : [];
          for (const inv of rows) {
            invoicesProcessed += 1;
            if (inv.billing_reason !== "subscription_cycle") continue;
            const customerId = asId(inv.customer);
            const created = typeof inv.created === "number" ? new Date(inv.created * 1000).toISOString() : new Date().toISOString();
            await upsertRow({
              event_key: `inv:${inv.id}`,
              user_id: await resolveUser(customerId),
              occurred_at: created,
              kind: "subscription_renewal",
              amount_cents: typeof inv.amount_paid === "number" ? inv.amount_paid : 0,
              currency: (inv.currency as string) || "usd",
              description: MONEY_KIND_DESC.subscription_renewal,
              receipt_url: (inv.hosted_invoice_url as string | null) ?? null,
              stripe_invoice_id: inv.id as string,
              metadata: { backfilled: true, stripe_customer_id: customerId },
            });
          }
          if (!page?.has_more || rows.length === 0) break;
          iAfter = rows[rows.length - 1].id as string;
        }

        await writeAudit({
          action: "backfill_money_events",
          targetType: "money_events",
          after: { sessionsProcessed, invoicesProcessed, rowsUpserted },
          destructive: false,
          reversible: true,
        });
        return json({ success: true, sessionsProcessed, invoicesProcessed, rowsUpserted });
      }

      default:
        return json({ error: `Unknown action: ${action}` }, 400);
    }
  } catch (err) {
    return adminFail(err, 500);
  }
}

// Wrap in a 1-arg lambda so the handler's optional `deps` param doesn't clash with
// std/http's Handler signature (req, connInfo) — `deno check` (check:edge) flags a
// direct `serve(handler)` as a Handler-shape mismatch. The deps default applies.
serve((req) => handleAdminActions(req));
