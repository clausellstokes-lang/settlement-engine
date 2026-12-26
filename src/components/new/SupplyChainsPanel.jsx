import React from 'react';
import { FS, inked, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/goods/chains.js';
import { exactGoodId, goodText } from '../../domain/region/goodsCatalog.js';
import { institutionDisplayName, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { chainHousesOf, chainSourceOf } from '../../domain/display/chainHouses.js';

// ── Build a lookup: chainId → full chain definition ──────────────────────────
const CHAIN_DEFS = {};
Object.values(SUPPLY_CHAIN_NEEDS || {}).forEach(cat => {
  (cat.chains || []).forEach(c => { if (c.id) CHAIN_DEFS[c.id] = c; });
});

// ── Status config ─────────────────────────────────────────────────────────────
export const STATUS = {
  active:      { color: inked('#1b1408'), bg: inked('#faf8f4'), border: inked('#d8c8a8'), label: 'Active',      dot: '●' },
  confirmed:   { color: inked('#6b5340'), bg: inked('#f8f5f0'), border: inked('#c8b898'), label: 'Reviewed',    dot: '✓' },
  stale:       { color: inked('#8a5010'), bg: inked('#fdf8ec'), border: inked('#e0c070'), label: 'Needs Review', dot: '◐' },
  blocked:     { color: inked('#8a5010'), bg: inked('#fdf8ec'), border: inked('#e0c070'), label: 'Blocked',     dot: '◐' },
  ineligible:  { color: inked('#6b5340'), bg: inked('#f8f5f0'), border: inked('#c8b898'), label: 'Ineligible',  dot: '○' },
  running:     { color: inked('#1b1408'), bg: inked('#faf8f4'), border: inked('#d8c8a8'), label: 'Running',     dot: '●' },
  operational: { color: inked('#1b1408'), bg: inked('#faf8f4'), border: inked('#d8c8a8'), label: 'Running',     dot: '●' },
  vulnerable:  { color: inked('#8a5010'), bg: inked('#fdf8ec'), border: inked('#e0c070'), dot: '◐' }, // W2: no word here (the panel prints colour and the dot); a line's word is domain/display/supplyShown.js's
  impaired:    { color: inked('#8b2e2e'), bg: inked('#fdf4f4'), border: inked('#e8b0b0'), dot: '○' },
  broken:      { color: inked('#8b2e2e'), bg: inked('#fdf4f4'), border: inked('#e8b0b0'), label: 'Broken',      dot: '✕' },
  // Ported master fix: computeActiveChains emits 'entrepot' (a healthy re-export
  // hub); without its own chip it fell through to Vulnerable.
  entrepot:            { color: inked('#a0762a'), bg: inked('#faf6ec'), border: inked('#d8c090'), label: 'Transit',             dot: '●' },
  // Ported master fix: EconomicsTab emits this status; without its own chip it
  // fell through to Vulnerable. Info-blue to match the magic tag (vetoable
  // cosmetic: master chose blue over the old purple).
  magically_sustained: { color: swatch.info, bg: swatch.infoBg, border: inked('#a0b0d8'), label: 'Magically sustained', dot: '✦' },
};
export const getStatus = s => STATUS[s] || STATUS.vulnerable;

// ── Arrow component ───────────────────────────────────────────────────────────
const Arrow = ({ color = inked('#9c8068') }) => (
  <span style={{ color, fontSize: FS['14'], fontWeight: 700, flexShrink: 0, userSelect: 'none', padding: '0 3px' }}>→</span>
);

// ── Node: resource ────────────────────────────────────────────────────────────
const ResourceNode = ({ icon, label, depleted, st }) => {
  const mobile = useIsMobile();
  return (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 4,
    background: depleted ? inked('#fdf8ec') : st.bg,
    border: `1px solid ${depleted ? inked('#d8b060') : st.border}`,
    padding: '3px 8px', flexShrink: 0,
    opacity: depleted ? 0.75 : 1,
  }}>
    {icon && <span style={{ fontSize: FS.md }}>{icon}</span>}
    <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: depleted ? inked('#8a5010') : st.color }}>
      {label}{depleted ? ' (depleted)' : ''}
    </span>
  </div>
  );
};

// ── Node: institution ─────────────────────────────────────────────────────────
const InstNode = ({ name, present, st }) => {
  const mobile = useIsMobile();
  return (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 3,
    background: present ? st.bg : inked('#f8f5f0'),
    border: `1px ${present ? 'solid' : 'dashed'} ${present ? st.border : inked('#c8b898')}`,
    padding: '3px 8px', flexShrink: 0,
  }}>
    <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: present ? 700 : 400,
      color: present ? st.color : inked('#9c8068'),
      fontStyle: present ? 'normal' : 'italic' }}>
      {name}{!present ? ' (missing)' : ''}
    </span>
  </div>
  );
};

