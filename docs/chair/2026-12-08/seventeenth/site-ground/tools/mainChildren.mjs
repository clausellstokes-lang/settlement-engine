#!/usr/bin/env node
// mainChildren.mjs: THE CURE'S PROOFS (b) AND (c) ON EVERY WASHED PAGE (SITE-GROUND 7; the chair's ruling of
// 2026-12-08 23:12 UTC, point 2). One command: a base build, a tip build, the table out.
//
//   node docs/chair/2026-12-08/seventeenth/site-ground/tools/mainChildren.mjs [--tip <tree>] [--base <commit>]
//        [--revert <commit>[,<commit>]] [--work <dir>] [--widths 1440,390] [--only /terms,/privacy] [--out <file.md>]
//        [--base-dist <dir> --tip-dist <dir>]   (reuse two builds: no build is run)
//
// THE BASE is `--base` (default: the tip tree's HEAD) checked out in a scratch worktree with the reverse of each
// `--revert` commit's hunk of src/styles/siteWash.css applied (default: ffe61c76e, the cure): the same tree without
// the cure, nothing committed there, the worktree removed after. `--revert none` takes the base commit as it is.
// THE TIP is `--tip` (default: the current directory's tree) as it stands. Each is built with
// `npm run build -- --mode e2e` and its dist/ copied under --work (default: a fresh folder under the OS temp dir).
// THE PAGES are every page the TIP lists as washed: each whole view in VIEW_GROUNDS (src/config/pageBackgrounds.js)
// at its path in ROUTES (src/lib/routes.js); a view listed by its pages (`pages: {...}`) is NAMED in the table as not
// taken (its pages need a state to reach: open each by hand). At 1440 x 900 and 390 x 844.
//
// (b) NO STACKING CONTEXT ON <main> OR ITS DIRECT CHILD, BY ANY TRIGGER (GROUND GUARDS 1, A3, the chair's ruling of
//     2026-12-09 on PAGE CHECK GROUND's report): each direct child of <main>, base beside tip: computed `position` and
//     `z-index`. At the tip, <main> and each direct child (one whose own inline style positions it, a layer mounted on
//     <main>, apart) is NAMED when its computed style makes it a stacking context by any trigger this tool knows:
//     position fixed or sticky; a z-index on a positioned box or a flex or grid item; opacity under 1; transform,
//     translate, rotate, scale, filter, backdrop-filter, perspective, clip-path, mask-image, mask-border-source,
//     offset-path other than none; mix-blend-mode other than normal; isolation isolate; contain with layout, paint,
//     strict or content; container-type other than normal; content-visibility other than visible; will-change naming
//     a property that makes one; view-transition-name; -webkit-box-reflect. AND, for a trigger it does not know, BY
//     PAINT: a stand-in (fixed, inset 0, z 1000) mounted inside each direct child must be painted at the header's
//     centre (and at the footer's Terms, when in view) as one mounted on <main> is; a child where it is not is NAMED.
//     Run paintOrder.mjs on a NAMED page (the command is printed).
// (c) NO BOX MOVES BECAUSE ITS CONTAINING BLOCK DID: at the base, every element under <main> whose offsetParent is
//     <main>: its box (page coordinates) base beside tip, equal (within 0.5 px) or NAMED. At rest, then once for each
//     control inside <main> that opens something (`[aria-haspopup]`, `[aria-expanded]`, `summary`, `[data-help]`),
//     each pressed on a fresh page. Where <main> has one child whose box equals <main>'s own, the table says so.
// Exit 0 when nothing is named; 1 when something is (the table says what); 2 on a fault.
import { execFileSync, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { chromium, openPage, args } from './lib/open.mjs';

const a = args(process.argv.slice(2), { tip: '.', revert: 'ffe61c76e', widths: '1440,390' });
const TIP = resolve(a.tip);
const WORK = a.work ? resolve(a.work) : mkdtempSync(join(tmpdir(), 'main-children-'));
const log = (...m) => process.stderr.write(m.join(' ') + '\n');
const git = (cwd, ...g) => execFileSync('git', g, { cwd, encoding: 'utf8' }).trim();

function build(tree, dest) {
  log(`build ${tree} (${git(tree, 'rev-parse', '--short', 'HEAD')})`);
  const r = spawnSync('npm', ['run', 'build', '--', '--mode', 'e2e'], { cwd: tree, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) { log((r.stdout || '').slice(-2000), (r.stderr || '').slice(-2000)); throw new Error(`build failed in ${tree}`); }
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(tree, 'dist'), dest, { recursive: true });
  return dest;
}

function buildBase() {
  const commit = a.base || git(TIP, 'rev-parse', 'HEAD');
  const tree = join(WORK, 'base-tree');
  if (existsSync(tree)) git(TIP, 'worktree', 'remove', '--force', tree);
  git(TIP, 'worktree', 'add', '--detach', tree, commit);
  const reverted = [];
  try {
    symlinkSync(join(TIP, 'node_modules'), join(tree, 'node_modules'));
    for (const c of String(a.revert) === 'none' ? [] : String(a.revert).split(',')) {
      const patch = git(TIP, 'show', c, '--', 'src/styles/siteWash.css') + '\n';
      const r = spawnSync('git', ['apply', '-R', '-C1'], { cwd: tree, input: patch, encoding: 'utf8' });   // -C1: since 23d9bf3f3 the hunk's outer context moved (GROUND GUARDS 1)
      if (r.status !== 0) throw new Error(`the reverse of ${c}'s siteWash.css hunk does not apply on ${commit}: ${r.stderr}`);
      reverted.push(c);
    }
    return { commit: git(TIP, 'rev-parse', '--short', commit), reverted, dist: build(tree, join(WORK, 'base-dist')) };
  } finally {
    git(TIP, 'worktree', 'remove', '--force', tree);
  }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
function serve(dist) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const candidates = [join(dist, path), join(dist, path, 'index.html')];
    let file = candidates.find((f) => f.startsWith(dist) && existsSync(f) && statSync(f).isFile());
    if (!file && !extname(path)) file = join(dist, 'index.html');
    if (!file) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://localhost:${server.address().port}`, close: () => server.close() })));
}

/** The washed pages the tip lists: whole views at their paths; views listed by page named apart. */
function washedPages() {
  const cfg = readFileSync(join(TIP, 'src/config/pageBackgrounds.js'), 'utf8');
  const block = cfg.slice(cfg.indexOf('export const VIEW_GROUNDS'));
  const body = block.slice(0, block.indexOf('\n});'));
  const views = [...body.matchAll(/^ {2}'?([\w-]+)'?:\s*Object\.freeze\(\{\s*(wash|pages)/gm)].map((m) => ({ view: m[1], byPage: m[2] === 'pages' }));
  const routes = readFileSync(join(TIP, 'src/lib/routes.js'), 'utf8');
  const pathOf = (v) => (new RegExp(`view:\\s*'${v}',\\s*path:\\s*'([^']+)'`).exec(routes) || [])[1];
  return views.map((v) => ({ ...v, route: pathOf(v.view) }));
}

const READ = `() => {
  const main = document.querySelector('main#main-content');
  const r = (el) => { const b = el.getBoundingClientRect(); return [b.x + scrollX, b.y + scrollY, b.width, b.height].map((n) => Math.round(n * 10) / 10); };
  const pathOf = (el) => { const p = []; for (let e = el; e && e !== main; e = e.parentElement) p.unshift([...e.parentElement.children].indexOf(e)); return p.join('.'); };
  const label = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList[0] ? '.' + el.classList[0] : '');
  const children = [...main.children].map((el, i) => { const cs = getComputedStyle(el); return { i, label: label(el), position: cs.position, z: cs.zIndex, inline: el.style.position || '', box: r(el) }; });
  const boxes = {};
  for (const el of main.querySelectorAll('*')) boxes[pathOf(el)] = { label: label(el), box: r(el), op: el.offsetParent === main };
  const controls = [...main.querySelectorAll('[aria-haspopup],[aria-expanded],summary,[data-help]')].length;
  const ctxOf = (el) => {
    const cs = getComputedStyle(el); const pd = el.parentElement ? getComputedStyle(el.parentElement).display : '';
    const t = []; const v = (k) => cs.getPropertyValue(k);
    if (cs.position === 'fixed' || cs.position === 'sticky') t.push('position ' + cs.position);
    if (cs.zIndex !== 'auto' && (cs.position !== 'static' || /flex|grid/.test(pd))) t.push('z-index ' + cs.zIndex);
    if (parseFloat(cs.opacity) < 1) t.push('opacity ' + cs.opacity);
    for (const k of ['transform', 'translate', 'rotate', 'scale', 'filter', 'backdrop-filter', 'perspective', 'clip-path', 'mask-image', 'mask-border-source', 'offset-path', '-webkit-box-reflect', 'view-transition-name']) if (v(k) && v(k) !== 'none') t.push(k + ' ' + v(k));
    if (v('mix-blend-mode') && v('mix-blend-mode') !== 'normal') t.push('mix-blend-mode ' + v('mix-blend-mode'));
    if (cs.isolation === 'isolate') t.push('isolation isolate');
    if (/layout|paint|strict|content/.test(v('contain'))) t.push('contain ' + v('contain'));
    if (v('container-type') && v('container-type') !== 'normal') t.push('container-type ' + v('container-type'));
    if (v('content-visibility') && v('content-visibility') !== 'visible') t.push('content-visibility ' + v('content-visibility'));
    if (/transform|translate|rotate|scale|opacity|filter|perspective|clip-path|mask|isolation|mix-blend-mode|z-index|position|contain|offset-path|view-transition/.test(v('will-change'))) t.push('will-change ' + v('will-change'));
    return t;
  };
  for (const c of children) { const el = main.children[c.i]; c.ctx = c.inline ? [] : ctxOf(el); }
  const mainCtx = ctxOf(main);
  // BY PAINT: a stand-in inside each child, painted as one on <main>?
  const header = document.querySelector('header[data-sf-arrow-header]');
  const terms = [...document.querySelectorAll('footer nav[aria-label="Footer"] a[href]')].find((x) => x.textContent.trim() === 'Terms');
  const painted = (x, y) => { const s = document.createElement('style'); s.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(s); const el = document.elementFromPoint(x, y); s.remove(); return el; };
  const at = (host) => {
    const el = document.createElement('div');
    Object.assign(el.style, { position: 'fixed', inset: '0', zIndex: '1000', background: '#000' });
    host.appendChild(el);
    const out = [];
    for (const part of [header, terms]) {
      if (!part) { out.push('absent'); continue; }
      const b = part.getBoundingClientRect(); const y = b.top + Math.min(b.height / 2, 20);
      out.push(b.height && y >= 0 && y < innerHeight ? (painted(b.left + b.width / 2, y) === el ? 'layer' : 'under') : 'not in view');
    }
    el.remove();
    return out.join('/');
  };
  const onMain = at(main);
  for (const c of children) { const el = main.children[c.i]; c.paint = c.inline ? onMain : at(el); }
  return { main: r(main), children, boxes, controls, mainCtx, onMain };
}`;

async function take(browser, base, route, width, press = -1) {
  const { ctx, p } = await openPage(browser, { base, route, width });
  try {
    if (press >= 0) {
      const ok = await p.evaluate((i) => {
        const c = [...document.querySelectorAll('main#main-content [aria-haspopup], main#main-content [aria-expanded], main#main-content summary, main#main-content [data-help]')][i];
        if (!c) return null;
        c.scrollIntoView({ block: 'center' }); c.click();
        return c.tagName.toLowerCase() + (c.getAttribute('aria-label') ? `[${c.getAttribute('aria-label').slice(0, 30)}]` : `(${(c.textContent || '').trim().slice(0, 30)})`);
      }, press);
      await p.waitForTimeout(700);
      const out = await p.evaluate(new Function(`return (${READ})`)());
      return { ...out, pressed: ok };
    }
    return await p.evaluate(new Function(`return (${READ})`)());
  } finally { await ctx.close(); }
}

const same = (x, y) => x && y && x.every((n, k) => Math.abs(n - y[k]) <= 0.5);

async function main() {
  let baseInfo, tipDist;
  if (a['base-dist'] && a['tip-dist']) { baseInfo = { commit: '(given)', reverted: [], dist: resolve(a['base-dist']) }; tipDist = resolve(a['tip-dist']); }
  else { baseInfo = buildBase(); tipDist = build(TIP, join(WORK, 'tip-dist')); }
  const [B, T] = await Promise.all([serve(baseInfo.dist), serve(tipDist)]);
  const browser = await chromium.launch();
  const only = a.only ? String(a.only).split(',') : null;
  const pages = washedPages();
  const lines = [`# mainChildren: base ${baseInfo.commit}${baseInfo.reverted.length ? ' less ' + baseInfo.reverted.join(',') + "'s siteWash.css hunk" : ''} beside tip ${git(TIP, 'rev-parse', '--short', 'HEAD')}${git(TIP, 'status', '--porcelain', '--', 'src') ? ' (+ uncommitted src)' : ''}`, ''];
  let named = 0;
  const name = (s) => { named++; lines.push(`  NAMED ${s}`); };
  lines.push(`Washed pages the tip lists: ${pages.map((p) => p.byPage ? `${p.view} (by page: NOT TAKEN, open by hand)` : `${p.view} ${p.route}`).join('; ')}`, '');
  for (const pg of pages.filter((x) => !x.byPage && (!only || only.includes(x.route)))) {
    if (!pg.route) { name(`${pg.view}: no path in ROUTES`); continue; }
    for (const w of String(a.widths).split(',').map(Number)) {
      const b0 = await take(browser, B.url, pg.route, w);
      const t0 = await take(browser, T.url, pg.route, w);
      lines.push(`## ${pg.route} at ${w}: <main> ${b0.main.join(',')} | tip ${t0.main.join(',')}; ${b0.children.length} children; controls ${b0.controls} | tip ${t0.controls}`);
      // (b)
      const kids = b0.children.map((c, i) => `${c.label} ${c.position}/${c.z}${c.inline ? ' inline:' + c.inline : ''} -> ${t0.children[i] ? `${t0.children[i].position}/${t0.children[i].z}` : 'ABSENT'}`);
      lines.push(`(b) ${kids.join('; ')}`);
      if (t0.children.length !== b0.children.length) name(`(b) ${pg.route} ${w}: ${b0.children.length} children at the base, ${t0.children.length} at the tip`);
      const po = `node <tools>/paintOrder.mjs --base <tip> --route ${pg.route} --width ${w}`;
      lines.push(`    tip: a layer at z 1000 on <main> is painted ${t0.onMain} (header/Terms); <main>'s own stacking triggers: ${t0.mainCtx.length ? t0.mainCtx.join(', ') : 'none'}`);
      if (t0.mainCtx.length) name(`(b) ${pg.route} ${w}: <main> forms a stacking context at the tip: ${t0.mainCtx.join(', ')}: ${po}`);
      if (!/^layer/.test(t0.onMain)) name(`(b) ${pg.route} ${w}: a layer at z 1000 on <main> is not painted over the header at the tip (${t0.onMain}): ${po}`);
      for (const c of t0.children) {
        if (c.ctx.length) name(`(b) ${pg.route} ${w}: ${c.label} forms a stacking context at the tip: ${c.ctx.join(', ')}: ${po}`);
        if (c.paint !== t0.onMain) name(`(b) ${pg.route} ${w}: a layer at z 1000 inside ${c.label} is painted ${c.paint}, one on <main> ${t0.onMain} (header/Terms): ${po}`);
      }
      const whole = b0.children.filter((c) => same(c.box, b0.main));
      if (b0.children.length === 1 && whole.length === 1) lines.push(`    <main> has one child (${whole[0].label}) whose box equals <main>'s own`);
      // (c)
      const states = [{ s: 'rest', b: b0, t: t0 }];
      for (let i = 0; i < b0.controls; i++) {
        const b1 = await take(browser, B.url, pg.route, w, i); const t1 = await take(browser, T.url, pg.route, w, i);
        states.push({ s: `pressed ${i} ${b1.pressed}`, b: b1, t: t1 });
      }
      for (const { s, b, t } of states) {
        const keys = Object.keys(b.boxes).filter((k) => b.boxes[k].op);
        const differ = keys.filter((k) => !same(b.boxes[k].box, t.boxes[k]?.box));
        lines.push(`(c) ${s}: ${keys.length} boxes whose offsetParent is <main> at the base; ${keys.length - differ.length} equal, ${differ.length} differ`);
        for (const k of differ.slice(0, 12)) name(`(c) ${pg.route} ${w} ${s}: ${k} ${b.boxes[k].label} ${b.boxes[k].box.join(',')} -> ${t.boxes[k] ? t.boxes[k].box.join(',') : 'ABSENT'}${t.boxes[k] && !t.boxes[k].op ? ' (its offsetParent at the tip is no longer <main>)' : ''}`);
      }
      lines.push('');
      log(`${pg.route} ${w} done`);
    }
  }
  await browser.close(); B.close(); T.close();
  lines.push(`NAMED ${named}`);
  const out = lines.join('\n') + '\n';
  if (a.out) writeFileSync(resolve(a.out), out);
  process.stdout.write(out);
  process.exit(named ? 1 : 0);
}
main().catch((e) => { log(e.stack || String(e)); process.exit(2); });
