/**
 * e2e/support/formFaults.js: DOES A PAGE WITH A FORM STAND WHOLE? Runs in the page: `await page.evaluate(formFaults, '.sg-sheet')` (in a settlement
 * '.lk-page'). It reads every word, field and press of the paper as laid out, and returns:
 *   side:   how many px the document is wider than the window;
 *   past:   what reaches past the window's left or right edge;
 *   cut:    a field too narrow for what it holds (its value, its temporary text, the choice made), or words cut off with no mark of it;
 *   over:   two texts, fields or presses that lie over one another;
 *   read:   how many things were read, so that an empty page cannot pass.
 * Left out: what only a screen reader hears, what a scrolling list or column holds outside its own window, and a press that stands inside its own
 * field, in the room the field keeps for it (the die of a name, "Show" of a password).
 *
 * @param {string} paperSel the paper
 */
export function formFaults(paperSel) {
  const paper = document.querySelector(paperSel);
  const out = { side: document.documentElement.scrollWidth - window.innerWidth, past: [], cut: [], over: [], read: 0 };
  if (!paper) return out;
  const field = (e) => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName);
  const name = (e) => `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.placeholder || e.textContent || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const seen = (e) => {
    const c = getComputedStyle(e);
    if (c.visibility === 'hidden' || c.display === 'none') return false;
    for (let p = e; p; p = p.parentElement) if (+getComputedStyle(p).opacity < 0.05) return false;
    return true;
  };
  /** The scrolling box a thing stands in, inside the paper. */
  const scroller = (e) => {
    for (let p = e.parentElement; p && p !== paper.parentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (/auto|scroll/.test(`${c.overflowX} ${c.overflowY}`)) return p.getBoundingClientRect();
    }
    return null;
  };
  /** What holds a thing in view while the page scrolls: two layers may pass one another. */
  const held = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return p; return null; };
  const boxes = [];
  for (const e of paper.querySelectorAll('*')) {
    const texts = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!texts.length && !field(e) && e.tagName !== 'BUTTON') continue;
    if (e.closest('.sr-only, .sg-vh, option, svg')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || !seen(e)) continue;
    out.read += 1;
    const cs = getComputedStyle(e);
    const win = scroller(e);
    if (!win && (r.right > window.innerWidth + 1 || r.left < -1)) out.past.push(name(e));
    if (field(e) && !/^(checkbox|radio|range|file)$/.test(e.type)) {
      const pen = document.createElement('canvas').getContext('2d');
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const holds = e.tagName === 'SELECT' ? (e.selectedOptions[0]?.textContent ?? '') : (e.value || e.placeholder || '');
      const room = e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (e.tagName === 'TEXTAREA') { if (e.scrollHeight > e.clientHeight + 3 && !/auto|scroll/.test(cs.overflowY)) out.cut.push(name(e)); }
      else if (pen.measureText(holds.trim()).width > room + 1) out.cut.push(`${name(e)}: ${Math.round(pen.measureText(holds.trim()).width)} px in ${Math.round(room)}`);
    } else if (texts.length && /hidden|clip/.test(cs.overflowX) && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.cut.push(name(e));
    const rects = [];
    if (texts.length) for (const n of texts) { const g = document.createRange(); g.selectNodeContents(n); rects.push(...g.getClientRects()); } else rects.push(r);
    const layer = held(e);
    for (const q of rects) if (q.width > 2 && !(win && (q.bottom < win.top + 4 || q.top > win.bottom - 4))) boxes.push({ e, q, layer });
  }
  boxes.sort((a, b) => a.q.top - b.q.top);
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length && boxes[j].q.top < boxes[i].q.bottom - 5; j += 1) {
      const [a, b] = [boxes[i], boxes[j]];
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e) || a.layer !== b.layer) continue;
      if (Math.min(a.q.right, b.q.right) - Math.max(a.q.left, b.q.left) <= 3 || Math.min(a.q.bottom, b.q.bottom) - b.q.top <= 5) continue;
      const [f, press] = field(a.e) ? [a, b] : [b, a];
      const pad = field(f.e) ? parseFloat(getComputedStyle(f.e).paddingRight) : 0;
      if (field(f.e) && press.e.closest('button') && press.q.left >= f.q.right - pad - 1) continue;
      out.over.push(`${name(a.e)} and ${name(b.e)}`);
    }
  }
  for (const k of ['past', 'cut', 'over']) out[k] = [...new Set(out[k])].slice(0, 12);
  return out;
}
