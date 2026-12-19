/**
 * LockedDestination.jsx — Reusable "this destination sells itself" card.
 *
 * The critique's X-7 was explicit: locked-tier features shouldn't be
 * modal walls or quiet "upgrade to access" toasts. They should be
 * destinations the user lands on that pitch themselves — a preview
 * screenshot of the actual feature + a one-paragraph value pitch + a
 * primary CTA.
 *
 * Used by:
 *   - MapWanderer.jsx       — wanderer navigates to World Map
 *   - NeighbourWanderer.jsx — wanderer navigates to Neighbour view
 *   - WorkshopLocked.jsx    — free user navigates to Workshop
 *   - VersionsTab.jsx       — already has a hand-rolled version of this;
 *                             will fold into this primitive in a follow-up.
 *
 * Self-gates on nothing — the parent decides when to render us. We're a
 * pure presentation component. Fires the supplied trackEvent on mount
 * (once per session via useFunnelEvent) so the consumer doesn't need
 * to.
 */

import { useEffect } from 'react';
import { FS, swatch } from '../theme.js';
import { useStore } from '../../store/index.js';
import { Funnel } from '../../lib/analytics.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import AvailableAtLaunchPill from './AvailableAtLaunchPill.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const PARCH = swatch['#FBF5E6'];
const PARCH_GRAD_HI = swatch['#FCF6E7'];
const SLATE = swatch['#5A6E82'];
const SLATE_DIM = swatch['#E4E9EE80'];
const GOLD = swatch['#C9A24C'];
const INK = swatch['#1B1408'];
const BODY = swatch['#4A3B22'];
const BORDER = swatch['#E8D9B0'];

const sans = '"Nunito", system-ui, sans-serif';
const serif = '"Crimson Text", Georgia, serif';

/**
 * @param {Object} props
 * @param {string} props.feature                — display label ("World Map", "Workshop", etc.)
 * @param {string} props.eyebrow                — e.g. "Cartographer · Map"
 * @param {string} props.headline               — serif H2
 * @param {string} props.body                   — one-paragraph pitch
 * @param {string} [props.previewImageSrc]      — optional screenshot src
 * @param {string} [props.previewAlt]           — alt text for the screenshot
 * @param {string} [props.ctaLabel='Upgrade to Cartographer']
 * @param {Function} [props.onCta]              — defaults to opening the purchase modal
 * @param {string} [props.secondaryLink]        — optional "See sample →" link href
 * @param {string} [props.trackEvent]           — analytics event fired on mount
 */
export default function LockedDestination({
  feature,
  eyebrow,
  headline,
  body,
  previewImageSrc,
  previewAlt,
  ctaLabel = 'Upgrade to Cartographer',
  onCta,
  secondaryLink,
  trackEvent,
}) {
  const mobile = useIsMobile();
  const setPurchaseModalOpen = useStore(s => s.setPurchaseModalOpen);
  // Purchases stay closed until launch (lib/launchGate.js): the upsell CTA is
  // disabled and wears the Available at launch pill. The pitch itself still renders.
  const purchasesAreOpen = purchasesOpen();

  // Fire the mount event once per session per feature. We don't need
  // the rising-edge plumbing of useFunnelEvent here because the
  // component only mounts when the user has navigated to the locked
  // destination — the navigation IS the rising edge.
  useEffect(() => {
    if (!trackEvent) return;
    const key = `sf:locked_shown:${feature}`;
    try {
      if (typeof sessionStorage !== 'undefined') {
        if (sessionStorage.getItem(key) === '1') return;
        sessionStorage.setItem(key, '1');
      }
    } catch { /* storage unavailable; fire anyway */ }
    Funnel.track(trackEvent, { feature });
  }, [trackEvent, feature]);

  const handleCta = () => {
    if (typeof onCta === 'function') {
      onCta();
    } else if (typeof setPurchaseModalOpen === 'function') {
      setPurchaseModalOpen(true);
    }
  };

  return (
    <div
      role="region"
      aria-label={`${feature}: Cartographer feature locked`}
      style={{
        maxWidth: 720, margin: '40px auto',
        padding: 32,
        background: `linear-gradient(135deg, ${PARCH_GRAD_HI}, ${PARCH})`,
        border: `1px solid ${BORDER}`,
        fontFamily: sans,
      }}
    >
      <div style={{
        display: 'inline-block',
        padding: '3px 10px',
        background: SLATE_DIM,
        color: SLATE,
        fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800,
        letterSpacing: '0.14em', textTransform: 'uppercase',
      }}>
        {eyebrow}
      </div>

      <h2 style={{
        margin: '12px 0 8px',
        fontFamily: serif, fontWeight: 600, fontSize: FS['28'],
        color: INK, letterSpacing: '-0.005em',
        lineHeight: 1.15,
      }}>
        {headline}
      </h2>

      <p style={{
        margin: 0, maxWidth: 600,
        fontSize: FS.lg, color: BODY, lineHeight: 1.6,
      }}>
        {body}
      </p>

      {previewImageSrc && (
        <div style={{
          marginTop: 24,
          padding: 8,
          background: swatch.white,
          border: `1px solid ${BORDER}`,
          position: 'relative',
          overflow: 'hidden',
        }}>
          <img
            src={previewImageSrc}
            alt={previewAlt || `${feature} preview`}
            style={{
              display: 'block',
              width: '100%', maxHeight: 320,
              objectFit: 'cover', objectPosition: 'top',
              opacity: 0.55,
              filter: 'saturate(0.7)',
            }}
          />
          <div style={{
            position: 'absolute', inset: 8,
            background: `linear-gradient(to bottom, transparent 30%, ${PARCH} 90%)`,
            pointerEvents: 'none',
          }} />
        </div>
      )}

      <div style={{
        marginTop: 24,
        display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
      }}>
        <button
          type="button"
          onClick={handleCta}
          disabled={!purchasesAreOpen}
          className="sf-blot"
          style={{
            padding: '10px 18px',
            // THE INK BLOTS (LOOK BUTTONS 1, U7): the AI colour kept, a blot once the late sheet arrives
            '--blot-ink': SLATE,
            // BLOT EACH 1 (B3): no fill until the late sheet; the words in the body's ink until then
            background: 'var(--blot-fill, transparent)', '--blot-words': swatch.white, color: 'var(--blot-on, var(--oc-ink-body))',
            border: 'none',
            fontSize: FS.md, fontWeight: 700, fontFamily: sans,
            cursor: 'pointer',
            // Closed: the Button primitive's inert treatment (dimmed, not-allowed).
            ...(purchasesAreOpen ? null : { cursor: 'not-allowed', opacity: 0.62 }),
          }}
        >
          {ctaLabel}
          {/* A parchment ground keeps the gold pill legible on the slate fill. */}
          {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6, background: PARCH }} />}
        </button>
        {secondaryLink && (
          <a
            href={secondaryLink}
            style={{
              fontSize: FS.sm, color: GOLD, fontWeight: 700,
              textDecoration: 'underline', fontFamily: sans,
            }}
          >
            See sample →
          </a>
        )}
      </div>
    </div>
  );
}
