/** @vitest-environment node */
/**
 * printedDossierCures.test.jsx: THE PRINT SAYS WHAT THE PAGE SAYS (the second pass over the printed dossier, rows 1540 to
 * 1571). One case for each cure, on a hand-built slice of the view model or on the one function that writes the line.
 */
import { describe, expect, test } from 'vitest';
import { cardTieWords } from '../../src/domain/relationships/cardTies.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js'; // row 1462: the book's marks
import { secretPrinted, secretSentences } from '../../src/domain/people/secretSentence.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { FAITH_YOURS_LINE } from '../../src/domain/dossier/faithReading.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { viabilityHeadline } from '../../src/pdf/lib/headlines.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { groupCardsByFirstPower, influenceGroups } from '../../src/domain/people/cardPowers.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { AIAppendix } from '../../src/pdf/sections/AIAppendix.jsx';
import { HistoryFounding } from '../../src/pdf/sections/HistoryFounding.jsx';
import { IdentityDailyLife } from '../../src/pdf/sections/IdentityDailyLife.jsx';
import { NotableNPCs } from '../../src/pdf/sections/NotableNPCs.jsx';
import { NPCQuickRef } from '../../src/pdf/sections/NPCQuickRef.jsx';
import { PlotHooks } from '../../src/pdf/sections/PlotHooks.jsx';
import { Relationships } from '../../src/pdf/sections/Relationships.jsx';
import { ViabilityAssessment } from '../../src/pdf/sections/ViabilityAssessment.jsx';
import { labelledLines, printedLines } from '../helpers/printedLines.js';

const town = generateSettlementPipeline({ settType: 'town', culture: 'germanic' }, null, { seed: 'printed-dossier-cures', customContent: {} });
const vm = buildViewModel({ settlement: town });
/** @param {Function} Chapter @param {object} [slices] @param {object} [more] */
const lines = (Chapter, slices = {}, more = {}) => printedLines(Chapter({ settlement: town, narrativeMode: false, vm: { ...vm, ...slices }, ...more }));

