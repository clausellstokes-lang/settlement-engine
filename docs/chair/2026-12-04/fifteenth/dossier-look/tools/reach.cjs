// SECTION LIST 3 · THE MARK AT THE FOOT OF THE PAGE, proved in Chromium (DOSSIER-LOOK 8, extending DOSSIER-LOOK 7's reach
// tool). Serve docs/samples/organic-craft with public/fonts at /fonts on 127.0.0.1:8765, then `node tools/reach.cjs`; `smooth`
// as the argument runs the pick under smooth motion (no reduced-motion preference) on the Overview city page alone.
// Six pages, 1440 x 900 and 390 x 844, the Economics flows fold shut and open: a walk down in 40 px steps (8 px within the last
// two screens) and back up, reading the PAGE'S OWN MARK (aria-current, and the select's value) at every step against the
// definition the page's own script carries (markOf, lifted from the page: no copy here); laws (i) to (iv); then a pick of
// each entry (the list's link on a desk, the select on a phone): marked, named by the row, and one 40 px step later the
// line decides again. Each entry's stretch is its first to last marked step on the walk down (a lower bound, in px).
const { chromium } = require('playwright');
const MODE = process.argv[2] === 'smooth' ? 'smooth' : 'page';
const base = 'http://127.0.0.1:8765/';
const PAGES = ['look-f3-economics-city', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp', 'look-f3-people-city', 'look-f3-institutions-city'];
(async () => {
  const b = await chromium.launch();
  const rows = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: MODE === 'smooth' ? 'no-preference' : 'reduce' });
    for (const id of (MODE === 'smooth' ? ['look-f3-overview-city', 'look-f3-institutions-city'] : PAGES)) for (const fold of (id.startsWith('look-f3-economics') ? ['shut', 'open'] : ['-'])) {
      const p = await ctx.newPage();
      await p.goto(base + id + '.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
      const r = await p.evaluate(async ({ MODE, fold }) => {
        const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        const root = document.querySelector('.lk-f3');
        const script = [...document.scripts].map((s) => s.textContent).find((t) => t.includes('lk-f3'));
        const src = (script.match(/function markOf\([\s\S]*?\n\}/) || [null])[0];
        if (!src) return { error: 'no markOf in the page' };
        const markOf = new Function(`return ${src}`)();
        if (fold === 'open') { const d = document.getElementById('economics-flows').closest('details'); d.open = true; }
        const band = root.querySelector('.lk-f3-site'); const row = root.querySelector('.lk-f3-jump');
        const select = root.querySelector('.lk-f3-select');
        const ids = [...select.options].map((o) => o.value.slice(1));
        const words = [...select.options].map((o) => o.textContent);
        const heads = ids.map((i) => document.getElementById(i));
        const column = root.querySelector('.lk-f3-column');
        const walker = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
        const texts = []; for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue.trim()) texts.push(n);
        const sec = texts.map((n) => { let k = -1; heads.forEach((hd, j) => { if (hd.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING || hd.contains(n)) k = j; }); return k; });
        const foot = () => Math.max(band.getBoundingClientRect().bottom, row.offsetParent ? row.getBoundingClientRect().bottom : 0);
        const rule = (pick = -1) => markOf(scrollY, innerHeight, document.documentElement.scrollHeight, heads.map((hd) => hd.getBoundingClientRect().top + scrollY), foot(), pick);
        const pageMark = () => { const i = select.selectedIndex; const cur = [...root.querySelectorAll('.lk-f3-list a')].findIndex((a) => a.hasAttribute('aria-current')); return i === cur ? i : `split ${i}/${cur}`; };
        const most = document.documentElement.scrollHeight - innerHeight;
        const ys = []; for (let y = 0; y < most;) { ys.push(y); y += y >= most - 2 * innerHeight ? 8 : 40; } ys.push(most);
        const lineOk = (i) => { const fb = foot(); for (let t = 0; t < texts.length; t++) { if (sec[t] !== i) continue; const rg = document.createRange(); rg.selectNodeContents(texts[t]); for (const rc of rg.getClientRects()) if (rc.height > 0 && rc.bottom > fb + 1 && rc.top < innerHeight - 1) return true; } return false; };
        const walk = async (order) => {
          const seen = []; let failI = 0, back = 0, disagree = 0; const fails = [];
          for (const y of order) {
            window.scrollTo({ top: y, behavior: 'instant' }); await frame();
            const want = rule(); const got = pageMark();
            if (got !== want) { disagree++; if (fails.length < 3) fails.push(`${y}: page ${got} rule ${want}`); }
            if (!lineOk(want)) { failI++; if (fails.length < 3) fails.push(`(i) ${y}:${ids[want]}`); }
            if (seen.length && (order[0] === 0 ? want < seen.at(-1)[1] : want > seen.at(-1)[1])) back++;
            seen.push([y, want]);
          }
          return { seen, failI, back, disagree, fails };
        };
        window.scrollTo({ top: 0, behavior: 'instant' }); await frame();
        const top = pageMark();
        // today's rule at the top (the band's foot + 16, the last head at or above it)
        const today = (() => { const e = foot() + 16; let i = 0; heads.forEach((hd, k) => { if (hd.getBoundingClientRect().top <= e) i = k; }); return i; })();
        const down = await walk(ys); const up = await walk([...ys].reverse());
        // stretches (down walk): each entry's first and last marked y
        const st = ids.map((_, k) => { const at = down.seen.filter(([, m]) => m === k).map(([y]) => y); return at.length ? at.at(-1) - at[0] : -1; });
        const docTop = heads.map((hd) => hd.getBoundingClientRect().top + scrollY);
        const colEnd = column.getBoundingClientRect().bottom + scrollY;
        const len = docTop.map((t, k) => (k + 1 < docTop.length ? docTop[k + 1] : colEnd) - t);
        const short = len.indexOf(Math.min(...len));
        const minSt = Math.min(...st);
        // (v) picks
        const picks = [];
        {
          for (let k = 0; k < ids.length; k++) {
            window.scrollTo({ top: 0, behavior: 'instant' }); await frame(); window.dispatchEvent(new Event('scroll')); await frame();
            if (innerWidth >= 960) root.querySelector(`.lk-f3-list a[href="#${ids[k]}"]`).click();
            else { select.value = `#${ids[k]}`; select.dispatchEvent(new Event('change')); }
            let moving = 0, during = 0;
            if (MODE === 'smooth') { // the jump's own motion: the pick holds at every frame until the page stands still
              for (let last = -1, still = 0, f = 0; still < 10 && f < 400; f++) { await frame(); if (pageMark() !== k) during++; if (scrollY === last) still++; else { still = 0; moving++; } last = scrollY; }
            } else { await frame(); await new Promise((r) => setTimeout(r, 20)); await frame(); }
            const m1 = pageMark(); const named = select.options[select.selectedIndex].textContent;
            const docked = Math.abs(row.getBoundingClientRect().top - band.getBoundingClientRect().bottom) < 1;
            const stepBy = scrollY + 40 <= most ? 40 : -40;
            window.scrollBy({ top: stepBy, behavior: 'instant' }); await frame();
            const m2 = pageMark(); const want2 = rule();
            picks.push({ k, ok: m1 === k && named === words[k] && during === 0, moving, docked: innerWidth >= 960 ? '-' : docked, after: m2 === want2, m1, m2, want2 });
          }
        }
        return { steps: ys.length, top, today, topName: words[top], todayName: words[today], down: { failI: down.failI, back: down.back, disagree: down.disagree, fails: down.fails },
          up: { failI: up.failI, back: up.back, disagree: up.disagree, fails: up.fails }, never: ids.filter((_, k) => st[k] < 0),
          short: `${words[short]} (${Math.round(len[short])} px) stretch ${st[short]}`, minSt: `${words[st.indexOf(minSt)]} ${minSt}`, picks: picks.length ? `${picks.filter((x) => x.ok).length}/${picks.length} marked+named; after one step ${picks.filter((x) => x.after).length}/${picks.length}; docked ${picks.filter((x) => x.docked === true).length}${MODE === 'smooth' ? `; frames in motion ${picks.map((x) => x.moving).join(',')}` : ''}` : '-', bad: picks.filter((x) => !x.ok || !x.after) };
      }, { MODE, fold });
      rows.push(`${w} ${id} ${fold}: ${JSON.stringify(r)}`);
      await p.close();
    }
    await ctx.close();
  }
  console.log(rows.join('\n'));
  await b.close();
})();
