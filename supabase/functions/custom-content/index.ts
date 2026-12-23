/**
 * Supabase Edge Function: custom-content — THE CUSTOM-CONTENT COMPILER (Surveyor S4,
 * DESIGN_AI_CONTROL_SURFACE §2 stage 4 / DESIGN_CONTENT_PLANE). Natural language →
 * PROPOSED homebrew content entries (institutions / services / resources / stressors /
 * trade goods / factions / deities / traditions), drafted against the account's OWN registry only. It
 * writes NO state — it returns a labelled DRAFT the DM reviews per item and mints through
 * addCustomItem (the existing custom-content verb; no content type = no landing).
 *
 * The CLIENT sends only its manifest version plus retrieval slices. The SERVER owns the
 * generated category/field manifest; posted buckets, fields, or enum values are never
 * trusted. This function runs the SAME spine as interpret-session:
 *   bot guard → JWT auth → account_is_active → has_surveyor_entitlement → THE KILL-SWITCH
 *   (surveyor_stage_enabled('customContent'), fail-closed) → the usage governor → the
 *   credit round-trip (feature 'customContent') → BYOK-or-server key → provider adapter →
 *   THE SCHEMA WALL (customContentCore) → the aiOperationLog audit row → the §3f rider.
 *
 * §2b LAUNCH-WHOLE: ships behind its own kill-switch, instrumented, with an "early access"
 * register until its live metrics mature. SHARED CONSTITUTION (§3) is IMPORTED from the S1
 * analyst core — the constitution binds S4 identically. Handler exported with a DI seam.
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.108.2';
import { botGuard } from '../_shared/requestMeta.ts';
import { logError } from '../_shared/logError.ts';
import { isSessionSuperseded, deviceLabelFromRequest } from '../_shared/sessionGate.ts';
import { getCorsHeaders as sharedCorsHeaders } from '../_shared/cors.ts';
import { scheduleAutoReload } from '../_shared/autoReload.ts';
import { aiIpRateGuard, countedCaller } from '../_shared/rateLimit.ts';
import { runCreditedCall } from '../ai-analyst/creditFlow.ts';
import { resolveProviderKey, isVaultUnavailable } from '../ai-analyst/byok.ts';
import { resolveCapturedModel } from '../ai-analyst/modelResolver.ts';
import {
  buildRetrievalBundle, registerProviderAdapter, routeWorldDataAdapter,
  accountCanary, detectMetaProbe, fnv1a32,
  ANTHROPIC_SUPPORTED_MODELS, ANTHROPIC_RETENTION_CLASS,
} from '../ai-analyst/analystCore.ts';
import type { EnrichmentRider } from '../ai-analyst/analystCore.ts';
import {
  classifyProviderError, classifyProviderThrow, healthFromClass, refusalForClass,
} from '../ai-analyst/providerErrors.ts';
import type { RefusalClass, ProviderErrorClass } from '../ai-analyst/providerErrors.ts';
import { ownKeyAnswered } from '../_shared/ownKeyHealth.ts';
import { isStageEnabled, killSwitchRefusal } from '../_shared/surveyorStage.ts';
import { splitForAnthropic } from '../_shared/anthropicCache.ts';
// THE CONSTRAINED-OUTPUT SEAM (wave L-WIRE): the surface's output schema rides the request
// as a forced tool, so an unregistered bucket or an out-of-enum value stops being something
// the model emits and the wall rejects. The free-text parse stays as the fallback.
import {
  answerTextFromResponse, buildOutputTool, forceOutputTool, thinkingClause,
} from '../_shared/aiOutputTool.ts';
import { newRepairUsage, repairRoundsForTierClass, runWithRepair } from '../_shared/repairLoop.ts';
import { thinkingBudgetForTierClass } from '../ai-analyst/modelResolver.ts';
// THE COACHING BLOCK (wave L-WIRE): the exam's own verdicts, rendered as frozen house
// sentences and shown to the model that sat the exam. Empty for a managed key, an unprobed
// key, or a clean sweep, and the profile arrives on the SAME RPC that decrypted the key.
import { renderCoachingFor } from '../_shared/modelCoaching.ts';
import { cachedInputTokens, countedInputTokens, creditsNotReturned, groundingTooLong, OWN_DAY_FULL, overTokenBudget, sentSliceIds } from '../_shared/promptEfficiency.ts';
import {
  buildContentPrompt, compileCustomContent, contentLogRecord, contentDraftSummary,
  contentRepairViolations, mergeContentCompiled,
} from './customContentCore.ts';
import type { ContentDraft } from './customContentCore.ts';
import { CUSTOM_CONTENT_MANIFEST_VERSION } from '../_shared/customContentManifest.generated.ts';
import { EVENTS as ANALYTICS_EVENTS, EVENTS_REV as ANALYTICS_EVENTS_REV } from '../_shared/analyticsEventsBundle.js';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') || '';
const CANARY_SECRET = Deno.env.get('SURVEYOR_CANARY_SECRET') || '';
const ANTHROPIC_VERSION = '2023-06-01';
// TOKEN EFFICIENCY (aiTaskConfig customContent): routing 'balanced' → sonnet (a schema-walled
// structured compile; the deterministic validator/wall does the judging, so opus is reserved
// for a comparator-demanded deep revise, not the default). Vetoable operator config.
const CONTENT_MODEL = Deno.env.get('ANTHROPIC_CLAUDE_SONNET_4_5_MODEL') || 'claude-sonnet-4-5';
const CONTENT_PROVIDER = 'anthropic';
const CONTENT_FEATURE = 'customContent';
const CONTENT_STAGE = 'customContent';
const CONTENT_TIMEOUT_MS = 90_000;
const CONTENT_SPEND_ESTIMATE_USD = 0.10;             // a multi-entry content compile
const MAX_BODY_BYTES = 256 * 1024;
const MAX_OUTPUT_TOKENS = 3000;                      // aiTaskConfig customContent.maxTokens (ops, not essays)
const SLICE_BUDGET = { maxSlices: 8, maxChars: 3000 }; // aiTaskConfig customContent.sliceBudget
const TOKEN_BUDGET = 14000;                          // aiTaskConfig customContent.tokenBudget (anomaly flag)

function getCorsHeaders(req?: Request) { return sharedCorsHeaders(req, { methods: 'POST, OPTIONS' }); }
function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}

/** Read only the compatibility handshake; all vocabulary authority remains server-side. */
function requestedManifestVersion(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  const direct = record.manifestVersion;
  const legacyEnvelope = record.vocabulary && typeof record.vocabulary === 'object'
    ? (record.vocabulary as Record<string, unknown>).manifestVersion
    : null;
  const value = direct ?? legacyEnvelope;
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function defaultUserClient(authHeader: string) {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } });
}
function defaultAdminClient() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
}

