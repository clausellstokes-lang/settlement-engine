// CURES AFTER 11, C4 part one: each page at 1440 on the built site (vite build --mode e2e, vite preview), its sheet box and its
// words reach (the outermost fiftieth each side left out). node cures11Widths.measure.mjs [baseUrl]. A record, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { stillInit, AUTH } from '/home/user/settlement-engine/e2e/support/pageProof.js';
const BASE = process.argv[2] || 'http://localhost:4302';
const PAID = JSON.stringify(AUTH.paid);
const pages = [
  ['/terms'], ['/privacy'], ['/refunds'], ['/about/what-this-is'], ['/about/guide'], ['/roadmap'], ['/first-hundred'], ['/founders'],
  ['/verify-email'], ['/dossier-success'], ['/no-such-page-here'], ['/screen'], ['/create'], ['/create?mode=basic'], ['/create?mode=advanced'],
  ['/settlements', PAID], ['/gallery'], ['/pricing'], ['/account', PAID], ['/compendium'], ['/compendium/institutions'], ['/compendium/economy'], ['/compendium/tier-thorp'], ['/'], ['/realm'],
];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const [path, auth] of pages) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.addInitScript(stillInit, { seed: 1, storage: auth ? { settlement_mock_auth: auth } : {} });
  await p.goto(BASE + path); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    const cs = getComputedStyle(main, '::before');
    const mb = main.getBoundingClientRect();
    const paper = cs.content && cs.content !== 'none' ? [Math.round(mb.left + parseFloat(cs.left || 0)), Math.round(mb.left + parseFloat(cs.left || 0) + parseFloat(cs.width || 0))] : null;
    const se = document.querySelector('[data-sheet]'); const sheet = se ? se.getAttribute('data-sheet') + ' ' + (() => { const k = se.querySelector('.sg-sheet') || se; const r = k.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(r.right); })() : null;
    const L = [], R = [];
    const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    let n; const range = document.createRange();
    while ((n = w.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement; if (!el || el.closest('header,footer,nav[aria-label="Main"],[aria-hidden="true"]')) continue;
      range.selectNodeContents(n);
      for (const rc of range.getClientRects()) { if (rc.width < 1 || rc.height < 1) continue; L.push(rc.left); R.push(rc.right); }
    }
    L.sort((a, b) => a - b); R.sort((a, b) => a - b);
    const q = (arr, f) => arr.length ? Math.round(arr[Math.min(arr.length - 1, Math.floor(arr.length * f))]) : null;
    return { sheet, paper, words: [q(L, 0.02), q(R, 0.98)], n: L.length };
  });
  console.log(JSON.stringify({ path, url: new URL(p.url()).pathname + new URL(p.url()).search, ...r }));
  await ctx.close();
}
await b.close();
