/** @vitest-environment jsdom */
/**
 * formSaysWhatForgeDoes.test.jsx: ADVANCED SAYS WHAT THE FORGE WILL DO (the second pass over the site, sheet 4, rows 312 to
 * 326, 329, 340 and 341): what its lists count, say and do with what a maker forces or excludes. Each case red on
 * bb1b712f96 before its cure.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

import { useStore } from '../../src/store/index.js';
import InstitutionalGrid from '../../src/components/InstitutionalGrid.jsx';
import ServicesTogglePanel from '../../src/components/ServicesTogglePanel.jsx';
import TradeDynamicsPanel from '../../src/components/TradeDynamicsPanel.jsx';
import { NearbyResourcesPanel, StressPanel } from '../../src/components/ConfigurationPanel.jsx';
import WizardCloseout, { buildCloseoutSummary } from '../../src/components/generate/WizardCloseout.jsx';
import ResetConstraintsButton from '../../src/components/generate/ResetConstraintsButton.jsx';
import { houseNamePrinted } from '../../src/components/generate/formNames.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const INITIAL = useStore.getState();
const FORCED = { allow: true, require: true, forceExclude: false };
const EXCLUDED = { allow: false, require: false, forceExclude: true };
const seat = (config, bags = {}) => useStore.setState({
  ...INITIAL, config: { ...INITIAL.config, settType: 'town', magicExists: true, priorityMagic: 50, ...config },
  institutionToggles: {}, servicesToggles: {}, goodsToggles: {}, categoryToggles: {}, ...bags,
}, true);
beforeAll(async () => { await loadGenerationLawPayloads(); });
beforeEach(() => seat({}));
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

const press = (words) => fireEvent.click(screen.getAllByRole('button').find((b) => b.textContent === words));
const rowOf = (root, name) => [...root.querySelectorAll('.cr-good')].find((r) => r.querySelector('.cr-good-name').textContent === name);
const stateOf = (root, name) => rowOf(root, name)?.querySelector('.cr-good-state')?.textContent;
const headOf = (root, name) => [...root.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent.startsWith(name));
const openAll = (root) => { for (const b of root.querySelectorAll('button[aria-expanded="false"]')) fireEvent.click(b); };
const countIn = (text, word) => Number((text.match(new RegExp(`(\\d+) ${word}`)) || [])[1]);

describe('Services and Exports', () => {
  test('one left out unless pressed says Excluded, and its first press allows it (314)', () => {
    // RE-AIMED 2026-12-22 (RUN 2, MEND 1 (F6)): the list offers what the chosen theme allows, so this good is read under the theme that offers it.
    seat({ contentProfile: 'grim' });
    const { container } = render(<TradeDynamicsPanel />);
    press('Expand all');
    expect(stateOf(container, 'Enslaved persons')).toBe('✕ Excluded');
    fireEvent.click(rowOf(container, 'Enslaved persons'));
    expect(stateOf(container, 'Enslaved persons')).toBe('○ Allowed');
    cleanup();
    const services = render(<ServicesTogglePanel />).container;
    press('Expand all');
    const words = [...services.querySelectorAll('.cr-good-state')].map((s) => s.textContent);
    const heads = [...services.querySelectorAll('button[aria-expanded]')].map((b) => countIn(b.textContent, 'allowed'));
    expect(words.filter((w) => w === '✕ Excluded').length).toBeGreaterThan(50);
    expect(words.filter((w) => w === '○ Allowed').length, 'the heads count the rows that say Allowed').toBe(heads.reduce((a, b) => a + b, 0));
  });

  test('the Exports head says each number once, and counts no forced or excluded good as allowed (316)', () => {
    const { container } = render(<TradeDynamicsPanel />);
    press('Expand all');
    fireEvent.click([...container.querySelectorAll('.cr-good')].find((r) => /Allowed$/.test(r.textContent)));
    const list = container.querySelector('.cr-goods-list');
    const allowed = [...list.querySelectorAll('.cr-good-state')].filter((s) => s.textContent === '○ Allowed').length;
    expect(headOf(container, 'Exports').textContent).toBe(`Exports${allowed} allowed1 forced▾`);
  });

  test('an institution under Services is headed by its name and what is allowed, with no bare number (317)', () => {
    const { container } = render(<ServicesTogglePanel />);
    for (const b of container.querySelectorAll('button[aria-expanded]')) expect(b.textContent).toMatch(/\d+ allowed[▴▾]$/);
  });

  test('with a filter that finds none, each list says so (340, 341)', () => {
    render(<ServicesTogglePanel />); press('Forced (0)');
    expect(screen.getByText('No services match.')).toBeTruthy();
    cleanup();
    render(<TradeDynamicsPanel />); press('Expand all'); press('Forced (0)');
    expect(screen.getAllByText('No goods match.').length).toBe(1);
  });
});

describe('Exports, whichever size a choice was made at (312, 323)', () => {
  const GOOD = 'Glassware';
  const CHOICE = { forced: { allow: true, force: true, forceExclude: false }, excluded: { allow: false, force: false, forceExclude: true } };
  const exported = (toggles, good = GOOD, seed = 'gs-1') => generateSettlementPipeline(birthConfig({ settType: 'city', _goodsToggles: toggles }), null, { seed, customContent: {} })
    .economicState.primaryExports.some((e) => e.toLowerCase().includes(good.toLowerCase()));
  const draw = (toggles) => {
    seat({ settType: 'city' }, { goodsToggles: toggles });
    const { container } = render(<><TradeDynamicsPanel /><WizardCloseout /><ResetConstraintsButton /></>);
    press('Expand all');
    return container;
  };

  test('the fold holds one list, headed Exports', () => {
    expect([...draw({}).querySelectorAll('.cr-goods-head .cr-goods-label')].map((h) => h.textContent)).toEqual(['Exports']);
  });

  test('a good forced at another size is forced, counted, and taken back by the press', () => {
    const toggles = { [`town_good_${GOOD}`]: CHOICE.forced };
    expect([exported({}), exported(toggles)], 'the forge exports it').toEqual([false, true]);
    const root = draw(toggles);
    expect(stateOf(root, GOOD)).toBe('◆ Forced');
    expect(headOf(root, 'Exports').textContent).toMatch(/1 forced/);
    expect(root.querySelector('.cr-closeout-focal').textContent).toBe('1 forced');
    expect(screen.getByText('1 forced or excluded')).toBeTruthy();
    fireEvent.click(rowOf(root, GOOD));
    expect(stateOf(root, GOOD)).toBe('✕ Excluded');
    expect(exported(useStore.getState().goodsToggles)).toBe(false);
    fireEvent.click(rowOf(root, GOOD));
    expect(stateOf(root, GOOD)).toBe('○ Allowed');
  });

  test('a good this size does not list, forced at another, stands in the list and leaves it at the press', () => {
    const toggles = { 'village_good_Agricultural surplus': CHOICE.forced };
    expect(exported(toggles, 'Agricultural surplus')).toBe(true);
    const root = draw(toggles);
    expect(stateOf(root, 'Agricultural surplus')).toBe('◆ Forced from another size');
    fireEvent.click(rowOf(root, 'Agricultural surplus'));
    expect(rowOf(root, 'Agricultural surplus')).toBeUndefined();
    expect(useStore.getState().goodsToggles).toEqual({});
  });

  test('forced at another size and excluded at this one: excluded, as the forge leaves it out; the press allows it', () => {
    const toggles = { [`town_good_${GOOD}`]: CHOICE.forced, [`city_good_${GOOD}`]: CHOICE.excluded };
    expect(exported(toggles)).toBe(false);
    const root = draw(toggles);
    expect(stateOf(root, GOOD)).toBe('✕ Excluded');
    expect(root.querySelector('.cr-closeout-focal').textContent).toBe('1 excluded');
    fireEvent.click(rowOf(root, GOOD));
    expect(stateOf(root, GOOD)).toBe('○ Allowed');
    expect(Object.keys(useStore.getState().goodsToggles)).toEqual([`city_good_${GOOD}`]);
  });

  test('an exclusion made at another size holds here too, as the forge reads it; one force outweighs it', () => {
    const excluded = { [`town_good_${GOOD}`]: CHOICE.excluded };
    expect(stateOf(draw(excluded), GOOD)).toBe('✕ Excluded');
    cleanup();
    const both = { ...excluded, [`city_good_${GOOD}`]: CHOICE.forced };
    expect(exported(both)).toBe(true);
    const root = draw(both);
    expect(stateOf(root, GOOD)).toBe('◆ Forced');
    press('Exclude all');
    expect(stateOf(root, GOOD)).toBe('✕ Excluded');
    expect(useStore.getState().goodsToggles[`town_good_${GOOD}`]).toBeUndefined();
  });
});

describe('Institutions', () => {
  const WIZ = "Wizard's tower";
  // RE-KEYED 2026-12-23 (RUN 22): was form-says-0; its own size places the tower now, so a force taken back could not show; the lowest of the family whose own size does not: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  const born = (toggles) => generateSettlementPipeline(birthConfig({ settType: 'city', magicExists: true, priorityMagic: 50, _institutionToggles: toggles }), null, { seed: 'form-says-2', customContent: {} })
    .institutions.some((i) => i.name === WIZ);

  test('one forced before Size changed is forced still, as the forge places it; the press takes it back (323)', () => {
    const toggles = { [`town::Magic::${WIZ}`]: FORCED };
    expect(born({}), 'premise: its own size does not place it').toBe(false);
    expect(born(toggles), 'the forge places it').toBe(true);
    seat({ settType: 'city' }, { institutionToggles: toggles });
    const { container } = render(<InstitutionalGrid />);
    openAll(container);
    const name = houseNamePrinted(WIZ);
    expect(stateOf(container, name)).toMatch(/^◆ Forced/);
    press('Forced (1)');
    expect(rowOf(container, name), 'the list under "Forced (1)" holds it').toBeTruthy();
    press('All');
    while (/Forced/.test(stateOf(container, name))) fireEvent.click(rowOf(container, name));
    expect(born(useStore.getState().institutionToggles), 'taken back, the forge leaves it to its own size').toBe(born({}));
  });

  test('an exclusion made at another size is neither shown nor counted; the forge does not read it (323)', () => {
    seat({ settType: 'city' }, { institutionToggles: { 'town::Crafts::Tannery': EXCLUDED } });
    render(<><InstitutionalGrid /><WizardCloseout /><ResetConstraintsButton /></>);
    expect(screen.getByText('Excluded (0)')).toBeTruthy();
    expect(screen.getByText('Nothing forced or excluded')).toBeTruthy();
    expect(document.querySelector('.cr-closeout-focal')).toBeNull();
  });

  test('forced at one size and excluded at this one: excluded, as the forge leaves it out', () => {
    const toggles = { [`town::Magic::${WIZ}`]: FORCED, [`city::Magic::${WIZ}`]: EXCLUDED };
    expect(born(toggles)).toBe(false);
    seat({ settType: 'city' }, { institutionToggles: toggles });
    const { container } = render(<InstitutionalGrid />);
    openAll(container);
    expect(stateOf(container, houseNamePrinted(WIZ))).toBe('✕ Excluded');
  });

  test('each head counts its own rows by the word each prints, an institution once (324, 325)', () => {
    const { container } = render(<InstitutionalGrid />);
    openAll(container);
    const required = [...container.querySelectorAll('.cr-good')].find((r) => r.querySelector('.cr-good-state').textContent === 'Required');
    expect(required, 'a town requires an institution').toBeTruthy();
    fireEvent.click(required);
    let excludedHeads = 0;
    for (const section of [...container.querySelectorAll('button[aria-expanded]')].map((b) => b.parentElement)) {
      const words = [...section.querySelectorAll('.cr-good-state')].map((s) => s.textContent);
      const head = section.querySelector('button').textContent;
      expect(countIn(head, 'allowed')).toBe(words.filter((w) => w === '○ Allowed' || w === 'Required').length);
      expect(head).not.toMatch(/required but/); // anchored: the same head text is read for its allowed count on the line above
      excludedHeads += countIn(head, 'excluded') || 0;
    }
    expect(excludedHeads).toBe(1);
  });

  test('the printed name is shown and found; a number stays only where rows would read alike (320)', () => {
    const { container } = render(<InstitutionalGrid query="overseer" />);
    openAll(container);
    expect([...container.querySelectorAll('.cr-good-name')].map((n) => n.textContent)).toContain('Village overseer');
    expect(houseNamePrinted('Parish church')).toBe('House of worship');
    expect(houseNamePrinted('Merchant guilds (15-40)')).toBe('Merchant guilds (15-40)');
    expect(houseNamePrinted('Taverns (5-20)')).toBe('Taverns');
  });
});

describe('The order', () => {
  test('each list stands A to Z by the name it prints', () => {
    const sorted = (names) => [...names].sort(compareNames);
    const { container } = render(<InstitutionalGrid />);
    openAll(container);
    for (const section of [...container.querySelectorAll('button[aria-expanded]')].map((b) => b.parentElement)) {
      const names = [...section.querySelectorAll('.cr-good-name')].map((n) => n.textContent);
      expect(names).toEqual(sorted(names));
    }
    cleanup();
    const heads = [...render(<ServicesTogglePanel />).container.querySelectorAll('.cr-group-name')].map((n) => n.textContent);
    expect(heads).toEqual(sorted(heads));
    cleanup();
    // LISTS 2, Part 3: the exports by kind, the kinds A to Z, the goods of a kind A to Z, the one of no named kind last
    // RE-AIMED 2026-12-22 (RUN 2, MEND 1 (F6)): under the theme that offers every good, so the seven kinds stand
    useStore.setState((s) => ({ config: { ...s.config, settType: 'random', contentProfile: 'grim' } }));
    const trade = render(<TradeDynamicsPanel />).container;
    openAll(trade);
    const kinds = [...trade.querySelectorAll('.cr-goods-list > div')].map((d) => [d.querySelector('.sg-label')?.textContent ?? '', [...d.querySelectorAll('.cr-good-name')].map((n) => n.textContent)]);
    expect(kinds.map(([kind]) => kind)).toEqual(['Agricultural', 'Luxury', 'Manufactured', 'Processed food', 'Raw materials', 'Services', '']);
    for (const [, names] of kinds) expect(names).toEqual(sorted(names));
    expect(kinds.at(-1)[1]).toEqual(['Enslaved persons']);
  });
});

describe('Resources and crises', () => {
  test('a resource is printed by the name the town gives it, and one that does not fit says why in the form\'s words (318, 319, 331)', () => {
    render(<NearbyResourcesPanel config={{ tradeRouteAccess: 'mountain_pass', nearbyResourcesRandom: false, nearbyResources: [] }} updateConfig={() => {}} />);
    const names = screen.getAllByRole('button').map((b) => b.textContent);
    for (const name of ['Coastal timber', 'Mill sites', 'Mountain pass', 'Magical ley line node']) expect(names).toContain(name);
    const notes = screen.getAllByRole('button').map((b) => b.title).filter(Boolean);
    expect(notes.filter((n) => /_|override|compatible|riverside/.test(n))).toEqual([]);
    expect(notes).toContain('Only available in desert terrain');
    expect(notes).toContain('Only available in river valley terrain');
  });

  test('Random pressed off selects no crisis (322)', () => {
    let config = { selectedStressesRandom: true, selectedStresses: [] };
    const draw = () => <StressPanel config={config} updateConfig={(patch) => { config = { ...config, ...patch }; }} />;
    const { rerender } = render(draw());
    press('Random'); rerender(draw());
    expect(screen.getByText('0 of 15 selected')).toBeTruthy();
  });
});

describe('"Your choices" and the count beside "Clear all"', () => {
  test('with Random chosen, nothing leads (313)', () => {
    expect(buildCloseoutSummary({ priorityEconomy: 90 }, { randomSliderMode: false }).emphasis).toEqual(['Economy']);
    expect(buildCloseoutSummary({ priorityEconomy: 90 }, { randomSliderMode: true }).emphasis).toBeNull();
  });

  test('a row pressed round to allowed is not counted, and may still be cleared (315)', () => {
    seat({}, { goodsToggles: { 'town_good_Glassware': { allow: true, force: false, forceExclude: false } } });
    render(<ResetConstraintsButton />);
    expect(screen.getByText('Nothing forced or excluded')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Clear all' }).disabled).toBe(false);
  });

  test('terrain and age stand in the list; resources and crises once they are chosen; the number typed for the size (329, 350)', () => {
    const facts = (config) => Object.fromEntries(buildCloseoutSummary(config).facts.map((f) => [f.label, f.value]));
    const rest = facts({});
    expect([rest.Terrain, rest.Age, rest['Nearby resources'], rest.Crises]).toEqual(['From the trade route', 'Random', undefined, undefined]);
    const chosen = facts({ settType: 'custom', population: 1200, terrainOverride: 'desert', settlementAgeMode: 'new', nearbyResourcesRandom: false, nearbyResources: ['oasis_water', 'date_palms'], selectedStressesRandom: false, selectedStresses: ['famine'] });
    expect([chosen.Size, chosen.Terrain, chosen.Age, chosen['Nearby resources'], chosen.Crises])
      .toEqual(['1,200 people', 'Desert', 'Newly founded', '2 selected', '1 selected']);
  });
});
