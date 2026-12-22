/**
 * primitives/AiOverlayViolations — surface for the runtime verifier's findings.
 *
 * The aiOverlayVerifier catches AI overlay drift at runtime — invented
 * entities, renamed proper nouns, contradicted facts, user-edited
 * fields the AI overrode. The verifier's report lives on
 * `state.aiViolations`, but until this component lands the findings are
 * invisible to the DM.
 *
 * Renders a single notice grouped by kind, open until it is dismissed
 * (NO FOLDS), on the paper in the form of the notice beside it
 * (RegenerationDeltaCard). Hard violations
 * (invented / renamed / contradicted / canon-changed / user-field-
 * changed) lead because they directly compromise canon. Soft
 * violations (history-beat dropped, plain removed_entity) follow and
 * are visually de-emphasised.
 *
 * Pure presentational component. Caller owns:
 *   - the violations payload (typically state.aiViolations)
 *   - the dismiss handler (typically a `set` on aiSlice)
 *
 * The component returns null when violations is falsy or ok=true so
 * callers can render it unconditionally:
 *
 *   <AiOverlayViolations
 *     violations={aiViolations}
 *     onDismiss={() => store.setState(s => { s.aiViolations = null; })}
 *   />
 */

import { FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { NOTICE_COLORS as COLORS, NOTICE_RULE as RULE, NOTICE_VERB as VERB } from './RegenerationDeltaCard.jsx';

const HARD_KINDS = new Set([
  'invented_entity',
  'renamed_entity',
  'changed_fact',
  'changed_canon',
  'changed_user_field',
]);

const KIND_LABELS = {
  invented_entity:      'Invented entity',
  renamed_entity:       'Renamed entity',
  changed_fact:         'Contradicted fact',
  changed_canon:        'Changed canon status',
  changed_user_field:   'Overwrote user edit',
  removed_entity:       'Removed entity',
  removed_history_beat: 'Dropped history beat',
};

export function AiOverlayViolations({ violations, onDismiss }) {
  const mobile = useIsMobile();

  if (!violations || violations.ok || !Array.isArray(violations.violations) || violations.violations.length === 0) {
    return null;
  }

  const hard = violations.violations.filter(v => HARD_KINDS.has(v.kind));
  const soft = violations.violations.filter(v => !HARD_KINDS.has(v.kind));
  const hardCount = hard.length;
  const softCount = soft.length;
  const totalCount = hardCount + softCount;

  return (
    <div
      role="region"
      aria-label="AI overlay violations"
      style={{
        margin: '8px 18px',
        borderBottom: RULE,
        overflow: 'hidden',
        fontFamily: 'Nunito, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 0',
          borderBottom: RULE,
        }}
      >
        <span style={{
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: COLORS.label,
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          AI overlay drift detected
        </span>
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: COLORS.muted, flex: 1 }}>
          {totalCount} issue{totalCount === 1 ? '' : 's'}
          {hardCount > 0 && (
            <> · <strong style={{ color: COLORS.label }}>{hardCount} hard</strong></>
          )}
          {softCount > 0 && (
            <> · <span>{softCount} soft</span></>
          )}
        </span>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            title="Dismiss this notice. Violations will resurface if the AI overlay regenerates."
            style={{
              ...VERB,
              fontSize: chromeFontSize(FS.xxs, mobile),
              padding: '2px 6px',
            }}
          >
            Dismiss
          </button>
        )}
      </header>

      <div id="ai-violations-body" style={{ padding: '8px 0 10px' }}>
        {hardCount > 0 && (
          <Group
            violations={hard}
            tone="hard"
            caption="Hard violations. Canon was directly compromised. The DM should inspect these before accepting the refined output."
          />
        )}
        {softCount > 0 && (
          <Group
            violations={soft}
            tone="soft"
            caption={hardCount > 0
              ? 'Soft violations. Informational. The simulation is still valid; some derived prose simply went missing.'
              : 'Drift was detected but is informational only. The simulation is still valid.'}
          />
        )}
      </div>
    </div>
  );
}

// a hard violation's words are the rubric's, as a broken dependency's are; a soft one's the secondary ink
function Group({ violations, tone, caption }) {
  const mobile = useIsMobile();
  const ink = tone === 'hard' ? COLORS.label : COLORS.muted;
  return (
    <section style={{ marginBottom: 8 }}>
      <p style={{
        fontSize: proseFontSize(FS.xs, mobile), color: ink,
        margin: '0 0 6px', lineHeight: 1.5,
      }}>
        {caption}
      </p>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {violations.map((v, idx) => (
          <li
            key={`${v.kind}-${v.key}-${idx}`}
            style={{
              display: 'flex', alignItems: 'baseline', gap: 8,
              padding: '4px 0',
              borderBottom: idx === violations.length - 1 ? 'none' : RULE,
            }}
          >
            <span style={{
              flexShrink: 0,
              fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, letterSpacing: '0.05em',
              textTransform: 'uppercase', color: ink,
            }}>
              {KIND_LABELS[v.kind] || v.kind}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: chromeFontSize(FS['11.5'], mobile), color: COLORS.ink, fontWeight: 600 }}>
                {v.label || v.field || v.key}
              </div>
              <div style={{ fontSize: proseFontSize(FS['10.5'], mobile), color: COLORS.muted, lineHeight: 1.5 }}>
                {v.detail}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default AiOverlayViolations;
