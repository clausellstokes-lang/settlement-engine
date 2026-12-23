/**
 * lib/blotReach.js: THE AREA THAT TURNS BLACK IS THE AREA THAT REACTS (BLOT EACH 1, (B1); the owner's words of 2026-12-19:
 * "I don't want to always have to land my mouse on the words exactly before it turns black indicating it's a button but in
 * the reasonable area around it"; the twenty-third chair's Z-14 point 3 (f)).
 *
 * Asked for by the shared Button's module beside the late sheet (styles/blot.css), never on the first paint's path. For each
 * control the late sheet names it sizes a HIT LAYER (the control's own ::after, styles/blot.css) to the patch the sheet paints
 * behind it (its ::before), so the pointer wakes the control anywhere the black can show:
 *   - TWO NEIGHBOURS' AREAS NEVER OVERLAP: where an area would reach into another control's area (or onto another control that
 *     takes a press), the line halfway between their boxes divides them, and each side stops there.
 *   - NO BOX MOVES: the layer is absolutely placed, takes no room and changes no layout; only custom properties
 *     (`--blot-hit-t`, `-r`, `-b`, `-l`, in px from the control's padding box) and one attribute (`data-blot-hit`) are written.
 *   - A BOX THAT CLIPS (a scrolling row, a rail) takes every press past its edge: an area stops at it.
 *   - AT A PHONE'S WIDTH (where nothing hovers) a finger's area is at least 44 by 44 px wherever the neighbours leave the room.
 *
 * THE FAINT BLOT'S ROOM (the owner, 2026-12-23): for a choice that was dealt a faint blot (lib/blotDeal.js) the same measuring
 * says how far past the box its image may lie at each side (`--blot-faint-t`, `-r`, `-b`, `-l`): 7 px (more at a side
 * where the words have no room of their own), less where a neighbour or a clipping edge stands near, so that two rims never cross and none is cut off. It is paint alone: the area that takes a press is
 * the hit layer's, above, and does not know of it.
 * Re-measured on a frame after the page changes (a mutation, a resize, the fonts); a value is written only when it changes.
 */
import { FAINT } from './blotRecipe.js';

/** The controls the late sheet names (styles/blot.css): a blot, a press drawn as words, a line of the bookmark, a section
 *  link, a tab and a sub tab, a verb (not inside a sentence, not a fold's toggle, which keeps its mark), a station of the
 *  gauge, a tab of the kit. */
export const KINDS = [
  '.sf-blot', '.sg .sg-btn--main', '.sg .sg-btn--plain', '.sf-btn[data-sf-words]', '.lk-act > .lk-act__press',
  '.lk-dr .lk-sl-list a[href]', '.lk-tabs__sub', '.lk-tabs__group', '.lk-verb:not(p *):not(.lk-edit-toggle--fold *)',
  '.sf-gauge-station', '.lk-edit-tab',
].join(', ');
/** Everything else a press can land on: an area never reaches onto one of these past the halfway line. */
const PRESSABLE = 'button, a[href], input, select, textarea, summary, label, [role="tab"], [role="button"], [tabindex]:not([tabindex="-1"])';
const FINGER = 44;
/** How far the faint blot's LINE may lie past the box; its image lies `FAINT.inset` further, for the line stays inside that. */
const LINE = 5;
/** The room a word needs inside the line at its sides: a control with less padding (a filter whose box ends at its words) has its line that much further out. */
const BREATH = 8;
const SIDES = ['t', 'r', 'b', 'l'];

const px = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };

/** The reach of a control's patch past its border box, side by side (0 where it paints none). */
function patchReach(el, cs) {
  const b = getComputedStyle(el, '::before');
  if (b.content === 'none' || b.content === 'normal' || b.position !== 'absolute') return { t: 0, r: 0, b: 0, l: 0 };
  return {
    t: Math.max(0, -px(b.top) - px(cs.borderTopWidth)), r: Math.max(0, -px(b.right) - px(cs.borderRightWidth)),
    b: Math.max(0, -px(b.bottom) - px(cs.borderBottomWidth)), l: Math.max(0, -px(b.left) - px(cs.borderLeftWidth)),
  };
}

