/**
 * HomeHero.jsx — Landing hero with two variants.
 *
 * Variants:
 *   1. Anonymous — anti-AI headline (GA, heroV2 inlined) + THE GAUGE
 *      (one fixed station, Town: the owner's word of 2026-10-30) + Begin CTA. Drives the funnel from cold visitor through first
 *      dossier.
 *   2. Signed-in — "Welcome back" header + instant generation across
 *      all six tiers (thorp → metropolis). No marketing text, no
 *      anti-AI line — the user is converted; they just need to roll.
 *      The Basic/Advanced mode picker below the hero carries "want full control".
 *
 * Both variants share THE GAUGE, handleBegin() (generator + analytics + anon
 * cap accounting), and the flat parchment plate (Deep Craft materials bridge).
 *
 * Base of record: master's remediated composition (LANDING_MAX frame, inlined
 * heroV2, P10 first-click failure surface, registry-routed copy). The gauge and
 * the flat plate are the Deep Craft craft layer that sits on top.
 */

import '../styles/organicMotion.css';
import { useState, useEffect, useRef } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useStore } from '../store/index.js';
import { t } from '../copy/index.js';
import { SIGNIN_ADDRESS_MODE, viewToPath } from '../lib/routes.js';
import {
  anonAtCap, DEFAULT_DAILY_FULL_CAP,
} from '../lib/anonGenCounter.js';
import { Funnel } from '../lib/analytics.js';
import WelcomeBackCard from './home/WelcomeBackCard.jsx';
import AnonTierTeaser from './AnonTierTeaser.jsx';
import Button from './primitives/Button.jsx';
import { ClerkNote } from './generate/ClerkNote.jsx';
import RefusalNotice from './primitives/RefusalNotice.jsx';
import { raisedHere, REFUSAL_SURFACES } from '../lib/refusalReasons.js';
import { engineRefusalOf, engineSessionSuperseded } from '../lib/engineRefusal.js';
import { recoverFromChunkError } from '../lib/staleDeploy.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { GOLD, INK, BODY, BORDER, sans, serif_, SP, FS, LANDING_MAX } from './theme.js';
import {
  ANON_SIZES, SIZE_LADDER, signInUnlocksClause,
} from '../config/tierFacts.js';
import { TIER_ORDER, POPULATION_RANGES } from '../data/constants.js';
import { ANON_DRAFT_TTL_MS } from '../store/persistMerge.js';

// Sizes per audience. The signed-in ladder is read from config/tierFacts.js; order
// matters, the picker renders left-to-right. A signed-out visitor gets one station.
const ALL_SIZES = SIZE_LADDER;
/** The one size a signed-out visitor forges: the top of the anonymous set, a Town
 *  (store/settlementGenerateAction.js clamps to the same derivation). */
const ANON_FORGE_SIZE = ANON_SIZES[ANON_SIZES.length - 1];
const ANON_STATIONS = Object.freeze([ANON_FORGE_SIZE]);

// ── THE GAUGE (Deep Craft cluster 1) ─────────────────────────────────────────
// One scale-rule strip replaces the size cards: the viewer's entitled stations
// on a single drawn rule, the chosen size ink-filled. Figures derive from
// data/constants POPULATION_RANGES (already in the eager data chunk — zero new
// closure modules) and set in old-style numerals; the top tier renders
// open-ended (min+). Every station stays a real <button data-settlement-size>
// (the e2e flows' locator contract).
//
// OWNER LAW (veto on cluster 1a): the anonymous gauge renders ONLY the anon
// station (Town, the owner 2026-10-30) — the strip maps `sizes`, NOT the full
// TIER_ORDER, so every other station is ABSENT for anon (not merely faint). The
// six-station ladder shows solely for signed-in viewers, where every station is
// enabled.

/** Old-style population figure for a size token: "5–30", top tier "15,000+". */
function popFigure(size) {
  const r = POPULATION_RANGES[size];
  if (!r) return '';
  const fmt = (n) => n.toLocaleString('en-US');
  const isTop = TIER_ORDER[TIER_ORDER.length - 1] === size;
  return isTop ? `${fmt(r.min)}+` : `${fmt(r.min)}–${fmt(r.max)}`;
}

