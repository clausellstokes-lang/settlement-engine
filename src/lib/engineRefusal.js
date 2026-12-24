/**
 * lib/engineRefusal.js — WHICH OF THE ENGINE SERVICE'S FAILURES HAS A SENTENCE OF ITS OWN.
 *
 * The remote transport rejects with a typed code (`lib/engineRemote.js ::
 * ENGINE_REMOTE_ERROR_CODES`). These of them are said as their own refusal rather than the
 * generic "The forge stalled … Try once more", because that advice is false for each:
 *   engine_version_retired → ENGINE_VERSION_RETIRED (only a reload cures it; ENGINE-3)
 *   engine_rate_limited    → ENGINE_RATE_LIMITED    (a limit, not a failure; waiting cures it)
 *   engine_signed_out_busy → ENGINE_SIGNED_OUT_BUSY (everybody without an account is counted together; signing in cures it)
 *   engine_unavailable     → ENGINE_UNAVAILABLE     (not reached; nothing lost; the connection first)
 * (the limit and the unreachable service: remote-path R3, 2026-11-10). This is the ONE map: the generation lane, the
 * section-regeneration lane and the hero's own catch all read it, so a surface cannot say a
 * code differently from the lane that recorded it.
 *
 * The codes are spelled here, not imported, so the lanes that read this never pull the remote
 * leaf; `tests/lib/engineRefusal.test.js` holds each spelling to the transport's vocabulary.
 */
import { REFUSAL_REASONS } from './refusalReasons.js';

/** @type {Readonly<Record<string, string>>} */
const ENGINE_CODE_REASONS = Object.freeze({
  engine_version_retired: REFUSAL_REASONS.ENGINE_VERSION_RETIRED,
  engine_rate_limited: REFUSAL_REASONS.ENGINE_RATE_LIMITED,
  engine_signed_out_busy: REFUSAL_REASONS.ENGINE_SIGNED_OUT_BUSY,
  engine_unavailable: REFUSAL_REASONS.ENGINE_UNAVAILABLE,
  engine_remote_unsupported: REFUSAL_REASONS.ENGINE_UNSUPPORTED,
});

/**
 * What an `engine_remote_unsupported` request asked for, as COPY KEYS (never words: the words live
 * under `refusals.engineUnsupported.what` in copy/en.js, where the style walker and a translator
 * look), from the refusal's own `inputs` and `scope` (remote-path FU-3). The order is fixed —
 * neighbour, content, campaign — and a key appears once. `contentEnvironment` is a campaign's
 * settlement when its scope is 'campaign', and the account's custom content otherwise.
 * RefusalNotice resolves the keys and joins them with `refusals.engineUnsupported.join`.
 * @param {unknown} inputs
 * @param {unknown} scope
 * @returns {string[]|null} null when no input is one the reader can be told about
 */
export function unsupportedWhatKeys(inputs, scope) {
  const asked = new Set(Array.isArray(inputs) ? inputs : []);
  const customContent = asked.has('customContent') || asked.has('contentTunables')
    || (asked.has('contentEnvironment') && scope !== 'campaign');
  const keys = [
    asked.has('neighbour') ? 'neighbour' : null,
    customContent ? 'customContent' : null,
    asked.has('contentEnvironment') && scope === 'campaign' ? 'campaign' : null,
  ].filter(Boolean).map((k) => `refusals.engineUnsupported.what.${k}`);
  return keys.length ? keys : null;
}

/**
 * The refusal record an engine service failure is said as — `{ reason, vars }` — or null when
 * it has no sentence of its own (the generic failure then speaks). An unsupported request whose
 * inputs name nothing a reader asked for (a bad section, a non-string seed) is null too.
 * @param {unknown} error the rejection
 * @returns {{ reason: string, vars: Record<string, string|string[]>|null }|null}
 */
export function engineRefusalOf(error) {
  if (engineAccountInactive(error)) return { reason: REFUSAL_REASONS.ACCOUNT_INACTIVE_FORGE, vars: null };
  const err = /** @type {{ code?: unknown, inputs?: unknown, scope?: unknown }|null|undefined} */ (error);
  const reason = engineRefusalReason(err?.code);
  if (!reason) return null;
  if (reason !== REFUSAL_REASONS.ENGINE_UNSUPPORTED) return { reason, vars: null };
  const what = unsupportedWhatKeys(err?.inputs, err?.scope);
  return what ? { reason, vars: { what } } : null;
}

/** Every reason an engine service failure may be said as. @type {ReadonlyArray<string>} */
export const ENGINE_REFUSAL_REASONS = Object.freeze([
  ...new Set(Object.values(ENGINE_CODE_REASONS)), REFUSAL_REASONS.ACCOUNT_INACTIVE_FORGE,
]);

