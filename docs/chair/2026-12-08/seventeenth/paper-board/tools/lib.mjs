// lib.mjs (PAPER BOARD 1, 2026-12-09): what the board's two tools share. Nothing here touches a product file: the
// panes' colours are laid by the stylesheets in tools/panes/, injected into the built page after it has loaded.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
export { chromium, args } from '../../site-ground/tools/lib/open.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const PANES_DIR = join(HERE, 'panes');
export const css = (name) => readFileSync(join(PANES_DIR, name), 'utf8');

// THE THREE PAGES. Ports: the tree's own build (4191) and the two scratch merges (4192, 4193), each served by
// `npx vite preview --port <p> --strictPort` from its own tree.
export const PAGES = {
  terms: { label: 'Terms (a reading page)', port: 4191, route: '/terms' },
  signin: { label: 'Sign in', port: 4192, route: '/signin' },
  create: { label: "Create, the Basic form", port: 4193, route: '/create', member: true, prep: chooseBasic },
};

// THE PANES. Each is the list of pane stylesheets laid over the page as built ([] = the page as built).
export const PANES = {
  today: { label: 'Today', sheets: [] },
  his: { label: 'Paper in his colour (#E2D3B4), inks re-set', sheets: ['paper-his.css', 'inks-reset.css'] },
  lighter: { label: 'One step lighter (#EADDBA), inks re-set', sheets: ['paper-lighter.css', 'inks-reset.css'] },
  hisBare: { label: 'His colour, inks untouched', sheets: ['paper-his.css'] },
};
export const PAPER = { today: '#FBF5E6', his: '#E2D3B4', lighter: '#EADDBA', hisBare: '#E2D3B4' };

async function chooseBasic(p) {
  // Create opens on one of its two modes; the board shows Basic, before a town is made.
  const b = p.getByRole('button', { name: /Basic/ }).first();
  await b.click({ timeout: 8000 }); await p.waitForTimeout(1200);
  return p.evaluate(() => { const f = document.querySelector('[data-create-form]'); const w = document.querySelector('.page-wash'); return `form ${f && f.dataset.createForm}, wash ${w && w.dataset.wash}`; });
}

export async function applyPane(p, pane) {
  for (const f of PANES[pane].sheets) await p.addStyleTag({ content: css(f) });
  await p.waitForTimeout(400);
}

