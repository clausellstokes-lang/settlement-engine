/**
 * Supabase Edge Function: generate-narrative
 *
 * THE ENHANCEMENT (type 'narrative'). The DM picks one of three choices (_shared/enhancePrice.ts), all of them Claude:
 *   1. the thesis, 2-3 sentences of identity, the voice of all that follows;
 *   2. the refinement parts, rewriting specific prose fields in place, put together in a few calls that go out side by side
 *      (enhancePlan.ts). Each line passes a gate (lineGate.ts); one that fails keeps its simulated text;
 *   3. the last reading, which corrects what contradicts another line or the record.
 *   The server starts from a deep clone of the source settlement and lays the text on top. Its price is worked out from the
 *   settlement's own prompts, told by `type: 'quote'` before the press, and never above what the press says was shown. A run
 *   that succeeded is kept with the settlement as it was sent (settlement_enhancements, migration 271).
 *
 * THE OTHER TWO TYPES ('dailyLife', 'progression') run on the account's stored model preference, as before.
 *
 * Field targets are chosen to match what the UI ACTUALLY RENDERS, not a
 * hypothetical schema. Sources:
 *   - src/components/new/tabs/*Tab.jsx  (render paths)
 *   - src/generators/generateSettlementPipeline.js  (generated fields)
 *
 * Daily life is a separate type: 5 parallel Opus calls (dawn → night).
 *
 * Streaming NDJSON:
 *   { field: 'thesis', value: string }
 *   { field: '<pass-path>', value: <snapshot> }   per pass
 *   { field: '<pass-key>', error: string }        on pass failure
 *   { done: true, result, creditsRemaining, type, enhancement?, kept?, partialFailure?, failedFields? }
 *
 * Who gets the credits back when a run stops short: refundPolicy.ts.
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.108.2';
import { mostPartsMissing, shouldRefundOnFailure } from './refundPolicy.ts';
import { repeatRefusal, requestFingerprint } from './requestFingerprint.ts';
// Deterministic entity-link post-processor: wraps known entity names found in
// refined free-form prose with id-bearing tokens the client tokenizer parses.
// Ids are byte-identical to the client dossier index (parity-tested).
import { wrapEntityRefsInProse } from './entityRefWrapper.ts';
import { scanProseForInvention, collectFullCanon, proseFieldsOf } from './inventionSignal.ts';
// Tier 6.8 — bundled aiGrounding contract. Pre-built by
// `scripts/build-edge-shared.mjs`. Freshness enforced by
// tests/edgeFunctions/aiGroundingBundle.freshness.test.js.
import {
  sanitizeRelationshipMemoryContext,
  summarizeGroundingPayload,
} from '../_shared/aiGroundingBundle.js';
// Tier 0.10 — abuse defense baseline (shared with every edge function).
import { botGuard } from '../_shared/requestMeta.ts';
// One CORS allowlist for every edge function (incl. Cloudflare Pages preview).
import { getCorsHeaders as sharedCorsHeaders } from '../_shared/cors.ts';
import { aiIpRateGuard, checkUserIpRate, countedCaller } from '../_shared/rateLimit.ts';
// Structured error logging for the money/AI path (review B16 observability).
import { logError } from '../_shared/logError.ts';
import { isSessionSuperseded, deviceLabelFromRequest } from '../_shared/sessionGate.ts';
import { scheduleAutoReload } from '../_shared/autoReload.ts';
import { runDetached } from '../_shared/edgeLifetime.ts';

import { safeJsonParse, deepClone, getByPath, applyMutated, isEmptyPayload } from './jsonUtils.ts';
import {
  CHOICE_KEYS, ENHANCE_CHOICES, enhanceChoiceOf, enhanceCredits, FREE_FIRST_CHOICE, maxTokensOf, MOST_CREDITS,
  mostARunCostsMicros, usdOfUse,
} from '../_shared/enhancePrice.ts';
import type { CallKind, EnhanceChoice } from '../_shared/enhancePrice.ts';
import {
  gateOf, groupPrompt, groupTextTokens, planEnhancement, READING_TEXT_TOKENS, readingPrompt, takeCorrections, takePart,
  takeThesis, THESIS_TEXT_TOKENS,
} from './enhancePlan.ts';
import { copyOf, enhancementsStand, keepEnhancement, ownRow } from './keepEnhancement.ts';
import { scrubRegister } from './register.ts';
import { CACHE_BREAKPOINT, buildAnthropicUserContent, stripCacheBreakpoint } from './promptCache.ts';
import {
  stripGuidanceFences, buildThesisPrompt, buildRefinementPrompt, buildProgressionThesisPrompt,
  partsOfAnswer, buildDailyLifePrompt, summarizeSettlement, augmentSummaryWithGrounding, overlayPriorRefinedProse, sanitizeWarMoraleContext,
  sanitizeChronicleContext, preservationBlockFor,
  DAILY_LIFE_FIELDS, PROGRESSION_AFFECTED_FIELDS, REFINEMENT_PASSES,
} from './prompts.ts';
import type { PassContext } from './prompts.ts';
// Re-exported so promptCache.test.ts can keep importing them from ./index.ts.
export { CACHE_BREAKPOINT, buildAnthropicUserContent, stripCacheBreakpoint };

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') || '';
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY') || '';

const DEFAULT_MODEL_PREFERENCE = 'anthropic_claude_opus_4_8';
const MODEL_ALIASES: Record<string, string> = {
  claude_best: 'anthropic_claude_opus_4_8',
  claude_fast: 'anthropic_claude_haiku_4_5',
  chatgpt_best: 'openai_gpt_5_2',
  chatgpt_fast: 'openai_gpt_5_mini',
};

type ModelPreference = string;
type ModelPhase = 'thesis' | 'refinement' | 'dailyLife';
/** What a row of the ledger of use calls a call: the phases above, and the enhancement's last reading. */
type UsePhase = ModelPhase | 'reading';
type Provider = 'anthropic' | 'openai';

type ModelProfile = {
  provider: Provider;
  thesis: string;
  refinement: string;
  dailyLife: string;
  costTier: 'standard' | 'fast';
};

type AiUsageRecord = {
  featureType: string;
  phase: UsePhase;
  provider: Provider;
  model: string;
  modelPreference: ModelPreference;
  maxTokens: number;
  inputChars: number;
  outputChars: number;
  /** Real provider-reported tokens when available, else the len/4 floor. */
  inputTokens: number;
  outputTokens: number;
  /** true when inputTokens/outputTokens are the len/4 estimate, not provider-reported. */
  tokensEstimated: boolean;
  estimatedCostUsd: number;
  durationMs: number;
  ok: boolean;
  /** true when a same-tier peer provider served this call after a provider-down fallback. */
  fellBack: boolean;
};

const MODEL_PROFILES: Record<string, ModelProfile> = {
  anthropic_claude_opus_4_8: {
    provider: 'anthropic',
    thesis: Deno.env.get('ANTHROPIC_CLAUDE_OPUS_4_8_MODEL') || 'claude-opus-4-8',
    refinement: Deno.env.get('ANTHROPIC_CLAUDE_OPUS_4_8_MODEL') || 'claude-opus-4-8',
    dailyLife: Deno.env.get('ANTHROPIC_CLAUDE_OPUS_4_8_MODEL') || 'claude-opus-4-8',
    costTier: 'standard',
  },
  anthropic_claude_sonnet_4_6: {
    provider: 'anthropic',
    thesis: Deno.env.get('ANTHROPIC_CLAUDE_SONNET_4_6_MODEL') || 'claude-sonnet-4-6',
    refinement: Deno.env.get('ANTHROPIC_CLAUDE_SONNET_4_6_MODEL') || 'claude-sonnet-4-6',
    dailyLife: Deno.env.get('ANTHROPIC_CLAUDE_SONNET_4_6_MODEL') || 'claude-sonnet-4-6',
    costTier: 'standard',
  },
  anthropic_claude_haiku_4_5: {
    provider: 'anthropic',
    thesis: Deno.env.get('ANTHROPIC_CLAUDE_HAIKU_4_5_MODEL') || 'claude-haiku-4-5-20251001',
    refinement: Deno.env.get('ANTHROPIC_CLAUDE_HAIKU_4_5_MODEL') || 'claude-haiku-4-5-20251001',
    dailyLife: Deno.env.get('ANTHROPIC_CLAUDE_HAIKU_4_5_MODEL') || 'claude-haiku-4-5-20251001',
    costTier: 'fast',
  },
  openai_gpt_5_2: {
    provider: 'openai',
    thesis: Deno.env.get('OPENAI_GPT_5_2_MODEL') || 'gpt-5.2',
    refinement: Deno.env.get('OPENAI_GPT_5_2_MODEL') || 'gpt-5.2',
    dailyLife: Deno.env.get('OPENAI_GPT_5_2_MODEL') || 'gpt-5.2',
    costTier: 'standard',
  },
  openai_gpt_5_mini: {
    provider: 'openai',
    thesis: Deno.env.get('OPENAI_GPT_5_MINI_MODEL') || 'gpt-5-mini',
    refinement: Deno.env.get('OPENAI_GPT_5_MINI_MODEL') || 'gpt-5-mini',
    dailyLife: Deno.env.get('OPENAI_GPT_5_MINI_MODEL') || 'gpt-5-mini',
    costTier: 'fast',
  },
  openai_gpt_5_nano: {
    provider: 'openai',
    thesis: Deno.env.get('OPENAI_GPT_5_NANO_MODEL') || 'gpt-5-nano',
    refinement: Deno.env.get('OPENAI_GPT_5_NANO_MODEL') || 'gpt-5-nano',
    dailyLife: Deno.env.get('OPENAI_GPT_5_NANO_MODEL') || 'gpt-5-nano',
    costTier: 'fast',
  },
  openai_gpt_4_1: {
    provider: 'openai',
    thesis: Deno.env.get('OPENAI_GPT_4_1_MODEL') || 'gpt-4.1',
    refinement: Deno.env.get('OPENAI_GPT_4_1_MODEL') || 'gpt-4.1',
    dailyLife: Deno.env.get('OPENAI_GPT_4_1_MODEL') || 'gpt-4.1',
    costTier: 'standard',
  },
  openai_gpt_4_1_mini: {
    provider: 'openai',
    thesis: Deno.env.get('OPENAI_GPT_4_1_MINI_MODEL') || 'gpt-4.1-mini',
    refinement: Deno.env.get('OPENAI_GPT_4_1_MINI_MODEL') || 'gpt-4.1-mini',
    dailyLife: Deno.env.get('OPENAI_GPT_4_1_MINI_MODEL') || 'gpt-4.1-mini',
    costTier: 'fast',
  },
};

// An enhancement ('narrative') has no fixed cost: _shared/enhancePrice.ts works it out. Its two rows below stand for
// spend_credits' own schedule, which is unchanged.
//
// CONTRACT_AI_COSTS — mirrored on the client in src/config/pricing.js
// (NEW_AI_COSTS). When you change a number here, change it there too —
// tests/config/pricing.test.js fails loudly on drift.
//
// The reprice from 8/10/12 → 3/4/5 came from the funnel strategy: at
// the old rate even the smallest pack (5 credits / $4.99) wasn't enough
// to try every AI feature once. Buyers couldn't form a habit. The new
// rate is calibrated so the entry-level pack (25 credits / $4.99) lets
// a DM run a full week of campaign prep on a single purchase.
//
// Progression keeps the relative weighting (most expensive) because the
// Opus thesis still sees prior thesis + new state + diff — the input
// context is the actual cost driver, not the output length.
const CREDIT_COSTS: Record<string, number> = {
  narrative:   5,
  dailyLife:   4,
  progression: 6,
  narrative_fast:   2,
  dailyLife_fast:   3,
  progression_fast: 4,
};

const ESTIMATED_AI_PRICES_PER_MTOK: Record<Provider, Record<string, { input: number; output: number }>> = {
  anthropic: {
    opus: { input: 5, output: 25 },
    haiku: { input: 1, output: 5 },
    default: { input: 3, output: 15 },
  },
  openai: {
    mini: { input: 0.4, output: 1.6 },
    default: { input: 2, output: 8 },
  },
};

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(String(text || '').length / 4));
}

function priceBucket(provider: Provider, model: string): { input: number; output: number } {
  const normalized = model.toLowerCase();
  if (provider === 'anthropic') {
    if (normalized.includes('opus')) return ESTIMATED_AI_PRICES_PER_MTOK.anthropic.opus;
    if (normalized.includes('haiku')) return ESTIMATED_AI_PRICES_PER_MTOK.anthropic.haiku;
    return ESTIMATED_AI_PRICES_PER_MTOK.anthropic.default;
  }
  if (normalized.includes('mini')) return ESTIMATED_AI_PRICES_PER_MTOK.openai.mini;
  return ESTIMATED_AI_PRICES_PER_MTOK.openai.default;
}

// Price a token count. `priceOverride` (from the calibrated ai_price_book, keyed
// by resolved profile) wins when supplied; otherwise the substring-bucketed
// ESTIMATED_AI_PRICES_PER_MTOK. Omitting the override reproduces the historical
// estimate byte-for-byte, so behavior is unchanged until the first resync.
function estimateUsd(
  provider: Provider,
  model: string,
  inputTokens: number,
  outputTokens: number,
  priceOverride?: { input: number; output: number },
): number {
  const prices = priceOverride ?? priceBucket(provider, model);
  return Number((((inputTokens / 1_000_000) * prices.input) + ((outputTokens / 1_000_000) * prices.output)).toFixed(6));
}

// Conservative UP-FRONT token budgets per generation type, used ONLY to size the
// pre-run spend RESERVATION (migration 086). A run is multi-call (thesis +
// refinement, plus several dailyLife beats), so we over-estimate on purpose: the
// reservation is reconciled to the REAL COGS once persistAiUsageEvents writes the
// ai_usage_events rows and the reservation is released. Over-estimating only
// makes the cap admit FEWER concurrent runs (fail toward protection); the real
// committed spend is always the source of truth for the actual ceiling.
const RESERVATION_TOKEN_BUDGET: Record<string, { input: number; output: number }> = {
  // An enhancement ('narrative') is not here: it reserves its own worked-out sum.
  dailyLife:   { input: 32_000, output: 12_000 },
  progression: { input: 60_000, output: 16_000 },
};

