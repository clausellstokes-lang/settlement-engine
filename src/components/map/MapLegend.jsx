/**
 * MapLegend — persistent, collapsible legend overlaying the map (UX Phase 5, §4.5).
 *
 * Documents what the map's lines and glyphs mean: relationship-edge colors, the
 * pulse-minted war/faith channel colors, the new spatial war glyphs (deployment
 * arrow, siege ring + coalition badge, occupation shading, trade-war prize), and
 * an impact-magnitude scale. DEFAULT-COLLAPSED so a first view stays clean; the
 * open/closed state persists in component state for the session.
 *
 * Pure presentational — no store writes, no read-models. It is a static key, so it
 * renders regardless of campaign state (the glyphs it documents self-gate on the
 * map itself). Positioned bottom-left so it never collides with the right-dock
 * Realm Inspector.
 */

import { useState } from 'react';
import { Map as MapIcon, ChevronDown, ChevronUp } from 'lucide-react';
import Button from '../primitives/Button.jsx';
import { BODY, BORDER, CARD, CARD_ALT, ELEV, FS, GOLD, INK, MUTED, SECOND, SP, sans, swatch } from '../theme.js';
import { REL_EDGE_STYLE, REL_TYPES, relChannelColor } from './relationshipEdgeStyle.js';
import { regionalChannelColor, regionalImpactColor } from '../../lib/regionalMapOverlay.js';
import { LIFECYCLE_GLYPH_STYLE } from './lifecycleGlyphStyle.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// War/faith glyph hues pulled from the SAME regionalMapOverlay source the map
// layer (WarFaithMapOverlay) draws, so the legend can never claim a color the
// map does not render: occupation reuses criminal_corridor (the violet the
// occupation shading actually uses — NOT a re-typed #6d28d9), the trade-war
// prize reuses export_market, the mobilizing glyph reuses information_flow, and
// the impact ring reuses the queued impact color. One recolor in the shared
// source flows to both the drawn glyph and this key.
const OCCUPATION = regionalChannelColor('criminal_corridor');
const PRIZE = regionalChannelColor('export_market');
const MOBILIZE = regionalChannelColor('information_flow');
const IMPACT = regionalImpactColor('queued');
const GLYPH_HILITE = swatch['#FFFBF5']; // decorative inner stroke/fill on the map glyphs

// Relationship edge rows are DERIVED from the shared edge-style source (the
// canonical id list + label + color, dash from the edge metadata), so a new
// canonical type gets a legend row automatically and the key can never claim
// a color or dash the map does not draw.
const REL_KEYS = REL_TYPES.map(t => ({
  label: t.label,
  color: t.color,
  dash: REL_EDGE_STYLE[t.id]?.dash || undefined,
}));

// Pulse-minted war/faith channels — colors come from the SAME WAR_FAITH_STYLE
// the map's RelationshipEdges draws (via relChannelColor), so the key and the
// drawn siege/faith front can never disagree (P11). WAR_FRONT is reused below
// for every war glyph (deployment arrow, siege ring, coalition badge) so a
// single recolor in the shared source flows to all of them.
const WAR_FRONT = relChannelColor('war_front');
const CHANNEL_KEYS = [
  { label: 'War front', color: WAR_FRONT },
  { label: 'Religious authority', color: relChannelColor('religious_authority'), dash: '5 3' },
];

function Swatch({ color, dash }) {
  return (
    <svg width="22" height="10" style={{ flexShrink: 0 }} aria-hidden="true">
      <line x1="1" y1="5" x2="21" y2="5" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeDasharray={dash || undefined} />
    </svg>
  );
}

function Row({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minHeight: 18 }}>
      {children}
    </div>
  );
}

function Label({ children }) {
  const mobile = useIsMobile();
  return (
    <span style={{ color: SECOND, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 750, lineHeight: 1.2 }}>
      {children}
    </span>
  );
}

function GroupTitle({ children }) {
  const mobile = useIsMobile();
  return (
    <div style={{
      color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 900,
      textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2,
    }}>
      {children}
    </div>
  );
}

