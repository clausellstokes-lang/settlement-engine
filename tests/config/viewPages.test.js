/**
 * tests/config/viewPages.test.js: A GROUND FOR ONE PAGE WITHIN A VIEW (SITE-GROUND 4, unit 1a).
 *
 * Three views render more than one page (`gallery`, `compendium`, `generate`). An entry of `VIEW_GROUNDS` is either
 * a ground for the whole view, `{ wash, width }`, or `{ pages: { <page>: { wash, width }, ... } }`, and `viewPage`
 * names the page a view shows from the address alone (the route's params and its query). This file holds:
 *
 *   1. the names: every address of the two views names the page it opens;
 *   2. a view with `pages` gives the wash to a named page and today's ground, field for field, to every other page;
 *   3. THE EQUALITY ARM: every exact path of the routes table and one address for each param route, under each store
 *      state, resolves field for field as on the base 67b65aa1d9, but for a page a lane's entry has since put on the
 *      wash (its painting fields still the base's); the table
 *      viewPages.today.json was taken by execution there:
 *      `node docs/chair/2026-12-08/seventeenth/site-ground/tools/viewGroundTable.mjs`).
 * App.jsx's first render of a frame's address is held in tests/components/viewPageGround.test.jsx.
 *
 * UNIT 1b (SITE-GROUND 5, the chair's ruling): `generate` names its pages from the store, not the address (`first`,
 * `basic`, `advanced`, `settlement`), and THE FLOW GUARD holds: a flow page takes the wash only when a `pages` entry
 * names it, and a whole-view entry never washes the flow. The painting fields stay today's for every page.
 */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { ROUTES, resolveLocation } from '../../src/lib/routes.js';
import { VIEW_GROUNDS, WASH_NAMES, WASH_WIDTHS, resolveViewBackground, viewPage } from '../../src/config/pageBackgrounds.js';

const FIELDS = ['url', 'href', 'type', 'isFlow', 'clean', 'paintedBelowHeader', 'scrimProfile', 'ground', 'washName', 'width'];
const TODAY = JSON.parse(readFileSync(new URL('./viewPages.today.json', import.meta.url), 'utf8'));
const at = (address) => {
  const { view, params } = resolveLocation(address);
  return { view, params, search: address.includes('?') ? address.slice(address.indexOf('?')) : '' };
};
// A key of the table, `<address> <mode>/<settled>`, as the resolver's arguments (the store's two values beside the route).
const argsOf = (key) => {
  const address = key.slice(0, key.lastIndexOf(' '));
  const [mode, settled] = key.slice(key.lastIndexOf(' ') + 1).split('/');
  return { ...at(address), wizardMode: mode === 'null' ? null : mode, settlement: settled === 'true' };
};
const listedGround = (args) => {
  const e = Object.hasOwn(VIEW_GROUNDS, args.view) ? VIEW_GROUNDS[args.view] : null;
  if (!e || !e.pages) return e;
  const page = viewPage(args);
  return page !== null && Object.hasOwn(e.pages, page) ? e.pages[page] : null;
};
const pageOf = (address) => (typeof viewPage === 'function' ? viewPage(at(address)) : undefined);
const pageAt = (key) => (typeof viewPage === 'function' ? viewPage(argsOf(key)) : undefined);

describe('viewPage names the page a view shows, from the address alone', () => {
  for (const [address, page] of [
    ['/gallery', 'list'],
    ['/gallery/terrain/coastal', 'hub'],
    ['/gallery/at-war', 'hub'],
    ['/gallery/some-slug', 'frame'],
    ['/gallery?slug=some-slug', 'frame'],
    ['/?view=gallery&slug=some-slug', 'frame'],
    ['/compendium', 'hub'],
    ['/compendium/tiers', 'section'],
    ['/compendium/a-z', 'section'],
    ['/compendium/custom', 'custom'],
    ['/compendium/tier-thorpe', 'entry'],
    ['/compendium?mode=custom', 'hub'],
    ['/settlements', 'list'],
    ['/settlements/abc', 'settlement'],
    ['/terms', null],
    ['/pricing', null],
  ]) {
    it(`${address} -> ${page}`, () => expect(pageOf(address)).toBe(page));
  }
});

