/** wrapIndent.mjs: on the owner's page at 390 and 1440, every Backs and Services line whose names run onto more than one
 * row: the left of the first name of each later row against the left of the line's label (the twin) or of the line's
 * own box (the live tab, whose label is a flex item). */
import { chromium, serveAll, openTab, WIDTHS } from './housesApp.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const servers = await serveAll();
const out = {};
for (const [wn, vp] of Object.entries(WIDTHS)) for (const side of ['live', 'twin']) {
  const { page, context } = await openTab(browser, servers, side, 'owner', vp);
  out[`${wn}-${side}`] = await page.evaluate((side) => {
    const rows = [];
    for (const which of ['backs', 'services']) for (const line of document.querySelectorAll(`[data-testid="institution-${which}"]`)) {
      const box = side === 'twin' ? line.closest('p.lk-entry__line') : line;
      const label = side === 'twin' ? box.querySelector('.lk-entry__label') : line.firstElementChild;
      const names = Array.from(side === 'twin' ? line.children : line.children).filter((c) => c !== label);
      const lab = label.getBoundingClientRect();
      // a later row: a name whose top stands at least 8 px below the name before it (a row, not a baseline's step)
      const starts = names.filter((n, i) => i > 0 && n.getBoundingClientRect().top - names[i - 1].getBoundingClientRect().top >= 8);
      for (const first of starts) {
        rows.push({ id: line.closest('section').id.replace('dossier-institution-', ''), which, labelLeft: +lab.left.toFixed(1), indent: +(first.getBoundingClientRect().left - lab.left).toFixed(1), name: first.textContent.trim().slice(0, 30) });
      }
    }
    return rows;
  }, side);
  await context.close();
}
for (const [k, rows] of Object.entries(out)) { const ind = rows.map((r) => r.indent); console.log(k, 'wrapped rows', rows.length, 'indents', JSON.stringify([...new Set(ind)]), JSON.stringify(rows.slice(0, 3))); }
await servers.close(); await browser.close();
