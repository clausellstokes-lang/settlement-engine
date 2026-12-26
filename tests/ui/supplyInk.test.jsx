/** @vitest-environment jsdom */
/**
 * tests/ui/supplyInk.test.jsx: THE INK OF A WORD FOR SUPPLIES (the owner's order 124). "Trade dependent" is a plain fact and stands in the second
 * brown wherever it is printed; the red is for what fails. `supplyShown.js :: supplyInkOf` alone says which.
 *
 * THIS FILE REDS WHEN a page or the print draws one of these words in another ink than that function says, or a page chooses the ink itself.
 */
import { readFileSync } from 'node:fs';
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { SUPPLY_WORDS, chainLineShown, supplyCounts, supplyInkOf } from '../../src/domain/display/supplyShown.js';
import { serviceRowDependence } from '../../src/domain/display/crisisStoppedRow.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { palette } from '../../src/pdf/theme.js';
import { forgedTown, storedRows } from '../helpers/forgedForPrices.js';

/** A settlement whose every institution, and every chain in turn, holds one state. */
let bought; let short;
beforeAll(async () => {
  const town = await forgedTown();
  const row = storedRows(town).find((r) => r.institution && serviceRowDependence(town, r).includes('input'));
  const laid = (/** @type {string} */ state) => {
    const t = structuredClone(town);
    t.config.nearbyResourcesDepleted = []; // a quarry that is worked out would be stopped, whatever its mark (the slips list, 282)
    t.economicState.primaryImports = [...t.economicState.primaryImports, 'Iron']; // "Trade dependent" is said where an import names the ware (the slips list, 49)
    t.economicState.supplyMarks = t.institutions.map((i) => ({ house: i.name, state, wares: ['bar_iron'] }));
    t.economicState.activeChains.forEach((c) => { if (c.status !== 'unexploited') { c.status = state === 'bought' ? 'vulnerable' : 'impaired'; c.supply = { state, wares: ['bar_iron'] }; } });
    return t;
  };
  expect(row, 'a service that depends on what its institution works with').toBeTruthy();
  bought = laid('bought'); short = laid('short');
}, 60_000);
afterEach(cleanup);

/** The words of one page beside its names, each with whether it stands in the second ink. @param {React.ReactElement} page */
const wordsOf = (page) => [...render(page).container.querySelectorAll('.lk-word')].map((el) => ({ word: el.textContent, quiet: el.classList.contains('lk-word--quiet') }));
const PAGES = {
  Services: (t) => <ServicesTab services={t.availableServices} settlement={t} narrativeNote={null} />,
  Institutions: (t) => <InstitutionsTab settlement={t} />,
  Economics: (t) => <EconomicsTab settlement={t} economicState={t.economicState} />,
};
const LACK = /^(?:Trade dependent|\d+ trade dependent|Short of |Stopped for lack of )/;

/** Every printed text with the colour it stands in, the nearest one above it. */
function inked(node, colour = null, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push({ text: String(node).replace(/^ · /, ''), colour }); return out; }
  if (Array.isArray(node)) { for (const n of node) inked(n, colour, out); return out; }
  if (typeof node.type === 'function') return inked(node.type(node.props), colour, out);
  const style = [node.props?.style].flat().filter(Boolean).reduce((all, s) => ({ ...all, ...s }), {});
  return inked(node.props?.children, style.color ?? colour, out);
}

test('the word gives the ink: brown for what runs or is bought, red for what fails, none for no word', () => {
  expect(Object.values(SUPPLY_WORDS).map(supplyInkOf)).toEqual(Object.values(SUPPLY_WORDS).map(() => 'quiet'));
  expect(['Short of iron', 'Stopped for lack of iron', '', null, undefined].map(supplyInkOf)).toEqual(['danger', 'danger', null, null, null]);
});

test("a head's count: each part in its own word's ink", () => {
  expect(supplyCounts(['short', 'trade dependent', null, 'stopped', 'trade dependent', 'active'])).toEqual([
    { words: '1 active', ink: 'quiet' }, { words: '2 trade dependent', ink: 'quiet' }, { words: '1 short', ink: 'danger' }, { words: '1 stopped', ink: 'danger' }]);
});

describe('the pages', () => {
  test('Services: the count in a head stands in the second ink too', () => {
    const counts = wordsOf(PAGES.Services(bought)).filter(({ word }) => /^\d+ trade dependent$/.test(word));
    expect(counts.length).toBeGreaterThan(0);
    expect(counts.filter(({ quiet }) => !quiet)).toEqual([]);
  });
  for (const [name, page] of Object.entries(PAGES)) {
    test(`${name}: "Trade dependent" stands in the second ink, and every word for supplies in its own`, () => {
      const words = wordsOf(page(bought)).filter(({ word }) => LACK.test(word));
      expect(words.length).toBeGreaterThan(0);
      expect(words.filter(({ word, quiet }) => !/^(?:\d+ t|T)rade dependent$/.test(word) || !quiet)).toEqual([]);
      cleanup();
      expect(wordsOf(page(short)).filter(({ word, quiet }) => LACK.test(word) && quiet !== (supplyInkOf(word) === 'quiet'))).toEqual([]);
    });
  }
  test('Economics: a line short of a good says so in the red', () => {
    const words = wordsOf(PAGES.Economics(short)).filter(({ word }) => word === 'Short of iron');
    expect([words.length > 0, words.some(({ quiet }) => quiet)]).toEqual([true, false]);
  });
});

test('the print: the same words in the same two inks', () => {
  const chains = (/** @type {any} */ t) => inked(SupplyChainFlow({ chains: t.economicState.activeChains, instNames: t.institutions.map((i) => i.name), tier: 'town', town: t }));
  expect(chainLineShown(short, short.economicState.activeChains.find((c) => c.status === 'impaired')).word).toBe('Short of iron');
  const all = [...chains(bought), ...chains(short), ...inked(Institutions({ settlement: bought, narrativeMode: false, vm: buildViewModel({ settlement: bought }) }))];
  const said = (/** @type {string} */ word) => all.filter(({ text }) => text.trim() === word).map(({ colour }) => colour);
  expect(said('Trade dependent').length).toBeGreaterThan(1);
  expect([...new Set(said('Trade dependent'))]).toEqual([palette.muted]);
  expect([...new Set(said('Short of iron'))]).toEqual([palette.bad]);
});

test('the second ink is the page\'s second brown, not its red', () => {
  const css = readFileSync('src/styles/organicDevices.css', 'utf8');
  expect(css).toMatch(/\.lk-word--quiet \{ color: var\(--_ink-secondary\); \}/);
});
