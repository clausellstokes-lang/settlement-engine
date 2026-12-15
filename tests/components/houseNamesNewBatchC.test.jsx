/** @vitest-environment jsdom */
/**
 * houseNamesNewBatchC.test.jsx - NAMES BUILD 2, unit 2 (CN-4), batch `src/components/new` (c): THE INSTITUTIONS TAB'S
 * SERVICE DOORS, THE DEFENSE TAB'S FORCE CARDS AND CRIMINAL OPERATIONS (a site beyond the seam: the stored name printed
 * raw), THE ECONOMICS TAB'S TWO "VIA" LINES, THE RESOURCES TAB'S "NEEDS" AND THE
 * CRISIS TAB'S CAST AND LEVERS READ THE DOOR, each handed the settlement its tab is handed and nothing else (the chair's
 * N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend, so a site that reads the door prints "ZZ " in a town of the five or a blend, and a
 * site that prints the seam alone does not. A town of the six and a record that names no culture print no "ZZ " at all.
 *
 * REDS WHEN: a site above, in a town of the five or a blend, prints the seam's name and not the door's; or a town of the
 * six, or a record that names no culture, prints a door cell there.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
vi.mock('../../src/data/houseNamesByCulture.js', () => {
  /** @param {string} key */
  const rowOf = (key) => Object.fromEntries([...FIVE, 'plain'].map((c) => [c, `ZZ ${key}`]));
  const table = new Proxy({}, {
    get: (_, key) => (typeof key === 'string' ? rowOf(key) : undefined),
    getOwnPropertyDescriptor: (_, key) => (typeof key === 'string' ? { value: rowOf(key), enumerable: false, configurable: true, writable: false } : undefined),
    has: (_, key) => typeof key === 'string',
    ownKeys: () => [],
  });
  return { HOUSE_NAMES_BY_CULTURE: table };
});

window.matchMedia = window.matchMedia || ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const { ensureLaws, birth } = await import('../../scripts/audit/soak-review/corpus.mjs');
const { InstitutionCard } = await import('../../src/components/new/tabs/InstitutionsTab.jsx');
const { DefenseTab } = await import('../../src/components/new/tabs/DefenseTab.jsx');
const { EconomicsTab } = await import('../../src/components/new/tabs/EconomicsTab.jsx');
const { ResourceChainCard } = await import('../../src/components/new/tabs/ResourcesTab.jsx');
const { CrisisSection } = await import('../../src/components/new/tabs/CrisisTab.jsx');

afterEach(cleanup);

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['latin', false], [null, false]]);
/** @param {Record<string, unknown>} town @param {string | null} culture */
const inCulture = (town, culture) => {
  const { config, culturalIdentity, ...rest } = /** @type {any} */ (town);
  const rest2 = { ...(config || {}) }; delete rest2.culture;
  return { ...rest, config: culture ? { ...rest2, culture } : rest2, ...(culture ? { culturalIdentity } : {}) };
};
/** @param {HTMLElement} container */
function expandAll(container) {
  for (let pass = 0; pass < 4; pass += 1) {
    const shut = [...container.querySelectorAll('[aria-expanded="false"]')];
    if (shut.length === 0) return;
    for (const b of shut) fireEvent.click(b);
  }
}

/** @type {any} */ let BORN = null;
beforeAll(async () => { await ensureLaws(); BORN = birth(5).settlement; }, 300000);

