// tells.cjs: ONE counter for every page in the study, ours and theirs.
// It counts, on the rendered page, the devices and the wordings listed in TELLS.md.
// A count is a CANDIDATE. The eye on the capture decides what is a tell (TELLS.md, part 1).
//
// CLI:    node tells.cjs <url> <width> [waitMs=3000] [storageState.json] [--allow-404]
//         prints ONE JSON line: {res:'OK'|'REFUSED'|'FAIL', status, url, width, d:{...}, w:{...}, hits:{...}}
// Module: const { pageFn } = require('./tells.cjs');  const out = await page.evaluate(pageFn, width);
//
// Honest access only: the browser's own identity, no stealth. A refusal is final.

function pageFn(vw) {
  const out = { d: {}, w: {}, hits: {} };
  const d = out.d;
  const px = (v) => parseFloat(v) || 0;
  const parse = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    const a = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (a.length < 3 || a.some((n) => Number.isNaN(n))) return null;
    return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 };
  };
  const styles = new WeakMap();
  const cs = (el) => { let s = styles.get(el); if (!s) { s = getComputedStyle(el); styles.set(el, s); } return s; };
  const MEDIA = new Set(['IMG', 'VIDEO', 'CANVAS', 'PICTURE', 'IFRAME', 'svg', 'SVG']);
  const CONTROL = new Set(['INPUT', 'BUTTON', 'TEXTAREA', 'SELECT']);
  const isControl = (el) => CONTROL.has(el.tagName) || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'tab' || el.getAttribute('role') === 'switch';
  const isInteractive = (el) => isControl(el) || (el.tagName === 'A' && el.hasAttribute('href')) || el.getAttribute('role') === 'link' || (el.hasAttribute('tabindex') && el.getAttribute('tabindex') !== '-1') || el.tagName === 'SUMMARY';
  const ownText = (el) => { let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue; return t.replace(/\s+/g, ' ').trim(); };
  const sample = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);

  // the colour actually behind an element: first opaque fill on the way up; null when a picture or a gradient is met
  const behind = (el) => {
    let n = el.parentElement;
    while (n) {
      const s = cs(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0.5) return c;
      n = n.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const chroma = (c) => Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);

  const els = Array.from(document.querySelectorAll('body *')).filter((e) => !(e.ownerSVGElement)).slice(0, 30000);
  const keep = [];
  for (const el of els) {
    const s = cs(el);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    keep.push([el, s, r]);
  }

  const n = { boxes: 0, roundedBoxes: 0, roundedControls: 0, roundedMedia: 0, shadows: 0, insetShadows: 0, gradients: 0, gradientText: 0,
    pills: 0, pillButtons: 0, qPills: 0, leftStripes: 0, tintedBoxes: 0, callouts: 0, bars: 0, barLike: 0, svgBig: 0, svgDisplay: 0,
    iconFont: 0, smallIconImgs: 0, capsLabels: 0, smallCapsRule: 0, animated: 0, transitions: 0, glass: 0, stickyBars: 0,
    lowContrast: 0, contrastChecked: 0, contrastUnknown: 0, tapSmall: 0, tapSmallInline: 0, interactive: 0, noName: 0,
    textBlocks: 0, centredBlocks: 0, nestMax: 0, nest3plus: 0, uniformGrids: 0, uniformGridMax: 0 };
  const ex = { roundedBoxes: [], shadows: [], pills: [], callouts: [], leftStripes: [], bars: [], capsLabels: [], lowContrast: [], tapSmall: [], noName: [], uniformGrids: [], gradients: [] };
  const push = (k, v) => { if (ex[k].length < 5) ex[k].push(v); };
  const families = {}; const sizes = {};
  const boxEls = new Set();

  for (const [el, s, r] of keep) {
    const tag = el.tagName;
    const media = MEDIA.has(tag);
    const control = isControl(el) || (tag === 'A' && el.hasAttribute('href') && r.height <= 64);  // a link dressed as a button is a control, not a container
    const inter = isInteractive(el);
    const bg = parse(s.backgroundColor);
    const hasImg = s.backgroundImage && s.backgroundImage !== 'none';
    const grad = hasImg && /gradient\(/.test(s.backgroundImage);
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map((k) => ({ w: px(s['border' + k + 'Width']), st: s['border' + k + 'Style'], c: parse(s['border' + k + 'Color']) }));
    const vis = sides.map((b) => b.w >= 1 && b.st !== 'none' && b.st !== 'hidden' && (!b.c || b.c.a > 0.05));
    const borderSides = vis.filter(Boolean).length;
    const rad = Math.max(px(s.borderTopLeftRadius), px(s.borderTopRightRadius), px(s.borderBottomLeftRadius), px(s.borderBottomRightRadius));
    const pct = /%/.test(s.borderTopLeftRadius) ? px(s.borderTopLeftRadius) : 0;
    const round = pct >= 40 ? Math.min(r.width, r.height) / 2 : rad;
    let fillVisible = false;
    if (hasImg) fillVisible = true;
    else if (bg && bg.a > 0.02) { const b = behind(el); fillVisible = !b || Math.abs(bg.r - b.r) + Math.abs(bg.g - b.g) + Math.abs(bg.b - b.b) > 8 || bg.a < 0.98; }
    const boxed = borderSides >= 3 || fillVisible;

    // boxes and cards
    if (!media && !control && r.width >= 120 && r.height >= 48 && boxed) {
      n.boxes++; boxEls.add(el);
      if (round >= 6) { n.roundedBoxes++; push('roundedBoxes', Math.round(round) + 'px ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + sample(el)); }
    }
    if (control && round >= 6 && (boxed)) n.roundedControls++;
    if (media && round >= 6 && r.width >= 48) n.roundedMedia++;

    // shadows, gradients, glass
    if (s.boxShadow && s.boxShadow !== 'none') {
      const parts = s.boxShadow.split(/,(?![^(]*\))/);
      if (parts.every((p) => /inset/.test(p))) n.insetShadows++; else { n.shadows++; push('shadows', tag.toLowerCase() + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + sample(el)); }
    }
    if (grad && r.width >= 24 && r.height >= 8) { n.gradients++; push('gradients', tag.toLowerCase() + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + s.backgroundImage.slice(0, 70)); }
    if (grad && /text/.test(s.webkitBackgroundClip || s.backgroundClip || '')) n.gradientText++;
    const bf = s.backdropFilter || s.webkitBackdropFilter;
    if (bf && bf !== 'none') n.glass++;
    if ((s.position === 'fixed' || s.position === 'sticky') && r.width >= vw * 0.8 && r.height <= 140 && boxed) n.stickyBars++;

    // pills, chips, badges
    if (!media && r.height >= 14 && r.height <= 36 && r.width <= 260 && r.width >= 14 && round >= r.height / 2 - 1.5 && boxed && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
      const t = sample(el);
      if (t.length <= 30) {
        if (t === '?') n.qPills++;
        else if (inter) n.pillButtons++;
        else { n.pills++; push('pills', t || '(no text)'); }
      }
    }

    // coloured left stripe, tinted box, tinted callout
    const left = sides[3], top = sides[0];
    const stripe = !control && vis[3] && left.w >= 3 && left.w >= top.w + 2 && r.height >= 24 && left.c && chroma(left.c) > 30;
    const tinted = !control && !media && bg && r.width >= 160 && r.height >= 28 && ((bg.a > 0.02 && bg.a < 0.45 && chroma(bg) > 24) || (bg.a >= 0.45 && chroma(bg) > 14 && lum(bg) > 0.72 && fillVisible));
    if (stripe) { n.leftStripes++; push('leftStripes', sample(el)); }
    if (tinted) n.tintedBoxes++;
    if (stripe && tinted) { n.callouts++; push('callouts', sample(el)); }

    // bars and gauges
    if (tag === 'PROGRESS' || tag === 'METER' || el.getAttribute('role') === 'progressbar' || el.getAttribute('role') === 'meter') { n.bars++; push('bars', tag.toLowerCase() + ' ' + sample(el.parentElement || el)); }
    else if (!media && !control && r.height <= 14 && r.height >= 2 && r.width >= 40 && fillVisible && el.children.length === 0 && !ownText(el)) {
      const p = el.parentElement; if (p) { const pr = p.getBoundingClientRect(); const ps = cs(p); const pbg = parse(ps.backgroundColor);
        if (pr.height <= 18 && pr.width > r.width + 4 && pbg && pbg.a > 0.02) { n.barLike++; push('bars', 'bar-like ' + Math.round(r.width) + '/' + Math.round(pr.width) + ' ' + sample(p.parentElement || p)); } }
    }

    // glyphs
    if (tag === 'svg' || tag === 'SVG') { if (r.width >= 20 && r.height >= 20) n.svgBig++; if (r.width >= 40 && r.height >= 40) n.svgDisplay++; }
    if (tag === 'IMG' && r.width <= 48 && r.height <= 48 && r.width >= 12) n.smallIconImgs++;
    if (/(^|\s)(fa[srbl]?|fa-[a-z-]+|material-icons[a-z-]*|bi-[a-z-]+|icon-[a-z-]+|glyphicon[a-z-]*)(\s|$)/.test(typeof el.className === 'string' ? el.className : '')) n.iconFont++;

    // type
    const t = ownText(el);
    if (t.length >= 2) {
      const fs = Math.round(px(s.fontSize) * 2) / 2;
      const fam = (s.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
      families[fam] = (families[fam] || 0) + t.length; sizes[fs] = (sizes[fs] || 0) + t.length;
      if (s.textTransform === 'uppercase' && fs <= 13) { n.capsLabels++; push('capsLabels', t.slice(0, 40)); }
      if (/small-caps/.test(s.fontVariantCaps || s.fontVariant || '')) n.smallCapsRule++;
      if (t.length >= 20) { n.textBlocks++; if (s.textAlign === 'center' || s.textAlign === '-webkit-center') n.centredBlocks++; }
      // contrast of this run of text against what is really behind it
      const col = parse(s.color);
      const own = bg && bg.a > 0.5 ? bg : behind(el);
      if (col && own && !hasImg) {
        n.contrastChecked++;
        const large = fs >= 24 || (fs >= 18.5 && (parseInt(s.fontWeight, 10) || 400) >= 700);
        const mix = col.a < 1 ? { r: col.r * col.a + own.r * (1 - col.a), g: col.g * col.a + own.g * (1 - col.a), b: col.b * col.a + own.b * (1 - col.a) } : col;
        const c = contrast(mix, own);
        if (c < (large ? 3 : 4.5)) { n.lowContrast++; push('lowContrast', c.toFixed(2) + ' ' + fs + 'px ' + t.slice(0, 40)); }
      } else n.contrastUnknown++;
    }

    // motion
    if (s.animationName && s.animationName !== 'none') n.animated++;
    if (px(s.transitionDuration) > 0 && /all|transform|opacity|box-shadow|translate|scale/.test(s.transitionProperty || '')) n.transitions++;

    // controls: size on a phone, and a name
    if (inter) {
      n.interactive++;
      const inline = tag === 'A' && s.display.indexOf('inline') === 0 && el.parentElement && ownText(el.parentElement).length > 20;
      if (vw < 600 && r.width >= 4 && r.height >= 4 && (r.width < 44 || r.height < 44)) { if (inline) n.tapSmallInline++; else { n.tapSmall++; push('tapSmall', Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (sample(el) || el.getAttribute('aria-label') || tag.toLowerCase())); } }
      let name = (el.getAttribute('aria-label') || '').trim() || (el.getAttribute('title') || '').trim() || sample(el);
      if (!name && el.getAttribute('aria-labelledby')) name = 'ref';
      if (!name) { const im = el.querySelector('img[alt]'); if (im && im.getAttribute('alt').trim()) name = 'alt'; }
      if (!name && (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA')) {
        if (el.type === 'hidden') name = 'hidden';
        else if (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) name = 'label';
        else if (el.closest('label')) name = 'label';
        else if ((el.getAttribute('placeholder') || '').trim()) name = 'placeholder-only';
        else if (el.type === 'submit' || el.type === 'button') name = (el.value || '').trim();
      }
      if (!name) { n.noName++; push('noName', tag.toLowerCase() + '.' + (typeof el.className === 'string' ? el.className.split(' ')[0] : '') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
    }
  }

  // containers inside containers
  for (const el of boxEls) {
    let depth = 0, p = el.parentElement;
    while (p) { if (boxEls.has(p)) depth++; p = p.parentElement; }
    if (depth > n.nestMax) n.nestMax = depth;
    if (depth >= 3) n.nest3plus++;
  }

  // uniform card grids: three or more sibling boxes of one make
  const seen = new Set();
  for (const el of boxEls) {
    const p = el.parentElement; if (!p || seen.has(p)) continue; seen.add(p);
    const kids = Array.from(p.children).filter((k) => boxEls.has(k));
    if (kids.length < 3) continue;
    const sig = (k) => k.tagName + '|' + (typeof k.className === 'string' ? k.className : '');
    const groups = {}; for (const k of kids) groups[sig(k)] = (groups[sig(k)] || 0) + 1;
    const top = Math.max(...Object.values(groups));
    if (top >= 3) { n.uniformGrids++; if (top > n.uniformGridMax) n.uniformGridMax = top; push('uniformGrids', top + ' x ' + sample(kids[0])); }
  }

  Object.assign(d, n);
  d.fontFamilies = Object.entries(families).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ':' + v);
  d.fontFamilyCount = Object.keys(families).length;
  d.fontSizeCount = Object.keys(sizes).length;
  d.docHeight = Math.round(document.documentElement.scrollHeight);
  d.elements = keep.length;
  out.examples = ex;

  // ---- words ----
  const text = (document.body.innerText || '').replace(/ /g, ' ');
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const words = (text.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const w = out.w;
  w.words = words;
  w.emDashes = (text.match(/—/g) || []).length;
  w.spacedEnDashes = (text.match(/ – /g) || []).length;
  w.exclamations = (text.match(/!/g) || []).length;
  const emoji = {}; for (const ch of (text.match(/\p{Extended_Pictographic}/gu) || [])) { if ('©®™'.indexOf(ch) >= 0) continue; emoji[ch] = (emoji[ch] || 0) + 1; }
  w.emoji = Object.values(emoji).reduce((a, b) => a + b, 0);
  w.emojiKinds = Object.entries(emoji).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + v).join(' ');

  const P = {
    notJust: /\b(?:not|isn['’]t|aren['’]t|wasn['’]t|doesn['’]t|don['’]t) (?:just|only|merely|simply)\b|\bmore than (?:just|a mere)\b|\bnot\b[^.!?]{1,60}[,;—–-] ?but\b|\b(?:it|this|that)['’]s not\b[^.!?]{1,60}[.;—–] ?(?:it|this|that)['’]s\b/i,
    xNotY: /\b[A-Za-z][A-Za-z-]+, not [A-Za-z][A-Za-z-]+/,
    noNo: /\bNo [a-z][a-z -]{1,24}[.,] No [a-z]/,
    triadWords: /\b[A-Za-z'’-]{3,}, [A-Za-z'’-]{3,},? (?:and|or) [A-Za-z'’-]{3,}\b/,
    triadSentences: /(?:^|[.!?] )[A-Z][a-z]+\. [A-Z][a-z]+\. [A-Z][a-z]+\./,
    stock: /\b(?:seamless(?:ly)?|effortless(?:ly)?|elevate[sd]?|unleash(?:es|ed)?|unlock(?:s|ed)?|empower(?:s|ed|ing)?|supercharge[sd]?|streamline[sd]?|leverag(?:e|es|ed|ing)|robust|cutting[- ]edge|game[- ]chang(?:er|ing)|delve[sd]?|tapestry|immersive|vibrant|bespoke|curated|meticulous(?:ly)?|revolutioni[sz](?:e|es|ed|ing)|next[- ]level|world[- ]class|state[- ]of[- ]the[- ]art|powerful|intuitive|comprehensive|all[- ]in[- ]one|ultimate|stunning|breathtaking|captivating|look no further|say goodbye to|harness(?:es|ed)?|reimagin(?:e|es|ed)|testament|ever[- ]evolving|pivotal|treasure trove|embark(?:s|ed)?|unveil(?:s|ed)?|dive (?:in|into|deep)|deep dive|rich(?:ly)? detailed|truly|incredibly|absolutely)\b/i,
    signpost: /\b(?:here['’]s|here is|here are|below you['’]ll find|in this section|this (?:page|section|guide) (?:covers|explains|walks|shows|describes|lists|outlines)|let['’]s (?:dive|take a look|explore|get started|break|walk)|everything you need)\b/i,
    closers: /\b(?:in short|in summary|to sum up|ultimately|at the end of the day|the bottom line|long story short|simply put|in other words|the takeaway)\b|\bthe (?:result|best part|catch|upshot)\?/i,
    whether: /\bwhether you(?:['’]re| are)\b|\bno matter (?:if|whether|what|how)\b/i,
    readyTo: /\bready to [a-z]+[^.?!\n]{0,60}\?|\bget started (?:in|today|now|for free)\b/i,
    vague: /\b(?:countless|endless|limitless|infinite|boundless|myriad|a wide (?:range|variety) of|thousands of|hundreds of|and (?:much|so much) more)\b/i,
    botVoice: /\b(?:oops|whoops|uh[- ]oh|awesome|hooray|woohoo|yay|great news|you['’]re all set|happy [a-z]+ing)\b/i,
    benefit: /\b(?:helps? you|lets you|allows you to|enables you to|designed to|makes it easy|with ease|in seconds|at your fingertips|to the next level|to life)\b/i,
    colonReveal: /\b(?:the (?:best part|result|catch|answer|truth|good news|short version)|here['’]s the thing):/i,
  };
  for (const k of Object.keys(P)) { w[k] = 0; out.hits[k] = []; }
  const sentences = [];
  for (const l of lines) for (const sn of l.split(/(?<=[.!?])\s+(?=[A-Z"“])/)) sentences.push(sn);
  for (const k of Object.keys(P)) {
    const src = (k === 'triadSentences' || k === 'noNo' || k === 'notJust') ? lines : sentences;
    for (const sn of src) if (P[k].test(sn)) { w[k]++; if (out.hits[k].length < 6) out.hits[k].push(sn.slice(0, 150)); }
  }

  // headings and buttons: Title Case, capitals, a colon at the end
  const titleCase = (s) => { const ws = s.split(/\s+/).filter((x) => /[A-Za-z]/.test(x)); if (ws.length < 3) return false; if (s === s.toUpperCase()) return false; const big = ws.filter((x) => x.replace(/[^A-Za-z]/g, '').length >= 4); return big.length >= 2 && big.every((x) => /^[^A-Za-z]*[A-Z]/.test(x)); };
  const heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,[role=heading]')).filter((h) => h.getClientRects().length).map((h) => (h.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  w.headings = heads.length;
  w.headingsTitleCase = heads.filter(titleCase).length;
  w.headingsAllCaps = heads.filter((h) => h.length >= 4 && h === h.toUpperCase() && /[A-Z]/.test(h)).length;
  w.headingsColon = heads.filter((h) => /:$/.test(h)).length;
  out.hits.headingsTitleCase = heads.filter(titleCase).slice(0, 6);
  const btns = Array.from(document.querySelectorAll('button,[role=button],a.btn,a.button,input[type=submit]')).filter((b) => b.getClientRects().length).map((b) => (b.innerText || b.value || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  w.buttons = btns.length;
  w.buttonsTitleCase = btns.filter(titleCase).length;
  w.h1 = Array.from(document.querySelectorAll('h1')).filter((h) => h.getClientRects().length).map((h) => (h.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 2).join(' | ').slice(0, 160);
  w.title = (document.title || '').slice(0, 120);
  const md = document.querySelector('meta[name=description]');
  w.metaDescription = md ? (md.getAttribute('content') || '').slice(0, 200) : '';
  return out;
}

module.exports = { pageFn };

if (require.main === module) {
  const { chromium } = require('playwright');
  (async () => {
    const args = process.argv.slice(2);
    const allow404 = args.includes('--allow-404');  // a site's own not-found page is a page to count, not a refusal
    const [url, w, wait = '3000', storage] = args.filter((x) => x !== '--allow-404');
    if (!url || !w) { console.error('usage: node tells.cjs <url> <width> [waitMs] [storageState.json] [--allow-404]'); process.exit(2); }
    const b = await chromium.launch();
    const ctx = await b.newContext({ viewport: { width: +w, height: +w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', ...(storage ? { storageState: storage } : {}) });
    const p = await ctx.newPage();
    let status = 0;
    try {
      const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      status = r ? r.status() : 0;
      const title = await p.title().catch(() => '');
      if ((status >= 400 && !(allow404 && status === 404)) || /just a moment|attention required|access denied|are you a robot/i.test(title)) { console.log(JSON.stringify({ res: 'REFUSED', status, url, width: +w })); await b.close(); return; }
      await p.waitForTimeout(+wait);
      const out = await p.evaluate(pageFn, +w);
      console.log(JSON.stringify({ res: 'OK', status, url, width: +w, ...out }));
    } catch (e) { console.log(JSON.stringify({ res: 'FAIL', status, url, width: +w, err: String(e).slice(0, 200) })); }
    await b.close();
  })();
}
