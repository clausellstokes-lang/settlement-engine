/**
 * PipelineRail.jsx — "How this was simulated" rail.
 *
 * The single most important new feature in the UI redesign (§7.4): a
 * column beside the dossier output that lists every procedural step
 * the engine ran, with a one-line factual summary of what each step
 * actually decided on this run. Tapping a step expands its full
 * description.
 *
 * Why it matters:
 *   The dossier is the "what". This rail is the "how". Together they
 *   answer the new-user question "is this AI just inventing things?"
 *   with a falsifiable, scrollable receipt of fifteen procedural
 *   decisions that produced the dossier.
 *
 * Implementation:
 *   The rail reads pipelineHistory from the store (populated by
 *   settlementSlice's generate() handler). Each entry has { id, ts,
 *   summary }; presentationForStep maps the id to a human label + description.
 *
 *   Procedural steps render with a cog icon (bronze). AI refinement
 *   passes — when the user runs the AI features — render with a quill
 *   icon (violet). The "cog vs quill" visual grammar matches the
 *   §2.4 design system.
 *
 * Flag: `pipelineRail` (default true). Killswitch if a regression is
 * found post-deploy.
 */

import { useState } from 'react';
import { FS, swatch, sans, serif_ } from './theme.js';
import { useStore } from '../store/index.js';
import { presentationForStep } from '../generators/steps/stepMetadata.js';
import { tracesByStep } from '../domain/trace.js';
import { simulationSpineRows } from '../domain/simulationSpine.js';
import {
  traceEffectLabel,
  traceResultLabel,
  traceTargetLabel,
  traceTokenLabel,
} from '../domain/display/tracePresentation.js';
import { t } from '../copy/index.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../design/proseScale.js';

// Visual grammar — kept here so the rail's identity is one read.
const COG_COLOR = swatch['#8C6F32'];      // gold-700 (procedural, bronze cog)
const QUILL_COLOR = swatch['#5A6E82'];    // violet-500 (AI refinement, quill)
const RAIL_BG = swatch['#FBF5E6'];        // parchment-50
const RAIL_BORDER = swatch['#E8D9B0'];    // parchment-200
const INK = swatch['#1B1408'];
const BODY = swatch['#4A3B22'];           // ink-600 (WCAG-passing)
const MUTED = swatch['#6B5340'];

