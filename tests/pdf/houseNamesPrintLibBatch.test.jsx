/**
 * houseNamesPrintLibBatch.test.jsx - NAMES BUILD 6, unit 2 (CN-4), batch `src/pdf/lib`: THE PRINT'S DEFENCE HEADLINE (the
 * wall and the force it names), ITS INSTITUTIONS HEADLINE (a small place's houses), A RESOURCE ROW'S "NEEDS" AND THE
 * INSTITUTION CARD'S TITLE READ THE DOOR on each house's STORED name, handed the print's record and nothing else (the
 * chair's N-8 point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A house whose display name differs from its stored name ("Parish churches (2-5)",
 * shown "Houses of worship (2-5)") must print the cell of its STORED name: the institutions headline and the card's title
 * read a slice that carries the display name, so a door read on that name finds the wrong row (NAMES BUILD 6's find).
 * A town of the six and a record that names no culture print no "ZZ " at all.
 *
 * REDS WHEN: a site above, in a town of the five or a blend, prints the seam's name, or a door cell of the DISPLAY name,
 * and not the door's cell of the stored name; or a town of the six, or a record of no culture, prints a door cell there.
 */
import { describe, expect, test, vi } from 'vitest';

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
// The houses an unexploited resource still needs, planted (the tab's own reader is tested where it lives).
vi.mock('../../src/domain/display/validationOnPage.js', async (importOriginal) => ({
  ...(await importOriginal()),
  housesStillNeeded: () => ['Druid Circle'],
}));

const { defenseHeadline, servicesHeadline } = await import('../../src/pdf/lib/headlines.js');
const { servicesSlice, resourcesSlice } = await import('../../src/pdf/lib/viewModelBodySlices.js');
const { Institutions } = await import('../../src/pdf/sections/Institutions.jsx');

/** Every string an element tree prints, function components called as the print's walk calls them. @param {any} node @returns {string} */
function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (typeof node.type === 'function') return textOf(node.type(node.props));
  return textOf(node.props?.children);
}

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['latin', false], [null, false]]);
/** @param {string | null} culture */
const townOf = (culture) => ({
  ...(culture ? { config: { culture } } : {}),
  institutions: [{ name: 'Parish churches (2-5)', category: 'Religious' }, { name: 'Druid Circle', category: 'Religious' }],
});

describe('unit 2, src/pdf/lib: a house\'s name through the door, on its stored name, in the print', () => {
  test.each(CASES)('the defence headline\'s wall and force, in a town of culture %s, read the door (%s)', (culture, door) => {
    const def = { readiness: { label: 'Lightly defended' }, scoreAvg: 3, institutions: { walls: ['Palisade'], watch: ['Town watch'] } };
    const line = String(defenseHeadline(/** @type {never} */ (def), null, townOf(culture)));
    expect(line).toMatch(/palisade/i);
    expect(line.includes('ZZ Palisade')).toBe(door);
    expect(line.includes('ZZ Town watch')).toBe(door);
  });

  test.each(CASES)('the institutions headline, in a town of culture %s, names each house by its stored name\'s cell (%s)', (culture, door) => {
    const town = townOf(culture);
    const line = String(servicesHeadline(/** @type {never} */ (servicesSlice(town)), town));
    expect(line.includes('ZZ Parish churches')).toBe(door);
    expect(line.includes('ZZ Druid Circle')).toBe(door);
    // anchored: the lines above read the same headline for the door's forms, so the collection is the live print
    expect(line).not.toContain('ZZ Houses of worship');
  });

  test.each(CASES)('a resource row\'s "Needs", in a town of culture %s, names the house through the door (%s)', (culture, door) => {
    const town = { ...townOf(culture), resourceAnalysis: { exploitation: { unexploited: [{ rawResource: 'timber', processingInstitutions: ['Druid Circle'], finalProducts: ['planks'] }] } } };
    const rows = resourcesSlice(town).chainRows || [];
    const text = JSON.stringify(rows);
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Needs: Druid circle'); // the plain name in sentence case
    expect(text.includes('ZZ Druid Circle')).toBe(door);
  });

  test.each(CASES)('the institution card\'s title, in a town of culture %s, reads the door on the stored name (%s)', (culture, door) => {
    const town = townOf(culture);
    const text = textOf(Institutions({ settlement: town, narrativeMode: false, vm: /** @type {never} */ ({ services: servicesSlice(town), entityIndex: null }) }));
    expect(text.includes('ZZ Parish churches (2-5)')).toBe(door);
    // anchored: the line above reads the same text for the door's form, so the collection is the live print
    expect(text).not.toContain('ZZ Houses of worship');
  });
});
