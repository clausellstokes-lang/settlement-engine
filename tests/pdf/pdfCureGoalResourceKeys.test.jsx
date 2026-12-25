/** @vitest-environment jsdom */
/**
 * pdfCureGoalResourceKeys.test.jsx — PDF-CURE AR-25a (the fifteenth chair's ruling, 2026-12-04): A PERSON'S STORED GOAL
 * PRINTS NO RAW RESOURCE KEY. Palaiopetra (ACCEPT A w1-town-5) printed, in chapter 09's MOTIVATION row, "Win those who
 * govern here over to bringing mountain_timber in for the work at the docks.": the goal is written at birth by
 * `generators/people/goals.js :: resourceFill`, which lower-cases a need's raw key. The birth is not moved this release;
 * the cure is at the read (`domain/display/resourceKeysInLine.js`): a token that is EXACTLY a key of the resource label
 * table (`resourceDisplayName.js :: RESOURCE_DISPLAY_LABELS`) prints as its label, in the goal's own case for goods (lower,
 * as `resourceFill` writes them); any other token is left alone. Applied where the PDF prints the motivation (the major
 * and the compact cards) and where the Foundry journal prints it ("## Wants").
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { NotableNPCs } from '../../src/pdf/sections/NotableNPCs.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { RESOURCE_DISPLAY_LABELS, resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { resourceKeysInLine } from '../../src/domain/display/resourceKeysInLine.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });

/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
const KEY = /\b[a-z]+(?:_[a-z]+)+\b/g;
const known = (t) => Object.prototype.hasOwnProperty.call(RESOURCE_DISPLAY_LABELS, t);

describe('AR-25a: the reader', () => {
  test('every key of the label table, inside a line, prints as its label in lower case; the rest of the line is untouched', () => {
    for (const key of Object.keys(RESOURCE_DISPLAY_LABELS)) {
      const label = resourceDisplayName(key); // the name every page prints
      expect(resourceKeysInLine(`Win them over to bringing ${key} in for the work.`)).toBe(`Win them over to bringing ${label.toLowerCase()} in for the work.`);
    }
  });
  test('a token the table does not know is left alone (never a guess, never a de-underscore)', () => {
    for (const line of ['A trade in salted_eels and fresh_rope.', 'under_siege', 'mountain_timbers', 'Xmountain_timber', 'MOUNTAIN_TIMBER']) {
      expect(resourceKeysInLine(line)).toBe(line);
    }
    expect(resourceKeysInLine(null)).toBe(null);
    expect(resourceKeysInLine('')).toBe('');
  });
});

describe('AR-25a: a person\'s motivation, on the PDF and in the Foundry journal', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Golemiposad (pdfcure-town-249): the stored goal holds the key; no printed surface does', () => {
    // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): nobody at Palaiopetra (ACCEPT A w1-town-5) wants a raw good brought in now;
    // pdfcure-town-249 is the lowest pdfcure-town whose one such goal names a key of the table
    // RE-CAST 2026-12-25: a goal is written with the good's name since the trade lists hold names (b04432ed7a): none of pdfcure-town-0..853 stores a key. The case is a town saved
    // before: today's birth of the same town, its master carpenter's goal as the record held it.
    const born = birth('pdfcure-town-249', 'town');
    expect(born.npcs.flatMap((n) => [...String(n?.goal?.long || '').matchAll(KEY)].filter((m) => known(m[0]))), 'a birth stores no key').toEqual([]);
    const carpenter = born.npcs.find((n) => n.role === 'the master carpenter');
    const town = { ...born, npcs: born.npcs.map((n) => (n === carpenter ? { ...n, goal: { ...n.goal, long: 'Open a lasting way to bring mountain_timber in for the work at the carpenters.' } } : n)) };
    const stored = (town.npcs || []).map((n) => n?.goal?.long || '').filter((g) => [...g.matchAll(KEY)].some((m) => known(m[0])));
    expect(stored).toEqual(['Open a lasting way to bring mountain_timber in for the work at the carpenters.']);
    const vm = buildViewModel({ settlement: town, dmView: true });
    const pdf = leaves(NotableNPCs({ settlement: town, narrativeMode: false, vm })).join('\n');
    // The journal prints its three first people's wants (`journalPages.js :: notableNpcs`); the bearer of the goal need
    // not be among the three, so the journal's arm reads the same town with them first.
    const first = { ...town, npcs: town.npcs.map((n) => (/mountain_timber/.test(n?.goal?.long || '') ? { ...n, memberships: town.powerStructure.factions.map((f) => ({ power: f.faction, rank: 1 })) } : n)) };
    const journal = buildJournalPages(buildViewModel({ settlement: first, dmView: true }), { settlement: first }).map((p) => p.markdown).join('\n');
    for (const [where, text] of [['pdf', pdf], ['journal', journal]]) {
      expect([...text.matchAll(KEY)].map((m) => m[0]).filter(known), where).toEqual([]);
      expect(text, where).toContain('Open a lasting way to bring mountain timber in for the work at the carpenters.');
    }
  });
});