// ── Node: import ──────────────────────────────────────────────────────────────
const ImportNode = ({ label }) => {
  const mobile = useIsMobile();
  return (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 3,
    background: swatch['#FAF8F4'], border: `1px dashed ${STATUS.magically_sustained.border}`,
    padding: '3px 8px', flexShrink: 0,
  }}>
    <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 600, color: swatch.info }}>Import: {label}</span>
  </div>
  );
};

// ── Node: output / export ─────────────────────────────────────────────────────
const OutputNode = ({ label, isExport }) => {
  const mobile = useIsMobile();
  return (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 3,
    background: swatch['#FAF8F4'],
    border: `1px solid ${swatch['#D8C8A8']}`,
    padding: '3px 8px', flexShrink: 0,
  }}>
    {isExport && <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: swatch.inkMag }}>↗</span>}
    <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: isExport ? 700 : 500,
      color: isExport ? inked('#1b1408') : inked('#6b5340') }}>
      {label}
    </span>
    {isExport && <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: swatch.inkMag, marginLeft: 2, textTransform: 'uppercase' }}>Export</span>}
  </div>
  );
};

// ── The chain facts only this diagram carried ─────────────────────────────────
/**
 * THE FOUR FACTS A CHAIN CARD OWES THE READER BEYOND ITS STATUS (UX consolidation
 * 2026-10-30, RULINGS-T2 T2-6). The Economics tab used to print every chain twice — once as
 * an Economic Flows card, once as a Supply Chains diagram row (974/974 identical sets) — and
 * only the diagram carried these four. Economic Flows is now the ONE rendering on the tab,
 * so it reads them from here, and `ChainRow` (still the Compendium's chain renderer) reads
 * the same derivation: one source, two hosts, no drift.
 *
 * @param {object} chain an `economicState.activeChains[]` row
 * @param {ReadonlyArray<string>} instNames the settlement's institution names, raw
 * @param {{ resource?: unknown } | null} [printed] chainPrintName(chain, town): the source a toll prints under the town's
 *   access (chainSourceOf, composed with COHERENCE-AGREE-6 F1)
 * @returns {{resource: string|null, resourceDepleted: boolean,
 *   institutions: Array<{name: string, present: boolean}>, importedUpstream: string[],
 *   upstreamNote: null}}
 */
export function chainFlowFacts(chain, instNames = [], printed = null, town = null) {
  return {
    // R2-CODE-B round 3, ruling (d) (#804): no ground the record says is absent (domain/display/chainHouses.js);
    // with the town, a toll renamed by its access names that access (R2-CODE-B-7, composed with F1).
    resource: chainSourceOf(chain, printed),
    resourceDepleted: !!chain?.resourceDepleted,
    // Which processing institutions are actually present? R2-CODE-B item 1: each named once, by the
    // seam's house label (domain/display/chainHouses.js), never a rank's count range the roster lacks.
    // LEFT-CHAIN L18 (BR10 (3)): handed the town, a card on a spent ground lists no source house the supply rule reads at
    // work on another ground of its own (chainHouses.js :: chainHousesOf); without it, the reading before.
    institutions: chainHousesOf(chain?.processingInstitutions, instNames, town ? { chain, town } : null),
    // R2-CODE-B-SIDE item 2 (#366, #799 "Import: Food Processing" beside mills and a brewery; #699 "Precious
    // metal veins · Import: Mining & Coinage"): `upstreamMissing` holds the CHAIN IDS the generator found not
    // running here, and a chain's label is a category of work, not a good. The From line names a good or a
    // ground the record holds, or nothing; the goods the town buys in are the trade list's, which this card
    // is not handed, so it names none. The field stays so every reader of the facts keeps its shape.
    importedUpstream: [],
    // R2-CODE-B-SIDE item 1 (#1375 HIGH, #791, #1256, #448, #630, #793, #800, #1255, #367): the generator's
    // upstream note leaves the card. It is written from the other chains' states and from which chain ids are
    // active (generators/computeActiveChains.js), and this card is handed one chain and the roster's names: no
    // read it holds makes the note true (on the census's 720: 337 of 432 "Needs imported X: no local source"
    // beside the town's own source of X, 149 of 175 "Upstream X chain is impaired" over a chain that is only
    // vulnerable). The card's status says the chain is vulnerable; the upstream chain's own card says why.
    // The record keeps the note (no byte moves). The field stays so every reader of the facts keeps its shape.
    upstreamNote: null,
  };
}

