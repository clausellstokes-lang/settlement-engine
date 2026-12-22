/**
 * primitives/RegenerationDeltaCard: WHAT CHANGED (row 461).
 *
 * After a regeneration, and between two snapshots (settlement/VersionDiffView.jsx), the maker reads what is new, what is gone
 * and which conditions of the settlement moved, each thing by its name (domain/display/regenerationShown.js, over the output of
 * domain/regenerationDelta.js :: deriveRegenerationDelta). What stayed the same is not listed. Under them the maker's own: what
 * their hides and words stand on now, and the fields the DM set (EM-E3).
 *
 * A notice that stands open until it is dismissed (NO FOLDS); null where there is nothing to say. Pure presentational.
 */

import { useMemo } from 'react';
import { regenerationShown } from '../../domain/display/regenerationShown.js';
import { HAND_LABEL, handLines } from '../../domain/editKit/regenerationReportLines.js';

// THE NEW LOOK (LOOK PANELS 5, unit 1): the card is drawn as the kit draws a group of entries, on the paper: its head a
// label, each section a group label, each thing a line ruled off from the next by the root's hairline; no fill, no edge box, no
// corner, no shadow, no icon, and every ink read from the root (`organicVars.css`, which the first paint loads). Its lines stand
// at the size of the page's own labels. Pinned in tests/components/lookPanelsRegenerationCard.test.jsx.
export const NOTICE_COLORS = Object.freeze({
  hairline:  'var(--oc-ink-hairline)',
  ink:       'var(--oc-ink-deepest)',
  body:      'var(--oc-ink-body)',
  muted:     'var(--oc-ink-secondary)',
  verb:      'var(--oc-ink-strong)',
  label:     'var(--oc-rubric)',
});
const COLORS = NOTICE_COLORS;
export const NOTICE_RULE = `1px solid ${COLORS.hairline}`;
const RULE = NOTICE_RULE;
/** The kit's verb, on a button: no ground, no edge; the strong ink, underlined. */
export const NOTICE_VERB = Object.freeze({
  background: 'none', border: 0, cursor: 'pointer',
  fontWeight: 700, color: COLORS.verb,
  textDecoration: 'underline', textUnderlineOffset: 3,
  whiteSpace: 'nowrap',
});
/** The size of the page's labels, 14 px on a phone too. */
export const NOTICE_TEXT = Object.freeze({ fontSize: 'max(var(--oc-type-uiS), 0.875rem)', lineHeight: 1.5 });
export const NOTICE_FRAME = Object.freeze({
  margin: '8px 18px', borderBottom: RULE, overflow: 'hidden', fontFamily: 'Nunito, sans-serif',
});

/** The head of a notice: its words, then its one press. */
export function NoticeHead({ children, onDismiss = null }) {
  return (
    <header style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '7px 0', borderBottom: RULE }}>
      {children}
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" style={{ ...NOTICE_VERB, ...NOTICE_TEXT, padding: '2px 6px' }}>
          Dismiss
        </button>
      )}
    </header>
  );
}

/** The lines of a notice, one a thing, parted by the hairline; `detailOf` prints a line's particulars at its right. */
export function NoticeLines({ lines, detailOf = null }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {lines.map((line, i) => {
        const detail = detailOf ? detailOf(i) : '';
        return (
          <li key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '4px 0', borderBottom: i === lines.length - 1 ? 'none' : RULE }}>
            <span style={{ ...NOTICE_TEXT, flex: 1, minWidth: 0, color: COLORS.ink }}>{line}</span>
            {detail && <span style={{ ...NOTICE_TEXT, color: COLORS.muted, textAlign: 'right' }}>{detail}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function Section({ title, lines, detailOf = null }) {
  if (!lines.length) return null;
  return (
    <section style={{ marginBottom: 8 }}>
      <h4 style={{ ...NOTICE_TEXT, margin: '4px 0', fontWeight: 800, color: COLORS.label }}>{title} ({lines.length})</h4>
      <NoticeLines lines={lines} detailOf={detailOf} />
    </section>
  );
}

/**
 * @param {Object} props
 * @param {any} props.delta
 * @param {any} [props.settlement] the settlement, whose culture names its houses
 * @param {(() => void) | null} [props.onDismiss]
 * @param {string} [props.heading] the header's words; the comparison of two snapshots (VersionDiffView) passes its own. Named
 *   `heading`, not `title`, so the native-tooltip census can tell a presentation prop from a real title= attribute.
 */
export function RegenerationDeltaCard({ delta, settlement = null, onDismiss = null, heading = 'What changed' }) {
  const { added, gone, changed } = useMemo(() => regenerationShown(delta, settlement), [delta, settlement]);
  const hand = handLines(delta?.hand);
  // THE DM'S OWN FIELDS DO NOT SUMMON THE CARD (EM-E3, `regenerationDeltaSize`'s own rule): a DM's field is no change the world made.
  if (added.length + gone.length + changed.length + hand.length === 0) return null;
  const roots = listOf(delta.dmFields?.roots);
  const facts = listOf(delta.dmFields?.worldFacts);

  return (
    <div role="region" aria-label={heading} style={NOTICE_FRAME}>
      <NoticeHead onDismiss={onDismiss}>
        <span style={{ ...NOTICE_TEXT, fontWeight: 800, color: COLORS.label, flex: 1 }}>{heading}</span>
      </NoticeHead>
      <div id="regen-delta-body" style={{ padding: '8px 0 10px' }}>
        <Section title="New" lines={aToZ(added)} />
        <Section title="Gone" lines={aToZ(gone)} />
        <Section title="Changed" lines={aToZ(changed)} />
        {/* the fields the DM set, by provenance (EM-B2b): every root that is no world fact, then the world facts, by the engine's key */}
        <Section title="The DM's fields" lines={roots.map(dmFieldLabel)} detailOf={(i) => valueChange(roots[i])} />
        <Section title="World facts the DM set" lines={facts.map((d) => String(d.configKey ?? ''))} detailOf={(i) => valueChange(facts[i])} />
        {/* K6.1 point 3 (EDIT KIT 3): what the maker's hides and words stand on now, one line a thing */}
        <Section title={HAND_LABEL} lines={hand} />
      </div>
    </div>
  );
}

/** Each part A to Z by the line printed (LISTS 209). @param {string[]} lines */
const aToZ = (lines) => orderByName(lines, (line) => line);

/** @param {any} v @returns {any[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);

/**
 * One DM root's name (EM-E3). The root key is `<cardShape>:<entityId>:<field>` and the derivation hands the three parts over
 * already split. A key the derivation could not split reports as ITSELF rather than as a blank row.
 * @param {any} row one `dmFields.roots` entry
 * @returns {string}
 */
function dmFieldLabel(row) {
  const where = [row?.cardShape, row?.entityId].filter(Boolean).join(' ');
  const field = row?.field || '';
  return where && field ? `${where}: ${field}` : String(row?.key ?? '');
}

/** @param {any} d @returns {string} */
function valueChange(d) {
  const { engineValue: before, dmValue: after } = d;
  if (!before && !after) return '';
  if (!before) return `\u2192 ${after}`;
  if (!after) return `${before} \u2192`;
  return before === after ? `${before}` : `${before} \u2192 ${after}`;
}

export default RegenerationDeltaCard;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 209; at the end of the file, so no cited line moves
