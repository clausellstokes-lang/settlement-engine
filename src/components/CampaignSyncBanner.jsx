/**
 * CampaignSyncBanner.jsx — the durable-outbox status chip (Track K §C3).
 *
 * persistSaveUpdate is now an enqueue+drain against a durable outbox: a save
 * commits locally in one frame, then the cloud catches up in the background and
 * survives a tab close. This chip is the reconcile surface for that queue —
 * fail-visible, never fail-silent:
 *   • while writes are in flight it shows a quiet "Saving n change(s)…";
 *   • when writes park after exhausting their backoff it turns to a warning with
 *     the failed count and "Try again" (revive the parked ops + re-drain).
 *
 * It remains a live region (the auth Alert precedent): assertive when something
 * failed, polite while merely syncing. `campaignSyncError` (the pre-C3 boolean
 * banner) still carries the human message and is retained here unchanged.
 */
import { useStore } from '../store/index.js';
import Button from './primitives/Button.jsx';
import { Notice } from './SiteNotices.jsx'; import { viewerCanAuthor } from '../lib/viewerAuthority.js';

export default function CampaignSyncBanner() {
  const error = useStore(s => s.campaignSyncError);
  // a plan without campaigns has none that could fail to load
  const loadError = useStore(s => (viewerCanAuthor(s) ? s.campaignLoadError : null));
  const status = useStore(s => s.outboxStatus) || { queued: 0, failed: 0, inflight: 0 };
  const clear = useStore(s => s.clearCampaignSyncError);
  const retryOutbox = useStore(s => s.retryOutbox);
  const loadCampaigns = useStore(s => s.loadCampaigns);

  const failed = status.failed || 0;
  const syncing = (status.queued || 0) + (status.inflight || 0);
  const danger = !!error || !!loadError || failed > 0;

  // Nothing pending and nothing failed → nothing to say.
  if (!danger && syncing === 0) return null;

  // ONE SENTENCE CARRIES THE COUNT, and a failure is told alone (the second pass, row 1018).
  const changes = (n) => `${n} ${n === 1 ? 'change' : 'changes'}`;
  const message = loadError?.message
    || (failed > 0 && `${changes(failed)} ${failed === 1 ? 'was' : 'were'} not saved to your account. Check your connection, then try again.`)
    || error
    || `Saving ${changes(syncing)}…`;
  const retry = () => {
    const work = [];
    try {
      if (loadError && typeof loadCampaigns === 'function') {
        work.push(Promise.resolve(loadCampaigns()));
      }
      if (typeof retryOutbox === 'function') {
        work.push(Promise.resolve(retryOutbox()));
      }
    } catch (retryError) {
      work.push(Promise.reject(retryError));
    }
    // Both store actions own their visible error state. allSettled prevents a
    // recovery button from creating an unhandled rejection if either transport
    // fails again; the banner remains visible for another attempt.
    void Promise.allSettled(work);
  };

  return (
    <Notice
      role={danger ? 'alert' : 'status'}
      live={danger ? 'assertive' : 'polite'}
      failed={danger}
      actions={danger ? <Button variant="secondary" size="lg" onClick={retry} style={{ minHeight: 44 }}>Try again</Button> : null}
      onDismiss={danger ? clear : null}
    >
      {message}
    </Notice>
  );
}