export default function MapLegend() {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false); // default-collapsed — clean first view

  return (
    <div
      data-testid="map-legend"
      style={{
        position: 'absolute', left: SP.sm, bottom: SP.sm, zIndex: 20,
        width: open ? 232 : 'auto',
        border: `1px solid ${BORDER}`,
        background: CARD, boxShadow: ELEV[3],
        overflow: 'hidden', fontFamily: sans,
      }}
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-label={open ? 'Collapse legend' : 'Expand legend'}
        icon={<MapIcon size={13} color={GOLD} />}
        style={{
          display: 'flex', alignItems: 'center', gap: 7, width: '100%',
          borderRadius: 0,
          background: CARD_ALT, color: INK, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850,
          justifyContent: 'flex-start',
        }}
      >
        <span style={{ flex: 1, textAlign: 'left' }}>Legend</span>
        {open ? <ChevronDown size={13} color={MUTED} /> : <ChevronUp size={13} color={MUTED} />}
      </Button>

      {open && (
        <div style={{ padding: SP.sm, display: 'grid', gap: SP.sm }}>
          <div style={{ display: 'grid', gap: 4 }}>
            <GroupTitle>Impact magnitude</GroupTitle>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="80" height="16" aria-hidden="true">
                {[3, 5, 7, 9].map((r, i) => (
                  <circle key={r} cx={8 + i * 20} cy="8" r={r * 0.7} fill={IMPACT} fillOpacity="0.7" stroke={GLYPH_HILITE} strokeWidth="1" />
                ))}
              </svg>
              <Label>low → high</Label>
            </div>
            <span style={{ color: BODY, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), lineHeight: 1.3 }}>
              Ring size scales with an impact&apos;s severity.
            </span>
          </div>

          {/* components-map-2: the W-LIFECYCLE settlement glyphs (steadings,
              charter rings, relic ruins) draw on the map with no key until now.
              Colors come from the SAME lifecycleGlyphStyle source PlacementsLayer
              draws, so the key and the glyph can never disagree (P11). */}
          <div style={{ display: 'grid', gap: 3 }}>
            <GroupTitle>Lifecycle</GroupTitle>
            {inOrder([
              { name: LIFECYCLE_GLYPH_STYLE.steading.label, row: (
                <Row>
                  <svg width="22" height="12" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <circle cx="11" cy="6" r="3" fill={LIFECYCLE_GLYPH_STYLE.steading.fill} stroke={LIFECYCLE_GLYPH_STYLE.steading.stroke} strokeWidth="0.8" />
                  </svg>
                  <Label>{LIFECYCLE_GLYPH_STYLE.steading.label}</Label>
                </Row>
              ) },
              { name: LIFECYCLE_GLYPH_STYLE.charterRing.label, row: (
                <Row>
                  <svg width="22" height="14" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <circle cx="11" cy="7" r="2.5" fill={LIFECYCLE_GLYPH_STYLE.steading.fill} stroke={LIFECYCLE_GLYPH_STYLE.steading.stroke} strokeWidth="0.7" />
                    <circle cx="11" cy="7" r="5" fill="none" stroke={LIFECYCLE_GLYPH_STYLE.charterRing.stroke} strokeWidth="1" />
                  </svg>
                  <Label>{LIFECYCLE_GLYPH_STYLE.charterRing.label}</Label>
                </Row>
              ) },
              { name: LIFECYCLE_GLYPH_STYLE.ruin.label, row: (
                <Row>
                  <svg width="22" height="14" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <path d="M6,11 L8,4 L10,11 Z M12,11 L14,6 L16,11 Z" fill={LIFECYCLE_GLYPH_STYLE.ruin.fill} stroke={LIFECYCLE_GLYPH_STYLE.ruin.stroke} strokeWidth="0.6" />
                    <line x1="4" y1="11" x2="18" y2="11" stroke={LIFECYCLE_GLYPH_STYLE.ruin.stroke} strokeWidth="0.8" />
                  </svg>
                  <Label>{LIFECYCLE_GLYPH_STYLE.ruin.label}</Label>
                </Row>
              ) },
            ])}
          </div>

          {/* Static relationship edges — the reference key. */}
          <div style={{ display: 'grid', gap: 3 }}>
            <GroupTitle>Relationships</GroupTitle>
            {orderByName(REL_KEYS, k => k.label).map(k => (
              <Row key={k.label}><Swatch color={k.color} dash={k.dash} /><Label>{k.label}</Label></Row>
            ))}
          </div>

          {/* The groups A to Z, and the rows in each (LISTS 188). */}
          <div style={{ display: 'grid', gap: 3 }}>
            <GroupTitle>War &amp; Faith</GroupTitle>
            {inOrder([
              ...CHANNEL_KEYS.map(k => ({ name: k.label, row: <Row><Swatch color={k.color} dash={k.dash} /><Label>{k.label}</Label></Row> })),
              { name: 'Deployment (home → target)', row: (
                <Row>
                  <svg width="22" height="14" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <line x1="1" y1="7" x2="17" y2="7" stroke={WAR_FRONT} strokeWidth="2" strokeDasharray="4 2" />
                    <path d={'M16,3 L21,7 L16,11 Z'} fill={WAR_FRONT} />
                  </svg>
                  <Label>Deployment (home → target)</Label>
                </Row>
              ) },
              { name: 'Siege + coalition count', row: (
                <Row>
                  <svg width="22" height="16" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <circle cx="9" cy="8" r="6" fill="none" stroke={WAR_FRONT} strokeWidth="1.6" strokeDasharray="3 2" />
                    <circle cx="16" cy="3" r="4.5" fill={WAR_FRONT} />
                    <text x="16" y="5.4" textAnchor="middle" fontSize="6" fontWeight="800" fill={GLYPH_HILITE}>2</text>
                  </svg>
                  <Label>Siege + coalition count</Label>
                </Row>
              ) },
              { name: 'Occupied (conquered)', row: (
                <Row>
                  <svg width="22" height="16" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <circle cx="11" cy="8" r="7" fill={OCCUPATION} fillOpacity="0.18" stroke={OCCUPATION} strokeOpacity="0.5" strokeDasharray="3 2" />
                  </svg>
                  <Label>Occupied (conquered)</Label>
                </Row>
              ) },
              { name: 'Trade-war prize', row: (
                <Row>
                  <svg width="22" height="16" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <path d="M11,2 L16,8 L11,14 L6,8 Z" fill={PRIZE} stroke={GLYPH_HILITE} strokeWidth="0.8" />
                  </svg>
                  <Label>Trade-war prize</Label>
                </Row>
              ) },
              { name: 'War readiness (dashed: for the DM only)', row: (
                <Row>
                  <svg width="22" height="16" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <path d="M5,11 A5,5 0 1 1 13,11" fill="none" stroke={MOBILIZE} strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <Label>War readiness (dashed: for the DM only)</Label>
                </Row>
              ) },
            ])}
          </div>
        </div>
      )}
    </div>
  );
}
import { Fragment } from 'react';
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 186, 188; at the end of the file, so no cited line moves

/** A group's rows A to Z by the words printed. @param {Array<{ name: string, row: import('react').ReactNode }>} rows */
const inOrder = (rows) => orderByName(rows, (r) => r.name).map((r) => <Fragment key={r.name}>{r.row}</Fragment>);
