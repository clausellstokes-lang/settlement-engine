/**
 * lib/topPicture.js: THE PICTURE BEHIND SHOWS AT THE TOP OF A PAGE (the owner's order of 2026-12-23: "you have to scroll up
 * at the top of a page and it snaps back, rather than all the way at the bottom").
 *
 * On a page that stands on the painting (`.page-wash`) a person at scroll 0 who goes on scrolling up, or pulls down with a
 * finger, slides the page's sheet down, slowly at first and then ever faster, each turn of the wheel by the same factor further
 * than the one before; in step the painting loses its veil. At the end of the pull the sheet has left the window whole, with the
 * dossier's bookmark beside it, and the picture stands clear and whole (the owner's order of 2026-12-25: "an exponential rate
 * until the picture is fully realized"). When they stop, the sheet glides back to where it stood. The header and the footer do not
 * move.
 *
 * A SCROLL UP THAT ARRIVES AT THE TOP STOPS THERE (the owner's order of 2026-12-25: "it would then take a reasonable pause at the top
 * and only continue scrolling to the image in the background after that pause if there is continous scrolling"). Whoever was going to
 * the top of the page is there; the picture is for whoever goes on. So the page stands still for the pause, and only a hand still
 * turning after it begins the slide, from nothing: a flick that is only dying away begins none, and a finger counts from where it is
 * when the pause is over. A page that has stood at its top for that long follows at once.
 *
 * A FLICK'S LAST TURNS HOLD THE PICTURE HALF AS LONG AS THEY GO ON (the owner's order of 2026-12-25: "how long it stays with the
 * background picture before it snaps back. that should be cut in half"). A trackpad goes on turning for a second or two after the hand
 * has left it, each turn weaker than the last; the picture used to stay until the very last one.
 *
 * NOTHING IS EVER PREVENTED: every listener is passive, so the browser's own pull to refresh, its scrolling and its zoom
 * are as they were. THE CLEAR PICTURE is a layer of its own (`.wash-clear`, styles/siteWash.css: the ground's painting
 * without the veil), made at the first pull and laid under the sheet; only its opacity and the sheet's `translate` change,
 * so a frame costs no layout. At rest the layer is out of the page and the sheet carries no style of this file.
 *
 * Loaded by the lazy cluster components/FloatingAffordances.jsx, with styles/topPicture.css, never by the first paint.
 * @enforced-by tests/lib/topPicture.test.js, e2e/top-picture.spec.js
 */

/** How fast the slide grows: over the whole pull its pace rises e to this power. */
const RATE = 3.5;
/** The pull that takes the sheet out of the window, as a part of the window's height: by the wheel, and by a finger, which has less room. */
const WHOLE = { wheel: 1.2, finger: 0.5 };
/** At a phone's width: how much taller than the window the picture is drawn (its dissolving foot ends below the window), and its shape. */
const PHONE_TALL = 1.15;
const SHAPE = 16 / 9;
/** No wheel for this long: the person has stopped. */
const QUIET_MS = 160;
/** How long a page that has just been scrolled to its top stands there before it goes on: long enough to see it and to stop. */
export const PAUSE_MS = 700;
/** A hand goes on where its last turns, over this long, come to about what the ones before them came to. A flick dies away faster. */
const DYING_MS = 150;
const STEADY = 0.9;
/** How weak a flick's turns are, over that long, when half their time is gone: they fade at an even rate, so that is about this many
    times the root of their strongest. A wheel's notches and a hand that goes on never come so low; what was never stronger than FLICK
    is a slow hand. */
const HALF_GONE = 3;
const FLICK = 30;
const BACK_MS = 380;
/** The sheet is where the hand has it by the time the hand's next word is due (after the last pause again, and a little), so a
    wheel's notches and Android's touch moves (one in 200 ms once its own gesture runs) make one even slide, not steps. */
const SOONEST_MS = 24;
const LATEST_MS = { wheel: 110, finger: 220 };
/** A finger that has moved less than this has not chosen a way yet. */
const SLOP = 10;