// THE SIZES AS INK ON THE PAPER (CURES LOOK B 1, unit (36); the owner's word of 2026-12-16, X-10 point 1 (s): "remove the
// line, make appropriate spacing adjustments and when you click the space on one of the options, it gets a black ink
// button on it as the chosen option"). No rule through the sizes, no dots, no double rule above them: the chosen size
// wears the kit's chosen blot (the black of `--oc-btn-blotchosen`, its words the paper's, the late sheet's patch,
// styles/blot.css) behind its name and its figure; every other size is plain words at full ink with the link's hover
// sign (`.sf-gauge-station`, a11y.css). A visitor's one size (Town) wears the same blot (the owner's word of about 05:26
// UTC on 2026-12-16, over the chair's earlier plain words: "just have town with the black ink button around it"). The size's
// attribute, its pressed state and its keys are as they were.
const CHOSEN_INK = 'var(--oc-btn-blotchosen)';
/** THE TITLE AS THE FORGE (unit (27)): the heading's own face and weight carried into the button at the title's own size
 *  (32 px at the desk, 28 at a phone's width, as the site grammar's `.sg h1`), its room about 0.55em by 1.2em; it may wrap on
 *  a narrow phone. No ground or edge here, so the shared Button keeps its gold blot. */
const TITLE_FORGE_DESK = Object.freeze({ fontFamily: 'inherit', fontWeight: 'inherit', lineHeight: 1.2,
  padding: '0.55em 1.2em', whiteSpace: 'normal', fontSize: FS['32'] });
const TITLE_FORGE_PHONE = Object.freeze({ ...TITLE_FORGE_DESK, fontSize: FS['28'] });
const CHOSEN_WORDS = 'var(--oc-btn-blotchosenink)';
function GaugeStation({ value, label, active, onClick, onHover, alone = false }) {
  // Bound HERE rather than threaded from HomeHero: the station is a real component
  // and the hook fans into the one shared matchMedia store, so a sixth station costs
  // no listener.
  const mobile = useIsMobile();
  const inked = active;
  return (
    <button
      type="button"
      data-settlement-size={value}
      onClick={() => onClick(value)}
      onMouseEnter={() => onHover?.(value)}
      aria-pressed={active}
      className={`sf-gauge-station oc-m-inkdarken oc-m-press${inked ? ' sf-btn sf-blot' : ''}`}
      style={{
        // One row of six at the desk, no figure wrapping; two rows of three on a phone (the group wraps).
        // A visitor's one size stands alone, as wide as its words, so its blot never spans the row (unit (36)(g)).
        flex: alone ? '0 0 auto' : (mobile ? '0 0 calc((100% - 2 * 8px) / 3)' : '1 1 0'), minWidth: mobile && !alone ? 0 : 'max-content',
        boxSizing: 'border-box', minHeight: 44,
        padding: `${SP.xs}px ${mobile ? SP.xs / 2 : SP.sm}px`, // a phone's third of the row is as wide as the longest figure at 320
        // `backgroundColor` in both states, never `background`: a size that is left would keep the browser's own grey box
        backgroundColor: 'transparent', border: '1px solid transparent',
        cursor: 'pointer',
        textAlign: 'center', fontFamily: sans,
        color: inked ? 'var(--blot-on, var(--oc-ink-body))' : INK,
        // BLOT EACH 1 (B3): no line and no fill until the late sheet; the chosen words in the body's ink until then
        ...(inked ? {
          border: '1px solid var(--blot-line, transparent)',
          '--sf-btn-bg': CHOSEN_INK,
          '--blot-words': CHOSEN_WORDS,
          backgroundColor: 'var(--blot-fill, transparent)',
          '--blot-ink': CHOSEN_INK,
        } : null),
      }}
    >
      <div style={{
        fontFamily: serif_, fontSize: FS['14'], fontWeight: active ? 700 : 500,
        color: 'inherit', lineHeight: 1.2, whiteSpace: 'nowrap',
      }}>
        {label}
      </div>
      <div style={{
        // The station's population band ("20–100") is the figure the reader compares
        // the sizes BY. Chrome, not prose: it is a figure under a label.
        fontSize: FS['14'], color: 'inherit', marginTop: 1,
        fontVariantNumeric: 'oldstyle-nums', letterSpacing: mobile ? 0 : '0.01em', whiteSpace: 'nowrap',
      }}>
        {popFigure(value)}
      </div>
    </button>
  );
}

