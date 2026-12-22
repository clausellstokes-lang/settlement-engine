/**
 * moduleSaysThePage.test.js: THE FOUNDRY MODULE'S PAGES SAY WHAT THE SETTLEMENT'S PAGE SAYS (sheet 12): every tie, as the book
 * lists them (row 1583); each service by its name (row 1584); the page's paragraphs on daily life (row 1586); a calling by its
 * name in the settlement's culture (row 1587); a ground by its state and its worth (row 1598). Read off born towns.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages, esc } from '../../src/foundry/journalPages.js';
import { servicesShownOf } from '../../src/domain/display/townOffers.js';
import { institutionDisplayNameShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { DAILY_LIFE_EMPTY_SLOT_TEXT, DAILY_LIFE_PAGE_SLOTS, deriveDailyLifeSlot } from '../../src/domain/dailyLife.js';
import { titleShownIn } from '../../src/domain/display/churchLinesElsewhere.js';
import { personShownOf } from '../../src/domain/seat/rulerTitleShown.js';

/** @type {any} */ let town;
/** @type {Map<string, string>} */ let pages;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', nearbyResourcesRandom: true, _randomizePriorities: true, settType: 'town', culture: 'east_asian', selectedStressesRandom: true }), null, { seed: 'print3-a', customContent: {} });
  pages = new Map(buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).map((p) => [p.name, p.markdown]));
}, 120000);

describe('the module says what the page says', () => {
  test('Relationships prints every tie the first line counts (row 1583)', () => {
    const ties = (pages.get('Relationships') || '').split('## NPC relationships')[1]?.split('\n').filter((l) => l.startsWith('- ')) || [];
    expect(town.relationships.length).toBeGreaterThan(5);
    expect(ties.length).toBe(town.relationships.length);
    for (const r of town.relationships) expect(ties.some((l) => l.startsWith(`- **${esc(`${r.npc1Name} and ${r.npc2Name}`)}** · `) && l.includes(esc(r.description))), `${r.npc1Name} and ${r.npc2Name}`).toBe(true);
  });

  test('Services names every service the owner\'s page lists (row 1584)', () => {
    const page = pages.get('Services') || '';
    const rows = Object.values(servicesShownOf(town, { audience: 'owner', stored: town.availableServices })).flat();
    expect(rows.length).toBeGreaterThan(10);
    for (const svc of rows) expect(page).toContain(esc(institutionDisplayNameShownIn(typeof svc === 'string' ? svc : svc.name, town)));
    expect(page).not.toMatch(/institutions?; the largest/); // anchored: the services are asserted above
  });

  test('Daily life holds the page\'s own paragraphs (row 1586)', () => {
    const page = pages.get('Daily life') || '';
    const said = DAILY_LIFE_PAGE_SLOTS.map((key) => String(deriveDailyLifeSlot(key, town)?.text || '').trim()).filter((s) => s && s !== DAILY_LIFE_EMPTY_SLOT_TEXT);
    expect(said.length).toBeGreaterThan(3);
    for (const s of said) expect(page).toContain(esc(s));
    expect(page).toContain('**Food security:**');
  });

  test('a calling is printed by its name in the culture, in the table, on the person\'s page and in the line over them (row 1587)', () => {
    const table = pages.get('NPC quick reference') || '';
    // RE-AIMED 2026-12-22 (RUN 2, R90): whoever rules is printed by the official title, in the place of the trade, as on the settlement's page
    // (seat/rulerTitleShown.js); every other calling by its name in the culture, as before.
    const shown = (n) => titleShownIn(personShownOf(town, n)?.title, town, n.gender);
    const renamed = town.npcs.filter((n) => personShownOf(town, n) === n && shown(n) !== n.title);
    expect(renamed.length, 'fixture premise: the culture renames a calling here').toBeGreaterThan(0);
    const moved = town.npcs.filter((n) => shown(n) !== n.title);
    expect(moved.length, 'fixture premise: the ruler\'s title stands in the place of a trade here').toBeGreaterThan(renamed.length);
    for (const n of moved) expect(table).toContain(`| ${esc(n.name)} | ${esc(shown(n))} |`);
    const leading = moved.filter((n) => pages.has(n.name));
    for (const n of leading) expect(pages.get(n.name)?.toLowerCase()).toContain(`- **role:** ${esc(shown(n)).toLowerCase()}`);
  });

  test('Resources gives each ground its state and its worth, and no column (row 1598)', () => {
    const entries = (pages.get('Resources') || '').split('## Resource exploitation')[1] || '';
    expect(entries).toMatch(/^- \*\*[^*]+\*\* · (Unexploited|Partial|Fully exploited)[^\n]* · [A-Z][a-z ]* value$/m);
    expect(entries).not.toContain('|'); // anchored: an entry is asserted above
  });
});
