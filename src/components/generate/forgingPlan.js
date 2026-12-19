/**
 * forgingPlan.js: THE FORGING SCREEN'S PLAN OF TIMES (the owner's words of Y-20 to Y-38, the twenty-second chair's file;
 * drawn in docs/chair/2026-12-17/twenty-second/drawings/FORGING-BOX.md, "THE PACE", "THE SEAL", "THE ENDING").
 *
 * One pure function of the screen's window (the hold the screen already rolls by the settlement's size), the count of
 * steps and whether the journey film plays. Every moment of the screen is read from it by the screen's own time, so the
 * lines, the seal, the paper, the wash and the film can never drift apart. No timers, no DOM.
 *
 * WITH THE FILM, counted back from the screen's end: the last half second (the film moving, the wash gone); the wash's
 * lift (1 s, the film moving again from rest); the paper's fade (the film held still on arrival); the full view of the
 * sealed sheet (0.8 s, at its end the film stops on arrival); the seal's moment; and the lines share what is left, one
 * step each, each beginning as the one before ends. The screen is the window, 0.8 s and a quarter second; longer where
 * the lines would be rushed: a step is at least STEP_GOAL_MS where the screen may grow by up to GROW_MAX_MS to give it,
 * and never under STEP_FLOOR_MS, the screen growing as that needs. The seal's moment and the fade keep their lengths on
 * a screen of SCALE_AT_MS and scale with it, between SCALE_MIN and SCALE_MAX; the scale is read on the screen less the
 * quarter second Y-36 added, so nothing before the last half second moved when it was added.
 *
 * WITHOUT THE FILM (phones, tablets, reduced motion): a step is the window less REST_MS over the count; the seal forms as
 * the last line's brush ends, at the same scale but never longer than the room left (REST_MS and the 0.8 s); the
 * settlement opens 0.8 s after the window's end, the sealed sheet staying until then.
 */

export const FORGING = Object.freeze({
  // the shipped journey film (public/videos/realm-journey.mp4) and its arrival: the travel done, the rolled scroll lying
  // flat at the compass mark, just before it starts to lift
  FILM_S: 15.042,
  ARRIVAL_S: 12.05,
  FULL_VIEW_MS: 800,
  LIFT_MS: 1000,
  LAST_MS: 500,
  QUARTER_MS: 250,
  // the seal's moment: gathering to 280 ms, moulding to 780 ms, the drips to 1200 ms (at the scale's base)
  GATHER_MS: 280,
  MOULD_MS: 780,
  SEAL_MS: 1200,
  FADE_MS: 600,
  SCALE_AT_MS: 7180,
  SCALE_MIN: 0.75,
  SCALE_MAX: 1.25,
  STEP_GOAL_MS: 333,
  STEP_FLOOR_MS: 180,
  GROW_MAX_MS: 1000,
  // the film eases to its stop over this much screen time, and moves again from rest to its own speed over RESUME_MS
  EASE_IN_MS: 500,
  RESUME_MS: 250,
  // without the film: the rest after the last line (Y-28), the seal forming as the last line's brush ends (Y-31)
  REST_MS: 400,
  // the title's dots: one more dot about every two fifths of a second
  DOTS_MS: 400,
});

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** The scale of the seal's moment and the fade, read on the screen less Y-36's quarter second. */
function scaleOf(coreMs, F = FORGING) {
  return clamp(coreMs / F.SCALE_AT_MS, F.SCALE_MIN, F.SCALE_MAX);
}

/** The time the lines share on a screen whose length less the quarter second is `coreMs`. */
function linesOf(coreMs, F = FORGING) {
  const k = scaleOf(coreMs, F);
  return coreMs - (F.LAST_MS - F.QUARTER_MS) - F.LIFT_MS - F.FULL_VIEW_MS - (F.SEAL_MS + F.FADE_MS) * k;
}

/** The screen (less the quarter second) at which the lines share exactly `linesMs`: linesOf is increasing, so halve. */
function coreFor(linesMs, F = FORGING) {
  let lo = 0, hi = 60000;
  for (let i = 0; i < 80; i += 1) {
    const mid = (lo + hi) / 2;
    if (linesOf(mid, F) < linesMs) lo = mid; else hi = mid;
  }
  return hi;
}

/**
 * forgingPlan({ windowMs, count, film }) -> the screen's moments, in ms from its opening.
 *   total      the settlement opens
 *   step       one line's brush; line i is brushed over [i * step, (i + 1) * step)
 *   linesEnd   the last line's brush ends
 *   seal       { start, gather, mould, end }: the glob gathers to `gather`, moulds to `mould`, the drips run to `end`
 *   stop       the full view ends and the film stops on arrival (film only)
 *   fadeEnd    the paper is gone and the film moves again (film only)
 *   liftEnd    the wash is gone (film only)
 *   scale      the seal's and the fade's scale
 */