// WCAG 2 relative luminance and contrast; colours as [r, g, b] 0..255, alpha composited first.
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((u, v) => v - u); return (x + 0.05) / (y + 0.05); };
export const hex = (s) => { const m = /^#?([0-9a-f]{6})$/i.exec(s); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
export const toHex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
export const over = ([r, g, b, a = 1], bg) => [r * a + bg[0] * (1 - a), g * a + bg[1] * (1 - a), b * a + bg[2] * (1 - a)];
export const rgba = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
// CIE76 distance in Lab (for "nearest token").
function lab([r, g, b]) {
  const [R, G, B] = [r, g, b].map(lin);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
export const dE = (a, b) => { const [p, q] = [lab(a), lab(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
export const hue = (c) => { const [L, a, b] = lab(c); return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 }; };

// THE HOUSE TOKENS a re-set may use: the palette and the semantic tones tokens.js emits as CSS variables
// (--color-<name>, --sem-<name>), read from the file, never typed here. Plus the organic inks' names, to label a
// colour the page shows (organicVars.css), which are not candidates.
export function houseTokens(root = process.cwd()) {
  const t = readFileSync(join(root, 'src/design/tokens.js'), 'utf8');
  const block = /const lightColors = Object\.freeze\(\{([\s\S]*?)\}\);/.exec(t)[1];
  const out = [];
  for (const m of block.matchAll(/'([\w-]+)':\s*'(#[0-9A-Fa-f]{6})'/g)) out.push({ name: `--color-${m[1]}`, hex: m[2].toUpperCase() });
  const sem = /export const semantic = Object\.freeze\(\{([\s\S]*?)\}\);/.exec(t)[1];
  for (const m of sem.matchAll(/(\w+):\s*'(#[0-9A-Fa-f]{6})'/g)) out.push({ name: `--sem-${m[1].replace(/([A-Z])/g, '-$1').toLowerCase()}`, hex: m[2].toUpperCase() });
  return out;
}
export function inkNames(root = process.cwd()) {
  const names = new Map();
  const add = (h, n) => { h = h.toUpperCase(); if (!names.has(h)) names.set(h, []); if (!names.get(h).includes(n)) names.get(h).push(n); };
  for (const { name, hex: h } of houseTokens(root)) add(h, name);
  const o = readFileSync(join(root, 'src/styles/organicVars.css'), 'utf8');
  for (const m of o.matchAll(/(--oc-[\w-]+):\s*(#[0-9A-Fa-f]{6})\s*;/g)) add(m[2], m[1]);
  return names;
}

// THE SCAN, run in the page: every ink, border, rule and fill that stands on the paper (its backdrop up to <main> is
// transparent), with a stable id (the element's place in document order, and the feature), so a pane can be paired
// with Today element by element.
export function scanInPage() {
  const main = document.querySelector('main#main-content');
  const all = [...main.querySelectorAll('*')];
  const vis = (e) => (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) && e.getClientRects().length;
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const ownFill = (e) => { const s = getComputedStyle(e); const c = parse(s.backgroundColor); if (c && c[3] > 0) return s.backgroundColor; if (s.backgroundImage !== 'none') return s.backgroundImage.slice(0, 40); return null; };
  const backdrop = (e) => { for (let x = e; x && x !== main; x = x.parentElement) { const f = ownFill(x); if (f) return { on: f, by: x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\s+/)[0] : '') }; } return null; };
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const control = (e) => /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.tagName) || e.getAttribute('role') === 'button' || (e.tagName === 'A' && /btn/.test(e.className));
  const firstScreen = (e) => { const q = e.getBoundingClientRect(); return q.top + scrollY < innerHeight && q.bottom + scrollY > 0; };
  const out = [];
  all.forEach((e, i) => {
    if (!vis(e)) return;
    const s = getComputedStyle(e);
    const text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim()
      || (/^(INPUT|TEXTAREA)$/.test(e.tagName) ? (e.value || e.placeholder || '').trim() : '');
    const bd = backdrop(e); const pbd = e.parentElement ? backdrop(e.parentElement) : null;
    const base = { i, el: name(e), text: text.slice(0, 40), first: firstScreen(e), size: s.fontSize, weight: s.fontWeight };
    if (text && !bd && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) out.push({ ...base, id: i + ':text', kind: 'text', colour: s.color });
    if (text && bd) out.push({ ...base, id: i + ':text', kind: 'text', colour: s.color, on: bd.on, onBy: bd.by });
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none' && (parse(s[`border${k}Color`]) || [0, 0, 0, 0])[3] > 0);
    if (sides.length) out.push({ ...base, id: i + ':border', kind: control(e) ? 'control border' : 'rule or edge', colour: s[`border${sides[0]}Color`], sides: sides.join(''), ownFill: s.backgroundColor, on: pbd && pbd.on, onBy: pbd && pbd.by });
    const f = ownFill(e);
    if (f) out.push({ ...base, id: i + ':fill', kind: control(e) ? 'control fill' : 'fill', colour: f, on: pbd && pbd.on, onBy: pbd && pbd.by });
    if (e.tagName === 'INPUT' && /checkbox|radio/.test(e.type)) out.push({ ...base, id: i + ':accent', kind: 'checkbox (drawn by the browser)', colour: s.accentColor, on: bd && bd.on });
    if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) for (const k of ['fill', 'stroke']) { const c = parse(s[k]); if (c && c[3] > 0 && s[k] !== 'none') out.push({ ...base, id: i + ':' + k, kind: 'icon ' + k, colour: s[k], on: pbd && pbd.on }); }
  });
  return out;
}

// THE MOCK MEMBER for Create (the house's own page proof, e2e/support/pageProof.js AUTH.free, storageOf): a build with
// no backend configured reads a local mock session from storage; no account exists or is signed in anywhere.
const MOCK_MEMBER = { user: { id: 'proof-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };

export async function open(browser, page, width) {
  const P = PAGES[page]; const phone = width < 600;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  if (P.member) await p.addInitScript((m) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(m)); } catch { /* none */ } }, MOCK_MEMBER);
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(`http://localhost:${P.port}${P.route}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none shown */ }
  await p.evaluate(async () => { for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch { /* absent */ } } await document.fonts.ready; });
  await p.waitForTimeout(1500);
  const prep = P.prep ? await P.prep(p) : null;
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  return { ctx, p, prep };
}