describe('viewPage names the pages of `generate` from the store (unit 1b)', () => {
  // The five store states of the table, and a settlement made in a chosen mode (the settlement names the page).
  for (const [key, page] of [
    ['/create null/false', 'first'],
    ['/create basic/false', 'basic'],
    ['/create advanced/false', 'advanced'],
    ['/create custom/false', null],
    ['/create null/true', 'settlement'],
    ['/create basic/true', 'settlement'],
    ['/create advanced/true', 'settlement'],
  ]) {
    it(`${key} -> ${page}`, () => expect(pageAt(key)).toBe(page));
  }
  it('a store value names no page of another view', () => {
    expect(pageAt('/pricing basic/true')).toBe(null);
    expect(pageAt('/gallery basic/false')).toBe('list');
  });
});

describe('THE FLOW GUARD: `generate` washes the forms only where a `pages` entry names them (unit 1b)', () => {
  const W = Object.freeze({ wash: 'terms', width: 'working' });
  const PAGES = Object.freeze({ ...VIEW_GROUNDS, generate: Object.freeze({ pages: Object.freeze({ basic: W, advanced: W }) }) });
  const WHOLE = Object.freeze({ ...VIEW_GROUNDS, generate: W });
  for (const [grounds, label, washed] of [
    [PAGES, '{ pages: { basic, advanced } }', ['basic', 'advanced']],
    [WHOLE, 'a whole-view entry', ['null']],
  ]) {
    for (const state of ['null/false', 'basic/false', 'advanced/false', 'custom/false', 'null/true']) {
      const key = `/create ${state}`;
      const named = washed.includes(state.split('/')[0]) && state.endsWith('/false');
      it(`${label}: ${key} ${named ? 'takes the wash over today\'s painting' : "keeps today's ground, field for field"}`, () => {
        const r = resolveViewBackground(argsOf(key), grounds);
        if (named) {
          expect([r.ground, r.washName, r.width]).toEqual(['wash', 'terms', 'working']);
          expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY[key].slice(0, 7));
        } else {
          expect(FIELDS.map((f) => r[f])).toEqual(TODAY[key]);
        }
      });
    }
  }
});

describe('a view with `pages` washes the pages it names and no other', () => {
  const W = Object.freeze({ wash: 'terms', width: 'working' });
  const GROUNDS = Object.freeze({
    ...VIEW_GROUNDS,
    gallery: Object.freeze({ pages: Object.freeze({ list: W, hub: W }) }),
    compendium: Object.freeze({ pages: Object.freeze({ entry: W }) }),
  });
  for (const [address, named] of [
    ['/gallery', true], ['/gallery/at-war', true], ['/gallery/some-slug', false], ['/gallery?slug=some-slug', false],
    ['/compendium', false], ['/compendium/tiers', false], ['/compendium/custom', false], ['/compendium/tier-thorpe', true],
  ]) {
    it(`${address}: ${named ? 'the wash' : "today's ground, field for field"}`, () => {
      const r = resolveViewBackground(at(address), GROUNDS);
      const base = TODAY[`${address} null/false`] || TODAY[`${address.replace(/\/[^/]+$/, '/some-slug')} null/false`];
      if (named) {
        expect([r.ground, r.washName, r.width]).toEqual(['wash', 'terms', 'working']);
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(base.slice(0, 7));
      } else {
        expect(FIELDS.map((f) => r[f])).toEqual(base);
      }
    });
  }
  it('a page of a `pages` entry is never taken from another view', () => {
    expect(resolveViewBackground(at('/terms'), GROUNDS).washName).toBe('terms');
    // `/admin`: a view no lane lists (Pricing stands on the wash since SITE-PAGE PRICING, the recipe's step 7; the
    // Account since ACCOUNT SHEET 1, which re-aimed this line from `/account`).
    expect(resolveViewBackground(at('/admin'), GROUNDS).ground).toBe('today');
  });
});

