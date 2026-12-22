/**
 * ChainEdges — draws supply chain paths between settlements.
 *
 * Chains are DERIVED from savedSettlements + placements at render time (via
 * computeMapChains). No `supplyChains` store slice is needed — the source of
 * truth is the saves themselves, and pairwise edges are cheap to recompute
 * when placements change.
 *
 * Filter: only chains whose `good` is in mapState.layers.chainFilter show.
 */

import { useMemo } from 'react';
import { useStore } from '../../store';
import { computeMapChains } from '../../lib/computeMapChains.js';
import { swatch } from '../theme.js';

const GOLD = swatch['#A0762A'];

/** The word on a chain's line (row 1416); the filter and the colour keep the chain's key. */
const CHAIN_PRINTED = Object.freeze({
  iron: 'Iron', grain: 'Grain', timber: 'Timber', textile: 'Textiles', stone: 'Stone', luxury: 'Luxury goods',
});

export default function ChainEdges() {
  // Subscribe to minimal primitives; compute derived data in useMemo so the
  // selector returns reference-stable values between renders (avoid #185).
  const saves      = useStore(s => s.savedSettlements);
  const placements = useStore(s => s.mapState.placements);
  const filter     = useStore(s => s.mapState.layers.chainFilter);
  // Watching this lets us recompute chain paths when geography changes under
  // identical placements (campaign reload, regenerate).
  const geometryVersion = useStore(s => s.geometryVersion);

  // geometryVersion is a deliberate "trigger" dep — the body doesn't
  // read it but we want chain paths to recompute when geography changes
  // under identical placements (campaign reload, regenerate). ESLint
  // can't see the intent.
  const supplyChains = useMemo(
    () => computeMapChains(saves, placements),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [saves, placements, geometryVersion],
  );

  const paths = useMemo(() => {
    if (!supplyChains.length || !placements) return [];

    const settlementToXY = new Map();
    for (const [_burgIdStr, p] of Object.entries(placements)) {
      if (p?.settlementId && typeof p?.x === 'number' && typeof p?.y === 'number') {
        settlementToXY.set(String(p.settlementId), { x: p.x, y: p.y });
      }
    }

    const allow = Array.isArray(filter) && filter.length ? new Set(filter) : null;

    const out = [];
    for (const chain of supplyChains) {
      const good = chain?.good || chain?.resource || 'goods';
      if (allow && !allow.has(good)) continue;
      const path = Array.isArray(chain?.path) ? chain.path : [];
      if (path.length < 2) continue;
      const pts = path
        .map(id => settlementToXY.get(String(id)))
        .filter(Boolean);
      if (pts.length < 2) continue;
      out.push({
        id: chain.id || `chain-${good}-${path[0]}-${path[path.length - 1]}`,
        good,
        pts,
        color: chain.color || GOLD,
      });
    }
    return out;
    // Same deliberate-trigger pattern as the supplyChains memo above.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supplyChains, placements, filter, geometryVersion]);

  if (!paths.length) return null;

  return (
    <g className="sf-chain-edges" pointerEvents="none">
      {paths.map(chain => {
        const d = chain.pts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
          .join(' ');
        return (
          <g key={chain.id}>
            {/* Shadow halo */}
            <path
              d={d}
              fill="none"
              stroke={chain.color}
              strokeWidth={5}
              strokeOpacity={0.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Main path */}
            <path
              d={d}
              fill="none"
              stroke={chain.color}
              strokeWidth={2.5}
              strokeOpacity={0.85}
              strokeDasharray="6 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Good label at midpoint of first segment */}
            {chain.pts.length >= 2 && (
              <text
                x={(chain.pts[0].x + chain.pts[1].x) / 2}
                y={(chain.pts[0].y + chain.pts[1].y) / 2 - 4}
                fontFamily="Georgia, serif"
                fontSize="6"
                fontWeight="700"
                fill={chain.color}
                textAnchor="middle"
                pointerEvents="none"
              >
                {CHAIN_PRINTED[chain.good] || chain.good}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
