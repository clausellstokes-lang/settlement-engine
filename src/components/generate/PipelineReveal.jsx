/**
 * PipelineReveal.jsx — "the wow is the simulation."
 *
 * Renders a tier-scaled overlay (≈3-10s by settlement tier) narrating the
 * pipeline steps the engine just ran. Each user-facing step name is sourced from
 * copy.en.pipelineSteps (theatrical translations of the actual function
 * names — "casting NPCs…" instead of "generatePopulation").
 *
 * The reveal plays back from the `pipelineHistory` written by the
 * settlementSlice.generateSettlement action. Because the engine runs
 * synchronously, "live narration" isn't possible without paying for an
 * async refactor; instead we record + replay, which feels identical to
 * the user (the moment to convey is "the engine just did work" — not
 * the literal millisecond-by-millisecond timing).
 *
 * Lifecycle:
 *   1. Wizard sets `pipelineRevealActive: true` right after the engine
 *      returns. Reveal mounts.
 *      2. Reveal animates the steps at ~280ms each, then dwells on the finished
 *      list until a tier-scaled randomized window elapses (thorp 3-5s, hamlet
 *      4-7, village 5-8, town 6-9, city/metropolis 7-10), so larger settlements
 *      read as taking longer to forge.
 *   3. On final step, calls `onComplete` (typically clears the flag
 *      and renders the dossier).
 *
 * A11y:
 *   - role="status" + aria-live="polite" so screen readers hear each
 *     active step.
 *   - There is NO skip / Esc fast-path — the reveal deliberately plays to
 *     completion (owner-signed, a52a88b1 "loading reveal plays through";
 *     the earlier Esc handler + Skip button were removed there). Reduced-
 *     motion drops the film backdrop (JourneyFilm), not the dwell window —
 *     shortening the dwell is an owner pacing decision, not a repair.
 *
 * Flag: `pipelineReveal` (default on in prod).
 */

import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useStore } from '../../store/index.js';
import { tx } from '../../copy/index.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import { GOLD, INK_DEEP, sans, serif_, FS, SP, swatch } from '../theme.js';
import { flag } from '../../lib/flags.js';
import { legsForTier } from '../loadingJourney/journeyManifest.js';
import JourneyFilm from '../loadingJourney/JourneyFilm.jsx';
import ProgressJourneyOverlay from '../loadingJourney/ProgressJourneyOverlay.jsx';
import { pipelineStepFraction, easedStepProgress } from '../loadingJourney/journeyProgress.js';

// Mono font for the step list. theme.js doesn't export one, so we
// declare it locally — kept tight (single value, used once).
const mono = '"JetBrains Mono", Consolas, monospace';

const STEP_INTERVAL_MS = 280;
const MIN_TOTAL_MS = 2000;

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

