// lib.cjs: open a route of the local build (4180) or the configured copy (4181), old or new, and capture it.
// Every request to a host other than localhost/127.0.0.1 is aborted. The configured copy's baked data address
// (https://mock.supabase.co) is rewritten, in the JS served from localhost, to http://localhost:4181/__mock, and
// those localhost requests are answered here from the study's own saved town (house/scripts/seed-storage.json),
// as house/scripts/cap.cjs answered them.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const M = require('./mountlib.cjs');
const W = require('./washlib.cjs');
const washName = (route) => (route.split(/[?#]/)[0].split('/').filter(Boolean)[0] || 'home').toLowerCase();

const SEED = JSON.parse(fs.readFileSync('/home/user/wt/site-look/house/scripts/seed-storage.json', 'utf8'));
const ST = JSON.parse(SEED.dnd_settlement_saves)[0].settlement;   // Dunham, _seed mxb33m3f000g2f0fxywwypei

// the study's stub, unchanged (cap.cjs lines 16-18, 24-26)
const names = ['Dunham', 'Cnocby', 'Mossgate', 'Black Crag', 'Harrowmere', 'Ashford'];
const tiers = ['town', 'village', 'town', 'city', 'hamlet', 'village'];
const tile = (i) => ({ id: 'srv-' + i, public_slug: names[i].toLowerCase().replace(/ /g, '-'), name: names[i], tier: tiers[i], published_at: '2026-11-0' + (i + 1) + 'T10:00:00Z', view_count: 12 * (i + 1), is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: ST.population || 900, data: { ...ST, name: names[i] }, author_name: 'A game master', net_votes: i, total_count: 6, terrain: 'river' });

async function stub(p, outside) {
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  await p.route(/^http:\/\/localhost:4181\/assets\/.*\.js$/, async (r) => {
    const resp = await r.fetch(); let body = await resp.text();
    body = body.split('https://mock.supabase.co').join('http://localhost:4181/__mock');
    await r.fulfill({ response: resp, body });
  });
  await p.route(/^http:\/\/localhost:4181\/__mock\//, async (r) => {
    const u = r.request().url();
    const m = /rpc\/([a-z_]+)/.exec(u); const fn = m ? m[1] : '';
    let body = [];
    let pd = {}; try { pd = r.request().postDataJSON() || {}; } catch (_) {}
    if (fn === 'list_gallery_dossiers') body = names.map((_, i) => tile(i));
    else if (fn === 'get_gallery_dossier') body = pd.dossier_slug === 'dunham' ? [tile(0)] : [];
    else if (fn === 'get_unlisted_dossier') body = pd.p_slug === 'party-dunham' ? { id: 'srv-0', name: 'Dunham', tier: 'town', slug: 'party-dunham', dossier: ST, author_name: 'A game master', is_owner: false, live: false } : null;
    else if (/^get_/.test(fn)) body = null;
    await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  });
}

async function open(b, o) {
  const phone = o.w < 600;
  const ctx = await b.newContext({ viewport: { width: o.w, height: phone ? 844 : 900 }, deviceScaleFactor: o.dsf || 2, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  await ctx.addInitScript(() => { if (sessionStorage.getItem('__gx')) return; sessionStorage.setItem('__gx', '1'); try { localStorage.clear(); } catch (_) {} });
  const p = await ctx.newPage(); const outside = [];
  if (o.port === 4181) await stub(p, outside);
  else await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  await p.goto(`http://localhost:${o.port}${o.route}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await M.settle(p, o.wait || 2500);
  return { ctx, p, outside };
}

function frag(file) { const s = fs.readFileSync(file, 'utf8'); const m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(s); return (m ? m[1] : s).replace(/<!--[\s\S]*?-->/g, ''); }

// THE FOOTER'S LINE (sample 5 only): items as links, "Search" with its shortcut, the Covenant in the line.
// The drawing is the product's: every new item is a copy of an existing item's element, class and style.
async function footerLine(p) {
  return p.evaluate(() => {
    const nav = document.querySelector('nav[aria-label="Footer"]'); if (!nav) return 'no footer nav';
    const btns = Array.from(nav.querySelectorAll('button'));
    const sep = nav.querySelector('span[aria-hidden="true"]');
    const proto = btns[0];
    const mk = (text, href) => { const a = document.createElement('a'); a.className = proto.className; a.setAttribute('style', proto.getAttribute('style') || ''); a.style.textDecoration = 'none'; a.style.display = 'inline-flex'; a.style.alignItems = 'center'; a.href = href; a.textContent = text; return a; };
    const routes = { Pricing: '/pricing', Terms: '/terms', Privacy: '/privacy', About: '/about/what-this-is', Guide: '/about/guide', Roadmap: '/roadmap' };
    const items = [];
    const search = mk('Search', '#search'); if (innerWidth > 600) { const k = document.createElement('span'); k.textContent = '(Ctrl+K)'; k.style.marginLeft = '0'; k.style.opacity = '1'; search.appendChild(k); } search.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
    items.push(search);
    for (const b of btns) { const t = b.textContent.trim(); if (routes[t]) items.push(mk(t, routes[t])); else items.push(b); if (t === 'Privacy') items.push(mk('The Portability Covenant', '/covenant')); }
    nav.innerHTML = '';
    items.forEach((el, i) => { if (i) nav.appendChild(sep.cloneNode(true)); nav.appendChild(el); });
    return items.map((e) => e.tagName + ':' + e.textContent).join(' | ');
  });
}

// mount the new side: hide main's own content, append the fragment under .sg, move the real dossier into #gx-dossier
async function mountNew(p, o) {
  await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
  const res = await p.evaluate(({ h, keep }) => {
    const m = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg' + (keep ? ' gx-hasdossier' : ''); r.innerHTML = h; m.appendChild(r);
    if (keep) {
      const art = Array.from(m.querySelectorAll('section > article')).find((a) => !a.closest('.sg'));
      const slot = r.querySelector('#gx-dossier');
      if (!art || !slot) return 'dossier not found';
      slot.appendChild(art); return 'dossier moved';
    }
    return 'ok';
  }, { h: frag(o.frag), keep: !!o.keepDossier });
  await p.addStyleTag({ content: fs.readFileSync(M.GRAMMAR, 'utf8') });
  if (o.css) await p.addStyleTag({ content: fs.readFileSync(o.css, 'utf8') });
  return res;
}

async function fonts(p) {
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch (_) {} }
    await document.fonts.ready;
    await Promise.all(Array.from(document.images).filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  });
  await p.waitForTimeout(700);
}

// o: { port, route, w, prefix, old, frag, css, keepDossier, footer, noHeader, prepend, measure, dsf, full }
async function run(o) {
  fs.mkdirSync(path.dirname(path.resolve(o.prefix)), { recursive: true });
  const b = await chromium.launch();
  const { ctx, p, outside } = await open(b, o);
  const sum = { route: o.route, port: o.port, width: o.w, old: !!o.old };
  if (!o.old) {
    if (o.prepend) {
      await p.evaluate((h) => { const m = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg gx-prepend'; r.innerHTML = h; m.insertBefore(r, m.firstChild); }, frag(o.frag));
      await p.addStyleTag({ content: fs.readFileSync(M.GRAMMAR, 'utf8') });
      if (o.css) await p.addStyleTag({ content: fs.readFileSync(o.css, 'utf8') });
      sum.mount = 'prepended';
    } else sum.mount = await mountNew(p, o);
    if (o.ground === 'wash') { const nm = o.washName || washName(o.route); await W.applyWash(p, nm, o.veil == null ? 0.62 : o.veil); Object.assign(sum, { ground: 'wash', veil: o.veil == null ? 0.62 : o.veil, washName: nm }); } else sum.ground = 'sheet';
    if (o.footer !== false) sum.footer = await footerLine(p);
    if (o.noHeader) await p.addStyleTag({ content: 'header:not(.sg-head), nav[aria-label="Primary"], img[src*="/brand/arrow/"]{display:none !important} body{--sf-header-h:0px}' + (o.noHeaderCss || '') });
    await p.evaluate(() => window.scrollTo(0, 0));
  }
  await fonts(p);
  if (!o.old && o.ground === 'wash') { sum.clearingWidened = await p.evaluate(W.widenClearing, await p.evaluate(W.sgBoxes)); await p.waitForTimeout(400); }
  sum.scrolledAtLoad = await p.evaluate(() => Math.round(scrollY));
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  if (o.focusClick) { await p.click(o.focusClick).catch(() => {}); await p.waitForTimeout(300); }
  await p.screenshot({ path: o.prefix + '-first.png' });
  sum.sideScroll = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  const a = { w: o.w, dsf: o.dsf || 2 };
  if (o.full !== false) await M.capFull(p, a, o.prefix + '-full.png');
  if (o.footerShot) { const f = await p.$('footer'); if (f) { await f.scrollIntoViewIfNeeded(); await f.screenshot({ path: o.prefix + '-footer.png' }); } }
  await p.evaluate(() => window.scrollTo(0, 0));
  // the top of the dossier's own bar (the article's first box), CSS px from the top of the page
  sum.dossierTop = await p.evaluate(() => { const a = Array.from(document.querySelectorAll('#gx-dossier > article, main section > article')).find((x) => x.getClientRects().length); return a ? Math.round(a.getBoundingClientRect().top + scrollY) : null; });
  sum.articles = await p.evaluate(() => Array.from(document.querySelectorAll('main article')).map((a) => [Math.round(a.getBoundingClientRect().top + scrollY), a.getClientRects().length, (a.parentElement.tagName + '#' + a.parentElement.id), a.innerText.slice(0, 30)]));
  const t = await p.evaluate(M.pageFn, o.w); const an = await p.evaluate(M.pageFn2, o.w);
  fs.writeFileSync(o.prefix + '-tells.json', JSON.stringify(t)); fs.writeFileSync(o.prefix + '-anatomy.json', JSON.stringify(an));
  const val = (f) => { const [g, k] = f.split('.'); return +((t[g] || {})[k] || 0); };
  const kinds = M.GROUPS.tell.map((f) => [f, val(f)]).filter(([, x]) => x > 0).sort((x, y) => y[1] - x[1]);
  sum.signs = kinds.reduce((s, [, x]) => s + x, 0); sum.signKinds = kinds;
  sum.houseLaw = M.GROUPS.houseLaw.map((f) => [f, val(f)]).filter(([, x]) => x > 0);
  sum.quality = M.GROUPS.quality.map((f) => [f, val(f)]).filter(([, x]) => x > 0);
  sum.words = an.language.words; sum.type = { body: an.type.body, sizes: an.type.sizes, measure: an.type.measure }; sum.screens = an.layout.screens; sum.firstScreenMedia = an.images.firstScreenMediaShare;
  sum.text = await p.evaluate(() => document.body.innerText);
  if (o.measure && !o.old && o.ground === 'wash') { const bl = await p.context().newPage(); const g = await W.groundOffPaper(p, { w: o.w, dsf: a.dsf }, bl); await bl.close(); fs.writeFileSync(o.prefix + '-paper.json', JSON.stringify(g, null, 1)); sum.groundOffPaper = { pixels: g.pixels, offPaper: g.offPaper, boxesMeasured: g.boxesMeasured, of: g.boxes, boxesOffPaper: g.boxesOffPaper, worst: g.worst.slice(0, 3) }; }
  if (o.measure && !o.old) { const m = await M.measure(p, a); fs.writeFileSync(o.prefix + '-measure.json', JSON.stringify(m, null, 1)); sum.measure = { lines: m.lines, sizes: m.sizes, worstText: m.textContrast.worstFive[0], failing: m.textContrast.failing.length }; }
  sum.outside = outside.length; sum.outsideHosts = Array.from(new Set(outside.map((u) => { try { return new URL(u).host; } catch (_) { return u; } })));
  fs.writeFileSync(o.prefix + '-summary.json', JSON.stringify(sum, null, 1));
  const { text, ...short } = sum; console.log(JSON.stringify(short));
  await ctx.close(); await b.close();
  return sum;
}
module.exports = { run, ST };
if (require.main === module) { run(JSON.parse(process.argv[2])).catch((e) => { console.error(e); process.exit(1); }); }