describe('unit 2, src/components/new (c): a house\'s name through the door', () => {
  test.each(CASES)('the Institutions tab\'s service door, in a town of culture %s, reads the door (%s)', (culture, door) => {
    const town = { ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Healer', category: 'Religious' }] };
    const { getAllByTestId } = render(<InstitutionCard inst={{ name: 'Healer', category: 'Religious' }} category="Religious" label="Healer"
      services={[{ name: 'Healing', institution: 'Healer' }]} settlement={town}
      sets={{ impaired: new Set(), degraded: new Set(), vulnerable: new Set() }} />);
    const text = getAllByTestId('institution-service').map((n) => n.textContent).join(' ');
    expect(text.includes('ZZ Healing')).toBe(door);
    expect(text).toContain('Healing');
  });

  test.each(CASES)('the Defense tab\'s force cards, in a town of culture %s, read the door (%s)', (culture, door) => {
    const { container } = render(<DefenseTab settlement={inCulture(BORN, culture)} />);
    expandAll(container);
    // the force cards and the criminal operations' rows (a site beyond the seam, cured here); not the structure's own line
    // (the rebuilt tab, LOOK SYSTEMS 3: each is a kit's entry, its name the entry's name; the structure's line is its own entry)
    const forces = [...container.querySelectorAll('.lk-defense-force .lk-entry__name, .lk-defense-op .lk-entry__name')]
      .filter((d) => !(d.textContent || '').startsWith('Criminal structure:'));
    expect(forces.length).toBeGreaterThan(0);
    expect(forces.every((d) => (d.textContent || '').startsWith('ZZ '))).toBe(door);
    expect(forces.some((d) => (d.textContent || '').includes('ZZ '))).toBe(door);
  });

  test.each(CASES)('the Economics tab\'s two "Via" lines, in a town of culture %s, read the door (%s)', (culture, door) => {
    const { container } = render(<EconomicsTab economicState={BORN.economicState} settlement={inCulture(BORN, culture)} />);
    expandAll(container);
    // TABS SWITCH C 1 (FORM, T-19 point 2 (c)): the switched tab's cards are entries; a "Via" line is the entry's line under
    // its label "Via:", and the service cards stand under the group "Service economy" (the old tab's markup: a "Via" div, a "Via:" span).
    const chainVia = []; const serviceVia = []; let inServices = false;
    for (const el of container.querySelectorAll('.lk-group, .lk-entry')) {
      if (el.classList.contains('lk-group')) { inServices = el.querySelector('.lk-group__text')?.textContent === 'Service economy'; continue; }
      for (const l of el.querySelectorAll('.lk-entry__line')) if (l.querySelector('.lk-entry__label')?.textContent === 'Via:') (inServices ? serviceVia : chainVia).push((l.textContent || '').slice(5));
    }
    expect(chainVia.length).toBeGreaterThan(0);
    expect(serviceVia.length).toBeGreaterThan(0);
    for (const line of [...chainVia, ...serviceVia]) expect(line.includes('ZZ '), line).toBe(door);
  });

  test.each(CASES)('the Resources tab\'s "Needs", in a town of culture %s, reads the door (%s)', (culture, door) => {
    const chain = { rawResource: 'iron_deposits', exportValue: 'high', processingInstitutions: ['Smelter'], intermediateGoods: [], finalProducts: [] };
    const { container } = render(<ResourceChainCard chain={chain} stage="unexploited" settlement={{ ...(culture ? { config: { culture } } : {}), institutions: [] }} />);
    const needs = [...container.querySelectorAll('div')].filter((d) => (d.textContent || '').startsWith('Needs:') && !d.querySelector('div'));
    expect(needs.length).toBe(1);
    expect(needs[0].textContent).toBe(door ? 'Needs: ZZ Smelter' : 'Needs: Smelter');
  });

  test.each(CASES)('the Crisis tab\'s cast and levers, in a town of culture %s, read the door (%s)', (culture, door) => {
    const section = {
      id: 'c1', line: 'A crisis.', summary: '', stakes: [], seeFirst: [], ifNothingIsDone: '', absent: [], edited: false,
      cast: [{ role: 'r', id: 'i1', roleLabel: 'Holds', kind: 'institution', name: 'Druid Circle', reason: 'why', doorId: '' }],
      levers: [{ institution: 'Druid Circle', doorId: '' }],
    };
    const { getAllByTestId } = render(<CrisisSection section={section} settlement={{ ...(culture ? { config: { culture } } : {}), institutions: [] }} />);
    const text = [...getAllByTestId('crisis-cast-row'), ...getAllByTestId('crisis-lever')].map((n) => n.textContent || '');
    expect(text).toHaveLength(2);
    for (const line of text) expect(line.includes('ZZ Druid Circle'), line).toBe(door);
  });
});
