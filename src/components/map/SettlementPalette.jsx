/**
 * SettlementPalette — left sidebar showing the available settlements that
 * can be dragged onto the map. Each card is a draggable element with the
 * settlement's id/name/population encoded in its dataTransfer payload.
 *
 * Placed settlements show a "placed" badge and are visually muted.
 */

import { foldNameMarks } from '../../domain/display/nameMarks.js';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Lock, MapPin, MapPinned, Search, GripVertical, PlusCircle } from 'lucide-react';
import { useStore } from '../../store';
import { formatCount } from '../../domain/formatNumber.js';
import { BODY, GOLD, GOLD_BG, INK, MUTED, SECOND, BORDER, BORDER2, CARD, CARD_HDR, sans, FS, SP, swatch, EMPTY_VALUE } from '../theme.js';
import Button from '../primitives/Button.jsx';
import CampaignEmptyState from './CampaignEmptyState.jsx';
// THE ONE locked-Realm gate — the same card the phone shows, not a second copy
// of its words. Static: this palette is itself lazy, and the gate is a leaf
// (theme + Button + the launch pill), so it costs the palette chunk almost
// nothing and never drags the dashboard's selectors behind it.
import RealmLockedGate from './RealmLockedGate.jsx';
import { threatDisplay, isCalmThreat } from './settlementThreat.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { searchLetters } from '../../lib/searchLetters.js';
import { settlementSizeLabel } from '../../domain/display/humanizeEngineTokens.js';
import '../../styles/searchTempText.css';

// S2r re-home (C5): InstantWorldEntry — the premium one-click realm composer —
// was orphaned when the owner's create-page walk fix unmounted its only card
// (WizardEmptyState). Its natural host is the Realm empty state: it COMPOSES a
// realm, so the no-campaign moment is exactly where "build a whole realm at
// once" belongs. Mounted subordinate to the Create/Select CTA, never the page's
// gold (Advance owns that, and Advance only renders once a campaign is active,
// so the two golds never co-occur). Lazy so the heavy composer never enters the
// palette chunk — the realm-surfaces-lazy law holds; the desktop gate means it
// is never reached on a phone, so isMobile is pinned false.
const InstantWorldEntry = lazy(() => import('../instant/InstantWorldEntry.jsx'));

