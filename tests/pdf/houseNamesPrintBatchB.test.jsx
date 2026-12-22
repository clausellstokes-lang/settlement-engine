/**
 * houseNamesPrintBatchB.test.jsx - NAMES BUILD 6, unit 2 (CN-4), batch `src/pdf/sections` (b): THE PRINT'S DEFENCE CHAPTER
 * (a force's house, a criminal operation's house) AND THE SERVICES CHAPTER'S PILL (a service with no name of its own
 * prints its house) READ THE DOOR, each handed the print's record and nothing else (the chair's N-8 point 4 (a) and (b);
 * N-16 point 4 (a)). And THREE FILES THAT ALREADY READ THE DOOR, held here so their rows leave the scan on proof: the
 * institutions chapter's card title, a notable NPC's house, a supply chain's node.
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend, so a site that reads the door prints "ZZ " in a town of the five or a blend, and a site
 * that prints the seam alone does not. A town of the six and a record that names no culture print no "ZZ " at all.
 *
 * REDS WHEN: a site above, in a town of the five or a blend, prints the seam's name and not the door's; or a town of the
 * six, or a record that names no culture, prints a door cell there.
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
// The Services chapter's rows, planted: one service with no name of its own, so its pill prints its house.
vi.mock('../../src/domain/display/townOffers.js', async (importOriginal) => ({
  ...(await importOriginal()),
  servicesShownOf: () => ({ healing: [{ institution: 'Druid Circle' }] }),
}));

const { DefenseSecurity } = await import('../../src/pdf/sections/DefenseSecurity.jsx');
const { Services } = await import('../../src/pdf/sections/Services.jsx');
const { SupplyChainFlow } = await import('../../src/pdf/sections/SupplyChainFlow.jsx');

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
  institutions: [{ name: 'Town watch', category: 'Defense' }, { name: 'Thieves guild', category: 'Criminal' }, { name: 'Druid Circle', category: 'Religious' }],
});
const DEFENSE_VM = {
  identity: {},
  defense: {
    threatReadiness: [],
    armedForces: { standing: [{ name: 'Town watch' }] },
    criminalOps: [{ name: 'Thieves guild' }],
  },
};

describe('unit 2, src/pdf/sections (b): a house\'s name through the door, in the print', () => {
  test.each(CASES)('the defence chapter\'s force and criminal operation, in a town of culture %s, read the door (%s)', (culture, door) => {
    const text = textOf(DefenseSecurity({ settlement: townOf(culture), narrativeMode: false, vm: /** @type {never} */ (DEFENSE_VM), stateProse: null }));
    expect(text).toContain('Town watch');
    expect(text).toContain('Thieves guild');
    expect(text.includes('ZZ Town watch')).toBe(door);
    expect(text.includes('ZZ Thieves guild')).toBe(door);
  });

  test.each(CASES)('the Services chapter\'s pill for a service with no name, in a town of culture %s, names its house through the door (%s)', (culture, door) => {
    const text = textOf(Services({ settlement: townOf(culture), narrativeMode: false, vm: /** @type {never} */ ({ services: { tier: 'town' } }), stateProse: null }));
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect(text.includes('ZZ Druid Circle')).toBe(door);
  });

  test.each(CASES)('ALREADY THROUGH THE DOOR: a supply chain\'s node, handed its town, in a town of culture %s (%s)', (culture, door) => {
    const town = { ...townOf(culture), institutions: [{ name: 'Mill', category: 'Industry' }] };
    const chain = { chainId: 'grain', name: 'Grain', status: 'running', processingInstitutions: ['Mill'], outputs: [] };
    const text = textOf(SupplyChainFlow({ chains: [chain], instNames: ['Mill'], tier: 'town', town }));
    expect(text).toContain('Mill');
    expect(text.includes('ZZ Mill')).toBe(door);
  });
});
