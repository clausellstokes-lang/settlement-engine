// rowProbe.mjs (AMENDS CHECK 1, B): the Guide's eight Compendium rows in a browser, at 1440 and 390, per build:
// (1) six points of each row (four corners 2 px in, the centre, the gap between the label and its line) hit-tested
// by the browser (elementFromPoint, what a click lands on) and one real click at the gap (where it navigates);
// (2) the spoken name from the browser's accessibility tree; (3) the address; (4) the keyboard: from the top of the
// page, Tab until the first row's link, then the next seven stops, each row pictured focused and blurred (pixels
// changed = a visible focus); (5) of record, the line's ink at rest and with the pointer on the row.
// node rowProbe.mjs <out.json> name=distdir ...
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { serve } from './serveDist.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outFile, ...builds] = process.argv.slice(2);
const LABELS = ['Tiers & Routes', 'Economy', 'Powers', 'Magic & Religion', 'Living World', 'Stress', 'Neighbour System', 'Institutions'];
const browser = await chromium.launch();
const all = [];
for (const b of builds) {
  const [name, dir] = b.split('='); const srv = await serve(dir);
  for (const w of [1440, 390]) {
    const phone = w < 600;
    const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1).*/, (r) => r.abort());
    const page = await ctx.newPage(); const errors = [];
    const res = { build: name, width: w, rows: [], tabs: [], errors };
    try {
      const load = async () => { await page.goto(srv.url + '/about/guide', { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); if (process.env.AC_CSS) await page.addStyleTag({ content: process.env.AC_CSS }); await page.waitForTimeout(300); };
      await load();
      const cdp = await ctx.newCDPSession(page);
      const count = await page.locator('a[href^="/compendium?tab="]').count();
      res.count = count;
      for (let i = 0; i < count; i += 1) {
        const link = page.locator('a[href^="/compendium?tab="]').nth(i);
        await link.evaluate((a) => (a.closest('li') || a).scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(80);
        const geo = await link.evaluate((a, labels) => {
          const row = a.closest('li') || a; const r = row.getBoundingClientRect();
          const tw = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let lab = null; let line = null; let n;
          while ((n = tw.nextNode())) { const t = n.textContent.trim(); if (!t) continue; if (!lab && labels.includes(t)) lab = n; else if (lab && !line) line = n; }
          const rects = (node) => { const rg = document.createRange(); rg.selectNodeContents(node); return [...rg.getClientRects()]; };
          let gap = null;
          if (lab && line) {
            const l = rects(lab).at(-1); const m = rects(line)[0];
            gap = (m.top < l.bottom && m.bottom > l.top) ? { x: (l.right + m.left) / 2, y: (Math.max(l.top, m.top) + Math.min(l.bottom, m.bottom)) / 2 }
              : { x: l.left + 2, y: (l.bottom + m.top) / 2 };
          }
          const pts = { 'top-left': [r.left + 2, r.top + 2], 'top-right': [r.right - 2, r.top + 2], 'bottom-left': [r.left + 2, r.bottom - 2],
            'bottom-right': [r.right - 2, r.bottom - 2], centre: [(r.left + r.right) / 2, (r.top + r.bottom) / 2], gap: gap ? [gap.x, gap.y] : null };
          const hits = {};
          for (const [k, p] of Object.entries(pts)) { if (!p) { hits[k] = 'no gap found'; continue; } const e = document.elementFromPoint(p[0], p[1]); hits[k] = e && e.closest('a') === a ? 'link' : `MISS (${e ? e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '') : 'nothing'})`; }
          const lineEl = line ? line.parentElement : null;
          return { href: a.getAttribute('href'), row: `${row.tagName.toLowerCase()} ${Math.round(r.width)}x${Math.round(r.height)}`, linkBox: `${Math.round(a.getBoundingClientRect().width)}x${Math.round(a.getBoundingClientRect().height)}`, hits, gap: pts.gap, lineInk: lineEl ? getComputedStyle(lineEl).color : null, text: row.textContent.replace(/\s+/g, ' ').trim() };
        }, LABELS);
        // the spoken name, from the browser's tree
        const { result } = await cdp.send('Runtime.evaluate', { expression: `document.querySelectorAll('a[href^="/compendium?tab="]')[${i}]` });
        const { node } = await cdp.send('DOM.describeNode', { objectId: result.objectId });
        const ax = await cdp.send('Accessibility.getPartialAXTree', { backendNodeId: node.backendNodeId, fetchRelatives: false });
        const me = ax.nodes.find((x) => x.backendDOMNodeId === node.backendNodeId) || ax.nodes[0];
        geo.spoken = `${me.role?.value}: "${me.name?.value}"`;
        // of record: the line's ink with the pointer on the row's centre
        const c = await link.evaluate((a) => { const r = (a.closest('li') || a).getBoundingClientRect(); return [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; });
        await page.mouse.move(c[0], c[1]); await page.waitForTimeout(150);
        geo.lineInkHover = await link.evaluate((a, labels) => { const row = a.closest('li') || a; const tw = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let lab = null; let n;
          while ((n = tw.nextNode())) { const t = n.textContent.trim(); if (!t) continue; if (!lab && labels.includes(t)) lab = n; else if (lab) return getComputedStyle(n.parentElement).color; } return null; }, LABELS);
        await page.mouse.move(1, 1);
        // one real click at the gap
        if (geo.gap) {
          await page.mouse.click(geo.gap[0], geo.gap[1]); await page.waitForTimeout(400);
          const u = new URL(page.url()); geo.clickLanded = u.pathname + u.search;
          if (u.pathname !== '/about/guide') await load();
        }
        res.rows.push(geo);
      }
      // the keyboard
      await load();
      await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement?.blur(); });
      const first = await page.locator('a[href^="/compendium?tab="]').first().getAttribute('href');
      let presses = 0; let at = '';
      while (presses < 300) { await page.keyboard.press('Tab'); presses += 1; at = await page.evaluate(() => document.activeElement?.getAttribute('href') || ''); if (at === first) break; }
      res.presses = presses;
      for (let k = 0; k < 8; k += 1) {
        if (k > 0) await page.keyboard.press('Tab');
        const st = await page.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return { href: a.getAttribute('href') || a.tagName, outline: `${cs.outlineStyle} ${cs.outlineWidth}`, ring: a.matches(':focus-visible') }; });
        const box = await page.evaluate(() => { const a = document.activeElement; const r = (a.closest('li') || a).getBoundingClientRect(); return { x: Math.max(0, r.left - 6), y: Math.max(0, r.top - 6), width: Math.min(window.innerWidth, r.width + 12), height: r.height + 12 }; });
        const on = await page.screenshot({ clip: box });
        await page.evaluate(() => { window.__ac = document.activeElement; document.activeElement.blur(); });
        const off = await page.screenshot({ clip: box });
        await page.evaluate(() => window.__ac.focus({ preventScroll: true }));
        let diff = 0; if (on.length !== off.length) diff = -1; else for (let j = 0; j < on.length; j += 1) if (on[j] !== off[j]) { diff += 1; }
        res.tabs.push({ ...st, pictureBytesDiffer: diff });
      }
    } catch (e) { errors.push(String(e).slice(0, 300)); }
    all.push(res); await ctx.close();
  }
  await srv.close();
}
await browser.close();
writeFileSync(outFile, JSON.stringify(all, null, 1));
for (const r of all) {
  console.log(`== ${r.build} @${r.width}: ${r.count} links${r.errors.length ? '  ERRORS: ' + r.errors.join(' | ') : ''}`);
  for (const x of r.rows) console.log(`  ${x.href} | ${x.row} link ${x.linkBox} | ${Object.entries(x.hits).map(([k, v]) => v === 'link' ? '' : `${k}=${v}`).filter(Boolean).join(' ') || '6/6 on the link'} | click -> ${x.clickLanded} | ${x.spoken} | ink ${x.lineInk} hover ${x.lineInkHover}`);
  console.log(`  keyboard: ${r.presses} presses to the first; stops ${r.tabs.map((t) => `${t.href.replace('/compendium?tab=', '')}[${t.ring ? 'fv' : 'no-fv'};${t.outline};${t.pictureBytesDiffer}]`).join(' ')}`);
}
