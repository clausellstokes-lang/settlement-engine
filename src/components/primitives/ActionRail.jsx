/**
 * primitives/ActionRail — Phase-aware "next best action" stack.
 *
 * The audit's single most cost-effective UI win: surface the right
 * next CTA in a consistent place, instead of scattering buttons across
 * the dossier header, the right edge of the detail card, and a
 * floating bar somewhere. This component renders a vertical action
 * list with at most one primary CTA (visually dominant) and any number
 * of secondaries.
 *
 * Hard cap: 5 visible items. The audit's caveat ("the rail will become
 * a magnet") is real — additional items go behind a "More" disclosure.
 *
 * RESTORED @ S2r-a (owner's BASE RULING, 2026-07-18): revived verbatim from
 * origin/master (d024286e). ⚠ KNOWN COLLISION (ruled, not re-litigated): the
 * guidance layer once retired this file as a kill-list violator (rounded radii,
 * rgba tones); the owner's base ruling supersedes. The materials pass (S2r-c)
 * flattens these to the deep-craft idiom and lowers the ceilings.
 */

import { useState } from 'react';
import { FS, swatch, GOLD_DEEP, CARD, BORDER, PARCH, launchSkin } from '../theme.js';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Card from './Card.jsx';
import LaunchGatedExport from './LaunchGatedExport.jsx';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const VISIBLE_CAP = 5;

/**
 * @typedef {Object} ActionRailItem
 * @property {string}   id
 * @property {string}   label
 * @property {string=}  hint               one-line context shown below
 * @property {string=}  tag                small text tag (e.g. a required tier) shown beside the label
 * @property {boolean=} primary            at most one per rail; visually dominant
 * @property {React.ComponentType<{size?:number}>=} Icon
 * @property {boolean=} disabled
 * @property {string=}  disabledReason     accessible explanation
 * @property {boolean=} exportGate         an export: LaunchGatedExport decides whether it is the launch teaser (X-53)
 * @property {() => void} onClick
 */

/**
 * @param {Object} props
 * @param {string} [props.title='Next best action']
 * @param {ActionRailItem[]} props.items
 */
export default function ActionRail({ title = 'Next best action', items = [] }) {
  const mobile = useIsMobile();
  const [showMore, setShowMore] = useState(false);
  const iconsOn = useIconsOn();
  if (!items.length) return null;

  // Dedupe: only the first primary actually renders as primary.
  // Stateless form — findIndex finds the first primary slot, map then
  // demotes every other one. Earlier `let primarySeen = false; ...
  // primarySeen = true` inside .map mutated a closed-over variable,
  // which is a react-hooks/immutability violation under React Compiler.
  const firstPrimaryIdx = items.findIndex(it => it.primary);
  const normalized = items.map((it, idx) =>
    it.primary && idx === firstPrimaryIdx ? it : { ...it, primary: false },
  );

  const visible = showMore ? normalized : normalized.slice(0, VISIBLE_CAP);
  const overflow = normalized.length - VISIBLE_CAP;

  return (
    <Card kicker={title} compact>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {visible.map(it => (it.exportGate
          ? <LaunchGatedExport key={it.id} block><ActionRow item={it} /></LaunchGatedExport>
          : <ActionRow key={it.id} item={it} />))}
        {overflow > 0 && (
          <button
            type="button"
            onClick={() => setShowMore(v => !v)}
            aria-expanded={showMore}
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              gap: 4, padding: '4px 8px',
              background: 'transparent', border: 'none',
              fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700,
              fontFamily: 'system-ui, -apple-system, sans-serif',
              color: swatch.inkMag3, cursor: 'pointer',
            }}
          >
            {iconsOn && (showMore ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
            {showMore ? 'Show fewer' : `Show ${overflow} more`}
          </button>
        )}
      </div>
    </Card>
  );
}

