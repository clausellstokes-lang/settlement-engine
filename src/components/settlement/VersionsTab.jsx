/**
 * VersionsTab.jsx: version history, DRAWN IN THE KIT'S DEVICES (LOOK NOTES B 1, 2026-12-15; the owner's order of
 * 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces").
 *
 * A worldbuilder running a 6-month arc wants to see what changed between
 * session 3 and session 8, and roll back if a player retconned
 * themselves out of an event. The save's `campaignState` already tracks
 * `editedAt / canonizedAt / lastExportAt`; this tab surfaces them as a
 * timeline + offers revert.
 *
 * Snapshots live in `save.versionHistory: [{ id, ts, label, snapshot }]`
 * , appended automatically before every committed dossier change
 * (settlementPendingEdits commit checkpoint) and before every revert.
 * Reverting creates a *new* snapshot from the old state (never
 * destructive: the critique was explicit about that).
 *
 * HONESTY NOTE (Wave R-1, atlas queue #18, now CLOSED by the BUILD).
 * R-1 found this tab's pitch selling two features that did not exist:
 * `recordSnapshot` was registered and armed but had no UI caller, and no
 * diff component existed. R-1 un-promised both rather than fake them. The
 * owner then ruled BUILD, and both now ship: the Take-a-snapshot control
 * below is `recordSnapshot`'s first user-facing caller, and VersionDiffView
 * (lazy leaf) is the side-by-side comparison. The pitch re-promises exactly
 * those two and nothing more.
 *
 * STILL FALSE, still unsold: canonize records NO snapshot (it stamps
 * `canonizedAt` and nothing else). tests/components/versionsTabPitchHonesty
 * holds that negative, and holds the two new promises positively, so the
 * copy and the shipped surface can never drift apart again in EITHER
 * direction.
 *
 * AT PARITY (the owner's tier law, 2026-11-09; the chair's ruling V3): the timeline,
 * compare, manual snapshot AND revert are every owner's. A revert restores the engine's
 * or the owner's own earlier state and authors nothing; law (1) is read narrowly as the
 * editor. The store records snapshots tier-blind (settlementSlice recordSnapshot).
 *
 * THE MAKER'S ALONE: the dossier registers this tab only with an owning save and never on
 * the player view (OutputContainer.jsx). Self-gates on `versionHistory` flag. Wraps the
 * existing campaignState data: no schema migration needed.
 *
 * THE FORM: a kit page; "Timeline" a section head with its address; each moment the kit's
 * entry, its kind and time in the margin key; every action the kit's verb; the typed name
 * on the kit's ruled slip; the generation receipt the kit's entry on a page of its own after
 * the timeline. The timeline's builder stays here unchanged; the other reads live in versionsView.js beside this file,
 * moved there unchanged.
 */

import { useState, useMemo, useRef, lazy, Suspense } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicVersions.css';
import { useStore } from '../../store/index.js';
import { flag } from '../../lib/flags.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { t } from '../../copy/index.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, Entry, Verb } from '../organic/Devices.jsx';
import { momentKeyOf, receiptLinesOf, DEFAULT_SNAPSHOT_LABEL } from './versionsView.js';

// The comparison view is the only heavy thing this tab can reach: it pulls the
// whole settlement-comparison derivation stack (system state, causal state,
// capacity, daily life). Behind its own React.lazy seam so a reader who never
// compares never pays for it. Pinned by tests/build/versionDiffLazy.test.js.
const VersionDiffView = lazy(() => import('./VersionDiffView.jsx'));

/** Build the displayed timeline entries from a save's campaignState +
 *  explicit versionHistory + the most-recent edit. Pure for testability. */
