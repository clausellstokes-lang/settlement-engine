// CURES AFTER 15, unit (5b), measure only (built site, `vite build --mode e2e`, `vite preview`; the browser at /opt/pw-browsers/chromium).
// reach.mjs <base> <path> <W> [css]: each option of each .cx-filters row, under the pointer: the painted pixels' box (the
// option's ::before shown against hidden) beside its hit layer's box (::after); and the pixels shared with the row's chosen option.
// CURES AFTER 16, (5c): env H sets the viewport's height (a wrapped row's second line stood under the dark band at the foot of a 900 px viewport).
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE, PATH, Ws, CSS = ''] = process.argv.slice(2); const W = +Ws; const phone = W < 600;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: +(process.env.H || 900) }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
const p = await ctx.newPage(); await p.goto(BASE + PATH); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
if (CSS) { await p.addStyleTag({ content: CSS }); await p.waitForTimeout(600); }
const helper = await (await b.newContext()).newPage();
const diffBox = (a, c) => helper.evaluate(async ([x, y]) => {
  const px = async (s) => { const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()); const cv = new OffscreenCanvas(bm.width, bm.height); const g = cv.getContext('2d'); g.drawImage(bm, 0, 0); return [g.getImageData(0, 0, bm.width, bm.height).data, bm.width]; };
  const [[A, w], [B]] = [await px(x), await px(y)]; let l = 1e9, r = -1, t = 1e9, bo = -1;
  for (let k = 0; k < A.length; k += 4) { const d = Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]); if (d > 24) { const i = k / 4, X = i % w, Y = (i / w) | 0; l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); bo = Math.max(bo, Y); } }
  return r < 0 ? null : { l, r: r + 1, t, b: bo + 1 };
}, [a, c]);
const rows = await p.evaluate(() => [...document.querySelectorAll('.cx-filters')].map((row, ri) => [...row.children].map((e, i) => { e.setAttribute('data-rx', `${ri}-${i}`); return `${ri}-${i}`; })));
for (const ids of rows) for (const id of ids) {
  const loc = p.locator(`[data-rx="${id}"]`); await loc.scrollIntoViewIfNeeded(); await p.mouse.move(0, 0); await loc.hover({ force: true }); await p.waitForTimeout(250);
  const g = await p.evaluate((id) => { const e = document.querySelector(`[data-rx="${id}"]`); const r = e.getBoundingClientRect(); const a = getComputedStyle(e, '::after');
    const px = (v) => parseFloat(v) || 0; const bl = px(getComputedStyle(e).borderLeftWidth), bt = px(getComputedStyle(e).borderTopWidth);
    return { t: e.textContent.trim(), pressed: e.getAttribute('aria-pressed'), box: { l: r.left, r: r.right, t: r.top, b: r.bottom }, hitPos: a.position, hit: a.content === 'none' ? null : { l: r.left + bl + px(a.left), t: r.top + bt + px(a.top), r: r.right - bl - px(a.right), b: r.bottom - bt - px(a.bottom) }, sy: scrollY };
  }, id);
  const clip = { x: Math.max(0, Math.floor(g.box.l - 30)), y: Math.max(0, Math.floor(g.box.t - 20)), width: Math.ceil(g.box.r - g.box.l + 60), height: Math.ceil(g.box.b - g.box.t + 40) };
  const shot = async (hide) => { await p.evaluate(([id, h]) => { let s = document.getElementById('rx'); if (!s) { s = document.createElement('style'); s.id = 'rx'; document.head.append(s); } s.textContent = h ? `[data-rx="${id}"]::before{visibility:hidden !important}` : ''; }, [id, hide]); await p.waitForTimeout(80); return (await p.screenshot({ clip })).toString('base64'); };
  const on = await shot(false), off = await shot(true); await p.evaluate(() => document.getElementById('rx')?.remove());
  const pb = await diffBox(on, off); const paint = pb && { l: pb.l + clip.x, r: pb.r + clip.x, t: pb.t + clip.y, b: pb.b + clip.y };
  const f = (o) => o && `${o.l.toFixed(1)},${o.t.toFixed(1)} to ${o.r.toFixed(1)},${o.b.toFixed(1)}`;
  const cover = paint && g.hit ? { l: +(paint.l - g.hit.l).toFixed(1), r: +(g.hit.r - paint.r).toFixed(1), t: +(paint.t - g.hit.t).toFixed(1), b: +(g.hit.b - paint.b).toFixed(1) } : null;
  console.log(JSON.stringify({ id, t: g.t, pressed: g.pressed, box: f(g.box), paint: f(paint), hit: f(g.hit), hitMinusPaint: cover }));
}
await b.close();
