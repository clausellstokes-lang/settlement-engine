/** @vitest-environment node */
/**
 * LISTS 3, parts 31 and 32: the printed dossier and the Foundry journal read in the order of the settlement's page. The kinds of
 * service, the groups of houses, the five threats and the groups of arms A to Z as printed; the hooks numbered in the order printed.
 */
import { describe, expect, test } from 'vitest';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { plotHookPlace, plotHookPrintGroups } from '../../src/pdf/lib/plotHookIndex.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';

/** The leaves of an element tree, in the order printed. */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** The given words in the order the leaves print them, each at its first place. */
const printed = (node, words) => { const all = leaves(node); return [...words].filter((w) => all.includes(w)).sort((a, b) => all.indexOf(a) - all.indexOf(b)); };

const svc = (name) => ({ name });
const TOWN = {
  name: 'Aldermoor', tier: 'town', population: 1200, config: {},
  institutions: [
    { name: 'Wainwright', category: 'Crafts' }, { name: 'Town gates', category: 'Defense' }, { name: 'Blacksmith', category: 'Crafts' }, { name: 'Weekly market', category: 'Economy' },
  ],
  availableServices: { transport: [svc('Wagon hire')], food: [svc('Stew'), svc('Bread')], legal: [svc('Notary')], healing: [svc('Herbs')], magic: [svc('Scrying')] },
};
const vm = buildViewModel({ settlement: TOWN });
const props = { settlement: TOWN, narrativeMode: false, vm, stateProse: null };

describe('the print and the journal in the order of the page', () => {
  test('Services: the kinds A to Z by the word printed, the services A to Z in each', () => {
    const kinds = ['Civic and financial', 'Food and drink', 'Healing and faith', 'Magical services', 'Transport'];
    // row 1527: each kind's count stands in brackets after its name
    const heads = leaves(Services(props)).filter((l) => / \(\d+\)$/.test(l));
    expect(heads).toEqual(kinds.map((k) => (k === 'Food and drink' ? `${k} (2)` : `${k} (1)`)));
    expect(printed(Services(props), ['Stew', 'Bread'])).toEqual(['Bread', 'Stew']);
  });

  test('Defence: the five threats A to Z, in the words of the page', () => {
    const threats = ['Beasts and monsters', 'Disasters and famine', 'Economic survival', 'Internal security', 'Invasion and war'];
    expect(printed(DefenseSecurity(props), threats)).toEqual(threats);
  });

  test('the hooks: pages A to Z, sources A to Z, and the number is the place in the list printed', () => {
    const all = [
      { hook: 'A debt is called in.', category: 'npc', sourceName: 'Wren Sallow' },
      { hook: 'The old wall is failing.', category: 'tension', sourceName: 'The old wall' },
      { hook: 'A letter arrives.', category: 'npc', sourceName: 'Aldous Fenn' },
    ];
    expect(plotHookPrintGroups(all).map((g) => [g.page.label, g.list.map((h) => h.hook)])).toEqual([
      ['History', ['The old wall is failing.']],
      ['NPCs', ['A letter arrives.', 'A debt is called in.']],
    ]);
    expect(plotHookPlace(all, 'A debt is called in.')).toEqual({ label: 'NPCs', number: '02' });
  });

  test('the journal: the groups of houses A to Z, Defence and not Defense, the houses A to Z in each', () => {
    const md = buildJournalPages(vm, { settlement: TOWN }).find((p) => p.name === 'Institutions').markdown;
    expect([...md.matchAll(/^## (.+)$/gm)].map((m) => m[1])).toEqual(['Crafts', 'Defence', 'Economy']);
    expect(md.indexOf('Blacksmith')).toBeLessThan(md.indexOf('Wainwright'));
  });
});
