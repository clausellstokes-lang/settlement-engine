// tells.cjs, version 2 (2026-12-06): ONE counter for every page in the study, ours and theirs.
// It counts, on the rendered page, the devices and the wordings listed in TELLS-V2.md.
// A count is a CANDIDATE. The eye on the capture decides what is a tell (TELLS-V2.md, part 1).
// Version 1 is kept unchanged beside this file as tells-v1.cjs.
//
// WHAT CHANGED FROM VERSION 1 (all from reading/R4-tells-checked.md, parts 3 to 7)
// Every version 1 output field is still printed under the same name. Some now count by the
// narrower version 2 rule; the old rule's count is kept under a new name where it differs.
//  - out.v = 2 is new. out.groups names which fields count toward the version 2 candidate total
//    (tell), which are house law only (houseLaw), which are quality faults of every era (quality),
//    and which are reported but no longer counted (retired).
//  - w.stock: now the sum of two new lists, w.stockModel (model words: tapestry of, testament to,
//    pivotal, intricate, showcase, vibrant, nestled in ...) and w.stockSales (sales jargon:
//    seamless, leverage, unlock your ...). Bare fiction words (realm, journey, embark, delve,
//    harness, testament, powerful, immersive, robust, ultimate, truly, absolutely, curated,
//    bespoke, unveil, comprehensive) no longer count on their own.
//  - w.notJust: needs a frame word after the negative ("not just a", "not only the"), so
//    "not hostile, but wary" passes. The loose "not ..., but" form is gone.
//  - w.xNotY: same pattern as version 1; kept for the eye, not counted in the total.
//  - w.triadWords: lowercase items only, and read on chrome text only (see scope below).
//  - w.signpost, w.closers, w.whether, w.vague, w.benefit: narrowed to R4's exact patterns.
//    "Here is", "ultimately", "in other words", "no matter how", "hundreds of", "helps you",
//    "lets you", "designed to" and "to life" alone no longer count.
//  - w.emDashes: counts only a long dash between letters, so a lone dash in a table cell
//    (meaning none) does not count. The version 1 count is w.emDashesAll; w.emDashPer1k is new.
//    Dashes are weak alone and left out of the candidate total.
//  - w.emoji: counts \p{Emoji_Presentation} only. Typographic marks such as a star, a check or
//    crossed swords are counted apart in w.symbols.
//  - w.headingsTitleCase, w.buttonsTitleCase: chrome only; anything inside
//    [data-tells="name"] or the skip list is left out.
//  - New word fields: stockModel, stockSales, significance (A11), residue (A12), roundClaim (A13),
//    fantasyStock (A14), arrowLabels, midDotMeta, dashLabels, numberMarkers (A8),
//    genericCTA (A9), echoHeads (A10), boldLabels (A16), emDashPer1k, emDashesAll, symbols.
//  - New device fields: eyebrowHeads (A1), iconAboveHeading (A2), heroNumbers (A3),
//    genericFace (A4), violetGradients and glows (A5), accentWordHeads (A6), revealOnScroll (A7,
//    at load only), samePrimary and samePrimaryShare (A15), radiusTop and radiusShare (D1: one
//    radius on everything), lowContrastOnColour (D14 narrowed to grey on a coloured ground),
//    centredShare (D10 as a ratio).
//  - w.chrome and w.content: every word field again, on two scopes. Chrome is the visible
//    text blocks outside SKIP; content is the blocks inside it. Our own pages carry no
//    data-tells marks today, so on them content is only tables, code, quotes and the like.
//  - uniformHover (A7, second half) needs a pointer pass and is printed as null.
//  - D-side fields retired from the total but still printed: stickyBars (D17 half), bars and
//    barLike (D7, see heroNumbers), svgBig, svgDisplay, iconFont, smallIconImgs (D8, see
//    iconAboveHeading), capsLabels (D11, see eyebrowHeads), centredBlocks (D10, see centredShare),
//    fontFamilyCount and fontSizeCount (D12, see genericFace).
//
// CLI:    node tells.cjs <url> <width> [waitMs=3000] [storageState.json] [--allow-404]
//         prints ONE JSON line: {res:'OK'|'REFUSED'|'FAIL', v:2, status, url, width, d:{...}, w:{...}, hits:{...}, groups:{...}}
// Module: const { pageFn, GROUPS } = require('./tells.cjs');  const out = await page.evaluate(pageFn, width);
//         or page.evaluate(pageFn, { vw: width, content: '.rules-text' }) to read more of the page as content.
//
// Honest access only: the browser's own identity, no stealth. A refusal is final.

