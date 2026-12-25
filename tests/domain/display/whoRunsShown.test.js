/**
 * tests/domain/display/whoRunsShown.test.js: "WHO REALLY RUNS THIS TOWN" SAYS EACH FACT ONCE.
 *
 * The owner's words of 2026-12-25: the page said twice who the ruling three are ("considered the top three in the ruling power, unless
 * who really rules is not what it seems whether by ranking or captured by a criminal organization") and twice who leads the criminals
 * ("once in power the second in who is handled by whom"). The page, the book and the journal print this part through
 * domain/display/whoRunsShown.js, so its laws are held here once for all three: on a view written by hand, and on born settlements.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { agentWords, whoRunsShownOf, WHO_RUNS_HEADS } from '../../../src/domain/display/whoRunsShown.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';

/** @param {string} id @param {string} name @param {string} [title] @param {string} [house] */
const face = (id, name, title = '', house = '') => ({ id, name, title, house });

/**
 * A hall of three, two of them captured: Ada, who leads it, through nobody a page may name; Cay, the third, through Ivo. Bram, the second, is
 * free and serves the Merchants in the open. The Knives are led by Zeno, who handles nobody himself.
 */
const VIEW = /** @type {any} */ ({
  ruler: 'Town Council', tierNoun: 'town',
  hall: { rung: 'corrupted', label: 'Corrupted', line: 'The criminals have friends in the hall.' },
  rulingThree: [
    { rank: 1, ...face('a', 'Ada Vell', 'the mayor'), openPowers: [], answersTo: { guild: 'The Knives', handler: null }, lends: [], serves: [] },
    { rank: 2, ...face('b', 'Bram Coil', 'the clerk'), openPowers: [{ powerName: 'Merchant Guilds', rank: 2 }], answersTo: null, lends: [], serves: [{ powerName: 'Merchant Guilds', line: 'Bram Coil also serves the Merchants.' }] },
    { rank: 3, ...face('c', 'Cay Lisk', 'the bailiff'), openPowers: [], answersTo: { guild: 'The Knives', handler: 'Ivo Marsh' }, lends: [], serves: [] },
  ],
  answers: [{
    guild: 'The Knives', kind: 'power', boss: face('z', 'Zeno Pike', 'the boss', 'Black market'),
    handlers: [{ ...face('i', 'Ivo Marsh', 'the fence', 'Black market'), agents: [
      { ...face('e', 'Abel Nock', 'the miller', 'Mill'), via: 'front', brings: 'a front', tie: 'paid by the month' },
      { ...face('c', 'Cay Lisk', 'the bailiff'), via: 'retainer', brings: 'word of the hall', tie: null },
    ] }],
  }],
  fronts: [{ ...face('e', 'Abel Nock', 'the miller', 'Mill'), guild: 'The Knives', handler: 'Ivo Marsh' }, { ...face('f', 'Fay Orme', 'the brewer', 'Brewery'), guild: 'The Knives', handler: null }],
  boosts: [
    { powerName: 'The Knives', base: 10, boost: 4, effective: 14, bound: false, hidden: true, line: 'the boost of the Knives' },
    { powerName: 'Merchant Guilds', base: 20, boost: 5, effective: 25, bound: false, hidden: false, line: 'the boost of the Merchants' },
  ],
  hunts: null,
});
const RECORD = { name: 'Testford', tier: 'town', institutions: [] };
const MORE = /^much stronger than (?:its|their) own members make (?:it|them)$/;

