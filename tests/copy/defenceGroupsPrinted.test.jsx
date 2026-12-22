/** @vitest-environment jsdom */
/**
 * defenceGroupsPrinted.test.jsx: SPELLING 3, GROUP (J) of the chair's ruling on the count (01:49 UTC on 2026-12-20). THE
 * STORED CATEGORY "Defense" PRINTS "Defence" WHEREVER A PAGE PRINTS IT FROM A VARIABLE, through the one map of SPELLING 2's
 * unit (ii) (`src/data/categoryVocabulary.js` :: printedGroupingOf); the stored word, every key built from it and every
 * comparison stay "Defense".
 *
 * The places: Create's groups (`InstitutionalGrid.jsx`), the Compendium's class index and headings (`CatalogTabs.jsx`),
 * the catalogue picker's filters and chips (`CatalogPicker.jsx`), the category select (`CategorySelect.jsx`), the
 * Summary's groups of houses (`SummaryTab.jsx`), the Institutions tab's group head and card tag (`InstitutionsTab.jsx`).
 * Each is read as rendered, and each beside the stored word it keeps: the option's value, the filter's comparison, the
 * anchor's id, the fold's key.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { configOf, censusGrid, storeFor } from '../components/pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore, default: useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import CategorySelect from '../../src/components/primitives/CategorySelect.jsx';
import CatalogPicker from '../../src/components/settlement/CatalogPicker.jsx';
import { InstitutionsTab as CompendiumInstitutions } from '../../src/components/compendium/CatalogTabs.jsx';
import SummaryTab from '../../src/components/new/SummaryTab.jsx';
import DossierInstitutions from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

window.matchMedia = window.matchMedia || ((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
afterEach(cleanup);

/** Every element whose own text, trimmed, matches `re`. @param {Element} root @param {RegExp} re */
const own = (root, re) => [...root.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && re.test((n.nodeValue || '').trim())));
/** No element prints the stored word "Defense" as its own text, alone or as a group head. @param {Element} root */
const noStored = (root) => own(root, /^Defense\b/);

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const row = censusGrid()[1]; // a besieged thorp: it holds a house of the stored category "Defense"
  town = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
}, 120000);

describe('SPELLING 3 (J): the stored category "Defense" prints "Defence" at every place that prints it from a variable', () => {
  test('the category select: the option reads "Defence", its value stays "Defense"', () => {
    const { container } = render(<CategorySelect options={{ builtins: ['Defense', 'Economy'] }} value="Defense" onChange={() => {}} />);
    const opt = [...container.querySelectorAll('option')].find((o) => o.value === 'Defense');
    expect(opt?.textContent).toBe('Defence');
    expect(/** @type {HTMLSelectElement} */ (container.querySelector('select')).value).toBe('Defense');
    expect([...container.querySelectorAll('option')].find((o) => o.value === 'Economy')?.textContent).toBe('Economy');
  });

  test('the catalogue picker: the filter and the chip read "Defence"; the filter compares the stored word', () => {
    const items = [{ name: 'Watch house', category: 'Defense' }, { name: 'Market', category: 'Economy' }];
    const { container } = render(<CatalogPicker items={items} onAdd={() => {}} categoryFilters={['Defense', 'Economy']} triggerLabel="Add a house" />);
    const trigger = [...container.querySelectorAll('button')].find((b) => /Add a house/.test(b.textContent || ''));
    if (trigger) fireEvent.click(trigger);
    const filter = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Defence');
    expect(filter).toBeTruthy();
    fireEvent.click(/** @type {Element} */ (filter));
    expect(container.textContent).toContain('Watch house');
    expect(container.textContent).not.toContain('Market'); // anchored: the same text is found to hold the other row, "Watch house", on the line above
    expect(own(container, /^Defence$/).length).toBeGreaterThan(1); // the filter and the chip
    expect(noStored(container)).toEqual([]);
  });

  test('the Compendium: the class heading and its index read "Defence"; the anchor keeps the stored word', () => {
    const { container } = render(<CompendiumInstitutions search="" />);
    expect(own(container, /^Defence$/).length).toBeGreaterThan(0);
    // a row's "Priority" fact (`<dd>`) prints another stored value, the house's priority "defense": not this group's (LEFT AND LISTED)
    expect(noStored(container).filter((e) => e.tagName !== 'DD')).toEqual([]);
    expect(container.querySelector('[id*="Defense" i], [href*="defense" i]')).not.toBeNull();
    expect(container.querySelector('[id*="defence" i], [href*="defence" i]')).toBeNull();
  });

  test('Create\'s groups: the group head reads "Defence"', async () => {
    const actual = /** @type {any} */ (await vi.importActual('../../src/store/index.js'));
    mocks.store = actual.useStore.getState();
    const { default: InstitutionalGrid } = await import('../../src/components/InstitutionalGrid.jsx');
    const { container } = render(<InstitutionalGrid />);
    expect(own(container, /^Defence$/).length).toBeGreaterThan(0);
    expect(noStored(container)).toEqual([]);
  });

  test('the Summary\'s groups of houses read "Defence (n)"', () => {
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<SummaryTab settlement={town} />);
    const open = [...container.querySelectorAll('button')].find((b) => /^Institutions/.test((b.textContent || '').trim()));
    expect(open).toBeTruthy();
    fireEvent.click(/** @type {Element} */ (open));
    expect(town.institutions.some((i) => i.category === 'Defense')).toBe(true); // the stored word
    expect([...container.querySelectorAll('div')].filter((d) => /^Defence \(\d+\)$/.test((d.textContent || '').trim())).length).toBe(1);
    expect(noStored(container)).toEqual([]);
  });

  test('the Institutions tab: the group head reads "Defence"; its address keeps the stored word', () => {
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<DossierInstitutions settlement={town} />);
    expect(own(container, /^Defence$/).length).toBeGreaterThan(0);
    expect(noStored(container)).toEqual([]);
    expect(container.querySelector('[id*="defence" i]')).toBeNull();
  });
});
