/**
 * The Foundry module prints what the settlement's page prints: rows 1456 (no link mark), 1457 (the narrated crisis), 1501
 * (Foundations, by the page's own function), 1529, 1461, 1462, and the headings of 1485, 1486, 1487 and 1497.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages, esc } from '../../src/foundry/journalPages.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { foundationRowsShown } from '../../src/domain/display/foundationRowsShown.js';
import { strategicValuePrinted } from '../../src/domain/display/strategicValuePrinted.js';

const born = (seed, extra = {}) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', ...extra }), null, { seed, customContent: {} });
const pagesOf = (settlement, ai = null) => {
  const vm = buildViewModel({ settlement, aiSettlement: ai, narrativeMode: !!ai });
  return new Map(buildJournalPages(vm, { settlement }).map((p) => [p.name, p.markdown]));
};
let town; let two;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = born('journal-page-1', { selectedStresses: ['famine'], selectedStressesRandom: false });
  two = born('journal-page-2', { selectedStresses: ['famine', 'under_siege'], selectedStressesRandom: false });
}, 120_000);

describe('the text door', () => {
  test('1456: a name marked as a link prints as the name', () => {
    const marked = 'Make sure \u27e6entity:npc_mills_2_5|Zixuan Byun\u27e7 is not left behind.';
    expect(esc(marked)).toBe('Make sure Zixuan Byun is not left behind.');
    const lead = town.npcs.slice().sort((a, b) => (b.power || 0) - (a.power || 0))[0];
    const ai = { ...town, thesis: marked, npcs: town.npcs.map((n) => (n === lead ? { ...n, goal: { ...(typeof n.goal === 'object' ? n.goal : {}), short: marked, long: '' } } : n)) };
    const all = [...pagesOf(town, ai).values()].join('\n');
    expect(all.split('Make sure Zixuan Byun is not left behind.').length - 1, 'the wants and the appendix').toBeGreaterThan(1);
    expect(all).not.toMatch(/[\u27e6\u27e7]/); // anchored: the sentence is counted above
  });
  test('1462: the marks are a book\u2019s, and no page carries the typewriter\u2019s', () => {
    expect(esc("Hartede's 'old settlement'")).toBe('Hartede\u2019s \u2018old settlement\u2019');
    for (const [name, md] of pagesOf(town)) expect(md.includes('&#39;') || md.includes('&quot;'), name).toBe(false);
  });
});

test('1457: the page Crisis prints the narrated paragraph', () => {
  const list = [].concat(town.stress);
  const ai = { ...town, stress: list.map((x, i) => (i ? x : { ...x, summary: 'The bread queue starts before dawn now.' })) };
  expect(pagesOf(town, ai).get('Crisis')).toContain('The bread queue starts before dawn now.');
  expect(pagesOf(town).get('Crisis')).toContain(esc(list[0].summary));
});

test('1501: Foundations, the page\u2019s own rows in the page\u2019s own order, and no scores', () => {
  const pages = pagesOf(town);
  expect(pages.has('Settlement State')).toBe(false);
  const rows = foundationRowsShown(town);
  expect(rows.length).toBeGreaterThan(12);
  expect(pages.get('Foundations').split('\n').filter((l) => l.startsWith('- **'))).toEqual(rows.map((r) => `- **${r.label}:** ${esc(r.word)}`));
  expect(pages.get('Foundations')).toContain('What is holding, what is strained');
});

test('1529: the strategic value is two sentences', () => {
  expect(strategicValuePrinted('Medium - open country, but exposed to raids')).toBe('Medium. Open country, but exposed to raids.');
  expect(strategicValuePrinted('Mine alone')).toBe('Mine alone');
  expect(pagesOf(town).get('Resources & Production')).toMatch(/\*\*Strategic value:\*\* [A-Z][A-Za-z\\-]+\. [A-Z][^\n]*\./);
});

test('1461: a settlement with no name', () => {
  const nameless = { ...town, name: '' };
  const { files } = buildFoundryModuleFiles({ settlement: nameless, vm: buildViewModel({ settlement: nameless }) });
  expect(JSON.parse(files[0].data).title).toContain('Untitled settlement');
});

test('1485, 1486, 1487, 1497: the headings, in the number of the crises', () => {
  const one = pagesOf(town); const many = pagesOf(two);
  expect(one.get('Tonight')).toContain('## Active crisis\n');
  expect(one.get('Overview')).toContain('## Active crisis\n');
  expect(many.get('Tonight')).toMatch(/## Active crises\n(?:Famine and under siege|Under siege and famine)\./);
  expect(many.get('Overview')).toContain('## Active crises\n');
  expect(one.get('Tonight')).toContain('## What the players see first');
  expect(one.get('Tonight')).toContain('## Plot hooks');
  const castRows = one.get('Crisis').split('### Stakes')[0].split('\n').filter((l) => l.startsWith('- **'));
  expect(castRows.length).toBeGreaterThan(0);
  for (const l of castRows) expect(l).toMatch(/^- \*\*[A-Z]/);
});
