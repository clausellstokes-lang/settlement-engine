/**
 * partyLiveStamp.js — the players' page's live poll (LIVE, the owner's request of 2026-12-05:
 * "the player page (if toggled update it real time) updates in real time even if the player has
 * it open"; the chair's ruling: shape A, the stamp poll, the party link only).
 *
 * While a party link's page is open, VISIBLE and its game master has turned "Update open pages
 * live" on, this asks the server for the link's stamp (get_unlisted_dossier_version: an opaque
 * random value, or null) every PARTY_LIVE_POLL_MS. When the stamp differs from the one it last
 * saw, it calls `onChanged()` with NO argument: the stamp is never content, and the page re-reads
 * the town through the same guarded read it opened with. A hidden tab asks nothing; becoming
 * visible or coming back online asks at once. A failed ask doubles the wait, up to
 * PARTY_LIVE_MAX_BACKOFF_MS; the next good answer returns it to PARTY_LIVE_POLL_MS. A failure marked
 * `permanent` (a server without the stamp's read) stops the poll quietly. The poll
 * compares state, not events, so nothing is missed across a dropped connection.
 *
 * Pure of React: the hook (hooks/usePartyLiveRefresh.js) starts and stops it.
 */

/** The ask's cadence while visible (the owner was told "within a few seconds"). */
export const PARTY_LIVE_POLL_MS = 5000;
/** The longest wait after repeated failures. */
export const PARTY_LIVE_MAX_BACKOFF_MS = 60000;

/**
 * @param {{
 *   slug: string,
 *   fetchVersion: (slug: string) => Promise<string|null>,
 *   onChanged: () => void,
 *   env?: { setTimeout?: typeof setTimeout, clearTimeout?: typeof clearTimeout, document?: any, window?: any },
 * }} options
 * @returns {{ start: () => void, stop: () => void }}
 */
export function createPartyLivePoller({ slug, fetchVersion, onChanged, env = {} }) {
  const setT = env.setTimeout || globalThis.setTimeout.bind(globalThis);
  const clearT = env.clearTimeout || globalThis.clearTimeout.bind(globalThis);
  const doc = env.document !== undefined ? env.document : (typeof document !== 'undefined' ? document : null);
  const win = env.window !== undefined ? env.window : (typeof window !== 'undefined' ? window : null);

  let stopped = true;
  let timer = null;
  let inFlight = false;
  let hasBaseline = false;
  /** @type {string|null} */
  let baseline = null;
  let delay = PARTY_LIVE_POLL_MS;

  const hidden = () => !!doc && doc.visibilityState === 'hidden';

  function schedule(ms) {
    if (timer !== null) clearT(timer);
    timer = setT(() => { timer = null; void tick(); }, ms);
  }

  async function tick() {
    if (stopped || inFlight) return;
    if (timer !== null) { clearT(timer); timer = null; }
    // A hidden tab asks nothing and keeps no timer; becoming visible asks at once.
    if (hidden()) return;
    inFlight = true;
    let version;
    let failed = false;
    let permanent = false;
    try {
      version = await fetchVersion(slug);
    } catch (err) {
      failed = true;
      permanent = !!(err && /** @type {any} */ (err).permanent);
    } finally {
      inFlight = false;
    }
    if (stopped) return;
    if (permanent) { stop(); return; }
    if (failed) {
      delay = Math.min(delay * 2, PARTY_LIVE_MAX_BACKOFF_MS);
    } else {
      delay = PARTY_LIVE_POLL_MS;
      const next = typeof version === 'string' && version ? version : null;
      if (!hasBaseline) {
        hasBaseline = true;
        baseline = next;
      } else if (next !== baseline) {
        baseline = next;
        onChanged();
      }
    }
    if (!hidden()) schedule(delay);
  }

  const onVisibility = () => { if (!hidden()) void tick(); };
  const onOnline = () => { void tick(); };

  function stop() {
    stopped = true;
    if (timer !== null) { clearT(timer); timer = null; }
    doc?.removeEventListener?.('visibilitychange', onVisibility);
    win?.removeEventListener?.('online', onOnline);
  }

  return {
    start() {
      if (!stopped) return;
      stopped = false;
      doc?.addEventListener?.('visibilitychange', onVisibility);
      win?.addEventListener?.('online', onOnline);
      void tick();
    },
    stop,
  };
}