describe('THE EQUALITY ARM: every address resolves field for field as on the base', () => {
  it('the table covers every exact path of the routes table and each param route', () => {
    const addresses = new Set(Object.keys(TODAY).map((k) => k.slice(0, k.lastIndexOf(' '))));
    for (const r of ROUTES) expect(addresses.has(r.path), r.path).toBe(true);
    for (const a of ['/settlements/abc', '/compendium/tiers', '/compendium/tier-thorpe', '/gallery/terrain/coastal',
      '/gallery/at-war', '/gallery/some-slug']) expect(addresses.has(a), a).toBe(true);
  });
  for (const [key, want] of Object.entries(TODAY)) {
    it(key, () => {
      const args = argsOf(key);
      const r = resolveViewBackground(args);
      // A page a lane has since put on the wash keeps the base's painting fields and takes its entry's wash; every
      // other address (all of them, while no entry is added) is the base's, field for field. A flow page (want[3])
      // is washed only by a `pages` entry that names it (THE FLOW GUARD, unit 1b).
      const e = Object.hasOwn(VIEW_GROUNDS, args.view) ? VIEW_GROUNDS[args.view] : null;
      const g = want[3] && !(e && e.pages) ? null : listedGround(args);
      if (g) {
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(want.slice(0, 7));
        expect([r.ground, r.washName, r.width]).toEqual(['wash', g.wash, g.width]);
      } else {
        expect(FIELDS.map((f) => r[f])).toEqual(want);
      }
    });
  }
});

// One key of the table (an address and a store state) for each page a view names (the page seats' entries are held
// against it). `generate`'s pages are told apart by the store, so its keys share the address.
const ADDRESS_OF = Object.freeze({
  gallery: { list: '/gallery null/false', hub: '/gallery/at-war null/false', frame: '/gallery/some-slug null/false' },
  compendium: { hub: '/compendium null/false', section: '/compendium/tiers null/false',
    entry: '/compendium/tier-thorpe null/false', custom: '/compendium/custom null/false' },
  generate: { first: '/create null/false', basic: '/create basic/false', advanced: '/create advanced/false',
    settlement: '/create null/true' },
  // The Library: its shelf and a saved settlement's page (DOSSIER GROUND 1; the twentieth chair's T-30).
  settlements: { list: '/settlements null/false', settlement: '/settlements/abc null/false' },
  // The DM screen: no settlement open, and one open (CURES LOOK B 3, unit (58)).
  screen: { empty: '/screen null/false', settlement: '/screen null/true' },
});

describe('every entry listed by its pages names pages its view renders', () => {
  for (const [view, entry] of Object.entries(VIEW_GROUNDS)) {
    if (!entry.pages) continue;
    it(`${view}: each named page is one viewPage names, on a known wash and width, with today's painting`, () => {
      expect(Object.hasOwn(ADDRESS_OF, view), `${view} renders more than one page`).toBe(true);
      for (const [page, g] of Object.entries(entry.pages)) {
        expect(Object.keys(ADDRESS_OF[view]), `${view}.${page}`).toContain(page);
        expect(WASH_NAMES).toContain(g.wash);
        expect(WASH_WIDTHS).toContain(g.width);
        const key = ADDRESS_OF[view][page];
        expect(pageAt(key)).toBe(page);
        const r = resolveViewBackground(argsOf(key));
        expect([r.ground, r.washName, r.width]).toEqual(['wash', g.wash, g.width]);
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY[key].slice(0, 7));
      }
    });
  }
  it('ADDRESS_OF names the pages viewPage names', () => {
    for (const [view, pages] of Object.entries(ADDRESS_OF)) {
      for (const [page, key] of Object.entries(pages)) expect(pageAt(key), `${view}.${page}`).toBe(page);
    }
  });
});
