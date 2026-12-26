/**
 * @vitest-environment node
 *
 * printGuards.test.jsx: WHAT THE OLD PRINT'S TESTS HELD AND THE NEW LOOK LET GO (the reading of the print, 2026-12-26). The new look re-aimed
 * tests whose old expectations could not stand; eight things then changed without any test going red. Each case here was red on its mutant:
 * the bar turned round, the axis of years back to front, every tie given the first tie's people, the head without the name, dark paper, the list
 * of facts reversed, the raw words of the founding, the mark on every export.
 */
import { expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { HistoryFounding } from '../../src/pdf/sections/HistoryFounding.jsx';
import { Relationships } from '../../src/pdf/sections/Relationships.jsx';
import { tieKindShown } from '../../src/domain/relationships/cardTies.js';
import { SystemStateSnapshot } from '../../src/pdf/sections/SystemStateSnapshot.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { RunningHead } from '../../src/pdf/primitives/PageChrome.jsx';
import { FactColumns } from '../../src/pdf/primitives/Dense.jsx';
import { bodyWidth, palette, PAPER } from '../../src/pdf/theme.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { threatLabelPrinted } from '../../src/domain/display/threatAssessment.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { isTransit } from '../../src/domain/display/goodsMarksShown.js';
import { printedLines } from '../helpers/printedLines.js';

const town = generateSettlementPipeline({ settType: 'city', culture: 'germanic' }, null, { seed: 'print-guards', customContent: {} });
const vm = buildViewModel({ settlement: town });
const find = (n, is, out = []) => { if (n == null || typeof n !== 'object') return out; if (Array.isArray(n)) { n.forEach((c) => find(c, is, out)); return out; } if (is(n)) out.push(n); return find(typeof n.type === 'function' ? n.type(n.props || {}) : n.props?.children, is, out); };
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
test('every tie of the page is printed once, under its own kind, with its own two people', () => {
  const all = vm.relationships.internal; expect(new Set(all.map((r) => r.typeName)).size).toBeGreaterThan(1);
  const rows = find(Relationships({ settlement: town, vm }), (n) => n.type?.name === 'KindRow' && String(n.props.of).startsWith('ties-'));
  const head = (r) => printedLines(r.props.children)[0];
  expect(rows).toHaveLength(all.length);
  for (const t of all) expect(rows.filter((r) => r.props.kind === tieKindShown(t.typeName) && head(r).includes(t.npc1Name) && head(r).includes(t.npc2Name)).length, t.typeName).toBeGreaterThan(0);
  expect(new Set(rows.filter((r) => r.props.k === 0).map((r) => printedLines(r)[0]))).toEqual(new Set(all.map((t) => tieKindShown(t.typeName))));
});
test('the bar of a threat is as long as the threat\'s own score', () => {
  const rows = find(DefenseSecurity({ settlement: town, vm }), (n) => typeof n.key === 'string' && n.key.startsWith('rd-'));
  expect(rows.length).toBeGreaterThan(3);
  const score = new Map(vm.defense.threatReadiness.map((r) => [threatLabelPrinted(r.label), r.score]));
  for (const row of rows) expect(find(row, (n) => n.type?.name === 'Ruler').map((n) => n.props.value), printedLines(row)[0]).toEqual([score.get(printedLines(row)[0])]);
});
test('the strokes of the years stand from the founding to today', () => {
  const W = bodyWidth('A4'); const { age, events } = vm.history;
  const strokes = find(HistoryFounding({ settlement: town, vm }), (n) => n.type === 'LINE' && n.props.y2 === 6).map((n) => n.props.x1);
  expect(strokes.length).toBeGreaterThan(1);
  expect(strokes).toEqual(events.map((e) => e.yearsAgo).sort((a, b) => b - a).map((y) => Math.max(0, Math.min(1, (age - y) / age)) * W));
});
test('a founding stored with its verb is said without it', () => {
  const s = { ...town, history: { ...town.history, founding: { reason: 'was founded as a coastal trading port' } } };
  expect(printedLines(HistoryFounding({ settlement: s, vm: buildViewModel({ settlement: s }) }))).toContain('Founded as a coastal trading port.');
});
test('the paper is light enough for the faintest ink', () => { const [a, b] = [lum(PAPER), lum(palette.muted)]; expect((a + 0.05) / (b + 0.05)).toBeGreaterThan(4.5); });
test('two columns of facts keep the order they are handed', () => {
  const [node] = find(SystemStateSnapshot({ settlement: town, vm, systemState: deriveSystemState(town) }), (n) => n.type === FactColumns);
  expect(printedLines(node).filter((l) => l.endsWith(':'))).toEqual(node.props.rows.filter((r) => r?.value).map((r) => `${r.label}:`));
});
test('the head of a sheet names the settlement, and from the second sheet the page', () => {
  const [line] = find(RunningHead({ name: 'Ashford', title: 'Overview' }), (n) => n.type === 'TEXT' && n.props.render);
  expect([1, 2].map((subPageNumber) => line.props.render({ subPageNumber }))).toEqual(['Ashford', 'Ashford · Overview, continued']);
});
test('the exports that only pass through bear their mark, and no other', () => {
  const [node] = find(EconomicsTrade({ settlement: town, vm }), (n) => n.type?.name === 'GoodsList' && n.props.title === 'Exports');
  expect(node.props.items.length).toBeGreaterThan(1);
  expect(printedLines(node).filter((l) => / †$/.test(l)).length).toBe(node.props.items.filter(isTransit).length);
});
test('a variant without the page NPCs names the people of a tie and not what each of them is', () => {
  const beside = (variant) => {
    const [page] = find(SettlementPDF({ settlement: town, variant, phase: 'canon' }), (n) => n.type === Relationships);
    const text = printedLines(page).join('\n');
    expect(text, variant).toContain(vm.relationships.internal[0].npc1Name);
    return vm.npcs.sorted.filter((n) => n.title && text.includes(`${n.name}, ${n.title}`)).length;
  };
  expect(beside('canon_dossier')).toBeGreaterThan(3);
  expect(beside('campaign_state')).toBe(0);
});