describe('the people', () => {
  test('1540: both kinds of tie are said in full, in the book and in the Foundry file', () => {
    expect(cardTieWords({ direction: 'own', withName: 'Ix Kauil Kahuil', kind: 'Patron and Client' })).toBe('Patron and client: Ix Kauil Kahuil');
    expect(cardTieWords({ direction: 'calledBy', withName: 'Ix Can Macun', kind: 'Outstanding Debt' })).toBe('Ix Can Macun holds a tie to them: Outstanding debt');
    expect(cardTieWords({ direction: 'calledBy', withName: 'Ix Can Macun' })).toBe('Ix Can Macun holds a tie to them');
    const tied = vm.npcs.sorted.slice(0, 3).flatMap((/** @type {any} */ n) => n.relationships);
    expect(tied.length).toBeGreaterThan(0);
    const book = lines(NotableNPCs);
    const journal = JSON.stringify(buildJournalPages(vm));
    const ties = labelledLines(book).filter((/** @type {string} */ l) => l.startsWith('Relationships: ')).flatMap((/** @type {string} */ l) => l.slice('Relationships: '.length).split(' · ')); // 2026-12-26: a person's ties run on in one line
    for (const t of tied) expect(ties).toContain(curlyMarks(t.words));
    expect(`${book.join('\n')}${journal}`).not.toMatch(/called by/); // anchored: every tie's words are on this render, a line above
  });

  // re-aimed (RANKS A, the owner's order of 2026-12-24): the number of influence left the book, and its words with it
  test('1541: the line over the table says who has a full entry, and no number stands in it', () => {
    const table = lines(NPCQuickRef);
    expect(table).toContain('The most influential have a full entry under NPCs.');
    expect(table.filter((/** @type {string} */ l) => /^\d+$|influence, out of/i.test(l))).toEqual([]);
  });

  test('1542: a line of the last list ends on the power, with no bare number', () => {
    const cast = Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, name: `Person ${i}`, title: 'the master butcher', factionLabel: 'Officials', power: 2, relationships: [], secrets: [] }));
    const printed = lines(NotableNPCs, { npcs: { all: cast, sorted: cast } });
    expect(printed).toContain('Person 8, the master butcher · Officials'); // 2026-12-26: name, title and power on one line
    expect(printed).not.toContain('2'); // anchored: the row is on this render, a line above
  });

  test('the people stand by the place their cards print: no first among everyone else, no lower rank of a power above a higher', () => {
    expect(vm.npcs.sorted.map((/** @type {any} */ n) => n.place.rank)).toEqual(vm.npcs.sorted.map((/** @type {any} */ n) => n.place.rank).sort());
    const { most, some, rest } = influenceGroups(vm.npcs.sorted);
    const best = (/** @type {any} */ n) => Math.min(...n.powers.map((/** @type {any} */ m) => m.rank ?? 4), 5);
    expect([...most, ...some, ...rest]).toEqual(vm.npcs.sorted);
    expect(some.length).toBeGreaterThan(0);
    expect([...some, ...rest].filter((n) => best(n) === 1)).toEqual([]);
    expect(some.filter((n) => best(n) > 3)).toEqual([]);
    expect(rest.filter((n) => best(n) <= 3)).toEqual([]);
    const strength = (/** @type {any} */ n) => Math.max(...n.powers.filter((/** @type {any} */ m) => m.rank === 1).map((/** @type {any} */ m) => town.powerStructure.factions.find((/** @type {any} */ f) => f.faction === m.power)?.power ?? 0));
    const firsts = most.filter((n) => best(n) === 1).map(strength);
    expect(firsts).toEqual([...firsts].sort((a, b) => b - a));
    const printed = lines(NotableNPCs);
    const at = (/** @type {string} */ words) => printed.indexOf(curlyMarks(words));
    // 2026-12-26: the book lists them under the power each is first of or belongs to, as the tab does, A to Z in each; how much an entry says still follows the place
    const row = (/** @type {any} */ n) => printed.findIndex((/** @type {string} */ l) => l.startsWith(curlyMarks(`${n.name},`)));
    for (const { key, cards } of groupCardsByFirstPower(town.npcs, town)) {
      const head = printed.findIndex((/** @type {string} */ l) => l === `${curlyMarks(key)}  (${cards.length})`);
      expect(head, key).toBeGreaterThan(-1);
      const rows = cards.map((/** @type {any} */ c) => vm.npcs.sorted.find((/** @type {any} */ n) => n.id === c.id)).sort((/** @type {any} */ a, /** @type {any} */ b) => row(a) - row(b));
      expect(row(rows[0]), key).toBeGreaterThan(head);
      expect(rows.map((n) => n.name), key).toEqual(orderByName(rows, (n) => n.name).map((n) => n.name));
    }
    const says = (/** @type {any} */ n) => printed.slice(row(n) + 1, printed.findIndex((/** @type {string} */ l, /** @type {number} */ i) => i > row(n) && l === 'How they deal:'));
    expect(says(most[0])).toContain('Sex:');
    expect(says(rest[0])).not.toContain('Sex:'); // anchored: the entry of the first of all holds the row, a line above
    expect(at('NPCs')).toBe(0);
    const pages = buildJournalPages(vm).map((/** @type {any} */ p) => p.name);
    expect(pages.filter((/** @type {string} */ name) => vm.npcs.sorted.some((/** @type {any} */ n) => n.name === name))).toEqual(most.map((n) => n.name));
  });

  test('the Foundry file\u2019s table of people has three columns and no number', () => {
    const table = buildJournalPages(vm).find((/** @type {any} */ p) => p.name === 'NPC quick reference').markdown.split('\n').filter((/** @type {string} */ l) => l.startsWith('|'));
    expect(table.slice(0, 2)).toEqual(['| Name | Role | Member of |', '| --- | --- | --- |']);
    expect(table).toHaveLength(town.npcs.length + 2);
    for (const row of table.slice(2)) expect(row).not.toMatch(/\| \d+ \|$/); // anchored: the rows are counted a line above
  });

  test('1546: a secret and what would follow from it are two sentences', () => {
    expect(secretSentences('On the payroll of an outside interest', 'Found out, they would lose their post and perhaps their life')).toBe('On the payroll of an outside interest. Found out, they would lose their post and perhaps their life.');
    expect(secretPrinted({ what: 'Owes the guild.', stakes: '' })).toBe('Owes the guild.');
  });
});