export function buildVersionTimeline(save) {
  const entries = [];
  if (!save) return entries;

  const cs = save.campaignState || {};

  // Explicit snapshots (if present): these are the user-saved or auto-
  // saved checkpoints we'd revert TO.
  if (Array.isArray(save.versionHistory)) {
    for (const v of save.versionHistory) {
      // PAYLOAD SPELLING. `recordSnapshot` writes the frozen content under
      // `settlement` (settlementSlice.js); this builder only ever read
      // `snapshot`, so every REAL store-written entry arrived here with an
      // undefined payload. Nothing noticed while revert addressed snapshots by
      // id alone, but the comparison view reads the payload, so the two
      // spellings are reconciled here: the store's `settlement` first, the
      // legacy/fixture `snapshot` as fallback.
      const payload = v.settlement ?? v.snapshot;
      entries.push({
        id: v.id || `snap_${v.ts || ''}`,
        ts: v.ts,
        label: v.label || 'Snapshot',
        kind: 'snapshot',
        revertable: true,
        snapshot: payload,
        // Only an entry that actually carries content can be compared.
        comparable: payload != null,
      });
    }
  }

  // Lifecycle milestones, derived from campaignState fields.
  if (cs.canonizedAt) {
    entries.push({
      id: 'canonized',
      ts: cs.canonizedAt,
      label: 'Canonized. Every event from here joins the campaign log.',
      kind: 'canonize',
      revertable: false,
    });
  }
  if (cs.lastExportAt) {
    entries.push({
      id: 'exported',
      ts: cs.lastExportAt,
      label: 'Exported (PDF / JSON / AI prompt)',
      kind: 'export',
      revertable: false,
    });
  }
  if (cs.editedAt) {
    entries.push({
      id: 'edited',
      ts: cs.editedAt,
      label: 'Last edited',
      kind: 'edit',
      revertable: false,
    });
  }
  if (save.savedAt) {
    entries.push({
      id: 'saved',
      ts: typeof save.savedAt === 'number' ? new Date(save.savedAt).toISOString() : save.savedAt,
      label: 'Saved',
      kind: 'save',
      revertable: false,
    });
  }

  // Sort most-recent first.
  return entries.sort((a, b) => {
    const at = a.ts ? new Date(a.ts).getTime() : 0;
    const bt = b.ts ? new Date(b.ts).getTime() : 0;
    return bt - at;
  });
}

/**
 * THE GENERATION RECEIPT (moved here from the Outlook tab in the UX consolidation of
 * 2026-10-30, RULINGS-T2 T2-14; RUBRIC R1, R6). It audits the GENERATOR, not the town: whether
 * the dossier agrees with its own world law and canonical ledgers, checks passed, repairs
 * recorded, tensions preserved, formal judgments. Reachable on the record's own history page,
 * off the page a DM plays from. Renders under every branch of this tab (flag off, locked,
 * open), because the receipt is the record's and not a paid feature; it is reference, so the
 * block law (X-16 rung 5, BUILD-W2-BLOCKLAW U6) puts it after the timeline, not above it.
 * @param {{ settlement: any }} props
 */
function GenerationReceipt({ settlement }) {
  const r = receiptLinesOf(settlement);
  if (!r) return null;
  return (
    <Surface as="section" data-testid="generation-receipt" className="lk-page lk-versions-page lk-versions-receipt">
      <Entry className={r.needsReview ? 'lk-versions-review' : undefined} name={r.title}
        particulars={<span className="lk-versions-profile">{r.profile}</span>}>
        <p>{r.counts}</p>
        {r.formal && <p>{r.formal}</p>}
        {r.fails.map(f => <p key={f.key} className="lk-versions-flag">{f.line}</p>)}
        {r.reviews.map(f => <p key={f.key} className="lk-versions-flag">{f.line}</p>)}
      </Entry>
    </Surface>
  );
}

export default function VersionsTab({ save }) {
  return (
    <>
      <VersionsTimeline save={save} />
      <GenerationReceipt settlement={save?.settlement} />
    </>
  );
}

