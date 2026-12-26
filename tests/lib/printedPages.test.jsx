/** @vitest-environment jsdom */
/**
 * printedPages.test.jsx: the pages "Magic" and "Traditions" of the printed dossier say what the maker's own pages say, in
 * their order, in every state the site knows. The tab is drawn, the page is composed and drawn, and their letters are
 * compared whole: a line that one has and the other lacks is red, and so is another order.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('../ui/lookPatternGuard.js')).supabaseStub());
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import { printedMagicOf, printedTraditionsOf } from '../../src/lib/printedPages.js';
import { Magic } from '../../src/pdf/sections/Magic.jsx';
import { Traditions } from '../../src/pdf/sections/Traditions.jsx';
import { deriveFoundingTraditions } from '../../src/domain/traditions/genesis.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

afterEach(cleanup);

/** The words of a printed page, its frame left out: what stands under the page's own name and above its foot. */
const wordsOf = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node !== 'object') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { node.forEach((n) => wordsOf(n, acc)); return acc; }
  if (typeof node.type === 'function') {
    if (node.type.name === 'PageChrome' || node.type.name === 'ChapterBand') return node.type.name === 'ChapterBand' ? acc : wordsOf(node.props.children, acc);
    return wordsOf(node.type(node.props), acc);
  }
  return wordsOf(node.props?.children, acc);
};
/** Letters and figures alone: the style sheet raises letters and the kit sets colons and dots of its own. */
const letters = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const tabMagic = (s) => { const { container, unmount } = render(<MagicTab settlement={s} />); const said = container.textContent; unmount(); return said; };
const tabTraditions = (s) => { const { container, unmount } = render(<TraditionsTab settlement={s} />); const said = container.textContent; unmount(); return said; };
/** The head the site sets over the whole page is the printed page's own name. */
const under = (head, text) => { expect(text.startsWith(head), `${head} opens "${text.slice(0, 40)}"`).toBe(true); return text.slice(head.length); };

const TOWNS = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, more] of [['thorp', {}], ['town', {}], ['city', {}], ['metropolis', {}], ['town', { magicExists: false }]]) {
    TOWNS[more.magicExists === false ? 'dead' : seed] = generateSettlementPipeline(
      birthConfig({ ...DEFAULT_CONFIG, settType: seed, ...more }), null, { seed: `printed-pages-${seed}`, customContent: {} });
  }
}, 100_000);

const LIVE = { id: 'm1', name: 'Spireholt', population: 4000, config: { magicExists: true, magicLevel: 'high' }, institutions: [{ name: 'Wizard\'s Tower', category: 'Magic' }],
  powerStructure: { factions: [{ faction: 'Mages', archetype: 'arcane', power: 50 }] }, economicState: {} };
const LEANING = { ...LIVE, defenseProfile: { magicDependency: true }, economicState: { activeChains: [{ label: 'Grain', magicNote: 'Druids keep the blight off.' }] } };
const RULED = { ...LIVE, config: { ...LIVE.config, primaryDeitySnapshot: { name: 'Orthos', rankAxis: 'major', alignmentAxis: 'evil', temperamentAxis: 'warlike' } } };

