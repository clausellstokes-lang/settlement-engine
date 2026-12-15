/**
 * NarrativeArchivePanel — the read side of the event-keyed narrative archive
 * (`aiData.eventNarrativeSnapshots`), Wave R-2, atlas A20 / VI.2 #39b.
 *
 * WHAT THE RECORD IS: when a canon event lands on a save that carries a
 * settlement narrative, both writers (the settlementSlice applyEvent tail and
 * canonEventCommandTransaction) stamp the narrative that stood BEFORE that
 * event into the save's durable aiData archive, keyed by the event's id —
 * same-eventId replacement, then FIFO-capped at the last 10 (the shared
 * appendEventNarrativeSnapshot helper). Until this panel the archive was
 * write-only: paid AI prose no surface read.
 *
 * READ-ONLY: a pure projection of the save row it is handed. No store access,
 * no operations, no persistence — so it needs no operationRegistry row.
 *
 * WHAT "the archived text" MEANS HERE: the snapshot's thesis — the house
 * convention for a narrative snapshot's readable through-line (lib/chronicle.js
 * summaryText = thesis; ChroniclePanel's EntryCard renders the same field).
 * The full pre-event narrative object is retained in the record; this reader
 * deliberately shows the through-line, not a re-render of every tab.
 *
 * RETENTION NOTE: the "holds only the last 10" sentence carries the R-1 cap
 * disclosure (staleNarrative.body, src/copy/en.js) to the reader surface, as
 * that copy block's comment promised. tests/components/narrativeArchivePanel
 * pins the sentence to the live MAX_EVENT_NARRATIVE_SNAPSHOTS constant.
 *
 * NO NATIVE TOOLTIP HERE (Wave R-3 ruling, vetoable): the entry heading first
 * shipped with a native `title` attribute holding the raw stamped eventId, which
 * tripped the shrink-only native-tooltip census in
 * tests/domain/guidanceRegistry.walker (488 vs a baseline of 487, and baselines
 * are never raised). NOTE: that census regex scans RAW source, comments
 * included, so this block deliberately never spells the attribute in its JSX
 * form — writing the example out would re-trip the very ratchet. The id was
 * not re-homed as visible text or as an aria-label, because a stamped eventId is
 * a machine key, never reader value: the canon lane mints `event:<ns>:<hash>`
 * (application/commands/adapters/canonEventApply.js off commandEnvelope.js) and
 * no surface in the product lets a reader look one up. Visible, it fails the
 * legibility law's regular-human test; as an aria-label it would REPLACE the
 * heading's accessible name ("Before: <event label>") with that hash, which is
 * an accessibility regression, not an improvement. The reader already has the
 * three things that identify a stamp — the event's human label, its absolute
 * timestamp, and the archived thesis. Machine addressability is preserved by
 * data-event-id (the house data-*-id idiom, e.g. data-hover-settlement-id),
 * which carries no accessible-name or hover semantics. Pinned below.
 *
 * SEAM (Wave R-2 JUDGMENT, vetoable): mounted in SettlementDetail's edit-mode
 * lifecycle cluster beside ChroniclePanel — the narrative-lineage log users
 * already read — on the same screen whose Make Changes flow fires
 * StaleNarrativeModal (the user-facing moment of the stamp).
 */

import { useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { Surface } from '../organic/Manuscript.jsx';
import { Verb } from '../organic/Devices.jsx';

// The cap sentence — one string, vetoable. "holds only the last 10" mirrors
// staleNarrative.body verbatim; the pin test couples the number to the live
// MAX_EVENT_NARRATIVE_SNAPSHOTS constant so neither can drift alone.
const RETENTION_NOTE =
  'Each entry is the settlement narrative as it stood before a canon event. The archive holds only the last 10; older stamps rotate out as new events land.';

const EMPTY_NOTE =
  'No archived versions yet. When a canon event lands while this save carries a settlement narrative, the version that stood before it is stamped here.';

function absoluteTime(iso) {
  if (!iso) return '';
  try { return new Date(iso).toLocaleString('en-US'); } catch (_) { return String(iso); }
}

function human(value) {
  return String(value || '').replace(/_/g, ' ');
}

/**
 * Resolve a stamped eventId to the human label of its canon-log entry.
 * Canonical applyEvent entries nest the event under `.event` (Timeline.jsx
 * reads the same shape); label preference mirrors the Timeline's:
 * narrativeSummary, else the event type translated out of snake_case. A
 * stamp whose event is no longer in the log (uncanonize wiped it, or the
 * command lane rotated) stays honest: a generic label, never a fabricated one.
 * @param {string} eventId
 * @param {Array<any>} eventLog
 * @returns {string}
 */
export function eventLabelFor(eventId, eventLog) {
  const rows = Array.isArray(eventLog) ? eventLog : [];
  const hit = rows.find((row) => String(row?.event?.id ?? row?.id ?? '') === String(eventId));
  if (!hit) return 'Canon event (no longer in the log)';
  return hit.narrativeSummary || human(hit.event?.type || hit.type) || 'Canon event';
}

/**
 * @param {{ save: any }} props  the saved-settlement row (aiData + campaignState).
 */
export default function NarrativeArchivePanel({ save }) {
  const [open, setOpen] = useState(false);
  const snapshots = Array.isArray(save?.aiData?.eventNarrativeSnapshots)
    ? save.aiData.eventNarrativeSnapshots
    : [];
  const eventLog = save?.campaignState?.eventLog;
  // Stored oldest → newest (append + FIFO tail-keep); read newest-first.
  const newestFirst = [...snapshots].reverse();

  // THE NEW LOOK (LOOK PANELS B 2, part 2.9; the owner's order of 2026-12-14): a page of the kit, no card, no icon and
  // no tinted head. Its fold is a verb of the kit carrying its hint, the open and shut marker drawn by the lane's sheet
  // as the edit of names draws it; the retention note, then each stamp a ruled line (its label in rubric capitals, its
  // time, its thesis), newest first; the empty state in words with the note's role and name kept. Every word kept.
  // Pinned in tests/components/lookPanelsEditStack.test.jsx.
  return (
    <Surface className="lk-page lk-edit-panel" data-testid="narrative-archive">
      <p className="lk-edit-toggle lk-edit-toggle--fold">
        <Verb onAction={() => setOpen(v => !v)} expanded={open}>
          Narrative Archive {snapshots.length > 0 ? `(${snapshots.length})` : ''}
          {' '}<span className="lk-edit-hint">what the prose said before each event</span>
        </Verb>
      </p>

      {open && (
        <div className="lk-edit-foldbody lk-edit-archive">
          <p className="lk-edit-line lk-edit-archive__note">
            {RETENTION_NOTE}
          </p>
          {newestFirst.length === 0 ? (
            <div role="note" aria-label="No archived versions yet." className="lk-edit-empty">
              <p className="lk-edit-empty__head">No archived versions yet.</p>
              <p className="lk-edit-line">{EMPTY_NOTE}</p>
            </div>
          ) : (
            <ul className="lk-edit-rows">
              {newestFirst.map((snap) => {
                const thesis = typeof snap?.aiSettlement?.thesis === 'string' && snap.aiSettlement.thesis
                  ? snap.aiSettlement.thesis
                  : '(no thesis captured)';
                return (
                  <li
                    key={snap.eventId}
                    data-testid="narrative-archive-entry"
                    data-event-id={snap.eventId}
                    className="lk-edit-stamp"
                  >
                    <p className="lk-edit-kicker">
                      Before: {eventLabelFor(snap.eventId, eventLog)}
                    </p>
                    <p className="lk-edit-stamp__time">
                      {absoluteTime(snap.ts)}
                    </p>
                    <p className="lk-edit-stamp__thesis">
                      {thesis}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Surface>
  );
}
