/**
 * @vitest-environment jsdom
 *
 * tests/components/powerSaysRows.test.jsx: what each power says, in its row on the page Power (new/tabs/power/PowerSays.jsx): on
 * the maker's page alone, in the page's order, under the description, which gives up its notes on one rival there and nowhere else.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
vi.mock('../../src/data/powerSays/index.js', async () => ({ POWER_LINES: (await import('../helpers/powerSaysStandIn.js')).standInLines(24) }));
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { blocksRead } from '../../src/components/changeLog/pageRead.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { loadPowerSays } from '../../src/lib/powerSays.js';
import { pageOrderOf } from '../../src/lib/powerSaysRead.js';
import { enumerateDossierObjects, rankDossierObjects, MATCH } from '../../src/domain/dossier/dossierSearch.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const NOTE = 'The artisans are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not.';
/** The three of the case that asked for this page: the Artisans rule, the Merchants count for more and are bound to them. */
const town = () => {
  const row = (faction, power, powerLabel, desc, more = {}) => ({ faction, power, powerLabel, desc, category: 'economy', ...more });
  return { id: 't1', _seed: 'says-1', name: 'Cnocby', tier: 'town', config: {}, npcs: [], institutions: [], stress: [], stressors: [], economicState: { prosperity: 'Comfortable' },
    powerStructure: { stability: 'Stable', publicLegitimacy: { label: 'Tolerated', score: 50 }, conflicts: [],
      factions: [row('Artisans', 24, 'Significant', 'Craft guilds.', { isGoverning: true }), row('Merchants', 40, 'Dominant', `The established merchants. ${NOTE}`), row('Organized Crime', 12, 'Minor', 'A network.', { category: 'criminal' })],
      factionRelationships: [{ pair: ['Artisans', 'Merchants'], type: 'dependent', direction: 'stable', narrative: 'Each needs the other.' }] } };
};
const draw = (settlement, audience, props = {}) => render(
  <VoicesAudience value={{ audience, settlement }}><PowerTab powerStructure={settlement.powerStructure} settlement={settlement} {...props} /></VoicesAudience>);
const rowsOf = (block) => [...block.querySelectorAll('dl > div')].map((row) => [row.querySelector('dt').textContent, row.querySelector('dd').textContent]);

let forged;
beforeAll(async () => {
  await Promise.all([loadGenerationLawPayloads(), loadVoices()]);
  forged = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'says-city', customContent: {} });
}, 60_000);
afterEach(cleanup);

describe('the maker\'s page', () => {
  test('every power says its own place, the settlement today and one of every other power, the ruler first', async () => {
    draw(town(), 'owner');
    const blocks = await screen.findAllByTestId('power-says');
    expect(blocks).toHaveLength(3);
    expect(within(blocks[0]).getByText('What they say')).toBeTruthy();
    // the page lists the powers by their share: the Merchants, the Artisans, Organized Crime
    expect(blocks.map((b) => rowsOf(b).map(([label]) => label))).toEqual([
      ['Their own place', 'The town', 'Artisans', 'Organized Crime'], ['Their own place', 'The town', 'Merchants', 'Organized Crime'], ['Their own place', 'The town', 'Artisans', 'Merchants']]);
    expect(rowsOf(blocks[0])[2][1]).toMatch(/^“merchants artisans they\.less\.friends \d+\. merchants ruler\.tolerated \d+\.”$/);
  });
  test('they stand under the description, which gives up its note on the artisans', async () => {
    const { container } = draw(town(), 'owner');
    const [block] = await screen.findAllByTestId('power-says');
    const words = screen.getByText('The established merchants.');
    expect(words.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.textContent).not.toContain('outpaced'); // anchored: the description's own words are found on this page above
  });
  test('a description the maker wrote is never cut', async () => {
    const own = town(); own.makersWords = [own.powerStructure.factions[1].desc];
    const { container } = draw(own, 'owner');
    await screen.findAllByTestId('power-says');
    expect(container.textContent).toContain(NOTE);
  });
  test('a forged city: every power of the page has its rows, as many as there are powers and one more', async () => {
    draw(forged, 'owner');
    const blocks = await screen.findAllByTestId('power-says');
    const names = pageOrderOf(forged);
    expect(blocks).toHaveLength(names.length);
    for (const block of blocks) expect(rowsOf(block)).toHaveLength(names.length + 1);
  });
  test('the Chronicle, which reads the page off, holds each row as one line: whom it is about, and the words whole', async () => {
    const { container } = draw(town(), 'owner');
    await screen.findAllByTestId('power-says');
    const card = blocksRead(container).find((b) => b.name === 'Merchants' && b.head === 'The powers');
    const at = card.lines.findIndex((l) => l.label === 'What they say');
    expect(card.lines.slice(at + 1).map((l) => l.label)).toEqual(['Their own place', 'The town', 'Artisans', 'Organized Crime']);
    for (const line of card.lines.slice(at + 1)) expect(line.words).toMatch(/^“merchants .*”$/);
  });
  test('the search finds a power by a word it says, at the rank of a word of the text', async () => {
    const s = town(); const powerSays = (await loadPowerSays())(s);
    const word = powerSays.get('Organized Crime')[0].text;
    const found = (viewer, options) => rankDossierObjects(enumerateDossierObjects(s, viewer, options), word, { tabs: ['power'] });
    const mine = found({}, { powerSays });
    expect(mine.total).toBe(1); expect(mine.groups[0].score).toBe(MATCH.TEXT);
    expect(found({}, {}).total).toBe(0);
    const outpaced = (options) => rankDossierObjects(enumerateDossierObjects(s, {}, options), 'outpaced', { tabs: ['power'] }).total;
    expect([outpaced({}), outpaced({ powerSays })]).toEqual([1, 0]); // a sentence the page gave up is not found on it
  });
});

