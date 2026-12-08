// markclip.mjs <workdir> [css]: at 390, every door mark in the plan table whose box runs past its cell's right edge.
import { createRequire } from 'node:module';
const ROOT = '/home/user/settlement-engine';
const { chromium } = createRequire(ROOT + '/package.json')('playwright');
const { spawn } = await import('node:child_process');
const [work, css] = process.argv.slice(2);
const srv = spawn('node', [new URL('./serve.mjs', import.meta.url).pathname, work + '/e2e', '4199'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 500));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:4199/pricing', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
if (css) await page.addStyleTag({ content: css });
const out = await page.evaluate(() => [...document.querySelectorAll('table.pr-plans [data-under-development-mark]')].map((m) => {
  const cell = m.closest('td,th').getBoundingClientRect(); const r = m.getBoundingClientRect();
  return { text: m.closest('li,span,th')?.textContent.slice(0, 30), over: Math.round(r.right - cell.right) };
}).filter((x) => x.over > 0));
console.log(JSON.stringify({ marks_past_their_cell: out.length, out }));
await b.close(); srv.kill();
