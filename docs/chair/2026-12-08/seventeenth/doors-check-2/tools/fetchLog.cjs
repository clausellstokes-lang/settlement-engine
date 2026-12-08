// DOORS CHECK 2 — the measure's fetch log: which chunks an open page fetches at rest and on a click.
// node fetchLog.cjs <previewUrl> <out.json>   (a production build served by `vite preview`)
const { chromium } = require('playwright');
const fs = require('fs');
const [url, out] = process.argv.slice(2);
const STEPS = [
  { page: 'landing', path: '/' },
  { page: 'Gallery', path: '/gallery' },
  { page: 'Gallery: click Maps (door 3)', path: '/gallery', click: { role: 'button', name: 'Maps' } },
  { page: 'Gallery: click Campaigns (door 4)', path: '/gallery', click: { role: 'button', name: 'Campaigns' } },
  { page: 'Compendium', path: '/compendium' },
  { page: 'Compendium: custom content (door 2)', path: '/compendium/custom' },
  { page: 'Library', path: '/settlements' },
  { page: 'Realm (door 1)', path: '/realm' },
  { page: 'Map (door 1)', path: '/map' },
  { page: 'Account', path: '/account' },
];
(async () => {
  const b = await chromium.launch(); const rows = [];
  for (const s of STEPS) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
    let phase = 'rest'; const got = { rest: new Set(), click: new Set() };
    page.on('requestfinished', (r) => { const u = r.url(); if (u.startsWith(url) && /\.(js|css)(\?|$)/.test(u)) got[phase].add(u.slice(url.length).replace(/^\//, '').split('?')[0]); });
    await page.goto(url + s.path, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1500);
    let clicked = null;
    if (s.click) { phase = 'click'; const el = page.getByRole(s.click.role, { name: s.click.name, exact: true }).first(); clicked = await el.isVisible().catch(() => false); if (clicked) { await el.click(); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(1500); } }
    const words = await page.getByText('Under development').count().catch(() => 0);
    rows.push({ page: s.page, path: s.path, clicked, underDevelopmentShown: words > 0, rest: [...got.rest].sort(), click: [...got.click].sort() });
    await ctx.close();
  }
  fs.writeFileSync(out, JSON.stringify(rows, null, 1)); await b.close();
  console.log(rows.map((r) => `${r.page}: rest ${r.rest.length} files, click ${r.click.length}, door words ${r.underDevelopmentShown}`).join('\n'));
})();
