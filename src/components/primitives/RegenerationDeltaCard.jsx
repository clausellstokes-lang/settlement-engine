/**
 * primitives/RegenerationDeltaCard
 *
 * Solves the trust problem with stochastic reruns: after a user
 * change + regenerate, surface what changed so
 * the DM can see the engine kept canon, propagated their change,
 * and made plausible procedural decisions everywhere else.
 *
 * Consumes the output of domain/regenerationDelta.js#
 * deriveRegenerationDelta(before, after). Pure presentational.
 *
 * Layout: collapsible card with nine sections, each rendering only
 * when it has content:
 *   1. Direct effects    — system state deltas (immediate result of
 *                          the change)
 *   2. Ripple effects    — causal-state band shifts
 *   3. Capacity shifts   — supply/demand band changes per capacity
 *   4. Daily-life shifts — slot-level prose changes
 *   5. Preserved canon   — entities that survived the rerun
 *   6. New opportunities — hooks the rerun introduced
 *   7. New risks         — threats / conditions / clocks introduced
 *   8. The DM's fields   — EM-E3, field-level: the layer's plain roots
 *   9. World facts set   — EM-E3, field-level: the layer's world-fact roots
 *
 * Broken dependencies surfaces inline as a warning row when present.
 *
 * Returns null when the delta is empty or missing.
 */

