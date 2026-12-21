/**
 * SystemStateBar — Four bars, one per dimension, with band labels.
 *
 * Numbers are deliberately de-emphasized (small, gray) and bands are
 * the primary visual ("Strained", "Vulnerable") because the architect
 * critique is right that DMs don't think in spreadsheets. Drivers and
 * risks surface as a tooltip / details disclosure.
 */

import { useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { useStore } from '../../store/index.js';
import { BAND_HINT, dimensionScaleNote } from '../../domain/state/bands.js';
import { statusCase } from '../new/labelLadder.js';
import { dimensionLinesShown } from '../../domain/display/systemStateLinesShown.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, Rating, Roll, labelWords } from '../organic/Devices.jsx';

// THE NEW LOOK (LOOK PANELS B 1, part 2; the owner's order of 2026-12-14): a page of the kit with its section head; each
// dimension a row of the kit (its label in rubric capitals, the rating word with its graduated rule, its figure), ruled
// off by a hairline, no box and no colour of its own; the row's press, its one-open fold and every word are as before.
// Its few rules are the lane's sheet's (styles/organicEditStack.css). Pinned in tests/components/lookPanelsEditStack.test.jsx.

const DIM_META = {
  resilience:       { label: 'Resilience',        desc: 'Can the settlement absorb shocks?' },
  volatility:       { label: 'Volatility',        desc: 'How close is internal conflict?' },
  externalThreat:   { label: 'External Threat',   desc: 'Pressure from outside.' },
  resourcePressure: { label: 'Resource Pressure', desc: 'Are key materials strained?' },
};

const DIM_ORDER = ['resilience', 'volatility', 'externalThreat', 'resourcePressure'];

export default function SystemStateBar() {
  const systemState = useStore(s => s.systemState);
  const settlement = useStore(s => s.settlement);
  if (!systemState) return null;
  return <SystemStateGrid systemState={systemState} settlement={settlement} />;
}

/**
 * Presentational 4-dimension grid (UX overhaul Phase 2). The store-bound
 * SystemStateBar above and the read-view ReadSystemStateBar (its own file,
 * ReadSystemStateBar.jsx — NOT below in this one) both render through this, so
 * the read-view strip in the dossier Summary and the edit-mode bar share ONE
 * visual. Pure — takes the already-derived systemState; no store read.
 * AR-2: the drivers and risks print as the page prints the record they were derived from
 * (`domain/display/systemStateLinesShown.js`); with no record, as the state holds them.
 * @param {{ systemState: any, settlement?: unknown, title?: string }} props
 */
export function SystemStateGrid({ systemState, settlement = null, title = 'Settlement State' }) {
  const [openKey, setOpenKey] = useState(null);
  if (!systemState) return null;
  return (
    <Surface data-testid="system-state-grid" className="lk-page lk-edit-panel">
      <SectionHead>{title}</SectionHead>
      <div className="lk-edit-state">
        {DIM_ORDER.map(key => {
          const dim = systemState[key];
          if (!dim) return null;
          return (
            <DimensionRow
              key={key}
              dimKey={key}
              dim={dim}
              settlement={settlement}
              isOpen={openKey === key}
              onToggle={() => setOpenKey(openKey === key ? null : key)}
            />
          );
        })}
      </div>
    </Surface>
  );
}

function DimensionRow({ dimKey, dim, settlement, isOpen, onToggle }) {
  const { drivers, risks } = dimensionLinesShown(dimKey, dim, settlement);
  const meta = DIM_META[dimKey];
  // ⭐ THE BAR DRAWS THE NUMBER IT PRINTS (bands.js dimensionScaleNote, the §934.20
  // chart-census cure). This row used to fill from `100 - dim.value` for the three
  // lower-is-better dimensions while printing the raw value two spans to the left, so
  // "Volatility · Critical · 88" drew a bar 12 % full. The run is now the same expression
  // as the figure, and where the dimension runs the other way the row says so under the
  // bar. The print twin (src/pdf/sections/SystemStateSnapshot.jsx) took the identical cure
  // in the same commit, off this same leaf, because the two surfaces are pinned to agree.
  const scaleNote = dimensionScaleNote(dimKey);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      title={`${meta.label}: ${dim.band}`}
      className="lk-edit-state__row"
    >
      <p className="lk-edit-state__line">
        <span className="lk-edit-state__label">{meta.label}</span>
        {/* RUNG 3, THE STATUS VALUE — sentence case (components/new/labelLadder.js), the rating word of the kit; its
            print twin `SystemStateSnapshot`'s DimensionCard is pinned to agree CHARACTER FOR CHARACTER. Its graduated
            rule is the bar's run, the same expression as the figure beside it. */}
        <Rating word={statusCase(dim.band)} level={dim.value} />
        <span className="lk-edit-state__value">{dim.value}</span>
      </p>
      {/* The scale note sits UNDER THE BAR, not behind the disclosure: the reader who
          needs it is the one looking at a long bar on a bad dimension, and the caption
          inside `isOpen` is exactly where they are not looking. */}
      {scaleNote && <p className="lk-edit-state__note">{scaleNote}</p>}
      {isOpen && (
        <div className="lk-edit-state__more">
          <p className="lk-i lk-secondary">
            {meta.desc} {BAND_HINT[dim.band]}
          </p>
          {drivers.length > 0 && <Roll label={labelWords('Drivers')} items={drivers} />}
          {risks.length > 0 && <Roll label={labelWords('Risks')} items={risks} />}
        </div>
      )}
    </div>
  );
}
