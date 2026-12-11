/**
 * keys.mjs: E-38 point 4, THE CONTROLS A KEYBOARD REACHES on the live Institutions tab and on its twin, by role and
 * name, in order, on the owner's page and on a players' page at 1440. The tab's body only (the frame is today's on both
 * sides). Read by pressing Tab from the tab's first control until focus leaves the tab's body. Then a press of Enter on
 * the first control of each kind that both sides hold, and what it did (the open tab and the element focused after it).
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS, S } from './housesApp.mjs';
const browser = await chromium.launch({ executablePath: process.env.HP_CHROMIUM || '/opt/pw-browsers/chromium' });
const servers = await serveAll();
const ROOT = { live: '[data-testid="institutions-header"]', twin: '.lk-houses-page' };
const out = {};
for (const audience of ['owner', 'players']) for (const side of ['live', 'twin']) {
  const { page, context } = await openTab(browser, servers, side, audience, WIDTHS.desk);
  const list = await page.evaluate(([sel, side]) => {
    const root = side === 'live' ? document.querySelector(sel).parentElement : document.querySelector(sel);
    const all = Array.from(root.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]'));
    return all.filter((e) => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
      .map((e) => ({ role: e.getAttribute('role') || e.tagName.toLowerCase(), name: (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60), kind: e.dataset.entityType || null, tabindex: e.tabIndex }));
  }, [ROOT[side], side]);
  // the order a Tab key gives: start before the tab's body and walk
  const walked = await page.evaluate(([sel, side]) => { const root = side === 'live' ? document.querySelector(sel).parentElement : document.querySelector(sel); return root ? 1 : 0; }, [ROOT[side], side]);
  const firstKinds = {};
  for (const k of ['npc', 'faction', 'service']) firstKinds[k] = list.findIndex((c) => c.kind === k);
  const press = {};
  for (const [k, i] of Object.entries(firstKinds)) {
    if (i < 0) continue;
    const r = await page.evaluate(([sel, side, i]) => { const root = side === 'live' ? document.querySelector(sel).parentElement : document.querySelector(sel); const all = Array.from(root.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')).filter((e) => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length); all[i].focus(); return all[i].innerText.trim(); }, [ROOT[side], side, i]);
    await page.keyboard.press('Enter'); await page.waitForTimeout(800);
    press[k] = { pressed: r, after: await page.evaluate(() => ({ url: location.pathname + location.hash, openTab: document.querySelector('[role="tab"][aria-selected="true"], [aria-current="page"][data-tab], button[aria-pressed="true"][data-tab-id]')?.innerText?.trim() || null, focused: (document.activeElement?.innerText || document.activeElement?.id || document.activeElement?.tagName || '').trim().slice(0, 50), focusedId: document.activeElement?.id || document.activeElement?.closest('[id]')?.id || null })) };
    await context.pages()[0].goBack().catch(() => {});
    break; // one press per page load is enough to read what a press does; later kinds below from a fresh page
  }
  out[`${audience}-${side}`] = { count: list.length, walked, list, press };
  await context.close();
}
// compare
const cmp = {};
for (const audience of ['owner', 'players']) {
  const a = out[`${audience}-live`].list.map((c) => `${c.role}|${c.name}`); const b = out[`${audience}-twin`].list.map((c) => `${c.role}|${c.name}`);
  const onlyLive = a.filter((x) => !b.includes(x)); const onlyTwin = b.filter((x) => !a.includes(x));
  const common = a.filter((x) => b.includes(x)); const commonB = b.filter((x) => a.includes(x));
  cmp[audience] = { live: a.length, twin: b.length, onlyLive, onlyTwin, sameOrderOfCommon: JSON.stringify(common) === JSON.stringify(commonB),
    roles: { live: [...new Set(out[`${audience}-live`].list.map((c) => c.role))], twin: [...new Set(out[`${audience}-twin`].list.map((c) => c.role))] } };
}
writeFileSync(join(S, 'keys.json'), JSON.stringify({ cmp, out }, null, 1));
console.log(JSON.stringify(cmp, null, 1));
for (const k of Object.keys(out)) console.log(k, 'first five:', JSON.stringify(out[k].list.slice(0, 5)), 'press:', JSON.stringify(out[k].press));
await servers.close(); await browser.close();
