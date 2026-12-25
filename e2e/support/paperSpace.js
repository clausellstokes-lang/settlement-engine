/**
 * e2e/support/paperSpace.js: DOES A PAGE USE ITS PAPER? (the owner's words of 2026-12-25: a line of text runs the paper's full length
 * unless something already stands beside it.) Runs in the page: `await page.evaluate(shortLines, '.sg-sheet')` (in a dossier '.lk-page').
 *
 * It returns every text of two lines or more that ends more than 60 px short of its paper's inner edge with nothing beside it: its
 * element, how wide it stands, how wide it could stand, its size, its first words and the cap that holds it. Centred text is left out.
 *
 * @param {string} paperSel the paper: the element whose inner edge a line may reach
 * @returns {Array<{ c: string, w: number, free: number, fs: number, t: string, mw: string }>}
 */
export function shortLines(paperSel) {
  const vis = (el) => { const c = getComputedStyle(el); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  const papers = [...document.querySelectorAll(paperSel)].filter(vis);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; // a dossier on a wide screen is drawn larger (styles/dossierFrame.css), its gaps with it
  const out = [];
  for (const paper of papers) {
    if (papers.some((o) => o !== paper && o.contains(paper))) continue;
    const pr = paper.getBoundingClientRect();
    const pc = getComputedStyle(paper);
    const right = pr.right - parseFloat(pc.paddingRight) - parseFloat(pc.borderRightWidth);
    /** @type {Array<{ el: Element, r: DOMRect }>} */
    const leaves = [];
    /** @type {Element[]} */
    const texts = [];
    for (const el of paper.querySelectorAll('*')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      // a table's cell stands beside its neighbour whatever it holds: a drawn tick is no text
      const pic = /^(IMG|SVG|svg|CANVAS|VIDEO|INPUT|SELECT|TEXTAREA|BUTTON|TD|TH)$/.test(el.tagName);
      if (!own && !pic) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || !vis(el)) continue;
      leaves.push({ el, r });
      if (own) texts.push(el);
    }
    const seen = new Set();
    for (const t of texts) {
      let b = t; // the block the words stand in
      while (b && /^inline$/.test(getComputedStyle(b).display)) b = b.parentElement;
      if (!b || seen.has(b)) continue;
      seen.add(b);
      // the rows its words stand in: the boxes of the letters alone, two boxes that share half their height being one row
      /** @type {DOMRect[]} */
      const rows = [];
      const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.nodeValue.trim() || n.parentElement.closest('.ek-marks')) continue;
        const run = document.createRange();
        run.selectNodeContents(n);
        for (const q of run.getClientRects()) {
          if (q.width > 1 && !rows.some((o) => Math.min(o.bottom, q.bottom) - Math.max(o.top, q.top) > Math.min(o.height, q.height) / 2)) rows.push(q);
        }
      }
      if (rows.length < 2) continue;
      const cs = getComputedStyle(b);
      if (cs.textAlign === 'center') continue;
      const r = b.getBoundingClientRect();
      const inner = r.right - parseFloat(cs.paddingRight);
      let limit = right; // where the paper ends, or what stands beside the words
      for (const l of leaves) {
        if (b.contains(l.el) || l.el.contains(b)) continue;
        if (l.r.left >= inner - 2 && Math.min(l.r.bottom, r.bottom) - Math.max(l.r.top, r.top) > 4) limit = Math.min(limit, l.r.left);
      }
      // Edit mode's marks stand in one column at the right of the part they belong to: it is beside every line of that part
      for (let part = b; part && part !== paper; part = part.parentElement) {
        const own = [...part.querySelectorAll('.ek-marks')].filter((m) => m.closest('.lk-entry, .lk-sechead, .ek-part, .lk-account') === part && vis(m));
        for (const m of own) { const at = m.getBoundingClientRect(); if (at.width > 1 && at.left >= inner - 40) limit = Math.min(limit, at.left); }
      }
      if (limit - inner <= 60 * rem) continue;
      const name = `${b.tagName.toLowerCase()}.${b.getAttribute('class') || ''}`.slice(0, 80);
      const within = (b.parentElement?.getAttribute('class') || b.parentElement?.tagName || '').slice(0, 50);
      out.push({ c: `${name} < ${within}`, w: Math.round(r.width), free: Math.round(limit - r.left), fs: parseFloat(cs.fontSize), t: b.textContent.trim().slice(0, 60), mw: cs.maxWidth });
    }
  }
  return out;
}
