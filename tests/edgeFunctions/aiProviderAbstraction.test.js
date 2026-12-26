/**
 * aiProviderAbstraction.test.js — the AI-provider abstraction + switch-wiring
 * + safety-wiring contract suite.
 *
 * Two layers, both real:
 *
 *  1. RUNTIME behaviour of the pure abstraction helpers. The edge function is
 *     Deno TS that vitest can't import wholesale, so we EXTRACT the genuine
 *     source of the pure functions (normalizeProviderUsage, isProviderDownError,
 *     PEER_FALLBACK_PREFERENCE, estimateTokens), transpile them, and execute
 *     them — exercising the production logic, not a reimplementation. This
 *     proves the abstraction normalizes BOTH providers' usage shapes.
 *
 *  2. STRUCTURAL contracts the handler source must satisfy (the regressions
 *     that cost money or break the trust boundary): spend_credits is called
 *     exactly once, the spend cap is checked BEFORE the spend and fails closed,
 *     the rate limit is checked, the model preference is resolved server-side
 *     (not from the request body), and metering is persisted via the admin
 *     client. Mirrors the existing contracts.test.js source-inspection style.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import ts from 'typescript';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const NARRATIVE = join(ROOT, 'supabase', 'functions', 'generate-narrative', 'index.ts');
const CHRONICLE = join(ROOT, 'supabase', 'functions', 'generate-chronicle', 'index.ts');

const src = readFileSync(NARRATIVE, 'utf8');
const chronicleSrc = readFileSync(CHRONICLE, 'utf8');

/** Pull a named declaration (function or const) verbatim from the TS source. */
function extractDecl(source, signature, endMarker) {
  const start = source.indexOf(signature);
  if (start === -1) throw new Error(`could not find: ${signature}`);
  const end = source.indexOf(endMarker, start);
  if (end === -1) throw new Error(`could not find end marker after: ${signature}`);
  return source.slice(start, end + endMarker.length);
}