/** The forced output tool (wave L-WIRE). Built ONCE at module scope, because the schema is
 *  byte-stable and the tools array is the first thing in the provider's cacheable prefix:
 *  rebuilding it per request would cost nothing in tokens and everything in cache hits. */
const CONTENT_TOOL = buildOutputTool(
  'customContent',
  'Submit the proposed custom-content entries, each filed into a registered bucket, plus anything the manifest cannot express.',
);
const CONTENT_TOOL_CHOICE = forceOutputTool(CONTENT_TOOL);

async function callAnthropic(apiKey: string, model: string, prompt: string, providerFetch: typeof fetch, signal: AbortSignal, thinkingBudget = 0): Promise<Response> {
  return providerFetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal,
    headers: { 'x-api-key': apiKey, 'anthropic-version': ANTHROPIC_VERSION, 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: MAX_OUTPUT_TOKENS, tools: [CONTENT_TOOL], tool_choice: CONTENT_TOOL_CHOICE, ...thinkingClause(thinkingBudget), messages: [{ role: 'user', content: splitForAnthropic(prompt) }] }),
  });
}

// §3e THE FORGETTING LAW (STRUCTURE): world data routes only to a non-training adapter.
const anthropicAdapter = registerProviderAdapter({
  id: 'anthropic', retentionClass: ANTHROPIC_RETENTION_CLASS, models: ANTHROPIC_SUPPORTED_MODELS,
  call: ({ model, apiKey, prompt, signal, fetchImpl, thinkingBudget }) => callAnthropic(apiKey, model, prompt, fetchImpl ?? fetch, signal, thinkingBudget ?? 0),
});

