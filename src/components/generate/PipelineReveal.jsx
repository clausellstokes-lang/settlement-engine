/**
 * PipelineReveal.jsx — "the wow is the simulation": THE FORGING SCREEN.
 *
 * Renders the waiting screen, held for a tier-scaled randomized window (thorp 3-5s, hamlet 4-7, village 5-8, town 6-9,
 * city/metropolis 7-10), narrating the pipeline steps the engine just ran. Each user-facing step name is sourced from
 * copy.en.pipelineSteps (theatrical translations of the actual function names — "casting NPCs…" instead of
 * "generatePopulation"). The engine runs synchronously, so the screen records and replays: the moment to convey is
 * "the engine just did work", not the literal millisecond-by-millisecond timing.
 *
 * THE LOOK (FORGING 1; the owner's words of Y-20 to Y-38 in the twenty-second chair's file, drawn in its
 * drawings/FORGING-BOX.md): the journey film plays under the pages' own wash, a little thinner than theirs; the words
 * stand on the pages' paper, whose edge dissolves into the wash along a tighter outline of its own; each step, as it is
 * reached, is brushed from left to right onto the buttons' own black blot, and the blots stay; when the lines are done
 * the house seal forms at the sheet's foot in hot wax (the owner's painting); the sealed sheet stands in full view for
 * 0.8 s; the film stops on arrival and holds while the paper fades; then it moves again as the wash lifts, and the
 * settlement opens half a second after the wash is gone. Phones, tablets and reduced motion keep the still, and the
 * pace the drawing gives them (generate/forgingPlan.js holds every moment).
 *
 * ONE CLOCK: the screen's own time, stamped in its effect, drives every moment by the plan: each step's brush (one number
 * that drives both the ink's mask and the words' colour), the seal, the paper, the wash and the film's progress handed
 * to the overlay (so the film glides at one steady pace and never seeks hard once it runs). The overlay's chase rule
 * (loadingJourney/progressChase.js) is unchanged, and the Realm map's loading screen, which shares the overlay, keeps its
 * real progress.
 *
 * Lifecycle:
 *   1. Wizard sets `pipelineRevealActive: true` right after the engine returns. Reveal mounts.
 *   2. The screen plays its plan to its end, then calls `onComplete` (typically clears the flag and renders the dossier).
 *
 * A11y:
 *   - role="status" + aria-live="polite": the title is spoken once as it stands, and the steps' words. The title's
 *     cycling dots, the film and the seal are hidden from screen readers; the seal takes no pointer.
 *   - There is NO skip / Esc fast-path — the reveal deliberately plays to completion (owner-signed, a52a88b1 "loading
 *     reveal plays through"; the earlier Esc handler + Skip button were removed there). Reduced-motion drops the film
 *     backdrop and the brush's motion, not the window: shortening it is an owner pacing decision, not a repair. Its
 *     length is kept as the buffer for the PLAT's maps (Y-38).
 *
 * Flag: `pipelineReveal` (default on in prod).
 */

import { useEffect, useState, useMemo, useRef, useId, memo } from 'react';
import { useStore } from '../../store/index.js';
import { tx } from '../../copy/index.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import { serif_, FS } from '../theme.js';
import { flag } from '../../lib/flags.js';
import { legsForTier } from '../loadingJourney/journeyManifest.js';
import JourneyFilm from '../loadingJourney/JourneyFilm.jsx';
import ProgressJourneyOverlay from '../loadingJourney/ProgressJourneyOverlay.jsx';
import {
  forgingPlan, brushAt, paperAt, washAt, filmProgressAt, sealAt, dotsAt, easeInOut,
} from './forgingPlan.js';
import '../../styles/wash/wash-forging.css';
import { edgeTurn, paperEdge, skinSide } from '../../lib/edgeTurn.js';
import { useTurnedEdges } from '../../lib/edgeSeeds.js';
import { useNight } from '../../hooks/useNight.js';
import { FORGING_SALTS } from '../../design/edgeSalts.js';
import './pipelineReveal.css';