// ── Layer 1: real runtime behaviour of the pure helpers ─────────────────────
describe('provider abstraction — normalizes both providers\' usage shapes', () => {
  let mod;

  beforeAll(() => {
    // Assemble a self-contained TS snippet from the ACTUAL source of the pure
    // functions, transpile to JS, and eval into a module object.
    const estimateTokens = extractDecl(src, 'function estimateTokens', '}\n');
    const normalize = extractDecl(src, 'function normalizeProviderUsage', '\n}');
    const peerMap = extractDecl(src, 'const PEER_FALLBACK_PREFERENCE', '};');
    const isDown = extractDecl(src, 'function isProviderDownError', '\n}');

    const snippet = `
      ${estimateTokens}
      ${normalize}
      ${peerMap}
      ${isDown}
      export { estimateTokens, normalizeProviderUsage, PEER_FALLBACK_PREFERENCE, isProviderDownError };
    `;
    const js = ts.transpileModule(snippet, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText;
    const exports = {};
    new Function('exports', js)(exports);
    mod = exports;
  });

  it('captures REAL Anthropic usage (input_tokens/output_tokens) — not estimated', () => {
    const u = mod.normalizeProviderUsage({ input_tokens: 1234, output_tokens: 567 }, 'prompt', 'out');
    expect(u).toEqual({ inputTokens: 1234, outputTokens: 567, estimated: false });
  });

  it('captures REAL OpenAI Responses usage (same field names, different envelope)', () => {
    const u = mod.normalizeProviderUsage({ input_tokens: 80, output_tokens: 20, total_tokens: 100 }, 'p', 'o');
    expect(u).toEqual({ inputTokens: 80, outputTokens: 20, estimated: false });
  });

  it('accepts the OpenAI Chat-style spelling (prompt_tokens/completion_tokens)', () => {
    const u = mod.normalizeProviderUsage({ prompt_tokens: 40, completion_tokens: 10 }, 'p', 'o');
    expect(u).toEqual({ inputTokens: 40, outputTokens: 10, estimated: false });
  });

  it('falls back to the len/4 floor (estimated:true) when usage is absent', () => {
    const prompt = 'x'.repeat(400);  // → 100 tokens
    const output = 'y'.repeat(40);   // → 10 tokens
    const u = mod.normalizeProviderUsage(undefined, prompt, output);
    expect(u).toEqual({ inputTokens: 100, outputTokens: 10, estimated: true });
  });

  it('partial usage (only one side reported) is treated as estimated', () => {
    const u = mod.normalizeProviderUsage({ input_tokens: 500 }, 'p', 'yyyy');
    expect(u.estimated).toBe(true);
    expect(u.inputTokens).toBe(500);        // keeps the real side
    expect(u.outputTokens).toBe(1);         // estimates the missing side (len 4 → 1)
  });
});

describe('provider routing — peer fallback only on provider-down', () => {
  let mod;
  beforeAll(() => {
    const peerMap = extractDecl(src, 'const PEER_FALLBACK_PREFERENCE', '};');
    const isDown = extractDecl(src, 'function isProviderDownError', '\n}');
    const js = ts.transpileModule(
      `${peerMap}\n${isDown}\nexport { PEER_FALLBACK_PREFERENCE, isProviderDownError };`,
      { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } },
    ).outputText;
    const exports = {};
    new Function('exports', js)(exports);
    mod = exports;
  });

  it('maps each preference to a CROSS-provider peer (not same-provider)', () => {
    // Anthropic prefs fall back to OpenAI and vice-versa.
    expect(mod.PEER_FALLBACK_PREFERENCE.anthropic_claude_opus_4_8).toMatch(/^openai_/);
    expect(mod.PEER_FALLBACK_PREFERENCE.openai_gpt_5_2).toMatch(/^anthropic_/);
    expect(mod.PEER_FALLBACK_PREFERENCE.anthropic_claude_haiku_4_5).toMatch(/^openai_/);
    expect(mod.PEER_FALLBACK_PREFERENCE.openai_gpt_5_mini).toMatch(/^anthropic_/);
  });

  it('classifies provider-DOWN errors (5xx, 429, timeout, unconfigured, network)', () => {
    expect(mod.isProviderDownError(new Error('AI API error: 503 overloaded'))).toBe(true);
    expect(mod.isProviderDownError(new Error('AI API error: 500 boom'))).toBe(true);
    expect(mod.isProviderDownError(new Error('AI API error: 429 slow down'))).toBe(true);
    expect(mod.isProviderDownError(new Error('OpenAI API key is not configured'))).toBe(true);
    const abort = new Error('aborted'); abort.name = 'AbortError';
    expect(mod.isProviderDownError(abort)).toBe(true);
    const net = new Error('fetch failed'); net.name = 'TypeError';
    expect(mod.isProviderDownError(net)).toBe(true);
  });

  it('does NOT classify content errors as provider-down (no silent peer double-bill)', () => {
    expect(mod.isProviderDownError(new Error('Invalid JSON from model: bad'))).toBe(false);
    expect(mod.isProviderDownError(new Error('AI API error: 400 bad request'))).toBe(false);
    expect(mod.isProviderDownError(new Error('Empty response'))).toBe(false);
  });
});