/**
 * Estimate the worst-case provider COGS (USD) for a whole generation run, to
 * RESERVE against the global spend cap before any model call. Prices the
 * type's conservative token budget at the resolved profile's rate — the
 * calibrated ai_price_book rate when `pricing` is supplied, else the historical
 * substring bucket. Never throws — an unknown type falls back to the progression's budget.
 * @param preference The authoritative resolved model preference.
 * @param type The generation type ('dailyLife' | 'progression').
 * @param pricing Optional loaded pricing config (price book preferred when present).
 */
function estimateRunCostUsd(preference: ModelPreference, type: string, pricing?: PricingConfig): number {
  const profileKey = normalizeModelPreference(preference);
  const profile = MODEL_PROFILES[profileKey] || MODEL_PROFILES[DEFAULT_MODEL_PREFERENCE];
  const budget = RESERVATION_TOKEN_BUDGET[type] || RESERVATION_TOKEN_BUDGET.progression;
  const priceOverride = pricing
    ? resolvedPricePerMtok(pricing, profileKey, profile.provider, profile.thesis)
    : undefined;
  return estimateUsd(profile.provider, profile.thesis, budget.input, budget.output, priceOverride);
}

function aggregateAiUsage(records: AiUsageRecord[]) {
  const byPhase: Record<string, { calls: number; estimatedCostUsd: number; durationMs: number; inputTokens: number; outputTokens: number }> = {};
  for (const record of records) {
    if (!byPhase[record.phase]) {
      byPhase[record.phase] = {
        calls: 0,
        estimatedCostUsd: 0,
        durationMs: 0,
        inputTokens: 0,
        outputTokens: 0,
      };
    }
    const bucket = byPhase[record.phase];
    bucket.calls += 1;
    bucket.estimatedCostUsd += record.estimatedCostUsd;
    bucket.durationMs += record.durationMs;
    bucket.inputTokens += record.inputTokens;
    bucket.outputTokens += record.outputTokens;
  }
  return {
    calls: records.length,
    failedCalls: records.filter(record => !record.ok).length,
    fallbackCalls: records.filter(record => record.fellBack).length,
    estimatedProviderCostUsd: Number(records.reduce((sum, record) => sum + record.estimatedCostUsd, 0).toFixed(6)),
    inputTokens: records.reduce((sum, record) => sum + record.inputTokens, 0),
    outputTokens: records.reduce((sum, record) => sum + record.outputTokens, 0),
    durationMs: records.reduce((sum, record) => sum + record.durationMs, 0),
    byPhase: Object.fromEntries(Object.entries(byPhase).map(([phase, value]) => [phase, {
      ...value,
      estimatedCostUsd: Number(value.estimatedCostUsd.toFixed(6)),
    }])),
  };
}

/**
 * Persist the per-call COGS rows into ai_usage_events via the SERVICE-ROLE
 * admin client. Best-effort: a metering write failure must NEVER fail the
 * user's generation (log-and-continue). This replaces the old console-only
 * `ai_usage` log line. Writes one row per provider call so margin can be joined
 * back to the spend row.
 * @param admin Service-role Supabase client (writes bypass RLS).
 * @param userId Owning user.
 * @param spendId The credit_ledger spend row that paid for this run (or null).
 * @param records The per-call telemetry accumulated during the stream.
 */
async function persistAiUsageEvents(
  admin: any,
  userId: string,
  spendId: string | null,
  records: AiUsageRecord[],
): Promise<void> {
  if (!records.length) return;
  try {
    const rows = records.map((r) => ({
      user_id: userId,
      feature: r.featureType,
      phase: r.phase,
      provider: r.provider,
      model: r.model,
      model_preference: r.modelPreference,
      input_tokens: r.inputTokens,
      output_tokens: r.outputTokens,
      tokens_estimated: r.tokensEstimated,
      estimated_cost_usd: r.estimatedCostUsd,
      ok: r.ok,
      fellback: r.fellBack,
      duration_ms: r.durationMs,
      spend_id: spendId,
    }));
    const { error } = await admin.from('ai_usage_events').insert(rows);
    if (error) {
      logError('generate-narrative', userId, `ai_usage_events insert failed: ${error.message}`, { stage: 'metering' });
    }
  } catch (e) {
    logError('generate-narrative', userId, e, { stage: 'metering' });
  }
}

function normalizeModelPreference(value: unknown): ModelPreference {
  const raw = typeof value === 'string' ? value : '';
  const key = MODEL_ALIASES[raw] || raw;
  return key in MODEL_PROFILES ? key : DEFAULT_MODEL_PREFERENCE;
}

function spendFeatureFor(type: string, modelPreference: ModelPreference): string {
  const profile = MODEL_PROFILES[normalizeModelPreference(modelPreference)] || MODEL_PROFILES[DEFAULT_MODEL_PREFERENCE];
  return profile.costTier === 'fast' ? `${type}_fast` : type;
}

// ── Config-driven pricing (migration 114) ────────────────────────────────────
// The resync writes two system_config rows the RPC (spend_credits) and the client
// both read: ai_credit_costs (per-profile narrative/dailyLife/progression credit
// prices) and ai_price_book (per-profile provider $/MTok, used to price the COGS
// telemetry). This edge function reads BOTH so the credit charge and the metered
// cost track the operator's calibrated numbers — falling back, byte-for-byte, to
// the historical CREDIT_COSTS / ESTIMATED_AI_PRICES_PER_MTOK maps when a row is
// missing or malformed. Nothing here changes behavior until the first resync.

/** Loaded pricing config for one request (both rows, or nulls on any read miss). */
type PricingConfig = {
  creditCosts: Record<string, { narrative?: unknown; dailyLife?: unknown; progression?: unknown }> | null;
  priceBook: Record<string, { inputPerMtok?: unknown; outputPerMtok?: unknown }> | null;
};

/**
 * Load ai_credit_costs + ai_price_book in ONE query (kept separate from
 * resolveModelPreference's ai_model_preference read so that contract is untouched).
 * Best-effort: any failure yields nulls and the caller falls back to the literal
 * maps. Returns the value->'profiles' map for credit costs and value->'models'
 * map for the price book, so callers index by profile key directly.
 */
async function loadPricingConfig(admin: any): Promise<PricingConfig> {
  try {
    const { data } = await admin
      .from('system_config')
      .select('key, value')
      .in('key', ['ai_credit_costs', 'ai_price_book']);
    let creditCosts: PricingConfig['creditCosts'] = null;
    let priceBook: PricingConfig['priceBook'] = null;
    if (Array.isArray(data)) {
      for (const row of data) {
        if (row?.key === 'ai_credit_costs') {
          const profiles = row.value && typeof row.value === 'object' ? row.value.profiles : null;
          creditCosts = profiles && typeof profiles === 'object' ? profiles : null;
        } else if (row?.key === 'ai_price_book') {
          const models = row.value && typeof row.value === 'object' ? row.value.models : null;
          priceBook = models && typeof models === 'object' ? models : null;
        }
      }
    }
    return { creditCosts, priceBook };
  } catch (_) {
    return { creditCosts: null, priceBook: null };
  }
}

/** Accept a config credit cost only if it is an integer 1..12, else null. */
function validConfigCost(v: unknown): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 12 ? v : null;
}

/**
 * Resolve the credit cost for a profile + BASE feature (narrative/dailyLife/
 * progression — the `_fast` suffix is a spend-feature concern, not a config key).
 * Config int 1..12 wins; otherwise fall back to the EXACT historical CREDIT_COSTS
 * map (which keeps the *_fast split). Never throws.
 */
function resolvedCreditCost(
  config: PricingConfig,
  profileKey: ModelPreference,
  spendFeature: string,
  baseFeature: string,
): number {
  const fromConfig = validConfigCost(config.creditCosts?.[profileKey]?.[baseFeature as 'narrative' | 'dailyLife' | 'progression']);
  if (fromConfig !== null) return fromConfig;
  return CREDIT_COSTS[spendFeature] ?? CREDIT_COSTS[baseFeature];
}

/**
 * Per-MTok prices for a resolved profile, preferring the calibrated price book
 * and falling back to the substring-bucketed ESTIMATED_AI_PRICES_PER_MTOK. The
 * price book stores exactly the 8 profile keys, so a valid entry with finite
 * positive prices short-circuits the legacy bucket lookup.
 */
function resolvedPricePerMtok(
  config: PricingConfig,
  profileKey: ModelPreference,
  provider: Provider,
  model: string,
): { input: number; output: number } {
  const entry = config.priceBook?.[profileKey];
  const input = entry?.inputPerMtok;
  const output = entry?.outputPerMtok;
  if (typeof input === 'number' && Number.isFinite(input) && input > 0 &&
      typeof output === 'number' && Number.isFinite(output) && output > 0) {
    return { input, output };
  }
  return priceBucket(provider, model);
}

/**
 * Resolve the AUTHORITATIVE model preference server-side. The client request
 * body is NOT trusted for selection — a crafted request could otherwise pick
 * any model regardless of the saved preference. Resolution order:
 *   1. forced_override (system_config ai_model_preference) — operator kill-switch
 *   2. profiles.model_preference (read from the DB, not the body)
 *   3. global_default (system_config)
 *   4. DEFAULT_MODEL_PREFERENCE
 * Every step is run through normalizeModelPreference so an invalid/dropped key
 * degrades safely to the default rather than throwing.
 * @param admin Service-role client (reads bypass RLS for the config + profile).
 * @param userId The authenticated user's id.
 */
async function resolveModelPreference(admin: any, userId: string): Promise<ModelPreference> {
  let globalDefault: string | null = null;
  let forcedOverride: string | null = null;
  let userPref: string | null = null;

  try {
    const { data: cfg } = await admin
      .from('system_config')
      .select('value')
      .eq('key', 'ai_model_preference')
      .maybeSingle();
    const v = cfg?.value;
    if (v && typeof v === 'object') {
      globalDefault = typeof v.global_default === 'string' ? v.global_default : null;
      forcedOverride = typeof v.forced_override === 'string' ? v.forced_override : null;
    }
  } catch (_) { /* config read failure → fall through to defaults */ }

  // A forced override short-circuits everything (kill-switch / deprecation).
  if (forcedOverride && normalizeModelPreference(forcedOverride) === forcedOverride) {
    return forcedOverride;
  }

  try {
    const { data: profile } = await admin
      .from('profiles')
      .select('model_preference')
      .eq('id', userId)
      .maybeSingle();
    userPref = typeof profile?.model_preference === 'string' ? profile.model_preference : null;
  } catch (_) { /* profile read failure → fall through */ }

  if (userPref && userPref in MODEL_PROFILES) return userPref;
  if (globalDefault && globalDefault in MODEL_PROFILES) return globalDefault;
  return DEFAULT_MODEL_PREFERENCE;
}


// ── CORS ────────────────────────────────────────────────────────────────────
// Origin decision is sourced from the shared allowlist (_shared/cors.ts) so
// the Cloudflare Pages preview origin is accepted and the list never drifts
// per-function. This endpoint advertises POST/OPTIONS.

function getCorsHeaders(req?: Request) {
  return sharedCorsHeaders(req, { methods: 'POST, OPTIONS' });
}

// ── AI fetch with retry + bounded concurrency ────────────────────────────────
// The narrative fires many model calls close together (refinement passes,
// daily-life beats). A burst can exceed the provider's rate / concurrency
// limit and return 429 (or 529 "overloaded"). Without a retry the pass throws,
// that section silently falls back to raw, and the dossier shows only the
// thesis — the "Generate Narrative only writes the identity" bug. Retry
// transient throttle/overload responses with backoff (honoring Retry-After).
// A hung provider socket would otherwise block the whole edge invocation until the
// Supabase runtime wall-clock-kills it — AFTER the user was already debited (the
// credit deduction precedes generation). So every provider fetch carries an
// AbortController with a wall-clock budget: a per-attempt cap (a fresh budget per
// retry) bounded by an overall deadline kept below the edge platform limit. On
// timeout the fetch rejects (AbortError/TimeoutError); the per-pass caller already
// falls back to raw section text, so one slow pass can't hang or 500 the batch.
const PER_ATTEMPT_TIMEOUT_MS = 30_000; // single provider fetch
const TOTAL_BUDGET_MS = 55_000;        // whole call across retries (< edge wall-clock)

// THE WHOLE RUN'S OWN DEADLINE, counted from the request's arrival: under the browser's
// ceiling (src/lib/ai.js) and the platform's limit, with room for one retry's wait. When it
// is reached the parts left count as failed and the run ends with its closing line.
const RUN_DEADLINE_MS = 130_000;
/** What a reader is told of a run that did not narrate (src/lib/narrationWords.js holds the page's copy). */
const NOT_NARRATED = 'The settlement was not narrated. Try again.';
/** The credits do not reach (the page says the same of its own, src/store/aiRequestLifecycle.js :: creditsShortWords). */
const creditsShortWords = (cost: number, balance: unknown) => `You need ${cost} ${cost === 1 ? 'credit' : 'credits'} for this. You have ${balance}.`;
/** An enhancement's three stages share the run's time: the parts must end this long before the run does, for the last reading. */
const LAST_READING_MS = 40_000;
/** What is left of the run's time when the last reading must have ended: for its corrections, the row that is kept, and the closing line. */
const CLOSING_MS = 5_000;
const UNAVAILABLE = 'The enhancement is unavailable for now. No credits were charged. Try again later.';
/** The quote's own light limit: asked when the page opens and when the settlement has changed, never per letter typed. */
const QUOTES_AN_HOUR = 120;
// A small line while the run works, so that a long model call is not taken for a dead one.
const STILL_WORKING_MS = 10_000;

// Reject an oversized body up front (mirrors generate-chronicle / ingest-events).
// The cap bounds abuse/DoS, NOT the provider token bill: what a run sends is bounded
// by MAX_PROMPT_CHARS, measured on the prompts themselves. 2 MiB holds the largest
// town the site makes, twice over (a progression carries the town and its earlier
// narration: tests/edgeFunctions/aCityIsNarrated.test.js), with years of notes beside. Read req.text() with this
// cap before JSON.parse.
// Exported so the execution tests size their over/under-cap payloads relative to
// the REAL ceiling — the tests can never silently drift from the handler again.
export const MAX_BODY_BYTES = 2048 * 1024;