// THE LATE SHEET: the blots' shapes and rules, asked for as the shared Button asks for them (primitives/Button.jsx),
// never blocking the paint; where it never arrives each reached step keeps the buttons' own fallback, a plain box of ink.
if (typeof document !== 'undefined') import('../../styles/blot.css').catch(() => {});

const MIN_TOTAL_MS = 2000;
const SEAL_SRC = '/brand/seal-hot-wax.png';
const SEAL_NIGHT_SRC = '/brand/seal-night.png'; // the same painting in blue wax, the logo of the dark look (scripts/lib/nightWax.mjs)

// Tier → [minSeconds, maxSeconds] display window. Larger settlements read as
// "taking longer to forge": the overlay holds for a RANDOM time within the tier's
// band (rolled once per reveal). The engine has already finished by the time this
// mounts, so this purely controls how long the loading screen shows. city +
// metropolis share the top band per spec; unknown/capital falls to a middle band.
const TIER_DURATION_S = {
  thorp:      [3, 5],
  hamlet:     [4, 7],
  village:    [5, 8],
  town:       [6, 9],
  city:       [7, 10],
  metropolis: [7, 10],
};
const DEFAULT_DURATION_S = [5, 8];

const media = (q) => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false);

/** The film plays where the overlay plays it: a fine pointer that can hover, and motion allowed (loadingJourney law #4). */
function readMotion() {
  const reduced = media('(prefers-reduced-motion: reduce)');
  return { reduced, film: !reduced && media('(hover: hover) and (pointer: fine)') };
}

const easeOut = (x) => 1 - (1 - x) * (1 - x);

/**
 * The seal's look at one moment of its plan: a glob of the painting's own reds gathering, moulding itself into the seal
 * (spreading by about a seventh as the face sharpens out of it), then the drips uncovered downward, quick then slowing.
 */
function sealLook({ phase, p }) {
  if (phase === 'none') return { shown: false, scale: 1, blur: 0, steep: 0, drip: 0, gloss: 0, wobble: 0 };
  if (phase === 'gather') {
    return { shown: true, scale: 0.2 + 0.675 * easeOut(p), blur: 7, steep: 1, drip: 0, gloss: 0.85, wobble: Math.sin(p * Math.PI * 3) * 0.035, opacity: Math.min(1, p * 5) };
  }
  if (phase === 'mould') {
    const e = easeInOut(p);
    return { shown: true, scale: 0.875 + 0.125 * e, blur: 7 * (1 - e), steep: 1 - e, drip: 0, gloss: 0.85 * (1 - e), wobble: 0 };
  }
  if (phase === 'drip') return { shown: true, scale: 1, blur: 0, steep: 0, drip: easeOut(p), gloss: 0, wobble: 0 };
  return { shown: true, scale: 1, blur: 0, steep: 0, drip: 1, gloss: 0, wobble: 0 };
}

/** One step: re-rendered only when its brush moves, so each frame costs the step under way and no other. */
const Step = memo(function Step({ label, b }) {
  return (
    <div className="pr-step sf-blot" data-reached={b > 0 ? '' : undefined} style={{ '--b': b }}>
      <span className="pr-step__words">{label}</span>
    </div>
  );
});