export function forgingPlan({ windowMs, count, film }, F = FORGING) {
  const n = Math.max(1, Math.floor(count) || 1);
  const w = Math.max(0, Number(windowMs) || 0);
  if (!film) {
    const total = w + F.FULL_VIEW_MS;
    // never past the room the rest and the 0.8 s leave: the drips are run before the settlement opens
    const k = Math.min(1, scaleOf(total, F));
    const linesEnd = Math.max(0, w - F.REST_MS);
    const sealMs = F.SEAL_MS * k;
    return Object.freeze({
      film: false, total, step: linesEnd / n, linesEnd, scale: k,
      seal: Object.freeze({ start: linesEnd, gather: linesEnd + F.GATHER_MS * k, mould: linesEnd + F.MOULD_MS * k, end: linesEnd + sealMs }),
      stop: null, fadeEnd: null, liftEnd: null,
    });
  }
  const base = w + F.FULL_VIEW_MS;
  let core = base;
  if (linesOf(base, F) / n < F.STEP_GOAL_MS) {
    const goal = coreFor(F.STEP_GOAL_MS * n, F);
    if (goal - base <= F.GROW_MAX_MS) core = goal;
    else {
      core = base + F.GROW_MAX_MS;
      if (linesOf(core, F) / n < F.STEP_FLOOR_MS) core = coreFor(F.STEP_FLOOR_MS * n, F);
    }
  }
  const k = scaleOf(core, F);
  const linesEnd = linesOf(core, F);
  const sealEnd = linesEnd + F.SEAL_MS * k;
  const stop = sealEnd + F.FULL_VIEW_MS;
  const fadeEnd = stop + F.FADE_MS * k;
  const liftEnd = fadeEnd + F.LIFT_MS;
  return Object.freeze({
    film: true, total: liftEnd + F.LAST_MS, step: linesEnd / n, linesEnd, scale: k,
    seal: Object.freeze({ start: linesEnd, gather: linesEnd + F.GATHER_MS * k, mould: linesEnd + F.MOULD_MS * k, end: sealEnd }),
    stop, fadeEnd, liftEnd,
  });
}

/** The brush's easing, cubic-bezier(.37, 0, .63, 1): a gentle start and a gentle finish (Y-26). */
export function brushEase(x) {
  const t0 = clamp(x, 0, 1);
  const x1 = 0.37, x2 = 0.63;
  const bx = (t) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  // y1 = 0, y2 = 1
  const by = (t) => 3 * (1 - t) * t * t + t * t * t;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i += 1) {
    const mid = (lo + hi) / 2;
    if (bx(mid) < t0) lo = mid; else hi = mid;
  }
  return by((lo + hi) / 2);
}

/** Easing in and out for the paper's fade and the wash's lift (a symmetric curve: half way at half time). */
export const easeInOut = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

/**
 * The brush of line `i` at time `t`: 0 before its step, 1 after, eased between. ONE NUMBER drives both the ink's mask
 * and the words' colour. Under reduced motion the blot stands whole as its step is reached.
 */
export function brushAt(plan, i, t, reduced = false) {
  const start = i * plan.step;
  if (t < start) return 0;
  if (reduced) return 1;
  if (!(plan.step > 0)) return 1;
  return brushEase((t - start) / plan.step);
}

/** The step under way at time `t` (the count once all are brushed). */
export function stepAt(plan, t, count) {
  if (!(plan.step > 0)) return count;
  return Math.min(count, Math.max(0, Math.floor(t / plan.step)));
}

/** The paper's opacity: whole until the film stops, fading out to nothing by fadeEnd (film only). */
export function paperAt(plan, t) {
  if (!plan.film) return 1;
  if (t <= plan.stop) return 1;
  return 1 - easeInOut((t - plan.stop) / (plan.fadeEnd - plan.stop));
}

/** The wash's strength over the film, 1 (whole) to 0 (gone): lifting from fadeEnd to liftEnd (film only). */
export function washAt(plan, t) {
  if (!plan.film) return 1;
  if (t <= plan.fadeEnd) return 1;
  return 1 - easeInOut((t - plan.fadeEnd) / (plan.liftEnd - plan.fadeEnd));
}

/**
 * The film's place, in seconds of the film, at screen time `t` (film only): one steady glide from the opening, easing
 * to a stop at the arrival over EASE_IN_MS before `stop`; held while the paper fades; then from rest to its own speed
 * over RESUME_MS, and at its own speed to the end.
 */
export function filmAt(plan, t, F = FORGING) {
  if (!plan.film) return 0;
  const A = F.ARRIVAL_S;
  const e = Math.min(F.EASE_IN_MS, plan.stop);
  const v = A / (plan.stop - e / 2); // film seconds per screen ms in the glide
  let s;
  if (t <= 0) s = 0;
  else if (t <= plan.stop - e) s = v * t;
  else if (t <= plan.stop) { const r = plan.stop - t; s = A - (v * r * r) / (2 * e); }
  else if (t <= plan.fadeEnd) s = A;
  else {
    const u = t - plan.fadeEnd;
    const own = 1 / 1000; // its own speed, film seconds per screen ms
    s = u <= F.RESUME_MS ? A + (own * u * u) / (2 * F.RESUME_MS) : A + (own * F.RESUME_MS) / 2 + own * (u - F.RESUME_MS);
  }
  return Math.min(s, F.FILM_S);
}

/** The film's progress handed to the overlay, 0..1 of the shipped film. */
export const filmProgressAt = (plan, t, F = FORGING) => filmAt(plan, t, F) / F.FILM_S;

/**
 * The seal at time `t`: { phase, p } with phase 'none' | 'gather' | 'mould' | 'drip' | 'formed' and p its share
 * (0..1) of that phase. Under reduced motion it stands formed at once as its moment begins.
 */
export function sealAt(plan, t, reduced = false) {
  const s = plan.seal;
  if (t < s.start) return { phase: 'none', p: 0 };
  if (reduced || t >= s.end) return { phase: 'formed', p: 1 };
  if (t < s.gather) return { phase: 'gather', p: (t - s.start) / (s.gather - s.start) };
  if (t < s.mould) return { phase: 'mould', p: (t - s.gather) / (s.mould - s.gather) };
  return { phase: 'drip', p: (t - s.mould) / (s.end - s.mould) };
}

/** The title's dots at time `t`: 1, 2 or 3; 3 standing still under reduced motion. */
export function dotsAt(t, reduced = false, F = FORGING) {
  if (reduced) return 3;
  return (Math.floor(Math.max(0, t) / F.DOTS_MS) % 3) + 1;
}