function VersionsTimeline({ save }) {
  const enabled = flag('versionHistory');
  const revertToSnapshot = useStore(s => s.revertToSnapshot);
  const recordSnapshot = useStore(s => s.recordSnapshot);
  const [confirmRevert, setConfirmRevert] = useState(null);
  const [revertError, setRevertError] = useState(null);
  const reverting = useRef(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [snapshotError, setSnapshotError] = useState(null);
  // Ids of the snapshots picked for comparison, oldest pick first. Two is the
  // whole vocabulary: a third pick drops the oldest, so the control never needs
  // a "clear then start over" step.
  const [compareIds, setCompareIds] = useState([]);

  const entries = useMemo(() => buildVersionTimeline(save), [save]);

  // Resolve the picked ids against the CURRENT timeline every render: a snapshot
  // can leave the timeline while selected (the cap is 50, newest kept), and a
  // dangling id must degrade to "not comparing", never to a stale payload.
  const comparePair = useMemo(() => {
    const picked = compareIds
      .map(id => entries.find(e => e.id === id && e.comparable))
      .filter(Boolean);
    if (picked.length < 2) return null;
    const [a, b] = picked;
    const at = a.ts ? new Date(a.ts).getTime() : 0;
    const bt = b.ts ? new Date(b.ts).getTime() : 0;
    return at <= bt ? { earlier: a, later: b } : { earlier: b, later: a };
  }, [compareIds, entries]);

  // The snapshot lever writes onto the SAVED entry's timeline. With no save
  // there is no `save.versionHistory` for this tab to read back, so offering
  // the button would record into the draft sibling and show the user nothing.
  const canSnapshot = Boolean(save?.id);
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) the versions are read; no snapshot, no revert

  const toggleCompare = (entryId) => {
    setCompareIds(prev => (
      prev.includes(entryId)
        ? prev.filter(id => id !== entryId)
        : [...prev, entryId].slice(-2)
    ));
  };

  const handleSnapshot = () => {
    if (typeof recordSnapshot !== 'function') {
      setSnapshotError(t('errors.snapshotRecordUnavailable'));
      return;
    }
    const typed = snapshotLabel.trim();
    const result = recordSnapshot({
      saveId: save?.id || null,
      kind: 'manual',
      label: typed || DEFAULT_SNAPSHOT_LABEL,
    });
    if (!result?.ok) {
      setSnapshotError(t('errors.snapshotRecordFail'));
      return;
    }
    setSnapshotLabel('');
    setSnapshotError(null);
  };

  const handleRevert = (snapshotId) => {
    if (!snapshotId || typeof revertToSnapshot !== 'function') {
      setRevertError(t('errors.snapshotRestoreUnavailable'));
      return;
    }
    const settle = (ok) => {
      if (!ok) {
        setRevertError(t('errors.snapshotRestoreFail'));
        return;
      }
      setConfirmRevert(null);
      setRevertError(null);
    };
    if (reverting.current) return;
    const answer = revertToSnapshot({ saveId: save?.id || null, snapshotId });
    if (typeof answer?.then !== 'function') { settle(answer); return; }
    // H3 (LIFT 3): a shared town's hides are written before the restore, so the answer comes later; one restore at a time
    reverting.current = true;
    answer.catch(() => false).then((ok) => { reverting.current = false; settle(ok); });
  };

  if (!enabled) {
    return (
      <Surface as="article" className="lk-page lk-versions-page">
        <p className="lk-versions-line">Under development</p>
      </Surface>
    );
  }

  return (
    <Surface as="article" className="lk-page lk-versions-page">
      <div className="lk-versions-head">
        <SectionHead id="versions-timeline">Timeline</SectionHead>
        <span className="lk-versions-count">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>
      {revertError && <p className="lk-versions-error">{revertError}</p>}
      {snapshotError && <p className="lk-versions-error">{snapshotError}</p>}

      {/* The manual snapshot lever. recordSnapshot has been registered and armed
          (undoToken revertToSnapshot) since Track K; this is its first
          user-facing caller. */}
      {phone ? null : canSnapshot ? (
        <div className="lk-versions-lever">
          <label htmlFor="version-snapshot-label" className="lk-versions-label">
            Name this moment (optional)
            <input
              id="version-snapshot-label"
              type="text"
              className="lk-search lk-versions-field"
              // The wrapping label carries the same words for sighted readers;
              // the explicit aria-label is the house idiom for a text input
              // (CatalogPicker) and is what the a11y lint reads.
              aria-label="Name this moment (optional)"
              value={snapshotLabel}
              maxLength={80}
              onChange={e => setSnapshotLabel(e.target.value)}
              placeholder={DEFAULT_SNAPSHOT_LABEL}
            />
          </label>
          <Verb onAction={handleSnapshot}>Take a snapshot</Verb>
        </div>
      ) : (
        <p className="lk-versions-line">
          Save this settlement to start taking snapshots of it.
        </p>
      )}

      {/* The comparison. Rendered above the timeline so the answer sits where
          the reader is looking after picking the second snapshot. */}
      {comparePair && (
        <Suspense fallback={
          <p className="lk-versions-line">
            Working out what changed.
          </p>
        }>
          <VersionDiffView
            earlier={comparePair.earlier}
            later={comparePair.later}
            onClose={() => setCompareIds([])}
          />
        </Suspense>
      )}

      {entries.length === 0 ? (
        <p className="lk-versions-line">
          No history yet. A snapshot starts the timeline.
        </p>
      ) : (
        <div className="lk-versions-moments">
          {entries.map((e, i) => (
            <Entry key={`${e.id}_${e.ts || i}`} className="lk-versions-moment" margin={momentKeyOf(e)} name={e.label}>
              {e.revertable && (
                confirmRevert === e.id && !phone ? (
                  <p className="lk-versions-actions">
                    <span className="lk-versions-confirm">
                      Revert to this snapshot? A new snapshot is taken first.
                    </span>
                    <Verb onAction={() => handleRevert(e.id)}>Revert</Verb>
                    <Verb onAction={() => setConfirmRevert(null)}>Cancel</Verb>
                  </p>
                ) : (
                  <p className="lk-versions-actions">
                    {!phone && <Verb onAction={() => setConfirmRevert(e.id)}>Revert to this snapshot</Verb>}
                    {e.comparable && (
                      <Verb pressed={compareIds.includes(e.id)} onAction={() => toggleCompare(e.id)}>
                        {compareIds.includes(e.id) ? 'Comparing this' : 'Compare'}
                      </Verb>
                    )}
                  </p>
                )
              )}
            </Entry>
          ))}
        </div>
      )}
    </Surface>
  );
}