/** THE LAW OF THE SLIDE: the sheet's offset for a pull of `pull` px, where a pull of `whole` px takes it all its way, `d` px. */
export const slideFor = (pull, d, whole) => (pull > 0 && d > 0 ? (d * Math.expm1(RATE * Math.min(1, pull / whole))) / Math.expm1(RATE) : 0);
/** Its inverse: the pull that holds the sheet at `offset`, so a new pull goes on from where the sheet is. */
export const pullFor = (offset, d, whole) => (offset > 0 && d > 0 ? (whole * Math.log1p(Math.min(1, offset / d) * Math.expm1(RATE))) / RATE : 0);
/** How clear the picture is (0 to 1) at an offset: wholly clear when the sheet is gone. */
export const clearFor = (offset, d) => (d > 0 ? Math.min(1, Math.max(0, offset / d)) : 0);

const OPEN = 'dialog[open],[role="dialog"],[role="alertdialog"],[aria-modal="true"],[role="menu"]';
const shown = (/** @type {Element} */ e) => !e.closest('[hidden]') && (e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : true);
const ground = () => /** @type {HTMLElement|null} */ (document.querySelector('.parchment-bg.page-wash'));

/** Whether something from `target` up lies fixed over the page (a Gallery settlement's own picture lies under it), or keeps the finger. */
function covered(/** @type {Element|null} */ target, /** @type {Element} */ wash) {
  for (let e = target; e && e !== wash; e = e.parentElement) {
    const s = getComputedStyle(e);
    if ((s.position === 'fixed' && !e.matches('.gv-ground')) || s.touchAction === 'none' || s.touchAction === 'pan-x') return true;
  }
  return false;
}

