// printPage.mjs: SITE-PAGE CREATE E's copy of the ground lane's printMeasure.mjs (site-ground/tools/), ONE CHANGE: the
// page is opened from a proof tool build and a row of its list (lib/openRow.mjs) in place of a bare route; the measure
// is the ground lane's, unchanged.
//
//   node printPage.mjs --work <proofPages work dir> --id create-basic --width 1440
//
// printMeasure.mjs: WHAT A PAGE PRINTS (SITE-GROUND 1). Under the wash a printed page is text on plain paper: no
// veil, no mask, no painting.
//
//   node printMeasure.mjs --base http://localhost:4180 --route /terms --width 1440 [--force-wash name:sheet --css ...]
//
// The page is opened under print media (emulateMedia 'print'), its text and controls made transparent, and the
// whole page photographed (a screenshot draws backgrounds, as a printer does with "background graphics" on: the
// worst case). Inside main's box, every pixel is read: PLAIN when each channel is within 8 of white or of the page
// tone; anything else is ground (painting, veil, mask's dissolve). Also prints a PDF (printBackground false, the
// browsers' default) and says its size and page count. One JSON line.
import { chromium, forceWash, args } from '../../../site-ground/tools/lib/open.mjs';
import { openPage } from './lib/openRow.mjs';
const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440 });
const b = await chromium.launch();
const { ctx, p } = await openPage(b, { ...a, media: 'print' });
if (a['force-wash']) { const [name, sheet] = String(a['force-wash']).split(':'); await forceWash(p, { name, sheet, css: String(a.css || '').split(',').filter(Boolean) }); }
await p.addStyleTag({ content: 'main#main-content, main#main-content * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; border-color: transparent !important; }' });
await p.waitForTimeout(300);
const box = await p.evaluate(() => { const r = document.querySelector('main#main-content').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; });
const png = (await p.screenshot({ fullPage: true })).toString('base64');
const blank = await ctx.newPage();
const r = await blank.evaluate(async ({ png, box }) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const [x0, y0, w, h] = box; const d = g.getImageData(x0, y0, Math.min(w, c.width - x0), Math.min(h, c.height - y0)).data;
  let n = 0, ground = 0; const near = (k, t) => Math.abs(d[k] - t[0]) <= 8 && Math.abs(d[k + 1] - t[1]) <= 8 && Math.abs(d[k + 2] - t[2]) <= 8;
  for (let k = 0; k < d.length; k += 4) { n++; if (!near(k, [255, 255, 255]) && !near(k, [251, 245, 230]) && !near(k, [247, 240, 228])) ground++; }
  return { pixels: n, ground };
}, { png, box });
const pdf = await p.pdf({ printBackground: false });
const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(JSON.stringify({ route: a.id, width: +a.width, wash: a['force-wash'] || null, mainBox: box, pixels: r.pixels, groundPixels: r.ground, groundShare: +(r.ground / r.pixels).toFixed(4), pdfBytes: pdf.length, pdfPages: pages }));
await b.close();
