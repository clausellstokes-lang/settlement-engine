/**
 * lib/townChangeRefusal.js: A CHANGE THE SERVER DID NOT ANSWER (EDIT SERVICE, 2026-12-23). A change that works a settlement over goes to the
 * engine service in a build that holds no forge (store/townEditSession.js). Where no answer of the door comes back, the press is told by one
 * of the codes below, each with its line in `copy/townPages.js :: refusalLine`. None of them is the door's: a refusal of the door
 * lets the choice go, and these leave the page as it stood before the press.
 */
import { engineAccountInactive, engineSessionSuperseded } from './engineRefusal.js';

/** The door itself that could not be loaded is no answer either (`store/townEditSession.js`). */
const UNANSWERED = Object.freeze(['server_busy', 'server_unreached', 'server_version', 'signed_out', 'session_superseded', 'account_inactive',
  'settlement_too_large', 'server_unanswered', 'door_unavailable']);

/** Is this the code of a press no door answered? @param {unknown} code @returns {boolean} */
export const isUnanswered = (code) => UNANSWERED.includes(String(code));

/**
 * The code a failure of the transport is told by (`lib/engineRemote.js :: runRemoteTownChange`).
 * @param {unknown} error the rejection @returns {string}
 */
export function townChangeCode(error) {
  if (engineSessionSuperseded(error)) return 'session_superseded';
  if (engineAccountInactive(error)) return 'account_inactive';
  const { code, status, serverError } = /** @type {{ code?: unknown, status?: unknown, serverError?: unknown }} */ (error ?? {});
  switch (code) {
    case 'engine_rate_limited':
    case 'engine_signed_out_busy': return 'server_busy';
    case 'engine_unavailable': return 'server_unreached';
    case 'engine_version_retired': return 'server_version';
    case 'engine_refused':
      if (serverError === 'sign_in_required') return 'signed_out';
      return status === 413 ? 'settlement_too_large' : 'server_unanswered';
    default: return 'server_unanswered';
  }
}