// ── Single chain row ──────────────────────────────────────────────────────────
export function ChainRow({ chain, instNames, primaryExports, mobile }) {
  const st      = getStatus(chain.status);
  const def     = CHAIN_DEFS[chain.chainId] || {};
  const isExportable = chain.exportable && !chain.entrepot;
  const facts = chainFlowFacts(chain, instNames);

  // Which processing institutions are actually present?
  const insts = facts.institutions;

  // Outputs: match against primaryExports — canonical good id first
  // (subsumption renames within a good: 'Boots and shoes' can survive as
  // 'Leather goods', which the first-word check below can't see), then the
  // substring check as the fallback for custom/unrecognized labels.
  const exportIds = new Set((primaryExports || []).map(exactGoodId).filter(Boolean));
  const outputs = (chain.outputs || def.outputs || []).slice(0, 2).map(o => {
    const oid = exactGoodId(o);
    return {
      label: o,
      isExport: isExportable && (
        (oid != null && exportIds.has(oid)) ||
        (primaryExports || []).some(ex => {
          // ex may be a bare string OR the {good/name/label} object shape —
          // goodText() keeps `.toLowerCase()` from throwing on an object export.
          const e = goodText(ex).toLowerCase();
          return e.includes(o.toLowerCase().split(' ')[0]) ||
            o.toLowerCase().includes(e.split(' ')[0]);
        })
      ),
    };
  });
  const hasExport = outputs.some(o => o.isExport) || (isExportable && !outputs.length);

  // Upstream imports needed
  const importedUpstream = facts.importedUpstream;

  // Mobile: compressed single-line view
  if (mobile) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px',
        background: st.bg, borderLeft: `3px solid ${st.border}`}}>
        {/* Icon sweep 2026-08-03: the built-in corpus authors no resourceIcon, so
            this slot renders ONLY for custom/AI-authored chains that carry one.
            An unguarded span emitted an empty box that still ate the flex gap. */}
        {chain.resourceIcon && <span style={{ fontSize: FS.sm }}>{chain.resourceIcon}</span>}
        <span style={{ fontSize: FS.sm, fontWeight: 700, color: st.color, flex: 1 }}>{chain.label}</span>
        {hasExport && <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: swatch.inkMag, padding: '1px 5px', textTransform: 'uppercase' }}>Export</span>}
        <span style={{ fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 700, color: st.color }}>{st.dot}</span>
      </div>
    );
  }

  return (
    <div style={{ padding: '8px 12px', background: st.bg,
      borderLeft: `3px solid ${st.border}`, 
      border: `1px solid ${st.border}`, borderLeftWidth: 3 }}>

      {/* Main chain flow */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', rowGap: 4 }}>

        {/* Resource node */}
        {chain.resource && (
          <>
            <ResourceNode
              icon={chain.resourceIcon}
              label={chain.resource}
              depleted={chain.resourceDepleted}
              st={st} />
            <Arrow color={st.border} />
          </>
        )}

        {/* Import nodes (upstream dependencies covered by imports) */}
        {importedUpstream.map((imp, i) => (
          <React.Fragment key={i}>
            <ImportNode label={imp} />
            <Arrow color={inked('#a0b0d8')} />
          </React.Fragment>
        ))}

        {/* Institution nodes */}
        {insts.map((inst, i) => (
          <React.Fragment key={i}>
            {/* §934.13 — the NODE's word is the display label; `inst.present` above was
                computed from the raw name against the settlement's raw roster. */}
            <InstNode name={nameMarkPrinted(institutionDisplayName(inst.name))} present={inst.present} st={st} />
            {i < insts.length - 1 && <Arrow color={st.border} />}
          </React.Fragment>
        ))}

        {/* Outputs */}
        {outputs.length > 0 && (
          <>
            <Arrow color={st.border} />
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {outputs.map((o, i) => <OutputNode key={i} label={o.label} isExport={o.isExport} />)}
            </div>
          </>
        )}
      </div>

    </div>
  );
}

// ── The panel that used to mount here ─────────────────────────────────────────
// The grouped SupplyChainsPanel (category groups, legend) left the Economics tab in the UX
// consolidation of 2026-10-30 (RULINGS-T2 T2-6): it rendered the same chain set Economic
// Flows renders, on 974 of 974 towns. Its four unique facts travel through
// `chainFlowFacts` above into Economic Flows; `ChainRow` stays for the Compendium.
