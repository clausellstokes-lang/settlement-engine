# Forging a settlement and printing its pages, for the five lists beside this file

Save both scripts outside the repository. The first runs from inside the tree:
`node --experimental-import-meta-resolve forge.mjs <tree> <out folder> "town:sl-town-1,village:sl-village-2"`
(the sizes: thorp, hamlet, village, town, city, metropolis).

```js
// node --experimental-import-meta-resolve forge.mjs <tree> <out dir> <list "tier:seed,..."> : real births on the button's road, one JSON each
import { writeFileSync, mkdirSync } from 'node:fs';
const [T, OUT, LIST] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const { birthConfig, loadGenerationLawPayloads } = await import(T + '/src/domain/density/densityCreateBoundary.js'); await loadGenerationLawPayloads();
const { generateSettlementPipeline } = await import(T + '/src/generators/generateSettlementPipeline.js');
for (const item of LIST.split(',')) { const [settType, seed] = item.split(':');
  const s = generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} });
  writeFileSync(`${OUT}/${seed}.json`, JSON.stringify(s));
  console.log(settType, seed, s.name, s.population, s.config?.culture, s.config?.terrain ?? '', (s.stressors || s.stress ? JSON.stringify([].concat(s.stressors ?? s.stress).map((x) => x?.type ?? x?.name ?? x)).slice(0, 80) : ''));
}
```

The second prints the words of every page of a dossier as its maker sees them. It needs a dev server of the tree (`npx vite --mode test --port 5198 --strictPort`):
`NODE_PATH=$(npm root -g) node pages.cjs 5198 <town.json> <out folder>`

```js
// node pages.cjs <port> <town.json> <out dir> : the maker's own view of a saved settlement, the words of every page of its dossier
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [port, file, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const st = JSON.parse(fs.readFileSync(file, 'utf8')); const id = 'slip-1';
  const save = { id, name: st.name, tier: st.tier, timestamp: new Date().toISOString(), settlement: { ...st, id: st.id ?? id }, campaignState: { phase: 'draft', eventLog: [], locks: {} } };
  const auth = { user: { id: 'mock-paid', email: 'paid@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false };
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(([a, s]) => { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); localStorage.setItem('dnd_settlement_saves', JSON.stringify([s])); }, [auth, save]);
  const page = await ctx.newPage(); page.setDefaultTimeout(30000);
  await page.goto(`http://localhost:${port}/settlements/${id}`, { waitUntil: 'load' });
  const G = '[aria-label="Dossier sections"] [role="tab"]', S = '[aria-label="Dossier pages"] [role="tab"]';
  await page.locator(G).first().waitFor({ timeout: 40000 }); await page.waitForTimeout(1200); let n = 0, all = '';
  for (let g = 0; g < await page.locator(G).count(); g += 1) {
    await page.locator(G).nth(g).click(); await page.locator(S).first().waitFor();
    for (let i = 0; i < await page.locator(S).count(); i += 1) {
      const tab = String(await page.locator(S).nth(i).getAttribute('id')).replace(/^sf-tab-/, '');
      await page.locator(S).nth(i).click(); await page.waitForFunction((t) => (document.querySelector(`#sf-panel-${t}`)?.textContent || '').length > 0, tab, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(450);
      const text = await page.evaluate((t) => { const p = document.querySelector(`#sf-panel-${t}`) || document.querySelector('main'); for (const d of p.querySelectorAll('details:not([open])')) d.open = true; return p.innerText; }, tab);
      n += 1; all += `\n\n######## PAGE ${String(n).padStart(2, '0')} ${tab}\n${text.replace(/\n{2,}/g, '\n')}`;
    }
  }
  fs.writeFileSync(`${out}/${st._seed || 'town'}.txt`, `${st.name}, ${st.tier}, ${st.population} people${all}\n`); console.log(st.name, st.tier, n, 'pages', all.length, 'letters');
  await br.close();
})().catch((e) => { console.error(String(e).slice(0, 500)); process.exit(1); });
```