export default function SettlementPalette({
  saves = [], placements = {}, activeCampaign, onNavigate,
  onCreateCampaign, onSelectCampaign, hasCampaigns = false,
  onKeyboardPlace, announcerRef, onAutoplace,
  // Entitlement, threaded from WorldMap through the stage. Defaults TRUE so an
  // isolated mount (tests, harnesses) renders exactly the pre-gate palette.
  canManageCampaigns = true, tier,
}) {
  const mobile = useIsMobile();
  const [query, setQuery] = useState('');
  // F28 → E-I — the placement live region. F28 made Enter honest (it selected
  // and announced guidance instead of promising an impossible drag); E-I makes
  // Enter PLACE: on a placeable card it arms the keyboard placement session
  // (onKeyboardPlace → WorldMapStage's lazy overlay), which steers a target
  // with the arrow keys and commits through the same store gate as a drop.
  const [placementHint, setPlacementHint] = useState('');
  // (announcerRef is a parent-owned ref, assigned in the effect below.)
  // E-I — expose this live region as THE placement announcer (the transformOut
  // ref idiom): the keyboard session speaks its instructions, moves, commits,
  // and refusals through the same aria-live footer the cards already use.
  useEffect(() => {
    if (!announcerRef) return undefined;
    announcerRef.current = setPlacementHint;
    return () => { announcerRef.current = null; };
  }, [announcerRef]);
  const setSelectedBurgId = useStore(s => s.setSelectedBurgId);
  // P136 / M-6 — hover on a palette card sets the QuickInspector
  // target so the worldbuilder peeks what they're about to drag.
  const setHover = useStore(s => s.setHoveredSettlementId);
  const clearHover = useStore(s => s.clearHoveredSettlementId);

  // Map settlementId → placed-at burgId so we can mark cards
  const placedSettlements = useMemo(() => {
    const set = new Set();
    for (const p of Object.values(placements || {})) {
      if (p?.settlementId) set.add(String(p.settlementId));
    }
    return set;
  }, [placements]);

  const filtered = useMemo(() => {
    if (!query.trim()) return saves;
    const q = foldNameMarks(searchLetters(query.trim()));
    return saves.filter(s => {
      const name = foldNameMarks(searchLetters(s.name || s.settlement?.name || ''));
      return name.includes(q);
    });
  }, [saves, query]);

  // The field's example (FIXES 8): the name of the first card the list prints; the field finds it by its own rule (a name).
  const exampleName = saves[0]?.name || saves[0]?.settlement?.name || '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Header. `flexShrink: 0` so the search field keeps its own height when the
          column is short — a header that can be squeezed is the other half of the
          clipping class cured below. */}
      <div style={{
        flexShrink: 0,
        padding: `${SP.sm}px ${SP.md}px`,
        background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`,
      }}>
        <div style={{
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: SECOND,
          textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6,
        }}>
          {activeCampaign ? realmNameOf(activeCampaign) : 'All Settlements'}
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={12} color={MUTED}
            style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="sf-temp-text"
            placeholder={exampleName ? `Search settlements, e.g. ${exampleName}` : 'Search settlements'}
            aria-label="Search settlements"
            style={{
              width: '100%',
              padding: '6px 8px 6px 26px',
              border: `1px solid ${BORDER}`,
              fontSize: chromeFontSize(FS.xs, mobile), fontFamily: sans,
              background: CARD,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
        {/* W-G / directive 1 — the Autoplace entry. It lives HERE, at the head of
            the placement surface, because this sidebar is where placing happens:
            a worldbuilder looking at "drag a card onto the map" is exactly the
            person who wants "or do it for all of them". Secondary, never the
            page's gold (Advance owns that). It opens a consent popup and by
            itself changes nothing, so it is safe to press out of curiosity —
            which is the only way anyone will ever discover what it does. */}
        {activeCampaign && typeof onAutoplace === 'function' && saves.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            icon={<MapPinned size={12} />}
            onClick={onAutoplace}
            aria-label="Autoplace: survey the realm and propose the best ground for every settlement. Nothing is placed until you confirm."
            style={{ width: '100%', marginTop: SP.xs }}
          >
            Autoplace all
          </Button>
        )}
      </div>

      {/* ⛔ ONE SCROLLER, AND EVERYTHING THAT CAN OVERFLOW IS INSIDE IT (the owner,
          2026-09-19: "note how the See Cartographer and the button for instant generate
          settlements are cut off and can't be scrolled down to").

          THE DEFECT, AS LAYOUT. This column has a FIXED height (it is `height: 100%` of
          WorldMap's `calc(100vh - …)` shell) inside an ancestor with `overflow: hidden`
          (WorldMapStage's panel), and the gate card and the empty state used to sit
          BETWEEN the header and the only scrolling region — as flex items of the column,
          not children of the scroller. When their content was taller than the space left,
          the list's `flex: 1` collapsed toward zero and the cards were themselves squeezed
          and then clipped by that `overflow: hidden`. Nothing could scroll to them,
          because the one scroller was BELOW them. Their own last controls — "See
          Cartographer" and the instant-world entry — were exactly what fell off.

          THE CURE IS STRUCTURAL, NOT A PADDING. The header stays pinned (it is the search
          field, and it is `flexShrink: 0` so it keeps its own height); everything else
          moved INSIDE the single scrolling region below, so the column has exactly one
          overflow and every element in it is reachable by scrolling to the end. */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: SP.sm }}>
        {/* THE DESKTOP GATE. An anon or free viewer cannot hold a campaign at all
            (useWorldMapCampaignModel hands them an empty list), so the empty state
            below invited them to "Start a campaign" behind a "Create a campaign"
            button whose only possible outcome was a toast naming an upgrade with no
            way to reach it. The phone has been honest about this since the mobile
            gate landed; the desk had not. Same card, same words, one component. */}
        {!canManageCampaigns && (
          <div style={{ marginBottom: SP.sm }}>
            <RealmLockedGate
              tier={tier}
              icon={<Lock size={16} color={GOLD} />}
              testId="realm-palette-locked"
              onUpgrade={() => onNavigate?.('pricing')}
              onSignIn={() => onNavigate?.('signin')}
            />
          </div>
        )}

        {/* No-campaign prompt — placement needs an active campaign. This is an
            ACTIONABLE empty state (P1/P8): it carries a real first click here
            instead of pointing at the toolbar — a primary "Create a campaign"
            when none exist, "Select a campaign" when some do. It REUSES the ONE
            shared CampaignEmptyState recipe (RealmInspector / RealmDashboard),
            so "no campaign" looks the same on every surface. Withheld from a
            non-entitled viewer, who gets the gate above instead of an invitation
            they cannot accept. */}
        {!activeCampaign && canManageCampaigns && (
          <div style={{ marginBottom: SP.sm }}>
            <CampaignEmptyState
              lead="Start a campaign to place settlements"
              onCreateCampaign={onCreateCampaign}
              onSelectCampaign={onSelectCampaign}
              hasCampaigns={hasCampaigns}
            />
            <div style={{
              marginTop: SP.xs, padding: `0 ${SP.xs}px`,
              fontSize: proseFontSize(FS.xs, mobile), color: BODY, fontFamily: sans, lineHeight: 1.5,
              textAlign: 'center',
            }}>
              A campaign holds your map and its living world. Only canon settlements drop onto the map.
            </div>
            {/* S2r re-home (C5): the premium one-click realm composer, subordinate
                to the Create/Select CTA above it. Self-gates on premium (a
                non-premium reach fires the pricing moment); lazy, so the composer
                never enters the palette chunk. isMobile is pinned false — the Realm
                is desktop-gated, so this sidebar never renders on a phone. */}
            <Suspense fallback={null}>
              <InstantWorldEntry isMobile={false} onNavigate={onNavigate} />
            </Suspense>
          </div>
        )}

        {/* List */}
        {!filtered.length ? (
          saves.length === 0 ? (
            // Actionable no-settlements empty state: the hint says which
            // settlements are listed, and the CTA IS the first click (guarded — the palette
            // renders without onNavigate in isolated/test mounts).
            <div style={{
              display: 'grid', gap: SP.sm, justifyItems: 'center', textAlign: 'center',
              padding: SP.md,
            }}>
              <MapPin size={20} color={MUTED} />
              <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: SECOND, fontFamily: sans, lineHeight: 1.5 }}>
                No settlements to place yet. Only canon settlements are listed here.
              </div>
              {typeof onNavigate === 'function' && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={<PlusCircle size={13} />}
                  onClick={() => onNavigate('create')}
                >
                  Generate a settlement
                </Button>
              )}
            </div>
          ) : (
            <div style={{
              padding: SP.md, textAlign: 'center',
              fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontStyle: 'italic',
            }}>
              No matches.
            </div>
          )
        ) : (
          orderByName(filtered, save => save.name || save.settlement?.name).map(save => (
            <SettlementCard
              key={save.id}
              save={save}
              placed={placedSettlements.has(String(save.id))}
              onSelect={(name, isPlaced) => {
                setSelectedBurgId(null);
                setHover?.(save.id); // surface the QuickInspector peek
                // Fix wave 4 (idx28) + E-I: the hint leads with what Enter just
                // DID. A placeable card now ARMS the keyboard placement session
                // (the F28 "scoped follow-on", built); the blocked cases keep
                // announcing the honest reason instead of dead-ending.
                if (isPlaced) {
                  setPlacementHint(`${name} is already placed on the map.`);
                } else if (!activeCampaign) {
                  setPlacementHint(`${name} selected. Its overview is showing beside the map. Select a campaign to place it on the map.`);
                } else if (typeof onKeyboardPlace === 'function') {
                  onKeyboardPlace(save);
                } else {
                  // Isolated mounts without the stage (tests, storybook-style
                  // harnesses): keep the honest pointer guidance.
                  setPlacementHint(`${name} selected. Its overview is showing beside the map. To place it, drag its card onto the map with a mouse or touch.`);
                }
              }}
              onHover={(hovering) => {
                if (hovering) setHover?.(save.id);
                else clearHover?.();
              }}
            />
          ))
        )}
      </div>

      {/* Footer hint — doubles as an aria-live region so a keyboard user who
          selects a card (Enter/Space) hears honest placement guidance instead
          of a silently-inert "button". */}
      <div
        aria-live="polite"
        style={{
          padding: `${SP.xs}px ${SP.md}px`,
          borderTop: `1px solid ${BORDER2}`,
          fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontStyle: 'italic',
          textAlign: 'center',
        }}
      >
        {placementHint || 'Drag a card onto the map to place it.'}
      </div>
    </div>
  );
}

// P136 / M-2 — Enriched palette. The card surfaces tier + pop + threat
// + stress so a worldbuilder choosing where to place a settlement sees
// the relevant facts without opening the dossier.
//
// Threat label + colors come from the shared threatDisplay helper, the SAME
// source DossierHeaderRow reads, so a settlement can never read as one threat
// here and another in its dossier (P2).

function SettlementCard({ save, placed, onSelect, onHover }) {
  const mobile = useIsMobile();
  const settlement = save.settlement || {};
  const name = save.name || settlement.name || 'Untitled';
  const tier = save.tier || settlement.tier || EMPTY_VALUE;
  const size = settlementSizeLabel(tier, EMPTY_VALUE);
  const pop  = settlement.population || 0;
  const threat = settlement.config?.monsterThreat;
  // 'frontier' and 'heartland' are the calm baselines both surfaces suppress
  // (isCalmThreat); threatDisplay returns tones but the pill below self-gates
  // via !isCalmThreat so neither calm tier renders a chip.
  const threatTone = threatDisplay(threat);
  // Stress can be an array (stressors[]) or a single object — both
  // shapes surface a label.
  const stressLabel = (() => {
    const stressors = settlement.stressors;
    if (Array.isArray(stressors) && stressors.length > 0) {
      return stressors[0].label || stressors[0].type || null;
    }
    const stress = settlement.stress;
    if (Array.isArray(stress) && stress.length > 0) {
      return stress[0].label || stress[0].type || null;
    }
    if (stress && typeof stress === 'object') {
      return stress.label || stress.type || null;
    }
    return null;
  })();

  function handleDragStart(e) {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('application/settlementforge', JSON.stringify({
      id: save.id,
      name,
      population: pop,
      tier,
    }));
  }

  // F28 → E-I — Enter/Space is a REAL action: it selects the settlement (the
  // QuickInspector peek) and, on a placeable card, arms the keyboard placement
  // session (arrow keys steer a map target; Enter commits through the same
  // store gate as a pointer drop). Blocked cases (already placed, no campaign)
  // announce the honest reason via the palette's aria-live footer.
  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault(); // Space would otherwise scroll the list
      onSelect?.(name, placed);
    }
  }

  return (
    <div
      draggable
      role="button"
      tabIndex={0}
      aria-label={placed
        ? `${name}, already placed on the map`
        : `${name}, ${size}. Press Enter to place it.`}
      onDragStart={handleDragStart}
      onKeyDown={handleKeyDown}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: SP.xs,
        padding: `${SP.xs}px ${SP.sm}px`,
        marginBottom: 4,
        background: placed ? GOLD_BG : CARD,
        border: `1px solid ${placed ? GOLD : BORDER}`,
        cursor: 'grab',
        opacity: placed ? 0.75 : 1,
        fontSize: FS.sm, fontFamily: sans, color: INK,
        transition: 'background 0.12s, transform 0.08s',
      }}
      onMouseDown={e => (e.currentTarget.style.cursor = 'grabbing')}
      onMouseUp={e => (e.currentTarget.style.cursor = 'grab')}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      onFocus={() => onHover?.(true)}
      onBlur={() => onHover?.(false)}
    >
      <GripVertical size={12} color={MUTED} style={{ marginTop: 2 }} />
      <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <div style={{
            fontWeight: 700, fontSize: FS.sm,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            flex: 1, minWidth: 0,
          }}>
            {name}
          </div>
          {placed && (
            <MapPin size={11} color={GOLD} title="Placed on map" />
          )}
        </div>
        <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: SECOND, marginTop: 1 }}>
          {size} · {formatCount(pop)} people
        </div>
        {(threat || stressLabel) && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            marginTop: 3, flexWrap: 'wrap',
          }}>
            {threatTone && !isCalmThreat(threat) && (
              <span style={{
                // Fill/border use the lighter hue; the LABEL uses the audited
                // -text step so the word clears 4.5:1 on the card (P7) — the
                // embattled pill previously rendered its text at 3.43:1.
                fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800,
                color: threatTone.text,
                background: `${threatTone.fill}1A`,
                border: `1px solid ${threatTone.fill}55`,
                padding: '1px 5px',
                textTransform: 'uppercase', letterSpacing: '0.04em',
              }}>
                {threatTone.label}
              </span>
            )}
            {stressLabel && (
              <span
                title={`Trouble now: ${stressLabel}`}
                style={{
                  fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700,
                  color: swatch['#8A5A20'],
                  background: 'rgba(196,128,60,0.10)',
                  border: '1px solid rgba(196,128,60,0.30)',
                  padding: '1px 5px',
                  maxWidth: 110, overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}
              >
                {stressLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 189; at the end of the file, so no cited line moves