// Which fields count toward which total. Field names are d.* or w.*.
const GROUPS = {
  tell: [
    'd.roundedBoxes', 'd.shadows', 'd.gradients', 'd.gradientText', 'd.leftStripes', 'd.nest3plus', 'd.animated', 'd.glass',
    'd.lowContrastOnColour', 'd.eyebrowHeads', 'd.iconAboveHeading', 'd.heroNumbers', 'd.genericFace', 'd.violetGradients', 'd.glows',
    'd.accentWordHeads', 'd.revealOnScroll', 'd.samePrimary',
    'w.exclamations', 'w.emoji', 'w.notJust', 'w.noNo', 'w.triadWords', 'w.triadSentences', 'w.stock', 'w.signpost', 'w.closers',
    'w.whether', 'w.readyTo', 'w.vague', 'w.botVoice', 'w.benefit', 'w.colonReveal', 'w.significance', 'w.residue', 'w.roundClaim',
    'w.fantasyStock', 'w.arrowLabels', 'w.midDotMeta', 'w.dashLabels', 'w.numberMarkers', 'w.genericCTA', 'w.echoHeads', 'w.boldLabels',
    'w.headingsTitleCase', 'w.buttonsTitleCase', 'w.headingsColon',
  ],
  houseLaw: ['d.pills', 'd.pillButtons', 'd.callouts', 'd.tintedBoxes', 'd.smallCapsRule'],
  quality: ['d.tapSmall', 'd.noName', 'd.lowContrast'],
  retired: ['d.stickyBars', 'd.bars', 'd.barLike', 'd.svgBig', 'd.svgDisplay', 'd.iconFont', 'd.capsLabels', 'w.xNotY', 'w.emDashes', 'w.spacedEnDashes', 'w.symbols'],
};
// The version 1 candidate total, as house/scripts/build-tells-tsv.py summed it.
const GROUPS_V1 = {
  tell: ['d.roundedBoxes', 'd.shadows', 'd.gradients', 'd.gradientText', 'd.pills', 'd.pillButtons', 'd.callouts', 'd.tintedBoxes', 'd.leftStripes', 'd.bars', 'd.barLike',
    'd.svgBig', 'd.svgDisplay', 'd.iconFont', 'd.capsLabels', 'd.smallCapsRule', 'd.animated', 'd.glass', 'd.lowContrast', 'd.tapSmall', 'd.noName', 'd.nest3plus',
    'w.emDashes', 'w.spacedEnDashes', 'w.exclamations', 'w.emoji', 'w.notJust', 'w.xNotY', 'w.noNo', 'w.triadWords', 'w.triadSentences', 'w.stock', 'w.signpost', 'w.closers',
    'w.whether', 'w.readyTo', 'w.vague', 'w.botVoice', 'w.benefit', 'w.colonReveal', 'w.headingsTitleCase', 'w.buttonsTitleCase', 'w.headingsColon'],
};

