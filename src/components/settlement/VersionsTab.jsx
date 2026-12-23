/**
 * VersionsTab.jsx: version history, DRAWN IN THE KIT'S DEVICES (LOOK NOTES B 1, 2026-12-15; the owner's order of
 * 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces").
 *
 * A worldbuilder running a 6-month arc wants to see what changed between
 * session 3 and session 8, and roll back if a player retconned
 * themselves out of an event. The page lists the snapshots (and, on an old
 * canon settlement, the day it was canonized) and offers a restore.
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
 * THE FORM: a kit page; "Versions" a section head with its address; each moment the kit's
 * entry, its time in the margin key; every action the kit's verb; the typed name on the kit's
 * ruled slip; a restore asked in place (primitives/InPlaceQuestion.jsx). The list's builder is
 * here; the other reads live in versionsView.js beside this file.
 */

import { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react'; import { usedTool } from '../../lib/usage.js';
import '../../styles/organicDevices.css';
import '../../styles/organicVersions.css';
import { useStore } from '../../store/index.js';
import { flag } from '../../lib/flags.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { t } from '../../copy/index.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, Entry, Verb } from '../organic/Devices.jsx';
import { formatTs, shownLabel, DEFAULT_SNAPSHOT_LABEL } from './versionsView.js';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';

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
        label: shownLabel(v.label),
        kind: 'snapshot',
        revertable: true,
        snapshot: payload,
        // Only an entry that actually carries content can be compared.
        comparable: payload != null,
      });
    }
  }

  // The one dated line that is not a snapshot: an old canon settlement's (NEW WORDS 16, sheet 10 row 1162: the lines
  // "Saved", "Last edited" and "Exported" are not printed; the record keeps their days).
  if (cs.canonizedAt) {
    entries.push({
      id: 'canonized',
      ts: cs.canonizedAt,
      label: 'Canonized. Every event from here joins the campaign log.',
      kind: 'canonize',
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

export default function VersionsTab({ save }) {
  return <VersionsTimeline save={save} />;
}

function VersionsTimeline({ save }) {
  const enabled = flag('versionHistory');
  const revertToSnapshot = useStore(s => s.revertToSnapshot);
  const recordSnapshot = useStore(s => s.recordSnapshot);
  const [confirmRevert, setConfirmRevert] = useState(null);
  // the refusal of a restore, by the snapshot it was pressed on (row 1179: said beside what was pressed)
  const [revertError, setRevertError] = useState(null);
  const reverting = useRef(false);
  const [restoredId, setRestoredId] = useState(null);
  useEffect(() => {
    if (!restoredId) return undefined;
    const timer = setTimeout(() => setRestoredId(null), 1800);
    return () => clearTimeout(timer);
  }, [restoredId]);
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [snapshotError, setSnapshotError] = useState(null);
  // Ids of the snapshots picked for comparison, oldest pick first. Two is the
  // whole vocabulary: a third pick drops the oldest, so the control never needs
  // a "clear then start over" step.
  const [compareIds, setCompareIds] = useState([]);

  const entries = useMemo(() => buildVersionTimeline(save), [save]);
  // "Compare" stands only once there are two to compare (row 1166)
  const comparableCount = entries.filter(e => e.comparable).length;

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
      setSnapshotError(t('errors.snapshotRecordFail'));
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
    setSnapshotLabel(''); usedTool('versions', 'saved');
    setSnapshotError(null);
  };

  const handleRevert = (snapshotId) => {
    const refuse = (words) => { setConfirmRevert(snapshotId); setRevertError({ id: snapshotId, words }); };
    setRestoredId(null);
    if (!snapshotId || typeof revertToSnapshot !== 'function') {
      refuse(t('errors.snapshotRestoreFail'));
      return;
    }
    const settle = (ok) => {
      if (!ok) {
        refuse(t('errors.snapshotRestoreFail'));
        return;
      }
      setConfirmRevert(null);
      setRevertError(null);
      setRestoredId(snapshotId);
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
        <SectionHead id="versions-timeline">Versions</SectionHead>
      </div>
      {!phone && canSnapshot && (
        <p className="lk-versions-line">
          Saving takes no snapshot, so take one before you add to the settlement. The newest 50 are kept.
        </p>
      )}

      {/* The manual snapshot lever. recordSnapshot has been registered and armed
          (undoToken revertToSnapshot) since Track K; this is its first
          user-facing caller. */}
      {phone ? null : canSnapshot ? (
        <div className="lk-versions-lever">
          <label htmlFor="version-snapshot-label" className="lk-versions-label">
            Name this snapshot (optional)
            <input
              id="version-snapshot-label"
              type="text"
              className="lk-search lk-versions-field"
              // The wrapping label carries the same words for sighted readers;
              // the explicit aria-label is the house idiom for a text input
              // (CatalogPicker) and is what the a11y lint reads.
              aria-label="Name this snapshot (optional)"
              value={snapshotLabel}
              maxLength={80}
              onChange={e => setSnapshotLabel(e.target.value)}
              placeholder={DEFAULT_SNAPSHOT_LABEL}
            />
          </label>
          <Verb onAction={handleSnapshot}>Take a snapshot</Verb>
          {snapshotError && <p role="alert" className="lk-versions-error">{snapshotError}</p>}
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
            Comparing the two snapshots…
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
          No snapshots yet.
        </p>
      ) : (
        <div className="lk-versions-moments">
          {entries.map((e, i) => (
            <Entry key={`${e.id}_${e.ts || i}`} className="lk-versions-moment" margin={formatTs(e.ts)} name={e.label}>
              {e.revertable && (
                confirmRevert === e.id && !phone ? (
                  <>
                    <InPlaceQuestion
                      tone="warning"
                      title="Restore this snapshot?"
                      body="A new snapshot is taken first. Your own words, your notes and the narration stay as they are."
                      cancelLabel="Cancel"
                      confirmLabel="Restore"
                      restoreId={`verb-restore-${e.id}`}
                      onCancel={() => { setConfirmRevert(null); setRevertError(null); }}
                      onConfirm={() => handleRevert(e.id)}
                    />
                    {revertError?.id === e.id && <p role="alert" className="lk-versions-error">{revertError.words}</p>}
                  </>
                ) : (
                  <p className="lk-versions-actions">
                    {!phone && (restoredId === e.id
                      ? <span role="status" className="lk-versions-line">Restored</span>
                      : <Verb id={`verb-restore-${e.id}`} onAction={() => { setRevertError(null); setConfirmRevert(e.id); }}>Restore this snapshot</Verb>)}
                    {e.comparable && comparableCount > 1 && (
                      <Verb pressed={compareIds.includes(e.id)} onAction={() => toggleCompare(e.id)}>
                        {compareIds.includes(e.id) ? 'Comparing this' : 'Compare'}
                      </Verb>
                    )}
                    {compareIds.length === 1 && compareIds[0] === e.id && comparableCount > 1 && (
                      <span className="lk-versions-line">Choose a second snapshot.</span>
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
