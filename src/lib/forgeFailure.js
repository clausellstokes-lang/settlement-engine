/**
 * forgeFailure.js - a forge that failed: which failure it was, and what is told of it.
 *
 * TWO ROADS. The event `generation_failed` counts every one, with a true reason, the last step that finished, the time and
 * the settings as codes. A crash report goes out for those that are a fault of ours, one for each, with the seed: a refusal
 * the service names, a lost connection and a file gone after a new release stay counts.
 * Beside them two faults that throw nothing: a record without one of its parts, and a record whose own check found that it does
 * not hold together.
 */
import { engineRefusalOf, engineSessionSuperseded } from './engineRefusal.js';
import { reportError } from './errorReporter.js';
import { noFaultOfOurs } from './brokenDossier.js';
import { isChunkLoadError } from './staleDeploy.js';
import { forgeReason } from './usageReasons.js';

/**
 * Which failure of ours this is, or null where it is none.
 * @param {any} error
 * @param {'before'|'run'|'after'} phase where the forge stood when it was thrown
 * @returns {'before'|'run'|'after'|'server'|'reply'|'no_answer'|null}
 */
export function forgeFault(error, phase) {
  const code = error?.code;
  if (code === 'engine_unavailable') {
    if (error.late) return globalThis.navigator?.onLine === false ? null : 'no_answer';
    return error.cause ? null : 'server'; // `cause`: the request never got there
  }
  if (engineSessionSuperseded(error) || engineRefusalOf(error) || code === 'protocol_mismatch' || noFaultOfOurs(error)) return null;
  if (code === 'engine_refused') return error.serverError === 'generation_failed' ? 'run' : 'server';
  if (code === 'engine_reply_invalid') return 'reply';
  return phase;
}

/** The reason as the event says it: the fault, else the refusal or what was lost. @param {any} error @param {string|null} fault */
export function forgeFailureReason(error, fault) {
  if (fault) return `forge_${fault}`;
  if (engineSessionSuperseded(error)) return 'session_moved';
  if (isChunkLoadError(error) || error?.code === 'protocol_mismatch') return 'stale_build';
  return forgeReason(engineRefusalOf(error)?.reason ?? 'engine_unavailable');
}

/** The parts every forged record has (tests/lib/forgeFailure.test.js forges each size and holds this list to it). */
export const WHOLE_PARTS = Object.freeze(['name', 'tier', 'population', 'config', 'institutions', 'npcs', 'relationships', 'powerStructure',
  'economicState', 'economicViability', 'availableServices', 'resourceAnalysis', 'defenseProfile', 'history', 'generationCoherenceReceipt']);

/** @param {any} settlement @returns {string[]} the parts it lacks, as codes */
export const missingParts = (settlement) => WHOLE_PARTS.filter((part) => settlement?.[part] == null)
  .map((part) => part.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`));

/** The marks of a check and of a judgement that found something. */
const FOUND = new Set(['fail', 'needs_review']);

/**
 * What the forge's own check says of a record (its `generationCoherenceReceipt`): the status, the codes of the checks and
 * judgements that found something, and how many repairs were made. A finding's words and path hold names and are never read.
 * @param {any} settlement
 * @returns {{ check_status?: string, check_found?: string[], check_repairs?: number }}
 */
export function checkSaid(settlement) {
  const receipt = settlement?.generationCoherenceReceipt;
  if (!receipt) return {};
  const word = (/** @type {unknown} */ v) => (typeof v === 'string' && /^[a-z][a-z_]{1,39}$/.test(v) ? v : 'other');
  const found = [...(receipt.checks || []), ...(receipt.judgments || [])].filter((row) => FOUND.has(row?.status)).map((row) => word(row?.id));
  return { check_status: word(receipt.status), check_found: [...new Set(found)].slice(0, 30), check_repairs: Array.isArray(receipt.repairs) ? receipt.repairs.length : 0 };
}

/**
 * Tell of a forge that threw. @param {any} error @param {string|null} fault what `forgeFault` said @param {string} seed
 * @param {string|null|undefined} lastStep the last step that finished
 */
export function tellForgeFault(error, fault, seed, lastStep) {
  if (!fault) return;
  reportError(error, {
    kind: `dossier.forge.${fault}`, seed,
    codes: [lastStep && `after_${lastStep}`, error?.status && `status_${error.status}`, error?.serverError].filter(Boolean),
  });
}

/** Tell of a record that came whole through the forge and is none, or does not hold together. @param {any} settlement @param {string} seed */
export function tellUnsoundRecord(settlement, seed) {
  try {
    const missing = missingParts(settlement);
    if (missing.length) { reportError(new Error('missing'), { kind: 'dossier.forge.record', seed, codes: missing }); return; }
    const { check_status: status, check_found: found = [] } = checkSaid(settlement);
    // A check that found something makes the record unsound. A judgement alone (two lines of it disagree; 5 of 254 births on 2026-12-25) leaves it
    // sound by its own word: told by a kind of its own, which the staff page's line that warns does not count.
    if (status === 'needs_review' || found.length) reportError(new Error('found'), { kind: status === 'needs_review' ? 'dossier.forge.check' : 'dossier.forge.doubt', seed, codes: [`${status}`, ...found] });
  } catch { /* the settlement stands, told or not */ }
}
