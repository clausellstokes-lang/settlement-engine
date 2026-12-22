/**
 * FoundingWorlds.jsx — CURATED FIRST SAMPLES: the landing's commons fallback.
 *
 * A small strip of hand-curated example settlements offered so a new DM witnesses
 * depth in their first ten minutes. The trio is the SAME Mossgate / Black Crag /
 * Cnocby samples the Library's saves empty-state shows (imported from
 * src/data/sampleSettlements.js — single source, zero string duplication).
 *
 * THE ACT OF 'Visit <name>' IS hooks/useSampleFork.js (the seventeenth chair's
 * ruling 1, 2026-12-08: one act for every set of the sample towns' cards; its
 * history moved there with it). Create's first screen draws the same towns with
 * generate/FoundingWorldsCards.jsx on that hook; this file is the landing's commons
 * fallback (home/LandingBelowFold.jsx, lazily) and its rendered markup is held
 * unchanged by tests/components/createFirstScreen.guards.test.jsx.
 *
 * The older editorial FOUNDING_SEEDS registry (src/data/foundingSeeds.js) is no
 * longer rendered here; the data and its claims-parity probe
 * (tests/data/foundingSeeds.probe.test.js) remain in the repo, unrendered.
 *
 * Rule-framed plate idiom (no radius, no tint fills) so the deep-craft kill-list
 * stays tolerance-0.
 */
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { INK, BODY, MUTED, BORDER, CARD, CARD_ALT, CARD_HDR, sans, serif_, FS, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import useSampleFork from '../../hooks/useSampleFork.js';
import useSignInFirst from '../../hooks/useSignInFirst.js';
import { SAMPLE_SETTLEMENTS } from '../../data/sampleSettlements.js';
import { tierStockImage } from '../../domain/display/tierStockImage.js';

/**
 * ⛔ THE CURATED CARDS HAD NO PICTURE AT ALL (owner order ODQ §934.32: the stock
 * tier images "should be the default image ... until an owner replaces that
 * image"). Three text plates were the first thing a visitor was offered on
 * /create and in the landing's commons fallback, on a page whose claim is depth.
 *
 * FIXED HEIGHT, DELIBERATELY. This strip's footprint is RESERVED by
 * home/LandingBelowFold.jsx (SAMPLE_PLATE_H) while its lazy chunk is in flight,
 * and a plate whose height depends on an image's aspect ratio would make that
 * reserve unknowable and reintroduce the layout jump the reserve exists to stop.
 * 120px + the card's SP.sm gap is exactly what the reserve there was raised by.
 */
const SAMPLE_PLATE_IMAGE_H = 120;

// `face`: 'create' (the default, /create to the pixel) or 'landing'. On the landing each "Visit"
// button takes the plain face, so its screen holds one gold action (site-page landing step 4, 2026-12-08).
// The landing's heading as a label (CURES LOOK 4, (h1)(f)): spaced capitals, 12 px, weight 700, the secondary ink.
const LANDING_LABEL = {
  margin: 0, color: 'var(--oc-ink-secondary)', fontFamily: sans, fontSize: FS.sm, fontWeight: 700,
  letterSpacing: '0.1em', textTransform: 'uppercase',
};

export default function FoundingWorlds({ onNavigate, face = 'create' }) {
  const onLanding = face === 'landing';
  // On the landing the pale notes take the house's secondary ink (site-page landing step 5).
  const noteInk = onLanding ? 'var(--oc-ink-secondary)' : MUTED;
  // On the landing nothing is under 14 px (desk only; site-page landing step 6). /create keeps its sizes.
  const desk14 = (size) => (onLanding ? FS['14'] : size);
  const deskType = onLanding ? { fontSize: FS['14'] } : null;
  const mobile = useIsMobile();
  const { forkSample, busyId, refusal } = useSampleFork({ onNavigate });
  const { signInFirst, openSignIn } = useSignInFirst();

  if (!SAMPLE_SETTLEMENTS.length) return null;

  // The strip's name on the landing is the one list's word for the thing (the strict pass, unit A, ruled line 31);
  // /create keeps its own until that page's unit rules it.
  // 'Sample settlements' since the chair's words of 10:18 UTC on 2026-12-16 (CURES LOOK 3, unit (27)).
  const stripName = onLanding ? 'Sample settlements' : 'Founding Worlds';

  return (
    <section aria-label={onLanding ? stripName : 'Founding worlds'}
      style={{ maxWidth: 960, margin: '0 auto', width: '100%', padding: `${SP.lg}px ${SP.md}px` }}>
      {/* ⛔ THE HEADING AND ITS LEAD STAND ON A PLATE (the owner, 2026-11-10: the Create
          page's headers "are hard to read"). They sat bare on the painted page, 8–11:1 for
          the title and 5.1–7.3:1 for the lead over a busy texture. The card-header surface
          with the cards' own hairline; the cards below keep their own borders.
          @enforced-by tests/components/createHeadersOnPlates.test.jsx */}
      {/* ON THE LANDING (CURES LOOK 4, (h1)(f); the landing's face alone, /create unchanged): the heading is a label with a
          hairline under it, on the scene's sheet, no plate. */}
      <div data-testid="founding-worlds-plate" style={onLanding
        ? { borderBottom: '1px solid var(--oc-ink-hairline)', padding: `0 0 ${SP.sm}px`, marginBottom: SP.lg }
        : { background: CARD_HDR, border: `1px solid ${BORDER}`, padding: `${SP.sm}px ${SP.md}px`, marginBottom: SP.md }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, marginBottom: onLanding ? 0 : SP.xs }}>
          <h2 data-label-words={onLanding ? '' : undefined} style={onLanding ? LANDING_LABEL : { margin: 0, color: INK, fontFamily: serif_, fontSize: FS.lg, fontWeight: 900 }}>{stripName}</h2>
        </div>
      </div>
      {/* The refusal sits directly under the lead-in, above the cards the reader
          clicked, announced as well as shown (role=alert inside the notice). */}
      <RefusalNotice refusal={refusal} style={{ marginBottom: SP.md }} />
      {/* On the landing the three listings stand on the paper, hairlines between the columns (`.sf-home-listings`, siteLate.css). */}
      <div className={onLanding ? 'sf-home-listings' : undefined}
        style={onLanding ? null : { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: SP.md }}>
        {SAMPLE_SETTLEMENTS.map((sample) => (
          <article key={sample.id}
            style={onLanding
              ? { display: 'flex', flexDirection: 'column', gap: SP.sm }
              : { border: `1px solid ${BORDER}`, background: CARD_ALT, padding: SP.md, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
            {tierStockImage(sample.tier) && (
              <img
                src={tierStockImage(sample.tier)}
                /* The painting stands for the TIER, and says so: it is not a
                   picture of this settlement, and the alt text must not pretend
                   it is (the same rule the gallery card follows). */
                alt={`A ${sample.tier} like ${sample.name}`}
                loading="lazy"
                style={{ width: '100%', height: SAMPLE_PLATE_IMAGE_H, objectFit: 'cover', display: 'block' }}
              />
            )}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: SP.sm, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, color: INK, fontFamily: serif_, fontSize: desk14(FS.md), fontWeight: 900 }}>{sample.name}</h3>
              <span style={{ color: noteInk, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), textTransform: 'capitalize', ...deskType }}>{sample.tier} · {sample.terrain}</span>
            </div>
            <p style={{ margin: 0, color: BODY, fontFamily: serif_, fontStyle: 'italic', fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.5, ...deskType }}>{sample.teaser}</p>
            <ul style={{
              margin: 0, padding: `0 0 0 ${SP.md}px`, color: noteInk, fontFamily: sans,
              // phone-floor: the tags are two- and three-word CHIPS glanced at beside the teaser, not a passage — chrome, though the 1.5 line-height reads as prose to the census's shape heuristic.
              fontSize: chromeFontSize(FS.xxs, mobile), lineHeight: 1.5, ...deskType,
            }}>
              {sample.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <div style={{ flex: 1 }} />
            {/* The foot strip: its fill only on /create; on the landing the hairline above it alone. */}
            <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: SP.sm, ...(onLanding ? null : { background: CARD }) }}>
              <Button variant={onLanding ? 'secondary' : 'primary'} size="sm" style={deskType || undefined} busy={busyId === sample.id} onClick={signInFirst(sample) ? openSignIn : forkSample(sample)}>
                {/* THE CONTROL NAMES ITS ACT (the chair's ruling on the strict pass's unit A, row 33, 2026-12-15): it
                    forges a new draft from the sample's settings under the presser's own seed, named as the sample. One
                    word on both faces. Was "Visit <name>". */}
                {busyId === sample.id ? 'Forging…' : signInFirst(sample) ? `Sign in to forge ${sample.name}` : `Forge your own ${sample.name}`}
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