export default function PipelineReveal({ onComplete }) {
  const history = useStore(s => s.pipelineHistory || []);
  const settlementName = useStore(s => s.settlement?.name || 'this settlement');
  const tier = useStore(s => s.settlement?.tier);
  // C2L — the loading journey film as this theater's BACKDROP. Off by default
  // (taste-gate); the stills floor + reveal card are unchanged when off.
  const hasSettlement = useStore(s => !!s.settlement);
  const showFilm = flag('loadingJourneyFilm');
  const night = useNight();
  const gooId = `pr-forge-goo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Stable label lookup. tx() returns the whole map; we read once.
  const labelMap = useMemo(() => tx('pipelineSteps') || {}, []);

  // Pre-render: filter history to entries we have labels for. Some
  // internal pass steps (subsumptionPass, isolationPass) intentionally
  // don't have user-facing labels — skip them entirely.
  const steps = useMemo(() => {
    if (!Array.isArray(history)) return [];
    return history
      .map(h => ({ id: h.id, label: labelMap[h.id] }))
      .filter(s => s.label);
  }, [history, labelMap]);

  // The screen's plan and its own time since it opened (ms). Lazy-init the refs with null and stamp in the mount effect
  // so we don't call Date.now()/Math.random() during render (purity rule).
  // `run`: the plan, whether motion is reduced, and the fallback film's clock, set once as the screen opens.
  const [run, setRun] = useState(null);
  const [now, setNow] = useState(0);
  const startedAtRef = useRef(null);
  const sheetRef = useRef(null);
  useTurnedEdges(sheetRef, { '--wash-mask': FORGING_SALTS[edgeTurn('page')] }); // the paper's edge of this load (EDGES 1)
  // The randomized tier display target, rolled ONCE per reveal (guarded so a
  // re-run of the effect can't re-roll it mid-play).
  const targetMsRef = useRef(null);

  useEffect(() => {
    if (!steps.length) {
      // Empty pipeline history (shouldn't happen, but safe): dismiss
      // immediately so the dossier shows.
      onComplete?.();
      return undefined;
    }
    Funnel.track(EVENTS.WOW_REVEAL_SHOWN, { steps: steps.length });
    // Stamp inside the effect (not in render — purity rule).
    startedAtRef.current = Date.now();
    if (targetMsRef.current == null) {
      const [minS, maxS] = TIER_DURATION_S[tier] || DEFAULT_DURATION_S;
      const rolled = (minS + Math.random() * (maxS - minS)) * 1000;
      targetMsRef.current = Math.max(MIN_TOTAL_MS, rolled);
    }
    const motion = readMotion();
    const count = steps.length;
    const p = forgingPlan({ windowMs: targetMsRef.current, count, film: motion.film });
    // The fallback film (the desk→tier growth film, where the journey film does not play) keeps its own clock on the
    // same start and window. Setting state here does not re-arm this effect (its deps exclude it).
    setRun({ plan: p, reduced: motion.reduced, filmClock: { startedAt: startedAtRef.current, targetMs: targetMsRef.current } });

    const started = startedAtRef.current;
    const tick = () => setNow(Date.now() - started);
    let raf = 0;
    const hasRaf = typeof requestAnimationFrame === 'function';
    const loop = () => { tick(); raf = requestAnimationFrame(loop); };
    if (hasRaf) raf = requestAnimationFrame(loop);
    const interval = hasRaf ? null : setInterval(tick, 16);
    // Each moment the plan names also lands on the screen as it falls due, whatever the frame rate.
    const marks = [p.linesEnd, p.seal.start, p.seal.end, p.stop, p.fadeEnd, p.liftEnd]
      .concat(Array.from({ length: count }, (_, i) => i * p.step), Array.from({ length: count }, (_, i) => (i + 1) * p.step))
      .filter(t => t != null && t > 0 && t < p.total)
      .map(t => setTimeout(tick, Math.ceil(t)));
    const linesDone = setTimeout(() => {
      Funnel.track(EVENTS.WOW_REVEAL_COMPLETED, { steps: count, elapsedMs: Date.now() - started });
    }, Math.ceil(p.linesEnd));
    const done = setTimeout(() => onComplete?.(), Math.ceil(p.total));

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (interval) clearInterval(interval);
      marks.forEach(clearTimeout);
      clearTimeout(linesDone);
      clearTimeout(done);
    };
  }, [steps.length, onComplete, tier]);

  // No skip / Esc fast-path: the reveal plays to completion so the first dossier
  // view is the finished settlement, not a half-played pipeline. It auto-dismisses
  // when playback finishes (the effect above calls onComplete).

  if (!steps.length) return null;

  const plan = run?.plan || null;
  const reduced = !!run?.reduced;
  const filmClock = run?.filmClock || null;
  const t = plan ? now : 0;
  const seal = sealLook(plan ? sealAt(plan, t, reduced) : { phase: 'none', p: 0 });
  const dots = dotsAt(t, reduced);
  const filmOn = !!plan?.film;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pr-forge"
      style={{
        // Sits below the sticky top nav (z-index 50) so the header stays visible
        // through the reveal — the loading screen is the content area, not a full
        // viewport takeover.
        position: 'fixed', inset: 0, zIndex: 45,
        '--forge-wash': plan ? washAt(plan, t) : 1,
      }}
    >
      {/* Backdrop (zIndex 0, behind the sheet): the realm journey film, its progress the screen's own time by the plan,
          holding its frame where the plan holds it (this screen owns its own dismissal). When the asset is absent, or
          the film does not play, it falls back to the CURRENT presentation: the desk→tier growth film when the
          taste-gate is on, else the plain ground. Both keep the stills floor. */}
      <div className="pr-forge__film">
        <ProgressJourneyOverlay
          progress={filmOn ? filmProgressAt(plan, t) : 0}
          zIndex={0}
          holdAtEnd
          fallback={showFilm && filmClock ? (
            <JourneyFilm
              legsToPlay={legsForTier(tier)}
              arrived={hasSettlement}
              scriptWindowMs={filmClock.targetMs}
              startedAtMs={filmClock.startedAt}
            />
          ) : null}
        />
      </div>
      <div className="pr-forge__veil" aria-hidden="true" />
      <div
        ref={sheetRef}
        className="pr-forge__sheet page-wash"
        data-wash="forging"
        data-skin={skinSide(paperEdge('forging'))}
        style={{ ...paperEdge('forging'), fontFamily: serif_, '--forge-paper': plan ? paperAt(plan, t) : 1 }}
      >
        <div className="pr-forge__title" style={{ fontSize: FS.xl }}>
          Forging {settlementName}<span className="sr-only">…</span>
          <span className="pr-forge__dots" aria-hidden="true">
            <span className="pr-forge__dots-room">...</span>
            <span className="pr-forge__dots-ink">{'.'.repeat(dots)}</span>
          </span>
        </div>
        <div className="pr-forge__steps">
          {steps.map((s, i) => (
            <Step key={s.id} label={s.label} b={plan ? brushAt(plan, i, t, reduced) : 0} />
          ))}
        </div>
        <div className="pr-forge__seal" aria-hidden="true">
          <svg width="0" height="0" style={{ position: 'absolute' }} focusable="false">
            <filter id={gooId} colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation={seal.blur.toFixed(3)} />
              <feColorMatrix
                type="matrix"
                values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${(1 + 17 * seal.steep).toFixed(3)} ${(-7 * seal.steep).toFixed(3)}`}
              />
            </filter>
          </svg>
          {/* the glob is the painting blurred and steepened as one (the goo on this layer); the drips are cut from the
              painting beneath it, so the glob is round and the drips are uncovered only once the seal has formed */}
          <div
            className="pr-forge__seal-wax"
            style={{
              visibility: seal.shown ? 'visible' : 'hidden',
              opacity: seal.opacity ?? 1,
              transform: `scale(${(seal.scale * (1 + seal.wobble)).toFixed(4)}, ${(seal.scale * (1 - seal.wobble)).toFixed(4)})`,
              filter: seal.blur > 0.01 || seal.steep > 0.001 ? `url(#${gooId})` : 'none',
            }}
          >
            <img
              src={night ? SEAL_NIGHT_SRC : SEAL_SRC}
              alt=""
              draggable="false"
              style={{
                // the drips: hidden from the pool's foot (about four fifths of the painting's height) down, uncovered
                // as they run
                clipPath: `inset(0 0 ${((1 - seal.drip) * 20).toFixed(2)}% 0)`,
              }}
            />
          </div>
          <div
            className="pr-forge__seal-gloss"
            style={{
              visibility: seal.gloss > 0.001 ? 'visible' : 'hidden',
              opacity: (seal.gloss * (seal.opacity ?? 1)).toFixed(3),
              transform: `scale(${(seal.scale * (1 + seal.wobble)).toFixed(4)}, ${(seal.scale * (1 - seal.wobble)).toFixed(4)})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