/** Whether a control may show its faint blot: not one that draws a line of its own (the blot stands in the border's place), nor a
 *  dimmed one, which says it does not fit. */
const bare = (cs) => !(parseFloat(cs.opacity) < 1) && !['Top', 'Right', 'Bottom', 'Left'].some((s) => px(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none' && !/^(transparent|rgba\(.*, 0\))$/.test(cs[`border${s}Color`]));

const grown = (r, d) => ({ left: r.left - d.l, right: r.right + d.r, top: r.top - d.t, bottom: r.bottom + d.b });
const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * The areas, as pure geometry (exported for its unit case): each control's wanted reach cut where it meets another area or
 * another pressable box, at the halfway line between the two boxes (0 where the boxes touch or overlap), along the axis on
 * which the boxes stand apart (the wider gap where they stand apart on both).
 * @param {{rect: DOMRectReadOnly|{left:number,right:number,top:number,bottom:number}, want: {t:number,r:number,b:number,l:number}}[]} controls
 * @param {{left:number,right:number,top:number,bottom:number}[]} others  pressable boxes that are not controls
 */
export function areas(controls, others) {
  const out = controls.map((c) => ({ ...c.want }));
  const cut = (i, rect, otherRect, otherWant) => {
    const d = out[i];
    if (!meets(grown(rect, d), grown(otherRect, otherWant))) return;
    const gx = Math.max(otherRect.left - rect.right, rect.left - otherRect.right);
    const gy = Math.max(otherRect.top - rect.bottom, rect.top - otherRect.bottom);
    const half = (g) => Math.max(0, g / 2);
    const mid = (r, a, b) => (r[a] + r[b]) / 2;
    if (gx >= gy) { if (mid(otherRect, 'left', 'right') > mid(rect, 'left', 'right')) d.r = Math.min(d.r, half(gx)); else d.l = Math.min(d.l, half(gx)); }
    else if (mid(otherRect, 'top', 'bottom') > mid(rect, 'top', 'bottom')) d.b = Math.min(d.b, half(gy)); else d.t = Math.min(d.t, half(gy));
  };
  const none = { t: 0, r: 0, b: 0, l: 0 };
  for (let i = 0; i < controls.length; i++) {
    for (let j = 0; j < controls.length; j++) if (j !== i) cut(i, controls[i].rect, controls[j].rect, controls[j].want);
    for (const o of others) cut(i, controls[i].rect, o, none);
  }
  return out;
}

const visible = (r) => r.width > 0 && r.height > 0;

function measure() {
  const phone = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;
  const els = /** @type {HTMLElement[]} */ ([...document.querySelectorAll(KINDS)]);
  const set = new Set(/** @type {Element[]} */ (els));
  const controls = [];
  const kept = [];
  for (const el of els) {
    const rect = el.getBoundingClientRect();
    if (!visible(rect)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.pointerEvents === 'none') continue;
    const want = patchReach(el, cs);
    const line = el.style.getPropertyValue('--blot-own-faint') && bare(cs) ? { t: LINE, r: LINE + Math.max(0, BREATH - px(cs.paddingRight)), b: LINE, l: LINE + Math.max(0, BREATH - px(cs.paddingLeft)) } : null;
    if (phone) {
      const w = rect.width + want.l + want.r; const h = rect.height + want.t + want.b;
      if (w < FINGER) { const add = (FINGER - w) / 2; want.l += add; want.r += add; }
      if (h < FINGER) { const add = (FINGER - h) / 2; want.t += add; want.b += add; }
    }
    // a box that clips (its overflow not visible) takes every press past its edge: the area stops at it
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const ac = getComputedStyle(a);
      if (ac.overflowX === 'visible' && ac.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      if (ac.overflowX !== 'visible') { want.l = Math.max(0, Math.min(want.l, rect.left - q.left)); want.r = Math.max(0, Math.min(want.r, q.right - rect.right)); }
      if (ac.overflowY !== 'visible') { want.t = Math.max(0, Math.min(want.t, rect.top - q.top)); want.b = Math.max(0, Math.min(want.b, q.bottom - rect.bottom)); }
      if (line) { // by the box's whole content, so that a row does not change its look with its scroll
        const left = q.left - a.scrollLeft, top = q.top - a.scrollTop;
        if (ac.overflowX !== 'visible') { line.l = Math.max(0, Math.min(line.l, rect.left - left)); line.r = Math.max(0, Math.min(line.r, left + a.scrollWidth - rect.right)); }
        if (ac.overflowY !== 'visible') { line.t = Math.max(0, Math.min(line.t, rect.top - top)); line.b = Math.max(0, Math.min(line.b, top + a.scrollHeight - rect.bottom)); }
      }
    }
    if (line && el.classList.contains('lk-tabs__group')) line.b = -FAINT.inset; // a main tab's foot is the row's rule: nothing under it
    controls.push({ rect, want, cs, line });
    kept.push(el);
  }
  // the pressable boxes near a control (a nested press is part of its control and never cuts it)
  const others = [];
  const reach = FINGER;
  const near = (r) => controls.some((c) => r.left < c.rect.right + reach && c.rect.left - reach < r.right && r.top < c.rect.bottom + reach && c.rect.top - reach < r.bottom);
  for (const o of document.querySelectorAll(PRESSABLE)) {
    if (set.has(o)) continue;
    if (kept.some((el) => el.contains(o) || o.contains(el))) continue;
    const r = o.getBoundingClientRect();
    if (visible(r) && near(r)) others.push(r);
  }
  const got = areas(controls, others);
  for (let i = 0; i < kept.length; i++) {
    const el = kept[i]; const cs = controls[i].cs; const d = got[i];
    const border = { t: px(cs.borderTopWidth), r: px(cs.borderRightWidth), b: px(cs.borderBottomWidth), l: px(cs.borderLeftWidth) };
    for (const s of SIDES) {
      const v = `${Math.round((d[s] + border[s]) * 10) / 10}px`;
      if (el.style.getPropertyValue(`--blot-hit-${s}`) !== v) el.style.setProperty(`--blot-hit-${s}`, v);
    }
    if (!el.hasAttribute('data-blot-hit')) el.setAttribute('data-blot-hit', '');
  }
  // the faint blots' room: the line between two neighbours is the hit layers' own, halfway; one that may not show has none
  kept.forEach((el, i) => { if (!controls[i].line && el.style.getPropertyValue('--blot-faint-t')) for (const s of SIDES) el.style.removeProperty(`--blot-faint-${s}`); });
  const faint = kept.map((el, i) => ({ el, rect: controls[i].rect, want: controls[i].line })).filter((c) => c.want);
  if (!faint.length) return;
  const room = areas(faint, [...others, ...controls.filter((c) => !c.line).map((c) => c.rect)]);
  faint.forEach(({ el }, i) => {
    for (const s of SIDES) {
      const v = `${Math.round((room[i][s] + FAINT.inset) * 10) / 10}px`;
      if (el.style.getPropertyValue(`--blot-faint-${s}`) !== v) el.style.setProperty(`--blot-faint-${s}`, v);
    }
  });
}

let queued = false;
/** Measures once, on the next frame. */
export function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; measure(); });
}

let started = false;
/** Starts the measuring once per page: now, on every change of the page's tree or of a control's state, on a resize and when
 *  the fonts settle. */
export function start() {
  if (started || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  started = true;
  new MutationObserver(schedule).observe(document.body, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ['class', 'hidden', 'disabled', 'open', 'aria-pressed', 'aria-checked', 'aria-selected', 'aria-current', 'aria-expanded', 'aria-disabled'],
  });
  addEventListener('resize', schedule, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule, () => {});
  // the late sheet may land after this module: measure again once a sheet added to the head has loaded
  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n instanceof HTMLLinkElement) n.addEventListener('load', schedule, { once: true });
    schedule();
  }).observe(document.head, { childList: true });
  schedule();
  setTimeout(schedule, 1000);
}