describe('the audience of the voices decides, and nothing else', () => {
  const Search = async (audience, props) => {
    const { default: DossierSearchResults } = await import('../../src/components/dossier/DossierSearchResults.jsx');
    const s = town(); const word = (await loadPowerSays())(s).get('Organized Crime')[0].text;
    const { container } = render(<VoicesAudience value={{ audience, settlement: s }}><DossierSearchResults settlement={s} query={word} tabs={[{ id: 'power', label: 'Power' }]} onOpenTab={() => {}} {...props} /></VoicesAudience>);
    return container.textContent;
  };
  test('a shared page whose audience hears them has the rows, the shorter description, why a power could contend, and the search', async () => {
    const { container } = draw(toPublicSafe(town(), { full: true }), 'owner', { publicDossier: true });
    expect(await screen.findAllByTestId('power-says')).toHaveLength(3);
    expect(container.textContent).toContain('Could contend, bound to the Artisans');
    expect(container.textContent).not.toContain('outpaced'); // anchored: the same page's rows are found above
    cleanup();
    expect(await Search('owner', { publicDossier: true })).toContain('What they say');
  });
  test('a reader\'s search finds nothing by them', async () => {
    for (const props of [{ publicDossier: true }, { playerView: true }, {}]) { expect(await Search('reader', props)).toMatch(/^Nothing found/); cleanup(); }
  });
});

describe('a reader', () => {
  const heldFrom = (props) => async () => {
    await loadPowerSays(); // even where the lines are here already
    for (const s of [town(), forged]) for (const record of [s, toPublicSafe(s)]) {
      const { container } = draw(record, 'reader', props);
      await new Promise((done) => { setTimeout(done, 20); });
      expect(container.textContent).toContain('The powers');
      expect(container.innerHTML).not.toMatch(/What they say|power-says|Their own place| \d+\.”/); // anchored: the same page's list of powers is found above
      cleanup();
    }
    expect(draw(town(), 'reader', props).container.textContent).toContain(NOTE);
  };
  test('the shared page holds no line, no heading and the whole description', heldFrom({ publicDossier: true }));
  test('"Preview as reader" holds no line, no heading and the whole description', heldFrom({ playerView: true }));
  test('and a page that says nothing of its audience is a reader\'s', async () => {
    await loadPowerSays();
    render(<PowerTab powerStructure={town().powerStructure} settlement={town()} />);
    expect(screen.queryByTestId('power-says')).toBeNull();
  });
  test('the Gallery\'s record holds not one of the lines, nor a word of them', async () => {
    const says = (await loadPowerSays())(forged); const lines = [...says.values()].flat().map((row) => row.text);
    expect(lines.length).toBeGreaterThan(20);
    for (const record of [forged, toPublicSafe(forged)]) { const stored = JSON.stringify(record); expect(lines.filter((line) => stored.includes(line))).toEqual([]); }
  });
});

describe('"Could contend" says why', () => {
  test('in the seat\'s list and in the power\'s row; a contender that is free stays "Contender"', () => {
    const s = town(); Object.assign(s.powerStructure.factions[2], { faction: 'Religion', category: 'religious', power: 34 });
    const { container } = draw(s, 'owner');
    const said = [...container.querySelectorAll('.lk-power-seat, .lk-power-roster')].map((part) => part.textContent);
    expect(said).toHaveLength(2);
    for (const part of said) { expect(part).toContain('Could contend, bound to the Artisans'); expect(part).toMatch(/Contender(?!s)/); }
    cleanup();
    expect(draw(s, 'reader').container.textContent, 'a reader\'s page stays as it was').not.toContain('bound to');
  });
});
