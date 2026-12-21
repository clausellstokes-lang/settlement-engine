/**
 * WhatChangedPanel — the "What changed & why" read surface (UX overhaul Phase 2,
 * plan §4.1). Shown only POST-ADVANCE, when a prior causal snapshot exists: it
 * diffs the prior vs current causal state per variable (compareCausalState) and
 * renders the before→band→after story, plus the population arc from
 * populationHistory.
 *
 * SELF-GATING — renders NOTHING when there is no prior snapshot (a freshly
 * generated, never-advanced settlement) and no population history. A new DM at a
 * just-generated town sees nothing extra; depth appears once the world has moved.
 *
 * Pure read-model + presentation. The diff is computed by the engine's
 * compareCausalState (same function the event pipeline uses), so the panel can
 * never disagree with the substrate.
 */

import { useMemo } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { compareCausalState, deriveCausalState } from '../../domain/causalState.js';
import { buildTrendLenses } from '../../domain/display/trendLens.js';
import { formatCount } from '../../domain/formatNumber.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead } from '../organic/Devices.jsx';

// THE ERRATUM SLIP (Deep Craft: the dossier's correction-notice voice): a
// regression is marked in the oxblood apparatus (the erratum voice, the page's
// rubric ink), an improvement in the page's strong ink. The +/- sign and the
// explanation carry the direction, so colour is never the sole channel. THE NEW
// LOOK (LOOK PANELS B 1 and 2): the ink is the lane's sheet's, by class.
function deltaClass(entry) {
  const better = (entry.polarity === 'higher_is_better' && entry.change > 0) ||
                 (entry.polarity === 'lower_is_better' && entry.change < 0);
  return better ? 'lk-edit-delta lk-edit-delta--better' : 'lk-edit-delta lk-edit-delta--worse';
}

/**
 * Resolve the prior/current causal states to diff. Accepts either explicit
 * causal-state objects (`before`/`after`) or settlement objects
 * (`priorSettlement`/`settlement`) it derives from. The current side falls back
 * to deriving from `settlement` when no explicit `after` is given.
 * @param {{ before?: any, after?: any, priorSettlement?: any, settlement?: any }} args
 */
function resolveStates({ before, after, priorSettlement, settlement }) {
  const beforeState = before || (priorSettlement ? deriveCausalState(priorSettlement) : null);
  const afterState = after || (settlement ? deriveCausalState(settlement) : null);
  return { beforeState, afterState };
}

/**
 * @param {{
 *   settlement?: any,
 *   priorSettlement?: any,
 *   before?: any,
 *   after?: any,
 *   populationHistory?: Array<number|{ population?: number, tick?: number }>,
 * }} props
 */
export default function WhatChangedPanel({ settlement, priorSettlement, before, after, populationHistory }) {
  const model = useMemo(() => {
    const { beforeState, afterState } = resolveStates({ before, after, priorSettlement, settlement });
    const deltas = beforeState && afterState ? compareCausalState(beforeState, afterState) : [];
    const history = Array.isArray(populationHistory)
      ? populationHistory
        .map(p => (typeof p === 'number' ? p : Number(p?.population)))
        .filter(n => Number.isFinite(n))
      : (Array.isArray(settlement?.populationHistory)
          ? settlement.populationHistory
            .map((/** @type {any} */ p) => (typeof p === 'number' ? p : Number(p?.population)))
            .filter((/** @type {any} */ n) => Number.isFinite(n))
          : []);
    // V-25e — RADAR LENSES v1: derived trend readings from the populationHistory ring
    // (trend, never prophecy — every reading is retrospective and claims-parity-pinned).
    const lenses = buildTrendLenses({ settlement });
    return { deltas, history, hasPrior: !!beforeState, lenses };
  }, [settlement, priorSettlement, before, after, populationHistory]);

  // Self-gate: no prior snapshot and no population arc ⇒ nothing to say.
  if (!model.hasPrior && model.history.length < 2) return null;
  if (model.deltas.length === 0 && model.history.length < 2) return null;

  const popFirst = model.history[0];
  const popLast = model.history[model.history.length - 1];
  const popChange = popLast - popFirst;

  // THE NEW LOOK (LOOK PANELS B 2, part 2.8; the owner's order of 2026-12-14): a page of the kit, no card and no tinted
  // head band. Its section head with its hint beside it; each change a ruled line, its sign in the ink of its direction;
  // the population's arc and the trend lens as lines of words, each lead-in bold as before. Every word, figure and order
  // kept. Pinned in tests/components/lookPanelsEditStack.test.jsx.
  return (
    <Surface className="lk-page lk-edit-panel" data-testid="what-changed-panel">
      <div className="lk-edit-headline">
        <SectionHead>What changed &amp; why</SectionHead>
        <span className="lk-edit-count">since the world last moved</span>
      </div>

      {/* The causal-diff block is shown ONLY when a real prior snapshot was
          compared (hasPrior). Without one, "held steady" would be a quiet lie:
          we didn't compare, we just lack the before. In that case only the
          population arc below reports change. */}
      {model.hasPrior && (
        model.deltas.length > 0 ? (
          <ul data-testid="what-changed-list" className="lk-edit-rows">
            {model.deltas.map(entry => (
              <li key={entry.variable} data-variable={entry.variable} className="lk-edit-change">
                <span className={deltaClass(entry)}>
                  {entry.change > 0 ? `+${entry.change}` : entry.change}
                </span>
                {entry.explanation}
              </li>
            ))}
          </ul>
        ) : (
          <p className="lk-edit-line">
            Nothing changed.
          </p>
        )
      )}

      {model.history.length >= 2 && (
        <p data-testid="population-arc" className="lk-edit-line lk-edit-arc">
          <strong>Population:</strong> {formatCount(popFirst)} → {formatCount(popLast)}{' '}
          <span className={popChange >= 0 ? 'lk-edit-delta lk-edit-delta--better' : 'lk-edit-delta lk-edit-delta--worse'}>
            ({popChange >= 0 ? '+' : ''}{formatCount(popChange)})
          </span>
        </p>
      )}

      {/* V-25e: the trend lens strip, what the recent history HAS shown (a retrospective
          reading, never a forecast). Ink + the reading word carry the direction (two
          channels); self-gates to nothing when there is no ring to read. */}
      {model.lenses.length > 0 && (
        <div data-testid="trend-lenses" className="lk-edit-lenses">
          {model.lenses.map(lens => (
            <p key={lens.id} className="lk-edit-line">
              <strong>{lens.label}</strong>{' '}
              <span className={lens.direction === 'rising' ? 'lk-edit-delta lk-edit-delta--better'
                : lens.direction === 'falling' ? 'lk-edit-delta lk-edit-delta--worse' : 'lk-edit-delta'}>
                {lens.reading}
              </span>
            </p>
          ))}
        </div>
      )}
    </Surface>
  );
}
