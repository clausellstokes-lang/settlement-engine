// probeClear.mjs (AMENDS CHECK 1, A1): the clear control as the browser's accessibility tree has it, on the
// Gallery with the proof tool's six listings (its configured server and backend stub), at 1440 and 390, with no
// filter and with one ("Town"), the phone's filter UI closed and open. For every node of the full AX tree that is
// a control and whose spoken name or printed text says "clear": its role, its spoken name, its states, its
// printed text, whether it is painted, and whether the tree ignores it.
// node probeClear.mjs <tree for pageProof.js> <out.json> name=distdir ...
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { serve } from './serveDist.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [tree, outFile, ...builds] = process.argv.slice(2);
const pp = await import(`${tree}/e2e/support/pageProof.js`);
const st = await pp.makeSettlement(tree);
const browser = await chromium.launch();
const result = [];
async function dump(page, label) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const rows = [];
  for (const n of nodes) {
    const role = n.role?.value || ''; const name = n.name?.value || '';
    if (!n.backendDOMNodeId) continue;
    if (!/^(button|link|menuitem|checkbox|switch|tab)$/.test(role) && !/clear/i.test(name)) continue;
    let dom = {};
    try {
      const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: n.backendDOMNodeId });
      const { result: r } = await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, returnByValue: true,
        functionDeclaration: 'function(){var e=this.nodeType===1?this:this.parentElement;return {t:(this.textContent||"").replace(/\\s+/g," ").trim(), tag:this.nodeType===1?this.tagName.toLowerCase():"#text", v:e?e.checkVisibility():null}}' });
      dom = r.value || { t: '?', tag: '?', v: null };
    } catch { dom = { t: '?', tag: '?', v: null }; }
    if (!/clear/i.test(name) && !/clear/i.test(dom.t)) continue;
    const props = (n.properties || []).map((p) => `${p.name}=${p.value?.value}`).sort().join(',');
    rows.push({ role, name, props, text: dom.t, tag: dom.tag, painted: dom.v, ignored: !!n.ignored });
  }
  await cdp.detach();
  return { label, rows };
}
async function openFolds(page, loc) {
  for (let i = 0; i < 4; i += 1) {
    const closed = await loc.evaluate((el) => { const d = el.closest('details:not([open])'); if (!d) return false; d.setAttribute('data-ac-fold', '1'); return true; });
    if (!closed) return;
    await page.locator('details[data-ac-fold="1"] > summary').first().click();
    await page.evaluate(() => document.querySelectorAll('[data-ac-fold]').forEach((d) => d.removeAttribute('data-ac-fold')));
    await pp.settle(page);
  }
}
for (const b of builds) {
  const [name, dir] = b.split('=');
  const srv = await serve(dir);
  for (const w of [1440, 390]) {
    const phone = w < 600;
    const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    await pp.prepare(page, { id: 'gallery', path: '/gallery', server: 'configured' }, st, `gallery@${w}`);
    const states = [];
    try {
      await page.goto(srv.url + '/gallery', { waitUntil: 'load', timeout: 45000 });
      await pp.settle(page);
      states.push(await dump(page, 'none, filters as loaded'));
      const trigger = page.locator('summary, button').filter({ hasText: /^Filters\d*$/ }).first();
      if (phone) { await trigger.click(); await pp.settle(page); states.push(await dump(page, 'none, phone filters opened')); }
      let town = page.getByRole('checkbox', { name: 'Town', exact: true, includeHidden: true });
      if (!(await town.count())) town = page.getByRole('button', { name: 'Town', exact: true, includeHidden: true });
      town = town.first();
      await openFolds(page, town);
      await town.click(); await pp.settle(page); await page.waitForTimeout(400); await pp.settle(page);
      states.push(await dump(page, 'one (Town), filter UI as left'));
      if (phone) {
        const close = page.getByRole('dialog').getByRole('button', { name: 'Close' });
        if (await close.count()) await close.first().click(); else await trigger.click();
        await pp.settle(page);
        states.push(await dump(page, 'one (Town), phone filters closed'));
      }
    } catch (e) { errors.push('PROBE: ' + String(e).slice(0, 300)); }
    result.push({ build: name, width: w, states, errors });
    await ctx.close();
  }
  await srv.close();
}
await browser.close();
writeFileSync(outFile, JSON.stringify(result, null, 1));
for (const r of result) {
  console.log(`== ${r.build} @${r.width}${r.errors.length ? '  ERRORS: ' + r.errors.join(' | ') : ''}`);
  for (const s of r.states) {
    console.log(`  [${s.label}] ${s.rows.length ? '' : '(no control says clear)'}`);
    for (const x of s.rows) console.log(`    role=${x.role} name="${x.name}" text="${x.text}" tag=${x.tag} painted=${x.painted} ignored=${x.ignored} states={${x.props}}`);
  }
}
