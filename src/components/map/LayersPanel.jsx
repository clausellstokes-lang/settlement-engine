/**
 * LayersPanel — right-side sidebar listing every overlay layer with a
 * checkbox toggle and, where applicable, a filter sub-list.
 *
 * Layers:
 *   - Relationships (with per-type filter: trade_partner, allied, …)
 *   - Supply chains (with per-good filter — optional)
 *   - Labels
 *   - Markers
 *   - Forests
 *   - Native state borders
 *   - Native culture regions
 */

import { X, Check, Lock } from 'lucide-react';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import { useStore } from '../../store';
import { triggerPricingMoment } from '../../lib/pricingMoments.js';
import { GOLD, INK, MUTED, SECOND, BORDER, BORDER2, CARD, CARD_HDR, sans, FS, SP, swatch } from '../theme.js';
import { REGIONAL_CHANNEL_TYPES } from '../../domain/region/index.js';
import { regionalChannelColor, regionalImpactColor } from '../../lib/regionalMapOverlay.js';
// components-map-3: the relationship palette is single-sourced from
// relationshipEdgeStyle (the drawn edge + the key can never disagree, P11). This
// panel used to re-declare a byte-identical-but-drift-armed copy.
import { REL_TYPES } from './relationshipEdgeStyle.js';
// POLIS-3 — the travel-rings legend, single-sourced from the layer's own bands.
import { travelRingLegend } from './TravelRingsLayer.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const REGIONAL_IMPACT_STATUS_FILTERS = ['queued', 'applied', 'resolved', 'ignored', 'expired'];
const DEFAULT_REGIONAL_IMPACT_FILTER = ['queued', 'applied', 'resolved'];

// DESIGN_THE_ROADS §13 — the Travelers overlay sub-layers. Armies + migrant columns read
// live ledgers (always available); envoys are present only when the roads ledger is lit.
const TRAVELER_SUBLAYERS = [
  { id: 'armies', label: 'Armies', color: swatch.danger },
  { id: 'migrants', label: 'Migrant columns', color: swatch['#5A6E82'] },
  { id: 'envoys', label: 'Envoys', color: swatch['#A0762A'] },
];

function human(value) {
  return String(value || '').replace(/_/g, ' ');
}