/**
 * @param {{ item: ActionRailItem, launch?: boolean, 'aria-describedby'?: string }} props
 *   launch / aria-describedby / the rest: from LaunchGatedExport when the row is the launch teaser
 */
function ActionRow({ item, launch = false, 'aria-describedby': gateDescribedBy, ...gateProps }) {
  const mobile = useIsMobile();
  const Icon = item.Icon;
  const iconsOn = useIconsOn();
  // The launch teaser (X-53) wears the launch skin: the glossed purple ground, its edge, and
  // the label in the shimmering gold letters.
  const tone = launch
    ? { bg: launchSkin.ground, fg: launchSkin.ink, border: launchSkin.border }
    : item.primary ? primaryTone : secondaryTone;
  const describedBy = [item.hint ? `${item.id}-hint` : null, gateDescribedBy].filter(Boolean).join(' ') || undefined;
  return (
    <button
      type="button"
      onClick={item.onClick}
      disabled={item.disabled}
      aria-label={item.label}
      aria-describedby={describedBy}
      data-skin={launch ? 'launch' : undefined}
      className={launch ? undefined : 'sf-blot sf-blot--full'}
      {...gateProps}
      title={item.disabled && item.disabledReason ? item.disabledReason : item.label}
      style={{
        // S2r-c materials: rule-framed, not rounded — the deep-craft flat idiom
        // (the rounded corners the restored master rail carried are struck;
        // hairline rule only).
        display: 'flex', alignItems: 'flex-start',
        gap: 8, padding: '8px 10px',
        // THE INK BLOTS (U7): an action of the rail is a blot of its tone's ink once the late sheet arrives (it
        // empties --blot-fill and --blot-line); the launch teaser keeps its skin as it stands.
        ...(launch ? { background: tone.bg, border: `1px solid ${tone.border}` } : {
          '--blot-ink': tone.bg,
          // BLOT EACH 1 (B3): no line and no fill until the late sheet; the words in the body's ink until then
          background: 'var(--blot-fill, transparent)',
          border: '1px solid var(--blot-line, transparent)',
          '--blot-words': tone.fg,
        }),
        color: launch ? tone.fg : 'var(--blot-on, var(--oc-ink-body))',
        fontSize: FS.sm, fontWeight: 700,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        textAlign: 'left',
        cursor: item.disabled ? 'not-allowed' : 'pointer',
        opacity: item.disabled ? 0.5 : 1,
        width: '100%',
      }}
    >
      {iconsOn && Icon && (
        <span style={{ display: 'flex', flexShrink: 0, marginTop: 1 }}>
          <Icon size={13} aria-hidden="true" />
        </span>
      )}
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
          <span style={launch ? launchSkin.shimmer : undefined}>{item.label}</span>
          {item.tag && (
            <span
              style={{
                // S2r-c materials: flat parchment chip, hairline-ruled — no radius,
                // palette tokens (the master rail's rounded + rgba tag is struck).
                flexShrink: 0,
                fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700,
                letterSpacing: '0.02em',
                padding: '1px 5px',
                background: PARCH,
                border: `1px solid ${BORDER}`,
              }}
            >
              {item.tag}
            </span>
          )}
        </span>
        {item.hint && (
          <span
            id={`${item.id}-hint`}
            style={{
              display: 'block',
              fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 400, opacity: 0.85,
              marginTop: 2, lineHeight: 1.35,
            }}
          >
            {item.hint}
          </span>
        )}
      </span>
    </button>
  );
}

// S2r-c materials: the rail's tones re-vehicled from master's raw hex onto the
// deep-craft palette tokens (gold-700 primary, parchment card + parchment-ink
// secondary, palette border) — same families, routed through the ramp so no raw
// color literal lands in the tree.
const primaryTone   = { bg: GOLD_DEEP, fg: CARD, border: GOLD_DEEP };
const secondaryTone = { bg: 'var(--oc-btn-blotsepia)', fg: 'var(--oc-btn-blotsepiaink)', border: 'var(--oc-btn-blotsepia)' };
