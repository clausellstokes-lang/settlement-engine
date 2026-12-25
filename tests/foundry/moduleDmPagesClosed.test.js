/**
 * moduleDmPagesClosed.test.js: THE MODULE HOLDS THE BOOK'S DM PAGES, AND A PLAYER'S ACCOUNT OPENS NONE OF THEM (sheet 12, rows
 * 1588 and 1589, HELD). Foundry opens a page to an account by the page's `ownership`, and a page that states none takes its
 * journal's: so the journal and every page state NONE, and a journal opened to the players opens no page with it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { esc } from '../../src/foundry/journalPages.js';
import { WHO_RUNS_HEADS, whoRunsShownOf } from '../../src/domain/display/whoRunsShown.js';
import { CLERKS_INFERENCE, OFF_THE_RECORD } from '../../src/copy/offTheRecord.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { threatPrinted } from '../../src/domain/display/threatAssessment.js';

const NONE = 0; // Foundry's CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE

/** @type {any} */ let town; /** @type {any} */ let vm; /** @type {any} */ let journal;
/** @param {string} name */ const page = (name) => journal.pages.find((/** @type {any} */ p) => p.name === name);
/** What a player's account reads once the DM has opened the journal itself to the players and touched no page. */
const playersRead = () => journal.pages.filter((/** @type {any} */ p) => (p.ownership?.default ?? -1) !== NONE).map((/** @type {any} */ p) => p.text.markdown).join('\n');

beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', nearbyResourcesRandom: true, _randomizePriorities: true, settType: 'city', culture: 'steppe', selectedStresses: ['under_siege'], selectedStressesRandom: false }), null, { seed: 'print3-b', customContent: {} });
  vm = buildViewModel({ settlement: town, dmView: true });
  const { files } = buildFoundryModuleFiles({ settlement: town, vm });
  journal = JSON.parse(files.find((f) => f.path.endsWith('data/journals.json'))?.data || '{}').journals[0];
}, 120000);

describe('the DM\'s pages of the module', () => {
  test('the journal and every page are closed to every player\'s account', () => {
    expect(journal.pages.length).toBeGreaterThan(10);
    expect(journal.ownership).toEqual({ default: NONE });
    expect(journal.pages.filter((/** @type {any} */ p) => p.ownership?.default !== NONE).map((/** @type {any} */ p) => p.name)).toEqual([]);
  });

  test('Rumours stands after History, each with what is so, off the record; none of it is what a player opens (row 1588)', () => {
    const rumours = townRumorWordsOf(town);
    expect(rumours.length).toBeGreaterThan(2);
    const names = journal.pages.map((/** @type {any} */ p) => p.name);
    expect(names.indexOf(`Rumours in ${town.name}`)).toBe(names.indexOf('History') + 1);
    const text = page(`Rumours in ${town.name}`).text.markdown;
    for (const r of rumours) { expect(text).toContain(esc(r.telling)); expect(text).toContain(`**${OFF_THE_RECORD}:** ${esc(r.kind)}`); expect(text).toContain(esc(r.so)); }
    for (const r of rumours) expect(playersRead()).not.toContain(esc(r.so)); // anchored: the page holds each truth, asserted above
  });

  test('Defence, Power and Outlook say what the book says, and a player opens none of it (row 1589)', () => {
    const defence = page('Defence').text.markdown;
    for (const head of ['## Guard assessment', '## Threat assessment', '**Food endurance:**', '## Crime &amp; public order']) expect(defence.replace('Crime & public', 'Crime &amp; public')).toContain(head);
    expect(vm.defense.threatReadiness.length).toBe(5);
    for (const row of vm.defense.threatReadiness) { expect(defence).toContain(`- **${esc(threatPrinted(row.label))}** (`); expect(defence).toContain(esc(row.assess)); }
    const power = page('Power').text.markdown;
    // WHO REALLY RUNS THIS CITY, as the owner's page and the book print it, each fact once (the owner's words of 2026-12-25): the clerk's
    // line under the head, then every row of display/whoRunsShown.js; who the ruling three are is the list of the powers' to say
    expect(power).toContain(`## Who really runs this city\n\n*${esc(CLERKS_INFERENCE)}*`);
    const runs = power.split('## Who really runs this city')[1];
    const shown = /** @type {any} */ (whoRunsShownOf(vm.dm, town));
    expect(runs).toContain(`**${WHO_RUNS_HEADS.hall}**\n\n- ${esc(`${shown.hall.label}. ${shown.hall.line}`)}`);
    const named = [...shown.answers.flatMap((/** @type {any} */ g) => [g.guild, ...g.handled.flatMap((/** @type {any} */ h) => [h.through?.name, ...h.agents.map((/** @type {any} */ a) => a.name)])]),
      ...shown.fronts.map((/** @type {any} */ f) => f.name), ...shown.serves.flatMap((/** @type {any} */ x) => [x.powerName, ...x.lines])].filter(Boolean);
    expect(named.length).toBeGreaterThan(0);
    for (const words of named) expect(runs).toContain(esc(words));
    expect(power).not.toContain('The ruling three of'); // anchored: the part and its rows are asserted above
    const outlook = page('Outlook').text.markdown;
    expect(outlook).toContain('  - Suggested fixes:');
    expect(outlook).toContain('## Crisis effects');
    expect(playersRead()).toBe('');
  });

  test('the module is made with the DM\'s layer; a caller that asks for none gets no such block', () => {
    expect(readFileSync('src/foundry/generateFoundryModule.js', 'utf8')).toMatch(/dmView: true/);
    const { pages } = buildFoundryModuleFiles({ settlement: town, vm: buildViewModel({ settlement: town }) });
    expect(pages.map((p) => p.markdown).join('\n')).toContain('## Powers');
    expect(pages.map((p) => p.markdown).join('\n')).not.toContain('Who really runs'); // anchored: the page Power is asserted above
  });
});