describe('the ties and the hooks', () => {
  test('1553: a place where nobody has a tie has no chapter', () => {
    expect(Relationships({ settlement: town, narrativeMode: false, vm: { ...vm, relationships: { neighbours: [], internal: [], interSettlement: [], crossConflicts: [], emergentConditions: [] } }, stateProse: null })).toBeNull();
  });

  test('1556 and 1559: a hook says whose it is first, a source once over all its hooks, no number and no mark', () => {
    const all = [
      { sourceName: 'Riko Kobayashi', hook: 'People ask their advice.', category: 'npc', priority: 'low' },
      { sourceName: 'Under Siege', hook: 'The Military leads the defence.', category: 'tension', priority: 'high' },
      { sourceName: 'Under Siege', hook: 'The siege turns on the granary.', category: 'tension', priority: 'high' },
    ];
    const printed = lines(PlotHooks, { hooks: { all, tensions: [{ type: 'resource_scarcity' }] }, overview: { stress: [{ label: 'Under Siege' }] } });
    expect(printed.filter((/** @type {string} */ l) => !['Source', 'Hook'].includes(l)).slice(printed.indexOf('History (2)')).slice(0, 7)).toEqual([
      'History (2)', 'Under siege', 'The Military leads the defence.', 'The siege turns on the granary.',
      'NPCs (1)', 'Riko Kobayashi', 'People ask their advice.',
    ]);
    const page = buildJournalPages({ ...vm, hooks: { all } }).find((/** @type {any} */ p) => p.name === 'Plot hooks')?.markdown;
    expect(page).toContain('- **Riko Kobayashi**: People ask their advice.');
  });
});

describe('daily life and the past', () => {
  test('1560: the chapter gives no third account of the food', () => {
    const printed = lines(IdentityDailyLife, { daily: { ...vm.daily, hasPassages: false, foodBalance: { deficit: 40, surplus: 0 } } });
    expect(printed.filter((l) => l === 'Daily life')).toHaveLength(1); // anchored: the chapter's one title stands on this render
    expect(printed.join('\n')).not.toMatch(/eat less than they need|FOOD BALANCE/); // anchored: the chapter's paragraphs are on this render
  });

  test('1561: nothing tells the reader to set a god and a name that nobody can set', () => {
    const prose = buildPrintProse(town, {});
    expect(Object.keys(prose.faith || {})).toContain('faith.teaser');
    expect(JSON.stringify(prose)).not.toContain(FAITH_YOURS_LINE); // anchored: the paragraph it stood under is there
  });

  test('1563 and 1567: an event whose name says its kind does not say it twice, and the saying stands in quotation marks', () => {
    const history = { ...vm.history, age: 296, historicalCharacter: "Everything before the fire is called 'the old settlement'.", tensions: [],
      events: [{ title: 'The Religious Conflict', type: 'religious', yearsAgo: 4 }, { title: 'The Occupation', type: 'exile_return', yearsAgo: 9 }, { title: 'The Siege', type: 'disaster', yearsAgo: 12 }] };
    const printed = lines(HistoryFounding, { history });
    // 2026-12-26: the kind stands after the name in the label's letters, no dot
    expect(printed).toEqual(expect.arrayContaining(['The Religious Conflict', 'The Occupation', 'The Siege   Disaster', '“Everything before the fire is called ‘the old settlement’.”']));
  });
});