export function StepRow({ entry, isLast, traces }) {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  // The rail's words only. `metaForStep` is the WORKER's half of stepMetadata.js and
  // carries no label or description: holding the two apart is what keeps 2.9 kB of
  // rail copy out of the generation worker's bundle (that file's header says why).
  const meta = presentationForStep(entry.id);
  const isAi = entry.kind === 'ai';
  const color = isAi ? QUILL_COLOR : COG_COLOR;
  const stepTraces = Array.isArray(traces) ? traces : [];

  return (
    <li style={{
      position: 'relative',
      paddingLeft: 28,
      paddingBottom: isLast ? 0 : 14,
    }}>
      {/* Vertical timeline thread */}
      {!isLast && (
        <span style={{
          position: 'absolute', left: 11, top: 22, bottom: 0,
          width: 1, background: RAIL_BORDER,
        }} />
      )}
      {/* Timeline node — a dot on the thread whose FILL encodes the step kind in
          a non-colour channel (P7): a solid violet dot for an AI refinement
          step, a hollow amber ring for a procedural step. The legend above
          mirrors the same fill-vs-outline grammar, so the mapping survives a
          grayscale read. */}
      <span aria-hidden="true" style={{
        position: 'absolute', left: 5, top: 7,
        width: 12, height: 12, borderRadius: '50%',
        background: isAi ? color : swatch.white, border: `1px solid ${color}`,
      }} />
      {/* Row content (clickable to expand) */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        style={{
          display: 'block', width: '100%', textAlign: 'left',
          background: 'transparent', border: 'none', cursor: 'pointer',
          padding: '4px 0', minHeight: 44, color: INK,
          fontFamily: sans,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: FS.md, fontWeight: 600, color: INK }}>
            {meta.label}
          </span>
          <span aria-hidden="true" style={{ flexShrink: 0, color: MUTED, fontWeight: 700, fontSize: FS.sm, lineHeight: 1 }}>
            {open ? '−' : '+'}
          </span>
        </div>
        {entry.summary && (
          <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: BODY, marginTop: 2, lineHeight: 1.45 }}>
            {entry.summary}
          </div>
        )}
        {open && meta.description && (
          <div style={{
            fontSize: proseFontSize(FS.xs, mobile), fontStyle: 'italic',
            color: MUTED, marginTop: 6,
            fontFamily: serif_,
            lineHeight: 1.55,
          }}>
            {meta.description}
          </div>
        )}
        {/* Trace decisions — only rendered when the step has emitted
            structured traces. Today only assembleInstitutions
            emits these; the rest of the pipeline will adopt incrementally.
            Each trace is rendered as a small block: "what was decided"
            on top, then the bullet causes, then downstream effects. */}
        {open && stepTraces.length > 0 && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {stepTraces.slice(0, 8).map((trace, i) => (
              <div key={i} style={{
                padding: '6px 8px',
                background: swatch.white,
                border: `1px solid ${RAIL_BORDER}`,
                fontSize: proseFontSize(FS.xs, mobile), color: BODY, lineHeight: 1.5,
              }}>
                <div style={{ fontWeight: 600, color: INK }}>
                  {traceTargetLabel(trace)}{' '}
                  <span style={{ color: MUTED, fontWeight: 400 }}>
                    ({traceResultLabel(trace.result)})
                  </span>
                </div>
                {Array.isArray(trace.causes) && trace.causes.length > 0 && (
                  <ul style={{ margin: '3px 0 0', paddingLeft: 14, listStyle: 'square' }}>
                    {trace.causes.map((c, j) => (
                      <li key={j} style={{ marginTop: 2 }}>
                        <span style={{ color: INK }}>Because of {traceTokenLabel(c.source)}</span>
                        {c.effect ? <span style={{ color: MUTED }}> · {traceEffectLabel(c.effect)}</span> : null}
                        {c.reason ? (
                          <div style={{
                            fontSize: chromeFontSize(FS['10.5'], mobile), fontStyle: 'italic',
                            color: MUTED, marginTop: 1,
                            fontFamily: serif_,
                          }}>
                            {c.reason}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
                {Array.isArray(trace.downstreamEffects) && trace.downstreamEffects.length > 0 && (
                  <div style={{ marginTop: 4, fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED }}>
                    What this shaped:{' '}
                    {trace.downstreamEffects.map((d, k) => (
                      <span key={k}>
                        {k > 0 ? ', ' : ''}
                        <span style={{ color: INK }}>
                          {traceTargetLabel({ targetId: d.target })}
                        </span>
                        {d.effect ? ` (${traceEffectLabel(d.effect)})` : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {stepTraces.length > 8 && (
              <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontStyle: 'italic' }}>
                + {stepTraces.length - 8} more decisions in this step
              </div>
            )}
          </div>
        )}
      </button>
    </li>
  );
}

// ── Simulation spine card ──────────────────────────────────────────────────
// Sits at the top of the rail, above the step list. Seven-line distillation
// of the settlement's causal identity. Renders only when at
// least one spine line is non-placeholder.

function SimulationSpine({ settlement, exportsShown = null }) {
  const mobile = useIsMobile();
  const rows = simulationSpineRows(settlement, { exportsShown });
  if (!rows.length) return null;
  return (
    <section
      aria-label="Simulation spine"
      style={{
        marginBottom: 14,
        padding: '10px 12px',
        background: swatch.white,
        border: `1px solid ${RAIL_BORDER}`,
        borderLeft: `3px solid ${COG_COLOR}`,
        fontFamily: sans,
      }}
    >
      <div style={{
        fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, letterSpacing: '0.08em',
        textTransform: 'uppercase', color: MUTED,
        marginBottom: 4,
      }}>
        Spine
      </div>
      <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {rows.map(([label, body], i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <dt style={{
              fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontWeight: 600,
              letterSpacing: '0.04em',
            }}>
              {label}
            </dt>
            <dd style={{
              margin: 0, fontSize: FS.sm, color: BODY, lineHeight: 1.5,
              fontFamily: serif_,
            }}>
              {body}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function PipelineRail({ compact = false, settlement: settlementProp = null }) {
  const mobile = useIsMobile();
  const history = useStore(s => s.pipelineHistory);
  // Read the active settlement so trace lookups + the spine card have
  // their data source. Subscribes through useStore so a regeneration
  // refreshes the rail. §807(b): a READ-ONLY shared dossier passes its own
  // settlement instead — the viewer's store holds neither a settlement nor a
  // pipelineHistory, so the rail renders the settlement-derived simulation
  // spine alone (the step list belongs to the generating session and is
  // honestly absent for a viewer, never fabricated).
  const storeSettlement = useStore(s => s.settlement);
  const settlement = settlementProp || storeSettlement;
  const viewerMode = !!settlementProp; // N-16: handed a page's record, the rail reads that record alone
  // PDF-CURE MS-1 ROUTES 3: a settlement HANDED IN is the public dossier's (PublicSimulationBand, the served record; no
  // owner surface hands one), so the spine's "It survives by" names the exports that page prints, never the record's own
  const exportsShown = settlementProp ? exportsAsPrinted(settlementProp) : null;

  if ((!history || history.length === 0) && !viewerMode) return null;
  if (viewerMode && simulationSpineRows(settlement, { exportsShown }).length === 0) return null;

  return (
    <aside
      aria-label="How this was simulated"
      style={{
        background: RAIL_BG,
        border: `1px solid ${RAIL_BORDER}`,
        padding: compact ? '12px 14px' : '16px 18px',
        fontFamily: sans,
      }}
    >
      <header style={{ marginBottom: 12 }}>
        <h3 style={{
          margin: 0,
          fontFamily: serif_,
          fontSize: FS['18'], fontWeight: 600, color: INK,
        }}>
          {t('pipeline.title')}
        </h3>
        <p style={{
          margin: '4px 0 0',
          fontSize: FS.sm, fontStyle: 'italic', color: BODY,
          fontFamily: serif_,
          lineHeight: 1.5,
        }}>
          {t('pipeline.subtitle')}
        </p>
        {/* Visual legend — explains the cog vs quill grammar exactly
            once, at the top, so the meaning is set before the user
            reads any step. Viewer mode has no step list, so no legend. */}
        {!viewerMode && <div style={{
          display: 'flex', gap: 14, marginTop: 10,
          fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: '0.04em',
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            {/* Hollow ring = procedural, mirroring the procedural step nodes. */}
            <span aria-hidden="true" style={{
              width: 9, height: 9, borderRadius: '50%',
              background: swatch.white, border: `1px solid ${COG_COLOR}`,
            }} />
            {t('pipeline.cogLabel')}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            {/* Solid dot = AI refinement, mirroring the AI step nodes. */}
            <span aria-hidden="true" style={{
              width: 9, height: 9, borderRadius: '50%', background: QUILL_COLOR,
            }} />
            {t('pipeline.quillLabel')}
          </span>
        </div>}
      </header>

      {/* Simulation spine — the 7-line distillation. Only renders when
          the settlement has the underlying fields populated; tolerant
          of bare settlements via simulationSpineRows. */}
      <SimulationSpine settlement={settlement} exportsShown={exportsShown} />

      {!viewerMode && (
        <ol style={{
          listStyle: 'none', padding: 0, margin: 0,
          display: 'flex', flexDirection: 'column', gap: 0,
        }}>
          {history.map((entry, i) => (
            <StepRow
              key={`${entry.id}-${i}`}
              entry={entry}
              isLast={i === history.length - 1}
              traces={tracesByStep(settlement, entry.id)}
            />
          ))}
        </ol>
      )}
    </aside>
  );
}
import { exportsAsPrinted } from '../domain/display/tradeListDisplay.js'; // PDF-CURE MS-1 ROUTES 3: the printed exports' one home; at the end of the file, so no cited line moves
