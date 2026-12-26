// @vitest-environment jsdom
/**
 * tests/design/nightLook.test.js: LIGHT AND DARK (the owner, 2026-12-25: "Do it before release please."). What the dark look promises:
 *  (1) every colour an element reads by a name (components/theme.js, the swatches used on a page) has a value of its own for the night, or stands in the
 *      short list of those that stay as they are by day;
 *  (2) what is read is read: letters on every paper tone at 4.5 to 1, the words of every ink blot on its ink too, a strong line at 3 to 1;
 *  (3) by day the sheet says nothing: every night value stands under `data-night`, on a screen alone, so the light look and the print are what they were;
 *  (4) the page opens in its look: public/look.js runs before anything of the site is loaded, from this site alone, and does what was chosen here; where
 *      nothing was, it goes by the device's clock, dark from eight in the evening to seven in the morning, and never turns a page under a reader's eyes.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as theme from '../../src/components/theme.js';
import { swatch as DAY_SWATCH, named, seenThrough } from '../../src/design/tokens.js';
import { chooseLook, lookChosen, LOOKS, pageTurned } from '../../src/lib/look.js';
import { TOWN_PAGE_WORDS } from '../../src/copy/townPages.js';
import { BAND_COLOR } from '../../src/domain/state/bands.js';
import { BAND_INK } from '../../src/components/settlements/livingWorldSignals.js';
import { STATUS } from '../../src/components/new/SupplyChainsPanel.jsx';

const ROOT = process.cwd();
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const SHEET = read('src/styles/night.css').replace(/\/\*[\s\S]*?\*\//g, '');
const NIGHT = Object.fromEntries([...SHEET.slice(SHEET.indexOf(':root[data-night]')).matchAll(/(--[\w-]+):\s*([^;]+?)(?:\s*!important)?;/g)].map((m) => [m[1], m[2]]));
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('(1) every colour with a name has a night', () => {
  /** Dark grounds, golds and state colours that read as well on the dark paper as on the light one: they stay. */
  const STAY = new Set(['color-gold-500', 'color-gold-400', 'color-amber-500', 'sw-A08060', 'sw-B8860B', 'sw-C05010', 'sw-C49A3C', 'sw-C9A24C', 'sw-D08020', 'sw-D4A445', 'sw-D9B566', 'sw-E08040', 'sw-FBBF24', 'sw-FFD080']);
  const nameOf = (value) => /^var\(--([\w-]+), /.exec(String(value))?.[1] ?? null;
  test('the flat colours of the theme', () => {
    const flat = Object.entries(theme).filter(([, v]) => /^var\(--[\w-]+, (#|rgb)/.test(String(v))); // a height has a name too and no night
    expect(flat.length, 'the theme is read').toBeGreaterThan(30);
    expect(flat.filter(([, v]) => !NIGHT[`--${nameOf(v)}`] && !STAY.has(nameOf(v))).map(([k]) => k)).toEqual([]);
  });
  test('the exact colours a component asks for by their value', () => {
    const walk = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.jsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
    const asked = new Set();
    for (const file of [...walk('src/components'), 'src/App.jsx', 'src/AppViews.jsx']) {
      const text = read(file);
      for (const m of text.matchAll(/swatch\[['"]([#\w]+)['"]\]|swatch\.(\w+)/g)) { const day = DAY_SWATCH[m[1] ?? m[2]]; if (/^#[0-9a-f]{6}$/i.test(day ?? '')) asked.add(day.toUpperCase().slice(1)); }
      for (const m of text.matchAll(/inked\('#([0-9a-f]{6})'\)/gi)) asked.add(m[1].toUpperCase());
    }
    for (const day of Object.values(BAND_COLOR)) asked.add(day.toUpperCase().slice(1)); // the Library's scale (settlements/livingWorldSignals.js :: BAND_INK)
    expect(asked.size, 'the components are read').toBeGreaterThan(80);
    expect([...asked].filter((hex) => !NIGHT[`--sw-${hex}`] && !STAY.has(`sw-${hex}`))).toEqual([]);
  });
  test('a list of those that stay holds no name that has a night, and none that nobody reads', () => {
    expect([...STAY].filter((n) => NIGHT[`--${n}`])).toEqual([]);
  });
});

describe('(2) what is read is read', () => {
  const paper = ['--sem-page-bg', '--flat-card', '--flat-card-alt'].map((n) => NIGHT[n]);
  test.each(['--oc-ink-deepest', '--oc-ink-strong', '--oc-ink-body', '--oc-ink-secondary', '--color-muted-500', '--oc-ink-blue', '--oc-rubric', '--oc-red', '--oc-entry', '--color-red-600', '--color-green-600', '--color-slate-500'])('%s on every tone of the paper', (ink) => {
    for (const ground of paper) expect(contrast(NIGHT[ink], ground), `${NIGHT[ink]} on ${ground}`).toBeGreaterThanOrEqual(4.5);
  });
  test('letters on a tint of their own', () => {
    for (const [ink, ground] of [['--color-red-600', '--color-red-100'], ['--color-amber-700', '--color-amber-100'], ['--color-green-700', '--sem-success-bg'], ['--color-slate-700', '--color-slate-100'], ['--sem-info', '--sem-info-bg'], ['--color-gold-800', '--color-gold-100']]) {
      expect(contrast(NIGHT[ink], NIGHT[ground]), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  test('the words of a button on its ink: brown, faint, chosen, red, grey', () => {
    const vars = read('src/styles/organicVars.css') + read('src/styles/blot-inks.css'); const day = (n) => new RegExp(`${n}:\\s*(#[0-9a-fA-F]{6})`).exec(vars)?.[1];
    for (const kind of ['sepia', 'wash', 'chosen', 'red', 'gold', 'grey']) {
      const ink = NIGHT[`--oc-btn-blot${kind}`] ?? day(`--oc-btn-blot${kind}`); const words = NIGHT[`--oc-btn-blot${kind}ink`] ?? day(`--oc-btn-blot${kind}ink`);
      expect(contrast(words, ink), `${kind}: ${words} on ${ink}`).toBeGreaterThanOrEqual(4.5);
    }
    // a patch deepens under the pointer, and deeper while its question stands open (blot.css G6, [data-asked]): in the dark that stays, so its words hold there too
    const deep = (n, share) => { const at = (hex, i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16); const ink = NIGHT[n] ?? day(n); return `#${[0, 1, 2].map((i) => Math.round(at(ink, i) * (1 - share) + at('#1B1408', i) * share).toString(16).padStart(2, '0')).join('')}`; };
    expect(read('src/styles/blot.css').match(/color-mix\(in srgb, var\(--blot-ink\), var\(--stay-dark\) (8|32)%\)/g), 'the two steps').toHaveLength(2);
    for (const kind of ['gold', 'sepia', 'red', 'chosen', 'wash']) for (const share of [0.08, 0.32]) { if (share > 0.1 && kind !== 'red') continue; const words = NIGHT[`--oc-btn-blot${kind}ink`] ?? day(`--oc-btn-blot${kind}ink`); expect(contrast(words, deep(`--oc-btn-blot${kind}`, share)), `${kind} at ${share}`).toBeGreaterThanOrEqual(4.5); }
    // under the pointer a chosen one's blot thins to the grey (blot.css (b)) while its words stay as they are
    expect(contrast(NIGHT['--oc-btn-blotchosenink'], NIGHT['--oc-btn-blotgrey'])).toBeGreaterThanOrEqual(4.5);
  });
  test('a word of a scale on the paper, and a chain\'s mark on its own ground', () => {
    const night = (value) => NIGHT[/^var\((--[\w-]+), /.exec(value)[1]];
    for (const [word, ink] of Object.entries(BAND_INK)) expect(contrast(night(ink), NIGHT['--sem-page-bg']), word).toBeGreaterThanOrEqual(4.5);
    for (const [name, row] of Object.entries(STATUS)) expect(contrast(night(row.color), night(row.bg)), name).toBeGreaterThanOrEqual(4.5);
  });
  test('what the pages call "in red" is red, and no page calls a blot black', () => {
    const [r, g, b2] = [1, 3, 5].map((i) => parseInt(NIGHT['--oc-red'].slice(i, i + 2), 16));
    expect(r - g, 'far more red than green').toBeGreaterThan(70); expect(Math.abs(g - b2), 'and no orange').toBeLessThan(40);
    expect(TOWN_PAGE_WORDS.redKeyRed).toBe('in red');
    expect(read('src/components/townPages/AddingNames.jsx'), 'the names themselves').toContain("{ color: 'var(--_red)' }");
    expect(read('src/components/townPages/townPages.css'), 'the two words').toMatch(/\.tp-key__red \{ color: var\(--_red\)/);
    expect(read('src/styles/organicKit.css'), 'the one name of that red on a sheet').toMatch(/--_rubric: var\(--oc-rubric\);\s*--_red: var\(--oc-red\);/);
    const vars = read('src/styles/organicVars.css'); const day = (name) => new RegExp(`${name}: (#[0-9A-F]{6});`).exec(vars)?.[1];
    expect(day('--oc-red'), 'by day it is the rubric itself').toBe(day('--oc-rubric'));
    expect(`${TOWN_PAGE_WORDS.inkKey} ${read('src/components/HowToUse.jsx')}`).not.toMatch(/black ink blot/i);
  });
  test('a line that holds something apart', () => { for (const ground of paper) expect(contrast(NIGHT['--oc-rule'], ground)).toBeGreaterThanOrEqual(3); });
});

describe('(3) by day the sheet says nothing', () => {
  test('outside `data-night` it only names the three colours that are the same by day and by night, and the skin a paper is made of, with no colour of its own', () => {
    const outside = SHEET.slice(0, SHEET.indexOf('@media screen')).replace(/\/\*[\s\S]*?\*\//g, ''), root = outside.slice(0, outside.indexOf('[data-skin]')), paper = outside.slice(outside.indexOf('[data-skin]'));
    expect([...root.matchAll(/(--[\w-]+):/g)].map((m) => m[1])).toEqual(['--stay-dark', '--stay-paper', '--stay-wash', '--vellum-tone', '--vellum-hair', '--vellum-flesh', '--vellum-tooth', '--vellum-edge-l', '--vellum-edge-r']);
    // the owner's order of 2026-12-26: vellum under every page. The sheet every page has names it, for the front page and the pop-ups load no sheet of the papers
    expect([...paper.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim())).toEqual(['[data-skin]', '[data-skin="flesh"]', '[data-skin]']);
    expect(paper).toContain('--skin: var(--oc-skin-hair)');
    expect(paper).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i); // anchored: the same rules are found to name their colour on the line above
  });
  test('every night value stands under it, on a screen alone', () => {
    const inside = SHEET.slice(SHEET.indexOf('@media screen')); // two rules are no values: a word of the site's foot, which is dark by day as well, takes no wash under the pointer at night; and the light on the arrow's word, written on the element, is a candle's on the ebony
    expect(inside.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g).map((s) => s.trim())).toEqual(['@media screen', ':root[data-night]', ':root[data-night] footer:has([data-sf-footer-links]) .sf-btn:hover', ':root[data-night] [data-sf-arrow-glow]']);
    expect(inside).toMatch(/footer:has\(\[data-sf-footer-links\]\) \.sf-btn:hover \{ background-color: transparent; \}/);
  });
  test('a name falls back to its day value, and a tone seen through keeps its own share of the colour', () => {
    expect(named('sem-text-body', '#4A3B22')).toBe('var(--sem-text-body, #4A3B22)');
    expect(seenThrough('#1B1408', '2e')).toBe('#1B14082e');
    expect(seenThrough('var(--x, #1B1408)', '80')).toBe('color-mix(in srgb, var(--x, #1B1408) 50.196%, transparent)');
  });
});

describe('(4) the page opens in its look', () => {
  const START = read('public/look.js');
  const root = document.documentElement; const nightStands = () => root.hasAttribute('data-night');
  let gone; let device; let driven; let path;
  /** The file as the page runs it; its ears are written down, so that no case hears the one before. */
  const start = () => new Function('window', 'document', START)(
    { get matchMedia() { return globalThis.matchMedia; }, get localStorage() { return window.localStorage; }, get navigator() { return { webdriver: driven }; }, get location() { return { pathname: path }; },
      addEventListener: (type, f) => { gone.push([window, type, f]); window.addEventListener(type, f); } },
    { documentElement: root, get visibilityState() { return document.visibilityState; }, addEventListener: (type, f) => { gone.push([document, type, f]); document.addEventListener(type, f); } });
  const at = (/** @type {number} */ hour, minute = 0, day = 25) => vi.setSystemTime(new Date(2026, 11, day, hour, minute));
  const hear = (/** @type {string} */ type) => window.dispatchEvent(new Event(type));
  beforeEach(() => { gone = []; device = false; driven = false; path = '/home'; localStorage.clear(); root.removeAttribute('data-night'); vi.useFakeTimers({ toFake: ['Date'] }); at(12); vi.stubGlobal('matchMedia', () => ({ get matches() { return device; }, addEventListener() {} })); });
  afterEach(() => { for (const [who, type, f] of gone) who.removeEventListener(type, f); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); root.removeAttribute('data-night'); localStorage.clear(); });

  test('index.html asks for it before the site itself, as a file of this site', () => {
    const html = read('index.html'); const where = html.indexOf('<script src="/look.js"></script>');
    expect(where).toBeGreaterThan(-1); expect(where).toBeLessThan(html.indexOf('</head>')); expect(where).toBeLessThan(html.indexOf('type="module"'));
  });
  test('nothing chosen: dark from eight in the evening to seven in the morning, by the clock of the device', () => {
    const night = [[19, 59], [20, 0], [23, 59], [0, 0], [6, 59], [7, 0], [12, 0]].map(([h, m]) => { at(h, m); start(); return nightStands(); });
    expect(night).toEqual([false, true, true, true, true, false, false]);
  });
  test('how the device itself is set says nothing: Automatic is the clock', () => {
    device = true; at(12); start(); expect(nightStands()).toBe(false); device = false; at(22); start(); expect(nightStands()).toBe(true);
  });
  test('the hour strikes while somebody reads: the page stands, and turns with the next one or when it is come back to', () => {
    at(19, 58); start(); at(20, 1); hear('sf:navigate'); hear('scroll'); hear('focus'); expect(nightStands(), 'the same address written once more is no other page').toBe(false);
    path = '/about/guide'; hear('sf:navigate'); expect(nightStands(), 'another page').toBe(true);
    at(7, 1, 26); expect(nightStands()).toBe(true); pageTurned(); expect(nightStands(), 'another page of the settlement').toBe(false);
    at(20, 1, 26); hear('popstate'); expect(nightStands(), 'Back').toBe(true);
    at(9, 0, 27); document.dispatchEvent(new Event('visibilitychange')); expect(nightStands(), 'come back to').toBe(false);
  });
  test('chosen on this device: it stands at every hour', () => {
    localStorage.setItem('sf_look', 'dark'); at(12); start(); expect(nightStands()).toBe(true); path = '/gallery'; hear('sf:navigate'); expect(nightStands()).toBe(true);
    localStorage.setItem('sf_look', 'light'); at(23); start(); expect(nightStands()).toBe(false); hear('popstate'); expect(nightStands()).toBe(false);
  });
  test('the three choices of the Account page turn the page at once and are kept', () => {
    start(); expect(LOOKS).toEqual(['light', 'dark', 'auto']); expect(lookChosen()).toBe('auto');
    chooseLook('dark'); expect([nightStands(), lookChosen(), localStorage.getItem('sf_look')]).toEqual([true, 'dark', 'dark']);
    chooseLook('light'); expect([nightStands(), lookChosen()]).toEqual([false, 'light']);
    at(21); chooseLook('auto'); expect([nightStands(), lookChosen(), localStorage.getItem('sf_look')]).toEqual([true, 'auto', null]);
    at(8, 0, 26); chooseLook('auto'); expect(nightStands()).toBe(false);
  });
  test('chosen in another tab: this one turns too', () => {
    start(); localStorage.setItem('sf_look', 'dark'); window.dispatchEvent(new StorageEvent('storage', { key: 'sf_look' })); expect(nightStands()).toBe(true);
  });
  test('a browser that keeps nothing holds the choice until the page is left', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('no'); }); vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('no'); });
    start(); expect(nightStands()).toBe(false); chooseLook('dark'); expect(nightStands()).toBe(true); expect(lookChosen()).toBe('auto');
  });
  test('a browser that a program drives reads by day, so a test says the same at every hour; a look it has chosen stands', () => {
    driven = true; at(23); start(); expect(nightStands()).toBe(false); chooseLook('dark'); expect(nightStands()).toBe(true);
  });
});
