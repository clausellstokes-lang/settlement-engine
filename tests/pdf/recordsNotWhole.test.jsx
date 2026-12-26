/**
 * recordsNotWhole.test.jsx: A RECORD THAT IS NOT WHOLE IS PRINTED ALL THE SAME (the reading of the print, 2026-12-26).
 *
 * The oldest saves hold the prosperity as `{ tier }`, an imported copy of a shared settlement has people without a title, and an imported file may hold
 * a number for a name. Each was met in a run over the fixtures: the first two ended or spoiled the whole file, the third threw in the head of a sheet.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { openSettlement } from '../../src/domain/openSettlement.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { RunningHead } from '../../src/pdf/primitives/PageChrome.jsx';

const saves = JSON.parse(readFileSync('tests/fixtures/legacy-saves/april-2026-v1.json', 'utf8'));
const settlementsIn = (/** @type {any} */ o) => (!o || typeof o !== 'object' ? [] : Array.isArray(o.npcs) && o.economicState ? [o] : Object.values(o).flatMap(settlementsIn));

describe('a record that is not whole', () => {
  test('the oldest saves are read, with the word for their prosperity', () => {
    const old = settlementsIn(saves);
    expect(old.length).toBeGreaterThan(1);
    for (const s of old) {
      expect(typeof s.economicState.prosperity).toBe('object');
      const vm = buildViewModel({ settlement: openSettlement(s) });
      const words = (function under(/** @type {any} */ o) { return !o || typeof o !== 'object' ? [] : Object.entries(o).flatMap(([k, v]) => [...(k === 'prosperity' && v ? [v] : []), ...(k === 'economicState' ? [] : under(v))]); }(vm));
      expect(new Set(words), 'the cover, the Overview and Economics').toEqual(new Set([s.economicState.prosperity.tier]));
      expect(words.length).toBeGreaterThan(1);
    }
  });

  test('a person without a title or a role has none, and never the row of how they come across', () => {
    const settlement = openSettlement({ name: 'Here', tier: 'village', npcs: [{ id: 'a', name: 'Ada', presentation: { impression: 'Tall.', behaviour: 'Asks what you want.' } }] });
    const { sorted } = buildViewModel({ settlement }).npcs;
    expect(sorted.map((/** @type {any} */ n) => [n.name, n.title])).toEqual([['Ada', null]]);
  });

  test('a number for a name stands in the head of a sheet as it is', () => {
    /** @type {Array<(at: { subPageNumber: number }) => string>} */ const lines = [];
    (function walk(/** @type {any} */ el) { if (Array.isArray(el)) el.forEach(walk); else if (el?.props) { if (el.props.render) lines.push(el.props.render); walk(el.props.children); } }(RunningHead({ name: /** @type {any} */ (42), title: 'Overview', tab: 'Summary', tabs: ['Summary'] })));
    expect(lines.flatMap((line) => [1, 2].map((subPageNumber) => line({ subPageNumber })))).toEqual(['42', '42 · Overview, continued']);
  });
});
