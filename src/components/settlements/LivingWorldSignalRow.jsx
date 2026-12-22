/**
 * LivingWorldSignalRow — the self-gating living-world pip row on a Library card
 * (UX overhaul Phase 3, plan §4.2).
 *
 * Renders, from the pure `settlementSignals()` model:
 *   - siege / at-war / occupied badge   (settlementWarStatus + occupation)
 *   - faith pip                         (deity glyph + rank, alignment-colored)
 *   - disposition chip                  (aggressive / pacifist)
 *   - war-weary pip                     (war-exhaustion band)
 *   - realm contest W/L pip             (dispositionStandings)
 *
 * SELF-GATING: returns NULL when `model.hasLiveWorld` is false, so a peaceful,
 * non-campaign, deity-free card shows NO pips and looks exactly as it does today.
 * The model gate composes from read-models that each return []/null when dormant.
 *
 * Pure presentational. No store, no rng, no effects.
 */

import { SECOND, FS, SP, sans, swatch } from '../theme.js';
import { BAND_COLOR } from '../../domain/state/bands.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const RED = swatch['#8B1A1A'];
// War-weary + standing hues reuse the AA-vetted band steps so the war/faith
// pip text clears 4.5:1 on the card cream (the old #8a4010 / raw greens were
// un-migrated copies of values the bands already darkened).
const WAR_WEARY = BAND_COLOR.Vulnerable;  // #9a4a16, 6.05:1 — the war-scar amber
const STANDING_WIN = BAND_COLOR.Stable;   // #1a5a28
// Light text for the solid-fill crisis pip so the loudest state stays legible
// (high contrast) on its saturated red fill.
const CRISIS_TXT = swatch.white;

/**
 * One pip chip. Flattened to tint-only (no per-chip border) so the card reads as
 * one surface, not nested boxes — the tint alone carries grouping.
 *
 * `crisis` reserves the loudest treatment (a solid-fill chip with light text) for
 * the must-not-miss war/siege/occupied states, isolating the anomaly within the
 * row (Von Restorff) so it out-weighs the faith / disposition / standing pips.
 */
function Pip({ color, children, title, crisis = false }) {
  const mobile = useIsMobile();
  return (
    <span
      title={title}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 3,
        fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, fontFamily: sans,
        color: crisis ? CRISIS_TXT : color,
        background: crisis ? color : `${color}14`,
        padding: '1px 6px', whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

/**
 * @param {{ model: ReturnType<typeof import('./livingWorldSignals.js').settlementSignals> }} props
 */
// Defensive name guard: a raw engine settlement id (e.g. "s-42", "deity:Sol",
// or a bare number) must NEVER render as a besieger/occupier NAME in the
// visible title. settlementSignals resolves names via the campaign's nameFor
// map, but that falls back to String(id) when the roster can't resolve the id
// (a cross-campaign deployment, a deleted neighbour). Detect an unresolved
// id-shape and substitute a neutral label so the GM reads "a rival power",
// not the engine's internal key.
const looksLikeRawId = (s) => typeof s === 'string'
  && (/^[a-z]+[:_-]/i.test(s) || /^\d+$/.test(s) || /^[0-9a-f-]{12,}$/i.test(s));
const safeName = (s) => (looksLikeRawId(s) ? 'a rival power' : s);
const safeNames = (arr) => (Array.isArray(arr) ? arr.map(safeName) : []);

export default function LivingWorldSignalRow({ model }) {
  if (!model || !model.hasLiveWorld) return null;
  const { war, faith, aggression, standing, warWeary } = model;
  // Resolve every visible besieger/occupier through the guard before it can
  // reach a title string.
  const names = {
    besiegedBy: orderByName(safeNames(model.names?.besiegedBy), (n) => n),
    besiegingTargets: orderByName(safeNames(model.names?.besiegingTargets), (n) => n),
    occupiedBy: model.names?.occupiedBy ? safeName(model.names.occupiedBy) : null,
  };

  return (
    <div
      data-testid="living-world-signal-row"
      style={{ display: 'flex', gap: SP.xs, flexWrap: 'wrap', alignItems: 'center' }}
    >
      {/* Siege / occupied / at-war — the must-not-miss crisis states get the
          loudest (solid-fill) pip so they lead the row, not whisper alongside it. */}
      {war?.occupied && (
        <Pip crisis color={RED} title={names.occupiedBy ? `Occupied by ${names.occupiedBy}` : undefined}>
          Occupied
        </Pip>
      )}
      {war && !war.occupied && war.besiegedBy.length > 0 && (
        <Pip
          crisis
          color={RED}
          title={names.besiegedBy.length >= 2
            ? `Under siege by ${names.besiegedBy.join(', ')}`
            : `Under siege by ${names.besiegedBy[0]}`}
        >
          {names.besiegedBy.length >= 2 ? `Under siege by ${war.besiegedBy.length} settlements` : 'Under siege'}{war.fresh ? ' · new' : ''}
        </Pip>
      )}
      {war && war.besiegingTargets.length > 0 && (
        <Pip crisis color={RED} title={`At war, besieging ${names.besiegingTargets.join(', ')}`}>
          At war{war.fresh ? ' · new' : ''}
        </Pip>
      )}

      {/* Faith pip — deity name + rank, alignment-colored. The settlement's name
          and rank carry the meaning; color is a second channel beside the text. */}
      {faith && (
        <Pip
          color={faith.color}
          title={`Patron deity: ${faith.name}${faith.rank ? ` (${faith.rank})` : ''}`}
        >
          {faith.glyph ? <span aria-hidden="true">{faith.glyph} </span> : null}{faith.name}{faith.rank ? ` · ${faith.rank}` : ''}
        </Pip>
      )}

      {/* Disposition / aggression chip — the label text distinguishes it from the
          faith pip; color is the second channel. */}
      {aggression && (
        <Pip color={aggression.color} title={`Disposition: ${aggression.label}`}>
          {aggression.label}
        </Pip>
      )}

      {/* War-weary pip */}
      {warWeary && (
        <Pip color={WAR_WEARY} title={`War weariness: ${warWeary.band.charAt(0).toUpperCase()}${warWeary.band.slice(1)}`}>
          {warWeary.band.charAt(0).toUpperCase()}{warWeary.band.slice(1)}
        </Pip>
      )}

      {/* Realm contest W/L. The text plus the AA-vetted color (SECOND for an
          even record, win-green / siege-red otherwise) carry the record on two
          channels; the tooltip defines what the ledger does and does not count. */}
      {standing && (standing.wins > 0 || standing.losses > 0) && (
        <Pip
          color={standing.score > 0 ? STANDING_WIN : standing.score < 0 ? RED : SECOND}
          title="Victories and defeats. Sieges given up, defences held, towns conquered, and markets taken from a rival supplier."
        >
          won {standing.wins}, lost {standing.losses}
        </Pip>
      )}
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 193; at the end of the file, so no cited line moves
