const { chromium } = require('playwright');
const base = 'http://127.0.0.1:8765/';
const PAGES = ['look-f3-economics-city', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp', 'look-f3-people-city', 'look-f3-institutions-city'];
const END = process.argv[2] === 'end'; // with the page's end marking the last entry
(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    for (const id of PAGES) {
      const p = await ctx.newPage();
      await p.goto(base + id + '.html'); await p.waitForTimeout(300);
      const r = await p.evaluate(({ END }) => {
        const root = document.querySelector('.lk-f3');
        const band = root.querySelector('.lk-f3-site'); const row = root.querySelector('.lk-f3-jump');
        const ids = [...root.querySelectorAll('.lk-f3-select option')].map((o) => o.value.slice(1));
        const heads = ids.map((i) => document.getElementById(i));
        const column = root.querySelector('.lk-f3-column');
        const walker = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
        const texts = []; for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue.trim()) texts.push(n);
        // each text node's section: the last head at or before it in document order
        const sec = texts.map((n) => { let k = -1; heads.forEach((hd, j) => { if (hd.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING || hd.contains(n)) k = j; }); return k; });
        const max = document.documentElement.scrollHeight - innerHeight;
        const res = {};
        for (const R of [16, 96]) {
          let failI = 0, steps = 0; const marked = new Set(); const fails = [];
          const ys = []; for (let y = 0; y < max; y += 40) ys.push(y); ys.push(max);
          for (const y of ys) {
            window.scrollTo({ top: y, behavior: 'instant' });
            const baseY = Math.max(band.getBoundingClientRect().bottom, row.offsetParent ? row.getBoundingClientRect().bottom : 0);
            const edge = baseY + R;
            let i = 0; heads.forEach((hd, k) => { if (hd.getBoundingClientRect().top <= edge) i = k; });
            if (END && y >= max - 1) i = heads.length - 1;
            marked.add(i); steps++;
            // (i): a line box of section i on screen under the band (and the docked row)
            let ok = false;
            for (let t = 0; t < texts.length && !ok; t++) {
              if (sec[t] !== i) continue;
              const rg = document.createRange(); rg.selectNodeContents(texts[t]);
              for (const rc of rg.getClientRects()) if (rc.height > 0 && rc.bottom > baseY + 1 && rc.top < innerHeight - 1) { ok = true; break; }
            }
            if (!ok) { failI++; if (fails.length < 4) fails.push(`${y}:${ids[i]}`); }
          }
          res[R] = { steps, failI, fails, failII: ids.filter((_, k) => !marked.has(k)) };
        }
        return res;
      }, { END });
      out.push(`${w} ${id}: R16 steps ${r[16].steps} fail(i) ${r[16].failI} [${r[16].fails}] fail(ii) ${r[16].failII.length} [${r[16].failII}] | R96 fail(i) ${r[96].failI} [${r[96].fails}] fail(ii) ${r[96].failII.length} [${r[96].failII}]`);
      await p.close();
    }
  }
  console.log(out.join('\n'));
  await b.close();
})();
