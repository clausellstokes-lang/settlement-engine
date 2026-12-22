/**
 * collect.js: THE CENSUS'S READ OF ONE PAGE AS IT STANDS IN THE BROWSER (CENSUS 1, the twenty-third chair).
 *
 * One function, `collectElements`, handed to page.evaluate. It changes nothing on the page. It walks every element a
 * reader could see (and every spoken name and hover note a device could read) and returns one row for each element of
 * the kinds the start file names: heading, label, action, link, section link, hint, state line, error, empty state,
 * field (its label, hint and placeholder), hover note (`title`), spoken name (`aria-label`, `alt`), and prose (any
 * other words). The page's title in the tab is added by the caller.
 *
 * EACH ROW: kind; text (as written in the page's source, before the case is drawn); drawn (as the case is drawn);
 * comp (the component that prints it: its own tag and classes, and the nearest ancestor that carries a data attribute
 * or a named class); the face, size, weight, style, case transform, small capitals, letter spacing, line height; the
 * ink and its ground (the first solid colour found behind the words, a ::before layer included) and their contrast;
 * the space above and below (margins and paddings); paper (the nearest paper layer behind the words, and whether that
 * layer wears a mask at its edge); blot (whether the control is drawn as an ink blot, and a short sign of the outline it
 * wears); box (whether a control shows a line, a shadow or a filled box of its own); rect (its place on the page).
 *
 * A row is a FACT of the built page. Nothing here judges it.
 */