/**
 * THE ACCOUNT THAT IS NOT ACTIVE (ENGINE-CURE 5, unit B2): the transport's typed `engine_refused`
 * whose `serverError` is the function's own marker for it, and nothing else (a 403 without the
 * marker is said as before). The forge says `ACCOUNT_INACTIVE_FORGE`; a re-roll says
 * `ACCOUNT_INACTIVE_REROLL` (`sectionRerollRefusalOf`).
 * @param {unknown} error the rejection
 * @returns {boolean}
 */
export function engineAccountInactive(error) {
  const err = /** @type {{ code?: unknown, serverError?: unknown }|null|undefined} */ (error);
  return err?.code === 'engine_refused' && err?.serverError === 'Account is not active';
}

/**
 * The reasons of the one map above that are the GENERATION's sentence and not a re-roll's
 * (ENGINE-CURE 4, unit A; ENGINE CHECK 2 against T-3's clause (c)): the service not reached
 * (a server failure, a thrown fetch, no service configured) says "no settlement was made",
 * which is the generation's account. A re-roll has no sentence of its own for it, so it says
 * the re-roll's general failure.
 * @type {ReadonlySet<string>}
 */
const GENERATION_ONLY_REASONS = new Set([REFUSAL_REASONS.ENGINE_UNAVAILABLE]);

/**
 * THE SECTION RE-ROLL SAYS EVERY FAILURE (ENGINE-CURE 3; the chair's T-3). The refusal record a
 * failed re-roll through the engine service is said as, and never null:
 *   - a failure with a sentence of its own says it (`engineRefusalOf`, the one map above),
 *     unless that sentence is the generation's (`GENERATION_ONLY_REASONS`);
 *   - a refusal for size (`engine_refused` with HTTP 413, whatever its body) says
 *     REROLL_TOO_LARGE, because the general advice to try again is false for it;
 *   - a session that has ended (HTTP 401 `sign_in_required`) says REROLL_SIGNED_OUT;
 *   - any other failure (another refusal, a reply that cannot be read, the service not
 *     reached, no code at all) says REROLL_FAILED.
 * Kept apart from `engineRefusalOf` on purpose: the size sentence speaks of a re-roll, and the
 * generation lane and the hero read that map.
 * @param {unknown} error the rejection
 * @returns {{ reason: string, vars: Record<string, string|string[]>|null }}
 */
export function sectionRerollRefusalOf(error) {
  if (engineAccountInactive(error)) return { reason: REFUSAL_REASONS.ACCOUNT_INACTIVE_REROLL, vars: null };
  const own = engineRefusalOf(error);
  if (own && !GENERATION_ONLY_REASONS.has(own.reason)) return own;
  const err = /** @type {{ code?: unknown, status?: unknown, serverError?: unknown }|null|undefined} */ (error);
  if (err?.code === 'engine_refused' && err?.status === 413) {
    return { reason: REFUSAL_REASONS.REROLL_TOO_LARGE, vars: null };
  }
  if (err?.code === 'engine_refused' && err?.status === 401 && err?.serverError === 'sign_in_required') {
    return { reason: REFUSAL_REASONS.REROLL_SIGNED_OUT, vars: null };
  }
  return { reason: REFUSAL_REASONS.REROLL_FAILED, vars: null };
}

/**
 * Every reason the re-roll's lane clears on a served re-roll (remote-path FU-2): the reasons a
 * re-roll through the service may be said as, with the generation's unreachable sentence kept
 * among them as before, so a stale one is cleared as it was. @type {ReadonlyArray<string>}
 */
export const SECTION_REROLL_REFUSAL_REASONS = Object.freeze([
  ...ENGINE_REFUSAL_REASONS, REFUSAL_REASONS.REROLL_TOO_LARGE, REFUSAL_REASONS.REROLL_FAILED, REFUSAL_REASONS.REROLL_SIGNED_OUT,
  REFUSAL_REASONS.ACCOUNT_INACTIVE_REROLL,
]);

/**
 * The reason an engine service failure is said as, or null when its code has no sentence of
 * its own (the generic failure then speaks).
 * @param {unknown} code the rejection's `code`
 * @returns {string|null}
 */
export function engineRefusalReason(code) {
  return typeof code === 'string' && Object.hasOwn(ENGINE_CODE_REASONS, code)
    ? ENGINE_CODE_REASONS[code]
    : null;
}

/**
 * A SESSION THAT IS NO LONGER THE ACCOUNT'S (ENGINE-CURE 5, unit B1). The service refuses a
 * session another device has since claimed with its own marker in the body
 * (`supabase/functions/_shared/sessionGate.ts`), which the transport carries as `serverError`.
 * The product already has one answer for that: the store's `evictSession`, whose banner says why.
 * Every lane that reaches the service hands the page to it on this marker, and ONLY on it (a 401
 * without the marker is said as before), and records no refusal of its own: the lanes' own
 * sentences advise trying again, which a superseded session cannot do.
 * @param {unknown} error the rejection
 * @returns {boolean}
 */
export function engineSessionSuperseded(error) {
  const err = /** @type {{ code?: unknown, serverError?: unknown }|null|undefined} */ (error);
  return err?.code === 'engine_refused' && err?.serverError === 'session_superseded';
}
