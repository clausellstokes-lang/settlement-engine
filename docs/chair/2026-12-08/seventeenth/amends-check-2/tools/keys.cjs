// keys.cjs: AMENDS CHECK 2, part B5. THE KEYBOARD AND THE SPOKEN NAMES of the Guide's eight Reference rows, in
// Chromium, at 1440 and at 390 (phone emulated). From the top of the page, Tab until the first row has focus (the
// presses counted), then Tab seven times more: each stop's address in order, whether it matches :focus-visible, its
// outline, and the pixels its row's picture changes focused beside blurred (the same scroll, the focus taken off by
// script and put back). The spoken name and role of each row from the browser's own accessibility tree (CDP).
//   node keys.cjs <worktree> <base url> <out dir>
const W = process.argv[2], BASE = process.argv[3], OUT = process.argv[4];
const { chromium } = require(W + '/node_modules/playwright');
const { execFileSync } = require('child_process');
const PX = __dirname + '/pxdiff.py';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m });
    const p = await ctx.newPage(); await p.goto(BASE + '/about/guide');
    await p.waitForSelector('#reference a[href^="/compendium?tab="]', { timeout: 20000 }); await p.evaluate(() => document.fonts.ready);
    const cdp = await ctx.newCDPSession(p);
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '#reference a[href^="/compendium?tab="]' });
    const spoken = [];
    for (const id of nodeIds) { const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId: id, fetchRelatives: false }); const n = nodes.find((x) => !x.ignored) || nodes[0]; spoken.push(`${n.role && n.role.value}: "${n.name && n.name.value}"`); }
    const texts = await p.$$eval('#reference a[href^="/compendium?tab="]', (as) => as.map((a) => { const s = a.querySelectorAll('span'); return s.length > 1 ? s[0].textContent + s[1].textContent : a.textContent; }));
    let presses = 0, first = null;
    for (; presses < 400; ) { await p.keyboard.press('Tab'); presses++; first = await p.evaluate(() => document.activeElement && document.activeElement.closest && document.activeElement.closest('#reference') ? document.activeElement.getAttribute('href') : null); if (first && first.startsWith('/compendium?tab=')) break; }
    const stops = [];
    for (let i = 0; i < 8; i++) {
      if (i > 0) await p.keyboard.press('Tab');
      await p.waitForTimeout(250);
      const st = await p.evaluate(() => { const a = document.activeElement; const o = a.closest('li') ? a.closest('li').getBoundingClientRect() : a.getBoundingClientRect(); const cs = getComputedStyle(a); return { href: a.getAttribute('href'), fv: a.matches(':focus-visible'), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} offset ${cs.outlineOffset}`, clip: { x: Math.max(0, o.left - 8), y: Math.max(0, o.top - 8), width: o.width + 16, height: o.height + 16 } }; });
      const key = (st.href || '').split('=')[1];
      const f1 = `${OUT}/keys-${w}-${i + 1}-focused.png`, f0 = `${OUT}/keys-${w}-${i + 1}-blurred.png`;
      await p.screenshot({ path: f1, clip: st.clip });
      await p.evaluate(() => { window.__ac = document.activeElement; document.activeElement.blur(); }); await p.waitForTimeout(250);
      await p.screenshot({ path: f0, clip: st.clip });
      await p.evaluate(() => window.__ac.focus()); await p.waitForTimeout(100);
      const d = execFileSync('python3', ['-I', PX, f1, f0]).toString().trim().replace(/^.*: /, '');
      stops.push(`${i + 1} ${key} focus-visible ${st.fv} outline ${st.outline}; focused beside blurred ${d}`);
    }
    console.log(`AT ${w}: Tab presses from the top to the first row: ${presses}\n  ${stops.join('\n  ')}\n  spoken (browser tree):\n  ${spoken.map((s, i) => `${s}  | label+line equal: ${s.endsWith(`"${texts[i]}"`)}`).join('\n  ')}`);
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