// THE SHEETS' TITLES IN ONE FACE (LINK REACH 1, unit (34); the chair's, the owner's to strike): Create's title carries no
// face of its own; it takes the site grammar's `.sg h1`, as Pricing's and the Gallery's do (Lora, bold, 32 px at the desk,
// 28 px at a phone's width).

// `beside` (CURES LOOK B 1, unit (26), the owner's order of 2026-12-16 on Create's first screen signed in: "Move forge a
// town and designer mode to the same level remove the set the design yourself and remove the line in between them"): a
// control drawn on the forge's own row, after it, centred with it; when it is given the hero draws no rule at its foot
// (the rule between the two buttons goes). Every other caller passes nothing and is drawn as before.
export default function HomeHero({ onSignIn, onNavigate, bare = false, beside = null, forgeAtOnce = false }) {
  // ABOVE EVERY EARLY RETURN, once for the component (the phone-floor census asserts
  // the flag is really bound at each site that reads it).
  const mobile = useIsMobile();
  const generate = useStore(s => s.generateSettlement);
  const updateConfig = useStore(s => s.updateConfig);
  const setWizardMode = useStore(s => s.setWizardMode);
  const authTier = useStore(s => s.auth.tier);
  // The cap's "Create free account" asks the pop-up for create account (E-32 point 3), at the button.
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  // P115 / X-9 — the WelcomeBackCard "Open" CTA selects a saved
  // settlement; SettlementsPanel reads selectedSettlementId on mount and
  // opens the matching save in detail view.
  const setSelectedSettlementId = useStore(s => s.setSelectedSettlementId);
  // ⛔ A GATE'S REASON IS NOT A FAILURE, AND THIS SURFACE USED TO OVERWRITE IT
  // (adversarial review of the second wave). `generate()` returns null when a gate
  // refuses, having ALREADY recorded which one; the hero turned that null into a
  // hand-made throw and rendered `errors.forgeStart` — "The forge stalled… Try once
  // more" — over the day's-allowance or the size sentence the reader actually needed.
  // "Try once more" is false advice at a cap: the retry cannot succeed.
  const lastRefusal = useStore(s => s.lastRefusal);
  const clearRefusal = useStore(s => s.clearRefusal);

  // Variant: signed-in users see instant generation across all sizes;
  // anonymous users see the marketing hero with the funnel framing.
  const isAnon = authTier === 'anon';
  // ⛔ A SIGNED-OUT VISITOR FORGES A TOWN (the owner, 2026-10-30: "if you don't sign in
  // the only option, you have is a town"). One fixed station where the gauge was; the
  // generation action clamps an anonymous forge to the same size, so this is the half a
  // reader sees and never the gate.
  const sizes = isAnon ? ANON_STATIONS : ALL_SIZES;

  const [pickedStation, setPickedSize] = useState(ANON_FORGE_SIZE);
  // A visitor who signs OUT keeps whatever station they last picked in state; reading
  // through this keeps the CTA, the backdrop and the forge on the one size they may forge.
  const pickedSize = isAnon ? ANON_FORGE_SIZE : pickedStation;
  const [generating, setGenerating] = useState(false);
  // The button's disabled state arrives on the next render; this ref guards the
  // same-tick double-click window synchronously.
  const generatingRef = useRef(false);
  // First-click failures must not be silent (P10). The catch below stores a
  // plain-language message; a retry strip renders beneath the CTA pointing back
  // at handleBegin — this is the most fragile point in the funnel.
  const [beginError, setBeginError] = useState(null);
  // THE STAGE BACKDROP (C1r-c3). The six evolution stills (one settlement, six
  // ages — the MANIFEST ruling) render as a faint stage backdrop behind the
  // gauge, keyed to the chosen station. INTERACTION-GATED: `stageLive` is false
  // until the visitor first touches the gauge, so NO still is fetched before the
  // hero's LCP (the funnel's hottest surface pays zero at first paint — the still
  // loads only once the user has engaged). Hovering a station PREFETCHES its
  // still (browser cache warm) so the pick is instant; the set dedupes so a
  // station warms once. All of this rides HomeHero's lazy chunk (zero eager JS).
  const [stageLive, setStageLive] = useState(false);
  const prefetched = useRef(new Set());
  const prefetchStage = (size) => {
    if (typeof window === 'undefined') return;
    if (prefetched.current.has(size)) return;
    prefetched.current.add(size);
    const img = new window.Image();
    img.src = `/evolution/${size}.jpg`;
  };
  const pickStage = (size) => {
    setPickedSize(size);
    setStageLive(true);
  };
  const atCap = anonAtCap();
  // THE ONE FREE LINE (CURES LOOK 3, unit (27); the chair's words of 10:18 and 11:19 UTC on 2026-12-16): the day's allowance,
  // its number the counter's own cap of full forges (never typed) and its noun from the registry's two town forms. One forge
  // a day without an account (a1): after it the day is spent and the cap's block stands here, so no count of what is left
  // is ever printed.
  const freeTodayLine = t('hero.ctaSubline', { n: DEFAULT_DAILY_FULL_CAP, hours: ANON_DRAFT_TTL_MS / 3_600_000,
    towns: t(DEFAULT_DAILY_FULL_CAP === 1 ? 'hero.v2.townOne' : 'hero.v2.townMany') });
  // The note's "Sign in" is a link inside its sentence: the sentence is split round the link's place.
  const [noteBefore, noteAfter] = t('hero.note', { signin: '\u0000' }).split('\u0000');
  // "Sign in" as a link (w3, w9): the sign-in page's address; a plain click opens the house's sign-in pop-up (the hero's onSignIn)
  // in place, a click with a modifier key is the browser's. A link, so it wears the link's sign. On a phone it takes the touch
  // floor (44 px) by its own room above and below, which an inline element's line does not count, so the sentence's lines keep
  // their spacing where it wraps. One element, drawn in the note and, at the day's cap, in the unlock sentence.
  const signInLink = (
    <a
      href={viewToPath('signin')}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (typeof onSignIn !== 'function') return;
        e.preventDefault();
        onSignIn();
      }}
      style={{
        color: 'inherit', textDecoration: 'underline',
        ...(mobile ? { paddingBlock: 'calc((44px - 1em) / 2)', paddingInline: '2px' } : null),
      }}
    >
      {t('hero.noteSignin')}
    </a>
  );

  const handleBegin = async () => {
    if (isAnon && atCap) return;
    if (generatingRef.current) return;
    generatingRef.current = true;
    setBeginError(null);
    clearRefusal?.();
    setGenerating(true);
    try {
      // Instant generation has NO config-mode origin: the roll begins from the
      // Create landing (wizardMode === null), so PRESERVE that null instead of
      // stamping a mode. Back from the resulting dossier then returns to the
      // instant-generation hero — not a config panel (owner order 2026-07-22).
      // The old setWizardMode('basic') was the reported bug: it sent Back to the
      // basic/advanced config stage. Config-panel entries (ModeSelector) still
      // set their own mode, so Back from THOSE correctly returns to that config.
      setWizardMode(null);
      updateConfig({ settType: pickedSize });
      // `at` names WHERE the reader clicked (REVIEW-P F12): the hero shares /create
      // with the Founding Worlds strip and /home with that strip and §02's forge, and
      // all of them painted the same store record. Only this surface says its own.
      const generated = await generate(undefined, { at: REFUSAL_SURFACES.HOME_HERO });
      // ⛔ A NULL IS A GATE, NOT A STALL. The lane recorded WHICH gate before it returned,
      // and the notice below renders that. Manufacturing a throw here put the generic
      // failure sentence on top of the real reason, so the one surface that knew the most
      // about the refusal said the least.
      if (!generated) return;
      if (isAnon) {
        // Counting the generation against the daily cap is owned by
        // generateSettlement now (so wizard "Regenerate Draft" and the
        // sample fork count too, not just this first-gen button). Here
        // we only fire the anon-attribution analytics event.
        // Tier 8.8 — anon attribution. Permanent flag once set; drives
        // signup_after_anon and paid_after_anon reporting downstream.
        Funnel.anonGenerationCompleted({ tier: pickedSize });
      }
    } catch (e) {
      console.error('[HomeHero] generate failed:', e);
      // ⛔ THE ENGINE SERVICE'S NAMED FAILURES ARE THE LANE'S TO SAY (remote-path R3). The lane
      // has recorded the service's limit, its absence or its retired version before rethrowing;
      // an error here would win over that notice and tell a reader at a limit to try once more.
      if (engineRefusalOf(e)) return;
      // A session another device has claimed is the eviction banner's to say (ENGINE-CURE 5, B1).
      if (engineSessionSuperseded(e)) return;
      // A chunk of the previous build (this tab outlived a deploy): the recovery
      // confirms a new build is live and reloads or raises the notice; the message
      // says why a retry alone would not help. Anything else keeps forgeStart.
      const recovery = await recoverFromChunkError(e);
      setBeginError(t(recovery === 'none' ? 'errors.forgeStart' : 'errors.forgeUpdated'));
    } finally {
      generatingRef.current = false;
      setGenerating(false);
    }
  };

  // THE HOME PAGE'S ONE PRESS (the owner, 2026-12-21: "the home page's button forges at once. One press, not two."): the Forge
  // page hands the intent down once; it is answered here, by this same door, once, and only for a visitor with no account
  // (handleBegin itself refuses at the day's cap and while a forge runs). No second way to forge.
  const answeredForgeAtOnce = useRef(false);
  useEffect(() => {
    if (!forgeAtOnce || answeredForgeAtOnce.current) return;
    answeredForgeAtOnce.current = true;
    if (isAnon) void handleBegin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forgeAtOnce]);

  return (
    <>
      {/* P115 / X-9 — Welcome-back card. Self-gates inside; renders
          nothing for anons, first-visit signed-in users, or users
          without a saved settlement. */}
      {!isAnon && (
        <WelcomeBackCard
          onOpen={(s) => {
            if (s?.id && setSelectedSettlementId) setSelectedSettlementId(s.id);
            if (typeof onNavigate === 'function') onNavigate('settlements');
          }}
          onForge={handleBegin}
        />
      )}
    <section
      aria-label="Forge a settlement"
      style={{
        // Deep Craft material: a FLAT parchment plate (hairline rule, no rounded
        // corners or drop shadow) framed at LANDING_MAX (master's composition).
        // `bare` (owner order 2026-07-22): drop the plate chrome so this hero can
        // sit as the TOP SECTION of the merged Create card, which supplies the one
        // plate + the gold divider below. Anon / standalone use keeps the plate.
        maxWidth: bare ? 'none' : LANDING_MAX,
        margin: bare ? 0 : `${SP.xl}px auto ${SP.xxl}px`,
        padding: bare ? 0 : `${SP.xxl}px ${SP.xl}px`,
        background: bare ? 'transparent' : `linear-gradient(180deg, #FBF5E6 0%, #F4EAD0 100%)`,
        border: bare ? 'none' : `1px solid ${BORDER}`,
        fontFamily: sans,
        textAlign: 'center',
      }}
    >
      {/* ── Header ────────────────────────────────────────────────────
          Two voices: marketing for anon, "Welcome back" for signed-in.
      */}
      {isAnon ? (
        // Two-voice hero (GA — heroV2 promoted + inlined). One line as H1 (RULED-1 C1,
        // 2026-12-08): the contrast with other generators and the italic deck were cut;
        // the line says what the town is.
        // THE TITLE IS THE ONE BUTTON (CURES LOOK 3, unit (27); the owner's word of about 10:07 UTC on 2026-12-16: "for
        // anonymous users, remove both buttons ... Turn that larger title ... into a larger button with gold ink button.
        // It's still just a town with all random"): the heading holds the forge's own gold blot (the shared Button's
        // primary, no class of its own so the blot is kept), in the title's own face and size, no icon; its press is the
        // removed "Forge a town"'s, handleBegin. At the day's cap the forge refuses, so the title stays plain words there.
        <>
          {atCap ? (
            <h1>
              {t('hero.v2.headline')}
            </h1>
          ) : (
            <h1 style={{ marginBottom: 0 }}>
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleBegin}
                disabled={generating}
                busy={generating}
                style={mobile ? TITLE_FORGE_PHONE : TITLE_FORGE_DESK}
              >
                {generating ? 'Forging…' : t('hero.v2.headline')}
              </Button>
            </h1>
          )}
        </>
      ) : (
        // No eyebrow on the signed-in hero. WelcomeBackCard (when it mounts
        // directly above) carries an eyebrow+serif-title pair; a matching
        // eyebrow here would make two stacked cards read as co-equal focal
        // points. Dropping it lets the hero H1 be the unambiguous squint winner.
        <>
          <h1>
            {t('hero.v2.headline')}
          </h1>
        </>
      )}

      {/* The double rule that stood above the sizes is gone (CURES LOOK B 1, unit (36)). */}

      {/* ── THE GAUGE ─────────────────────────────────────────────────
          One scale-rule strip. Anon renders ONE fixed station, Town (the
          owner, 2026-10-30); signed-in renders the full
          six-station ladder. The chosen station is ink-filled. Focus stays
          perceivable without pointer state.
      */}
      <style>{`
        .sf-gauge-station:focus-visible {
          outline: 2px solid ${GOLD};
          outline-offset: 2px;
        }
        /* THE STAGE BACKDROP (C1r-c3). Faint, sepia-toned, masked top+bottom so
           it reads as a ground the strip sits ON, never a wash competing with the
           ink stations (opacity 0.13 keeps the INK labels + population figures AA
           on the parchment). Flat: no radius, shadow, or rgba. The still fades in
           on first pick; under prefers-reduced-motion it is simply present. */
        .sf-gauge-backdrop {
          position: absolute;
          top: -6px; left: -6px; right: -6px; bottom: -10px;
          width: calc(100% + 12px); height: calc(100% + 16px);
          object-fit: cover; object-position: center 45%;
          pointer-events: none; z-index: 0;
          opacity: 0.13;
          filter: sepia(0.45) saturate(0.8);
          -webkit-mask-image: linear-gradient(180deg, transparent, #000 30%, #000 78%, transparent), linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent);
          mask-image: linear-gradient(180deg, transparent, #000 30%, #000 78%, transparent), linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent);
          -webkit-mask-composite: source-in;
          mask-composite: intersect;
          animation: sf-gauge-fade var(--oc-motion-settle) var(--oc-ease-settle) both;
        }
        @keyframes sf-gauge-fade { from { opacity: 0; } to { opacity: 0.13; } }
        @media (prefers-reduced-motion: reduce) {
          .sf-gauge-backdrop { animation: none; opacity: 0.13; }
        }
      `}</style>
      {!isAnon && <div style={{ position: 'relative', marginTop: SP.xl }}>
        {/* The tier's evolution still, faint behind the strip. Rendered ONLY
            after first interaction (stageLive) so first paint fetches nothing;
            keyed by pickedSize so each pick re-mounts and fades the new age in
            (static under reduced-motion — see the sf-gauge-backdrop rule below).
            Decorative (empty alt, aria-hidden); the ink stations sit above it. */}
        {stageLive && (
          <img
            key={pickedSize}
            className="sf-gauge-backdrop"
            src={`/evolution/${pickedSize}.jpg`}
            alt=""
            aria-hidden="true"
            loading="lazy"
          />
        )}
        <div data-blot-set
          role="group"
          aria-label={t('generate.gauge.label')}
          style={{
            position: 'relative', zIndex: 1,
            display: 'flex', alignItems: 'stretch', justifyContent: 'center',
            flexWrap: 'wrap', gap: `${SP.sm}px 8px`,
          }}
        >
          {sizes.map((size) => (
            <GaugeStation
              key={size}
              alone={sizes.length === 1}
              value={size}
              label={t(`generate.sizes.${size}`)}
              active={pickedSize === size}
              onClick={pickStage}
              onHover={prefetchStage}
            />
          ))}
        </div>
      </div>}

      {/* ── Primary CTA ──────────────────────────────────────────────── */}
      {/* A signed-out visitor's forge is the title above (unit (27)): the lines beneath stand at the distance they stood from
          the removed button. */}
      <div style={{ marginTop: isAnon && !atCap ? 0 : SP.xl }}>
        {isAnon && atCap ? (
          // Reframe the anon cap as an unlock, not a wall. Plain centered block
          // (no inner card — the section is already a bordered parchment surface,
          // so a second identically-filled bordered card was a false boundary).
          // Hierarchy leads with the UNLOCK VALUE and demotes the spent-allowance
          // recap to a quiet subhead. Tier facts stay config-derived
          // (TIER_FACTS/SINGLE_DOSSIER_PRICE) so they can never drift from the cap.
          <>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: FS['14'], color: BODY, marginBottom: SP.sm }}>
                {t('hero.anonCap.spent')}
              </div>
              <div style={{
                fontFamily: serif_, fontSize: FS['18'], fontWeight: 600,
                color: INK, lineHeight: 1.4,
              }}>
                {/* ⛔ THE SIZES SIGNING IN ADDS, DERIVED AND NEVER TYPED.
                    The list was hand-written here and read "city and metropolis",
                    which sold a reader two of the three they were owed: the
                    anonymous sizes are hamlet, village and town (the spent line
                    directly above says exactly that), so a THORPE is also something
                    signing in unlocks — the owner's correction of 2026-09-19.
                    `signInUnlocksClause()` composes THREE facts from
                    config/tierFacts.js — the ladder minus the anonymous set, the
                    pre-generation options, and the free save cap — with the estate's
                    Oxford joiner. Each part drops out on its own if the facts stop
                    carrying it, so the sentence can never promise what the gate
                    refuses. "to customize" is the wizard's own options (§934.34), NOT
                    the Compendium's custom content, which stays premium. */}
                {/* THE CHAIR'S WORDS OF 10:18 UTC on 2026-12-16 (unit (27)): "Sign in" without "(free)", and the price's
                    sentence leaves this block. */}
                {/* (w9, 11:05 UTC): its "Sign in" a link in the note's form, bold as before. */}
                To {signInUnlocksClause()}, <b>{signInLink}</b>.
              </div>
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={() => setAuthModalOpen?.(true, SIGNIN_ADDRESS_MODE.register)}
                style={{ marginTop: SP.md }}
              >
                Create account
              </Button>
            </div>
            <AnonTierTeaser />
          </>
        ) : (
          <>
            <div style={beside ? {
              display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center',
              gap: SP.md,
            } : { display: 'contents' }}>
            {!isAnon && <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={handleBegin}
              disabled={generating}
              busy={generating}
              icon={<Sparkles size={18} />}
              trailingIcon={!generating ? <ArrowRight size={16} /> : null}
            >
              {generating ? 'Forging…' : `Forge a ${t(`generate.sizes.${pickedSize}`).toLowerCase()}`}
            </Button>}
            {beside}
            </div>
            {/* Plain-language failure surface (P10). The Deep Craft clerk's-note
                idiom (no tinted wash, role=alert passed through); the CTA above IS
                the retry. First-click failures are the most fragile funnel point. */}
            {/* ONE NOTICE, AND WHICH ONE IS A DECISION RATHER THAN A RACE. A real throw
                leaves BOTH a `beginError` and a lane-recorded reason; `beginError` wins
                because this surface's own handler knows more — recoverFromChunkError has
                already asked whether a new build is live and may have reloaded. A refusal
                throws nothing, so the recorded reason is the only thing to say, and it is
                said here rather than swallowed. */}
            {beginError ? (
              <div style={{ marginTop: SP.sm, textAlign: 'left' }}>
                <ClerkNote role="alert" rubric={t('generate.notes.errorRubric')}>
                  {beginError}
                </ClerkNote>
              </div>
            ) : (
              <RefusalNotice refusal={raisedHere(lastRefusal, REFUSAL_SURFACES.HOME_HERO) ? lastRefusal : null} style={{ marginTop: SP.sm, textAlign: 'left' }} />
            )}
            {isAnon && (
              <p style={{
                margin: `${SP.sm}px auto 0`, fontSize: FS['14'], color: BODY,
                fontStyle: 'italic',
              }}>
                {freeTodayLine}
              </p>
            )}
          </>
        )}
      </div>

      {/* ── Footnote (anon only) ─────────────────────────────────────── */}
      {/* Not at the day's cap (w9): there the unlock sentence carries the link. */}
      {isAnon && !atCap && (
        <p style={{
          margin: `${SP.lg}px auto 0`,
          fontSize: FS['14'], color: BODY, lineHeight: 1.5,
        }}>
          {noteBefore}
          {signInLink}
          {noteAfter}
        </p>
      )}

      {/* Bottom-edge ornament — subtle ink seal (none when a control stands beside the forge: unit (26)) */}
      {!beside && <div aria-hidden="true" style={{
        marginTop: SP.xl,
        height: 1,
        background: `linear-gradient(to right, transparent, ${BORDER}, transparent)`,
      }} />}
    </section>
    </>
  );
}
