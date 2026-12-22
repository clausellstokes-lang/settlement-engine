/**
 * VersionDiffView.jsx — read-only side-by-side comparison of two version-history
 * snapshots (atlas queue #18, owner-signed BUILD).
 *
 * THE QUESTION THIS ANSWERS. A worldbuilder six months into an arc points at
 * two checkpoints on the Versions timeline and asks "what is different between
 * these two moments?". Until now the tab could only roll back to a snapshot,
 * never show what rolling back would cost.
 *
 * TWO REGISTERS, in the order LEGIBILITY LAW wants them:
 *
 *   1. WHAT THE WORLD DID — the translated half. deriveRegenerationDelta is
 *      already the repo's settlement-vs-settlement comparison authority (it
 *      composes compareSystemState / compareCausalState / compareCapacityStates
 *      / compareDailyLife plus an entity-catalog set diff) and it emits plain
 *      explanation sentences. RegenerationDeltaCard already renders exactly
 *      that shape. Both are reused verbatim; this view supplies its own header
 *      title so the card does not say "rerun" at a reader comparing versions.
 *
 *   2. WHAT WAS WRITTEN — the table half, for the vocabulary the derivations do
 *      not carry: the settlement's identity fields and the authored prose paths
 *      (PROSE_FIELD_LABELS, the same words the Workbench prose editor offers).
 *      A whole-object deep diff was deliberately NOT built: it yields hundreds
 *      of rows like `powerStructure.factions[3].power` that translate to
 *      nothing a reader can act on.
 *
 * A snapshot payload is settlement CONTENT only (snapshotSettlement strips the
 * timeline), so comparing two payloads is comparing two settlements. Nothing
 * here writes: no store action, no persistence, no mutation of either payload.
 *
 * LAZY LEAF. Reached only through VersionsTab's React.lazy seam, so the
 * derivation stack it pulls (system state, causal state, capacity, daily life)
 * never rides first paint. Pinned by tests/build/versionDiffLazy.test.js.
 */

import { useEffect, useMemo, useRef } from 'react';
import { deriveRegenerationDelta } from '../../domain/regenerationDelta.js';
import { regenerationShownSize } from '../../domain/display/regenerationShown.js';
import { PROSE_FIELD_LABELS } from '../dossier/proseFieldLabels.js';
import RegenerationDeltaCard from '../primitives/RegenerationDeltaCard.jsx';
import { formatTs } from './versionsView.js';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, GroupLabel, Schedule, Verb } from '../organic/Devices.jsx';
import { foldSeat } from '../../domain/openSettlement.js';

/**
 * Identity and scale fields. These are not prose and not user-editable, but
 * they are the first thing a reader looks for when two checkpoints disagree,
 * and no derivation layer names them in words.
 */
const IDENTITY_FIELDS = Object.freeze([
  { path: 'name', label: 'Settlement name' },
  { path: 'tier', label: 'Size' },
  { path: 'population', label: 'Population' },
]);

/** Every field the table half inspects: identity first, then authored prose. */
const TABLE_FIELDS = Object.freeze([
  ...IDENTITY_FIELDS,
  ...PROSE_FIELD_LABELS.settlement,
]);

/** @param {any} obj @param {string} path */
function valueAtPath(obj, path) {
  if (obj == null) return undefined;
  let ref = obj;
  for (const key of path.split('.')) {
    if (ref == null || typeof ref !== 'object') return undefined;
    ref = ref[key];
  }
  return ref;
}

/**
 * Render one field value as comparable, displayable text. settlementReason is
 * an array of lines; numbers and booleans print as themselves; an absent value
 * becomes the empty string so "was blank, now written" is a legible row rather
 * than an undefined-vs-null false positive.
 * @param {unknown} value @returns {string}
 */
export function fieldText(value) {
  if (value == null) return '';
  if (Array.isArray(value)) return value.filter(Boolean).map(String).join('\n\n');
  if (typeof value === 'object') return '';
  return String(value);
}

/**
 * The table half: every TABLE_FIELDS path whose text differs between the two
 * payloads, in declaration order. Pure and exported for direct testing.
 *
 * @param {any} before @param {any} after
 * @returns {{ path: string, label: string, before: string, after: string }[]}
 */
export function diffSnapshotFields(before, after) {
  if (!before || !after) return [];
  const rows = [];
  for (const { path, label } of TABLE_FIELDS) {
    const b = fieldText(valueAtPath(before, path));
    const a = fieldText(valueAtPath(after, path));
    if (b !== a) rows.push({ path, label, before: b, after: a });
  }
  return rows;
}

