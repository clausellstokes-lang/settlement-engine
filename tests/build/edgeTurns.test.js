/**
 * tests/build/edgeTurns.test.js: THE TWELVE EDGES OF EACH KIND, KEPT AND MEASURED (EDGES 1; the owner's order of 2026-12-25). The kept record
 * (scripts/generate-edge-turns.mjs `--check`): the two generated files are the script's own, every image is the one that was measured, and no
 * deal of any address of the site falls on a straight stretch at any turn or width; the check bites. And the turn itself (src/lib/edgeTurn.js):
 * one a document, a number of its own a kind, another at the next load, a settlement's always its own, nothing written to the device.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { closeDeals, drift, straightDeals, addresses, images, BAND, DARK, RECORD_FILE, ROOMS, SALTS, TURNS, RIBBON_STEP } from '../../scripts/generate-edge-turns.mjs';
import { paperOffsets } from '../../src/design/paperNumber.js';
import { RIBBON_STEP as SITE_STEP } from '../../src/lib/edgeTurn.js';
import { turnBand, turnSeeds } from '../../src/lib/edgeSeeds.js';

const ROOT = join(import.meta.dirname, '../..');
const record = JSON.parse(readFileSync(RECORD_FILE, 'utf8'));

describe('the kept record', () => {
  it('--check finds no fault: the files its own, the images the measured ones, no deal on a straight stretch', async () => {
    expect((await addresses()).length, 'presence control: the pages of the site map are read').toBeGreaterThan(400);
    expect(await drift()).toEqual([]);
  });
  it('the check bites: heads laid on the measured straight stretch are named', () => {
    const bad = straightDeals('/compendium/economy', 'compendium', () => ({ l: 0, r: 0, t: 300, b: 1000 }), record);
    expect(bad.length).toBeGreaterThan(0);
    expect(bad[0]).toMatch(/^\/compendium\/economy turn 1 t at \d+ px: 2\d\d px straight$/);
  });
  it('no two of an address\'s twelve heads or feet lie close; the check names two that do', async () => {
    for (const [address] of await addresses()) expect(closeDeals(address, paperOffsets)).toEqual([]);
    for (const id of ['7f3a', '7f3b', 'proof-save-1']) expect(closeDeals(`/settlements/${id}`, paperOffsets)).toEqual([]);
    // as the chair's second readers found two dealt by chance: the Guide's turns 4 and 7 at 983 and 981
    const chance = (_, turn) => ({ t: { 4: 983, 7: 981 }[turn] ?? 100 * turn, b: 150 * turn });
    expect(closeDeals('/about/guide', chance)).toContain('/about/guide: the heads of turns 4 and 7 lie 2 px apart');
  });
  it('a turned dark band keeps no wide bare notch and no straight side; the first one, which had both, is only read', () => {
    for (const kind of ['desk', 'phone']) {
      const of = (what) => record.runs[`dark:${kind}:${what}`];
      expect(of('bare'), 'and the one a reader gets in the first one\'s stead').toHaveLength(TURNS + 1);
      expect(of('bare')[0], 'presence control: the first band\'s notch is found').toBeGreaterThan(BAND.bare);
      expect(Math.max(...of('bare').slice(1))).toBeLessThanOrEqual(BAND.bare);
      expect(Math.max(...of('step').slice(1)), 'two tiles meet').toBeLessThanOrEqual(BAND.step);
      expect(Math.max(...of('side').slice(1)), 'in hundredths of the bar').toBeLessThanOrEqual(50);
      expect(Math.min(...of('wander').slice(1))).toBeGreaterThanOrEqual(BAND.side);
    }
  });
  it('twelve of each kind, the first the image as it stands, no two alike', () => {
    for (const list of [SALTS.DARK_SALTS, SALTS.DARK_PHONE_SALTS, SALTS.FORGING_SALTS, SALTS.FOG_SALTS, ...Object.values(SALTS.HOME_SALTS)]) {
      const many = TURNS + (list === SALTS.DARK_SALTS || list === SALTS.DARK_PHONE_SALTS ? 1 : 0); // a dark band has one more, for the first keeps a bare notch
      expect(list).toHaveLength(many);
      expect(list[0]).toBe(0);
      expect(new Set(list.map((v) => JSON.stringify(v))).size).toBe(many);
    }
    for (const at of [0, 1]) expect(new Set(SALTS.DARK_SALTS.slice(1).map((v) => v[at])).size).toBe(TURNS);
    expect(SITE_STEP, 'the ribbon moves by the measured step').toBe(RIBBON_STEP);
  });
  // (a dark band's tile holds no end of its foot any more, so its noise is stitched to a narrower one and its two ends stand further out)
  it('a turned image has the seeds moved and nothing else but a dark band\'s waves, tile and ends', () => {
    const image = encodeURIComponent(images()['dark:desk']);
    const plain = (s) => s.replace(/seed%3D%22\d+/g, '').replace(/baseFrequency%3D%220\.00\d+/g, '').replace(/stitch%22%20x%3D%22\d+(%22%20y%3D%22\d+%22%20width%3D%22)\d+/g, '$1').replace(/translate\(-?\d+\)/g, '');
    const dark = turnBand(image, SALTS.DARK_SALTS[1]);
    const tiles = (s) => [...s.matchAll(/stitch%22%20x%3D%22(\d+)%22%20y%3D%22\d+%22%20width%3D%22(\d+)/g)].map((m) => [+m[1], +m[2]]);
    expect(tiles(image).length, 'presence control: the noise is stitched').toBeGreaterThan(0);
    expect(tiles(dark)).toEqual(tiles(image).map(([x, w]) => [x + DARK.DARK_ENDS, w - 2 * DARK.DARK_ENDS]));
    const ends = (s) => [...s.matchAll(/translate\((-?\d+)\)/g)].map((m) => +m[1]);
    expect(ends(image)).toEqual([0, 0]);
    expect(ends(dark)).toEqual([-DARK.DARK_OUT, DARK.DARK_OUT]);
    expect(plain(dark)).toBe(plain(image));
    const seeds = (s) => [...s.matchAll(/seed%3D%22(\d+)/g)].map((m) => +m[1]);
    const [head, foot] = SALTS.DARK_SALTS[1];
    expect(seeds(dark).map((v, i) => v - seeds(image)[i])).toEqual([head, head, foot]);
    const sheet = encodeURIComponent(images()['home:forge']);
    expect(turnSeeds(sheet, 7).replace(/seed%3D%22\d+/g, '')).toBe(sheet.replace(/seed%3D%22\d+/g, ''));
    expect(seeds(turnSeeds(sheet, 7)).map((v, i) => v - seeds(sheet)[i])).toEqual(seeds(sheet).map(() => 7));
  });
});

describe('a turned page', () => {
  it('turn 0 is the edge every address had; the eleven others part from it and from one another, each inside its rooms', () => {
    expect(paperOffsets('/terms', 0)).toEqual(paperOffsets('/terms'));
    expect(paperOffsets('/terms')).toEqual({ l: 1528, r: 367, t: 1838, b: 2024 });
    const all = Array.from({ length: TURNS }, (_, t) => paperOffsets('/terms', t));
    for (const side of ['l', 'r', 't', 'b']) expect(new Set(all.map((o) => o[side])).size, side).toBe(TURNS);
    const inside = (v, [a, b, c = b, d = b]) => (v >= a && v < b) || (v >= c && v < d);
    for (let i = 0; i < 400; i++) {
      const o = paperOffsets(`/settlements/${i}`, 1 + (i % 12), true);
      expect(inside(o.l, ROOMS.BAND_LEFT) && inside(o.r, ROOMS.BAND_RIGHT) && inside(o.t, ROOMS.HEAD) && inside(o.b, ROOMS.FOOT), JSON.stringify(o)).toBe(true);
    }
  });
});

describe('the turn', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });
  /** The module as a document loaded at `at` (ms) has it. */
  async function loadedAt(at, door = 'live', path = '/terms', search = '') {
    vi.resetModules();
    vi.stubGlobal('window', { __sfEdgeTurn: door, location: { pathname: path, search } });
    vi.stubGlobal('performance', { timeOrigin: at });
    return import('../../src/lib/edgeTurn.js');
  }
  const KINDS = ['page', 'ribbon', 'dossier', 'mark'];
  const T0 = 1798200000000;
  const four = async (at) => { const m = await loadedAt(at); return KINDS.map((k) => m.edgeTurn(k)); };

  it('is 0 for every kind in a test build unless a test asks, and what it asks for when it does', async () => {
    let m = await loadedAt(T0, null);
    expect(KINDS.map((k) => m.edgeTurn(k))).toEqual([0, 0, 0, 0]);
    expect(m.edgeTurn('dossier', '/settlements/a1')).toBe(0);
    m = await loadedAt(T0, 7); expect(KINDS.map((k) => m.edgeTurn(k))).toEqual([7, 7, 7, 7]);
    m = await loadedAt(T0, { ribbon: 3 }); expect(KINDS.map((k) => m.edgeTurn(k))).toEqual([0, 3, 0, 0]);
  });
  it('two loads 1 to 11 seconds apart part in every kind, and the four go round all 20,736', async () => {
    const base = await four(T0);
    for (let s = 1; s < 12; s++) (await four(T0 + s * 1000)).forEach((v, i) => expect(v, `${KINDS[i]} ${s} s later`).not.toBe(base[i]));
    // the same arithmetic over the whole round: each moment another combination
    const of = (n) => { let left = n, sum = 0; return KINDS.map(() => { sum += left % 12; left = Math.floor(left / 12); return sum % 12; }); };
    expect(of(Math.floor(T0 / 1000)), 'presence control: the module\'s own').toEqual(base);
    expect(new Set(Array.from({ length: 12 ** 4 }, (_, i) => of(i).join())).size).toBe(12 ** 4);
  });
  it('holds while the document stands, whatever the address', async () => {
    const m = await loadedAt(T0);
    const a = m.edgeStyle({ pathname: '/terms', search: '' }, true, false);
    m.edgeStyle({ pathname: '/privacy', search: '' }, true, false);
    expect(m.edgeStyle({ pathname: '/terms', search: '' }, true, false)).toEqual(a);
    expect(Object.keys(a)).toEqual(['--ribbon-x', '--paper-ol', '--paper-or', '--paper-ot', '--paper-ob']);
  });
  it('where a sheet\'s number is 0 a reader gets the thirteenth dark band and a paper inside the measured rooms; a test gets the first', async () => {
    let met = 0;
    for (let s = 0; s < 12; s++) {
      const m = await loadedAt(T0 + s * 1000, 'live', '/forge'), own = m.edgeTurn('dossier');
      expect(m.sheetTurn()).toBe(own || 12);
      const { l, r, t, b } = paperOffsets('/forge', own || 12, true);
      expect(m.edgeStyle({ pathname: '/forge', search: '' }, true, true)).toMatchObject({ '--paper-ol': `${l}px`, '--paper-or': `${r}px`, '--paper-ot': `${t}px`, '--paper-ob': `${b}px` });
      met += own ? 0 : 1;
    }
    expect(met, 'presence control: one of twelve loads has the number 0').toBe(1);
    const all = Array.from({ length: TURNS }, (_, n) => paperOffsets('/forge', n + 1, true));
    for (const side of ['t', 'b']) { const px = all.map((o) => o[side]).sort((x, y) => x - y); expect(Math.min(...px.slice(1).map((v, i) => v - px[i])), side).toBeGreaterThanOrEqual(34); }
    expect((await loadedAt(T0, null, '/forge')).sheetTurn()).toBe(0);
  });
  it('a settlement keeps its own at every load, by its id or its slug, its previews with it; two part', async () => {
    const sheet = async (at, pathname, search = '') => { const { '--ribbon-x': _, ...rest } = (await loadedAt(at)).edgeStyle({ pathname, search }, true, true); return rest; };
    const a = await sheet(T0, '/settlements/7f3a');
    expect(Object.keys(a)).toHaveLength(8);
    for (const s of [1, 5, 900]) expect(await sheet(T0 + s * 1000, '/settlements/7f3a')).toEqual(a);
    expect(await sheet(T0, '/settlements/7f3a/preview')).toEqual(a);
    expect(await sheet(T0, '/settlements/7f3b')).not.toEqual(a);
    const g = await sheet(T0, '/gallery/dunham');
    expect(await sheet(T0 + 3000, '/gallery', '?slug=dunham')).toEqual(g);
    expect(await sheet(T0 + 3000, '/gallery/dunham', '?ref=mail')).toEqual(g);
    // a fresh one takes the load's
    expect(await sheet(T0, '/forge')).not.toEqual(await sheet(T0 + 1000, '/forge'));
  });
  it('one saved from a draft keeps the draft\'s edge until the next load, then has its own', async () => {
    const m = await loadedAt(T0, 'live', '/forge');
    const at = (pathname) => m.edgeStyle({ pathname, search: '' }, true, true);
    const draft = at('/forge'), own = at('/settlements/9c');
    m.keepEdge('9c');
    expect(at('/settlements/9c')).toEqual(draft);
    expect(own).not.toEqual(draft);
    expect((await loadedAt(T0 + 4000)).edgeStyle({ pathname: '/settlements/9c', search: '' }, true, true)).toMatchObject({ '--paper-ol': own['--paper-ol'], '--mark-ol': own['--mark-ol'] });
  });
  it('a saved one standing on Forge\'s address wears its own, the number of its dark band with it, unless it was saved from a draft here', async () => {
    const m = await loadedAt(T0, 'live', '/forge');
    const there = m.edgeStyle({ pathname: '/settlements/9c', search: '' }, true, true), draft = m.edgeStyle({ pathname: '/forge', search: '' }, true, true);
    expect(m.edgeStyle(m.savedAt('9c'), true, true)).toEqual(there);
    expect(m.sheetTurn('9c')).toBe(m.edgeTurn('dossier', '/settlements/9c') || 12); // (12 in the first one's stead: the case above)
    m.keepEdge('9c');
    expect(m.edgeStyle(m.savedAt('9c'), true, true)).toEqual(draft);
    expect(m.sheetTurn('9c')).toBe(m.edgeTurn('dossier') || 12);
  });
  it('writes nothing on the device, asks no server and never asks who drives the browser', () => {
    const src = ['src/lib/edgeTurn.js', 'src/lib/edgeSeeds.js'].map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n');
    expect(src).toMatch(/performance\.timeOrigin/);
    expect(src).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB|fetch\(|webdriver/); // anchored: the same source is found to read the moment of the load on the line above
  });
});
