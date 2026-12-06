// anatomy.cjs: the SECOND instrument, for every page in the study, ours and theirs.
// tells.cjs counts signs; this one measures what a page is made of:
//   type, colour, icons, pictures, wording, controls (dropdowns and the rest), layout,
//   and which pieces of common furniture the page has or leaves out.
// A measure is a starting point for the eye, not a verdict.
//
// CLI:    node anatomy.cjs <url> <width> [waitMs=3000] [storageState.json] [--allow-404] [--open]
//         prints ONE JSON line: {res:'OK'|'REFUSED'|'FAIL', status, url, width, a:{...}}
//         --open  also opens each custom dropdown once, reads its options and closes it (nothing is chosen)
// Module: const { pageFn2, openCustom } = require('./anatomy.cjs');  const a = await page.evaluate(pageFn2, width);
//         (a frame works too: frame.evaluate(pageFn2, width))
//
// Honest access only: the browser's own identity, no stealth. A refusal is final.

function pageFn2(vw) {
  const A = { type: {}, colour: {}, icons: {}, images: {}, language: {}, controls: {}, layout: {}, furniture: {} };
  const de = document.documentElement, body = document.body || de;
  const docW = Math.max(de.scrollWidth, body.scrollWidth, innerWidth);
  const docH = Math.max(de.scrollHeight, body.scrollHeight, innerHeight);
  const docArea = Math.max(1, docW * docH);
  const vh = innerHeight;
  const csCache = new Map();
  const cs = (el) => { let c = csCache.get(el); if (!c) { c = getComputedStyle(el); csCache.set(el, c); } return c; };
  const shown = (el) => { if (!el || !el.getClientRects || !el.getClientRects().length) return false; const c = cs(el); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const cv = document.createElement('canvas').getContext('2d');
  const colCache = new Map();
  const col = (s) => {
    if (colCache.has(s)) return colCache.get(s);
    let o = parse(s);
    if (!o && cv && s) { try { cv.fillStyle = '#000000'; cv.fillStyle = s; const v = cv.fillStyle; o = v[0] === '#' ? { r: parseInt(v.slice(1, 3), 16), g: parseInt(v.slice(3, 5), 16), b: parseInt(v.slice(5, 7), 16), a: 1 } : parse(v); } catch (e) { o = null; } }
    colCache.set(s, o); return o;
  };
  const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  const unhex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) });
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const hsl = (c) => { const r = c.r / 255, g = c.g / 255, b = c.b / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return { h, s, l }; };
  const add = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
  const top = (m, n, total) => Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, total ? +(v / total).toFixed(3) : v]);
  const clean = (s, n) => (s || '').replace(/\s+/g, ' ').trim().slice(0, n || 60);
  const med = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const firstFam = (ff) => clean((ff || '').split(',')[0].replace(/["']/g, ''), 40);
  const firstShown = (sel) => { try { return Array.from(document.querySelectorAll(sel)).find(shown); } catch (e) { return null; } };
  const has = (sel) => { try { return Array.from(document.querySelectorAll(sel)).some(shown); } catch (e) { return false; } };

  // ---- TYPE and TEXT COLOUR: every visible run of text, weighed by its length
  const fam = new Map(), sizes = new Map(), combos = new Map(), tcol = new Map(), weights = new Map();
  let chars = 0, italic = 0, upper = 0, fsChars = 0;
  const tw = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  let nd, guard = 0;
  const topCache = new Map();
  while ((nd = tw.nextNode()) && guard++ < 60000) {
    const t = nd.nodeValue; if (!t || !t.trim()) continue;
    const el = nd.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(el.tagName)) continue;
    if (!shown(el)) continue;
    const c = cs(el); const n = t.trim().length;
    const fs = parseFloat(c.fontSize) || 16;
    const f = firstFam(c.fontFamily), sz = Math.round(fs * 10) / 10;
    chars += n; add(fam, f, n); add(sizes, sz, n); add(weights, c.fontWeight, n);
    add(combos, [f, sz, c.fontWeight, c.fontStyle === 'italic' ? 'i' : 'n', c.textTransform === 'uppercase' ? 'U' : '-', c.letterSpacing === 'normal' ? 0 : +(parseFloat(c.letterSpacing) / fs).toFixed(3), c.lineHeight === 'normal' ? 'normal' : +(parseFloat(c.lineHeight) / fs).toFixed(2)].join('|'), n);
    if (c.fontStyle === 'italic') italic += n;
    if (c.textTransform === 'uppercase' || (n > 3 && t === t.toUpperCase() && /[A-Z]/.test(t))) upper += n;
    const k = col(c.color); if (k) add(tcol, hex(k), n);
    let ty = topCache.get(el); if (ty === undefined) { ty = el.getBoundingClientRect().top + scrollY; topCache.set(el, ty); }
    if (ty < vh) fsChars += n;
  }
  const faces = new Map();
  try { document.fonts.forEach((ff) => { const k = clean(ff.family.replace(/["']/g, ''), 40); const o = faces.get(k) || { n: 0, loaded: 0 }; o.n++; if (ff.status === 'loaded') o.loaded++; faces.set(k, o); }); } catch (e) {}
  A.type.chars = chars;
  A.type.families = top(fam, 6, chars).map(([k, v]) => ({ name: k, share: v, web: faces.has(k) ? faces.get(k).loaded + '/' + faces.get(k).n + ' faces' : 'system or fallback' }));
  A.type.familyCount = fam.size;
  A.type.webFamilies = Array.from(faces.entries()).map(([k, o]) => k + ' ' + o.loaded + '/' + o.n).slice(0, 12);
  A.type.sizes = top(sizes, 8, chars);
  A.type.sizeCount = sizes.size;
  A.type.weights = top(weights, 5, chars);
  A.type.combos = top(combos, 6, chars);
  A.type.italicShare = +(italic / Math.max(1, chars)).toFixed(3);
  A.type.capsShare = +(upper / Math.max(1, chars)).toFixed(3);
  const bodyC = ((top(combos, 1)[0] || [''])[0] || '').split('|');
  A.type.body = { family: bodyC[0] || '', size: +bodyC[1] || 0, weight: bodyC[2] || '', lineHeight: bodyC[6] || '' };
  const cpls = [], pws = [];
  Array.from(document.querySelectorAll('p, li, dd')).slice(0, 4000).forEach((p) => { const t = (p.innerText || '').trim(); if (t.length < 150 || !shown(p)) return; const c = cs(p); const fs = parseFloat(c.fontSize) || 16; const lh = c.lineHeight === 'normal' ? fs * 1.2 : parseFloat(c.lineHeight); const r = p.getBoundingClientRect(); const lines = Math.max(1, Math.round(r.height / lh)); if (lines < 2) return; cpls.push(t.length / lines); pws.push(r.width); });
  A.type.measure = Math.round(med(cpls)); A.type.paraWidth = Math.round(med(pws)); A.type.paras = cpls.length;
  const styleOf = (el) => { if (!el) return null; const c = cs(el); const k = col(c.color); const fs = parseFloat(c.fontSize) || 16; return { text: clean(el.innerText, 70), family: firstFam(c.fontFamily), size: Math.round(fs), weight: c.fontWeight, italic: c.fontStyle === 'italic', upper: c.textTransform === 'uppercase', spacing: c.letterSpacing === 'normal' ? 0 : +(parseFloat(c.letterSpacing) / fs).toFixed(3), lh: c.lineHeight === 'normal' ? 'normal' : +(parseFloat(c.lineHeight) / fs).toFixed(2), colour: k ? hex(k) : '' }; };
  A.type.h1 = styleOf(firstShown('h1')); A.type.h2 = styleOf(firstShown('h2')); A.type.h3 = styleOf(firstShown('h3'));
  const fh = new Map();
  try { performance.getEntriesByType('resource').forEach((e) => { if (/\.(woff2?|ttf|otf|eot)(\?|#|$)/i.test(e.name)) { try { add(fh, new URL(e.name).host, 1); } catch (x) {} } }); } catch (e) {}
  A.type.fontHosts = top(fh, 5);

  // ---- COLOUR: grounds by painted area, borders by count, pictures set as backgrounds
  const bg = new Map(), bd = new Map(); const grads = [];
  let bgImgs = 0, bgArea = 0, fsMedia = 0;
  const all = body.getElementsByTagName('*');
  const N = Math.min(all.length, 20000);
  for (let i = 0; i < N; i++) {
    const el = all[i]; if (!shown(el)) continue;
    const c = cs(el); const r = el.getBoundingClientRect();
    const area = Math.max(0, Math.min(r.width, docW)) * Math.max(0, Math.min(r.height, docH)); if (area < 16) continue;
    const b = col(c.backgroundColor); if (b && b.a >= 0.5) add(bg, hex(b), area);
    const bi = c.backgroundImage || '';
    if (bi.indexOf('gradient') >= 0 && grads.length < 40) grads.push(bi.slice(0, 140));
    if (bi.indexOf('url(') >= 0 && r.width >= 100 && r.height >= 100) { bgImgs++; bgArea += area; }
    const side = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' ? c.borderTopColor : parseFloat(c.borderBottomWidth) > 0 && c.borderBottomStyle !== 'none' ? c.borderBottomColor : parseFloat(c.borderLeftWidth) > 0 && c.borderLeftStyle !== 'none' ? c.borderLeftColor : null;
    if (side) { const k = col(side); if (k && k.a > 0.2) add(bd, hex(k), 1); }
  }
  const gb = [body, de].map((e) => col(cs(e).backgroundColor)).find((k) => k && k.a >= 0.5) || { r: 255, g: 255, b: 255, a: 1 };
  A.colour.pageGround = hex(gb);
  A.colour.backgrounds = top(bg, 8, docArea);
  const mainG = (A.colour.backgrounds[0] && A.colour.backgrounds[0][1] >= 0.5) ? unhex(A.colour.backgrounds[0][0]) : gb;
  A.colour.ground = hex(mainG); A.colour.groundLum = +lum(mainG).toFixed(3); A.colour.scheme = lum(mainG) < 0.18 ? 'dark' : 'light';
  A.colour.text = top(tcol, 8, chars);
  A.colour.textColours = tcol.size;
  A.colour.borders = top(bd, 5);
  const sat = new Map();
  const consider = (hx, weight, where) => { const q = hsl(unhex(hx)); if (q.s >= 0.35 && q.l >= (where === 'text' ? 0.28 : 0.18) && q.l <= 0.85) { const o = sat.get(hx) || { w: 0, where: {}, hue: Math.round(q.h) }; o.w += weight; o.where[where] = 1; sat.set(hx, o); } };
  bg.forEach((v, k) => consider(k, v / docArea, 'ground')); tcol.forEach((v, k) => consider(k, v / Math.max(1, chars), 'text')); bd.forEach((v, k) => consider(k, v / 2000, 'border'));
  A.colour.accents = Array.from(sat.entries()).sort((a, b) => b[1].w - a[1].w).slice(0, 8).map(([k, o]) => ({ hex: k, w: +o.w.toFixed(4), hue: o.hue, where: Object.keys(o.where).join('+') }));
  const hueB = new Set(); sat.forEach((o) => { if (o.w >= 0.002) hueB.add(Math.floor(((o.hue + 15) % 360) / 30)); });
  A.colour.hueFamilies = hueB.size;
  const lk = new Map();
  Array.from(document.querySelectorAll('p a, li a, td a')).slice(0, 400).forEach((a) => { if (!shown(a)) return; const k = col(cs(a).color); if (k) add(lk, hex(k) + ((cs(a).textDecorationLine || '').indexOf('underline') >= 0 ? ' underlined' : ''), 1); });
  A.colour.links = top(lk, 3);
  A.colour.gradients = grads.length; A.colour.gradientSamples = Array.from(new Set(grads)).slice(0, 3);
  let best = null;
  Array.from(document.querySelectorAll('button, a[href], [role=button], input[type=submit], input[type=button]')).slice(0, 3000).forEach((el) => { if (!shown(el)) return; const r = el.getBoundingClientRect(); if (r.height < 24 || r.height > 76 || r.width < 56 || r.width > 420) return; const c = cs(el); const b = col(c.backgroundColor); if (!b || b.a < 0.5) return; const q = hsl(b); const score = (q.s + 0.15) * Math.min(1, r.width * r.height / 9000) * (r.top + scrollY < 2 * vh ? 1.5 : 1) * (lum(b) > 0.92 ? 0.3 : 1); if (!best || score > best.score) best = { score, el, b, c, r }; });
  if (best) { const k = col(best.c.color); A.colour.primaryButton = { text: clean(best.el.innerText || best.el.value, 40), ground: hex(best.b), ink: k ? hex(k) : '', radius: best.c.borderTopLeftRadius, h: Math.round(best.r.height), w: Math.round(best.r.width), family: firstFam(best.c.fontFamily), size: Math.round(parseFloat(best.c.fontSize)), weight: best.c.fontWeight, upper: best.c.textTransform === 'uppercase', spacing: best.c.letterSpacing, shadow: best.c.boxShadow !== 'none', border: parseFloat(best.c.borderTopWidth) > 0 }; }
  A.colour.themeToggle = !!Array.from(document.querySelectorAll('button, a, [role=switch], [role=button]')).slice(0, 2500).find((e) => /dark mode|light mode|night mode|toggle theme|switch theme|colour scheme|color scheme/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.title || '') + ' ' + (e.innerText || '').slice(0, 30)));

  // ---- ICONS
  const svgs = Array.from(document.querySelectorAll('svg')).filter(shown);
  const imgs = Array.from(document.querySelectorAll('img')).filter(shown);
  let sSmall = 0, sMid = 0, sLarge = 0, stroke = 0, filled = 0, uses = 0, bigSvg = 0, bigSvgArea = 0; const vb = new Map();
  const iconEls = [];
  svgs.forEach((s) => { const r = s.getBoundingClientRect(); const m = Math.max(r.width, r.height); if (m > 48) { bigSvg++; bigSvgArea += Math.min(r.width, docW) * r.height; return; } if (m < 6) return; iconEls.push(s); if (m <= 16) sSmall++; else if (m <= 24) sMid++; else sLarge++; const c = cs(s); const hasStroke = (s.getAttribute('stroke') && s.getAttribute('stroke') !== 'none') || (c.stroke && c.stroke !== 'none'); const noFill = s.getAttribute('fill') === 'none' || c.fill === 'none'; if (hasStroke && noFill) stroke++; else filled++; const v = s.getAttribute('viewBox'); if (v) add(vb, v, 1); if (s.querySelector('use')) uses++; });
  A.icons.svg = { le16: sSmall, le24: sMid, le48: sLarge, stroke, filled, sprites: uses, viewBoxes: top(vb, 3) };
  const libs = { 'font-awesome': 'i[class*="fa-"], span[class*="fa-"], i.fa, i.fas, i.far, i.fab', 'material': '.material-icons, [class*="material-symbols"]', 'bootstrap-icons': 'i[class^="bi-"], i[class*=" bi-"]', 'rpg-awesome': 'i.ra, span.ra', 'game-icons': '[class*="game-icon"]', 'glyphicon': '[class*="glyphicon"]', 'other-icon-class': 'i[class*="icon"], span[class^="icon-"], span[class*=" icon-"]' };
  A.icons.fonts = {}; let fontIcons = 0;
  Object.keys(libs).forEach((k) => { let n = 0; try { n = Array.from(document.querySelectorAll(libs[k])).filter(shown).length; } catch (e) {} if (n) { A.icons.fonts[k] = n; fontIcons += n; } });
  const ext = (u) => { const m = /\.(png|jpe?g|webp|avif|gif|svg)(\?|#|$)/i.exec(u || ''); return m ? m[1].toLowerCase().replace('jpeg', 'jpg') : (/^data:image\/svg/.test(u || '') ? 'svg' : /^data:/.test(u || '') ? 'data' : 'other'); };
  let smallImg = 0; const smallExt = new Map();
  let bigImgs = 0, imgArea = 0, altMissing = 0, altEmpty = 0, lazy = 0, broken = 0, largest = null; const iext = new Map();
  imgs.forEach((im) => {
    const r = im.getBoundingClientRect(); const m = Math.max(r.width, r.height); const src = im.currentSrc || im.src;
    if (m <= 48) { if (r.width >= 8) { smallImg++; add(smallExt, ext(src), 1); iconEls.push(im); } return; }
    bigImgs++; const ar = Math.min(r.width, docW) * r.height; imgArea += ar; add(iext, ext(src), 1);
    if (!im.hasAttribute('alt')) altMissing++; else if (!im.getAttribute('alt').trim()) altEmpty++;
    if (im.loading === 'lazy') lazy++; if (im.complete && im.naturalWidth === 0) broken++;
    if (!largest || ar > largest.ar) largest = { ar, w: Math.round(r.width), h: Math.round(r.height), nat: im.naturalWidth + 'x' + im.naturalHeight, alt: clean(im.getAttribute('alt'), 60) };
    const ty = r.top + scrollY; if (ty < vh) fsMedia += Math.min(r.width, docW) * Math.max(0, Math.min(r.bottom + scrollY, vh) - Math.max(ty, 0));
  });
  A.icons.smallImages = smallImg; A.icons.smallImageFormats = top(smallExt, 4);
  const where = { nav: 0, control: 0, heading: 0, list: 0, other: 0 };
  iconEls.forEach((e) => { if (e.closest('nav, [role=navigation]')) where.nav++; else if (e.closest('button, [role=button], a')) where.control++; else if (e.closest('h1,h2,h3,h4')) where.heading++; else if (e.closest('li, dt')) where.list++; else where.other++; });
  A.icons.where = where; A.icons.total = iconEls.length + fontIcons;
  let emo = 0;
  try { const re = /\p{Extended_Pictographic}/gu; Array.from(document.querySelectorAll('nav a, button, h1, h2, h3, [role=tab], label')).slice(0, 1500).forEach((e) => { if (!shown(e)) return; const m = (e.innerText || '').match(re); if (m) emo += m.length; }); } catch (e) {}
  A.icons.emojiInChrome = emo;

  // ---- PICTURES and other media
  const vids = Array.from(document.querySelectorAll('video')).filter(shown); const cvs = Array.from(document.querySelectorAll('canvas')).filter(shown); const ifr = Array.from(document.querySelectorAll('iframe')).filter(shown);
  let otherArea = 0; vids.concat(cvs).forEach((e) => { const r = e.getBoundingClientRect(); otherArea += Math.min(r.width, docW) * r.height; const ty = r.top + scrollY; if (ty < vh) fsMedia += Math.min(r.width, docW) * Math.max(0, Math.min(r.bottom + scrollY, vh) - Math.max(ty, 0)); });
  const ifh = new Map(); ifr.forEach((f) => { try { add(ifh, new URL(f.src).host, 1); } catch (e) { add(ifh, '(no address)', 1); } });
  A.images = { count: bigImgs, areaShare: +Math.min(1, imgArea / docArea).toFixed(3), formats: top(iext, 6), altMissing, altEmpty, lazy, broken, largest: largest ? { w: largest.w, h: largest.h, natural: largest.nat, alt: largest.alt } : null, cssBackgrounds: bgImgs, cssBgShare: +Math.min(1, bgArea / docArea).toFixed(3), video: vids.length, videoAutoplay: vids.filter((v) => v.autoplay).length, canvas: cvs.length, iframes: ifr.length, iframeHosts: top(ifh, 4), bigSvg, bigSvgShare: +Math.min(1, bigSvgArea / docArea).toFixed(3), mediaShare: +Math.min(1, (imgArea + otherArea + bigSvgArea) / docArea).toFixed(3), firstScreenMediaShare: +Math.min(1, fsMedia / Math.max(1, docW * vh)).toFixed(3) };

  // ---- WORDING
  const text = (body.innerText || '');
  const wordsArr = text.match(/[A-Za-z][A-Za-z'’\-]*/g) || [];
  const W = wordsArr.length;
  const sents = text.split(/[.!?]+\s+|\n+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 4);
  const syl = (w) => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = w.match(/[aeiouy]{1,2}/g); return m ? m.length : 1; };
  let syls = 0, longW = 0; const sample = wordsArr.slice(0, 6000); sample.forEach((w) => { const s = syl(w); syls += s; if (s >= 3) longW++; });
  const sentWords = sents.slice(0, 600).map((s) => (s.match(/[A-Za-z][A-Za-z'’\-]*/g) || []).length).filter((n) => n > 0);
  const asl = sentWords.length ? sentWords.reduce((a, b) => a + b, 0) / sentWords.length : 0;
  const asw = sample.length ? syls / sample.length : 0;
  const per1000 = (re) => +(((text.match(re) || []).length) * 1000 / Math.max(1, W)).toFixed(1);
  A.language.words = W; A.language.firstScreenChars = fsChars; A.language.sentences = sents.length; A.language.avgSentence = +asl.toFixed(1);
  A.language.longWordShare = +(longW / Math.max(1, sample.length)).toFixed(3);
  A.language.readingEase = sents.length >= 5 ? Math.round(206.835 - 1.015 * asl - 84.6 * asw) : null;
  A.language.you = per1000(/\b(you|your|yours|you're|you’re|you'll|you’ll)\b/gi); A.language.we = per1000(/\b(we|our|ours|us|we're|we’re|we've|we’ve)\b/gi);
  A.language.questions = (text.match(/\?/g) || []).length; A.language.exclaims = (text.match(/!/g) || []).length;
  A.language.numerals = per1000(/\b\d[\d,.]*\b/g);
  const isBtnLike = (el) => { const c = cs(el); const b = col(c.backgroundColor); const r = el.getBoundingClientRect(); return r.height >= 24 && r.height <= 76 && ((b && b.a >= 0.5 && parseFloat(c.paddingLeft) >= 8) || (parseFloat(c.borderTopWidth) >= 1 && parseFloat(c.paddingLeft) >= 10)); };
  const cta = new Map(); let fsCtas = 0;
  Array.from(document.querySelectorAll('button, [role=button], input[type=submit], input[type=button], a[href]')).slice(0, 3000).forEach((el) => { if (!shown(el)) return; if (el.tagName === 'A' && !isBtnLike(el)) return; const t = clean(el.innerText || el.value || el.getAttribute('aria-label'), 40); if (!t || t.length < 2) return; add(cta, t, 1); if (el.getBoundingClientRect().top + scrollY < vh) fsCtas++; });
  A.language.ctas = top(cta, 20); A.language.ctaKinds = cta.size; A.language.firstScreenCtas = fsCtas;
  const verbs = new Map(); cta.forEach((v, k) => add(verbs, k.split(' ')[0].toLowerCase(), v)); A.language.ctaFirstWords = top(verbs, 12);
  A.language.headings = Array.from(document.querySelectorAll('h1, h2, h3')).filter(shown).slice(0, 40).map((h) => h.tagName.toLowerCase() + ': ' + clean(h.innerText, 80));
  const navEl = firstShown('header nav, nav, [role=navigation]');
  A.language.nav = navEl ? Array.from(new Set(Array.from(navEl.querySelectorAll('a, button')).filter(shown).map((a) => clean(a.innerText, 28)).filter(Boolean))).slice(0, 24) : [];
  A.language.placeholders = Array.from(document.querySelectorAll('input[placeholder], textarea[placeholder]')).filter(shown).slice(0, 15).map((i) => clean(i.placeholder, 50));
  A.language.labels = Array.from(document.querySelectorAll('label')).filter(shown).slice(0, 40).map((l) => clean(l.innerText, 40)).filter(Boolean);
  const terms = ['world', 'campaign', 'settlement', 'town', 'city', 'village', 'map', 'character', 'npc', 'generate', 'generator', 'random', 'roll', 'seed', 'export', 'pdf', 'print', 'share', 'player', 'gm', 'dm', 'game master', 'free', 'premium', 'pro', 'subscribe', 'upgrade', 'sign up', 'log in', 'sign in', 'create', 'build', 'forge', 'ai'];
  A.language.terms = {}; const low = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
  terms.forEach((t) => { const n = low.split(new RegExp('\\b' + t.replace(/ /g, '\\s') + 's?\\b')).length - 1; if (n) A.language.terms[t] = n; });

  // ---- CONTROLS: dropdowns first, then the rest
  const labelOf = (el) => {
    let t = el.getAttribute('aria-label') || '';
    if (!t && el.getAttribute('aria-labelledby')) t = el.getAttribute('aria-labelledby').split(/\s+/).map((id) => { const x = document.getElementById(id); return x ? x.innerText : ''; }).join(' ');
    if (!t && el.id) { try { const l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l) t = l.innerText; } catch (e) {} }
    if (!t) { const l = el.closest('label'); if (l) t = l.innerText; }
    if (!t) { const p = el.previousElementSibling; if (p && shown(p) && (p.innerText || '').length < 80) t = p.innerText; }
    if (!t && el.parentElement) { const p = el.parentElement.previousElementSibling; if (p && shown(p) && (p.innerText || '').length < 80) t = p.innerText; }
    if (!t) t = el.getAttribute('name') || el.getAttribute('placeholder') || el.title || '';
    return clean(t, 60);
  };
  const special = /^(-+|—+|\.\.\.|select\b|choose\b|pick\b|any\b|all\b|none\b|random\b|default\b|auto\b)/i;
  const sels = Array.from(document.querySelectorAll('select'));
  const selShown = sels.filter(shown);
  A.controls.selects = sels.filter((s) => shown(s) || (s.options && s.options.length > 1)).slice(0, 60).map((s) => {
    const opts = Array.from(s.options).map((o) => clean(o.textContent, 40));
    const plain = opts.filter((o) => o && !special.test(o));
    const alpha = plain.length >= 4 && plain.every((o, i) => i === 0 || plain[i - 1].localeCompare(o, undefined, { sensitivity: 'base' }) <= 0);
    return { label: labelOf(s), shown: shown(s), n: opts.length, groups: Array.from(s.querySelectorAll('optgroup')).map((g) => clean(g.label, 30)).slice(0, 12), selected: s.selectedIndex >= 0 && s.options[s.selectedIndex] ? clean(s.options[s.selectedIndex].textContent, 40) : '', options: opts.slice(0, 30), multiple: !!s.multiple, alpha, special: opts.filter((o) => special.test(o)).slice(0, 4) };
  });
  A.controls.selectCount = selShown.length;
  A.controls.selectOptionsMedian = med(selShown.map((s) => s.options.length)); A.controls.selectOptionsMax = selShown.reduce((m, s) => Math.max(m, s.options.length), 0);
  A.controls.custom = Array.from(document.querySelectorAll('[role=combobox], [aria-haspopup=listbox], [aria-haspopup=menu], [aria-haspopup=true], [role=listbox]')).filter((e) => shown(e) && e.tagName !== 'SELECT').slice(0, 40).map((e) => ({ label: labelOf(e) || clean(e.innerText, 40), text: clean(e.innerText, 40), role: e.getAttribute('role') || e.tagName.toLowerCase(), popup: e.getAttribute('aria-haspopup') || '', expanded: e.getAttribute('aria-expanded') || '' }));
  const inputs = Array.from(document.querySelectorAll('input, textarea')).filter(shown);
  const it = new Map(); inputs.forEach((i) => add(it, i.tagName === 'TEXTAREA' ? 'textarea' : (i.getAttribute('type') || 'text').toLowerCase(), 1));
  A.controls.inputs = top(it, 14);
  A.controls.ranges = Array.from(document.querySelectorAll('input[type=range], [role=slider]')).filter(shown).slice(0, 30).map((r) => ({ label: labelOf(r), min: r.min || r.getAttribute('aria-valuemin') || '', max: r.max || r.getAttribute('aria-valuemax') || '', step: r.step || '', value: r.value || r.getAttribute('aria-valuenow') || '' }));
  const radios = Array.from(document.querySelectorAll('input[type=radio]')).filter(shown);
  A.controls.radioGroups = new Set(radios.map((r) => r.name)).size;
  A.controls.switches = Array.from(document.querySelectorAll('[role=switch]')).filter(shown).length;
  A.controls.tabs = Array.from(document.querySelectorAll('[role=tab]')).filter(shown).slice(0, 24).map((t) => clean(t.innerText, 28));
  A.controls.details = Array.from(document.querySelectorAll('details > summary')).filter(shown).slice(0, 12).map((s) => clean(s.innerText, 50));
  A.controls.detailsCount = document.querySelectorAll('details').length;
  A.controls.buttons = Array.from(document.querySelectorAll('button, [role=button], input[type=submit], input[type=button]')).filter(shown).length;
  A.controls.forms = Array.from(document.querySelectorAll('form')).filter(shown).slice(0, 8).map((f) => { const sb = f.querySelector('button[type=submit], button:not([type]), input[type=submit]'); return { fields: Array.from(f.querySelectorAll('input:not([type=hidden]), select, textarea')).filter(shown).length, required: f.querySelectorAll('[required], [aria-required=true]').length, password: f.querySelectorAll('input[type=password]').length, submit: sb ? clean(sb.innerText || sb.value, 30) : '' }; });
  A.controls.tooltipHooks = document.querySelectorAll('[data-tooltip], [data-tip], [data-bs-toggle=tooltip], [data-tippy-content], abbr[title]').length;
  A.controls.titles = Array.from(document.querySelectorAll('[title]')).filter(shown).length;
  A.controls.dialogsOpen = Array.from(document.querySelectorAll('dialog[open], [role=dialog], [aria-modal=true]')).filter(shown).length;
  const tables = Array.from(document.querySelectorAll('table')).filter(shown);
  A.controls.tables = tables.length; A.controls.tableRowsMax = tables.reduce((m, t) => Math.max(m, t.rows ? t.rows.length : 0), 0);
  A.controls.search = Array.from(document.querySelectorAll('input[type=search], [role=search] input, input[name*=search i], input[placeholder*=search i]')).filter(shown).length;
  A.controls.navMenus = Array.from(document.querySelectorAll('nav, [role=navigation]')).slice(0, 4).map((nv) => {
    const tops = Array.from(nv.querySelectorAll(':scope > ul > li, :scope > div > ul > li, :scope > ol > li, :scope > div > div > ul > li')).slice(0, 14);
    return tops.map((li) => { const head = li.querySelector('a, button, span'); const h = clean(head ? head.textContent : li.textContent, 30); const kids = Array.from(new Set(Array.from(li.querySelectorAll('ul a, [role=menu] a, [class*=dropdown] a, [class*=menu] a')).map((a) => clean(a.textContent, 30)).filter((k) => k && k !== h))); return kids.length > 1 ? { top: h, n: kids.length, items: kids.slice(0, 16) } : { top: h }; });
  }).filter((m) => m.length);

  // ---- LAYOUT
  A.layout = { docH, docW, vh, screens: +(docH / vh).toFixed(1), sideScroll: docW > innerWidth + 2, contentMax: Math.round(pws.length ? Math.max.apply(null, pws) : 0), elements: all.length };
  const hdr = firstShown('header, [role=banner]');
  if (hdr) { A.layout.headerH = Math.round(hdr.getBoundingClientRect().height); A.layout.headerPinned = /fixed|sticky/.test(cs(hdr).position); }
  const ftr = Array.from(document.querySelectorAll('footer, [role=contentinfo]')).filter(shown).pop();
  if (ftr) { A.layout.footerH = Math.round(ftr.getBoundingClientRect().height); A.layout.footerLinks = ftr.querySelectorAll('a').length; }

  // ---- FURNITURE: what the page has, so that what it leaves out can be seen across sites
  const linkTo = (re) => Array.from(document.querySelectorAll('a[href]')).some((a) => re.test(a.href));
  const anyText = (sel, re) => { try { return Array.from(document.querySelectorAll(sel)).slice(0, 3000).some((e) => shown(e) && re.test(clean(e.innerText, 80))); } catch (e) { return false; } };
  const F = A.furniture;
  F.search = A.controls.search > 0; F.footer = !!ftr;
  F.breadcrumbs = has('[aria-label*=breadcrumb i], .breadcrumb, .breadcrumbs');
  F.cookieNotice = Array.from(document.querySelectorAll('div, section, aside, dialog')).slice(0, 6000).some((e) => { if (!shown(e)) return false; if (!/fixed|sticky/.test(cs(e).position)) return false; return /cookie|consent|gdpr/i.test((e.innerText || '').slice(0, 400)); });
  F.chatWidget = has('iframe[src*=intercom], iframe[title*=chat i], #intercom-container, .intercom-lightweight-app, #crisp-chatbox, iframe[src*=tawk], iframe[src*=zendesk], [class*=chat-widget i]');
  F.newsletter = Array.from(document.querySelectorAll('input[type=email]')).some((i) => shown(i) && !(i.closest('form') && i.closest('form').querySelector('input[type=password]')));
  F.social = ['discord', 'twitter.com', 'x.com', 'facebook', 'instagram', 'youtube', 'reddit', 'patreon', 'ko-fi', 'twitch', 'tiktok', 'bsky', 'mastodon', 'github'].filter((s) => linkTo(new RegExp('//([a-z0-9.-]*\\.)?' + s.replace('.', '\\.'), 'i')));
  F.pricingLink = anyText('a', /^(pricing|plans|subscribe|subscription|upgrade|premium|membership|store|shop)\b/i);
  F.loginLink = anyText('a, button', /^(log ?in|sign ?in)\b/i);
  F.signupCta = anyText('a, button', /(sign ?up|create (an |your )?(free )?account|get started|start (for |creating)?.*free|join( now| free)?$|register)\b/i);
  F.testimonials = has('blockquote') || has('[class*=testimonial i]');
  F.statFigures = (function () { let n = 0; Array.from(document.querySelectorAll('div, span, p, strong, h2, h3')).slice(0, 8000).forEach((e) => { if (e.children.length) return; const t = (e.textContent || '').trim(); if (/^[\d,.]+[kKmM]?\+?$/.test(t) && t.replace(/\D/g, '').length >= 2 && shown(e) && parseFloat(cs(e).fontSize) >= 24) n++; }); return n; })();
  F.video = vids.length > 0 || ifr.some((f) => /youtube|vimeo|player/i.test(f.src || ''));
  F.carousel = has('[class*=carousel i], [class*=swiper i], [aria-roledescription=carousel]');
  F.ads = has('ins.adsbygoogle, iframe[src*=doubleclick], iframe[id*=google_ads], [id*=google_ads], [id^=div-gpt-ad], [data-ad-slot], [class*=ad-slot i]');
  F.languageSwitch = has('select[name*=lang i], [aria-label*=language i]') || document.querySelectorAll('link[hreflang]').length > 1;
  F.themeToggle = A.colour.themeToggle;
  F.backToTop = anyText('a, button', /back to top|scroll to top/i) || has('[aria-label*="back to top" i], [class*=back-to-top i], [class*=scroll-top i]');
  F.badgeNew = anyText('span, sup, small', /^(new|beta|alpha|early access|preview|coming soon)!?$/i);
  F.popupOnLoad = A.controls.dialogsOpen > 0 || (function () { let p = document.elementFromPoint(innerWidth / 2, innerHeight / 2); for (let i = 0; i < 8 && p && p !== body; i++) { if (cs(p).position === 'fixed') { const r = p.getBoundingClientRect(); if (r.width >= innerWidth * 0.3 && r.height >= innerHeight * 0.25) return true; } p = p.parentElement; } return false; })();
  F.skipLink = !!document.querySelector('a[href="#main"], a[href="#content"], a[href="#main-content"], a[class*=skip i]');
  F.printStyles = (function () { try { return Array.from(document.styleSheets).some((s) => { try { return (s.media && /print/.test(s.media.mediaText)) || Array.from(s.cssRules || []).some((r) => r.media && /print/.test(r.media.mediaText)); } catch (e) { return false; } }); } catch (e) { return false; } })();
  F.h1Count = document.querySelectorAll('h1').length; F.lang = de.getAttribute('lang') || '';
  F.metaDescription = !!document.querySelector('meta[name=description]'); F.shareImage = !!document.querySelector('meta[property="og:image"]'); F.favicon = !!document.querySelector('link[rel~=icon]');
  F.makerLine = ftr ? clean((ftr.innerText.match(/[^\n]*(©|copyright|made (by|with)|built (by|with)|created by|crafted (by|with))[^\n]*/i) || [''])[0], 110) : '';
  F.contact = linkTo(/^mailto:/i) || anyText('a', /^(contact|support|feedback)/i);
  F.news = anyText('a', /^(changelog|what'?s new|release notes|updates|news|blog|roadmap|dev ?log)\b/i);
  F.helpLink = anyText('a', /^(docs|documentation|help|guide|tutorials?|learn|faq|wiki|academy)\b/i);
  return A;
}

// Opens each custom dropdown once, reads its options, closes it. Nothing is chosen, nothing is submitted.
async function openCustom(p) {
  const out = []; const start = p.url();
  const trig = await p.$$('[role=combobox]:not(select), [aria-haspopup=listbox], button[aria-haspopup=menu], button[aria-haspopup=true]');
  for (const t of trig.slice(0, 14)) {
    try {
      if (!(await t.isVisible())) continue;
      const label = ((await t.getAttribute('aria-label')) || (await t.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 50);
      await t.click({ timeout: 2000 }); await p.waitForTimeout(350);
      const opts = await p.$$eval('[role=option], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox]', (els) => els.filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40)).filter(Boolean).slice(0, 40));
      out.push({ label, n: opts.length, options: opts });
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      if (p.url() !== start) { await p.goBack().catch(() => {}); await p.waitForTimeout(800); break; }
    } catch (e) { out.push({ err: String(e).slice(0, 80) }); }
  }
  return out;
}

module.exports = { pageFn2, openCustom };

if (require.main === module) {
  const { chromium } = require('playwright');
  (async () => {
    const args = process.argv.slice(2);
    const allow404 = args.includes('--allow-404'); const open = args.includes('--open');
    const [url, w, wait = '3000', storage] = args.filter((x) => !x.startsWith('--'));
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
      const a = await p.evaluate(pageFn2, +w);
      if (open) a.controls.opened = await openCustom(p);
      console.log(JSON.stringify({ res: 'OK', status, url, width: +w, a }));
    } catch (e) { console.log(JSON.stringify({ res: 'FAIL', status, url, width: +w, err: String(e).slice(0, 200) })); }
    await b.close();
  })();
}
