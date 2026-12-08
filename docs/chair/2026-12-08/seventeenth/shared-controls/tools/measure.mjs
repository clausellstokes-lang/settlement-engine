// SHARED CONTROLS: measure every specimen of the sample page in Chromium (computed styles, every state).
// Start the dev server first: `npx vite --port 4190 --strictPort` (repository root). Then:
//   node docs/chair/2026-12-08/seventeenth/shared-controls/tools/measure.mjs [--width 1440] [--query proposal=1] [--json out.json]
// Colours are named back to their tokens by tools/tokens.mjs's table where a token holds the value.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { tokenName } from './tokens.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const width = Number(arg('--width', 1440));
const url = `http://localhost:4190/docs/chair/2026-12-08/seventeenth/shared-controls/sample/index.html?${arg('--query', '')}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width, height: 900 } });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

const READ = (el) => {
  const c = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return {
    tag: el.tagName.toLowerCase(), fs: c.fontSize, fw: c.fontWeight, h: Math.round(r.height), color: c.color,
    bg: c.backgroundColor, bgi: c.backgroundImage === 'none' ? '' : 'image', radius: c.borderRadius, shadow: c.boxShadow,
    border: `${c.borderTopWidth} ${c.borderTopStyle} ${c.borderTopColor}`, outline: `${c.outlineWidth} ${c.outlineStyle} ${c.outlineColor}`, opacity: c.opacity,
  };
};
const specs = await page.$$eval('.spec', (els) => els.map((e) => ({ part: e.dataset.part, v: e.dataset.variant })));
const out = [];
for (const s of specs) {
  const sel = `.spec[data-part="${s.part}"][data-variant="${s.v}"] .spec-body`;
  const handle = await page.$(`${sel} :is(button,a,input,select,textarea,[tabindex]:not([tabindex="-1"]),[role=status],[role=alert])`) || await page.$(`${sel} > *`);
  if (!handle) { out.push({ ...s, missing: true }); continue; }
  const rest = await handle.evaluate((el, f) => new Function('el', `return (${f})(el)`)(el), READ.toString());
  const runs = await page.$eval(sel, (body) => {
    const m = {};
    const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const t = w.currentNode; if (!t.textContent.trim()) continue; const p = t.parentElement; const st = getComputedStyle(p); if (st.visibility === 'hidden' || st.display === 'none') continue; m[st.fontSize] = (m[st.fontSize] || 0) + 1; }
    return m;
  });
  const states = {};
  const box = await handle.boundingBox();
  if (box && box.width > 0) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(160);
    states.hover = await handle.evaluate((el, f) => new Function('el', `return (${f})(el)`)(el), READ.toString());
    await page.mouse.down(); await page.waitForTimeout(80);
    states.pressed = await handle.evaluate((el, f) => new Function('el', `return (${f})(el)`)(el), READ.toString());
    await page.mouse.up(); await page.mouse.move(0, 0);
    await page.keyboard.press('Shift');
    await handle.focus().catch(() => {});
    await page.waitForTimeout(80);
    states.focus = await handle.evaluate((el, f) => ({ ...new Function('el', `return (${f})(el)`)(el), fv: el.matches(':focus-visible') }), READ.toString());
    await handle.evaluate((el) => el.blur && el.blur());
    await page.keyboard.press('Escape');
  }
  out.push({ ...s, rest, runs, states });
}
await browser.close();
const j = arg('--json');
if (j) fs.writeFileSync(j, JSON.stringify(out, null, 1));
const nm = (c) => tokenName(c);
const diff = (a, b) => !b ? '-' : ['color', 'bg', 'bgi', 'border', 'shadow', 'outline', 'opacity'].filter((k) => a[k] !== b[k]).map((k) => `${k}→${k === 'color' || k === 'bg' ? nm(b[k]) : b[k]}`).join('; ') || 'no change';
console.log(`width ${width}\n| part | variant | el | text px | h | ink | ground | corner | shadow | border | hover | pressed | focus | text runs (px:count) |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
for (const r of out) {
  if (r.missing) { console.log(`| ${r.part} | ${r.v} | MISSING |`); continue; }
  const a = r.rest; const st = r.states;
  const brd = a.border.startsWith('0px') ? 'none' : a.border.replace(/rgba?\([^)]*\)/, (c) => nm(c));
  console.log(`| ${r.part} | ${r.v} | ${a.tag} | ${a.fs} ${a.fw} | ${a.h} | ${nm(a.color)} | ${a.bgi ? 'image+' : ''}${nm(a.bg)} | ${a.radius} | ${a.shadow === 'none' ? 'none' : 'yes'} | ${brd} | ${diff(a, st.hover)} | ${diff(a, st.pressed)} | ${st.focus ? (st.focus.fv ? 'fv ' : '') + diff(a, st.focus) : '-'} | ${Object.entries(r.runs).map(([k, n]) => `${k.replace('px', '')}:${n}`).join(' ')} |`);
}