export default function PipelineReveal({ onComplete }) {
  const history = useStore(s => s.pipelineHistory || []);
  const settlementName = useStore(s => s.settlement?.name || 'this settlement');
  const tier = useStore(s => s.settlement?.tier);
  // C2L — the loading journey film as this theater's BACKDROP. Off by default
  // (taste-gate); the stills floor + reveal card are unchanged when off.
  const hasSettlement = useStore(s => !!s.settlement);
  const showFilm = flag('loadingJourneyFilm');
  const [filmClock, setFilmClock] = useState(null);
  // The floor's first still is up. Until then the 20 MB realm film is not requested,
  // so on a slow line the still is not starved and the reveal is never blank.
  const [floorReady, setFloorReady] = useState(false);
  const markFloorReady = useCallback(() => setFloorReady(true), []);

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

  const [activeIndex, setActiveIndex] = useState(0);
  // Lazy-init the refs with null and stamp in the mount effect so we don't
  // call Date.now()/Math.random() during render (purity rule).
  const startedAtRef = useRef(null);
  // The randomized tier display target, rolled ONCE per reveal (guarded so a
  // re-run of the effect can't re-roll it mid-play).
  const targetMsRef = useRef(null);

  // Drive the animation. Fire WOW_REVEAL_SHOWN once on mount; animate the steps
  // at the snappy fixed interval, then DWELL on the completed list until the
  // tier's randomized minimum window elapses, then reveal the dossier.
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
    // Roll the tier-scaled display window once. Animating the steps across the
    // whole window would make each step crawl at the 10s end; instead we play
    // steps at STEP_INTERVAL_MS and dwell on the finished list to fill the window.
    if (targetMsRef.current == null) {
      const [minS, maxS] = TIER_DURATION_S[tier] || DEFAULT_DURATION_S;
      const rolled = (minS + Math.random() * (maxS - minS)) * 1000;
      targetMsRef.current = Math.max(MIN_TOTAL_MS, rolled);
    }
    // Share this reveal's timeline with the loading film so it scrubs the growth
    // and lands on the ordered tier exactly as the dossier arrives (both keyed to
    // startedAt + targetMs). Setting state here does not re-arm this effect (its
    // deps exclude filmClock), so the reveal's own timing is untouched.
    setFilmClock({ startedAt: startedAtRef.current, targetMs: targetMsRef.current });

    let i = 0;
    let dwellTimer = null;
    const id = setInterval(() => {
      i += 1;
      if (i >= steps.length) {
        clearInterval(id);
        // Mark every step complete (✓) and hold the finished list until the
        // rolled tier window elapses, so the dossier reveals on schedule.
        setActiveIndex(steps.length);
        const elapsed = Date.now() - (startedAtRef.current || Date.now());
        Funnel.track(EVENTS.WOW_REVEAL_COMPLETED, { steps: steps.length, elapsedMs: elapsed });
        const remaining = Math.max(200, (targetMsRef.current || MIN_TOTAL_MS) - elapsed);
        dwellTimer = setTimeout(() => onComplete?.(), remaining);
        return;
      }
      setActiveIndex(i);
    }, STEP_INTERVAL_MS);

    return () => { clearInterval(id); if (dwellTimer) clearTimeout(dwellTimer); };
  }, [steps.length, onComplete, tier]);

  // The scrub reads the same step progress CONTINUOUSLY (the reveal's own clock,
  // bounded to within one step of the steps played), so the film glides instead of
  // jumping once per step. Called per animation frame by the overlay, never in render.
  const stepCount = steps.length;
  const scrubProgressAt = useCallback((nowMs) => (
    startedAtRef.current == null
      ? pipelineStepFraction(activeIndex, stepCount)
      : easedStepProgress(nowMs - startedAtRef.current, activeIndex, stepCount, STEP_INTERVAL_MS)
  ), [activeIndex, stepCount]);

  // No skip / Esc fast-path: the reveal plays to completion so the first dossier
  // view is the finished settlement, not a half-played pipeline. It auto-dismisses
  // when playback finishes (the interval effect above calls onComplete).

  if (!steps.length) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        // Sits below the sticky top nav (z-index 50) so the header stays visible
        // through the reveal — the loading screen is the content area, not a full
        // viewport takeover.
        position: 'fixed', inset: 0, zIndex: 45,
        background: INK_DEEP,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: sans, color: swatch['#C8B098'],
        animation: 'sf-fadeIn 0.2s ease-out',
      }}
    >
      {/* Backdrop (zIndex 0, behind the card) — the progress-scrubbed realm journey
          video (owner order 2026-07-22), scrubbed by REAL pipeline-step progress
          (played/total), holding its last frame through the dwell (this reveal owns
          its own dismissal). When the asset is absent it falls back to the CURRENT
          presentation: the desk→tier growth film when the taste-gate is on, else the
          plain ink backdrop. Both keep the stills floor. */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <ProgressJourneyOverlay
          progress={pipelineStepFraction(activeIndex, steps.length)}
          progressAt={scrubProgressAt}
          holdVideo={showFilm && !floorReady}
          zIndex={0}
          holdAtEnd
          fallback={showFilm && filmClock ? (
            <JourneyFilm
              legsToPlay={legsForTier(tier)}
              arrived={hasSettlement}
              scriptWindowMs={filmClock.targetMs}
              startedAtMs={filmClock.startedAt}
              filmAfterFirstStill
              onFirstStill={markFloorReady}
            />
          ) : null}
        />
      </div>
      <div style={{
        position: 'relative', zIndex: 1,
        maxWidth: 460, width: '90%',
        padding: `${SP.xxl}px ${SP.xl}px`,
        background: 'linear-gradient(180deg, rgba(43,33,16,0.85), rgba(27,20,8,0.95))',
        border: `1px solid ${GOLD}55`,
        textAlign: 'center',
      }}>
        <div style={{
          fontFamily: serif_, fontSize: FS.xl, fontWeight: 600,
          color: GOLD, marginBottom: SP.xl,
        }}>
          Forging {settlementName}…
        </div>
        <div style={{ textAlign: 'left', fontFamily: mono, fontSize: FS.sm }}>
          {steps.map((s, i) => {
            const done = i < activeIndex;
            const active = i === activeIndex;
            return (
              <div key={s.id} style={{
                padding: `${SP.xs}px ${SP.sm}px`, marginBottom: 2,
                color: active ? GOLD : done ? '#a08060' : '#5a4530',
                opacity: active ? 1 : done ? 0.7 : 0.4,
                transition: 'all 0.3s',
                display: 'flex', alignItems: 'center', gap: SP.sm,
              }}>
                <span style={{ width: 12 }}>{done ? '✓' : active ? '▸' : ' '}</span>
                {s.label}
              </div>
            );
          })}
        </div>
        <div style={{
          marginTop: SP.lg, height: 3,
          background: 'rgba(201,162,76,0.15)',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${Math.min(100, ((activeIndex + 1) / steps.length) * 100)}%`,
            background: GOLD, transition: 'width 0.3s',
          }} />
        </div>
      </div>
    </div>
  );
}
