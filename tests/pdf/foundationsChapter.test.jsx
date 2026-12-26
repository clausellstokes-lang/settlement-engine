/** @vitest-environment jsdom */
/**
 * THE PRINTED CHAPTER FOUNDATIONS IS THE PAGE'S FOUNDATIONS (row 1501). The chapter "Current state"
 * printed four scores with hints, drivers and risks that stand on no page of the site. It prints
 * the page's foundations instead: the same rows, in the same words, in the same order, for a draft
 * and a canon settlement alike, with or without a stored system state.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import { SystemStateSnapshot } from '../../src/pdf/sections/SystemStateSnapshot.jsx';
import { FactColumns } from '../../src/pdf/primitives/Dense.jsx';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** @param {any} node @returns {string} */
const text = (node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(text).join('');
  if (typeof node.type === 'function') return text(node.type(node.props));
  return text(node.props?.children);
};
/** Each row's text, in print order: the facts handed to the page's columns (2026-12-26). @param {any} node @param {string[]} [out] @returns {string[]} */
const rowsOf = (node, out = []) => {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const n of node) rowsOf(n, out); return out; }
  if (node.type === FactColumns) {
    const printed = text(node);
    for (const { label, value } of node.props.rows) { expect(printed, 'every fact handed over is printed').toContain(`${label}:${value}`); if (label !== 'Reliance on magic') out.push(`${label}: ${value}`); } // the reliance is the page's note, read below
    return out;
  }
  if (typeof node.type === 'function') return rowsOf(node.type(node.props), out);
  return rowsOf(node.props?.children, out);
};
const TOWNS = [['thorp', 'found-1', {}], ['town', 'found-2', {}], ['city', 'found-3', {}], ['town', 'found-siege', { selectedStresses: ['under_siege'], selectedStressesRandom: false }], ['village', 'found-nomagic', { magicExists: false }]];
/** @type {Array<[string, any]>} */
let born = [];
beforeAll(() => { born = TOWNS.map(([settType, seed, more]) => [seed, generateSettlementPipeline({ settType, ...more }, null, { seed, customContent: {} })]); }, 120000);
afterEach(cleanup);

/** The page's rows and the two notes under them. @param {any} town */
const page = (town) => {
  const { container } = render(<SubstrateTab settlement={town} />);
  const rows = [...container.querySelectorAll('[data-substrate-row]')].map((r) => curlyMarks([...r.children].map((c) => c.textContent).join(' ')));
  const notes = [...container.querySelectorAll('.lk-foundations-note')].map((n) => curlyMarks((n.textContent || '').trim()));
  cleanup();
  return { rows, notes };
};

describe('the printed Foundations', () => {
  test('every row and note of the page, in its words and its order', () => {
    expectNoSeedFailures(collectSeedFailures(born, ([seed, town]) => {
      const want = page(town);
      expect(want.rows.length, seed).toBeGreaterThan(12);
      const chapter = SystemStateSnapshot({ settlement: town, vm: buildViewModel({ settlement: town, systemState: deriveSystemState(town) }) });
      expect(rowsOf(chapter), seed).toEqual(want.rows);
      const all = text(chapter);
      expect(all).toContain('Foundations');
      expect(all).toContain('What is holding, what is strained');
      for (const note of want.notes) expect(all, seed).toContain(note.replace(/^(Reliance on magic): /, '$1:'));
      // anchored: the chapter's own title and rows stand on this render
      for (const gone of ['Current state', 'Four dimensions', 'Resilience', 'Volatility', 'External Threat', 'Resource Pressure', 'plot fuel', 'DRIVERS', 'RISKS']) expect(all, `${seed}: ${gone}`).not.toContain(gone);
    }), 'every row and note of the page prints in its order');
  });

  test('a siege is said by its own name, and a town where no magic works has no row for it', () => {
    expect(rowsOf(SystemStateSnapshot({ settlement: born[3][1], vm: buildViewModel({ settlement: born[3][1] }) })).find((r) => r.startsWith('Trade connectivity: '))).toMatch(/siege/i);
    const plain = rowsOf(SystemStateSnapshot({ settlement: born[4][1], vm: buildViewModel({ settlement: born[4][1] }) }));
    expect(plain.length).toBeGreaterThan(12);
    expect(plain.some((r) => r.startsWith('Magical stability'))).toBe(false);
  });

  test('a settlement with no stored system state prints the same chapter; one with nothing to read says so', () => {
    const [, town] = born[1];
    const bare = rowsOf(SystemStateSnapshot({ settlement: town, vm: buildViewModel({ settlement: town }) }));
    expect(bare).toEqual(page(town).rows);
    expect(text(SystemStateSnapshot({ settlement: null, vm: { active: null } }))).toContain('have not been assessed');
  });

  test('a new settlement\'s dossier, a draft and a canon one, carries the chapter', () => {
    const [, town] = born[1];
    for (const phase of ['draft', 'canon']) {
      const doc = text(SettlementPDF({ settlement: town, systemState: deriveSystemState(town), phase }));
      expect(doc, phase).toContain('What is holding, what is strained');
      expect(doc, phase).toContain(page(town).rows[0].replace(': ', ':'));
    }
  });
});
