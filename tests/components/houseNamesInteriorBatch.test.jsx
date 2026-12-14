/**
 * houseNamesInteriorBatch.test.jsx - NAMES BUILD 3, unit 2 (CN-4), batch `src/components/interior`: THE INTERIOR'S
 * HEADING NAMES ITS HOUSE THROUGH THE DOOR, handed the settlement the view is handed and nothing else (the chair's N-8
 * point 4 (a) and (b); N-16 point 4 (a)).
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. The interior's builder is stubbed (no plan drawn), so the heading alone is read.
 *
 * REDS WHEN: in a town of the five or a blend the heading names the house by the seam's label and not the door's; or a
 * town of the six, or a record that names no culture, prints a door cell there.
 */
import { describe, expect, test, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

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
vi.mock('../../src/domain/interior/index.js', () => ({
  buildInteriorModel: () => ({ meta: { kind: 'faith' } }),
  buildInteriorSvg: () => null,
  applyInteriorEdits: (m) => m,
  hasDrawableInterior: () => false,
}));

const { default: InteriorView } = await import('../../src/components/interior/InteriorView.jsx');

const CASES = /** @type {const} */ ([['south_asian', true], ['east_asian', true], ['mixed', true], ['germanic', false], ['latin', false], [null, false]]);

describe('unit 2, batch src/components/interior: the interior names its house through the door', () => {
  test.each(CASES)('the heading (culture %s, door %s)', (culture, door) => {
    const settlement = { name: 'Ashford', tier: 'town', ...(culture ? { config: { culture } } : {}) };
    const html = renderToStaticMarkup(<InteriorView institution={{ name: 'Parish church' }} settlement={settlement} />);
    expect(html).toMatch(door ? /ZZ Parish church/ : /House of worship/);
    // anchored: the line above proves the same markup prints the house's name, so the collection is the live print
    if (!door) expect(html).not.toMatch(/ZZ/);
  });
});