/** Short, absolute, unambiguous. Matches the timeline's own stamp format. */
function stamp(ts) {
  if (!ts) return '';
  return formatTs(ts); // the Versions moment's form, "12 Dec 2026, 15:45" (the chair's ruling, LOOK 2)
}

const BLANK_VALUE = '(blank)';

/** The two values printed in the form of the rest of the page, "Town" and "1,586" (row 1177). */
function shownValue(path, text) {
  if (!text) return BLANK_VALUE;
  if (path === 'tier') return text.charAt(0).toUpperCase() + text.slice(1);
  if (path === 'population' && Number.isFinite(Number(text))) return Number(text).toLocaleString('en-GB');
  return text;
}

/**
 * @param {Object} props
 * @param {{ id: string, ts?: string|number, label?: string, snapshot?: any }} props.earlier
 * @param {{ id: string, ts?: string|number, label?: string, snapshot?: any }} props.later
 * @param {Function} [props.onClose]
 */
export default function VersionDiffView({ earlier, later, onClose }) {
  // Hoisted so the memo dependencies name exactly the values the bodies read
  // (the React compiler refuses to preserve a memo whose declared deps are more
  // specific than the ones it infers from `earlier?.snapshot` inline).
  // both sides folded, or a version from before the government left the list of powers would show a change that nobody made
  const earlierSnapshot = earlier?.snapshot;
  const laterSnapshot = later?.snapshot;
  const earlierPayload = useMemo(() => foldSeat(earlierSnapshot), [earlierSnapshot]);
  const laterPayload = useMemo(() => foldSeat(laterSnapshot), [laterSnapshot]);

  const rows = useMemo(
    () => diffSnapshotFields(earlierPayload, laterPayload),
    [earlierPayload, laterPayload],
  );

  const delta = useMemo(() => {
    if (!earlierPayload || !laterPayload) return null;
    try {
      return deriveRegenerationDelta(earlierPayload, laterPayload);
    } catch {
      // A legacy snapshot payload the derivation stack cannot read must not
      // take the whole comparison down: the table half still answers.
      return null;
    }
  }, [earlierPayload, laterPayload]);

  const missingPayload = !earlierPayload || !laterPayload;
  // RegenerationDeltaCard returns null on an empty delta, so "nothing to show"
  // has to be decided here rather than read off the rendered card.
  const derivedCount = regenerationShownSize(delta);

  // THE PAGE MOVES TO ITS HEADING as the comparison opens (row 1180): the second "Compare" may stand far below it.
  const pageRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  useEffect(() => { pageRef.current?.scrollIntoView?.({ block: 'start' }); }, [earlier?.id, later?.id]);

  // THE NEW LOOK (LOOK PANELS B 2, part 3; the owner's order of 2026-12-14): a page of the kit, no card. Its head at the
  // kit's section size (an h4 as before) with the two points beside it and "Close comparison" a verb of the kit; the
  // two plain sentences in the kit's italic; the card of a regeneration's changes mounted as before (a shared part,
  // not this lane's, left as it is); what was written under the kit's group label, its table the kit's schedule (head
  // row, row heads, hairlines). Every word, figure and order of rows kept. Pinned in
  // tests/components/lookPanelsEditStack.test.jsx.
  return (
    <Surface ref={pageRef} as="section" className="lk-page lk-edit-panel lk-diff" aria-label="Snapshot comparison">
      <div className="lk-edit-headline">
        <SectionHead as="h4" headCase="today">Comparing two snapshots</SectionHead>
        <span className="lk-edit-count lk-diff__points">
          {earlier?.label || 'Snapshot'} ({stamp(earlier?.ts)}) to {later?.label || 'Snapshot'} ({stamp(later?.ts)})
        </span>
        {onClose && (
          <Verb onAction={onClose}>
            Close comparison
          </Verb>
        )}
      </div>

      {missingPayload ? (
        <p className="lk-edit-line lk-i">
          No stored settlement to compare.
        </p>
      ) : (
        <>
          {derivedCount === 0 && rows.length === 0 && (
            <p className="lk-edit-line lk-i">
              No difference was found between these two snapshots.
            </p>
          )}

          {derivedCount > 0 && (
            <RegenerationDeltaCard delta={delta} settlement={laterPayload} heading="What changed" />
          )}

          {rows.length > 0 && (
            <div className="lk-diff__written">
              <GroupLabel>Words and figures ({rows.length})</GroupLabel>
              <Schedule
                columns={[{ key: 'label', label: 'Part' }, { key: 'before', label: 'Earlier' }, { key: 'after', label: 'Later' }]}
                rows={rows.map(row => ({ label: row.label, before: shownValue(row.path, row.before), after: shownValue(row.path, row.after) }))}
              />
            </div>
          )}
        </>
      )}
    </Surface>
  );
}
