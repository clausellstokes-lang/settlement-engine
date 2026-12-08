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
const listedGround = ({ view, params, search }) => {
  const e = Object.hasOwn(VIEW_GROUNDS, view) ? VIEW_GROUNDS[view] : null;
  if (!e || !e.pages) return e;
  const page = viewPage({ view, params, search });
  return page !== null && Object.hasOwn(e.pages, page) ? e.pages[page] : null;
};
const pageOf = (address) => (typeof viewPage === 'function' ? viewPage(at(address)) : undefined);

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
    ['/terms', null],
    ['/create', null],
  ]) {
    it(`${address} -> ${page}`, () => expect(pageOf(address)).toBe(page));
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
    expect(resolveViewBackground(at('/pricing'), GROUNDS).ground).toBe('today');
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
      const address = key.slice(0, key.lastIndexOf(' '));
      const [mode, settled] = key.slice(key.lastIndexOf(' ') + 1).split('/');
      const r = resolveViewBackground({ ...at(address), wizardMode: mode === 'null' ? null : mode, settlement: settled === 'true' });
      // A page a lane has since put on the wash keeps the base's painting fields and takes its entry's wash; every
      // other address (all of them, while no entry is added) is the base's, field for field.
      const g = want[3] ? null : listedGround(at(address));
      if (g) {
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(want.slice(0, 7));
        expect([r.ground, r.washName, r.width]).toEqual(['wash', g.wash, g.width]);
      } else {
        expect(FIELDS.map((f) => r[f])).toEqual(want);
      }
    });
  }
});

// One address for each page a view names (the page seats' entries are held against it).
const ADDRESS_OF = Object.freeze({
  gallery: { list: '/gallery', hub: '/gallery/at-war', frame: '/gallery/some-slug' },
  compendium: { hub: '/compendium', section: '/compendium/tiers', entry: '/compendium/tier-thorpe', custom: '/compendium/custom' },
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
        const address = ADDRESS_OF[view][page];
        expect(pageOf(address)).toBe(page);
        const r = resolveViewBackground(at(address));
        expect([r.ground, r.washName, r.width]).toEqual(['wash', g.wash, g.width]);
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY[`${address} null/false`].slice(0, 7));
      }
    });
  }
  it('ADDRESS_OF names the pages viewPage names', () => {
    for (const [view, pages] of Object.entries(ADDRESS_OF)) {
      for (const [page, address] of Object.entries(pages)) expect(pageOf(address), `${view}.${page}`).toBe(page);
    }
  });
});
