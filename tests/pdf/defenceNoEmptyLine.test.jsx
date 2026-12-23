/**
 * NO EMPTY LINE IN THE DEFENCE CHAPTER (SAMPLE CURES S7, 2026-12-23): where a threat, the criminal structure or a supporting
 * capability has no sentence of its own, no line is laid under it; where it has one, the line prints.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';

/** The text of each printed line, the hook-free components run; a line with a render of its own (a page number) is not one. */
function linesOf(node, out = []) {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const child of node) linesOf(child, out); return out; }
  if (typeof node.type === 'function') return linesOf(node.type(node.props || {}), out);
  if (node.type === 'TEXT' && node.props?.render === undefined) out.push(wordsOf(node.props?.children));
  return linesOf(node.props?.children, out);
}
const wordsOf = (node) => (node == null || typeof node === 'boolean' ? '' : typeof node !== 'object' ? String(node)
  : Array.isArray(node) ? node.map(wordsOf).join('') : wordsOf(typeof node.type === 'function' ? node.type(node.props || {}) : node.props?.children));

let settlement;
const print = (defense) => {
  const vm = buildViewModel({ settlement });
  return linesOf(DefenseSecurity({ settlement, narrativeMode: false, stateProse: null, vm: { ...vm, defense: { ...vm.defense, ...defense } } }));
};
const row = { label: 'Raiders', score: 40, status: 'WEAK', assess: 'Raiders would find the gate open.' };
const wards = { label: 'Arcane Support', status: 'Strong', score: 80, note: 'Wards stand over the gate.' };
const gang = { label: 'Organized', note: 'One gang takes a share of every trade.' };
beforeAll(() => { settlement = generateSettlementPipeline({ settType: 'town', culture: 'germanic' }, null, { seed: 'no-empty-line', customContent: {} }); });

describe('the defence chapter of the print', () => {
  test('a threat and a criminal structure with their sentences print them', () => {
    const lines = print({ threatReadiness: [row], criminalStructure: gang, supportingCapabilities: [wards] });
    expect(lines).toContain(row.assess);
    expect(lines).toContain(wards.note);
    expect(lines).toContain(gang.note);
    expect(lines.filter((line) => !line.trim())).toEqual([]);
  });

  test.each([['none', undefined], ['null', null], ['an empty one', '']])('without a sentence (%s) no line is laid', (_word, none) => {
    const threat = print({ threatReadiness: [{ ...row, assess: none }], criminalStructure: gang });
    expect(threat.some((line) => /raider/i.test(line))).toBe(true);
    expect(threat.filter((line) => !line.trim())).toEqual([]);
    const crime = print({ threatReadiness: [row], criminalStructure: { ...gang, note: none } });
    expect(crime.some((line) => line.startsWith('Criminal structure'))).toBe(true);
    expect(crime.filter((line) => !line.trim())).toEqual([]);
    const help = print({ threatReadiness: [row], criminalStructure: gang, supportingCapabilities: [{ ...wards, note: none }] });
    expect(help.some((line) => /arcane/i.test(line))).toBe(true);
    expect(help.filter((line) => !line.trim())).toEqual([]);
    const rated = print({ threatReadiness: [row], criminalStructure: gang, supportingCapabilities: [{ ...wards, status: none }] }); // the band beside it stands alone
    expect(rated.some((line) => /arcane/i.test(line))).toBe(true);
    expect(rated.filter((line) => !line.trim())).toEqual([]);
  });
});
