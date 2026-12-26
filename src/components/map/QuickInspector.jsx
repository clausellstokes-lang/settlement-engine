/**
 * QuickInspector.jsx — P136 / M-6 hover-peek for placed settlements.
 *
 * When the user hovers a placement marker (without clicking), this
 * floating card surfaces three high-leverage lines:
 *   • Name + tier · pop
 *   • Pressure sentence (the engine's headline tension)
 *   • Top hook title — the Tier-A plot hook if there is one
 *
 * The full PlacementDetailCard is still the click-to-open surface.
 * QuickInspector is the "what's this place?" peek so the user doesn't
 * have to commit to opening the side card to glance.
 *
 * Position: fixed-top-right of the viewport, just under the toolbar.
 * Matches PlacementDetailCard's corner so the two never compete; the
 * Inspector hides whenever a click-selection is active (the bigger
 * card takes over the spot).
 *
 * Self-gated on:
 *   • hoveredSettlementId is set
 *   • selectedSettlementId is NOT set (committed selection wins)
 *
 * The hover-emit is wired in two symmetric places, both writing
 * hoveredSettlementId through mapSlice's setHoveredSettlementId /
 * clearHoveredSettlementId:
 *   • PlacementsLayer — onPointerEnter/onPointerLeave on each placement
 *     icon (the realm map; touch pointers are ignored, and a drag-start
 *     clears the peek)
 *   • SettlementPalette — onMouseEnter/onFocus on each list card (sidebar)
 * This component is purely presentational.
 */

import { useMemo } from 'react';
import { FS, SLATE, swatch, EMPTY_VALUE } from '../theme.js';
import { useStore } from '../../store';
import { formatCount } from '../../domain/formatNumber.js';
import { settlementSizeLabel } from '../../domain/display/humanizeEngineTokens.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const GOLD = swatch['#C9A24C'];
const INK = swatch['#1B1408'];
const BODY = swatch['#3A2F18'];
const MUTED = swatch['#9C8068'];
const BORDER = swatch['#E8D9B0'];
const PARCH = swatch['#FBF5E6'];
const serif = '"Crimson Text", Georgia, serif';
const sans = '"Nunito", system-ui, sans-serif';

export default function QuickInspector() {
  const mobile = useIsMobile();
  const hoveredId = useStore(s => s.hoveredSettlementId);
  const selectedId = useStore(s => s.selectedSettlementId);
  const saves = useStore(s => s.savedSettlements);

  const save = useMemo(() => {
    if (hoveredId == null) return null;
    return (saves || []).find(s => String(s.id) === String(hoveredId)) || null;
  }, [hoveredId, saves]);

  if (hoveredId == null) return null;
  if (selectedId != null) return null;  // click-selection takes the slot
  if (!save) return null;

  const s = save.settlement || save;
  const name = s.name || save.name || 'Unnamed';
  const size = settlementSizeLabel(s.tier || save.tier, EMPTY_VALUE);
  const pop = formatCount(s.population || 0);
  const pressure = churchLineShown(s.pressureSentence || '', s);
  const topHook = (() => {
    const hooks = Array.isArray(s.plotHooks) ? s.plotHooks
                : Array.isArray(s.hooks) ? s.hooks : [];
    if (!hooks.length) return null;
    const sorted = [...hooks].sort((a, b) => {
      const order = { A: 0, B: 1, C: 2 };
      return (order[a.tier] ?? 3) - (order[b.tier] ?? 3);
    });
    return sorted[0]?.title || sorted[0]?.headline || null;
  })();

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        top: 12, right: 12,
        zIndex: 30,
        minWidth: 240, maxWidth: 320,
        padding: 10,
        background: PARCH,
        border: `1px solid ${BORDER}`,
        borderLeft: `3px solid ${GOLD}`,
        boxShadow: '0 4px 14px rgba(0,0,0,0.20)',
        fontFamily: sans,
        pointerEvents: 'none',  // never blocks clicks on the map underneath
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'baseline',
        gap: 6, justifyContent: 'space-between',
      }}>
        <div style={{
          fontFamily: serif, fontWeight: 700, fontSize: FS['14'],
          color: INK, minWidth: 0, overflow: 'hidden',
          textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
        }}>
          {name}
        </div>
        <div style={{
          fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: GOLD,
          letterSpacing: '0.08em', textTransform: 'uppercase',
          flexShrink: 0,
        }}>
          peek
        </div>
      </div>
      <div style={{
        fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, marginTop: 1,
      }}>
        {size} · {pop} pop
      </div>
      {pressure && (
        <div style={{
          fontFamily: serif, fontSize: proseFontSize(FS['11.5'], mobile),
          color: BODY, lineHeight: 1.5,
          marginTop: 6,
          display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {pressure}
        </div>
      )}
      {topHook && (
        <div style={{
          fontSize: chromeFontSize(FS.xs, mobile), color: SLATE, marginTop: 6,
          display: 'flex', gap: 5, alignItems: 'baseline',
        }}>
          <span style={{
            fontSize: chromeFontSize(FS.nano, mobile), fontWeight: 800, letterSpacing: '0.08em',
            textTransform: 'uppercase', color: SLATE,
          }}>
            Hook
          </span>
          <span style={{
            color: INK, fontWeight: 600,
            minWidth: 0, overflow: 'hidden',
            textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {topHook}
          </span>
        </div>
      )}
    </div>
  );
}