/** A coverage band (id-free eval): the sourced-entry rate bucketed so no exact ratio leaks. */
function band(x: number): 'none' | 'low' | 'mid' | 'high' | 'full' {
  if (!(x > 0)) return 'none';
  if (x >= 1) return 'full';
  if (x >= 0.75) return 'high';
  if (x >= 0.4) return 'mid';
  return 'low';
}

export async function handleCustomContent(
  req: Request,
  deps: {
    userClient?: (authHeader: string) => ReturnType<typeof createClient>;
    adminClient?: () => ReturnType<typeof createClient>;
    anthropicFetch?: typeof fetch;
  } = {},
): Promise<Response> {
  const makeUserClient = deps.userClient ?? defaultUserClient;
  const makeAdminClient = deps.adminClient ?? defaultAdminClient;
  const providerFetch = deps.anthropicFetch ?? fetch;
  const cors = getCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);

  const guard = botGuard(req, 'custom-content');
  if (guard.reject) return guard.reject;

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Missing authorization' }, 401, cors);

    const supabaseUser = makeUserClient(authHeader);
    const supabaseAdmin = makeAdminClient();
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) return json({ error: 'Unauthorized' }, 401, cors);
    // SINGLE-SESSION GATE (§7.2, M-9 census upgrade): instant 401 eviction where AI money
    // burns — a superseded device is rejected at the request layer, before any spend.
    if (await isSessionSuperseded(supabaseAdmin, user.id, authHeader, deviceLabelFromRequest(req))) {
      return json({ error: 'session_superseded' }, 401, cors);
    }

    // Wave-D per-IP AI burst gate (item 2): FAIL-CLOSED on the cross-instance token
    // bucket (migration 156) — 429 over-limit, 503 on a limiter-infra error, never a
    // silent open. Inert in tests / local (no cf-connecting-ip → sentinel IP → no RPC).
    const ipGate = await aiIpRateGuard(supabaseAdmin, countedCaller(req), cors);
    if (ipGate) return ipGate;

    const { data: isActive, error: activeErr } = await supabaseAdmin.rpc('account_is_active', { p_uid: user.id });
    if (activeErr) logError('custom-content', user.id, `account_is_active errored: ${activeErr.message}`);
    if (isActive !== true) return json({ error: 'Account is not active' }, 403, cors);

    const { data: entitled, error: entErr } = await supabaseUser.rpc('has_surveyor_entitlement');
    if (entErr) logError('custom-content', user.id, `has_surveyor_entitlement errored: ${entErr.message}`, { stage: 'entitlement' });
    if (entitled !== true) return json({ error: 'Custom content authoring is part of the Surveyor plan. You can still add homebrew content by hand in the Compendium.' }, 403, cors);

    // THE KILL-SWITCH (§2b): fail-closed — a disabled OR unreachable stage refuses
    // gracefully, naming the switch, and spends nothing.
    const { data: stageData, error: stageErr } = await supabaseAdmin.rpc('surveyor_stage_enabled', { p_stage: CONTENT_STAGE });
    if (stageErr) logError('custom-content', user.id, `surveyor_stage_enabled errored: ${stageErr.message}`, { stage: 'kill-switch' });
    if (!isStageEnabled(stageData)) {
      const refusal = killSwitchRefusal(CONTENT_STAGE);
      return json({ error: refusal.message, refused: true, refusalClass: refusal.refusalClass, doors: refusal.doors, stage: refusal.stage }, 503, cors);
    }

    const raw = await req.text().catch(() => '');
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ error: 'too_large' }, 413, cors);
    let body: any = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { return json({ error: 'invalid_json' }, 400, cors); }
    if (groundingTooLong(body)) return json({ error: 'too_large' }, 413, cors);
    const intent = typeof body?.intent === 'string' ? body.intent : '';
    if (!intent.trim()) return json({ error: 'Missing content request' }, 400, cors);
    const anchorLabel = typeof body?.anchorLabel === 'string' ? body.anchorLabel : '';
    const manifestVersion = requestedManifestVersion(body);
    if (manifestVersion && manifestVersion !== CUSTOM_CONTENT_MANIFEST_VERSION) {
      return json({
        error: 'custom_content_manifest_stale',
        expectedManifestVersion: CUSTOM_CONTENT_MANIFEST_VERSION,
      }, 409, cors);
    }
    const clientDescriptor = {
      manifestVersion: manifestVersion || CUSTOM_CONTENT_MANIFEST_VERSION,
    };
    const bundle = buildRetrievalBundle(body?.slices);

    const canary = accountCanary(user.id, CANARY_SECRET);
    const metaProbe = detectMetaProbe(intent);

    const providerKey = await resolveProviderKey(
      supabaseAdmin, user.id, CONTENT_PROVIDER, ANTHROPIC_API_KEY,
      (note) => logError('custom-content', user.id, note, { stage: 'byok' }),
      supabaseUser,
    );
    // FAIL CLOSED (owner ruling 2026-07-30): a vault error for a user who HAS (or may
    // have) a key of their own is a typed, retryable refusal — never a silent hop onto the
    // house key. This returns BEFORE the credit flow is constructed, so no reservation is
    // taken, no spend happens, and there is nothing to release or refund.
    if (isVaultUnavailable(providerKey)) {
      return json({ error: providerKey.message, code: providerKey.code, retryable: providerKey.retryable }, providerKey.status, cors);
    }

    let capturedSpendId: string | null = null;
    let capturedPrompt = '';
    let capturedAnswerText = '';
    let capturedDraft: ContentDraft = { entries: [], unsupported: [] };
    let capturedMusings: Array<{ text: string }> = [];
    let capturedRider: EnrichmentRider | null = null;
    let capturedRefused = false;
    let ownDayFull = false;                            // the account's own day had no room (migration 247)
    let calledAt = 0;                                  // when the writer was first asked
    let refundFailed = false;                          // the credits were spent and could not be given back
    // THE PER-CALL TOKEN LEDGER (wave L-6). Owned here, mutated by the repair loop, so a
    // provider error on a later round cannot erase an earlier round's tokens from the
    // COGS row below. With zero repair rounds it holds exactly one round's numbers.
    const repairUsage = newRepairUsage();
    let capturedRefusalClass: RefusalClass | null = null;
    let capturedRefusalMessage: string | null = null;
    let capturedRefusalDoors: string[] = [];
    let capturedModelPref: string | null = null;
    let capturedModel = CONTENT_MODEL;
    let capturedWarn = false;
    let fromCache = 0;                                 // of what went in, what the provider's cache held
    let capturedOverBudget = false;                  // §7 token-budget anomaly flag

    const estTokens = (s: string) => Math.max(1, Math.ceil(String(s || '').length / 4));

    const applyProviderError = async (cls: ProviderErrorClass) => {
      // What a provider says of a key is told only of a key of the maker's own; of ours, that the request failed.
      const refusal = refusalForClass(providerKey.byok ? cls : 'other');
      capturedRefusalClass = cls; capturedRefusalMessage = refusal.message; capturedRefusalDoors = refusal.doors;
      const health = healthFromClass(cls);
      if (providerKey.byok && health) {
        try {
          await supabaseAdmin.rpc('surveyor_byok_set_health', { p_user: user.id, p_provider: CONTENT_PROVIDER, p_health: health, p_error_class: cls, p_verified: false });
        } catch (e) { logError('custom-content', user.id, e, { stage: 'health' }); }
      }
    };

    // USER GOVERNORS: the single edge door (fails open on RPC error; the global cap bounds).
    try {
      const { data: pre, error: preErr } = await supabaseAdmin.rpc('surveyor_usage_precheck', { p_user: user.id, p_provider: CONTENT_PROVIDER, p_feature: CONTENT_FEATURE });
      if (preErr) logError('custom-content', user.id, `usage_precheck errored: ${preErr.message}`, { stage: 'governor' });
      const pr = pre as { allowed?: boolean; paused?: boolean; warn?: boolean; breached?: string; model_prefs?: Record<string, unknown> } | null;
      if (pr && pr.allowed === false) {
        const cls: RefusalClass = pr.paused ? 'paused' : 'cap';
        const refusal = refusalForClass(cls, { window: typeof pr.breached === 'string' ? pr.breached : undefined });
        try {
          await supabaseAdmin.rpc('write_ai_operation_log', {
            p_user: user.id, p_feature: CONTENT_FEATURE, p_audience: 'dm',
            p_prompt_hash: fnv1a32(intent), p_answer_hash: null,
            p_retrieval_slice_ids: sentSliceIds(bundle, SLICE_BUDGET.maxSlices), p_retrieval_sources: bundle.sources,
            p_model: CONTENT_MODEL, p_model_version: `anthropic-${ANTHROPIC_VERSION}`, p_provider: CONTENT_PROVIDER,
            p_byok: providerKey.byok, p_citation_coverage: null, p_claim_count: null,
            p_refused: true, p_spend_id: null, p_meta_probe: metaProbe, p_canary: canary, p_refusal_class: refusal.class,
          });
        } catch (e) { logError('custom-content', user.id, e, { stage: 'governor-audit' }); }
        return json({ error: refusal.message, refused: true, refusalClass: refusal.class, doors: refusal.doors, governor: { paused: !!pr.paused, breached: pr.breached ?? null } }, cls === 'paused' ? 403 : 402, cors);
      }
      capturedWarn = pr?.warn === true;
      const mp = pr?.model_prefs;
      capturedModelPref = mp && typeof mp[CONTENT_FEATURE] === 'string' ? String(mp[CONTENT_FEATURE]) : null;
    } catch (e) { logError('custom-content', user.id, e, { stage: 'governor' }); }

    const resolvedModel = resolveCapturedModel({
      byok: providerKey.byok, modelPref: capturedModelPref, surfaceDefault: CONTENT_MODEL,
    });
    capturedModel = resolvedModel.model;
    // THE TIER DIAL (wave L-6): how many validator-fed repair rounds this rung may spend
    // inside the single credited call. Every rung is 0 today, so this is exactly one call.
    const repairRounds = repairRoundsForTierClass(resolvedModel.tierClass);
    // THE SECOND TIER DIAL (wave L-WIRE): the rung's deliberation room. Every rung is 0
    // today, and at 0 thinkingClause contributes NO key, so the request body is
    // byte-identical to the pre-L-WIRE one.
    const thinkingBudget = thinkingBudgetForTierClass(resolvedModel.tierClass);

    const outcome = await runCreditedCall({
      async reserve() {
        const { data, error } = await supabaseAdmin.rpc('reserve_ai_spend', { p_user: user.id, p_estimate: CONTENT_SPEND_ESTIMATE_USD * (repairRounds + 1) });
        if (error) logError('custom-content', user.id, `reserve_ai_spend errored: ${error.message}`, { stage: 'spend-cap' });
        ownDayFull = (data as { reason?: string } | null)?.reason === 'account_day';
        return { allowed: (data as { allowed?: boolean } | null)?.allowed === true, reservationId: (data as { reservation_id?: string | null } | null)?.reservation_id ?? null };
      },
      async rateLimit() {
        const { data, error } = await supabaseAdmin.rpc('consume_ai_generate_rate_limit', { p_user: user.id });
        if (error) { logError('custom-content', user.id, `rate_limit errored: ${error.message}`, { stage: 'rate-limit' }); return { allowed: true }; }
        return { allowed: (data as { allowed?: boolean } | null)?.allowed !== false };
      },
      async spend() {
        const { data, error } = await supabaseUser.rpc('spend_credits', { feature: CONTENT_FEATURE });
        if (error) { logError('custom-content', user.id, `spend_credits errored: ${error.message}`, { stage: 'spend' }); throw new Error('spend_failed'); }
        const res = data as any;
        capturedSpendId = res?.spend_id ?? res?.id ?? null;
        return { ok: !!res?.ok, spendId: capturedSpendId, elevated: !!res?.elevated, balance: res?.balance ?? null, reason: res?.reason ?? null };
      },
      async callModel() {
        calledAt = Date.now();
        capturedPrompt = buildContentPrompt(intent, clientDescriptor, bundle, anchorLabel, canary, SLICE_BUDGET, renderCoachingFor({
          profile: providerKey.probeProfile, probeModel: providerKey.probeModel,
          capturedModel, surface: 'customContent',
        }));
        /** ONE provider round-trip, exactly as this surface has always made it. The outer
         *  signal is the repair loop's round budget; the inner controller is this
         *  surface's own per-call timeout. Both abort the same fetch, so a round can never
         *  outlive either bound, and with zero repair rounds the outer one is armed at the
         *  same instant as the inner one and changes nothing. */
        const draftOnce = async (prompt: string, outer: AbortSignal) => {
          const ac = new AbortController();
          const timer = setTimeout(() => ac.abort(), CONTENT_TIMEOUT_MS);
          const relay = () => ac.abort();
          if (outer.aborted) relay(); else outer.addEventListener('abort', relay, { once: true });
          let resp: Response;
          try {
            const adapter = routeWorldDataAdapter(anthropicAdapter);
            resp = await adapter.call({ model: capturedModel, apiKey: providerKey.key, prompt, signal: ac.signal, fetchImpl: providerFetch, thinkingBudget });
          } catch (fetchErr) {
            await applyProviderError(classifyProviderThrow(fetchErr));
            if (fetchErr instanceof Error && fetchErr.name === 'AbortError') throw new Error(`Anthropic request timed out after ${CONTENT_TIMEOUT_MS}ms`);
            throw fetchErr;
          } finally { clearTimeout(timer); outer.removeEventListener('abort', relay); }
          if (!resp.ok) {
            const bodyText = await resp.text().catch(() => '');
            await applyProviderError(classifyProviderError(resp.status, bodyText.slice(0, 2000)));
            throw new Error(`Anthropic ${resp.status}`);
          }
          const data = await resp.json();
          await ownKeyAnswered(supabaseAdmin, supabaseUser, { userId: user.id, provider: CONTENT_PROVIDER, byok: providerKey.byok }, (note) => logError('custom-content', user.id, note, { stage: 'health' }));
          fromCache += cachedInputTokens(data?.usage);
          const usage = {
            input: countedInputTokens(data?.usage),
            output: typeof data?.usage?.output_tokens === 'number' ? data.usage.output_tokens : null,
          };
          // A provider REFUSAL is not a validation failure: the model declined, and
          // re-prompting it would be both rude and paid. Halt the loop, keep the shape.
          if (data?.stop_reason === 'refusal') { capturedRefused = true; return { answerText: '', halt: true, usage }; }
          // WAVE L-WIRE: the forced tool's input IS the answer, re-serialized so the core's
          // existing parse consumes it unchanged. With no tool_use block this reduces to
          // the pre-L-WIRE expression verbatim, so an unsupporting model degrades exactly
          // as it did before rather than to an empty answer.
          return { answerText: answerTextFromResponse(data).trim(), usage };
        };

        // THE FORMATIVE LOOP (wave L-6) — INSIDE this one credited call. Reserve, spend,
        // refund and release are untouched: the loop only decides how many provider
        // round-trips the single call is worth, and every round reuses the sealed cache
        // prefix, so only the repair tail is new input.
        const loop = await runWithRepair({
          basePrompt: capturedPrompt,
          maxRounds: repairRounds,
          roundTimeoutMs: CONTENT_TIMEOUT_MS,
          deadline: Date.now() + CONTENT_TIMEOUT_MS * (repairRounds + 1),
          usage: repairUsage,
          callModel: ({ prompt, signal }) => draftOnce(prompt, signal),
          parse: (text) => compileCustomContent(text, clientDescriptor),
          validate: (compiled) => contentRepairViolations(compiled.draft),
          merge: ({ accepted, repaired }) => mergeContentCompiled(accepted, repaired),
        });
        const compiled = loop.parsed;
        if (!compiled) return { ok: false, answerText: '' };
        capturedAnswerText = loop.answerText;
        capturedDraft = compiled.draft;
        capturedMusings = compiled.musings;
        capturedRider = compiled.rider;
        const nonEmpty = capturedDraft.entries.length > 0 || capturedDraft.unsupported.length > 0 || capturedMusings.length > 0;
        return { ok: nonEmpty, answerText: capturedAnswerText };
      },
      async refund(spendId, reason, elevated) {
        if (!spendId || elevated) return;
        try { const { error } = await supabaseAdmin.rpc('refund_credits', { spend_ledger_row: spendId, refund_reason: reason }); if (error) { refundFailed = true; logError('custom-content', user.id, error.message, { stage: 'refund', spend_id: spendId }); } }
        catch (e) { refundFailed = true; logError('custom-content', user.id, e, { stage: 'refund', spend_id: spendId }); }
      },
      async release(id) { if (!id) return; try { await supabaseAdmin.rpc('release_ai_spend_reservation', { p_id: id }); } catch (e) { logError('custom-content', user.id, `release failed: ${e instanceof Error ? e.message : String(e)}`, { stage: 'spend-cap' }); } },
      async meter(ok) {
        try {
          // TOKENS ARE SUMMED ACROSS REPAIR ROUNDS (wave L-6): the provider-reported
          // numbers accumulate in repairUsage, and the chars/4 fallback accumulates
          // beside them. The Math.max keeps the pre-wave single-round values exactly:
          // with one round the sum IS the round, and on a throw before any answer the
          // fallback is still the base prompt / empty answer estimate it always was.
          const inTok = repairUsage.inputTokens ?? Math.max(repairUsage.promptEstTokens, estTokens(capturedPrompt));
          const outTok = repairUsage.outputTokens ?? Math.max(repairUsage.answerEstTokens, estTokens(capturedAnswerText));
          // §7 ANOMALY FLAG: a call past its class token budget is flagged (operator-visible on
          // the answer event); estimates stay labelled estimates (tokens_estimated below).
          // The part read from the cache is asked for at every call: the row counts it, the flag does not.
          capturedOverBudget = overTokenBudget(inTok - fromCache + outTok, TOKEN_BUDGET);
          if (capturedOverBudget) logError('custom-content', user.id, `token budget exceeded: ${inTok - fromCache + outTok} > ${TOKEN_BUDGET}`, { stage: 'budget' });
          const costUsd = providerKey.byok ? 0 : Number((((inTok / 1_000_000) * 3) + ((outTok / 1_000_000) * 15)).toFixed(6));
          const { error } = await supabaseAdmin.from('ai_usage_events').insert({
            user_id: user.id, feature: CONTENT_FEATURE, phase: null, provider: CONTENT_PROVIDER,
            model: capturedModel, model_preference: capturedModelPref, input_tokens: inTok, output_tokens: outTok,
            tokens_estimated: repairUsage.inputTokens == null || repairUsage.outputTokens == null,
            estimated_cost_usd: costUsd, ok, fellback: false, duration_ms: Date.now() - calledAt, spend_id: capturedSpendId,
          });
          if (error) logError('custom-content', user.id, `ai_usage_events insert failed: ${error.message}`, { stage: 'metering' });
        } catch (e) { logError('custom-content', user.id, e, { stage: 'metering' }); }
      },
    }, 'custom content compile failed');

    // ── the aiOperationLog audit row (feature 'customContent') ──────────────────────
    try {
      const rec = contentLogRecord({
        prompt: capturedPrompt, bundle, model: capturedModel, modelVersion: `anthropic-${ANTHROPIC_VERSION}`,
        answerText: capturedAnswerText, draft: capturedDraft, metaProbe, canary,
      });
      const { error } = await supabaseAdmin.rpc('write_ai_operation_log', {
        p_user: user.id, p_feature: CONTENT_FEATURE, p_audience: rec.audience,
        p_prompt_hash: rec.prompt_hash, p_answer_hash: outcome.outcome === 'ok' ? rec.answer_hash : null,
        p_retrieval_slice_ids: sentSliceIds(bundle, SLICE_BUDGET.maxSlices), p_retrieval_sources: rec.retrieval_sources,
        p_model: rec.model, p_model_version: rec.model_version, p_provider: CONTENT_PROVIDER,
        p_byok: providerKey.byok, p_citation_coverage: outcome.outcome === 'ok' ? rec.citation_coverage : null,
        p_claim_count: rec.entry_count,
        p_refused: capturedRefused,
        p_spend_id: capturedSpendId,
        p_meta_probe: rec.meta_probe, p_canary: rec.canary, p_refusal_class: capturedRefusalClass,
      });
      if (error) logError('custom-content', user.id, `write_ai_operation_log failed: ${error.message}`, { stage: 'audit' });
    } catch (e) { logError('custom-content', user.id, e, { stage: 'audit' }); }

    // ── §5 answer eval + §3f rider — ID-FREE, category-grade (feature-discriminated) ─
    if (outcome.outcome === 'ok') {
      const s = contentDraftSummary(capturedDraft);
      const sourced = capturedDraft.entries.filter((e) => e.sourced).length;
      try {
        const { error } = await supabaseAdmin.from('analytics_events').insert({
          event: ANALYTICS_EVENTS.AI_STAGE_ANSWER,
          actor_id: null, session_id: null, subject_id: null, consent_tier: 'product', events_rev: ANALYTICS_EVENTS_REV,
          props: {
            feature: CONTENT_FEATURE, stage: CONTENT_STAGE, total: s.total,
            mechanicalCount: s.mechanicalFields, flavorCount: s.flavorFields, unsupportedCount: s.unsupportedCount,
            coverageBand: band(s.total === 0 ? 1 : sourced / s.total),
            byok: providerKey.byok,
            refused: capturedRefused,
            earlyAccess: true,
            overBudget: capturedOverBudget,
          },
          batch_id: crypto.randomUUID(), seq: 0,
        });
        if (error) logError('custom-content', user.id, `custom-content answer event failed: ${error.message}`, { stage: 'eval' });
      } catch (e) { logError('custom-content', user.id, e, { stage: 'eval' }); }
    }
    try {
      const rider = capturedRider as EnrichmentRider | null;
      if (rider) {
        const { error } = await supabaseAdmin.from('analytics_events').insert({
          event: ANALYTICS_EVENTS.AI_STAGE_RIDER,
          actor_id: null, session_id: null, subject_id: null, consent_tier: 'product', events_rev: ANALYTICS_EVENTS_REV,
          props: {
            feature: CONTENT_FEATURE,
            intent: rider.intent,
            themes: rider.themes,
            refusal_reason: rider.refusalReason,
            action_drafted: rider.actionDrafted,
            oov: rider.oov,
            byok: providerKey.byok,
            refused: capturedRefused,
          },
          batch_id: crypto.randomUUID(), seq: 0,
        });
        if (error) logError('custom-content', user.id, `custom-content rider event failed: ${error.message}`, { stage: 'rider' });
      }
    } catch (e) { logError('custom-content', user.id, e, { stage: 'rider' }); }

    switch (outcome.outcome) {
      case 'cap': if (ownDayFull) return json({ error: OWN_DAY_FULL }, 429, cors);
        return json({ error: 'The content compiler is temporarily unavailable (daily capacity reached). No credits were charged.' }, 503, cors);
      case 'rate_limited': return json({ error: "You have reached today's AI limit. Please try again tomorrow. No credits were charged." }, 429, cors);
      case 'insufficient': return json({ error: outcome.reason === 'spend_failed' ? 'Credit spend failed — no credits were charged.' : 'Insufficient credits', balance: outcome.balance }, 402, cors);
      case 'model_failed':
        return json({
          error: refundFailed ? creditsNotReturned(capturedSpendId) : capturedRefused
            ? 'The content compiler declined this request.'
            : (capturedRefusalMessage || 'Compilation failed. Your credits were refunded.'),
          refused: capturedRefused,
          refunded: outcome.refunded && !refundFailed,
          refusalClass: providerKey.byok || !capturedRefusalClass ? capturedRefusalClass : 'other',
          doors: refundFailed ? [] : capturedRefusalDoors,   // the page says "Nothing was charged." beside any door
        }, 502, cors);
      case 'ok':
        scheduleAutoReload(supabaseAdmin, user.id);
        return json({
          draft: capturedDraft,               // { entries:[labelled, wall-cleaned], unsupported:[] }
          musings: capturedMusings,            // §3b the conversation register (uncited, entry-free)
          summary: contentDraftSummary(capturedDraft),
          manifestVersion: CUSTOM_CONTENT_MANIFEST_VERSION,
          audience: 'dm', byok: providerKey.byok, creditsRemaining: outcome.balance, usageWarning: capturedWarn,
          earlyAccess: true,                   // §2b: honest "early access" until live metrics mature
        }, 200, cors);
    }
  } catch (e) {
    logError('custom-content', null, `outer handler error: ${(e as Error).message}`, { stage: 'outer' });
    return json({ error: 'The custom-content request failed. Please try again.' }, 500, cors);
  }
}

serve((req) => handleCustomContent(req));
