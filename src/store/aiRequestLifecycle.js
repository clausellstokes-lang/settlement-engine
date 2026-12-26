/**
 * Shared AI request lifecycle policy and presentation copy.
 *
 * Narrative and Progression each have different payloads but share
 * the same stale-request law: only the current request for the current save may
 * commit. A request whose view moved may release the loading lock; a superseded
 * request touches nothing.
 */

export const NARRATIVE_FIELD_LABELS = Object.freeze({
  thesis: 'Writing the settlement\u2019s identity',
  opening: 'Writing the arrival scene',
  coherenceNotes: 'Writing what the facts leave out',
  institutions: 'Writing the institutions',
  'powerStructure.factions': 'Writing the powers',
  npcs: 'Writing the NPCs',
  stress: 'Writing the crises',
  'powerStructure.conflicts': 'Writing the conflicts',
  history: 'Writing the history',
  safety: 'Writing safety and crime',
  identityMarkers: 'Writing what sets it apart',
  frictionPoints: 'Writing the grievances',
  connectionsMap: 'Writing the connections',
  dmCompass: 'Writing the guidance',
  narrativeNotes: 'Writing a note for each page',
});

/** The credits do not reach: the page's own refusal, and the service's (generate-narrative/index.ts) in the same words. */
export const creditsShortWords = (cost, balance) => `You need ${cost} ${cost === 1 ? 'credit' : 'credits'} for this. You have ${balance}.`;

/** The wait before the first part arrives. */
export const FIRST_AI_PROGRESS = 'Reading the settlement\u2026';
export const WRITING_AI_PROGRESS = 'Writing\u2026';
export const LAST_AI_PROGRESS = 'Checking names and numbers\u2026';

export function aiRequestDisposition(get, requestId, saveId) {
  if ((get().aiRequestId || 0) !== requestId) return 'abandon';
  if (String(get().activeSaveId) !== String(saveId)) return 'release';
  return 'commit';
}

/**
 * A failed paid request may have been refunded server-side. Refresh the ledger
 * without blocking teardown, and re-check request identity before landing it.
 */
export function resyncCreditBalanceAfterFailure(get, requestId, saveId) {
  rereadCreditBalance(get, () => aiRequestDisposition(get, requestId, saveId) === 'commit');
}

/** The balance is the account's and no page's: read again from the server, and landed while `still` holds. */
export function rereadCreditBalance(get, still = () => true) {
  import('../lib/stripe.js')
    .then(({ fetchCreditBalance }) => fetchCreditBalance())
    .then((balance) => {
      if (
        typeof balance === 'number'
        && still()
      ) {
        get().setCreditBalance(balance);
      }
    })
    .catch(() => {
      // Best effort; ordinary account hydration repairs the balance later.
    });
}
