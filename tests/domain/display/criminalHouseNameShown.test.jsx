/** @vitest-environment jsdom */
/**
 * ONE HOUSE, ONE NAME (row 1452): a printed city called one house "Pleasure quarter" on its
 * Institutions page and "Red Light District" on its Defence page. The Defence page and the printed
 * Defence chapter now list each criminal house under the name the Institutions chapter prints;
 * the stored words stay as they are.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DefenseTab } from '../../../src/components/new/tabs/DefenseTab.jsx';
import { DefenseSecurity } from '../../../src/pdf/sections/DefenseSecurity.jsx';
import { Institutions } from '../../../src/pdf/sections/Institutions.jsx';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { criminalHouseNameShown } from '../../../src/domain/display/criminalHouseNameShown.js';
import { curlyMarks } from '../../../src/domain/display/curlyMarks.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TOWNS = [
  ['east_asian', 'metropolis', 'crime-name-east_asian-6', 'Pleasure quarter'],
  ['germanic', 'metropolis', 'crime-name-germanic-0', 'Brothel quarter'],
];
/** @param {any} node @param {string[]} [out] @returns {string[]} */
const leaves = (node, out = []) => {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, out); return out; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), out);
  return leaves(node.props?.children, out);
};
const born = new Map();
beforeAll(() => {
  for (const [culture, settType, seed] of TOWNS) born.set(seed, generateSettlementPipeline({ settType, culture }, null, { seed, customContent: {} }));
}, 120000);
afterEach(cleanup);

describe('a listed criminal house prints the name of its house', () => {
  test('the page and the print, in two cultures', () => {
    expectNoSeedFailures(collectSeedFailures(TOWNS, ([, , seed, name]) => {
      const town = born.get(seed);
      const listed = town.economicState.safetyProfile.criminalInstitutions;
      expect(listed, `${seed}: the stored words stay`).toContain('Red Light District');
      const vm = buildViewModel({ settlement: town });
      const houses = leaves(Institutions({ settlement: town, vm })).map(curlyMarks);
      expect(houses, `${seed}: the house's own card`).toContain(name);

      const { container } = render(<DefenseTab settlement={town} publicDossier={false} playerView={false} />);
      const onPage = [...container.querySelectorAll('.lk-defense-op .lk-entry__name')].map((e) => (e.textContent || '').trim());
      const inPrint = leaves(DefenseSecurity({ settlement: town, vm }));
      expect(onPage.length, seed).toBe(listed.length);
      expect(onPage, seed).toContain(name);
      expect(onPage, seed).not.toContain('Red Light District'); // anchored: the house's own name is on the list, one line up
      expect(inPrint, seed).toContain(name);
      expect(inPrint, seed).not.toContain('Red Light District'); // anchored: the house's own name is on the list, one line up
      for (const house of onPage) {
        expect(houses, `${seed}: ${house} is no name its own card prints`).toContain(curlyMarks(house));
        expect(inPrint, `${seed}: the print names ${house} another way`).toContain(curlyMarks(house));
      }
      cleanup();
    }), 'each town prints the name of its criminal house');
  }, 120000);
});

describe('criminalHouseNameShown', () => {
  test('a renamed house by its new name, rival gangs by their house, a house not on the roster by its listed name', () => {
    const town = { config: { culture: 'east_asian' }, institutions: [
      { name: 'The Velvet Row', catalogId: born.get(TOWNS[0][2]).institutions.find((h) => h.name === 'Red light district').catalogId },
      { name: 'Multiple criminal factions' },
    ] };
    expect(town.institutions[0].catalogId, 'the born house carries its catalogue id').toBeTruthy();
    expect(criminalHouseNameShown('Red Light District', town)).toBe('The Velvet Row');
    expect(criminalHouseNameShown('Rival Gangs', town)).toBe('Rival gangs');
    expect(criminalHouseNameShown('Black Market', town)).toBe('Black Market');
    expect(criminalHouseNameShown(null, null)).toBe('');
  });
});