/**
 * Refinement passes affected by a progression changeType — OWN-property lookup
 * only. changeType is client-supplied: a prototype-chain name ('constructor',
 * 'toString', …) used to resolve an inherited function via bare indexing —
 * truthy, so `|| []` never applied and `.map` threw inside the progression
 * stream (post-spend, pre-model: refunded, but it burned a rate-limit unit and
 * surfaced a raw internal error in a 200 stream). Unknown change types degrade
 * to the designed thesis-only fallback. Exported for the regression test.
 */
export function progressionAffectedKeys(
  changeType: string,
): Array<keyof typeof REFINEMENT_PASSES> {
  return Object.hasOwn(PROGRESSION_AFFECTED_FIELDS, changeType)
    ? PROGRESSION_AFFECTED_FIELDS[changeType]
    : [];
}

// The longest prompt a run may send, in characters; and what a reader is told above it.
export const MAX_PROMPT_CHARS = 120_000;
const TOO_LONG_TO_NARRATE = 'This settlement is too long to narrate. No credits were charged.';

/**
 * The length of the longest prompt this run would send, by building each of them as the run
 * itself does (an enhancement's are measured by its plan). The one thing not known yet is the thesis, which the model writes within its
 * own small limit. A part that cannot be read asks for nothing here, as in the run it fails alone.
 */
function longestPromptChars(run: {
  type: string;
  settlement: any;
  priorNarrative: any;
  changeType: string;
  changeLabel: string;
  pinnedNpcIds: string[];
  summary: Record<string, unknown>;
  dynamicPreservation: string;
  aiGuidance: string;
  relationshipMemory: Record<string, unknown> | null;
  chronicle: Record<string, unknown> | null;
}): number {
  if (run.type === 'dailyLife') {
    return Math.max(...Object.values(DAILY_LIFE_FIELDS).map((cfg) =>
      buildDailyLifePrompt(cfg.instruction, run.summary, run.aiGuidance, run.relationshipMemory, run.chronicle).length));
  }
  const first = buildProgressionThesisPrompt(
    typeof run.priorNarrative?.thesis === 'string' ? run.priorNarrative.thesis : '',
    run.changeLabel, run.summary, run.aiGuidance);
  const passes = progressionAffectedKeys(run.changeType).map((key) => REFINEMENT_PASSES[key]).filter(Boolean);
  const passCtx: PassContext = { pinnedNpcIds: run.pinnedNpcIds };
  return Math.max(first.length, ...passes.map((spec) => {
    try {
      const payload = spec.extract(run.settlement, passCtx);
      if (isEmptyPayload(payload)) return 0;
      const prior = spec.extract(run.priorNarrative, passCtx);
      return buildRefinementPrompt(
        spec.instruction, '', run.summary, payload,
        isEmptyPayload(prior) ? undefined : prior,
        run.changeLabel,
        run.dynamicPreservation, run.aiGuidance,
      ).length;
    } catch { return 0; }
  }));
}

function withTimeout(ms: number): { signal: AbortSignal; cancel: () => void } {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(new DOMException('The narrative did not finish. Try again.', 'TimeoutError')), ms);
  return { signal: ctrl.signal, cancel: () => clearTimeout(id) };
}

/**
 * Combine the per-attempt timeout signal with an optional EXTERNAL signal (the
 * inbound request's — opt2 defense-in-depth). AbortSignal.any fires the combined
 * signal when EITHER aborts, so a client disconnect (the same watchdog-abort that
 * triggers the double-charge bug) also aborts the in-flight model fetch, routing
 * the still-generating case into the existing refund path instead of billing for a
 * run whose stream the client already abandoned. Degrades gracefully: when no
 * external signal is supplied (or AbortSignal.any is unavailable in the runtime),
 * this returns the per-attempt timeout signal alone — byte-identical to before.
 */
function combineSignals(timeoutSignal: AbortSignal, external?: AbortSignal | null): AbortSignal {
  if (!external) return timeoutSignal;
  const anyFn = (AbortSignal as unknown as { any?: (s: AbortSignal[]) => AbortSignal }).any;
  if (typeof anyFn === 'function') return anyFn([timeoutSignal, external]);
  return timeoutSignal;
}

/** Wait `ms`, or reject as soon as `signal` stops the run. */
function waitUnlessStopped(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const stop = () => { clearTimeout(id); reject(signal!.reason); };
    const id = setTimeout(() => { signal?.removeEventListener('abort', stop); resolve(); }, ms);
    signal?.addEventListener('abort', stop, { once: true });
  });
}

/** `until`: an enhancement's call thinks before it writes, so it has the time up to its own stage's end, in one attempt or in several. */
async function fetchAiWithRetry(url: string, init: RequestInit, maxRetries = 4, reqSignal?: AbortSignal | null, until?: number): Promise<Response> {
  let deadline = Date.now() + TOTAL_BUDGET_MS;
  if (until !== undefined) deadline = until;
  const perAttempt = until === undefined ? PER_ATTEMPT_TIMEOUT_MS : Infinity;
  // Each attempt gets its OWN controller+timer (a retry must not inherit a spent
  // budget), capped by whatever remains of the overall deadline. The timer is
  // always cleared so a completed fetch never leaks a pending abort. The per-attempt
  // timeout is combined with the inbound request signal (opt2) so a client
  // disconnect aborts the in-flight fetch too — without weakening the timeout.
  const fetchOnce = async (): Promise<Response> => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new DOMException('generation budget exceeded', 'TimeoutError');
    const t = withTimeout(Math.min(perAttempt, remaining));
    try {
      return await fetch(url, { ...init, signal: combineSignals(t.signal, reqSignal) });
    } finally {
      t.cancel();
    }
  };

  let res = await fetchOnce();
  for (
    let attempt = 0;
    !res.ok && attempt < maxRetries && [429, 500, 503, 529].includes(res.status);
    attempt++
  ) {
    const retryAfter = Number(res.headers.get('retry-after'));
    const backoffMs = Number.isFinite(retryAfter) && retryAfter > 0
      ? Math.min(15000, retryAfter * 1000)
      : Math.min(8000, 400 * (2 ** attempt)) + Math.floor(Math.random() * 250);
    try { await res.text(); } catch { /* drain the body so the socket frees */ }
    // Don't start a retry we can't finish within the overall budget.
    if (Date.now() + backoffMs >= deadline) break;
    await waitUnlessStopped(backoffMs, reqSignal);
    res = await fetchOnce();
  }
  return res;
}

// ── Provider abstraction ──────────────────────────────────────────────────
//
// The complete()-style boundary: each provider impl returns a NORMALIZED
// { text, usage } where usage carries REAL provider-reported token counts when
// present (estimated:false) and falls back to a len/4 floor only when the
// provider omits them (estimated:true). Anthropic and OpenAI are EQUAL
// first-class peers here — neither is "primary"; selection happens in callModel.

// What a reasoning model may write unseen, beside the answer (callOpenAI says why).
const REASONING_HEADROOM_TOKENS = 2_000;

type NormalizedUsage = {
  inputTokens: number;
  outputTokens: number;
  /** true when the counts are our len/4 floor, false when provider-reported. */
  estimated: boolean;
};

type CompletionResult = {
  text: string;
  usage: NormalizedUsage;
};

// ── Prompt caching ───────────────────────────────────────────────────────────
// A single narrative run fires 15 calls (1 thesis + 14 refinement passes) and a
// dailyLife run fires 5, EACH re-sending the same multi-thousand-token grounding
// summary + thesis as fresh input. Builders place a CACHE_BREAKPOINT between that
// per-run STABLE prefix (byte-identical across a run's passes) and the per-pass
// VARYING tail. callAnthropic turns the prefix into a cache_control:ephemeral
// content block so passes 2..N read it at ~0.1x input price; callOpenAI strips the
// marker (the Responses API caches identical prefixes automatically). The marker
// is ALWAYS removed before send, so the model receives the exact same text it
// would without caching — the blocks concatenate to the original prompt.
/**
 * Anthropic Messages API impl. Captures real `usage.input_tokens` /
 * `usage.output_tokens` when present; otherwise estimates from char length.
 * @param prompt The full prompt to send as a single user message.
 * @param maxTokens Provider max_tokens budget.
 * @param model Resolved Anthropic model id.
 * @returns Normalized { text, usage }.
 */
async function callAnthropic(prompt: string, maxTokens: number, model: string, reqSignal?: AbortSignal | null): Promise<CompletionResult> {
  if (!ANTHROPIC_API_KEY) throw new Error('Anthropic API key is not configured');
  const res = await fetchAiWithRetry('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: buildAnthropicUserContent(prompt) }],
    }),
  }, 4, reqSignal);

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`AI API error: ${res.status} ${errBody.slice(0, 200)}`);
  }

  const json = await res.json();
  const text = (json.content?.[0]?.text || '').trim();
  return { text, usage: normalizeProviderUsage(json?.usage, prompt, text) };
}

// ── The enhancement's own call ──────────────────────────────────────────────
//
// Read on the provider's pages on 2026-12-26 (messages, effort, thinking, stop reasons, pricing): on both models thinking is
// always on and counts in max_tokens; the effort is set with every call; temperature, a thinking budget, a forced tool and a
// begun answer are refused; the text stands in the blocks of type `text`, behind the thinking.

/** The answers that end as they should. Any other end (refusal, max_tokens, a full window) leaves the part unwritten. */
const WHOLE_ANSWER = 'end_turn';

/**
 * One call of an enhancement, under its choice, with one row for the ledger of use whatever comes of it. There is no peer: a
 * call that fails has failed. What was written before a refusal or a cut is paid for, and is counted at the provider's word.
 */
async function callClaude(
  call: { prompt: string; kind: CallKind; textTokens: number; until: number },
  choice: EnhanceChoice,
  usageTelemetry: AiUsageRecord[],
  runSignal: AbortSignal,
): Promise<string> {
  const { model, effort } = ENHANCE_CHOICES[choice];
  const maxTokens = maxTokensOf(choice, call.kind, call.textTokens);
  runSignal.throwIfAborted(); // a run that has stopped asks nobody, and counts no call that did not go out
  const started = Date.now();
  let text = '';
  let ok = false;
  let use: { input: number; cacheWrite: number; cacheRead: number; output: number } | null = null;
  let failure: unknown = null;
  try {
    if (!ANTHROPIC_API_KEY) throw new Error('Anthropic API key is not configured');
    const res = await fetchAiWithRetry('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21' },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        output_config: { effort },
        messages: [{ role: 'user', content: call.prompt }],
      }),
    }, 4, runSignal, call.until);
    if (!res.ok) throw new Error(`AI API error: ${res.status} ${(await res.text()).slice(0, 200)}`);
    const json = await res.json();
    const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
    if (typeof json?.usage?.input_tokens === 'number' && typeof json.usage.output_tokens === 'number') {
      use = {
        input: json.usage.input_tokens, cacheWrite: count(json.usage.cache_creation_input_tokens),
        cacheRead: count(json.usage.cache_read_input_tokens), output: json.usage.output_tokens,
      };
    }
    text = (Array.isArray(json?.content) ? json.content : [])
      .map((b: { type?: string; text?: unknown } | null) => (b?.type === 'text' && typeof b.text === 'string' ? b.text : '')).join('').trim();
    if (json?.stop_reason !== WHOLE_ANSWER) throw new Error(`the answer ended early (${json?.stop_reason ?? 'no reason given'})`);
    if (!text) throw new Error('the answer holds no text');
    ok = true;
    return text;
  } catch (e) {
    failure = e;
    throw e;
  } finally {
    const told = use;
    if (!use) {
      const u = ok ? normalizeProviderUsage(undefined, call.prompt, text) : usageWithoutAnswer(failure, 'anthropic', call.prompt, maxTokens);
      use = { input: u.inputTokens, cacheWrite: 0, cacheRead: 0, output: u.outputTokens };
    }
    usageTelemetry.push({
      featureType: 'narrative',
      phase: call.kind === 'parts' ? 'refinement' : call.kind,
      provider: 'anthropic',
      model,
      modelPreference: `enhance_${choice}`,
      maxTokens,
      inputChars: call.prompt.length,
      outputChars: text.length,
      inputTokens: use.input + use.cacheWrite + use.cacheRead,
      outputTokens: use.output,
      tokensEstimated: told === null,
      estimatedCostUsd: usdOfUse(model, use),
      durationMs: Date.now() - started,
      ok,
      fellBack: false,
    });
  }
}

/**
 * OpenAI Responses API impl. The Responses API reports usage as
 * `usage.input_tokens` / `usage.output_tokens` (same field names as Anthropic,
 * different envelope), so normalizeProviderUsage handles both. Falls back to
 * estimate when usage is absent.
 * @param prompt The full prompt to send as the `input`.
 * @param maxTokens Provider max_output_tokens budget.
 * @param model Resolved OpenAI model id.
 * @returns Normalized { text, usage }.
 */
async function callOpenAI(prompt: string, maxTokens: number, model: string, reqSignal?: AbortSignal | null): Promise<CompletionResult> {
  if (!OPENAI_API_KEY) throw new Error('OpenAI API key is not configured');
  // GPT-5-class reasoning models spend hidden reasoning tokens out of the SAME
  // max_output_tokens budget as the visible answer. These passes are short prose,
  // so we (a) pin reasoning to the minimal effort the Responses API accepts and
  // (b) add headroom to the token budget, so reasoning can't starve the visible
  // output and return status:'incomplete' with an empty output_text (a billed-but-
  // blank run — the money bug finding #2 guards). Non-reasoning models (gpt-4.1)
  // ignore the reasoning field and the extra headroom is harmless slack.
  const res = await fetchAiWithRetry('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      input: stripCacheBreakpoint(prompt),
      max_output_tokens: maxTokens + REASONING_HEADROOM_TOKENS,
      reasoning: { effort: 'low' },
    }),
  }, 4, reqSignal);

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`AI API error: ${res.status} ${errBody.slice(0, 200)}`);
  }

  const json = await res.json();
  const outputText = typeof json.output_text === 'string' ? json.output_text : '';
  let text = outputText.trim();
  if (!text) {
    const content = Array.isArray(json.output)
      ? json.output.flatMap((item: any) => Array.isArray(item?.content) ? item.content : [])
      : [];
    text = content
      .map((item: any) => item?.text || '')
      .filter(Boolean)
      .join('\n')
      .trim();
  }
  // status:'incomplete' means the model stopped without a usable answer — most
  // often reasoning burned the whole budget (incomplete_details.reason ===
  // 'max_output_tokens'). Treat it as a hard failure so the caller routes into
  // the refund path instead of persisting a truncated/blank thesis as success.
  // A truthy `text` from an 'incomplete' run is still partial garbage, so we
  // reject on the status regardless of what leaked out.
  if (json?.status === 'incomplete') {
    const reason = typeof json?.incomplete_details?.reason === 'string'
      ? json.incomplete_details.reason
      : 'unknown';
    // It was written and is paid for: what the provider reports of it goes with the error.
    throw Object.assign(new Error(`OpenAI response incomplete (${reason})`), { usage: normalizeProviderUsage(json?.usage, prompt, text) });
  }
  return { text, usage: normalizeProviderUsage(json?.usage, prompt, text) };
}