export function collectElements(opts) {
  const o = opts || {};
  const rows = [];
  const MAX_TEXT = 400;
  const norm = (s) => String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

  const parseColor = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) {
      const c = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(s || '');
      if (c) return { r: +c[1] * 255, g: +c[2] * 255, b: +c[3] * 255, a: c[4] === undefined ? 1 : +c[4] };
      return null;
    }
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const hex = (c) => (c ? '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') : null);
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const blend = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const isPaperColour = (c) => c && c.a > 0.5 && c.r > 215 && c.g > 200 && c.b > 160 && c.r >= c.b + 12;
  const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h.toString(16).padStart(8, '0'); };

  const visible = (el) => {
    if (!(el instanceof Element)) return false;
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const srOnly = (el) => {
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    const positioned = cs.position === 'absolute' || cs.position === 'fixed';
    return positioned && r.width <= 1.5 && r.height <= 1.5;
  };

  const compOf = (el) => {
    const self = (e) => e.tagName.toLowerCase() + Array.from(e.classList).slice(0, 3).map((c) => '.' + c).join('');
    const dataOf = (e) => Array.from(e.attributes).filter((a) => a.name.startsWith('data-') && !a.name.startsWith('data-proof') && !a.name.startsWith('data-census')).map((a) => a.name + (a.value && a.value.length < 24 ? '=' + a.value : ''));
    let anc = null;
    for (let e = el.parentElement, i = 0; e && e !== document.body && i < 12; e = e.parentElement, i += 1) {
      const d = dataOf(e);
      if (d.length) { anc = self(e) + '[' + d[0] + ']'; break; }
      if (!anc && e.classList.length && !/^(flex|grid|row|col|wrap|inner|container)/.test(e.classList[0])) anc = self(e);
    }
    const own = dataOf(el);
    return self(el) + (own.length ? '[' + own[0] + ']' : '') + (anc ? ' < ' + anc : '');
  };

  /** the first solid ground behind an element's words, ::before layers included */
  const groundOf = (el) => {
    const layers = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const bg = parseColor(cs.backgroundColor);
      if (bg && bg.a > 0) layers.push({ c: bg, by: e });
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !(bg && bg.a >= 1) && layers.length === 0) return { colour: null, image: true, by: e };
      const pb = getComputedStyle(e, '::before');
      if (pb.content && pb.content !== 'none' && pb.content !== 'normal') {
        const pc = parseColor(pb.backgroundColor);
        if (pc && pc.a > 0 && (pb.position === 'absolute' || pb.position === 'fixed')) layers.push({ c: pc, by: e, before: true });
        else if (pb.backgroundImage && pb.backgroundImage !== 'none' && layers.length === 0 && (pb.position === 'absolute' || pb.position === 'fixed')) return { colour: null, image: true, by: e };
      }
      if (layers.some((l) => l.c.a >= 0.99)) break;
    }
    if (!layers.length) return { colour: { r: 255, g: 255, b: 255, a: 1 }, image: false, assumed: true };
    let base = layers[layers.length - 1].c.a >= 0.99 ? layers[layers.length - 1].c : { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 2; i >= 0; i -= 1) base = blend(layers[i].c, base);
    return { colour: base, image: false, by: layers[0].by };
  };

  const paperOf = (el) => {
    let masked = false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const mi = cs.maskImage || cs.webkitMaskImage;
      if (mi && mi !== 'none') masked = true;
      const own = parseColor(cs.backgroundColor);
      const pb = getComputedStyle(e, '::before');
      const pbm = pb.maskImage || pb.webkitMaskImage;
      const pbc = (pb.content && pb.content !== 'none' && pb.content !== 'normal') ? parseColor(pb.backgroundColor) : null;
      if (isPaperColour(pbc) && !/blot|btn/.test(e.className || '')) return { id: compOf(e).split(' < ')[0] + '::before', masked: masked || (pbm && pbm !== 'none'), colour: hex(pbc) };
      if (isPaperColour(own)) return { id: compOf(e).split(' < ')[0], masked: masked || (mi && mi !== 'none'), colour: hex(own) };
    }
    return null;
  };

  const blotOf = (el) => {
    const pb = getComputedStyle(el, '::before');
    const m = pb.maskImage || pb.webkitMaskImage;
    if (!m || m === 'none' || !pb.content || pb.content === 'none') return null;
    const cs = getComputedStyle(el);
    const own = cs.getPropertyValue('--blot-own-calm').trim();
    const shape = cs.getPropertyValue('--blot-shape').trim();
    return { ink: hex(parseColor(pb.backgroundColor)), outline: own ? 'own:' + hash(own) : (shape ? 'set:' + hash(shape) : 'mask:' + hash(m)) };
  };

  const boxOf = (el) => {
    const cs = getComputedStyle(el);
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs['border' + s + 'Width']) > 0 && (parseColor(cs['border' + s + 'Color']) || { a: 0 }).a > 0.05 && cs['border' + s + 'Style'] !== 'none');
    const fill = parseColor(cs.backgroundColor);
    return {
      line: sides.length ? sides.map((s) => s[0]).join('') : '',
      shadow: cs.boxShadow && cs.boxShadow !== 'none',
      fill: fill && fill.a > 0.05 ? hex(fill) : '',
      radius: cs.borderRadius,
    };
  };

  const caseOf = (s) => {
    const letters = s.replace(/[^A-Za-z]/g, '');
    if (!letters) return 'none';
    if (letters === letters.toUpperCase() && letters.length > 1) return 'upper';
    if (letters === letters.toLowerCase()) return 'lower';
    const words = s.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w));
    const small = /^(a|an|the|and|or|of|to|in|on|at|by|for|with|from|as|is|vs)$/i;
    const big = words.filter((w, i) => /^[A-Z]/.test(w) && (i === 0 || !small.test(w))).length;
    const eligible = words.filter((w, i) => i === 0 || !small.test(w)).length;
    if (words.length >= 2 && big === eligible) return 'title';
    if (/^[^A-Za-z]*[A-Z]/.test(s)) return 'sentence';
    return 'mixed';
  };
  const drawnCase = (s, cs) => {
    if (cs.textTransform === 'uppercase') return 'upper';
    if (cs.textTransform === 'lowercase') return 'lower';
    if (cs.textTransform === 'capitalize') return 'title';
    const c = caseOf(s);
    if ((cs.fontVariantCaps === 'small-caps' || cs.fontVariantCaps === 'all-small-caps') && c !== 'upper') return 'small-caps';
    return c;
  };

  const textHolder = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    let n = w.nextNode();
    while (n && n.parentElement && !visible(n.parentElement)) n = w.nextNode();
    return n && n.parentElement ? n.parentElement : el;
  };

  const styleRow = (el, holder) => {
    const cs = getComputedStyle(holder);
    const ink = parseColor(cs.color);
    const g = groundOf(holder);
    const r = el.getBoundingClientRect();
    const ecs = getComputedStyle(el);
    return {
      face: (cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim(),
      size: parseFloat(cs.fontSize),
      weight: Number(cs.fontWeight) || cs.fontWeight,
      style: cs.fontStyle,
      transform: cs.textTransform,
      caps: cs.fontVariantCaps,
      spacing: cs.letterSpacing,
      lineHeight: cs.lineHeight,
      ink: hex(ink),
      inkAlpha: ink ? ink.a : null,
      ground: g.image ? 'image' : hex(g.colour),
      groundAssumed: !!g.assumed,
      contrast: ink && g.colour && !(lum(ink) > 0.6 && lum(g.colour) > 0.6) ? Math.round(contrast(ink.a < 1 ? blend(ink, g.colour) : ink, g.colour) * 100) / 100 : null,
      groundUnread: !!(ink && g.colour && lum(ink) > 0.6 && lum(g.colour) > 0.6),
      space: { mt: parseFloat(ecs.marginTop), mb: parseFloat(ecs.marginBottom), pt: parseFloat(ecs.paddingTop), pb: parseFloat(ecs.paddingBottom) },
      rect: { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) },
    };
  };

  const isAction = (el) => el.matches('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [role="switch"], summary');
  const isSectionLink = (el) => el.matches('[role="tab"], a[href^="#"]:not(.skip-link), .lk-sl-list button, .lk-sl-list a');
  const isLink = (el) => el.matches('a[href]');
  const isField = (el) => el.matches('input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea, [contenteditable="true"]');
  const cls = (el) => (typeof el.className === 'string' ? el.className : (el.getAttribute('class') || ''));
  const labelish = (el) => el.matches('label, legend, dt, th, caption, figcaption') || /(^|[-_ ])(label|kicker|eyebrow|caption|legend|overline)([-_ ]|$)|__label|-label\b/i.test(cls(el));
  const errorish = (el) => el.matches('[role="alert"]') || /error|invalid/i.test(cls(el));
  const stateish = (el) => el.matches('[role="status"], [aria-live="polite"], [aria-live="assertive"], output') || /(^|[-_ ])(status|state|badge|chip|saved)([-_ ]|$)/i.test(cls(el));
  const emptyish = (el) => /empty/i.test(cls(el));
  const hintish = (el) => el.matches('[role="tooltip"]') || /(^|[-_ ])(hint|tip|help|note|pill)([-_ ]|$)|__tip|__hint|__note|__help/i.test(cls(el));

  const ownText = (el) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.nodeValue.trim());
  // the words as the source writes them (before a case is drawn), from the text a reader can see
  const textOf = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const parts = []; let n;
    while ((n = w.nextNode())) {
      const pe = n.parentElement;
      if (!pe || pe.closest('script, style, noscript, template')) continue;
      if (typeof pe.checkVisibility === 'function' && !pe.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      parts.push(n.nodeValue);
      const d = getComputedStyle(pe).display;
      if (!d.startsWith('inline')) parts.push(' ');
    }
    return norm(parts.join('')).slice(0, MAX_TEXT);
  };
  const rawText = (el) => norm(el.textContent).slice(0, MAX_TEXT);

  const push = (kind, el, text, extra) => {
    if (!text) return;
    const holder = textHolder(el);
    const st = styleRow(el, holder);
    const cs = getComputedStyle(holder);
    const row = { kind, text, drawn: drawnCase(text, cs), comp: compOf(el), ...st };
    const paper = paperOf(holder);
    if (paper) row.paper = paper;
    if (kind === 'action' || kind === 'section link' || kind === 'link') {
      const b = blotOf(el) || (holder !== el ? blotOf(holder) : null);
      if (b) row.blot = b;
      const bx = boxOf(el);
      if (bx.line || bx.shadow || (bx.fill && !b)) row.box = bx;
    }
    if (el.closest('[role="dialog"], dialog, [aria-modal="true"]')) row.inDialog = compOf(el.closest('[role="dialog"], dialog, [aria-modal="true"]')).split(' < ')[0];
    if (el.closest('[role="menu"], [role="listbox"]')) row.inMenu = true;
    { const r = el.getBoundingClientRect(); const pos = getComputedStyle(el).position; if ((pos === 'absolute' || pos === 'fixed') && (r.right + scrollX <= 0 || r.bottom + scrollY <= 0)) row.offscreen = true; }
    if (el.closest('header, [role="banner"]')) row.region = 'header';
    else if (el.closest('footer, [role="contentinfo"]')) row.region = 'footer';
    else if (el.closest('#main-content, main')) row.region = 'main';
    else row.region = 'shell';
    Object.assign(row, extra || {});
    rows.push(row);
  };

  const pushAttrs = (el, printed) => {
    const t = el.getAttribute('title');
    if (t && norm(t)) push('hover note', el, norm(t), { of: printed ? printed.slice(0, 80) : '' });
    const a = el.getAttribute('aria-label');
    if (a && norm(a)) push('spoken name', el, norm(a), { of: printed ? printed.slice(0, 80) : '', matchesPrinted: printed ? norm(printed).toLowerCase() === norm(a).toLowerCase() : null, caseMatchesPrinted: printed ? norm(printed) === norm(a) : null });
    if (el.tagName === 'IMG' && el.hasAttribute('alt')) push('spoken name', el, norm(el.getAttribute('alt')) || '(empty alt)', { of: 'img', alt: true });
  };

  const consumed = new WeakSet();
  const all = document.body.querySelectorAll('*');
  for (const el of all) {
    if (el.closest('script, style, noscript, template, svg title')) continue;
    if (el.tagName === 'svg' || el.closest('svg')) {
      if (el.tagName === 'svg') { const a = el.getAttribute('aria-label'); if (a && visible(el)) push('spoken name', el, norm(a), { of: 'svg' }); }
      continue;
    }
    const vis = visible(el);
    const hiddenSr = vis && srOnly(el);
    if (!vis) {
      // spoken names on visible controls are read below; a hidden subtree is skipped whole
      continue;
    }
    const insideConsumed = (() => { for (let e = el.parentElement; e; e = e.parentElement) if (consumed.has(e)) return true; return false; })();
    const interactive = isAction(el) || isSectionLink(el) || isLink(el) || isField(el);
    if (insideConsumed && !interactive) {
      // a control's inner span adds no row; its attributes still do
      if (el.hasAttribute('title') || el.hasAttribute('aria-label') || el.tagName === 'IMG') pushAttrs(el, textOf(el));
      continue;
    }
    if (hiddenSr) { const t = rawText(el); if (t && !insideConsumed) push('spoken name', el, t, { of: 'screen-reader text' }); consumed.add(el); continue; }

    let kind = null;
    if (el.matches('h1, h2, h3, h4, h5, h6, [role="heading"]')) kind = 'heading';
    else if (isField(el)) {
      const lab = (el.labels && el.labels[0] ? textOf(el.labels[0]) : '') || norm((el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => { const x = id && document.getElementById(id); return x ? x.textContent : ''; }).join(' '));
      const desc = norm((el.getAttribute('aria-describedby') || '').split(/\s+/).map((id) => { const x = id && document.getElementById(id); return x ? x.textContent : ''; }).join(' '));
      const ph = el.getAttribute('placeholder');
      const fieldName = lab || el.getAttribute('aria-label') || ph || el.name || '(no name)';
      push('field', el, norm(fieldName), { fieldLabel: lab || '', fieldHint: desc || '', placeholder: ph || '', type: el.type || el.tagName.toLowerCase(), labelStays: !!lab || !!el.getAttribute('aria-label') });
      if (ph) push('field placeholder', el, norm(ph), { of: norm(fieldName).slice(0, 80) });
      pushAttrs(el, lab || ph || '');
      consumed.add(el);
      continue;
    } else if (isSectionLink(el)) kind = 'section link';
    else if (isAction(el)) kind = 'action';
    else if (isLink(el)) kind = 'link';
    else if (errorish(el) && textOf(el)) kind = 'error';
    else if (emptyish(el) && textOf(el) && el.children.length < 12) kind = 'empty state';
    else if (stateish(el) && textOf(el) && textOf(el).length < 160) kind = 'state line';
    else if (hintish(el) && textOf(el)) kind = 'hint';
    else if (labelish(el) && textOf(el) && textOf(el).length < 120) kind = 'label';

    if (kind) {
      const t = kind === 'heading' || kind === 'action' || kind === 'section link' || kind === 'link' ? textOf(el) : textOf(el);
      if (t) {
        const extra = {};
        if (kind === 'action' || kind === 'section link') {
          extra.role = el.getAttribute('role') || el.tagName.toLowerCase();
          if (el.hasAttribute('aria-selected')) extra.selected = el.getAttribute('aria-selected') === 'true';
          if (el.hasAttribute('aria-pressed')) extra.pressed = el.getAttribute('aria-pressed') === 'true';
          if (el.hasAttribute('aria-expanded')) extra.expanded = el.getAttribute('aria-expanded') === 'true';
          if (el.disabled || el.getAttribute('aria-disabled') === 'true') extra.disabled = true;
        }
        if (kind === 'heading') extra.level = el.matches('[role="heading"]') ? Number(el.getAttribute('aria-level')) || null : Number(el.tagName[1]);
        if (kind === 'link') extra.href = (el.getAttribute('href') || '').slice(0, 120);
        push(kind, el, t, extra);
      } else if (kind === 'action' || kind === 'section link' || kind === 'link') {
        push(kind, el, '(no printed words)', { noWords: true, role: el.getAttribute('role') || el.tagName.toLowerCase() });
      }
      pushAttrs(el, t || '');
      consumed.add(el);
      continue;
    }
    if (el.hasAttribute('title') || el.hasAttribute('aria-label') || el.tagName === 'IMG') pushAttrs(el, ownText(el) ? textOf(el) : '');
    if (ownText(el)) {
      const t = textOf(el);
      if (t) push('prose', el, t, {});
      consumed.add(el);
    }
  }

  // a fold that is shut, a dialog that is open: noted for the counts
  const shutFolds = Array.from(document.querySelectorAll('details:not([open])')).filter(visible).length;
  const dialogs = Array.from(document.querySelectorAll('[role="dialog"], dialog[open], [aria-modal="true"]')).filter(visible).map((d) => compOf(d).split(' < ')[0]);
  // every paper layer on the page and whether its edge wears a mask
  const papers = [];
  for (const e of document.querySelectorAll('body *')) {
    if (!visible(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 200 || r.height < 120) continue;
    const cs = getComputedStyle(e);
    const pb = getComputedStyle(e, '::before');
    const own = parseColor(cs.backgroundColor);
    const pbc = (pb.content && pb.content !== 'none' && pb.content !== 'normal') ? parseColor(pb.backgroundColor) : null;
    const which = isPaperColour(pbc) ? 'before' : (isPaperColour(own) ? 'own' : null);
    if (!which) continue;
    let masked = false;
    for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const m = getComputedStyle(a).maskImage || getComputedStyle(a).webkitMaskImage; if (m && m !== 'none') { masked = true; break; } }
    const pm = pb.maskImage || pb.webkitMaskImage;
    if (which === 'before' && pm && pm !== 'none') masked = true;
    papers.push({ id: compOf(e).split(' < ')[0] + (which === 'before' ? '::before' : ''), colour: hex(which === 'before' ? pbc : own), masked, rect: { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) } });
  }
  const main = document.getElementById('main-content') || document.querySelector('main');
  const mr = main ? main.getBoundingClientRect() : null;
  // the page's words column: the widest run of prose and headings inside main
  let left = Infinity, right = -Infinity;
  for (const r of rows) if (r.region === 'main' && (r.kind === 'prose' || r.kind === 'heading') && r.rect.w > 40) { left = Math.min(left, r.rect.x); right = Math.max(right, r.rect.x + r.rect.w); }
  return {
    rows,
    shutFolds,
    dialogs,
    papers,
    layout: { viewport: innerWidth, main: mr ? { x: Math.round(mr.left), w: Math.round(mr.width) } : null, words: Number.isFinite(left) ? { left: Math.round(left), right: Math.round(right) } : null, height: document.documentElement.scrollHeight },
  };
}