export default function LayersPanel({ onClose }) {
  const mobile = useIsMobile();
  const layers         = useStore(s => s.mapState.layers);
  const toggleLayer    = useStore(s => s.toggleLayer);
  const setLayerFilter = useStore(s => s.setLayerFilter);
  // mapChains tier gate (Owner Ruling #5 — "enforce mapChains"): the Supply
  // chains toggle is the affordance, so the gate lives HERE (and at the
  // MapOverlay render + RoutesToolbar twin), never in the derivation. Locked =
  // visible-but-locked per the RealmDashboardLocked "reachable, not hidden"
  // precedent; a click on the locked row fires the map-family pricing moment
  // instead of toggling (no store write — the stored layers.chains survives an
  // upgrade untouched, so chains reappear without re-toggling).
  const mapChainsUnlocked = useStore(s => typeof s.canUseMapChains === 'function' && s.canUseMapChains());
  const authTier = useStore(s => s.auth?.tier);

  const relFilter = new Set(Array.isArray(layers.relationshipFilter) ? layers.relationshipFilter : []);
  const regionalChannelFilter = new Set(
    Array.isArray(layers.regionalChannelFilter) && layers.regionalChannelFilter.length
      ? layers.regionalChannelFilter
      : REGIONAL_CHANNEL_TYPES
  );
  const regionalImpactFilter = new Set(
    Array.isArray(layers.regionalImpactStatusFilter) && layers.regionalImpactStatusFilter.length
      ? layers.regionalImpactStatusFilter
      : DEFAULT_REGIONAL_IMPACT_FILTER
  );
  const regionalMinSeverity = Number.isFinite(layers.regionalMinSeverity)
    ? layers.regionalMinSeverity
    : 0;

  function toggleRelType(type) {
    const next = new Set(relFilter);
    if (next.has(type)) next.delete(type); else next.add(type);
    setLayerFilter('relationshipFilter', Array.from(next));
  }

  function toggleRegionalChannelType(type) {
    const next = new Set(regionalChannelFilter);
    if (next.has(type)) next.delete(type); else next.add(type);
    setLayerFilter(
      'regionalChannelFilter',
      next.size === REGIONAL_CHANNEL_TYPES.length ? null : Array.from(next),
    );
  }

  function toggleRegionalImpactStatus(status) {
    const next = new Set(regionalImpactFilter);
    if (next.has(status)) next.delete(status); else next.add(status);
    setLayerFilter('regionalImpactStatusFilter', Array.from(next));
  }

  const travelersFilter = new Set(
    Array.isArray(layers.travelersFilter) && layers.travelersFilter.length
      ? layers.travelersFilter
      : TRAVELER_SUBLAYERS.map(s => s.id)
  );
  function toggleTravelerSub(id) {
    const next = new Set(travelersFilter);
    if (next.has(id)) next.delete(id); else next.add(id);
    setLayerFilter('travelersFilter', next.size === TRAVELER_SUBLAYERS.length ? null : Array.from(next));
  }

  return (
    <div style={{
      width: 240, minHeight: 0,
      display: 'flex', flexDirection: 'column',
      background: CARD, border: `1px solid ${BORDER}`,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: `${SP.sm}px ${SP.md}px`,
        background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`,
      }}>
        <div style={{
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: SECOND,
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          Layers
        </div>
        <IconButton
          Icon={X}
          label="Close"
          onClick={onClose}
          tone="ghost"
          size="md"
        />
      </div>

      {/* Layer list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: SP.sm }}>
        <LayerToggle
          label="GM regional channels"
          checked={layers.regionalShowGm !== false}
          onChange={() => toggleLayer('regionalShowGm')}
        />
        <LayerToggle
          label="Labels"
          checked={!!layers.labels}
          onChange={() => toggleLayer('labels')}
        />
        <LayerToggle
          label="Markers"
          checked={!!layers.markers}
          onChange={() => toggleLayer('markers')}
        />
        <LayerToggle
          label="Regional channels"
          checked={!!layers.regionalChannels}
          onChange={() => toggleLayer('regionalChannels')}
        />
        {layers.regionalChannels && (
          <div style={{ marginLeft: SP.md, marginBottom: SP.sm }}>
            {orderByName(REGIONAL_CHANNEL_TYPES, human).map(type => (
              <FilterChip
                key={type}
                label={human(type)}
                color={regionalChannelColor(type)}
                active={regionalChannelFilter.has(type)}
                onClick={() => toggleRegionalChannelType(type)}
              />
            ))}
          </div>
        )}
        <LayerToggle
          label="Regional impacts"
          checked={!!layers.regionalImpacts}
          onChange={() => toggleLayer('regionalImpacts')}
        />
        {layers.regionalImpacts && (
          <div style={{ marginLeft: SP.md, marginBottom: SP.sm }}>
            {REGIONAL_IMPACT_STATUS_FILTERS.map(status => (
              <FilterChip
                key={status}
                label={human(status)}
                color={regionalImpactColor(status)}
                active={regionalImpactFilter.has(status)}
                onClick={() => toggleRegionalImpactStatus(status)}
              />
            ))}
            <label
              htmlFor="regional-min-severity"
              style={{
              display: 'flex',
              alignItems: 'center',
              gap: SP.xs,
              marginTop: 4,
              fontSize: chromeFontSize(FS.xxs, mobile),
              color: MUTED,
              fontFamily: sans,
              fontWeight: 700,
            }}>
              Severity
              <input
                id="regional-min-severity"
                type="range"
                aria-label="Minimum severity"
                min="0"
                max="0.8"
                step="0.1"
                value={regionalMinSeverity}
                onChange={e => setLayerFilter('regionalMinSeverity', Number(e.target.value))}
                style={{ width: 96, accentColor: GOLD }}
              />
              {Math.round(regionalMinSeverity * 100)}%
            </label>
          </div>
        )}
        <LayerToggle
          label="Relationships"
          checked={!!layers.relationships}
          onChange={() => toggleLayer('relationships')}
        />
        {layers.relationships && (
          <div style={{ marginLeft: SP.md, marginBottom: SP.sm }}>
            {orderByName(REL_TYPES, t => t.label).map(t => (
              <FilterChip
                key={t.id}
                label={t.label}
                color={t.color}
                active={relFilter.has(t.id)}
                onClick={() => toggleRelType(t.id)}
              />
            ))}
          </div>
        )}
        <LayerToggle
          label="Roads"
          checked={!!layers.roads}
          onChange={() => toggleLayer('roads')}
        />
        <LayerToggle
          label="Settlements"
          checked={layers.placements !== false}
          onChange={() => toggleLayer('placements')}
        />
        <LayerToggle
          label="Supply chains"
          checked={mapChainsUnlocked && !!layers.chains}
          locked={!mapChainsUnlocked}
          lockedHint="Supply chains unlock with Cartographer"
          onChange={() => {
            if (!mapChainsUnlocked) {
              triggerPricingMoment('map_realm_teaser', useStore.getState().setActivePricingMoment, { tier: authTier });
              return;
            }
            toggleLayer('chains');
          }}
        />
        {/* POLIS-4 — the territory partition lens, with its impressionism
            DECLARED in the legend (the A1.2 §9 in-legend fork). */}
        <LayerToggle
          label="Territory"
          checked={!!layers.territory}
          onChange={() => toggleLayer('territory')}
        />
        {layers.territory && (
          <div style={{ marginLeft: SP.md, marginBottom: SP.sm }}>
            <span style={{ fontFamily: sans, fontSize: proseFontSize(FS.micro, mobile), color: MUTED, lineHeight: 1.4 }}>
              Drawn once the realm’s geography is mapped. Dots show how far each settlement reaches by road,
              not exact borders. Larger places show stronger.
            </span>
          </div>
        )}
        {/* POLIS-3 — travel rings: banded halos from the SELECTED settlement,
            legend single-sourced from the layer's own band vocabulary. */}
        <LayerToggle
          label="Travel rings"
          checked={!!layers.travelRings}
          onChange={() => toggleLayer('travelRings')}
        />
        {layers.travelRings && (
          <div style={{ marginLeft: SP.md, marginBottom: SP.sm, display: 'grid', gap: 2 }}>
            <span style={{ fontFamily: sans, fontSize: proseFontSize(FS.micro, mobile), color: MUTED, lineHeight: 1.4 }}>
              Drawn once the realm’s geography is mapped. Choose a settlement on the map to see how far the others are by road, this season.
            </span>
            {travelRingLegend().map(row => (
              <span key={row.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: sans, fontSize: chromeFontSize(FS.micro, mobile), color: MUTED }}>
                {/* A RULE, NOT A RING. The band key was drawn as a rounded 8x8
                    circle and tripped the deep-craft kill list's radius ceiling
                    (85 > 84) — the rounded-plate tell this estate flattens on
                    sight. A 2px rule in the band's own colour is the panel's
                    landed idiom (rules on the ground, never rounded chips), reads
                    as a BAND rather than a point, and costs the ceiling nothing.
                    ⚠ That ratchet counts COMMENT lines too, by design — so this
                    note must not spell the property it just removed. */}
                <span aria-hidden="true" style={{ width: 10, height: 2, background: row.color, flexShrink: 0 }} />
                {row.word}
              </span>
            ))}
          </div>
        )}
        <LayerToggle
          label="Travellers & columns"
          checked={!!layers.travelers}
          onChange={() => toggleLayer('travelers')}
        />
        {layers.travelers && (
          <div style={{ marginLeft: SP.md, marginBottom: SP.sm }}>
            {orderByName(TRAVELER_SUBLAYERS, s => s.label).map(s => (
              <FilterChip
                key={s.id}
                label={s.label}
                color={s.color}
                active={travelersFilter.has(s.id)}
                onClick={() => toggleTravelerSub(s.id)}
              />
            ))}
          </div>
        )}
        <LayerToggle
          label="War & faith"
          checked={layers.warFaith !== false}
          onChange={() => toggleLayer('warFaith')}
        />
        <div style={{ height: 1, background: BORDER2, margin: `${SP.sm}px 0` }} />
        <div style={{
          fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: MUTED,
          textTransform: 'uppercase', letterSpacing: '0.05em',
          padding: `0 ${SP.xs}px ${SP.xs}px`,
        }}>
          Map features
        </div>
        <LayerToggle
          label="Biomes"
          checked={!!layers.nativeBiomes}
          onChange={() => toggleLayer('nativeBiomes')}
        />
        <LayerToggle
          label="Culture regions"
          checked={!!layers.nativeCultureRegions}
          onChange={() => toggleLayer('nativeCultureRegions')}
        />
        <LayerToggle
          label="State borders"
          checked={!!layers.nativeStateBorders}
          onChange={() => toggleLayer('nativeStateBorders')}
        />
      </div>
    </div>
  );
}

function LayerToggle({ label, checked, onChange, locked = false, lockedHint }) {
  const inputId = `layer-toggle-${String(label).replace(/\s+/g, '-').toLowerCase()}`;
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- handlers only apply decorative hover styling to this label-for-checkbox; no interactive behavior added
    <label
      htmlFor={inputId}
      style={{
      display: 'flex', alignItems: 'center', gap: SP.xs,
      padding: `${SP.xs}px ${SP.sm}px`,
      cursor: 'pointer', userSelect: 'none',
      fontSize: FS.sm, color: locked ? MUTED : INK,
    }}
      onMouseEnter={e => (e.currentTarget.style.background = '#faf6ef')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      <input
        id={inputId}
        type="checkbox"
        aria-label={locked && lockedHint ? `${label}: ${lockedHint}` : label}
        checked={checked}
        onChange={onChange}
        style={{ accentColor: GOLD, cursor: 'pointer' }}
      />
      <span style={{ fontWeight: 600 }}>{label}</span>
      {/* The gate moment stays VISIBLE (premium-seam law: a locked affordance,
          not a hidden one) — the unlock path rides the aria-label hint (NOT a
          native title= tooltip: the shrink-only title census, guidanceRegistry
          walker, is the house doctrine against those); clicking fires the
          pricing moment upstream. */}
      {locked && <Lock size={11} color={GOLD} aria-hidden data-testid={`${inputId}-lock`} />}
    </label>
  );
}

function FilterChip({ label, color, active, onClick }) {
  const mobile = useIsMobile();
  return (
    <Button
      variant={active ? 'primary' : 'secondary'}
      size="sm"
      onClick={onClick}
      aria-pressed={active}
      style={{
        gap: 4,
        padding: '3px 8px',
        margin: '2px 3px 2px 0',
        minHeight: undefined,
        background: active ? color : 'transparent',
        color: active ? '#fff' : INK,
        border: `1px solid ${color}`,
        fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, fontFamily: sans,
        boxShadow: 'none',
      }}
    >
      {active && <Check size={9} />}
      {label}
    </Button>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 185 to 187; at the end of the file, so no cited line moves
