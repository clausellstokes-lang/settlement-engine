/** @vitest-environment jsdom */
/**
 * HOW SAFE THE STREETS ARE, AND EACH KIND OF CRIME, SAID IN PRINT AS ON THE PAGE (row 1508): the
 * printed chapter Defence carried one word for order and the bare names of the crimes. It prints the
 * page's paragraph first under "Crime and public order", and each kind of crime with the page's lines.
 *
 * AND WHAT THE MAKER HIDES STAYS HIDDEN: printed from a copy whose criminal architecture is hidden,
 * the chapter names no structure, kind of crime, criminal house or criminal power, and its
 * paragraph is the one the players' page prints, never the maker's. The chapter's reader is
 * src/pdf/lib/viewModelBodySlices.js (`defenseSlice`), reached here through `buildViewModel`.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { isVeiled, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { criminalHouseNameShown } from '../../src/domain/display/criminalHouseNameShown.js';
import { deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** @param {any} node @param {string[]} [out] @returns {string[]} */
const leaves = (node, out = []) => {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, out); return out; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), out);
  return leaves(node.props?.children, out);
};
const print = (/** @type {any} */ town) => leaves(DefenseSecurity({ settlement: town, vm: buildViewModel({ settlement: town }), stateProse: null }));
const cap = (/** @type {string} */ w) => w.charAt(0).toUpperCase() + w.slice(1);

const CORPUS = [
  ['city', 'east_asian', 'crime-name-east_asian-5'], ['metropolis', 'east_asian', 'crime-name-east_asian-0'], ['metropolis', 'germanic', 'crime-name-germanic-0'],
  ['metropolis', 'germanic', 'crime-name-germanic-2'], ['city', 'mesoamerican', 'crime-name-mesoamerican-3'], ['thorp', 'germanic', 'crime-print-thorp'], ['town', 'norse', 'crime-print-town'],
];
/** @type {Array<[string, any]>} */
let towns = [];
beforeAll(() => { towns = CORPUS.map(([settType, culture, seed]) => [seed, generateSettlementPipeline({ settType, culture }, null, { seed, customContent: {} })]); }, 180000);
afterEach(cleanup);

/** The page's paragraph on order and its kinds of crime. @param {any} town @param {any} props */
const page = (town, props) => {
  const { container } = render(<DefenseTab settlement={town} {...props} />);
  const order = [...container.querySelectorAll('.lk-defense-order .lk-entry__desc > p:not(.lk-i)')].map((p) => p.textContent || '');
  const group = [...container.querySelectorAll('.lk-defense-group')].find((g) => /^Kinds of crime/.test(g.textContent || ''));
  const kinds = [...(group?.querySelectorAll('.lk-entry') || [])].map((e) => ({ type: (e.querySelector('.lk-entry__name')?.textContent || '').trim(), text: [...e.querySelectorAll('p')].filter((p) => !p.querySelector('.lk-entry__name') && !p.classList.contains('lk-entry__lead')).map((p) => p.textContent).join(' ').trim() }));
  const text = container.textContent || '';
  cleanup();
  return { order, kinds, text };
};

describe('the print says what the page says of order and crime', () => {
  test('the paragraph on order first under its heading, and each kind of crime with its lines', () => {
    let lines = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ([seed, town]) => {
      const want = page(town, { publicDossier: false, playerView: false });
      const got = print(town);
      expect(want.order.length, `${seed}: the page prints one paragraph on order`).toBe(1);
      expect(got[got.indexOf('Crime and public order') + 1], seed).toBe(curlyMarks(want.order[0]));
      expect(want.kinds.length, seed).toBe(town.economicState.safetyProfile.crimeTypes.length);
      for (const kind of want.kinds) {
        const at = got.indexOf(curlyMarks(cap(kind.type)));
        expect(at, `${seed}: ${kind.type}`).toBeGreaterThan(0);
        if (kind.text) { lines += 1; expect(got[at + 1], `${seed}: ${kind.type}`).toBe(curlyMarks(kind.text)); }
      }
    }), 'the paragraph on order and each kind of crime print');
    expect(lines, 'the corpus prints lines under its crimes').toBeGreaterThan(8);
  });
});

describe('what the maker hides is not in the print', () => {
  /** A players' copy at rest: the criminal architecture is hidden by default. @param {any} town */
  const veiledOf = (town) => projectShareVeil(toPublicSafe(town), writeShareVeil({}, []));

  test('no structure, kind of crime, criminal house or criminal power; the paragraph is the players\' page\'s', () => {
    let hidden = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ([seed, town]) => {
      const veiled = veiledOf(town);
      expect(isVeiled(veiled, 'block:defense.criminalStructure'), seed).toBe(true);
      const open = print(town).join('\n');
      const shut = print(veiled).join('\n');
      expect(shut, `${seed}: the chapter is drawn`).toContain('Crime and public order');
      const sp = town.economicState.safetyProfile;
      const shownKinds = buildViewModel({ settlement: town }).defense.crimeKinds;
      const secrets = ['Criminal structure', 'Kinds of crime', 'Active criminal operations', 'Underworld',
        ...shownKinds.map((k) => k.said).filter(Boolean),
        ...sp.criminalInstitutions.map((n) => criminalHouseNameShown(n, town))].map(curlyMarks);
      for (const secret of secrets) {
        if (!open.includes(secret)) continue;
        hidden += 1;
        expect(shut, `${seed}: ${secret}`).not.toContain(secret); // anchored: the open print of the same town carries it, two lines up
      }
      const players = page(veiled, { publicDossier: true, playerView: true });
      for (const line of players.order) expect(shut, seed).toContain(curlyMarks(line));
    }), 'a veiled town prints no structure, kind, house or crime power');
    expect(hidden, 'the open prints carried what the shut ones hide').toBeGreaterThan(30);
  });

  test('a line the maker\'s page says of a hidden house is not said from a veiled copy', () => {
    // The Safe line names a foothold only a criminal house gives; on a copy that hides the house, the reader's twin prints.
    const [, town] = towns[2];
    const told = structuredClone(town);
    told.economicState.safetyProfile.safetyLabel = 'Very Safe';
    told.economicState.safetyProfile.safetyDesc = 'Visitors can walk anywhere at any hour, and there is little crime; the city watch sees to that.';
    const veiled = veiledOf(told);
    const makers = String(deriveSafetyLine(told, { audience: 'owner' }));
    const readers = String(deriveSafetyLine(veiled, { audience: 'reader' }));
    expect(makers).toMatch(/back rooms/);
    expect(readers).not.toBe(makers);
    expect(print(told)).toContain(curlyMarks(makers));
    expect(print(veiled)).toContain(curlyMarks(readers));
    expect(print(veiled).join('\n')).not.toContain('back rooms'); // anchored: the reader's twin is on this print, one line up
  });
});