describe('the outlook', () => {
  test('1569: the line leans on the goods the place buys in, never on a count of roads', () => {
    for (const dependencyCount of [1, 3]) {
      expect(viabilityHeadline({ viable: true, summary: 'VIABLE WITH CRITICAL DEPENDENCIES: It can stand.', metrics: { dependencyCount, tradeAccess: 'road' } }))
        .toBe('Viable, as long as the goods it must buy in keep arriving.');
    }
  });

  test('1575: what else is critical is counted as the heading below counts it', () => {
    const issue = { description: 'Its granary stands empty' };
    expect(viabilityHeadline({ viable: false, criticalIssues: [issue, issue, issue] })).toBe('Not viable. Its granary stands empty. There are two more critical issues.');
    expect(viabilityHeadline({ viable: false, criticalIssues: [issue, issue] })).toBe('Not viable. Its granary stands empty. There is one more critical issue.');
  });

  test('1570: no heading on magic where nothing stands under it', () => {
    const quiet = { ...vm.viability, magicDependency: true, activeMagicChains: [] };
    expect(lines(ViabilityAssessment, { viability: quiet })).not.toContain('Reliance on magic'); // anchored: the next line prints it
    expect(lines(ViabilityAssessment, { viability: { ...quiet, activeMagicChains: [{ label: 'Spellcasting Services' }, { label: 'Magical Items & Enchanting' }] } }))
      .toEqual(expect.arrayContaining(['Reliance on magic', 'Supply chains that run on magic: Magical items and enchanting, Spellcasting services.']));
    expect(lines(ViabilityAssessment, { viability: quiet }, { stateProse: { viability: { 'viability.magicDependency': 'The healers draw on it.' } } }))
      .toEqual(expect.arrayContaining(['Reliance on magic', 'The healers draw on it.']));
  });

  test('1571 to 1573: each effect of a crisis has its own sentence; the issues stand under the page’s two headings, a note only where there is one', () => {
    const viability = { ...vm.viability, stressConsequences: [{ title: 'Siege: supplies cut off', description: 'The siege has cut off these 2 institutions’ supplies.' }],
      issues: [{ title: 'No water', severity: 'critical', description: 'The wells are dry.' }, { title: 'No smith', severity: 'high', description: 'Tools wear out.', priorityNote: 'Ask the next town.' }] };
    const printed = lines(ViabilityAssessment, { viability });
    expect(printed).toEqual(expect.arrayContaining(['Siege: supplies cut off', 'The siege has cut off these 2 institutions’ supplies.',
      'Critical issues (1)', 'Issues (1)', 'Ask the next town.']));
    expect(printed.join('\n')).not.toMatch(/DM NOTE|\nCritical\n|KEY METRICS|VERDICT/); // anchored: the issues are on this render
  });
});

describe('a narrated settlement', () => {
  test('1579 to 1581: the page’s names, a grievance by its two names, a connection as one sentence', () => {
    const record = { ...town, institutions: [...town.institutions, { name: 'Toll house' }] };
    const printed = printedLines(AIAppendix({ settlement: record, narrativeMode: true, vm: { ...vm, aiAppendix: {
      dmCompass: { hooks: ['A hook.'], redFlags: ['A flag.'], twist: 'A twist.' },
      frictionPoints: [{ who: ['Mira Voss', 'The Weavers'], what: 'A debt.' }],
      connectionsMap: [{ from: 'Mira Voss', nature: 'Reports to', to: 'The Weavers', via: 'The Toll House' }],
    } } }));
    expect(printed).toEqual(expect.arrayContaining(['Red flags', 'Adventure hooks', 'If the session is dragging', 'Mira Voss and the Weavers',
      'Mira Voss reports to the Weavers, through the toll house']));
    expect(printed.filter((l) => l === 'Guidance')).toHaveLength(1); // the chapter's own name (row 1466) and no head under it; anchored: its three groups are on this render
  });
});

describe('the founding', () => {
  test('"Origin" gives the forge\u2019s clause without its "was", in the book and in the Foundry file; a maker\u2019s own words stand', () => {
    const born = (/** @type {string} */ reason, more = {}) => ({ ...town, history: { ...town.history, founding: { reason } }, ...more });
    const said = (/** @type {any} */ record) => {
      const view = buildViewModel({ settlement: record });
      return [printedLines(HistoryFounding({ settlement: record, narrativeMode: false, vm: view })).join('\n'), buildJournalPages(view).find((/** @type {any} */ p) => p.name === 'History').markdown];
    };
    for (const text of said(born('was founded as a coastal trading port'))) {
      expect(text).toMatch(/[Ff]ounded as a coastal trading port/); // 2026-12-26: the book's line opens with a capital and ends with its stop
      expect(text).not.toContain('was founded as a coastal'); // anchored: the clause stands, a line above
    }
    for (const text of said(born('grew up round a ford'))) expect(text).toMatch(/[Gg]rew up round a ford/);
    const own = 'was mine to begin with';
    for (const text of said(born(own, { _userEdits: { 'history.founding.reason': { value: own } } }))) expect(text).toContain(own);
  });
});