// The argument is the viewport width, or { vw, content } where content is extra CSS selectors read as content scope.
// pageFn({ listPatterns: true }) returns the version 2 word patterns as [source, flags] without touching a page;
// other tools (house/scripts/own-words-source.mjs and own-words-output.mjs) read the same lists that way.
function pageFn(arg) {
  const opts = arg && typeof arg === 'object' ? arg : { vw: arg };
  const vw = opts.vw;
  // The version 2 word patterns (R4 part 7, exact text, with the counter's v1 forms where R4 keeps them).
  const PAT = {
    notJust: ["\\b(?:not|isn['’]t|aren['’]t|wasn['’]t|doesn['’]t|don['’]t) (?:just|only|merely|simply) (?:a|an|the|about|for)\\b|\\bmore than (?:just|a mere) (?:a|an)\\b|\\b(?:it|this|that)['’]s not (?:just )?(?:a|an|about)\\b[^.!?]{1,60}[.;,—–] ?(?:it|this|that)['’]s\\b", 'i'],
    xNotY: ['\\b[A-Za-z][A-Za-z-]+, not [A-Za-z][A-Za-z-]+', ''],
    noNo: ['\\bNo [a-z][a-z -]{1,24}[.,] No [a-z]', ''],
    triadWords: ["\\b[a-z][a-z'’-]{3,}, [a-z][a-z'’-]{3,},? (?:and|or) [a-z][a-z'’-]{3,}\\b", ''],
    triadSentences: ['(?:^|[.!?] )[A-Z][a-z]+\\. [A-Z][a-z]+\\. [A-Z][a-z]+\\.', ''],
    stockModel: ['\\b(?:delv(?:e|es|ed|ing) into|tapestry of|testament to|pivotal|intricate|intricacies|showcas(?:e|es|ed|ing)|underscor(?:e|es|ed|ing) (?:the|its|their|how)|meticulous(?:ly)?|bolster(?:s|ed)?|garner(?:s|ed)?|interplay|ever[- ]evolving|evolving landscape|in the heart of|nestled (?:in|among|within|between)|rich (?:cultural |storied )?(?:heritage|history|tapestry)|vibrant)\\b', 'i'],
    stockSales: ['\\b(?:seamless(?:ly)?|effortless(?:ly)?|elevate[sd]? (?:your|the)|unleash (?:your|the)|unlock (?:your|the|new|endless)|empower(?:s|ed|ing)?|supercharge[sd]?|streamline[sd]?|leverag(?:e|es|ed|ing)|cutting[- ]edge|game[- ]chang(?:er|ing)|next[- ]level|world[- ]class|state[- ]of[- ]the[- ]art|all[- ]in[- ]one|look no further|say goodbye to|harness(?:es|ed|ing)? the power|reimagin(?:e|es|ed|ing)|treasure trove|embark on (?:a|an|your) (?:journey|adventure|quest)|dive (?:in|into|deep)|deep dive|powerful (?:tools?|features?|generator|engine|platform)|intuitive (?:interface|design|tools?)|immersive (?:experience|worlds?)|stunning (?:visuals|maps|results|detail)|breathtaking|captivating)\\b', 'i'],
    signpost: ["(?:^|[.!?]\\s)(?:here['’]s (?:everything|what|how|why)|below,? you['’]ll find|in this (?:section|guide|article),? (?:we|you)|let['’]s (?:dive|take a (?:closer )?look|explore|break (?:it|this) down|walk through)|everything you need to (?:know|get started|run|build))", 'i'],
    closers: ['(?:^|[.!?]\\s)(?:in short|in summary|in conclusion|to sum up|at the end of the day|the bottom line|long story short|simply put)[,:]|\\bthe (?:result|best part|catch|upshot)\\?', 'i'],
    whether: ["\\bwhether you(?:['’]re| are) (?:a|an|new|just)\\b", 'i'],
    readyTo: ['\\bready to [a-z]+[^.?!\\n]{0,60}\\?|\\bget started (?:in|today|now|for free)\\b', 'i'],
    vague: ['\\b(?:countless|endless|limitless|infinite|boundless) (?:possibilities|options|combinations|adventures|worlds|stories|ideas|hours)\\b|\\ba myriad of\\b|\\ba wide (?:range|variety|array) of\\b|\\band (?:much|so much) more\\b', 'i'],
    botVoice: ["\\b(?:oops|whoops|uh[- ]oh|awesome|hooray|woohoo|yay|great news|you['’]re all set|happy [a-z]+ing)\\b", 'i'],
    benefit: ['\\b(?:at your fingertips|to the next level|in (?:mere |just )?seconds|with (?:just )?(?:a|one) (?:click|tap)|brings? (?:your|the) [a-z]+(?: [a-z]+)? to life|makes? it (?:easy|effortless|simple) to)\\b', 'i'],
    colonReveal: ["\\b(?:the (?:best part|result|catch|answer|truth|good news|short version)|here['’]s the thing):", 'i'],
    significance: ['\\b(?:stands? as a (?:testament|symbol|reminder)|plays? a (?:vital|pivotal|crucial|key|significant) role|underscores? (?:its|the|their) (?:importance|significance)|(?:a )?(?:lasting|enduring) legacy|indelible mark|setting the stage for|reflects? a broader)\\b', 'i'],
    residue: ["\\b(?:I hope this helps|great question|you['’]re absolutely right|as of my (?:last|latest) (?:update|knowledge)|as an AI\\b|feel free to (?:reach out|ask)|let me know if you['’]d like)|(?:^|\\s)(?:Certainly|Of course)!", 'i'],
    roundClaim: ['\\b\\d{1,3}(?:,000)+\\+|\\b\\d+(?:\\.\\d)?[kKmM]\\+|\\b(?:thousands|millions) of (?:users|players|GMs|game masters|creators|adventurers|worlds|settlements)\\b|\\btrusted by\\b', 'i'],
    fantasyStock: ['\\b(?:Elara|Eldoria|Elias|Thorne|Whispering (?:Woods|Pines|Hollow|Glade))\\b', ''],
    midDotMeta: ['\\S+ · \\S+(?: [^·]{0,20})? · \\S+', ''],
    dashLabels: ['^[A-Z][A-Z ]{2,}\\s[—–]\\s\\S', ''],
  };
  if (opts.listPatterns) return PAT;
  const out = { v: 2, d: {}, w: {}, hits: {} };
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
  const hue = (c) => { const r = c.r / 255, g = c.g / 255, b = c.b / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const dd = mx - mn; if (!dd) return -1; let h; if (mx === r) h = ((g - b) / dd) % 6; else if (mx === g) h = (b - r) / dd + 2; else h = (r - g) / dd + 4; h *= 60; return h < 0 ? h + 360 : h; };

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

  const allEls = Array.from(document.querySelectorAll('body *')).filter((e) => !(e.ownerSVGElement)).slice(0, 30000);
  const keep = [];
  const visible = new Set();
  for (const el of allEls) {
    const s = cs(el);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    keep.push([el, s, r]); visible.add(el);
  }

  const n = { boxes: 0, roundedBoxes: 0, roundedControls: 0, roundedMedia: 0, shadows: 0, insetShadows: 0, gradients: 0, gradientText: 0,
    pills: 0, pillButtons: 0, qPills: 0, leftStripes: 0, tintedBoxes: 0, callouts: 0, bars: 0, barLike: 0, svgBig: 0, svgDisplay: 0,
    iconFont: 0, smallIconImgs: 0, capsLabels: 0, smallCapsRule: 0, animated: 0, transitions: 0, glass: 0, stickyBars: 0,
    lowContrast: 0, contrastChecked: 0, contrastUnknown: 0, tapSmall: 0, tapSmallInline: 0, interactive: 0, noName: 0,
    textBlocks: 0, centredBlocks: 0, nestMax: 0, nest3plus: 0, uniformGrids: 0, uniformGridMax: 0,
    // version 2
    lowContrastOnColour: 0, heroNumbers: 0, violetGradients: 0, glows: 0, eyebrowHeads: 0, iconAboveHeading: 0, accentWordHeads: 0, revealOnScroll: 0 };
  const ex = { roundedBoxes: [], shadows: [], pills: [], callouts: [], leftStripes: [], bars: [], capsLabels: [], lowContrast: [], tapSmall: [], noName: [], uniformGrids: [], gradients: [],
    lowContrastOnColour: [], heroNumbers: [], violetGradients: [], glows: [], eyebrowHeads: [], iconAboveHeading: [], accentWordHeads: [], revealOnScroll: [], samePrimary: [] };
  const push = (k, v) => { if (ex[k].length < 5) ex[k].push(v); };
  const families = {}; const sizes = {};
  const boxEls = new Set();
  const radii = {};

  for (const [el, s, r] of keep) {
    const tag = el.tagName;
    const media = MEDIA.has(tag);
    const control = isControl(el) || (tag === 'A' && el.hasAttribute('href') && r.height <= 64);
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

    if (!media && !control && r.width >= 120 && r.height >= 48 && boxed) {
      n.boxes++; boxEls.add(el);
      if (round >= 6) { n.roundedBoxes++; const k = Math.round(round); radii[k] = (radii[k] || 0) + 1; push('roundedBoxes', Math.round(round) + 'px ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + sample(el)); }
    }
    if (control && round >= 6 && (boxed)) n.roundedControls++;
    if (media && round >= 6 && r.width >= 48) n.roundedMedia++;

    if (s.boxShadow && s.boxShadow !== 'none') {
      const parts = s.boxShadow.split(/,(?![^(]*\))/);
      if (parts.every((p) => /inset/.test(p))) n.insetShadows++; else { n.shadows++; push('shadows', tag.toLowerCase() + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + sample(el)); }
      // A5 glow: no offset, blur of 20px or more, a saturated colour
      for (const p of parts) {
        if (/inset/.test(p)) continue;
        const c = parse(p); const nums = (p.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g) || []).map(px);
        if (c && nums.length >= 3 && nums[0] === 0 && nums[1] === 0 && nums[2] >= 20 && chroma(c) >= 80 && c.a >= 0.15) { n.glows++; push('glows', tag.toLowerCase() + ' ' + p.trim().slice(0, 60) + ' ' + sample(el)); break; }
      }
    }
    if (grad && r.width >= 24 && r.height >= 8) {
      n.gradients++; push('gradients', tag.toLowerCase() + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + s.backgroundImage.slice(0, 70));
      // A5 violet-blue gradient: a colour stop with hue 220 to 290 and real colour in it
      const stops = (s.backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(parse).filter(Boolean);
      if (stops.some((c) => { const h = hue(c); return h >= 220 && h <= 290 && chroma(c) >= 40 && c.a >= 0.2; })) { n.violetGradients++; push('violetGradients', tag.toLowerCase() + ' ' + s.backgroundImage.slice(0, 70)); }
    }
    if (grad && /text/.test(s.webkitBackgroundClip || s.backgroundClip || '')) n.gradientText++;
    const bf = s.backdropFilter || s.webkitBackdropFilter;
    if (bf && bf !== 'none') n.glass++;
    if ((s.position === 'fixed' || s.position === 'sticky') && r.width >= vw * 0.8 && r.height <= 140 && boxed) n.stickyBars++;

    if (!media && r.height >= 14 && r.height <= 36 && r.width <= 260 && r.width >= 14 && round >= r.height / 2 - 1.5 && boxed && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
      const t = sample(el);
      if (t.length <= 30) {
        if (t === '?') n.qPills++;
        else if (inter) n.pillButtons++;
        else { n.pills++; push('pills', t || '(no text)'); }
      }
    }

    const left = sides[3], top = sides[0];
    const stripe = !control && vis[3] && left.w >= 3 && left.w >= top.w + 2 && r.height >= 24 && left.c && chroma(left.c) > 30;
    const tinted = !control && !media && bg && r.width >= 160 && r.height >= 28 && ((bg.a > 0.02 && bg.a < 0.45 && chroma(bg) > 24) || (bg.a >= 0.45 && chroma(bg) > 14 && lum(bg) > 0.72 && fillVisible));
    if (stripe) { n.leftStripes++; push('leftStripes', sample(el)); }
    if (tinted) n.tintedBoxes++;
    if (stripe && tinted) { n.callouts++; push('callouts', sample(el)); }

    if (tag === 'PROGRESS' || tag === 'METER' || el.getAttribute('role') === 'progressbar' || el.getAttribute('role') === 'meter') { n.bars++; push('bars', tag.toLowerCase() + ' ' + sample(el.parentElement || el)); }
    else if (!media && !control && r.height <= 14 && r.height >= 2 && r.width >= 40 && fillVisible && el.children.length === 0 && !ownText(el)) {
      const p = el.parentElement; if (p) { const pr = p.getBoundingClientRect(); const ps = cs(p); const pbg = parse(ps.backgroundColor);
        if (pr.height <= 18 && pr.width > r.width + 4 && pbg && pbg.a > 0.02) { n.barLike++; push('bars', 'bar-like ' + Math.round(r.width) + '/' + Math.round(pr.width) + ' ' + sample(p.parentElement || p)); } }
    }

    if (tag === 'svg' || tag === 'SVG') { if (r.width >= 20 && r.height >= 20) n.svgBig++; if (r.width >= 40 && r.height >= 40) n.svgDisplay++; }
    if (tag === 'IMG' && r.width <= 48 && r.height <= 48 && r.width >= 12) n.smallIconImgs++;
    if (/(^|\s)(fa[srbl]?|fa-[a-z-]+|material-icons[a-z-]*|bi-[a-z-]+|icon-[a-z-]+|glyphicon[a-z-]*)(\s|$)/.test(typeof el.className === 'string' ? el.className : '')) n.iconFont++;

    const t = ownText(el);
    if (t.length >= 2) {
      const fs = Math.round(px(s.fontSize) * 2) / 2;
      const fam = (s.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
      families[fam] = (families[fam] || 0) + t.length; sizes[fs] = (sizes[fs] || 0) + t.length;
      if (s.textTransform === 'uppercase' && fs <= 13) { n.capsLabels++; push('capsLabels', t.slice(0, 40)); }
      if (/small-caps/.test(s.fontVariantCaps || s.fontVariant || '')) n.smallCapsRule++;
      if (t.length >= 20) { n.textBlocks++; if (s.textAlign === 'center' || s.textAlign === '-webkit-center') n.centredBlocks++; }
      // A3 big-number stat: a run of 24px or more that is only a figure
      if (fs >= 24 && /\d/.test(t) && /^[\d,.%$+KMB×]+$/.test(t)) { n.heroNumbers++; push('heroNumbers', fs + 'px ' + t); }
      const col = parse(s.color);
      const own = bg && bg.a > 0.5 ? bg : behind(el);
      if (col && own && !hasImg) {
        n.contrastChecked++;
        const large = fs >= 24 || (fs >= 18.5 && (parseInt(s.fontWeight, 10) || 400) >= 700);
        const mix = col.a < 1 ? { r: col.r * col.a + own.r * (1 - col.a), g: col.g * col.a + own.g * (1 - col.a), b: col.b * col.a + own.b * (1 - col.a) } : col;
        const c = contrast(mix, own);
        if (c < (large ? 3 : 4.5)) {
          n.lowContrast++; push('lowContrast', c.toFixed(2) + ' ' + fs + 'px ' + t.slice(0, 40));
          // D14 narrowed: grey text on a coloured ground
          if (chroma(own) > 24 && chroma(mix) <= 24) { n.lowContrastOnColour++; push('lowContrastOnColour', c.toFixed(2) + ' ' + fs + 'px ' + t.slice(0, 40)); }
        }
      } else n.contrastUnknown++;
    }

    if (s.animationName && s.animationName !== 'none') n.animated++;
    if (px(s.transitionDuration) > 0 && /all|transform|opacity|box-shadow|translate|scale/.test(s.transitionProperty || '')) n.transitions++;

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

  for (const el of boxEls) {
    let depth = 0, p = el.parentElement;
    while (p) { if (boxEls.has(p)) depth++; p = p.parentElement; }
    if (depth > n.nestMax) n.nestMax = depth;
    if (depth >= 3) n.nest3plus++;
  }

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

  // ---- version 2: headings and what sits above and inside them ----
  const prevVisible = (el) => { let p = el.previousElementSibling; while (p && !visible.has(p)) p = p.previousElementSibling; return p; };
  const headsEls = Array.from(document.querySelectorAll('h1,h2,h3,h4')).filter((h) => visible.has(h));
  for (const h of headsEls) {
    const tg = h.tagName;
    const p = prevVisible(h);
    if (!p) continue;
    if (tg === 'H2' || tg === 'H3') {
      // A1 eyebrow: small text in capitals or wide-spaced right above the heading
      const ps = cs(p); const fs = px(ps.fontSize); const ls = px(ps.letterSpacing);
      const txt = (p.innerText || '').trim();
      if (txt && txt.length <= 60 && fs <= 13 && (ps.textTransform === 'uppercase' || (fs && ls / fs >= 0.05) || (txt === txt.toUpperCase() && /[A-Z]{3}/.test(txt)))) { n.eyebrowHeads++; push('eyebrowHeads', txt.slice(0, 30) + ' / ' + sample(h)); }
    }
    if (tg === 'H2' || tg === 'H3' || tg === 'H4') {
      // A2 icon tile above a heading
      const pt = p.tagName; const pr = p.getBoundingClientRect();
      const isIcon = pt === 'svg' || pt === 'SVG' || pt === 'IMG' || (pr.width < 80 && !(p.innerText || '').trim() && p.querySelectorAll('svg').length === 1);
      if (isIcon && pr.width < 120) { n.iconAboveHeading++; push('iconAboveHeading', pt.toLowerCase() + ' ' + Math.round(pr.width) + 'px / ' + sample(h)); }
    }
  }
  for (const h of headsEls.filter((x) => x.tagName === 'H1' || x.tagName === 'H2')) {
    // A6 one accented word: a child span whose colour, style or weight differs from the heading
    const hs = cs(h);
    const kid = Array.from(h.querySelectorAll('span,em,strong,b,i,mark')).find((k) => { if (!visible.has(k) || !(k.innerText || '').trim()) return false; const ks = cs(k); return ks.color !== hs.color || ks.fontStyle !== hs.fontStyle || ks.fontWeight !== hs.fontWeight || (ks.backgroundImage && ks.backgroundImage !== 'none'); });
    if (kid && (kid.innerText || '').trim().length < (h.innerText || '').trim().length) { n.accentWordHeads++; push('accentWordHeads', (kid.innerText || '').trim().slice(0, 20) + ' in ' + sample(h)); }
  }
  // A7 first half: blocks below the fold waiting, hidden or shifted, to be revealed on scroll
  const vh = window.innerHeight;
  const waiting = new Set();
  for (const el of allEls) {
    const s = cs(el);
    if (s.display === 'none') continue;
    const op = +s.opacity;
    let ty = 0; const m = /matrix\(([^)]+)\)/.exec(s.transform || ''); if (m) ty = +m[1].split(',')[5] || 0;
    if (!(op < 0.1 || (Math.abs(ty) >= 10 && op < 0.9))) continue;
    const r = el.getBoundingClientRect();
    if (r.top < vh || r.height <= 0) continue;
    if ((el.textContent || '').trim().length < 20) continue;
    let a = el.parentElement, inside = false; while (a) { if (waiting.has(a)) { inside = true; break; } a = a.parentElement; }
    if (inside) continue;
    waiting.add(el); n.revealOnScroll++; push('revealOnScroll', 'opacity ' + op + ' ty ' + Math.round(ty) + ' ' + sample(el));
  }

  // A15 every button primary
  const btnEls = Array.from(document.querySelectorAll('button,[role=button],a.btn,a.button,input[type=submit]')).filter((b) => visible.has(b));
  const bgroups = {};
  for (const b of btnEls) { const s = cs(b); const bg = parse(s.backgroundColor); if (!bg || bg.a < 0.5) continue; const k = s.backgroundColor + '|' + s.fontWeight + '|' + s.paddingTop + ' ' + s.paddingLeft; bgroups[k] = (bgroups[k] || 0) + 1; }
  const btop = Object.entries(bgroups).sort((a, b) => b[1] - a[1])[0];
  n.samePrimaryShare = btnEls.length ? Math.round(((btop ? btop[1] : 0) / btnEls.length) * 100) / 100 : 0;
  n.samePrimary = btnEls.length >= 3 && n.samePrimaryShare > 0.6 ? 1 : 0;
  if (btop) push('samePrimary', btop[1] + ' of ' + btnEls.length + ' ' + btop[0]);

  Object.assign(d, n);
  d.fontFamilies = Object.entries(families).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ':' + v);
  d.fontFamilyCount = Object.keys(families).length;
  d.fontSizeCount = Object.keys(sizes).length;
  d.docHeight = Math.round(document.documentElement.scrollHeight);
  d.elements = keep.length;
  // version 2 extras on the D side
  const rtop = Object.entries(radii).sort((a, b) => b[1] - a[1])[0];
  d.radiusTop = rtop ? +rtop[0] : 0;
  d.radiusShare = n.roundedBoxes ? Math.round((rtop[1] / n.roundedBoxes) * 100) / 100 : 0;
  d.centredShare = n.textBlocks ? Math.round((n.centredBlocks / n.textBlocks) * 100) / 100 : 0;
  const GENERIC = ['inter', 'roboto', 'arial', 'helvetica', 'helvetica neue', 'open sans', 'system-ui', 'segoe ui', '-apple-system', 'blinkmacsystemfont', 'sans-serif'];
  const firstFam = (el) => el ? (cs(el).fontFamily || '').split(',')[0].replace(/["']/g, '').trim().toLowerCase() : '';
  const h1 = headsEls.find((x) => x.tagName === 'H1') || headsEls[0];
  const bodyFam = firstFam(document.body); const headFam = h1 ? firstFam(h1) : bodyFam;
  d.genericFace = GENERIC.includes(bodyFam) && GENERIC.includes(headFam) ? 1 : 0;
  d.faces = bodyFam + ' / ' + headFam;
  d.uniformHover = null;
  out.examples = ex;

  // ---- words ----
  const RX = {};
  for (const [k, [src, fl]] of Object.entries(PAT)) RX[k] = new RegExp(src, fl);
  const text = (document.body.innerText || '').replace(/ /g, ' ');
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const wordsOf = (t) => (t.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const words = wordsOf(text);
  const w = out.w;
  w.words = words;
  const dashBetween = /[A-Za-z][  ]?—[  ]?[A-Za-z]/g;
  w.emDashes = (text.match(dashBetween) || []).length;
  w.spacedEnDashes = (text.match(/ – /g) || []).length;
  w.exclamations = (text.match(/!/g) || []).length;
  const emoji = {}; let pres = 0, sym = 0;
  for (const ch of (text.match(/\p{Extended_Pictographic}/gu) || [])) { if ('©®™'.indexOf(ch) >= 0) continue; emoji[ch] = (emoji[ch] || 0) + 1; if (/\p{Emoji_Presentation}/u.test(ch)) pres++; else sym++; }
  w.emoji = pres;
  w.emojiKinds = Object.entries(emoji).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + v).join(' ');

  const SENT = (l) => l.split(/(?<=[.!?])\s+(?=[A-Z"“])/);
  const LINE_KEYS = new Set(['triadSentences', 'noNo', 'notJust', 'dashLabels']);
  const WORD_KEYS = ['notJust', 'xNotY', 'noNo', 'triadWords', 'triadSentences', 'stock', 'signpost', 'closers', 'whether', 'readyTo', 'vague', 'botVoice', 'benefit', 'colonReveal',
    'stockModel', 'stockSales', 'significance', 'residue', 'roundClaim', 'fantasyStock', 'midDotMeta', 'dashLabels'];
  const test = (k, sn) => (k === 'stock' ? (RX.stockModel.test(sn) || RX.stockSales.test(sn)) : RX[k].test(sn));
  const countOn = (lns, keepHits) => {
    const sents = []; for (const l of lns) for (const sn of SENT(l)) sents.push(sn);
    const res = {}, hits = {};
    for (const k of WORD_KEYS) {
      res[k] = 0; hits[k] = [];
      const src = LINE_KEYS.has(k) ? lns : sents;
      for (const sn of src) if (test(k, sn)) { res[k]++; if (hits[k].length < 6) hits[k].push(sn.slice(0, 150)); }
    }
    return { res, hits };
  };

  // scope: chrome text against content text (R4 part 7)
  const SKIP = 'table, pre, code, kbd, blockquote, q, [data-tells="content"], [data-tells="skip"]' + (opts.content ? ', ' + opts.content : '');
  const BLOCK = 'h1,h2,h3,h4,h5,p,li,dt,dd,figcaption,label,summary,button,a,[role=button]';
  const cand = Array.from(document.querySelectorAll(BLOCK)).filter((e) => visible.has(e) && !e.querySelector('p,li,h1,h2,h3,h4'));
  const candSet = new Set(cand);
  const blocks = cand.filter((e) => { let a = e.parentElement; while (a) { if (candSet.has(a)) return false; a = a.parentElement; } return true; });
  const btext = (e) => (e.innerText || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  const chromeLines = blocks.filter((e) => !e.closest(SKIP)).map(btext).filter(Boolean);
  // content: the blocks inside SKIP, plus SKIP elements that hold no block (a bare table cell)
  const contentLines = blocks.filter((e) => e.closest(SKIP)).map(btext).filter(Boolean);
  for (const s of Array.from(document.querySelectorAll(SKIP)).filter((e) => visible.has(e) && !e.querySelector(BLOCK) && !e.parentElement.closest(SKIP))) { const t = btext(s); if (t) contentLines.push(t); }

  const whole = countOn(lines, true);
  const chrome = countOn(chromeLines, true);
  const content = countOn(contentLines, true);
  for (const k of WORD_KEYS) { w[k] = whole.res[k]; out.hits[k] = whole.hits[k]; }
  // W2 triads: chrome only in version 2
  w.triadWords = chrome.res.triadWords; out.hits.triadWords = chrome.hits.triadWords;
  out.hits.triadWordsContent = content.hits.triadWords;

  // headings and buttons: Title Case, capitals, a colon at the end (chrome only for Title Case)
  const titleCase = (s) => { const ws = s.split(/\s+/).filter((x) => /[A-Za-z]/.test(x)); if (ws.length < 3) return false; if (s === s.toUpperCase()) return false; const big = ws.filter((x) => x.replace(/[^A-Za-z]/g, '').length >= 4); return big.length >= 2 && big.every((x) => /^[^A-Za-z]*[A-Z]/.test(x)); };
  const headEls = Array.from(document.querySelectorAll('h1,h2,h3,h4,[role=heading]')).filter((h) => h.getClientRects().length);
  const heads = headEls.map((h) => (h.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const NAMESKIP = SKIP + ', [data-tells="name"]';
  const chromeHeads = headEls.filter((h) => !h.closest(NAMESKIP)).map((h) => (h.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  w.headings = heads.length;
  w.headingsTitleCase = chromeHeads.filter(titleCase).length;
  w.headingsAllCaps = heads.filter((h) => h.length >= 4 && h === h.toUpperCase() && /[A-Z]/.test(h)).length;
  w.headingsColon = heads.filter((h) => /:$/.test(h)).length;
  out.hits.headingsTitleCase = chromeHeads.filter(titleCase).slice(0, 6);
  const btnAll = Array.from(document.querySelectorAll('button,[role=button],a.btn,a.button,input[type=submit]')).filter((b) => b.getClientRects().length);
  const btns = btnAll.map((b) => (b.innerText || b.value || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const chromeBtns = btnAll.filter((b) => !b.closest(NAMESKIP)).map((b) => (b.innerText || b.value || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  w.buttons = btns.length;
  w.buttonsTitleCase = chromeBtns.filter(titleCase).length;
  w.h1 = Array.from(document.querySelectorAll('h1')).filter((h) => h.getClientRects().length).map((h) => (h.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 2).join(' | ').slice(0, 160);
  w.title = (document.title || '').slice(0, 120);
  const md = document.querySelector('meta[name=description]');
  w.metaDescription = md ? (md.getAttribute('content') || '').slice(0, 200) : '';

  // ---- version 2 word fields ----
  w.emDashesAll = (text.match(/—/g) || []).length;
  w.emDashPer1k = words ? Math.round((w.emDashes * 1000 / words) * 10) / 10 : 0;
  w.symbols = sym;
  // A8 template chrome
  const linkTexts = Array.from(document.querySelectorAll('a,button,[role=button]')).filter((e) => visible.has(e)).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const arrows = linkTexts.filter((t) => /[→↗»]\s*$/.test(t));
  w.arrowLabels = arrows.length; out.hits.arrowLabels = arrows.slice(0, 6);
  const markers = [];
  for (const [el, s] of keep) { const t = ownText(el); if (t && px(s.fontSize) >= 16 && /^\s*0[1-9]\s*$/.test(t)) markers.push(t); }
  w.numberMarkers = markers.length; out.hits.numberMarkers = markers.slice(0, 6);
  // A9 generic call-to-action labels
  const ctas = linkTexts.filter((t) => /^(?:get started|learn more|read more|try (?:it )?now|sign up)\b/i.test(t));
  w.genericCTA = ctas.length; out.hits.genericCTA = ctas.slice(0, 6);
  // A10 heading echoed by the next block: share of the heading's words of four letters or more found in the next block, over 0.4
  const STOP = new Set(['this', 'that', 'with', 'your', 'from', 'what', 'have', 'they', 'them', 'their', 'there', 'were', 'will', 'into', 'than', 'then', 'when', 'where', 'which', 'about']);
  const keyWords = (t) => new Set((t.toLowerCase().match(/[a-z][a-z'’-]{3,}/g) || []).filter((x) => !STOP.has(x)));
  const echoes = [];
  for (const h of headsEls) {
    const hw = keyWords(h.innerText || ''); if (hw.size < 2) continue;
    let nx = h.nextElementSibling; while (nx && !visible.has(nx)) nx = nx.nextElementSibling;
    if (!nx) continue;
    const nw = keyWords(nx.innerText || ''); if (!nw.size) continue;
    let shared = 0; for (const x of hw) if (nw.has(x)) shared++;
    if (shared / hw.size > 0.4) echoes.push(sample(h) + ' / ' + sample(nx));
  }
  w.echoHeads = echoes.length; out.hits.echoHeads = echoes.slice(0, 6);
  // A16 bold-label lists
  const bl = [];
  for (const e of Array.from(document.querySelectorAll('li,p')).filter((x) => visible.has(x))) {
    let first = e.firstChild; while (first && first.nodeType === 3 && !first.nodeValue.trim()) first = first.nextSibling;
    if (!first || first.nodeType !== 1 || !/^(STRONG|B)$/.test(first.tagName)) continue;
    const bt = (first.innerText || '').trim(); const after = first.nextSibling && first.nextSibling.nodeType === 3 ? first.nextSibling.nodeValue : '';
    if (/:$/.test(bt) || /^\s*:/.test(after)) bl.push(sample(e));
  }
  w.boldLabels = bl.length; out.hits.boldLabels = bl.slice(0, 6);

  // the two scopes, every word field
  const scoped = (r, lns) => Object.assign({ words: wordsOf(lns.join('\n')), emDashes: (lns.join('\n').match(dashBetween) || []).length }, r.res);
  w.chrome = scoped(chrome, chromeLines);
  w.content = scoped(content, contentLines);
  out.hits.content = Object.fromEntries(Object.entries(content.hits).filter(([, v]) => v.length));
  return out;
}

const PATTERNS = pageFn({ listPatterns: true });
module.exports = { pageFn, GROUPS, GROUPS_V1, PATTERNS };

if (require.main === module) {
  const { chromium } = require('playwright');
  (async () => {
    const args = process.argv.slice(2);
    const allow404 = args.includes('--allow-404');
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
      if ((status >= 400 && !(allow404 && status === 404)) || /just a moment|attention required|access denied|are you a robot/i.test(title)) { console.log(JSON.stringify({ res: 'REFUSED', v: 2, status, url, width: +w })); await b.close(); return; }
      await p.waitForTimeout(+wait);
      const out = await p.evaluate(pageFn, +w);
      console.log(JSON.stringify({ res: 'OK', status, url, width: +w, ...out, groups: GROUPS }));
    } catch (e) { console.log(JSON.stringify({ res: 'FAIL', v: 2, status, url, width: +w, err: String(e).slice(0, 200) })); }
    await b.close();
  })();
}