describe('Magic', () => {
  test.each(['thorp', 'town', 'city', 'metropolis'])('a born %s: every word of the page, in its order', (size) => {
    const page = printedMagicOf(TOWNS[size]);
    expect(page.state).toBe('magic');
    expect(page.standing.length).toBeGreaterThanOrEqual(5);
    expect(letters(wordsOf(Magic({ settlement: TOWNS[size], page })).join(' '))).toBe(letters(tabMagic(TOWNS[size])));
  });

  test('a place that leans on its casters: the reading, the line and a note for its chain', () => {
    const page = printedMagicOf(LEANING);
    expect(page.reliance.line).toBeTruthy();
    expect(page.reliance.notes).toEqual(['Grain: druids keep the blight off.']);
    expect(letters(wordsOf(Magic({ settlement: LEANING, page })).join(' '))).toBe(letters(tabMagic(LEANING)));
  });

  test('a word the page\'s style sheet raises is raised in the text itself', () => {
    const page = printedMagicOf(LIVE);
    for (const [label, word] of page.standing) expect(word.charAt(0), `${label}: ${word}`).toBe(word.charAt(0).toUpperCase());
  });

  test('a deity that rules on magic is named only in an export that may name one', () => {
    const open = printedMagicOf(RULED, { faithUnlocked: true });
    expect(open.deity.join(' ')).toContain('Orthos');
    expect(letters(wordsOf(Magic({ settlement: RULED, page: open })).join(' '))).toBe(letters(tabMagic(RULED)));
    const shut = printedMagicOf(RULED);
    expect(shut.deity).toEqual([]);
    expect(shut.standing).toEqual(open.standing);
    expect(JSON.stringify(shut).includes('Orthos')).toBe(false);
  });

  test('no magic, and none on record: the page\'s one line', () => {
    const none = printedMagicOf(TOWNS.dead);
    expect(none).toMatchObject({ state: 'no-magic', line: 'There is no magic here.', reliance: null });
    expect(letters(wordsOf(Magic({ settlement: TOWNS.dead, page: none })).join(' '))).toBe(letters(under('Magic', tabMagic(TOWNS.dead))));
    const bare = printedMagicOf(null);
    expect(bare).toMatchObject({ state: 'none-recorded', line: 'No magic recorded.' });
    expect(letters(wordsOf(Magic({ settlement: {}, page: bare })).join(' '))).toBe(letters(tabMagic(null)));
  });

  test('without a page there is none', () => {
    expect(Magic({ settlement: LIVE, page: null })).toBeNull();
  });
});

const RITES = [{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' },
  { id: 't1', name: 'The Salt Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept since the first tide turned' }];

describe('Traditions', () => {
  test.each(['thorp', 'town', 'city', 'metropolis'])('a born %s: its founding preview, every word in its order, no keeper and no outcome', (size) => {
    const page = printedTraditionsOf(TOWNS[size]);
    expect(page.length).toBeGreaterThan(0);
    for (const rite of page) expect(rite).toMatchObject({ keptBy: null, lastHeld: null, own: false });
    expect(letters(wordsOf(Traditions({ settlement: TOWNS[size], page })).join(' '))).toBe(letters(under('Traditions', tabTraditions(TOWNS[size]))));
  });

  test('a town of the live world: who keeps each, how it was last held, what changed; what is not known leaves its line out', () => {
    const born = TOWNS.city;
    const [first, ...rest] = deriveFoundingTraditions(born);
    const lit = { ...born, traditions: [{ ...first, ownerLabel: 'The Council', ownerKey: 'seat', lastOutcome: 'triumph', suppressedBy: 'save_2',
      mutationLog: [{ year: 4, kind: 'imposition', cause: 'imposed under vassalage to save_9f2' }] }, ...rest.map((r) => ({ ...r, ownerLabel: null, ownerKey: null, lastOutcome: null }))] };
    const page = printedTraditionsOf(lit, { nameById: { save_9f2: 'Oakham' } });
    const whole = page.find((r) => r.name === first.name);
    expect(whole).toMatchObject({ keptBy: 'The Council', lastHeld: 'a triumph', provenance: '1 change recorded: imposed by Oakham, its overlord' });
    expect(whole.word).toMatch(/set aside under an overlord$/);
    const said = wordsOf(Traditions({ settlement: lit, page }));
    expect(said).toContain('Kept by: The Council · Last held: a triumph');
    expect(said).toContain('The traditions this settlement keeps, its founding rite included.');
    expect(said.filter((w) => /Kept by:|Last held:/.test(w)), 'one rite alone has a keeper').toHaveLength(1);
    expect(said.filter((w) => w.includes('–'))).toEqual([]);
  });

  test('a maker\'s own rites stand last, with no week and no description, each known as the maker\'s', () => {
    const page = printedTraditionsOf(TOWNS.city, { customTraditions: RITES });
    const own = page.filter((r) => r.own);
    expect(own.map((r) => r.name)).toEqual(['Lantern Night', 'The Salt Vigil']);
    expect(page.slice(-2)).toEqual(own);
    for (const rite of own) expect(rite).toMatchObject({ when: null, text: '', keptBy: null, lastHeld: null });
    expect(own[1].provenance).toBe('kept since the first tide turned');
  });

  test('none on record says so; without a page there is none', () => {
    expect(printedTraditionsOf(null)).toEqual([]);
    expect(wordsOf(Traditions({ settlement: {}, page: [] })).join(' ')).toBe('No traditions recorded.');
    expect(Traditions({ settlement: {}, page: null })).toBeNull();
  });
});