describe('who really runs this town, each fact once: a view written by hand', () => {
  const shown = /** @type {NonNullable<ReturnType<typeof whoRunsShownOf>>} */ (whoRunsShownOf(VIEW, RECORD));

  it('no view, nothing shown', () => {
    expect(whoRunsShownOf(null, RECORD)).toBe(null);
  });

  it('a captured ruler stands once, with their place in the ruling power, before those who are not of it', () => {
    const [knives] = shown.answers;
    expect(shown.answers).toHaveLength(1);
    expect(knives.guild).toBe('The Knives');
    // Ada leads the hall, so the row she stands in comes first, though no page may name who handles her
    expect(knives.handled.map((h) => h.through?.name ?? null)).toEqual([null, 'Ivo Marsh']);
    expect(knives.handled[0].agents.map((a) => a.name)).toEqual(['Ada Vell']);
    expect(knives.handled[1].agents.map((a) => a.name)).toEqual(['Cay Lisk', 'Abel Nock']);
    expect(knives.handled[0].agents[0].place).toMatch(/Council/);
    expect(knives.handled[1].agents[0].place).toMatch(/^third /);
    expect(knives.handled[1].agents[1].place).toBe('');
  });

  it('who leads a criminal power is told by its own row under "The powers", not here', () => {
    expect(JSON.stringify(shown)).not.toContain('Zeno Pike');
  });

  it('a house that fronts stands once: with its keeper where they are named, else under "The fronts"', () => {
    expect(shown.fronts.map((f) => f.name)).toEqual(['Fay Orme']);
  });

  it('a free ruler is named only where they serve another power, and nothing says who the three are', () => {
    expect(shown.serves).toEqual([{ powerName: 'Merchant Guilds', lines: ['Bram Coil also serves the Merchants.'], strength: expect.stringMatching(MORE) }]);
    expect(JSON.stringify(shown.answers)).not.toContain('Bram Coil');
  });

  it('how much a power gains from a ruler is said once, beside its name', () => {
    expect(shown.answers[0].strength).toMatch(MORE);
    expect(JSON.stringify(shown).match(/own members make/g)).toHaveLength(2);
  });

  it('what stands after an agent: what they bring, then why they serve; either may be missing', () => {
    expect(agentWords(/** @type {any} */ ({ brings: 'a front', tie: 'paid by the month' }))).toBe(' · brings a front · paid by the month');
    expect(agentWords(/** @type {any} */ ({ brings: '', tie: 'paid by the month' }))).toBe(' · paid by the month');
    expect(agentWords(/** @type {any} */ ({ brings: 'a front', tie: null }))).toBe(' · brings a front');
    expect(agentWords(/** @type {any} */ ({ brings: '', tie: null }))).toBe('');
  });

  it('its headings, the same on the page, in the book and in the journal', () => {
    expect(WHO_RUNS_HEADS).toEqual({ hall: 'The hall and the criminals', answers: 'Who answers to whom', fronts: 'The fronts', serves: 'Who else the rulers serve' });
  });
});

describe('who really runs this town, each fact once: born settlements of every size', () => {
  /** @type {Array<{ at: string, view: any, shown: NonNullable<ReturnType<typeof whoRunsShownOf>> }>} */
  const born = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      for (let i = 0; i < 6; i++) {
        const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed: `who-runs-${settType}-${i}`, customContent: {} });
        const view = dmPowerViewOf(s);
        const shown = whoRunsShownOf(view, s);
        if (shown) born.push({ at: `${settType} ${i} ${s.name}`, view, shown });
      }
    }
  }, 180000);
  const agentsOf = (/** @type {any} */ shown) => shown.answers.flatMap((/** @type {any} */ g) => g.handled.flatMap((/** @type {any} */ h) => h.agents));

  it('the ground holds: some ruler answers to criminals, some ruler serves another power', () => {
    expect(born.length).toBeGreaterThan(24);
    expect(born.some(({ view }) => view.rulingThree.some((/** @type {any} */ f) => f.answersTo))).toBe(true);
    expect(born.some(({ shown }) => shown.serves.length > 0)).toBe(true);
  });

  it('every ruler who answers to criminals stands once among those who answer, with their place', () => {
    for (const { at, view, shown } of born) {
      for (const f of view.rulingThree.filter((/** @type {any} */ x) => x.answersTo)) {
        const rows = agentsOf(shown).filter((/** @type {any} */ a) => a.id === f.id);
        expect(rows, `${at}: ${f.name}`).toHaveLength(1);
        expect(rows[0].place, `${at}: ${f.name}`).not.toBe('');
      }
    }
  });

  it('every other power a ruler belongs to is told, and told once', () => {
    for (const { at, view, shown } of born) {
      for (const f of view.rulingThree) for (const m of f.openPowers) {
        const told = shown.serves.filter((x) => x.powerName === m.powerName).flatMap((x) => x.lines).filter((line) => line.includes(f.name));
        expect(told, `${at}: ${f.name} in ${m.powerName}`).toHaveLength(1);
      }
    }
  });

  it('nobody is named twice under "Who answers to whom", and no power gains twice', () => {
    for (const { at, view, shown } of born) {
      const names = shown.answers.flatMap((g) => g.handled.flatMap((h) => [h.through?.name, ...h.agents.map((a) => a.name)])).filter(Boolean);
      expect(new Set(names).size, `${at}: ${names.join(', ')}`).toBe(names.length);
      for (const b of view.boosts) {
        const said = [...shown.answers.filter((g) => g.guild === b.powerName), ...shown.serves.filter((x) => x.powerName === b.powerName)].filter((x) => x.strength);
        expect(said, `${at}: ${b.powerName}`).toHaveLength(1);
      }
    }
  });

  it('a house that fronts is told where its keeper is, never a second time under "The fronts"', () => {
    for (const { at, shown } of born) {
      const told = new Set(agentsOf(shown).map((/** @type {any} */ a) => a.id));
      expect(shown.fronts.filter((f) => told.has(f.id)).map((f) => f.name), at).toEqual([]);
    }
  });
});
