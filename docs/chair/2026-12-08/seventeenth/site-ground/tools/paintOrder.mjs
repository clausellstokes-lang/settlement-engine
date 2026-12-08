#!/usr/bin/env node
// paintOrder.mjs: THE PAINT ORDER TABLE (SITE-GROUND 6, unit 1 (b)). On a served build, one route at one width:
// the shell's own parts (the header, the footer in its pinned (desk) or in-flow (phone) form, the phone's bar, the
// two scroll buttons) and a stand-in (fixed, inset 0, opaque) at each distinct z-index the census
// (fixedLayers.mjs) finds at each mount point (inside <main>; in the shell beside <main>; carried to the body).
// For every pair that can overlap, WHICH IS PAINTED ON TOP, read by the e2e's own paint probe (pointer-events lifted
// for one hit-test: what is PAINTED at a point, never rectangles alone): first ON THE WASHED PAGE, then on the same
// page with the wash taken off (the wrapper loses `page-wash`, so no rule of siteWash.css applies). A cell where the
// two differ is the defect's reach. Pairs within one mount point are not read: both layers share every ancestor, so
// the wash cannot part them.
//
//   node paintOrder.mjs --base http://localhost:4180 --route /terms --width 1440 [--plant "<css>"] [--json]
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium, openPage, args } from './lib/open.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const a = args(process.argv.slice(2), { base: 'http://localhost:4180', route: '/terms', width: 1440 });
const census = JSON.parse(execFileSync('node', [join(here, 'fixedLayers.mjs'), '--json'], { cwd: join(here, '../../../../../..'), maxBuffer: 1 << 24 }).toString());
const zs = (m) => census.summary.distinctZ[m].filter((z) => z === 'auto' || /^-?\d+$/.test(z));
const LAYERS = ['main', 'shell', 'body'].flatMap((mount) => zs(mount).map((z) => ({ mount, z })));

const PAINTED_AT = `(x, y) => {
  const probe = document.createElement('style');
  probe.textContent = '*{pointer-events:auto!important}';
  document.head.appendChild(probe);
  const el = document.elementFromPoint(x, y);
  probe.remove();
  return el;
}`;

async function read(p) {
  return p.evaluate(({ LAYERS, src }) => {
    const paintedAt = new Function(`return (${src})`)();
    const main = document.querySelector('main#main-content');
    const mountIn = { main: (el) => main.appendChild(el), shell: (el) => main.parentNode.insertBefore(el, main.nextSibling), body: (el) => document.body.appendChild(el) };
    const stand = ({ mount, z }, tag) => {
      const el = document.createElement('div');
      el.setAttribute('data-probe', tag);
      Object.assign(el.style, { position: 'fixed', inset: '0', zIndex: String(z), background: '#000' });
      mountIn[mount](el);
      return el;
    };
    const phone = innerWidth < 600;
    const vis = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + Math.min(r.height / 2, 20);
      return r.width > 0 && r.height > 0 && y >= 0 && y < innerHeight && x >= 0 && x < innerWidth ? { x, y } : null; };
    const parts = () => ({
      header: document.querySelector('header[data-sf-arrow-header]'),
      [phone ? 'footer (in flow)' : 'footer (pinned)']: document.querySelector('footer'),
      ...(phone ? { 'phone bar': [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed') } : {}),
      'scroll-to-top': document.querySelector('[aria-label="Scroll to top"]'),
      'scroll-to-bottom': document.querySelector('[aria-label="Scroll to bottom"]'),
    });
    const out = {};
    for (const [name, el] of Object.entries(parts())) {
      const at = vis(el);
      if (!at) { out[`${name}`] = 'not in view'; continue; }
      for (const L of LAYERS) {
        const s = stand(L, 'stand');
        const hit = paintedAt(at.x, at.y);
        out[`${L.mount}@${L.z} vs ${name}`] = hit === s ? 'stand-in' : (el.contains(hit) ? name : `other:${hit && hit.tagName}`);
        s.remove();
      }
    }
    for (let i = 0; i < LAYERS.length; i++) for (let j = 0; j < LAYERS.length; j++) {
      const A = LAYERS[i]; const B = LAYERS[j];
      if (A.mount >= B.mount) continue;
      const sa = stand(A, 'a'); const sb = stand(B, 'b');
      const hit = paintedAt(innerWidth / 2, innerHeight / 2);
      out[`${A.mount}@${A.z} vs ${B.mount}@${B.z}`] = hit === sa ? `${A.mount}@${A.z}` : hit === sb ? `${B.mount}@${B.z}` : `other:${hit && hit.tagName}`;
      sa.remove(); sb.remove();
    }
    return out;
  }, { LAYERS, src: PAINTED_AT });
}

const b = await chromium.launch();
const { ctx, p } = await openPage(b, a);
if (a.plant) await p.addStyleTag({ content: String(a.plant) });
const washed = await p.evaluate(() => !!document.querySelector('.page-wash'));
const result = { route: a.route, width: +a.width, washed, plant: a.plant || null, layers: LAYERS.length, positions: {} };
const phone = +a.width < 600;
for (const pos of phone ? ['mid', 'end'] : ['mid']) {
  await p.evaluate((pos) => window.scrollTo(0, pos === 'end' ? document.documentElement.scrollHeight : Math.round(document.documentElement.scrollHeight / 3)), pos);
  await p.waitForTimeout(600);
  const w = await read(p);
  await p.evaluate(() => document.querySelector('.parchment-bg').classList.remove('page-wash'));
  await p.waitForTimeout(300);
  await p.evaluate((pos) => window.scrollTo(0, pos === 'end' ? document.documentElement.scrollHeight : Math.round(document.documentElement.scrollHeight / 3)), pos);
  await p.waitForTimeout(600);
  const u = await read(p);
  if (washed) await p.evaluate(() => document.querySelector('.parchment-bg').classList.add('page-wash'));
  await p.waitForTimeout(300);
  const cells = Object.keys(w);
  const differ = cells.filter((k) => w[k] !== u[k]).map((k) => ({ cell: k, washed: w[k], unwashed: u[k] }));
  // the reach, grouped: for each opponent, the layers whose order with it the wash turns over
  const reach = {};
  for (const d of differ) { const [l, r] = d.cell.split(' vs '); (reach[r] ||= []).push(`${l.split('@')[1]}${d.washed === r ? '' : '*'}`); }
  for (const k of Object.keys(reach)) reach[k] = `${differ.find((d) => d.cell.endsWith(` vs ${k}`)).cell.split('@')[0]}@{${reach[k].join(',')}}`;
  result.positions[pos] = { cells: cells.length, differ: differ.length, reach, ...(a.json ? { differing: differ, washed: w, unwashed: u } : {}) };
}
await ctx.close(); await b.close();
console.log(JSON.stringify(result, null, a.json ? 1 : 0));
