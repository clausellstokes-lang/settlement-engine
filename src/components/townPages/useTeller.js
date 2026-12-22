import { useEffect, useState } from 'react';

/**
 * townPages/useTeller.js: WHICH NAME OF AN ADDING PAGE IS EXPLAINED (LISTS 1; the owner's word of 05:08 UTC on 2026-12-22, "when not
 * hovering over an option ... anything above what changed dissapears and shoots to the top").
 *
 * THE RULE: a name is explained only while the mouse is on it or the keyboard stands on it. When every name has been left for a quarter
 * of a second, none is; from one name to the next inside that time the explanation changes at once and nothing goes away between.
 * The focus a press of the mouse leaves behind is not the keyboard's, and holds nothing. Where a finger (or a pen) points, a tap on a
 * name explains it and a tap anywhere else takes it away; a swipe does neither.
 *
 * Said by the names, heard by the explanation alone, so a move of the mouse draws none of the page's hundreds of names again.
 */

/** How long after the last name is left its explanation still stands, in milliseconds. */
export const LEFT_WAIT = 250;
/** How far a finger may slide and still have tapped, in px. */
const TAP_REACH = 10;
const nameUnder = (el) => /** @type {Element | null} */ (el)?.closest?.('[data-town-choice]')?.getAttribute('data-town-choice') ?? null;
const byMouse = (e) => e.pointerType !== 'touch' && e.pointerType !== 'pen';

function makeTeller() {
  /** @type {string | null} the name explained */
  let key = null;
  /** the name the mouse is on, the name the keyboard stands on, the name last tapped */
  const at = { mouse: /** @type {string | null} */ (null), keys: /** @type {string | null} */ (null), tap: /** @type {string | null} */ (null) };
  let keysLast = true; // was the last thing used the keyboard? (a focus that comes of a press is not its own)
  let tapLast = false;
  /** @type {{ id: number, x: number, y: number } | null} */
  let finger = null;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const hearers = new Set();
  const stop = () => { clearTimeout(timer); timer = undefined; };
  const show = (/** @type {string | null} */ next) => { stop(); if (next !== key) { key = next; for (const hear of hearers) hear(); } };
  let open = false; // a page that is gone starts no wait (its names go after it)
  const settle = () => { stop(); if (open) timer = setTimeout(() => show(at.mouse ?? at.keys ?? at.tap), LEFT_WAIT); };
  const stand = (/** @type {string} */ name) => { at.keys = name; at.tap = null; show(name); };

  const down = (/** @type {PointerEvent} */ e) => {
    keysLast = false;
    at.keys = null;
    tapLast = !byMouse(e);
    finger = tapLast ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  };
  const up = (/** @type {PointerEvent} */ e) => {
    const tapped = finger && finger.id === e.pointerId && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) <= TAP_REACH;
    finger = null;
    if (tapped && !nameUnder(e.target)) { at.tap = null; show(null); }
  };
  const cancel = () => { finger = null; };
  const keyDown = () => {
    keysLast = true;
    const name = nameUnder(document.activeElement);
    if (name !== null && at.keys !== name) stand(name);
  };

  return {
    /** What a name says; none of it ever changes, so a name is not drawn again for it. */
    says: {
      enter: (/** @type {any} */ e, /** @type {string} */ name) => { if (byMouse(e)) { at.mouse = name; at.tap = null; show(name); } },
      leave: (/** @type {any} */ e, /** @type {string} */ name) => { if (byMouse(e) && at.mouse === name) { at.mouse = null; settle(); } },
      focus: (/** @type {string} */ name) => { if (keysLast) stand(name); },
      blur: (/** @type {string} */ name) => { if (at.keys === name) { at.keys = null; settle(); } },
      press: (/** @type {string} */ name) => { if (tapLast) { at.tap = name; show(name); } },
      // a name that leaves the list (another size, a search) is left, though no pointer moved
      gone: (/** @type {string} */ name) => {
        if (key !== name && !Object.values(at).includes(name)) return;
        for (const by of /** @type {Array<keyof typeof at>} */ (Object.keys(at))) if (at[by] === name) at[by] = null;
        settle();
      },
    },
    hear: (/** @type {() => void} */ hear) => { hearers.add(hear); return () => { hearers.delete(hear); }; },
    told: () => key,
    /** Listens to the page while it stands; what it returns ends that, and the wait with it. */
    watch: () => {
      open = true;
      const heard = /** @type {const} */ ([['pointerdown', down], ['pointerup', up], ['pointercancel', cancel], ['keydown', keyDown]]);
      for (const [type, on] of heard) document.addEventListener(type, /** @type {any} */ (on), true);
      return () => { open = false; stop(); for (const [type, on] of heard) document.removeEventListener(type, /** @type {any} */ (on), true); };
    },
  };
}

/** The page's one teller, listening while the page stands. */
export function useTeller() {
  const [teller] = useState(makeTeller);
  useEffect(() => teller.watch(), [teller]);
  return teller;
}