/** Whether a list, a text field or a map under the pointer can itself still go up; a number field in use counts with the wheel. */
export function innerCanGoUp(/** @type {Element|null} */ target) {
  if (target?.matches('input[type="number"]:focus')) return true;
  for (let e = target; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    if (e.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return true;
  }
  return false;
}

/** Whether a pull that begins over `target` may move the page at all. */
export function mayPull(/** @type {Element|null} */ target) {
  const wash = ground();
  if (!wash || !target || !wash.contains(target)) return false;
  if (window.scrollY > 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if ((window.visualViewport?.scale || 1) > 1.01) return false; // pinched larger: the finger moves the view about
  if ([...document.querySelectorAll(OPEN)].some(shown)) return false;
  // a layer over the whole page (an editing session, the forging) counts wherever the pointer is
  const middle = document.elementFromPoint?.(innerWidth / 2, innerHeight / 2);
  return !covered(target, wash) && !(middle && wash.contains(middle) && covered(middle, wash));
}

/**
 * The parts that move on the page as it stands: the sheet, and the clear layer in its place under it. A Gallery
 * settlement's page keeps its own picture inside main (`.gv-ground`, pinned to the window): there the page's body slides
 * and the clear layer is that picture's own copy.
 */
function partsOf(/** @type {HTMLElement} */ wash) {
  const main = /** @type {HTMLElement|null} */ (wash.querySelector(':scope > main'));
  if (!main) return null;
  const own = /** @type {HTMLElement|null} */ (main.querySelector('.gv-ground'));
  const sheet = own ? /** @type {HTMLElement|null} */ (own.nextElementSibling) : main;
  if (!sheet) return null;
  const clear = own ? /** @type {HTMLElement} */ (own.cloneNode(false)) : document.createElement('div');
  clear.classList.add('wash-clear');
  clear.setAttribute('aria-hidden', 'true');
  clear.style.opacity = '0';
  const least = innerWidth <= 600 ? fillPhone(clear, own || wash) : 0;
  wash.setAttribute('data-top-pull', ''); // before the layer goes in: it is wider than a phone's screen, and is cut there
  sheet.before(clear);
  sheet.style.willChange = 'translate';
  return { wash, sheet, clear, least };
}

/**
 * AT A PHONE'S WIDTH the painting lies whole across the page's head alone (styles/siteWash.css). The clear layer is that painting at
 * the size that fills the window, laid so that at the scale returned here it covers the one at the head exactly: as the sheet goes
 * down it grows to its own size, its foot always under the sheet's head.
 */
function fillPhone(/** @type {HTMLElement} */ clear, /** @type {HTMLElement} */ ground) {
  const wide = innerWidth;
  const h = innerHeight * PHONE_TALL;
  const w = Math.max(wide, h * SHAPE);
  const x = parseFloat(getComputedStyle(ground).backgroundPosition.split(',').pop() || '');
  const side = Number.isFinite(x) ? x : 50;
  Object.assign(clear.style, { left: `${(-(w - wide) * side) / 100}px`, width: `${w}px`, height: `${h}px`, transformOrigin: `${side}% 0` });
  return wide / w;
}

/** Listen, for the life of the app. Returns the way to stop. */
export function startTopPicture() {
  /** @type {ReturnType<typeof partsOf>} */ let parts = null;
  let d = 0; let whole = 1;
  let pull = 0; let drawn = 0; let offset = 0; // the hand's pull, the part of it the page has followed, and where that has the sheet
  let held = false;                 // the hand is still pulling
  let heard = 0; let due = 0;       // the hand's last word, and when its next one is due
  let innerUntil = 0;
  let atTop = scrollY <= 0; let arrived = -Infinity; // whether the page stands at its top, and since when
  /** @type {[number, number][]} */ let turns = [];   // the wheel's last turns up: when, and how far
  let strongest = 0; let out = false;                 // their strongest since they began, or since the sheet went out of the window
  let from = 0; let backAt = 0;     // the glide back
  let frame = 0; let before = 0;
  /** @type {{ x: number, y: number, on: boolean, base: number }|null} */ let finger = null;

  const draw = () => {
    if (!parts) return;
    const clear = clearFor(offset, d);
    // on whole pixels of the screen: a fraction of one drew hairlines at the seams of the papers and of the dark band
    const r = window.devicePixelRatio || 1;
    parts.sheet.style.translate = `0 ${+(Math.round(offset * r) / r).toFixed(4)}px`;
    if (!parts.least) { parts.clear.style.opacity = clear.toFixed(3); return; }
    // the phone's layer covers the painting at the head from the first pixels on, under the same veil, which then lifts
    parts.clear.style.opacity = Math.min(1, offset / 16).toFixed(3);
    parts.clear.style.scale = Math.min(1, parts.least + clear).toFixed(4);
    parts.clear.style.setProperty('--wash-lifted', clear.toFixed(3));
  };
  const rest = () => {
    cancelAnimationFrame(frame);
    if (parts) {
      parts.clear.remove();
      parts.wash.removeAttribute('data-top-pull');
      for (const p of ['translate', 'will-change']) parts.sheet.style.removeProperty(p);
    }
    parts = null; frame = 0; pull = 0; drawn = 0; offset = 0; held = false; out = false;
  };
  const hear = (/** @type {number} */ latest) => {
    const now = performance.now();
    due = now + Math.min(latest, Math.max(SOONEST_MS, (now - heard) * 1.1));
    heard = now;
  };
  const letGo = () => { if (held) { held = false; from = offset; backAt = performance.now(); } };
  const step = (/** @type {number} */ now) => {
    if (!parts || !parts.sheet.isConnected) { rest(); return; }
    if (held) {
      // a page held up by other work still answers: the hand is followed first, then let go
      const dt = Math.min(50, Math.max(1, now - before));
      drawn += (pull - drawn) * Math.min(0.6, dt / (Math.max(0, due - now) + dt));
      offset = slideFor(drawn, d, whole);
      if (!out && drawn > 0.98 * whole) { out = true; strongest = 0; } // the picture's stay is counted from here
      if (!finger && now - heard > QUIET_MS) letGo();
    } else {
      const t = Math.min(1, Math.max(0, (now - backAt) / BACK_MS));
      offset = from * (1 - t) ** 3;
      if (t === 1 || offset < 0.05) { rest(); return; }
    }
    before = now;
    draw();
    frame = requestAnimationFrame(step);
  };
  /** Take hold of the sheet where it is. False where the page has nothing to slide. */
  const take = (/** @type {'wheel' | 'finger'} */ by) => {
    if (!parts) {
      const wash = ground();
      parts = wash && partsOf(wash);
      if (!parts) return false;
      d = innerHeight; // the whole window: nothing of the sheet is left in it at the end
      before = performance.now();
      frame = requestAnimationFrame(step);
    }
    if (!held || whole !== d * WHOLE[by]) {
      whole = d * WHOLE[by];
      pull = pullFor(offset, d, whole); drawn = pull;
    }
    held = true;
    return true;
  };

  /** Where the page stands. Read at each turn and move too: the first one after an arrival can come before the scroll's own word. */
  const onScroll = () => {
    if (scrollY > 0) { atTop = false; return; }
    if (!atTop) { atTop = true; arrived = performance.now(); }
  };
  /** Whether the page has only just come to its top. */
  const pausing = () => performance.now() - arrived < PAUSE_MS;
  /** This turn beside the ones before it: whether it is a hand's that goes on, and whether half of a flick is gone. */
  const read = (/** @type {number} */ now, /** @type {number} */ far) => {
    if (now - (turns.at(-1)?.[0] ?? -Infinity) > QUIET_MS) strongest = 0; // a new hand
    turns = [...turns.filter(([at]) => now - at < 2 * DYING_MS), [now, far]];
    const sum = (/** @type {boolean} */ late) => turns.reduce((all, [at, by]) => (now - at < DYING_MS === late ? all + by : all), 0);
    const late = sum(true);
    strongest = Math.max(strongest, late);
    return { goesOn: late >= STEADY * sum(false), halfGone: strongest > FLICK && late < HALF_GONE * Math.sqrt(strongest) };
  };

  const onWheel = (/** @type {WheelEvent} */ e) => {
    if (e.deltaY > 0 && held && !finger) letGo();
    if (e.defaultPrevented || e.deltaY >= 0 || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || finger) return;
    const now = performance.now();
    const far = -e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    const { goesOn, halfGone } = read(now, far);
    onScroll();
    if (scrollY > 0) return;
    const target = /** @type {Element|null} */ (e.target);
    if (!parts) {
      if (pausing() || !goesOn) return;
      // a list that was going up under this same turn of the wheel keeps the rest of it
      if (innerCanGoUp(target)) innerUntil = now + QUIET_MS;
      if (now < innerUntil) { innerUntil = now + QUIET_MS; return; }
      if (!mayPull(target)) return;
    } else if (halfGone) { letGo(); return; }
    if (!take('wheel')) return;
    hear(LATEST_MS.wheel);
    pull = Math.min(whole, pull + far);
  };

  const onStart = (/** @type {TouchEvent} */ e) => {
    if (e.touches.length !== 1 || scrollY > 0) { onEnd(); return; }
    const t = e.touches[0];
    finger = { x: t.clientX, y: t.clientY, on: false, base: 0 };
  };
  const onMove = (/** @type {TouchEvent} */ e) => {
    if (!finger) return;
    onScroll();
    const t = e.touches[0];
    const dy = t.clientY - finger.y;
    hear(LATEST_MS.finger);
    if (e.defaultPrevented || e.touches.length !== 1 || scrollY > 0) { onEnd(); return; }
    if (!finger.on) {
      if (!parts && pausing()) { finger.x = t.clientX; finger.y = t.clientY; return; }
      const dx = Math.abs(t.clientX - finger.x);
      if (Math.max(Math.abs(dy), dx) < SLOP) return;
      const target = /** @type {Element|null} */ (e.target);
      if (dy <= dx || innerCanGoUp(target) || !mayPull(target) || !take('finger')) { finger = null; return; }
      finger.on = true; finger.base = pull;
    }
    pull = Math.max(0, finger.base + dy - SLOP);
  };
  const onEnd = () => { const was = finger?.on; finger = null; if (was) letGo(); };

  const passive = { passive: true };
  /** @type {[string, (e: any) => void][]} */
  const all = [['wheel', onWheel], ['touchstart', onStart], ['touchmove', onMove], ['touchend', onEnd], ['touchcancel', onEnd], ['scroll', onScroll], ['beforeprint', rest]];
  for (const [name, fn] of all) addEventListener(name, fn, passive);
  return () => { for (const [name, fn] of all) removeEventListener(name, fn); rest(); };
}
