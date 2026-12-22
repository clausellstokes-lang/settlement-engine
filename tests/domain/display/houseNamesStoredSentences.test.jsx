/** @vitest-environment jsdom */
/**
 * houseNamesStoredSentences.test.jsx - NAMES BUILD 6, unit 4 (CULTURE NAMES MEASURE 1's CN-5): A STORED SENTENCE THAT NAMES A
 * HOUSE IS READ AT PRINT THROUGH THE DOOR'S TWIN (`institutionDisplayNameShown.js :: houseLabelsInTextShownIn`), handed the
 * record its page is handed: the Viability tab's issues and stress effects, the print's Viability chapter (its issues and an
 * issue's house) and its history's tensions, the Foundry journal's tensions and issues. The record keeps its bytes.
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture print what `houseLabelsInText`
 * prints, byte for byte.
 *
 * REDS WHEN: a stored sentence's house, in a town of the five or a blend, prints the seam's label and not the door's; or a
 * town of the six, or a record of no culture, prints a door cell; or the twin rewrites a word that only contains a label;
 * or the siege list's matcher no longer finds its houses.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
vi.mock('../../../src/data/houseNamesByCulture.js', () => {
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

window.matchMedia = window.matchMedia || ((q) => /** @type {never} */ ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const { houseLabelsInTextShownIn, houseLabelsInText } = await import('../../../src/domain/display/institutionDisplayNameShown.js');
const { impairedListMarked } = await import('../../../src/domain/display/impairedListShown.js');
const { ViabilityAssessment } = await import('../../../src/pdf/sections/ViabilityAssessment.jsx');
const { HistoryFounding } = await import('../../../src/pdf/sections/HistoryFounding.jsx');
const { buildJournalPages } = await import('../../../src/foundry/journalPages.js');
const { ViabilityTab } = await import('../../../src/components/new/tabs/ViabilityTab.jsx');
const { generateSettlementPipeline } = await import('../../../src/generators/generateSettlementPipeline.js');
const { buildViewModel } = await import('../../../src/pdf/lib/viewModel.js');
/** @type {any} */ let BORN = null;

afterEach(cleanup);
beforeAll(() => { BORN = generateSettlementPipeline({ settType: 'town', terrain: 'plains', tradeRouteAccess: 'road', selectedStressesRandom: false }, null, { seed: 'names-stored-town', customContent: {} }); }, 300000);

/** Every string an element tree prints, function components called as the print's walk calls them. @param {any} node @returns {string} */
function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (typeof node.type === 'function') return textOf(node.type(node.props));
  return textOf(node.props?.children);
}

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['latin', false], [null, false]]);
const SIEGE = '2 institutions critically impaired by siege: Taverns (5-20), Druid Circle.';
const TENSION = 'The Druid Circle hoards grain while the Taverns (5-20) run dry.';
const HOUSES = [{ name: 'Taverns (5-20)', category: 'Economy' }, { name: 'Druid Circle', category: 'Religious' }];
/** A planted town, its stored sentences naming two houses. @param {string | null} culture */
const townOf = (culture) => ({
  ...(culture ? { config: { culture } } : {}),
  institutions: HOUSES,
  economicViability: { viable: true, issues: [{ title: 'Siege', severity: 'critical', description: SIEGE, institution: 'Druid Circle' }], warnings: [] },
});

describe('unit 4: a stored sentence\'s houses through the door\'s twin', () => {
  test.each(CASES)('the twin, in a town of culture %s, reads each held house through the door (%s)', (culture, door) => {
    const town = townOf(culture);
    const read = houseLabelsInTextShownIn(SIEGE, HOUSES, town);
    if (door) expect(read).toBe('2 institutions critically impaired by siege: ZZ Taverns (5-20), ZZ Druid Circle.');
    else expect(read).toBe(houseLabelsInText(SIEGE, HOUSES));
    // a word that only contains a label is not a house
    expect(houseLabelsInTextShownIn('The Druid Circles of old.', HOUSES, town)).toBe('The Druid Circles of old.');
    // the record keeps its bytes, and the siege list's matcher still finds its houses on the stored line
    expect(town.economicViability.issues[0].description).toBe(SIEGE);
    expect(impairedListMarked({ description: SIEGE }, town)).toEqual(impairedListMarked({ description: SIEGE }, townOf(null)));
  });

  test.each(CASES)('the print\'s Viability chapter, in a town of culture %s, reads the door (%s)', (culture, door) => {
    const vm = { viability: { verdict: 'viable', issues: [{ title: 'Siege', severity: 'critical', description: SIEGE, institution: 'Druid Circle' }], warnings: [] } };
    const text = textOf(ViabilityAssessment({ settlement: townOf(culture), narrativeMode: false, vm: /** @type {never} */ (vm), stateProse: null }));
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect(text.includes('ZZ Druid Circle')).toBe(door);
    expect(text.includes('ZZ Taverns')).toBe(door);
  });

  test.each(CASES)('the print\'s history tensions, in a town of culture %s, read the door (%s)', (culture, door) => {
    const vm = { history: { tensions: [{ title: 'Grain', description: TENSION, hooks: [] }], events: [] } };
    const text = textOf(HistoryFounding({ settlement: townOf(culture), narrativeMode: false, vm: /** @type {never} */ (vm), stateProse: null }));
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect(text.includes('ZZ Druid Circle')).toBe(door);
  });

  test.each(CASES)('the Foundry journal\'s tensions and issues, in a town of culture %s, read the door (%s)', (culture, door) => {
    const config = { ...(BORN.config || {}) };
    if (culture) config.culture = culture; else delete config.culture;
    const town = { ...BORN, config };
    const vm = buildViewModel({ settlement: town });
    // the born city's stored sentences, each with a held house planted in it, so the journal's two sites name one
    vm.power = { ...vm.power, tensions: [{ label: 'grain', description: TENSION }] };
    vm.viability = { ...vm.viability, issues: [{ title: 'Siege', severity: 'critical', description: SIEGE }] };
    const held = { ...town, institutions: [...(town.institutions || []), ...HOUSES] };
    const pages = buildJournalPages(/** @type {never} */ (vm), { variant: 'canon_dossier', settlement: /** @type {never} */ (held) });
    const md = pages.filter((p) => p.name === 'Power' || p.name === 'Viability Assessment').map((p) => String(p.markdown)).join('\n');
    expect(md).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect((md.match(/ZZ Druid Circle/g) || []).length).toBe(door ? 2 : 0);
  });

  test.each(CASES)('the Viability tab, in a town of culture %s, reads the door (%s)', (culture, door) => {
    const { container } = render(<ViabilityTab settlement={/** @type {never} */ (townOf(culture))} />);
    for (const b of [...container.querySelectorAll('[aria-expanded="false"]')]) fireEvent.click(b);
    const text = container.textContent || '';
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect(text.includes('ZZ Druid Circle')).toBe(door);
  });
});