/**
 * Normalize a provider `usage` object into { inputTokens, outputTokens,
 * estimated }. Anthropic and OpenAI Responses both use input_tokens /
 * output_tokens; OpenAI Chat-style sometimes uses prompt_tokens /
 * completion_tokens, so accept both spellings. When no usable counts are
 * present, fall back to the len/4 estimate and flag estimated:true.
 * @param usage Raw provider usage object (may be undefined).
 * @param prompt Prompt text, for the estimate floor.
 * @param output Output text, for the estimate floor.
 */
function normalizeProviderUsage(usage: any, prompt: string, output: string): NormalizedUsage {
  // Count cache reads/writes as input VOLUME so prompt caching can't undercount
  // the spend cap (a cached read still costs ~0.1x, a write ~1.25x; we fold both
  // at full input price — conservative, so the cap trips no later than reality).
  const cacheRead = typeof usage?.cache_read_input_tokens === 'number' ? usage.cache_read_input_tokens : 0;
  const cacheWrite = typeof usage?.cache_creation_input_tokens === 'number' ? usage.cache_creation_input_tokens : 0;
  const inRaw = usage?.input_tokens ?? usage?.prompt_tokens;
  const outRaw = usage?.output_tokens ?? usage?.completion_tokens;
  const inNum = typeof inRaw === 'number' && Number.isFinite(inRaw) ? inRaw + cacheRead + cacheWrite : null;
  const outNum = typeof outRaw === 'number' && Number.isFinite(outRaw) ? outRaw : null;
  if (inNum != null && outNum != null) {
    return { inputTokens: inNum, outputTokens: outNum, estimated: false };
  }
  return {
    inputTokens: inNum ?? estimateTokens(prompt),
    outputTokens: outNum ?? estimateTokens(output),
    estimated: true,
  };
}

/** Same-tier peer for provider-down fallback (deliberately a PEER swap, not a
 *  Claude-primary fallback). Maps a preference to its cross-provider sibling at
 *  the matching cost tier. Returns null when there's no sensible peer. */
const PEER_FALLBACK_PREFERENCE: Record<string, string> = {
  anthropic_claude_opus_4_8: 'openai_gpt_5_2',
  anthropic_claude_sonnet_4_6: 'openai_gpt_5_2',
  anthropic_claude_haiku_4_5: 'openai_gpt_5_mini',
  openai_gpt_5_2: 'anthropic_claude_opus_4_8',
  openai_gpt_5_mini: 'anthropic_claude_haiku_4_5',
  openai_gpt_5_nano: 'anthropic_claude_haiku_4_5',
  openai_gpt_4_1: 'anthropic_claude_opus_4_8',
  openai_gpt_4_1_mini: 'anthropic_claude_haiku_4_5',
};

/** Classify an error as "provider down" (network/timeout/5xx/unconfigured) vs.
 *  a content/usage error. Only provider-down errors justify a peer fallback —
 *  we don't want to silently double-bill a bad-prompt error onto the peer. */
function isProviderDownError(e: unknown): boolean {
  const name = (e as any)?.name || '';
  const msg = (e as Error)?.message || '';
  if (name === 'AbortError' || name === 'TimeoutError') return true;
  if (/not configured/i.test(msg)) return true;
  // fetchAiWithRetry surfaces non-ok statuses as "AI API error: <status> …".
  const m = msg.match(/AI API error:\s*(\d{3})/);
  if (m) {
    const status = Number(m[1]);
    return status >= 500 || status === 429;
  }
  // Bare network failures (DNS, connection reset) throw TypeError from fetch.
  if (name === 'TypeError') return true;
  return false;
}

/**
 * What a call that gave no answer is counted at. A provider that reported its use is believed. A call cut short on its
 * way (the reader gone, the time out) may have been written whole: it is counted at the most it can have cost, no more
 * tokens in than its bytes, no more out than it was allowed. One that was refused, or never reached a provider, is
 * counted at the words sent.
 */
function usageWithoutAnswer(err: unknown, provider: Provider, prompt: string, maxTokens: number): NormalizedUsage {
  const e = err as { name?: string; usage?: NormalizedUsage } | null;
  if (e?.usage) return e.usage;
  if (e?.name === 'AbortError' || e?.name === 'TimeoutError') {
    return {
      inputTokens: new TextEncoder().encode(stripCacheBreakpoint(prompt)).length,
      outputTokens: maxTokens + (provider === 'openai' ? REASONING_HEADROOM_TOKENS : 0),
      estimated: true,
    };
  }
  return { inputTokens: estimateTokens(prompt), outputTokens: 0, estimated: true };
}

/** Dispatch a single completion to the provider for `preference`+`phase`. The
 *  optional reqSignal (opt2) is threaded into the provider fetch so a client
 *  disconnect aborts the in-flight model call. */
function dispatch(preference: ModelPreference, phase: ModelPhase, prompt: string, maxTokens: number, reqSignal?: AbortSignal | null): Promise<CompletionResult> {
  const profile = MODEL_PROFILES[preference] || MODEL_PROFILES[DEFAULT_MODEL_PREFERENCE];
  const model = profile[phase];
  return profile.provider === 'openai'
    ? callOpenAI(prompt, maxTokens, model, reqSignal)
    : callAnthropic(prompt, maxTokens, model, reqSignal);
}

/**
 * The normalizing routing wrapper. SELECTS the provider from the resolved
 * preference (a deliberate peer choice), dispatches, and records a usage row.
 * On a PROVIDER-DOWN error (not a content error) it retries ONCE on the
 * same-tier peer provider so a single provider outage doesn't fail the user;
 * the fallback is flagged in the usage record. Returns the prose text.
 * @param usageTelemetry Optional sink the caller drains into ai_usage_events.
 * @param pricing Optional loaded pricing config for COGS telemetry.
 * @param reqSignal Optional inbound-request signal (opt2): a client disconnect
 *   aborts the in-flight model fetch (primary + peer), routing the still-
 *   generating case into the refund path instead of billing an abandoned run.
 */
async function callModel(
  prompt: string,
  maxTokens: number,
  phase: ModelPhase,
  modelPreference: ModelPreference,
  featureType: string,
  usageTelemetry?: AiUsageRecord[],
  pricing?: PricingConfig,
  reqSignal?: AbortSignal | null,
): Promise<string> {
  const record = (preference: ModelPreference, started: number, result: CompletionResult | null, ok: boolean, fellBack: boolean, err?: unknown) => {
    if (!usageTelemetry) return;
    const profileKey = normalizeModelPreference(preference);
    const profile = MODEL_PROFILES[profileKey] || MODEL_PROFILES[DEFAULT_MODEL_PREFERENCE];
    const model = profile[phase];
    const usage = result?.usage ?? usageWithoutAnswer(err, profile.provider, prompt, maxTokens);
    // Price the metered COGS at the calibrated ai_price_book rate for this profile
    // when config is present, else the historical substring bucket (unchanged).
    const priceOverride = pricing
      ? resolvedPricePerMtok(pricing, profileKey, profile.provider, model)
      : undefined;
    usageTelemetry.push({
      featureType,
      phase,
      provider: profile.provider,
      model,
      modelPreference: preference,
      maxTokens,
      inputChars: prompt.length,
      outputChars: result?.text.length ?? 0,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      tokensEstimated: usage.estimated,
      estimatedCostUsd: estimateUsd(profile.provider, model, usage.inputTokens, usage.outputTokens, priceOverride),
      durationMs: Date.now() - started,
      ok,
      fellBack,
    });
  };

  // A run that has stopped asks nobody, and counts no call that did not go out.
  reqSignal?.throwIfAborted();

  // ── Primary: the SELECTED preference (peer, not a default) ──
  const startedPrimary = Date.now();
  try {
    const result = await dispatch(modelPreference, phase, prompt, maxTokens, reqSignal);
    record(modelPreference, startedPrimary, result, true, false);
    return result.text;
  } catch (primaryErr) {
    record(modelPreference, startedPrimary, null, false, false, primaryErr);

    // ── Safety-net peer fallback: ONLY on a provider-down class error ──
    // Never once the run has stopped: the peer serves a reader who is there.
    const peer = PEER_FALLBACK_PREFERENCE[modelPreference];
    if (!peer || reqSignal?.aborted || !isProviderDownError(primaryErr)) throw primaryErr;

    const startedPeer = Date.now();
    try {
      const result = await dispatch(peer, phase, prompt, maxTokens, reqSignal);
      record(peer, startedPeer, result, true, true);
      return result.text;
    } catch (peerErr) {
      record(peer, startedPeer, null, false, true, peerErr);
      // Surface the ORIGINAL error: the user's selected provider is what
      // failed; the peer was a best-effort rescue.
      throw primaryErr;
    }
  }
}


// ── Main handler ────────────────────────────────────────────────────────────

/** Default user-scoped client (anon key + the caller's JWT) — verifies identity
 *  and runs the user-context spend_credits RPC. */
function defaultUserClient(authHeader: string) {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } },
  );
}

/** Default service-role client (the account_is_active gate + the service-role-only
 *  refund_credits RPC). */
function defaultAdminClient() {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
}

/** The calls of an enhancement on this settlement. Throws the reader's sentence where they are too long, or dearer than a spend may be. */
function planOf(settlement: unknown, pinnedNpcIds: string[]) {
  const town = settlement as Record<string, unknown>;
  const plan = planEnhancement({
    settlement: town, summary: augmentSummaryWithGrounding(town, summarizeSettlement(town)), dynamicPreservation: preservationBlockFor(town), pinnedNpcIds,
  });
  if (plan.longestPrompt > MAX_PROMPT_CHARS || CHOICE_KEYS.some((key) => enhanceCredits(key, plan.calls) > MOST_CREDITS)) {
    throw new Error(TOO_LONG_TO_NARRATE);
  }
  return plan;
}

/** The price is above the one that was shown: nothing is charged, and the answer names the new one. */
class PriceChanged extends Error {
  constructor(readonly credits: number) { super(`The price is now ${credits} ${credits === 1 ? 'credit' : 'credits'}.`); }
}

/** As much of a database client as the next question needs. */
type Asks = { rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> };

/** Whether this account's first enhancement is still free. The staff pay nothing anyway, so they are told no; any doubt is a no. */
async function freeFirstStands(userClient: Asks, admin: Asks, userId: string): Promise<boolean> {
  try {
    const { data: staff, error: staffErr } = await userClient.rpc('current_user_is_privileged');
    if (staffErr || staff === true) return false;
    const { data, error } = await admin.rpc('free_narrative_available', { target_user: userId });
    return !error && data === true;
  } catch { return false; }
}

