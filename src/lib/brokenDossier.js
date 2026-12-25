/**
 * brokenDossier.js - a dossier's failure that no boundary catches, told to the site's owner.
 *
 *   catch (error) { tellBroken('edit.change', error, settlement._seed); }
 *
 * The first word is a kind of lib/reportKinds.js without its 'dossier.'. What the visitor sees is the caller's own
 * matter: nothing here answers, waits or throws. A lost or a slow connection, a limit, an ended sign-in and a file gone after a new
 * release are no fault of ours and are not told.
 */
import { reportError } from './errorReporter.js';
import { isChunkLoadError } from './staleDeploy.js';
import { sendReason } from './usageReasons.js';

/** The words and the codes of a sign-in that has ended, as the database and its client say them. */
const SIGNED_OUT = /jwt expired|jwt is expired|invalid jwt|auth session missing|not authenticated|not signed in|must be signed in|sign in (?:again|to)|refresh token/i;

/** @param {unknown} error @returns {boolean} */
export function noFaultOfOurs(error) {
  const e = /** @type {any} */ (error);
  if ((e?.code ?? e?.cause?.code) === '57014') return false; // the database took too long: no lost connection, though it says "timeout"
  return isChunkLoadError(e) || e?.name === 'AbortError' || e?.status === 401 || e?.code === 'auth_session_changed' || SIGNED_OUT.test(String(e?.message || ''))
    || e?.code === 'open_waited' || ['limit', 'offline', 'too_many'].includes(sendReason(e));
}

/**
 * @param {string} kind what broke, a kind of lib/reportKinds.js without its first word
 * @param {unknown} error
 * @param {unknown} [seed] the seed of the settlement it broke in, null where there is none to give; left out, or not known on an older
 *   settlement, the one that stands open is named
 * @param {string[]} [codes] codes of closed lists that say more
 */
export function tellBroken(kind, error, seed, codes) {
  try {
    if (!noFaultOfOurs(error)) reportError(error, { kind: `dossier.${kind}`, codes, ...(seed === undefined ? null : { seed }) });
  } catch { /* a report never breaks what it reports on */ }
}