import { useState } from 'react';
import { causalBandWord } from '../../domain/causalState.js';
import { FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { HAND_LABEL, handLines } from '../../domain/editKit/regenerationReportLines.js';

// THE NEW LOOK (LOOK PANELS 5, unit 1): the card is drawn as the kit draws a group of entries, on the paper: its head a
// label, each section a group label (the kit's `.lk-group`: small capitals in the rubric), each change a line ruled off
// from the next by the root's hairline (the entry's name in the deepest ink, its particulars in the secondary ink), the
// broken dependencies a rubric label in the run of words; no fill, no edge box, no corner, no shadow, no icon, and every
// ink read from the root (`organicVars.css`, which the first paint loads). The section's old hue per kind leaves with the
// boxes; the dismiss glyph, the control's only face, prints the control's spoken name. Every word, count, control and
// attribute kept. Pinned in tests/components/lookPanelsRegenerationCard.test.jsx.
const COLORS = Object.freeze({
  hairline:  'var(--oc-ink-hairline)',
  ink:       'var(--oc-ink-deepest)',
  body:      'var(--oc-ink-body)',
  muted:     'var(--oc-ink-secondary)',
  verb:      'var(--oc-ink-strong)',
  label:     'var(--oc-rubric)',
});
const RULE = `1px solid ${COLORS.hairline}`;
/** The kit's verb, on a button: no ground, no edge; the strong ink, underlined. */
const VERB = Object.freeze({
  background: 'none', border: 0, cursor: 'pointer',
  fontWeight: 700, color: COLORS.verb,
  textDecoration: 'underline', textUnderlineOffset: 3,
  whiteSpace: 'nowrap',
});

function countItems(delta) {
  if (!delta) return 0;
  return (
    (delta.directEffects?.length || 0) +
    (delta.rippleEffects?.length || 0) +
    (delta.capacityShifts?.length || 0) +
    (delta.dailyLifeShifts?.length || 0) +
    (delta.preservedCanon?.length || 0) +
    (delta.newEntities?.length || 0) +
    (delta.removedEntities?.length || 0) +
    (delta.brokenDependencies?.length || 0) +
    handLines(delta.hand).length
  );
}

/**
 * @param {Object} props
 * @param {any} props.delta
 * @param {Function} [props.onDismiss]
 * @param {string} [props.heading] — header wording. Defaults to the rerun
 *   phrasing this card was born for; the Versions-tab snapshot comparison
 *   (VersionDiffView) passes its own, because "rerun" is the wrong word for a
 *   reader comparing two points on a campaign timeline. Named `heading`, not
 *   `title`, so the native-tooltip census can tell a presentation prop from a
 *   real title= attribute (the AdminPanel Section precedent in
 *   tests/domain/guidanceRegistry.walker.test.js).
 */
export function RegenerationDeltaCard({ delta, onDismiss, heading = 'What changed in the rerun' }) {
  const mobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);

  if (!delta || countItems(delta) === 0) return null;

  return (
    <div
      role="region"
      aria-label="Regeneration delta summary"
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
          borderBottom: collapsed ? 'none' : RULE,
        }}
      >
        <span style={{
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: COLORS.label,
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          {heading}
        </span>
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: COLORS.muted, flex: 1 }}>
          {summarizeCounts(delta)}
        </span>
        <button
          type="button"
          onClick={() => setCollapsed(c => !c)}
          aria-expanded={!collapsed}
          style={{
            ...VERB,
            fontSize: chromeFontSize(FS.xxs, mobile),
            padding: '2px 6px',
          }}
        >
          {collapsed ? 'Show' : 'Hide'}
        </button>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            title="Dismiss this delta summary. Run another regenerate to recompute."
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

      {!collapsed && (
        <div id="regen-delta-body" style={{ padding: '8px 0 10px' }}>
          {/* Broken dependencies — warn loudly */}
          <BrokenDependenciesRow items={delta.brokenDependencies} removed={delta.removedEntities} />

          {/* The seven sections */}
          <Section title="Direct effects"
            items={delta.directEffects}
            describe={d => d.label || d.field}
            detail={d => formatBandChange(d.before, d.after)}
          />
          {/* Ripple entries (compareCausalState) carry bandBefore/bandAfter;
              capacity entries (compareCapacityStates) nest the band under
              before/after objects. Fall back across spellings either way.
              The ripple bands print through causalBandWord: a lower-is-better
              variable bands off the INVERTED score, so its raw band says the
              opposite of what happened (crime at its worst reads "collapsed").
              Only that one variable's words move; the other fifteen are
              byte-identical, and the capacity ladder below is a different
              vocabulary and stays raw. */}
          <Section title="Ripple effects"
            items={delta.rippleEffects}
            describe={d => d.variable || d.label}
            detail={d => formatBandChange(
              rippleWord(d, d.bandBefore ?? d.beforeBand),
              rippleWord(d, d.bandAfter ?? d.afterBand),
            )}
          />
          <Section title="Capacity shifts"
            items={delta.capacityShifts}
            describe={d => d.capacity || d.label}
            detail={d => formatBandChange(d.before?.band ?? d.beforeBand, d.after?.band ?? d.afterBand)}
          />
          <Section title="Daily-life shifts"
            items={delta.dailyLifeShifts}
            describe={d => d.slot}
            detail={d => d.summary || `${d.beforeKey || ''} → ${d.afterKey || ''}`}
          />
          <Section title="Preserved canon"
            items={delta.preservedCanon}
            describe={d => `${d.type}: ${d.label}`}
            detail={() => 'kept across the rerun'}
          />
          <Section title="New opportunities"
            // Use ?? so an empty explicit array doesn't fall back to
            // the newEntities filter — but a missing key does.
            items={
              (Array.isArray(delta.newOpportunities) && delta.newOpportunities.length > 0)
                ? delta.newOpportunities
                : delta.newEntities?.filter(e => e.type === 'hook')
            }
            describe={d => `${d.type}: ${d.label}`}
            detail={() => 'introduced by the change'}
          />
          <Section title="New risks"
            items={
              (Array.isArray(delta.newRisks) && delta.newRisks.length > 0)
                ? delta.newRisks
                : delta.newEntities?.filter(e => ['threat', 'condition', 'clock'].includes(e.type))
            }
            describe={d => `${d.type}: ${d.label}`}
            detail={() => 'introduced by the change'}
          />

          {/* ── THE DM'S OWN FIELDS (EM-E3; ARCH §6's advance-report row, design
              §14). `deriveRegenerationDelta` partitions the layer's roots BY
              PROVENANCE into exactly two groups — `roots` (every root that is not a
              world fact) and `worldFacts` (named by the key the ENGINE reads, never
              by the field name). Two is what the partition HAS at this base, so two
              is what is rendered; a third group would be a section with no carrier.

              ⛔ THEY DO NOT SUMMON THE CARD. `countItems` is deliberately unmoved,
              mirroring `regenerationDeltaSize`'s own pinned rule that a DM's own
              field is not a change the world made — the sections report the DM's
              hand inside a card the WORLD's changes opened. REVERSAL: add the two
              lengths to `countItems` (and a part to `summarizeCounts`). */}
          <Section title="The DM's fields"
            items={delta.dmFields?.roots}
            describe={dmFieldLabel}
            detail={d => formatBandChange(d.engineValue, d.dmValue)}
          />
          <Section title="World facts the DM set"
            items={delta.dmFields?.worldFacts}
            describe={d => d.configKey}
            detail={d => formatBandChange(d.engineValue, d.dmValue)}
          />

          {/* K6.1 point 3 (EDIT KIT 3): what the maker's hides and words stand on now, one line a thing, shown only where a
              list holds a thing; its lines HELD FOR THE OWNER (the chair's ruling of 23:49 UTC on 2026-12-18) */}
          <Section title={HAND_LABEL}
            items={handLines(delta.hand)}
            describe={line => line}
            detail={() => ''}
          />

          {/* Summary lines from the derivation, if any */}
          {Array.isArray(delta.summary) && delta.summary.length > 0 && (
            <div style={{
              marginTop: 6, paddingTop: 6,
              borderTop: RULE,
              fontSize: proseFontSize(FS.xs, mobile), color: COLORS.muted, lineHeight: 1.5,
            }}>
              {delta.summary.map((line, i) => (
                <div key={i}>· {line}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, items, describe, detail }) {
  const mobile = useIsMobile();
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <section style={{ marginBottom: 8 }}>
      <h4 style={{
        margin: '4px 0',
        fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, letterSpacing: '0.05em',
        textTransform: 'uppercase', color: COLORS.label,
      }}>
        {title} ({items.length})
      </h4>
      <ul style={{
        listStyle: 'none', margin: 0, padding: 0,
      }}>
        {items.map((item, idx) => (
          <li
            key={`${title}-${idx}`}
            style={{
              display: 'flex', alignItems: 'baseline', gap: 8,
              padding: '4px 0',
              borderBottom: idx === items.length - 1 ? 'none' : RULE,
            }}
          >
            <span style={{ flex: 1, fontSize: chromeFontSize(FS['11.5'], mobile), color: COLORS.ink, fontWeight: 600 }}>
              {safeText(describe(item))}
            </span>
            <span style={{ fontSize: chromeFontSize(FS['10.5'], mobile), color: COLORS.muted, textAlign: 'right' }}>
              {safeText(detail(item))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The kind of a catalog entry in words, for a broken dependency the catalog
 * gave no usable name. Keys are entityCatalog's `type`s and the id prefixes
 * it mints (`history.`, `var.`, `capacity.`).
 */
const KIND_WORDS = Object.freeze({
  institution: 'an institution', faction: 'a faction', npc: 'a person', chain: 'a supply chain',
  supplyChain: 'a supply chain', hook: 'a hook', condition: 'a condition', clock: 'a clock',
  history_beat: 'a history beat', history: 'a history beat', system_variable: 'a town measure',
  var: 'a town measure', threat: 'a threat', capacity: 'a capacity', district: 'a district',
});

/**
 * What a reader is shown for one broken dependency. `brokenDependencies` holds
 * the removed entries' internal ids (`hook.…`, `faction.…`); the card printed
 * them raw. The reader is shown the name the rest of this card prints for the
 * same entry (its catalog label, from `removedEntities`); where there is none,
 * or it is the id itself, the entry's kind in words.
 * @param {string} id @param {any[]|undefined} removed
 * @returns {string}
 */
export function brokenDependencyName(id, removed) {
  const entry = Array.isArray(removed) ? removed.find((e) => e?.id === id) : undefined;
  const label = typeof entry?.label === 'string' ? entry.label.trim() : '';
  if (label && label !== id) return label;
  const kind = entry?.type || String(id ?? '').split('.')[0];
  return KIND_WORDS[kind] || 'a removed entry';
}

function BrokenDependenciesRow({ items, removed }) {
  const mobile = useIsMobile();
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <div
      role="alert"
      style={{
        marginBottom: 8,
        padding: '4px 0',
        fontSize: proseFontSize(FS.xs, mobile), color: COLORS.body, lineHeight: 1.5,
      }}
    >
      <strong style={{ color: COLORS.label }}>Broken dependencies:</strong> {items.map((id) => brokenDependencyName(id, removed)).join(' · ')}
    </div>
  );
}

function summarizeCounts(delta) {
  const parts = [];
  if (delta.directEffects?.length)      parts.push(`${delta.directEffects.length} direct`);
  if (delta.rippleEffects?.length)      parts.push(`${delta.rippleEffects.length} ripple`);
  if (delta.capacityShifts?.length)     parts.push(`${delta.capacityShifts.length} capacity`);
  if (delta.dailyLifeShifts?.length)    parts.push(`${delta.dailyLifeShifts.length} daily-life`);
  if (delta.preservedCanon?.length)     parts.push(`${delta.preservedCanon.length} preserved`);
  if (delta.newEntities?.length)        parts.push(`+${delta.newEntities.length}`);
  if (delta.removedEntities?.length)    parts.push(`−${delta.removedEntities.length}`);
  if (delta.brokenDependencies?.length) parts.push(`${delta.brokenDependencies.length} broken`);
  return parts.join(' · ');
}

/**
 * Display word for one side of a causal ripple's band transition. Falls back to
 * the raw band when the entry carries no variable name (a capacity or legacy
 * entry routed here by the spelling fallbacks above).
 * @param {any} entry @param {string|undefined} band
 */
function rippleWord(entry, band) {
  if (!band || !entry?.variable) return band;
  return causalBandWord(entry.variable, band).toLowerCase();
}

/**
 * One DM root's name (EM-E3). The root key is `<cardShape>:<entityId>:<field>` and the
 * derivation hands the three parts over already split, so the label is built from them
 * and never re-parsed here. A key the derivation could not split reports as ITSELF
 * rather than as a blank row — the reader is told a field was set either way.
 * @param {any} row one `dmFields.roots` entry
 * @returns {string}
 */
function dmFieldLabel(row) {
  const where = [row?.cardShape, row?.entityId].filter(Boolean).join(' ');
  const field = row?.field || '';
  return where && field ? `${where}: ${field}` : String(row?.key ?? '');
}

function formatBandChange(before, after) {
  if (!before && !after) return '';
  if (!before) return `→ ${after}`;
  if (!after) return `${before} →`;
  if (before === after) return `${before}`;
  return `${before} → ${after}`;
}

function safeText(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  return String(v);
}

export default RegenerationDeltaCard;