// ── Layer 2: handler source contracts (money + trust boundary) ──────────────
describe('generate-narrative — single spend + safety ordering contracts', () => {
  it('calls spend_credits EXACTLY ONCE (no double-debit)', () => {
    const matches = src.match(/\.rpc\(\s*['"]spend_credits['"]/g) || [];
    expect(matches.length).toBe(1);
  });

  it('RESERVES the spend cap BEFORE spending credits (capped window never debits)', () => {
    // Migration 086: the read-only check_ai_spend_cap was replaced by the
    // race-safe reserve_ai_spend (counts committed COGS + outstanding
    // reservations atomically). Still checked BEFORE the spend so a capped-out
    // window never debits the user, and the reservation is released afterward.
    const capIdx = src.indexOf("rpc('reserve_ai_spend'");
    const spendIdx = src.indexOf("rpc('spend_credits'");
    const releaseIdx = src.indexOf("rpc('release_ai_spend_reservation'");
    expect(capIdx).toBeGreaterThan(-1);
    expect(spendIdx).toBeGreaterThan(-1);
    expect(capIdx).toBeLessThan(spendIdx);
    // The reservation is reconciled (released) only after the spend / stream.
    expect(releaseIdx).toBeGreaterThan(spendIdx);
  });

  it('cap check FAILS CLOSED — blocks on non-true allowed', () => {
    // The handler must gate on `=== true` (capAllowed), never `=== false`, so
    // an RPC error / unexpected shape blocks rather than admits, then throw on
    // !capAllowed.
    expect(src).toMatch(/capAllowed\s*=[\s\S]{0,80}allowed\s*===\s*true/);
    expect(src).toMatch(/if\s*\(\s*!capAllowed\s*\)/);
  });

  it('checks the per-user rate limit', () => {
    expect(src).toContain("rpc('consume_ai_generate_rate_limit'");
  });

  it('rate limit FAILS OPEN — an RPC error logs and proceeds (does not block)', () => {
    // The rate-limit branch must only reject on an explicit allowed===false,
    // not on rlErr. Assert the explicit-false gate exists.
    expect(src).toMatch(/consume_ai_generate_rate_limit[\s\S]{0,400}allowed[^)]*===\s*false/);
  });

  it('resolves model preference SERVER-SIDE, not from the request body', () => {
    // selection comes from resolveModelPreference(admin, user.id); the body
    // value is explicitly voided.
    expect(src).toContain('resolveModelPreference(supabaseAdmin, user.id)');
    expect(src).toContain('void modelPreference;');
    // The selector must be the server-resolved value, NOT the old trusted-body
    // path `selectedModelPreference = normalizeModelPreference(modelPreference)`.
    expect(src).not.toMatch(/selectedModelPreference\s*=\s*normalizeModelPreference\(\s*modelPreference\s*\)/);
    expect(src).toMatch(/selectedModelPreference\s*=\s*await\s+resolveModelPreference/);
  });

  it('resolveModelPreference order: forced override → profile → global default → built-in', () => {
    const fn = src.slice(src.indexOf('async function resolveModelPreference'));
    expect(fn).toContain('forced_override');
    expect(fn).toContain("from('profiles')");
    expect(fn).toContain('global_default');
    expect(fn).toContain('DEFAULT_MODEL_PREFERENCE');
  });

  it('persists COGS to ai_usage_events via the admin client (service-role write)', () => {
    expect(src).toContain("from('ai_usage_events').insert");
    expect(src).toContain('persistAiUsageEvents(supabaseAdmin, user.id, spendId, usageTelemetry)');
  });

  it('metering write is best-effort — wrapped so it cannot fail the stream', () => {
    const fn = src.slice(src.indexOf('async function persistAiUsageEvents'));
    expect(fn).toMatch(/try\s*\{/);
    expect(fn).toContain('logError');
  });
});

// ── Provider-fetch wall-clock safety (review narrative-edge #1) ─────────────
// A hung provider socket must not run to the edge wall-clock AFTER the user was
// already debited. Every provider fetch carries an AbortController bounded by a
// per-attempt timeout AND an overall deadline kept below the platform limit; on
// abort the fetch rejects (Timeout/Abort), which the per-pass caller already
// treats as provider-down (peer fallback / refund). These guard against a
// regression that silently drops the timeout and reintroduces the hang.
describe('generate-narrative — provider fetches are abort-bounded', () => {
  it('every provider call routes through fetchAiWithRetry (no raw, unbounded fetch)', () => {
    // The only fetch() calls in the file must be inside fetchAiWithRetry. A new
    // provider impl that calls fetch() directly would skip the AbortController.
    const directInProvider = /async function call(?:Anthropic|OpenAI|Claude)[\s\S]*?\n}/g;
    const anthropic = src.match(/async function callAnthropic[\s\S]*?\n}/)?.[0] || '';
    const openai = src.match(/async function callOpenAI[\s\S]*?\n}/)?.[0] || '';
    const claude = src.match(/async function callClaude[\s\S]*?\n}/)?.[0] || '';
    expect(claude).toContain('fetchAiWithRetry(');
    expect(claude).not.toMatch(/await\s+fetch\(/); // anchored: the call it makes instead is asserted on the line above
    void directInProvider;
    expect(anthropic).toContain('fetchAiWithRetry(');
    expect(openai).toContain('fetchAiWithRetry(');
    expect(anthropic).not.toMatch(/await\s+fetch\(/);
    expect(openai).not.toMatch(/await\s+fetch\(/);
  });

  it('fetchAiWithRetry binds an AbortController per attempt AND an overall deadline', () => {
    const fn = src.slice(
      src.indexOf('async function fetchAiWithRetry'),
      src.indexOf('// ── Provider abstraction'),
    );
    // A per-attempt timeout signal is threaded into the fetch init — now combined
    // with the inbound request signal (opt2/mig-119) so a client disconnect also
    // aborts the in-flight fetch, WITHOUT weakening the per-attempt timeout.
    expect(fn).toMatch(/signal:\s*combineSignals\(\s*t\.signal/);
    // The overall wall-clock deadline bounds the whole call across retries.
    expect(fn).toContain('TOTAL_BUDGET_MS');
    expect(fn).toMatch(/deadline\s*=\s*Date\.now\(\)\s*\+\s*TOTAL_BUDGET_MS/);
    // On a spent budget it throws a TimeoutError (provider-down → fallback/refund).
    expect(fn).toMatch(/throw new DOMException\([^)]*'TimeoutError'\)/);
  });

  it('withTimeout aborts a hung fetch via the AbortController (real runtime)', async () => {
    // Extract + run the genuine withTimeout helper against a fetch that never
    // settles, proving the signal actually fires the abort.
    const withTimeout = extractDecl(src, 'function withTimeout', '\n}');
    const js = ts.transpileModule(
      `${withTimeout}\nexport { withTimeout };`,
      { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } },
    ).outputText;
    const exports = {};
    new Function('exports', js)(exports);
    const { signal, cancel } = exports.withTimeout(20);
    const aborted = new Promise((resolve) => {
      signal.addEventListener('abort', () => resolve(signal.reason), { once: true });
    });
    const reason = await aborted;
    cancel();
    expect(signal.aborted).toBe(true);
    expect(reason?.name).toBe('TimeoutError');
  });
});

// ── 086 reservation reconciliation order (review narrative-edge #2) ─────────
// The stream `finally` MUST persist COGS BEFORE releasing the reservation. The
// reverse order opens an over-ADMIT window (reservation gone before COGS
// committed); the current order only ever over-counts briefly (fails safe).
describe('generate-narrative — persist-before-release is deliberate + documented', () => {
  it('persists ai_usage_events BEFORE releasing the reservation in the finally', () => {
    const persistIdx = src.indexOf('persistAiUsageEvents(supabaseAdmin, user.id, spendId, usageTelemetry)');
    const releaseIdx = src.indexOf("rpc('release_ai_spend_reservation', { p_id: reservationId })");
    expect(persistIdx).toBeGreaterThan(-1);
    expect(releaseIdx).toBeGreaterThan(-1);
    expect(persistIdx).toBeLessThan(releaseIdx);
  });

  it('documents WHY the order is intentional (over-count fails safe; reorder = over-admit)', () => {
    // The double-count window is acknowledged as a deliberate fail-safe choice,
    // so a future refactor doesn't "tidy" the order and open an over-admit hole.
    const finallyBlock = src.slice(
      src.indexOf('RECONCILE the pre-run reservation'),
      src.indexOf("rpc('release_ai_spend_reservation', { p_id: reservationId })"),
    );
    expect(finallyBlock).toMatch(/persist BEFORE release/i);
    expect(finallyBlock).toMatch(/fails SAFE|over-?count|TWICE/i);
    expect(finallyBlock).toMatch(/over-?ADMIT/i);
    expect(finallyBlock).toMatch(/do not reorder/i);
  });
});

describe('generate-chronicle — secondary seam shares the safety layer', () => {
  it('RESERVES the shared spend cap (race-safe, fail-closed) before spending', () => {
    // Migration 086: chronicle, like generate-narrative, now holds the global USD
    // cap via the race-safe reserve_ai_spend reservation (advisory-locked admission)
    // instead of the read-only check_ai_spend_cap two concurrent runs could both
    // pass. Reserved BEFORE the spend so a capped-out window never debits, and
    // released on every post-reserve exit (spend-reject, model-fail, success).
    const capIdx = chronicleSrc.indexOf("rpc('reserve_ai_spend'");
    const spendIdx = chronicleSrc.indexOf("rpc('spend_credits'");
    const releaseIdx = chronicleSrc.indexOf("rpc('release_ai_spend_reservation'");
    expect(capIdx).toBeGreaterThan(-1);
    expect(spendIdx).toBeGreaterThan(-1);
    expect(capIdx).toBeLessThan(spendIdx);
    expect(releaseIdx).toBeGreaterThan(-1);
    expect(chronicleSrc).toMatch(/allowed[^)]*!==\s*true/);
    // The old read-only cap RPC (concurrently-passable) must be gone.
    expect(chronicleSrc).not.toContain("rpc('check_ai_spend_cap')");
  });

  it('checks the shared per-user rate limit', () => {
    expect(chronicleSrc).toContain("rpc('consume_ai_generate_rate_limit'");
  });

  it('still calls spend_credits exactly once', () => {
    const matches = chronicleSrc.match(/\.rpc\(\s*['"]spend_credits['"]/g) || [];
    expect(matches.length).toBe(1);
  });

  it('meters its Anthropic call into ai_usage_events', () => {
    expect(chronicleSrc).toContain("from('ai_usage_events').insert");
  });

  it('bounds the Anthropic call with an AbortController + timeout (no hung-socket worker pin)', () => {
    // A hung provider socket must not pin the worker (holding the spend +
    // reservation open) until the platform timeout. Abort routes into the model
    // try/catch so the existing refund + releaseReservation paths run.
    expect(chronicleSrc).toContain('new AbortController()');
    expect(chronicleSrc).toMatch(/setTimeout\(\(\)\s*=>\s*\w+\.abort\(\)/);
    expect(chronicleSrc).toContain('signal:');
  });
});

// ── the wave L-4 cache attachment (a money regression that fails SILENTLY) ────
// Each of these shells builds a byte-stable static prefix and must hand the prompt to
// splitForAnthropic so the prefix ships with cache_control. Dropping that call does not
// break anything visibly: the request still succeeds, the answer is identical, and full
// input is simply billed on every call forever. Nothing else in the suite would notice,
// so the wiring is pinned structurally here alongside the other cost regressions.
describe('the Surveyor shells attach cache_control to their static prefix (wave L-4)', () => {
  // ⚰ style-overhaul RETIRED (ODQ §763.2, Q-STYLE arm 2) — the whole edge directory is deleted.
  const SHELLS = [
    'custom-content', 'construct-settlement',
    'construct-realm', 'surveyor-autonomy', 'interpret-session',
  ];

  for (const shell of SHELLS) {
    it(`${shell} splits its prompt at the cache breakpoint`, () => {
      const shellSrc = readFileSync(join(ROOT, 'supabase', 'functions', shell, 'index.ts'), 'utf8');
      // Not vacuous: this shell really does call the provider directly.
      expect(shellSrc).toContain('https://api.anthropic.com/v1/messages');
      expect(shellSrc).toContain("from '../_shared/anthropicCache.ts'");
      expect(shellSrc).toContain("content: splitForAnthropic(prompt)");
      // the un-split shape must not come back
      expect(shellSrc).not.toContain("content: prompt }");
    });
  }
});

// ── the wave L-6 formative loop (a capability regression that fails SILENTLY) ──
// A surface that skips the loop still works: it drafts once, the wall drops what it
// cannot accept, and the human reads the wreckage. Nothing reds, nothing errors, and the
// owner's ruling that "the tests become part of the process for the AI rather than a
// barrier" quietly stops applying to that surface. So the wiring is pinned STRUCTURALLY,
// against a set DISCOVERED from source rather than a hand-list that can silently go N-1:
// every shell that seals a static cache prefix is a compile surface, and every compile
// surface must run its draft through the validator-fed loop.
describe('every walled Surveyor surface wires the formative repair loop (wave L-6)', () => {
  const FN_DIR = join(ROOT, 'supabase', 'functions');
  const shellSrc = (name) => {
    try { return readFileSync(join(FN_DIR, name, 'index.ts'), 'utf8'); } catch { return ''; }
  };
  const shellDirs = readdirSync(FN_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== '_shared')
    .map((d) => d.name)
    .sort();
  // A COMPILE SURFACE seals a byte-stable static prefix. That is exactly the property
  // that makes a repair round cheap (the prefix is cache-read, only the tail is new), so
  // it is the honest discovery predicate for "this surface should be repairing".
  const sealsAPrefix = (src) => src.includes("from '../_shared/anthropicCache.ts'");
  const COMPILE_SURFACES = shellDirs.filter((name) => sealsAPrefix(shellSrc(name)));

  it('discovery is non-vacuous and finds the four walled surfaces plus interpret', () => {
    // ⚰ style-overhaul RETIRED (ODQ §763.2, Q-STYLE arm 2) — the whole edge directory is deleted. MEASURED 6 -> 5 compile surfaces; down-only, for a real retirement.
    expect(COMPILE_SURFACES.length).toBeGreaterThanOrEqual(5);
    for (const expected of [
      'custom-content', 'construct-settlement', 'construct-realm',
      'surveyor-autonomy', 'interpret-session',
    ]) {
      expect(COMPILE_SURFACES, `discovery lost '${expected}'`).toContain(expected);
    }
  });

  it.each(COMPILE_SURFACES)('%s runs its draft through runWithRepair', (name) => {
    const src = shellSrc(name);
    expect(
      src.includes("from '../_shared/repairLoop.ts'"),
      `${name} seals a cache prefix but does not import the formative loop. A surface that `
      + `skips it degrades silently: the wall still drops bad output, the human still reads `
      + `it, and nothing anywhere reds. Wire runWithRepair around the parse+validate step.`,
    ).toBe(true);
    expect(src).toMatch(/await runWithRepair\(\{/);
  });

  it.each(COMPILE_SURFACES)('%s reuses the SEALED prefix as the repair base prompt', (name) => {
    // basePrompt must be the already-built prompt, so the repair tail is appended after
    // the cache marker and the charter is cache-READ rather than re-billed every round.
    expect(shellSrc(name)).toMatch(/basePrompt:\s*capturedPrompt/);
  });

  it.each(COMPILE_SURFACES)('%s takes its round budget from the L-3a tier class', (name) => {
    const src = shellSrc(name);
    // The rounds come from the resolver's tierClass, never from a per-surface literal:
    // one dial, owner-switched, for the whole ladder.
    expect(src).toMatch(/repairRoundsForTierClass\(\s*resolvedModel\.tierClass\s*\)/);
    expect(src).toMatch(/maxRounds:\s*repairRounds/);
    expect(src).not.toMatch(/maxRounds:\s*[1-9]/);
  });

  it.each(COMPILE_SURFACES)('%s sums repair-round tokens into its ONE COGS row', (name) => {
    const src = shellSrc(name);
    expect(src).toContain('newRepairUsage()');
    expect(src).toMatch(/repairUsage\.inputTokens\s*\?\?/);
    expect(src).toMatch(/repairUsage\.outputTokens\s*\?\?/);
    // Exactly one usage row per credited call, as before: the loop adds rounds, not rows.
    expect((src.match(/from\('ai_usage_events'\)\.insert/g) || []).length).toBe(1);
    expect((src.match(/rpc\('spend_credits'/g) || []).length).toBe(1);
  });

  it('the tier dial carries the OWNER-SWITCHED shape, and no other (drift is not activation)', () => {
    // THE SWITCH WAS THROWN 2026-07-27 by the owner, in writing, naming the activation batch
    // ("tier values, repair rounds, thinking budgets — one signing") and ordering it finished.
    // This guard's job does not end at activation, it changes: it stopped an accidental merge
    // from activating the dial, and now it stops an accidental edit from RE-TUNING it. The
    // shape below is the one the design recorded as INTENDED long before the switch, so a
    // value that is neither 0/1/2 nor a fresh owner decision reds here.
    // VETO = restore 0/0/0 in repairLoop.ts and the three pins in repairLoop.test.ts; nothing
    // else in the program depends on the dial being non-zero.
    const dial = readFileSync(join(FN_DIR, '_shared', 'repairLoop.ts'), 'utf8');
    const block = dial.slice(dial.indexOf('REPAIR_ROUNDS_BY_TIER: Readonly'));
    expect(block).toMatch(/scout:\s*0/);       // a scout still gets no second chance
    expect(block).toMatch(/journeyman:\s*1/);
    expect(block).toMatch(/master:\s*2/);
    // The thinking dial stays at zero on a CONFIRMED provider blocker (claude-opus-4-8
    // rejects a fixed thinking budget with a 400), not on caution. Pinned so that clearing
    // the blocker is a deliberate act with this comment in front of it.
    const resolver = readFileSync(join(FN_DIR, 'ai-analyst', 'modelResolver.ts'), 'utf8');
    const think = resolver.slice(resolver.indexOf('THINKING_BUDGET_BY_TIER: Readonly'));
    expect(think).toMatch(/scout:\s*0/);
    expect(think).toMatch(/journeyman:\s*0/);
    expect(think).toMatch(/master:\s*0/);
  });

  it('every assertion above has an executed negative control (this wall is not vacuous)', () => {
    // 1. Discovery: a sealing shell is found, a non-sealing one is not.
    const pretend = "import { splitForAnthropic } from '../_shared/anthropicCache.ts';\nconst x = 1;";
    expect(sealsAPrefix(pretend)).toBe(true);
    expect(sealsAPrefix("import { serve } from 'https://deno.land/std/http/server.ts';")).toBe(false);
    // 2. A sealing shell with no loop import fails the wiring assertion.
    expect(pretend.includes("from '../_shared/repairLoop.ts'")).toBe(false);
    expect(/await runWithRepair\(\{/.test(pretend)).toBe(false);
    // 3. A loop fed a REBUILT prompt (which would re-bill the charter every round instead
    //    of reading it from cache) fails the base-prompt assertion.
    expect(/basePrompt:\s*capturedPrompt/.test('basePrompt: buildContentPrompt(intent)')).toBe(false);
    expect(/basePrompt:\s*capturedPrompt/.test('basePrompt: capturedPrompt,')).toBe(true);
    // 4. A surface that hard-codes its own round budget, bypassing the owner-switched
    //    dial, fails the tier assertion in both directions.
    expect(/maxRounds:\s*[1-9]/.test('maxRounds: 2,')).toBe(true);
    expect(/maxRounds:\s*[1-9]/.test('maxRounds: repairRounds,')).toBe(false);
    expect(/repairRoundsForTierClass\(\s*resolvedModel\.tierClass\s*\)/.test('const repairRounds = 2;')).toBe(false);
    // 5. A second COGS row (one per round) is exactly what the metering assertion forbids.
    const twoRows = "from('ai_usage_events').insert({}) ... from('ai_usage_events').insert({})";
    expect((twoRows.match(/from\('ai_usage_events'\)\.insert/g) || []).length).toBe(2);
  });
});