// Exported (not just inlined into serve) so the money/AI trust boundary can be
// EXECUTION-tested: index.test.ts feeds requests with injected supabase stubs and
// asserts an inactive account is REJECTED (fail-closed, never spends), and that a
// generation FAILURE refunds via the captured spend_id (refund_credits called with
// that exact ledger row) and does NOT double-spend. `deps` is the optional
// injection seam (userClient verifies the JWT + spends, adminClient gates +
// refunds); production passes nothing so behavior is identical to the previous
// inline handler.
export async function handleGenerateNarrative(
  req: Request,
  deps: {
    userClient?: (authHeader: string) => ReturnType<typeof createClient>;
    adminClient?: () => ReturnType<typeof createClient>;
    /** The run's own two times, for the execution tests; production passes neither. */
    runDeadlineMs?: number;
    stillWorkingMs?: number;
    /** The wait between two tries at keeping a finished enhancement. */
    keepWaitMs?: number;
  } = {},
): Promise<Response> {
  const runStartedAt = Date.now();
  const makeUserClient = deps.userClient ?? defaultUserClient;
  const makeAdminClient = deps.adminClient ?? defaultAdminClient;
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Tier 0.10 — obvious-bot guard. Generation is credit-gated, but
  // bots still cost the function budget every time they reach the
  // auth check. Rejecting up front keeps Anthropic API budget and
  // postgres connections from churning on scraper traffic.
  const guard = botGuard(req, 'generate-narrative');
  if (guard.reject) return guard.reject;

  const streamHeaders = {
    ...corsHeaders,
    'Content-Type': 'application/x-ndjson',
    'Cache-Control': 'no-cache, no-transform',
    'X-Content-Type-Options': 'nosniff',
  };

  // Hoisted above the try so the outer catch can RELEASE a reservation taken
  // below (086) on a pre-stream throw. The in-stream `finally` release only runs
  // once the streaming Response is returned; a throw between reserve_ai_spend and
  // that return (rate-limit reject, insufficient credits, pre-stream setup error)
  // would otherwise leak the reservation's global-cap headroom for its full TTL —
  // a reachable DoS (a zero-credit account can flood reserve→insufficient_funds
  // and saturate the shared cap). Reaching the catch means the stream never
  // started, so releasing there cannot double-release.
  let reservationId: string | null = null;

  // ── Free-first-narrative claim state (migration 118) ──
  // A first base-narrative run is free: instead of spend_credits we make an atomic
  // server-side claim (claim_free_narrative), tracked on profiles so it is unfarmable
  // and independent of the credit balance. These are hoisted above the try so the
  // OUTER catch (which has no `user` in scope) can RELEASE a claim taken below when a
  // pre-stream throw means the stream never generated. `usedFreeNarrative` gates every
  // release; `freeReleased` latches so we never double-release; `freeNarrativeUserId`
  // carries the id into the outer catch. When usedFreeNarrative is false the paid path
  // is byte-identical.
  let usedFreeNarrative = false;
  let freeReleased = false;
  let freeNarrativeUserId: string | null = null;

  // ── Request idempotency state (migration 119) ──
  // `chargedThisAttempt` is the money-safety crux: TRUE only when THIS attempt
  // actually spent (spend_credits) or free-claimed (claim_free_narrative). Every
  // refund/release path is gated on it, so a DUPLICATE run (which charges/claims
  // NOTHING this attempt) can never refund the PRIOR attempt's charge by failing
  // mid-stream — that would let a user get a refund by timing out then failing a
  // retry. On a duplicate, spendId points at the prior charge (for reference /
  // any downstream target), usedFreeNarrative stays false, and chargedThisAttempt
  // stays false, so refund()/releaseFreeNarrative are no-ops on this attempt.
  let chargedThisAttempt = false;

  try {
    // Authenticate
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Missing authorization header');

    const supabaseUser = makeUserClient(authHeader);
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) throw new Error('Not authenticated');
    // SINGLE-SESSION GATE (§7.2, M-9 census upgrade): reject a superseded device BEFORE any
    // spend or free-narrative claim. supabaseAdmin is created later in this fn, so the gate
    // reads through a throwaway admin client; a superseded session gets a clean 401 Response
    // (not the outer throw).
    if (await isSessionSuperseded(makeAdminClient(), user.id, authHeader, deviceLabelFromRequest(req))) {
      return new Response(JSON.stringify({ error: 'session_superseded' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Parse request — cap the body BEFORE parsing (mirrors generate-chronicle):
    // the credit charged is fixed regardless of input size, so an unbounded
    // settlement payload would only inflate the provider token bill.
    const rawBody = await req.text().catch(() => '');
    // Measure BYTES, not UTF-16 code units — a multi-byte payload (rawBody.length
    // counts code units) would otherwise slip past the intended byte ceiling.
    if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
      return new Response(
        JSON.stringify({ error: TOO_LONG_TO_NARRATE }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
    let parsedBody: any;
    try {
      parsedBody = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      throw new Error('Invalid JSON in request body');
    }
    const {
      type,
      settlement,
      settlementId,
      pinnedNpcIds,
      aiGuidance,
      modelPreference,
      idempotencyKey,
      relationshipMemoryContext,
      chronicleContext,
      warMoraleContext,
      // Progression-only (AI-4b) — ignored for other types.
      changeType,
      changeLabel,
      priorNarrative,
      priorDailyLife,
      // Enhancement-only: the choice, and the price the page showed.
      choice: askedChoice,
      quotedCredits,
    } = parsedBody ?? {};
    if (!type || !['narrative', 'dailyLife', 'progression', 'quote'].includes(type)) {
      throw new Error('Invalid type. Must be "narrative", "dailyLife", or "progression"');
    }
    if (!settlement) throw new Error('Missing settlement data');
    if (type === 'progression') {
      if (typeof changeType !== 'string' || !changeType) {
        throw new Error('Progression requires changeType');
      }
      if (!priorNarrative || typeof priorNarrative !== 'object') {
        throw new Error('Progression requires priorNarrative (cannot evolve a never-narrated settlement)');
      }
    }
    // Avoid unused-var lint: priorDailyLife is reserved for a future daily-life
    // progression pass. We accept it now so the client contract doesn't have
    // to change when that ships.
    void priorDailyLife;

    // Request idempotency key (migration 119). Validate: a non-empty string of
    // reasonable length. Anything else (missing / non-string / oversized) is
    // treated as ABSENT — the handler then FAILS OPEN and behaves exactly as
    // pre-119 (no claim, charge once), so a bad/missing key can never block a
    // legitimate run nor change the charge relative to today.
    const confirmedIdempotencyKey: string | null =
      typeof idempotencyKey === 'string' && idempotencyKey.length > 0 && idempotencyKey.length <= 200
        ? idempotencyKey
        : null;

    // Normalize pinned NPC ids once, so every pass sees the same stable shape.
    const normalizedPinnedNpcIds: string[] = Array.isArray(pinnedNpcIds)
      ? pinnedNpcIds.filter((x: unknown) => x != null).map((x: unknown) => String(x))
      : [];

    // NOTE: `modelPreference` from the request body is NO LONGER trusted for
    // selection — it's resolved server-side below from the DB + system_config.
    // We touch it only to avoid an unused-binding lint and to keep the wire
    // contract back-compatible (the client may still send it; we ignore it).
    void modelPreference;
    const confirmedAiGuidance = typeof aiGuidance === 'string' ? stripGuidanceFences(aiGuidance).trim().slice(0, 4000) : '';
    const confirmedRelationshipMemoryContext = type === 'dailyLife'
      ? sanitizeRelationshipMemoryContext(relationshipMemoryContext)
      : null;
    // §8 M3c — Chronicle grounding for the narrative thesis + daily-life passes.
    const confirmedChronicleContext = (type === 'narrative' || type === 'dailyLife')
      ? sanitizeChronicleContext(chronicleContext)
      : null;

    const supabaseAdmin = makeAdminClient();
    const answer = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    // ── THE QUOTE ── what each choice costs on this settlement. No charge, no model, no claim, nothing counted but itself;
    // it asks nothing of the purchases, so it answers while they are closed.
    if (type === 'quote') {
      const under = await checkUserIpRate(supabaseAdmin, {
        prefix: 'enq', userId: user.id, ip: countedCaller(req), userMax: QUOTES_AN_HOUR, userWindowSeconds: 3600, ipMax: QUOTES_AN_HOUR * 5,
      });
      if (!under) return answer({ error: 'Too many price requests. Try again later.' }, 429);
      const { calls } = planOf(settlement, []);
      return answer({
        ok: true,
        choices: CHOICE_KEYS.map((key) => ({ key, credits: enhanceCredits(key, calls) })),
        free: await freeFirstStands(supabaseUser as unknown as Asks, supabaseAdmin as unknown as Asks, user.id) ? FREE_FIRST_CHOICE : null,
      });
    }

    // ── THE PRICE AT THE PRESS ── worked out again, on the settlement as it was sent, before anything is reserved, counted,
    // claimed or charged. Above what the page showed, nothing happens but this answer; the page asks again with the new price.
    // 0 is a page that showed the first one as free: it holds only while that is true. A press that names no price was shown
    // none, so it is answered the same way.
    const enhancement = type === 'narrative' ? { choice: enhanceChoiceOf(askedChoice), plan: planOf(settlement, normalizedPinnedNpcIds) } : null;
    const enhancePrice = enhancement ? enhanceCredits(enhancement.choice, enhancement.plan.calls) : 0;
    const shownFree = quotedCredits === 0;
    if (enhancement) {
      const freeHolds = shownFree && enhancement.choice === FREE_FIRST_CHOICE && await freeFirstStands(supabaseUser as unknown as Asks, supabaseAdmin as unknown as Asks, user.id);
      if (!freeHolds && !(Number.isInteger(quotedCredits) && quotedCredits >= enhancePrice)) throw new PriceChanged(enhancePrice);
    }

    // Wave-D per-IP AI burst gate (item 2): FAIL-CLOSED on the cross-instance token
    // bucket (migration 156) — 429 over-limit, 503 on a limiter-infra error, never a
    // silent open. Placed after admin resolution but BEFORE any reserve/spend/claim, so
    // an over-limit or infra error leaks no reservation. Inert in tests / local (no
    // cf-connecting-ip → sentinel IP → no RPC). corsHeaders is this fn's CORS var.
    const ipGate = await aiIpRateGuard(supabaseAdmin, countedCaller(req), corsHeaders);
    if (ipGate) return ipGate;

    // Tier 6.8 — augment the bespoke summary with the structured
    // grounding envelope so the AI sees locked entities + user edits.
    // Built here, before anything is reserved, counted or spent: a settlement that
    // cannot be read, or whose prompts are too long, is refused with nothing to give back.
    const baseSummary = augmentSummaryWithGrounding(
      settlement as Record<string, unknown>,
      summarizeSettlement(settlement as Record<string, unknown>),
    );
    let summary: Record<string, unknown> = confirmedRelationshipMemoryContext
      ? { ...baseSummary, relationshipMemory: confirmedRelationshipMemoryContext }
      : baseSummary;
    // P5 war-morale grounding: a compact { resolve/hope/supply/faith/sentiment } digest the
    // client sends ONLY under its warEconomySurfacing flag. Sanitized + fence-stripped here
    // (untrusted input reaching the prompt); it rides the summary as an underscore grounding
    // key (like _lockedEntities), so it reaches BOTH the thesis and daily-life prompts, which
    // both embed the summary. Absent/empty ⇒ no `_warMorale` key ⇒ the prompt is byte-identical.
    const warMorale = sanitizeWarMoraleContext(warMoraleContext);
    if (warMorale) summary = { ...summary, _warMorale: warMorale };
    // Per-call preservation block — adds settlement-specific MUST
    // PRESERVE lines on top of the static PRESERVATION_RULES. Threaded
    // into refinement-pass prompt building below.
    const dynamicPreservation = preservationBlockFor(settlement);

    // THE LONGEST PROMPT OF THE RUN, measured once, on the prompts themselves (an enhancement's by its plan, above).
    const longest = enhancement ? 0 : longestPromptChars({
      type,
      settlement,
      priorNarrative,
      changeType: typeof changeType === 'string' ? changeType : '',
      changeLabel: typeof changeLabel === 'string' ? changeLabel : '',
      pinnedNpcIds: normalizedPinnedNpcIds,
      summary,
      dynamicPreservation,
      aiGuidance: confirmedAiGuidance,
      relationshipMemory: confirmedRelationshipMemoryContext,
      chronicle: confirmedChronicleContext,
    });
    if (longest > MAX_PROMPT_CHARS) throw new Error(TOO_LONG_TO_NARRATE);

    // Idempotent rollback of a claimed free narrative (migration 118). Runs ONLY where
    // the paid path would refund, and only when a free claim is actually held. The
    // `freeReleased` latch makes a second call a no-op; the DB's release RPC is also
    // idempotent (guarded on IS NOT NULL), so this can never resurrect an unheld claim.
    // Best-effort: a release failure is logged for alerting but never fails the stream.
    // Returns whether the claim was given back.
    const releaseFreeNarrative = async (): Promise<boolean> => {
      if (freeReleased || !usedFreeNarrative) return false;
      freeReleased = true;
      try {
        const { error } = await supabaseAdmin.rpc('release_free_narrative', { p_user: user.id });
        if (error) {
          logError('generate-narrative', user.id, error.message, { stage: 'free-release' });
        }
        return !error;
      } catch (e) {
        logError('generate-narrative', user.id, e, { stage: 'free-release' });
        return false;
      }
    };

    // ── Server-authoritative model selection ──
    // Resolve the preference from forced-override → profiles.model_preference →
    // global default → built-in default. The client body is never trusted here.
    // An enhancement asks none of it: its choice names its model, and its price is worked out above.
    const selectedModelPreference = await resolveModelPreference(supabaseAdmin, user.id);
    const resolvedPreferenceKey = normalizeModelPreference(selectedModelPreference);
    const spendFeature = spendFeatureFor(type, selectedModelPreference);
    // Load the calibrated pricing config (ai_credit_costs + ai_price_book). The
    // precheck `cost` and COGS estimates read it; spend_credits (below) re-resolves
    // it in-DB from p_profile. Both fall back to the literal maps on any miss.
    const pricingConfig = await loadPricingConfig(supabaseAdmin);
    // `cost` drives ONLY the pre-spend sufficiency message ("Need N, have M"); the
    // real charge is resolved atomically inside spend_credits. Keep it in lockstep
    // with the RPC's resolution: config int 1..12 for the profile+base feature,
    // else the historical CREDIT_COSTS map (which keeps the *_fast split).
    const cost = enhancement ? enhancePrice : resolvedCreditCost(pricingConfig, resolvedPreferenceKey, spendFeature, type);

    // ── Trust-boundary gate: reject a banned / disabled / soft-deleted account ──
    // Defense-in-depth (review B16 finding #1): spend_credits (migration 057) ALSO
    // rejects a non-active account, so this is a redundant upfront check — but it
    // keeps a locked account from ever reaching the spend path or the model call.
    // FAIL CLOSED: gate on `!== true`. The RPC returns true only for a confirmed-
    // active account; null (RPC error / unexpected shape) or any non-true value is
    // treated as inactive, so a transient failure can never fail OPEN.
    const { data: isActive, error: activeErr } =
      await supabaseAdmin.rpc('account_is_active', { p_uid: user.id });
    if (activeErr) {
      logError('generate-narrative', user.id, `account_is_active errored: ${activeErr.message}`);
    }
    if (isActive !== true) throw new Error('Account is not active');

    // An enhancement is charged by 271's spend and kept in 271's table. Where they do not stand there is no charge and no run,
    // never a run at another price.
    if (enhancement && !(await enhancementsStand(supabaseAdmin))) throw new Error(UNAVAILABLE);
    const keptRow = enhancement ? await ownRow(supabaseAdmin, user.id, settlementId) : null;

    // ── SAFETY 1: hard spend cap — FAIL CLOSED (kill-switch), RACE-SAFE ──
    // Checked BEFORE spend_credits so a capped-out window never debits the user
    // (nothing to refund). reserve_ai_spend holds TWO caps: the site's, the sum of
    // all users' spend, and the account's own day (migration 247). Both apply to
    // EVERYONE, including elevated operators — an unbounded provider bill is the
    // catastrophic failure mode, so even an admin cannot bypass them.
    //
    // We RESERVE (not just read) an estimated cost against the cap: the COGS row
    // is only written in the stream's `finally`, so N concurrent runs that all
    // read the same stale committed total would otherwise all see headroom and
    // collectively blow past the cap (migration 086). reserve_ai_spend instead
    // counts committed COGS + OUTSTANDING reservations atomically, so two
    // concurrent runs can't both pass when the second would cross the cap. The
    // reservation is RELEASED in the stream's `finally` once the real COGS row
    // lands. We BLOCK on the RPC erroring or returning a non-true `allowed` —
    // the opposite default from the per-user limiter, which fails OPEN.
    const spendEstimate = enhancement
      ? mostARunCostsMicros(enhancement.choice, enhancement.plan.calls) / 1_000_000
      : estimateRunCostUsd(selectedModelPreference, type, pricingConfig);
    const { data: capResult, error: capErr } =
      await supabaseAdmin.rpc('reserve_ai_spend', { p_user: user.id, p_estimate: spendEstimate });
    if (capErr) {
      logError('generate-narrative', user.id, `reserve_ai_spend errored: ${capErr.message}`, { stage: 'spend-cap' });
    }
    const capAllowed = (capResult as { allowed?: boolean } | null)?.allowed === true;
    if (!capAllowed) {
      // Graceful degrade: a clean "temporarily unavailable", not a crash. No
      // credits were charged (this is before the spend), so nothing to refund.
      // The account's own day says so in its own words (migration 247).
      if ((capResult as { reason?: string } | null)?.reason === 'account_day') {
        throw new Error('You have reached today’s limit for narration. Try again tomorrow.');
      }
      throw new Error('Narration is unavailable for now. No credits were charged. Try again later.');
    }
    // The reservation id to settle in the `finally` once the real COGS lands, or
    // in the outer catch on a pre-stream throw. Null when the operator kill-switch
    // is off (no reservation held). Assigns the hoisted handler-scope binding.
    reservationId =
      (capResult as { reservation_id?: string | null } | null)?.reservation_id ?? null;

    // The free first enhancement (migration 118) is free at ONE choice, the quick one: the other two are
    // charged from the first. Never dailyLife/progression, never an elevated/privileged operator (they
    // already bypass the spend). Known upfront from the choice; the privilege half is resolved by the
    // precheck below and confirmed by the atomic claim after the rate limit.
    const freeNarrativeEligible = enhancement?.choice === FREE_FIRST_CHOICE;

    // ── SUFFICIENCY PRECHECK: don't burn a rate-limit unit on a doomed spend ──
    // The per-user/day rate limit below INCREMENTS a counter (consume, not peek;
    // there is no decrement RPC). spend_credits runs AFTER it and is the atomic
    // authority on funds. If the user can't afford this run, spend_credits would
    // throw insufficient_funds — but only after the rate-limit unit was already
    // consumed, so a low-balance user retrying erodes their 60/day quota for free.
    //
    // To stop that, do a CHEAP read-only sufficiency check here and reject BEFORE
    // consuming the unit. This is a guard, NOT the authority: spend_credits below
    // still does the race-safe compare-and-decrement (a balance change between
    // this read and the spend is caught there). Elevated/privileged operators
    // never debit credits, so they SKIP this check (their balance is irrelevant).
    // FAIL OPEN on any RPC error: a precheck outage must never block a legitimate
    // user — spend_credits remains the real gate, and a missed precheck only costs
    // the pre-existing (unfixed) behaviour, never a wrongful block.
    let precheckPrivilegedTrue = false;   // used below to gate the free-narrative claim
    {
      const { data: precheckPrivileged, error: privErr } =
        await supabaseUser.rpc('current_user_is_privileged');
      if (privErr) {
        logError('generate-narrative', user.id, `current_user_is_privileged errored: ${privErr.message}`, { stage: 'sufficiency-precheck' });
      } else if (precheckPrivileged === true) {
        precheckPrivilegedTrue = true;
      } else {
        // A free-eligible first narrative (118) does NOT depend on the balance — the
        // atomic claim below covers it — so skip the insufficient-funds reject for it.
        // If the free claim fails (already used) we fall through to the normal spend,
        // whose own insufficient_funds throw remains the authority. This never spares
        // a doomed PAID run: the precheck still fires for dailyLife/progression/fast.
        if (!freeNarrativeEligible) {
          const { data: precheckBalance, error: balErr } =
            await supabaseAdmin.rpc('get_credit_balance', { target_user: user.id });
          if (balErr) {
            logError('generate-narrative', user.id, `get_credit_balance errored: ${balErr.message}`, { stage: 'sufficiency-precheck' });
          } else if (typeof precheckBalance === 'number' && precheckBalance < cost) {
            // Same message shape as the spend_credits insufficient-funds throw below,
            // so the client UI is unchanged — only the rate-limit unit is spared.
            throw new Error(creditsShortWords(cost, precheckBalance));
          }
        }
      }
    }

    // ── SAFETY 2: per-user/day rate limit — FAIL OPEN ──
    // One abusive account can't drain the shared provider pool. A limiter
    // OUTAGE must never block a legitimate paying user (same rationale as
    // migration 035), so an RPC error is treated as allowed. The default limit
    // (60/day) is far above a heavy DM's real usage; elevation isn't known yet
    // (it comes from the spend result below) so the limit applies uniformly.
    {
      const { data: rlResult, error: rlErr } =
        await supabaseAdmin.rpc('consume_ai_generate_rate_limit', { p_user: user.id });
      if (rlErr) {
        // FAIL OPEN: log and proceed. Do not block on a limiter outage.
        logError('generate-narrative', user.id, `consume_ai_generate_rate_limit errored: ${rlErr.message}`, { stage: 'rate-limit' });
      } else if ((rlResult as { allowed?: boolean } | null)?.allowed === false) {
        throw new Error('You have reached today’s limit for narrations. No credits were charged. Try again tomorrow.');
      }
    }

    // ── REQUEST IDEMPOTENCY CLAIM (migrations 119, 213) — the OUTERMOST money gate ──
    // Before the free-narrative claim AND spend_credits, claim the logical request
    // by its key, with the request's fingerprint (type, settlement, guidance: 212).
    // Placed AFTER the reservation + rate limit so those guards still apply, and
    // BEFORE any charge.
    //   • duplicate:false (first attempt): proceed with the existing flow unchanged
    //     (free-narrative claim, else spend_credits), then attach the resulting
    //     spend_id to the claim.
    //   • duplicate:true (a repeat within the TTL): REFUSED before any charge, the
    //     same request (already generating or finished: never a second generation)
    //     and a different request under a used key alike. Nothing is charged,
    //     claimed, generated or refunded; the outer catch releases the reservation.
    // FAIL OPEN: only claim when a valid key is present; a claim RPC error is logged
    // and treated as not-a-duplicate (charge once, as today) — a claim outage must
    // never block a legitimate run.
    let isElevated = false;
    let postSpendBalance = 0;          // canonical post-spend balance for streaming responses
    let spendId: string | null = null;

    // Nothing was charged and nothing will be made of a press, so its key is free for the
    // next one. Best-effort: a key that stays is refused until its time runs out.
    const releaseClaimedKey = async () => {
      if (!confirmedIdempotencyKey) return;
      try {
        const { error: freeErr } = await supabaseAdmin.from('ai_request_claims').delete()
          .eq('user_id', user.id).eq('request_key', confirmedIdempotencyKey).is('spend_id', null);
        if (freeErr) logError('generate-narrative', user.id, freeErr.message, { stage: 'idempotency' });
      } catch (e) { logError('generate-narrative', user.id, e, { stage: 'idempotency' }); }
    };
    if (confirmedIdempotencyKey) {
      const fingerprint = await requestFingerprint(enhancement ? `${type}:${enhancement.choice}` : type, settlement, confirmedAiGuidance);
      const { data: claimData, error: claimErr } =
        await supabaseAdmin.rpc('claim_ai_request', { p_user: user.id, p_key: confirmedIdempotencyKey, p_fingerprint: fingerprint });
      if (claimErr) {
        logError('generate-narrative', user.id, `claim_ai_request errored: ${claimErr.message}`, { stage: 'idempotency' });
      } else if ((claimData as { duplicate?: boolean } | null)?.duplicate === true) {
        const sameRequest = (claimData as { same_request?: boolean } | null)?.same_request === true;
        throw new Error(repeatRefusal(sameRequest));
      }
    }

    // ── Atomic credit spend via the spend_credits RPC (migration 009) ──
    // Tier 9.9 audit plan #3 — the spend uses the RPC as the only path.
    // The legacy read-then-write fallback was dropped after migration
    // 009 was confirmed in production: silent racy direct writes are
    // strictly worse than a loud RPC failure (which the client can
    // retry / the user can ticket support on).
    //
    // The RPC runs SECURITY DEFINER and performs a single compare-and-
    // decrement that is race-safe even under concurrent calls. It
    // returns { ok, balance, spend_id, elevated } on success or
    // { ok: false, reason, balance } on insufficient funds.
    //
    // We capture spend_id so the refund path targets the exact ledger
    // row this spend created — no "find the most recent spend"
    // guesswork and no balance-restoration race with intervening
    // transactions.
    // (A repeat of a claimed key never reaches this point: it is refused above.)

    // ── FREE FIRST NARRATIVE (migration 118): atomic claim in place of the spend ──
    // For a free-eligible, non-privileged base narrative, try to claim the account's
    // one free narrative BEFORE spending. The claim is race-safe (an UPDATE ... WHERE
    // free_narrative_claimed_at IS NULL, returning true only for the caller that flips
    // it) and is placed AFTER the reservation + rate limit so those abuse guards still
    // apply. On a WON claim: nothing is spent, spendId stays null, isElevated stays
    // false, and we skip spend_credits entirely — postSpendBalance is the (unchanged)
    // current balance. On a LOST claim (already used) we fall through to the normal
    // spend path, byte-identical to before. Privileged operators skip this and keep
    // their existing spend bypass.
    let charged = enhancement ? Math.min(enhancePrice, quotedCredits) : cost; // never above what was shown
    if (freeNarrativeEligible && !precheckPrivilegedTrue) {
      const { data: claimed, error: claimErr } =
        await supabaseAdmin.rpc('claim_free_narrative', { p_user: user.id });
      if (claimErr) {
        // FAIL SAFE toward the paid path: a claim outage must never grant a free run
        // it couldn't record (that would be farmable). Log and fall through to spend.
        logError('generate-narrative', user.id, `claim_free_narrative errored: ${claimErr.message}`, { stage: 'free-claim' });
      } else if (claimed === true) {
        usedFreeNarrative = true;
        freeNarrativeUserId = user.id;
        charged = 0;
        // A free claim was made THIS attempt — arm the refund/release gating so a
        // mid-stream failure releases it (migration 119 money-safety crux).
        chargedThisAttempt = true;
        // Balance is unchanged (nothing spent) — read it for the streamed
        // creditsRemaining. Best-effort: a read miss just surfaces 0, and no money
        // moved regardless.
        const { data: freeBalance, error: freeBalErr } =
          await supabaseAdmin.rpc('get_credit_balance', { target_user: user.id });
        if (freeBalErr) {
          logError('generate-narrative', user.id, `get_credit_balance errored: ${freeBalErr.message}`, { stage: 'free-claim' });
        }
        postSpendBalance = typeof freeBalance === 'number' ? freeBalance : 0;
      }
    }

    // Normal atomic spend — SKIPPED for a claimed free narrative (usedFreeNarrative).
    // p_profile lets the RPC (migration 114) resolve the per-model calibrated cost
    // from ai_credit_costs (stripping a trailing '_fast' to get the base feature),
    // falling back to its verbatim 057 CASE block on any miss. The refund path
    // targets spend_id, so it always restores whatever was actually charged.
    if (!usedFreeNarrative) {
      // Shown as free, and somebody else's press took the free one in between: nothing was charged, and nothing is.
      if (enhancement && charged < enhancePrice) {
        await releaseClaimedKey();
        throw new PriceChanged(enhancePrice);
      }
      const { data: spendResult, error: spendErr } = enhancement
        ? await supabaseUser.rpc('spend_credits_at', { p_feature: 'narrative', p_cost: charged })
        : await supabaseUser.rpc('spend_credits', {
          feature: spendFeature,
          p_profile: resolvedPreferenceKey,
        });

      if (spendErr) {
        // Log the raw RPC message server-side, but throw a GENERIC user-facing
        // error (the outer catch surfaces it to the client) — the raw spend_credits
        // message can carry Postgres function/constraint names (L8 info-disclosure).
        logError('generate-narrative', user.id, `spend_credits RPC errored: ${spendErr.message}`, { stage: 'spend' });
        // PGRST202: the database knows no such function, so 271 has not run.
        if (enhancement && (spendErr as { code?: string }).code === 'PGRST202') throw new Error(UNAVAILABLE);
        throw new Error('Your credits could not be used, and none were charged. Try again.');
      }
      if (!spendResult) {
        throw new Error('Your credits could not be used, and none were charged. Try again.');
      }

      const result = spendResult as {
        ok: boolean; reason?: string; balance: number; spend_id?: string; elevated?: boolean;
      };
      if (!result.ok) {
        // Most common reason: insufficient_funds. Surface the balance so
        // the client UI can show "need N more credits" cleanly.
        await releaseClaimedKey();
        throw new Error(creditsShortWords(cost, result.balance));
      }
      isElevated = Boolean(result.elevated);
      if (isElevated) charged = 0;
      spendId = result.spend_id || null;
      // A spend committed THIS attempt (paid or elevated) — arm the refund gating.
      // Elevated runs set this too; refund() still short-circuits for isElevated,
      // so a true value here never over-refunds an elevated (never-charged) run.
      chargedThisAttempt = true;
      // For elevated users the RPC returns balance=-2 as a sentinel — we
      // surface a friendlier "unlimited" value to the client (Infinity
      // isn't JSON-serializable, so use a high integer).
      postSpendBalance = result.elevated ? 999999 : result.balance;
    }

    // Attach the resolved spend to the idempotency claim (migration 119) so a
    // later duplicate can target the real charge. Runs only on the FIRST attempt
    // (a valid key + NOT a duplicate); spendId may be null for a free/elevated run
    // (attach null — that's fine). Best-effort: an attach failure only means a
    // future duplicate can't see the spend_id (it still dedups the charge), so it
    // must never fail the user's run — log and continue.
    if (confirmedIdempotencyKey) {
      const { error: attachErr } = await supabaseAdmin.rpc('attach_ai_spend_to_claim', {
        p_user: user.id,
        p_key: confirmedIdempotencyKey,
        p_spend_id: spendId,
      });
      if (attachErr) {
        logError('generate-narrative', user.id, `attach_ai_spend_to_claim errored: ${attachErr.message}`, { stage: 'idempotency' });
      }
    }

    // Optional debug spine. The summarizer is exposed for future
    // logging hooks (e.g. "what went into the prompt for save X?")
    // without changing the wire format.
    void summarizeGroundingPayload;
    const usageTelemetry: AiUsageRecord[] = [];
    // opt2 defense-in-depth: the inbound request's abort signal, threaded into every
    // model fetch below so a client disconnect (the same watchdog-abort that triggers
    // the double-charge) aborts the in-flight generation and hits the refund path
    // instead of billing an abandoned run. Undefined-safe: combineSignals ignores a
    // null/absent signal, so behavior is unchanged when the runtime omits req.signal.
    const clientAbortSignal: AbortSignal | null = req.signal ?? null;

    // Streaming NDJSON response
    const encoder = new TextEncoder();
    // The reader has gone: the request's own signal, or the body cancelled. Either one stops the run.
    let bodyCancelled = false;
    const readerGone = () => bodyCancelled || clientAbortSignal?.aborted === true;
    const runStop = new AbortController();
    // The run outlives its reader by its last steps: what it cost is written and its reservation given back.
    let runEnded!: () => void;
    runDetached(new Promise<void>((resolve) => { runEnded = resolve; }), 'generate-narrative');
    const stream = new ReadableStream({
      cancel() {
        bodyCancelled = true;
        runStop.abort();
      },
      async start(controller) {
        // How many CONTENT lines (a field's value, or the final result) the stream accepted. Counted
        // only after the write succeeds: a refund needs nothing delivered.
        let contentDelivered = 0;
        const send = (obj: unknown) => {
          try {
            controller.enqueue(encoder.encode(JSON.stringify(obj) + '\n'));
            const line = obj as { field?: unknown; value?: unknown; done?: unknown } | null;
            if (line && ((line.field !== undefined && line.value !== undefined) || line.done === true)) contentDelivered += 1;
          } catch (_) { /* controller already closed */ }
        };
        // The stream's close is guarded as `send` is: a body the client has already cancelled
        // must not throw into the failure path below.
        const close = () => {
          try { controller.close(); } catch (_) { /* the client already cancelled the body */ }
        };
        // The handler refunds (or releases) at most once per run.
        let refundAttempted = false;
        // Whether that one refund (or release) landed: the only thing the stream ever says.
        let refundLanded = false;

        const refund = async () => {
          // MONEY-SAFETY (migration 119): refund/release ONLY for a charge or free
          // claim made on THIS attempt. On a DUPLICATE run nothing was charged/
          // claimed here (the prior attempt paid), so this is a hard no-op — a
          // mid-stream failure of a regenerated duplicate must NEVER refund the
          // prior attempt's spend_id (which spendId still points at) nor release a
          // free claim it never held. This single guard is the whole crux.
          if (!chargedThisAttempt) return;
          if (isElevated) return;
          if (refundAttempted) return;
          refundAttempted = true;
          // FREE NARRATIVE (migration 118): a claimed free run has no spend to refund —
          // instead RELEASE the claim so the user keeps their free taste. Handled here,
          // under the SAME shouldRefundOnFailure gating as a paid refund, so a run most
          // of which was written does NOT release (refund() isn't
          // called there) — the user got value. Returns BEFORE the no-spend_id error
          // path below so a legitimate free run never logs the "spend path bypassed"
          // line. Idempotent + latched against double-release.
          if (usedFreeNarrative) {
            refundLanded = await releaseFreeNarrative();
            return;
          }
          // Tier 9.9 audit plan #4 — dropped the legacy fallback. The
          // refund_credits RPC writes a NEW grant row that references
          // the originating spend; it's idempotent and safe under
          // concurrent transactions. If the RPC errors, we surface
          // the failure in logs + the stream (rather than falling
          // back to a racy direct write that would either double-
          // credit or silently swallow the refund).
          if (!spendId) {
            console.error('[generate-narrative] refund requested but no spend_id captured — RPC spend path must have been bypassed');
            return;
          }
          // Loud failure. The user got partial value (the spend
          // happened) and the refund didn't land — a support
          // ticket is the right resolution, not a silent racy
          // direct write that could compound the inconsistency. The
          // structured line makes the stuck refund greppable + alertable.
          // The reader is told so however the refund failed, and never in the program's own words.
          const refundDidNotLand = (why: unknown) => {
            logError('generate-narrative', user.id, why, {
              stage: 'refund', spend_id: spendId,
            });
            send({
              refund: 'failed',
              spend_id: spendId,
              reason: 'The refund did not land.',
              supportNote: 'The credits were not refunded automatically. Contact support with this spend_id.',
            });
          };
          try {
            // Refund via the SERVICE-ROLE client: refund_credits is granted only
            // to service_role (migration 033) so a user can't self-refund a
            // SUCCESSFUL spend for free generations. The server reaches this path
            // only on genuine generation failure.
            const { error: refundErr } = await supabaseAdmin.rpc('refund_credits', {
              spend_ledger_row: spendId,
              refund_reason: 'generation failed mid-stream',
            });
            if (refundErr) {
              refundDidNotLand(refundErr.message);
            } else {
              refundLanded = true;
            }
          } catch (refundErr) {
            refundDidNotLand(refundErr);
          }
        };

        // WHAT A STOPPED RUN COSTS: refundPolicy.ts alone decides, by what the server saw. Returns
        // whether the credits (or the free claim) went back on THIS attempt: never true for an elevated
        // account, a duplicate run, or a refund that did not land.
        const settle = async (run: { ended: boolean; made: number; failed: number }): Promise<boolean> => {
          if (shouldRefundOnFailure({ delivered: contentDelivered, readerGone: readerGone(), ...run })) await refund();
          return refundLanded;
        };
        // The text as it stands, carried by the failure line if the run breaks off after some of it was made.
        let textSoFar: unknown = undefined;
        // The run gave its result: nothing that fails afterwards is a run that broke off.
        let resultSent = false;

        // The run stops for the reader's going or for its own deadline, whichever comes first.
        const stopForReader = () => runStop.abort();
        if (clientAbortSignal?.aborted) runStop.abort();
        else clientAbortSignal?.addEventListener('abort', stopForReader, { once: true });
        const runDeadline = setTimeout(
          () => runStop.abort(new DOMException('The run reached its deadline.', 'TimeoutError')),
          Math.max(0, (deps.runDeadlineMs ?? RUN_DEADLINE_MS) - (Date.now() - runStartedAt)),
        );
        const runSignal = runStop.signal;
        const stillWorking = setInterval(() => send({ status: 'working' }), deps.stillWorkingMs ?? STILL_WORKING_MS);

        try {
          // ── DAILY LIFE: 5 parallel Opus paragraphs ────────────────────────
          if (type === 'dailyLife') {
            const entries = Object.entries(DAILY_LIFE_FIELDS);
            send({ status: 'started', type, totalFields: entries.length });
            const results: Record<string, string> = {};
            let firstError: Error | null = null;

            await Promise.all(entries.map(async ([fieldName, cfg]) => {
              try {
                const prompt = buildDailyLifePrompt(cfg.instruction, summary, confirmedAiGuidance, confirmedRelationshipMemoryContext, confirmedChronicleContext);
                const value = await callModel(prompt, cfg.max_tokens, 'dailyLife', selectedModelPreference, type, usageTelemetry, pricingConfig, runSignal);
                // An empty/whitespace beat is a failure, not blank success, so treat
                // it like a thrown provider error:
                // record it and DON'T write blank prose as a completed paragraph.
                if (!value.trim()) throw new Error('Empty daily-life beat');
                results[fieldName] = value;
                textSoFar = results;
                send({ field: fieldName, value });
              } catch (e) {
                if (!firstError) firstError = e as Error;
                logError('generate-narrative', user.id, `field '${fieldName}' failed: ${(e as Error).message}`, { stage: 'stream' });
                send({ field: fieldName, error: 'This section could not be generated.' });
              }
            }));

            if (firstError) {
              // Each paragraph was streamed as it finished, so the run ended with some of
              // its parts made: refundPolicy.ts counts them.
              const made = Object.keys(results).length;
              const refunded = await settle({ ended: true, made, failed: entries.length - made });
              const aiUsage = aggregateAiUsage(usageTelemetry);
              console.warn('[generate-narrative] ai_usage_failed', JSON.stringify(aiUsage));
              logError('generate-narrative', user.id, `narration failed: ${(firstError as Error).message}`, { stage: 'stream' });
              send({ error: 'Narration failed.', refunded, aiUsage, ...(made > 0 ? { result: results } : null) });
            } else {
              const aiUsage = aggregateAiUsage(usageTelemetry);
              console.info('[generate-narrative] ai_usage', JSON.stringify(aiUsage));
              const refunded = await settle({ ended: true, made: entries.length, failed: 0 });
              scheduleAutoReload(supabaseAdmin, user.id);
              send({
                done: true,
                result: results,
                creditsRemaining: postSpendBalance,
                refunded,
                type,
                aiUsage,
              });
              resultSent = true;
            }
            close();
            return;
          }

          // ── PROGRESSION: thesis + subset of refinement passes ─────────────
          if (type === 'progression') {
            const affectedKeys = progressionAffectedKeys(changeType);
            // Filter to passes that actually exist (defensive against future
            // changes to either map).
            const affectedEntries = affectedKeys
              .map((k) => [k, REFINEMENT_PASSES[k]] as const)
              .filter(([, spec]) => !!spec);

            send({
              status: 'started',
              type,
              totalFields: 1 + affectedEntries.length,
              phase: 'thesis',
              changeType,
              changeLabel: typeof changeLabel === 'string' ? changeLabel : '',
            });

            // Phase 1: Opus thesis grounded in prior thesis + changeLabel
            let thesis: string;
            try {
              const priorThesis = typeof priorNarrative?.thesis === 'string' ? priorNarrative.thesis : '';
              thesis = await callModel(
                buildProgressionThesisPrompt(
                  priorThesis,
                  typeof changeLabel === 'string' ? changeLabel : '',
                  summary,
                  confirmedAiGuidance,
                ),
                600,
                'thesis',
                selectedModelPreference,
                type,
                usageTelemetry,
                pricingConfig,
                runSignal,
              );
              // Empty/whitespace thesis = thesis-stage failure (see narrative path):
              // route into the refund path rather than writing aiClone.thesis='' with
              // done:true and billing the full 5-credit progression spend for blank output.
              if (!thesis.trim()) throw new Error('Empty thesis');
            } catch (e) {
              const refunded = await settle({ ended: false, made: 0, failed: 0 });
              const aiUsage = aggregateAiUsage(usageTelemetry);
              console.warn('[generate-narrative] ai_usage_failed', JSON.stringify(aiUsage));
              logError('generate-narrative', user.id, `progression thesis failed: ${(e as Error).message}`, { stage: 'stream' });
              send({ error: refunded ? 'Progression thesis failed. No new credits were charged.' : NOT_NARRATED, refunded, aiUsage });
              close();
              return;
            }

            // Start clone from new settlement, then overlay prior refined prose
            // so non-affected passes keep their text. Affected passes will
            // overwrite the relevant fields with evolved prose.
            const aiClone = deepClone(settlement);
            overlayPriorRefinedProse(aiClone, priorNarrative);
            aiClone.thesis = thesis;
            textSoFar = aiClone;
            send({ field: 'thesis', value: thesis });

            // Phase 2: run affected passes with priorValue threading.
            const passCtx: PassContext = { pinnedNpcIds: normalizedPinnedNpcIds };
            send({ status: 'phase', phase: 'refinements', total: affectedEntries.length });
            const failedFields: string[] = [];
            const succeededFields: string[] = [];
            const skippedFields: string[] = [];

            await Promise.all(affectedEntries.map(async ([key, spec]) => {
              try {
                const payload = spec.extract(settlement, passCtx);
                if (isEmptyPayload(payload)) {
                  skippedFields.push(key);
                  return;
                }
                runSignal.throwIfAborted(); // the deadline or the reader's going: a part left is not begun
                const priorValue = spec.extract(priorNarrative, passCtx);
                const prompt = buildRefinementPrompt(
                  spec.instruction,
                  thesis,
                  summary,
                  payload,
                  isEmptyPayload(priorValue) ? undefined : priorValue,
                  typeof changeLabel === 'string' ? changeLabel : undefined,
                  dynamicPreservation,
                  confirmedAiGuidance,
                );
                const raw = await callModel(prompt, spec.max_tokens, 'refinement', selectedModelPreference, type, usageTelemetry, pricingConfig, runSignal);
                const parsed = safeJsonParse(raw);

                // Silent-shape-mismatch detection (see narrative loop above).
                const beforeSnapshot = spec.snapshotPath.startsWith('__')
                  ? null
                  : JSON.stringify(getByPath(aiClone, spec.snapshotPath));

                spec.apply(aiClone, parsed);
                succeededFields.push(key);

                if (beforeSnapshot !== null) {
                  const after = getByPath(aiClone, spec.snapshotPath);
                  if (!applyMutated(beforeSnapshot, after)) {
                    console.warn(
                      `[generate-narrative] progression pass '${key}' produced no mutation despite valid response. ` +
                      `Likely JSON shape mismatch. Raw response (truncated): ${raw.slice(0, 500)}`,
                    );
                  }
                }

                const path = spec.snapshotPath.startsWith('__') ? key : spec.snapshotPath;
                const snapshot = spec.snapshotPath.startsWith('__')
                  ? { ok: true }
                  : getByPath(aiClone, spec.snapshotPath);
                send({ field: path, value: snapshot });
              } catch (e) {
                failedFields.push(key);
                console.error(`[generate-narrative] progression pass '${key}' failed:`, (e as Error).message);
                send({ field: key, error: 'This section could not be generated.' });
              }
            }));

            // Entity-link layer (same deterministic pass as the narrative
            // branch) over the evolved prose before it streams home.
            wrapEntityRefsInProse(aiClone);

            const aiUsage = aggregateAiUsage(usageTelemetry);
            console.info('[generate-narrative] ai_usage', JSON.stringify(aiUsage));
            // The thesis is a part too, and it was made.
            const refunded = await settle({ ended: true, made: 1 + succeededFields.length, failed: failedFields.length });
            scheduleAutoReload(supabaseAdmin, user.id);
            send({
              done: true,
              result: aiClone,
              creditsRemaining: postSpendBalance,
              refunded,
              type,
              changeType,
              partialFailure: failedFields.length > 0,
              failedFields,
              succeededFields,
              skippedFields,
              aiUsage,
            });
            resultSent = true;
            // Advisory AI-invention signal (logging-only) — same contract as the narrative
            // path: AFTER send({done}), wrapped so it can never throw into the refund catch-all.
            try {
              if ((globalThis as any).Deno?.env?.get?.('AI_INVENTION_SIGNAL') !== 'off') {
                const sig = scanProseForInvention(proseFieldsOf(aiClone), collectFullCanon(aiClone), confirmedAiGuidance);
                if (sig.count > 0) console.warn('[generate-narrative] ai_invention_signal', JSON.stringify({ where: 'progression', count: sig.count, samples: sig.samples }));
              }
            } catch { /* advisory only — must never affect generation or the money path */ }
            close();
            return;
          }

          // ── NARRATIVE: thesis + refinement passes ─────────────────────────
          // The enhancement: the thesis, the parts in a few calls side by side, the last reading, and the row that is kept.
          const { choice, plan } = enhancement!;
          const runMs = deps.runDeadlineMs ?? RUN_DEADLINE_MS;
          const runEnds = runStartedAt + runMs;
          const readingEnds = runEnds - Math.min(CLOSING_MS, runMs * 0.05);
          const partsEnd = runEnds - Math.min(LAST_READING_MS, runMs * 0.3);
          const gate = gateOf({ settlement, summary, dynamicPreservation }, plan, confirmedAiGuidance);
          const ask = (kind: CallKind, prompt: string, textTokens: number, until: number) =>
            callClaude({ prompt, kind, textTokens, until }, choice, usageTelemetry, runSignal);
          // The parts THIS settlement asks for: the thesis, and every part with something to refine. A part
          // with nothing is skipped and never arrives, so the page's count must not wait for it.
          const askedKeys = plan.groups.flatMap((g) => g.map((p) => p.key));
          const skippedFields = Object.keys(REFINEMENT_PASSES).filter((key) => !askedKeys.includes(key));

          send({ status: 'started', type, choice, totalFields: 1 + askedKeys.length, phase: 'thesis' });

          // 1. The thesis. Without it there is no run: refundPolicy.ts gives the credits back.
          let thesis: string;
          try {
            const written = await ask(
              'thesis', buildThesisPrompt(summary, confirmedAiGuidance, confirmedChronicleContext), THESIS_TEXT_TOKENS, partsEnd);
            const taken = takeThesis(scrubRegister(written), gate);
            thesis = taken.thesis;
            if (taken.refused.length) console.warn('[generate-narrative] thesis sentences refused', JSON.stringify(taken.refused.slice(0, 8)));
          } catch (e) {
            const refunded = await settle({ ended: false, made: 0, failed: 0 });
            const aiUsage = aggregateAiUsage(usageTelemetry);
            console.warn('[generate-narrative] ai_usage_failed', JSON.stringify(aiUsage));
            logError('generate-narrative', user.id, `thesis failed: ${(e as Error).message}`, { stage: 'stream' });
            send({ error: NOT_NARRATED, refunded, aiUsage });
            close();
            return;
          }

          const aiClone = deepClone(settlement);
          aiClone.thesis = thesis;
          textSoFar = aiClone;
          send({ field: 'thesis', value: thesis });

          // 2. The parts. A call that is refused, cut at its limit or fails leaves all its parts with their simulated text;
          // inside an answer each part stands or falls alone, and each line passes the gate alone.
          send({ status: 'phase', phase: 'refinements', total: askedKeys.length });
          const failedFields: string[] = [];
          const succeededFields: string[] = [];
          const partFailed = (key: string, e: unknown) => {
            failedFields.push(key);
            console.error(`[generate-narrative] part '${key}' failed:`, (e as Error).message);
            send({ field: key, error: 'This section could not be generated.' });
          };
          await Promise.all(plan.groups.map(async (group) => {
            let answers: Record<string, string>;
            try {
              const prompt = groupPrompt(group, thesis, { settlement, summary, dynamicPreservation }, confirmedAiGuidance);
              answers = partsOfAnswer(await ask('parts', prompt, groupTextTokens(group), partsEnd));
            } catch (e) {
              for (const { key } of group) partFailed(key, e);
              return;
            }
            for (const { key } of group) {
              try {
                const { refused } = takePart(key, answers[key], settlement, aiClone, gate);
                if (refused.length) console.warn(`[generate-narrative] part '${key}' lines refused`, JSON.stringify(refused.slice(0, 8)));
                succeededFields.push(key);
                // A part that writes several places sends its mark alone, by its key: the closing line is the whole text.
                const path = REFINEMENT_PASSES[key].snapshotPath;
                if (path.startsWith('__')) send({ field: key, value: { ok: true } });
                else send({ field: path, value: getByPath(aiClone, path) });
              } catch (e) { partFailed(key, e); }
            }
          }));

          // 3. The last reading. It can only mend: where it fails, the texts stand as they are.
          let corrected = 0;
          if (succeededFields.length > 0 && !runSignal.aborted) {
            send({ status: 'phase', phase: 'reading' });
            try {
              const { prompt, addresses } = readingPrompt(settlement, aiClone, plan.facts, confirmedAiGuidance, plan.textTokens);
              const taken = takeCorrections(await ask('reading', prompt, READING_TEXT_TOKENS, readingEnds), settlement, aiClone, gate, addresses);
              corrected = taken.taken;
              if (taken.refused.length) console.warn('[generate-narrative] corrections refused', JSON.stringify(taken.refused.slice(0, 8)));
            } catch (e) {
              console.error('[generate-narrative] the last reading failed:', (e as Error).message);
            }
          }

          // Deterministic entity-link layer: wrap known entity names in the
          // refined free-form prose (thesis, tab notes, NPC bios) with id-bearing
          // tokens. Pure post-processing over the merged clone — structured
          // mentions and non-prose fields are untouched, and a re-generation
          // overwrites rather than accumulates.
          wrapEntityRefsInProse(aiClone);
          const result = scrubRegister(aiClone);

          const aiUsage = aggregateAiUsage(usageTelemetry);
          console.info('[generate-narrative] ai_usage', JSON.stringify(aiUsage));
          // The thesis is a part too, and it was made.
          const mostMissing = mostPartsMissing(1 + succeededFields.length, failedFields.length);
          const refunded = await settle({ ended: true, made: 1 + succeededFields.length, failed: failedFields.length });
          // Kept before the closing line goes out, so that whoever hears of it can open it. A run that ended with most of its
          // parts missing is no enhancement, and is not kept.
          const kept = keptRow && !mostMissing
            ? await keepEnhancement(supabaseAdmin, {
              settlement_id: keptRow.id, user_id: user.id, choice, credits: charged, spend_id: spendId, copy: copyOf(keptRow, settlement, result),
            }, deps.keepWaitMs)
            : null;
          scheduleAutoReload(supabaseAdmin, user.id);
          send({
            done: true,
            result,
            creditsRemaining: postSpendBalance,
            // Most of the parts could not be written; and whether the credits went back for it.
            mostMissing,
            refunded,
            // Additive (migration 118): true when THIS run was the account's free
            // first one (nothing spent); false for every paid run.
            free: usedFreeNarrative,
            type,
            choice,
            // The row of settlement_enhancements this run left; false where none could be written.
            kept: kept !== null,
            ...(kept ? { enhancement: { id: kept.id, made_at: kept.made_at, choice, credits: charged } } : null),
            corrected,
            partialFailure: failedFields.length > 0,
            failedFields,
            succeededFields,
            skippedFields,
            aiUsage,
          });
          resultSent = true;
          // Advisory AI-invention signal (logging-only; disable with AI_INVENTION_SIGNAL=off).
          // AFTER send({done}) and wrapped so it can NEVER throw into the stream's catch-all
          // refund() below — a throw here would spuriously refund a successful paid run.
          try {
            if ((globalThis as any).Deno?.env?.get?.('AI_INVENTION_SIGNAL') !== 'off') {
              const sig = scanProseForInvention(proseFieldsOf(aiClone), collectFullCanon(aiClone), confirmedAiGuidance);
              if (sig.count > 0) console.warn('[generate-narrative] ai_invention_signal', JSON.stringify({ where: 'narrative', count: sig.count, samples: sig.samples }));
            }
          } catch { /* advisory only — must never affect generation or the money path */ }
          close();
        } catch (err) {
          // The run broke off (unless its result had already gone out): the text as it stands goes
          // with the failure line, and refundPolicy.ts decides the credits.
          const refunded = resultSent ? refundLanded : await settle({ ended: false, made: 0, failed: 0 });
          const msg = err instanceof Error ? err.message : 'Unknown error';
          console.error('[generate-narrative] stream error:', msg);
          const aiUsage = aggregateAiUsage(usageTelemetry);
          console.warn('[generate-narrative] ai_usage_failed', JSON.stringify(aiUsage));
          // The program's own words are for the log above, never for the reader.
          if (!resultSent) send({ error: NOT_NARRATED, refunded, aiUsage, ...(textSoFar !== undefined ? { result: textSoFar } : null) });
          close();
        } finally {
          clearTimeout(runDeadline);
          clearInterval(stillWorking);
          clientAbortSignal?.removeEventListener('abort', stopForReader);
          // COGS metering: persist EVERY provider call (success or failure) into
          // ai_usage_events via the service-role admin client. This runs once
          // per generation regardless of which terminal branch fired, and is
          // best-effort (persistAiUsageEvents swallows + logs its own errors) so
          // a metering write can never fail the user's already-streamed result.
          // Elevated runs still record COGS (the spend was free, but the tokens
          // weren't) — spendId is null for those, which is correct.
          await persistAiUsageEvents(supabaseAdmin, user.id, spendId, usageTelemetry);

          // RECONCILE the pre-run reservation (migration 086): now that the real
          // COGS row(s) above are the committed source of truth, the estimated
          // reservation's headroom hold is redundant, so RELEASE it. Best-effort
          // and AFTER the persist — the release_ai_spend_reservation RPC is
          // idempotent + null-safe (a missing / already-expired / null id is a
          // no-op), so a failure here can never fail the user's streamed result.
          // A leaked reservation (release miss) self-heals via expires_at +
          // cleanup_ai_spend_reservations; it only briefly under-counts headroom.
          //
          // ORDER IS DELIBERATE — persist BEFORE release, never the reverse.
          // Between these two calls a concurrent reserve_ai_spend momentarily
          // counts this run TWICE: the committed COGS rows (just persisted) PLUS
          // the still-held reservation. That double-count over-counts headroom,
          // so the only risk is the cap admitting FEWER concurrent runs in that
          // sliver — it fails SAFE (over-block, never over-admit). Releasing
          // first would invert the window: the reservation would be gone before
          // the COGS landed, briefly UNDER-counting the cap and opening an
          // over-ADMIT window (an unbounded-bill hazard). So we eat the harmless
          // brief over-count and keep persist-before-release. Do not reorder.
          if (reservationId) {
            const { error: relErr } =
              await supabaseAdmin.rpc('release_ai_spend_reservation', { p_id: reservationId });
            if (relErr) {
              logError('generate-narrative', user.id, `release_ai_spend_reservation errored: ${relErr.message}`, { stage: 'spend-cap' });
            }
          }
          runEnded();
        }
      },
    });

    return new Response(stream, { headers: streamHeaders });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    const stack = err instanceof Error ? err.stack : undefined;
    if (!(err instanceof PriceChanged)) logError('generate-narrative', null, message, { stage: 'pre-stream', stack });
    // Release a reservation taken before this throw (086). Reaching this catch
    // means the streaming Response was never returned, so the in-stream `finally`
    // release will never fire and the headroom would leak for the full TTL.
    // Idempotent + null-safe + best-effort: a release failure must not change the
    // user-facing error. No double-release (the stream never started).
    if (reservationId) {
      try {
        await makeAdminClient().rpc('release_ai_spend_reservation', { p_id: reservationId });
      } catch (relErr) {
        logError('generate-narrative', null, `reservation release on pre-stream error failed: ${relErr instanceof Error ? relErr.message : String(relErr)}`, { stage: 'spend-cap' });
      }
    }
    // RELEASE a claimed free narrative on a pre-stream throw (migration 118). Reaching
    // this catch means the streaming Response was never returned, so the stream never
    // generated — a claimed-but-never-generated free narrative must be given back.
    // `user` is out of scope here, so use the hoisted id + a fresh admin client. The
    // `!freeReleased` latch + the DB's idempotent release guarantee no double-release.
    // Best-effort: a release failure must not change the user-facing error.
    if (usedFreeNarrative && !freeReleased && freeNarrativeUserId) {
      freeReleased = true;
      try {
        await makeAdminClient().rpc('release_free_narrative', { p_user: freeNarrativeUserId });
      } catch (relErr) {
        logError('generate-narrative', freeNarrativeUserId, `free-narrative release on pre-stream error failed: ${relErr instanceof Error ? relErr.message : String(relErr)}`, { stage: 'free-release' });
      }
    }
    // Pass the message through: the intentional pre-stream errors here are
    // user-facing and safe to show ('Account is not active', 'Insufficient
    // credits. Need N…'). The ONE path that embedded a raw RPC message
    // (spend_credits failure) is genericized at its THROW site below and logged
    // server-side, so raw Postgres internals never reach the client.
    const changed = err instanceof PriceChanged ? { code: 'price_changed', credits: err.credits } : null;
    return new Response(
      JSON.stringify({ error: message, ...changed }),
      { status: changed ? 409 : 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
}

// Wrap in a 1-arg lambda so the handler's optional `deps` param doesn't clash with
// std/http's Handler signature (req, connInfo) — `deno check` (check:edge) flags a
// direct `serve(handler)` as a Handler-shape mismatch. The deps default applies.
serve((req) => handleGenerateNarrative(req));
