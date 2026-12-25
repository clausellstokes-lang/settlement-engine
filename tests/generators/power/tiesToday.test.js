/**
 * tiesToday.test.js: WHAT THE POWERS ARE TO EACH OTHER TODAY, under the grid's law. A birth ends with exactly the ties, the word for stability and
 * the recent conflict that its finished record gives; the ruler's ties are those of the power that rules; a power its maker renamed keeps its own.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { boycottReadsRelation, withConflictRelations } from '../../../src/generators/factionDynamics.js';
import { stabilityAsItStands } from '../../../src/generators/power/stabilityUnderLegitimacy.js';
import { faithStoryTold } from '../../../src/generators/stressNarrative.js';
import { keepsTies, powersAtTheEnd, saidOfPowers, tiesOf } from '../../../src/generators/power/tiesToday.js';
import { standingToday } from '../../../src/generators/power/rosterText.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { GRID_POWER_OF_ROW, powerOfRow } from '../../../src/domain/seat/majorPowers.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const copy = (x) => JSON.parse(JSON.stringify(x));
const rulerOf = (s) => s.powerStructure.factions.find((f) => f.isGoverning);
/** The same record with another power in the seat's row, or the powers' shares set by hand. */
const ruledBy = (s, name) => { const next = copy(s); for (const f of next.powerStructure.factions) f.isGoverning = f.faction === name; return next; };
const sharesOf = (s, shares) => { const next = copy(s); for (const f of next.powerStructure.factions) if (shares[f.faction] !== undefined) f.power = shares[f.faction]; return next; };
const tie = (rows, a, b) => rows.find((r) => r.pair.includes(a) && r.pair.includes(b));
let BORN; let TOWN;
beforeAll(() => {
  BORN = Array.from({ length: 24 }, (_, i) => copy(generateSettlementPipeline({ settType: SIZES[i % 6], _seatLawVersion: 3 }, null, { seed: `ties-today-${i}`, customContent: {} })));
  TOWN = BORN.find((s) => ['Officials', 'Merchants', 'Military', 'Religion', 'Artisans'].every((name) => s.powerStructure.factions.some((f) => f.faction === name)) && !s.stress);
}, 120000);

describe('at a birth', () => {
  test('the record holds what its writers give of it when it is finished', () => {
    let ties = 0;
    for (const s of BORN) {
      const said = saidOfPowers(s);
      expect(s.powerStructure.factionRelationships, s.name).toEqual(copy(said.ties));
      expect(s.powerStructure.stability, s.name).toBe(said.stability);
      expect(s.powerStructure.recentConflict, s.name).toBe(said.recentConflict);
      ties += said.ties.length;
    }
    expect(ties, 'they have ties to speak of').toBeGreaterThan(BORN.length * 2);
  });
  test('a structure its maker pinned, and one of an older law, take their quarrels and nothing else', () => {
    const old = copy(TOWN); delete old.config._seatLawVersion;
    expect(keepsTies(old)).toBe(false);
    for (const [s, held] of [[old, false], [copy(TOWN), true]]) {
      s.powerStructure.factionRelationships[0].narrative = 'As it was written.';
      expect(powersAtTheEnd(s, { held })).toEqual(withConflictRelations(s.powerStructure, s.conflicts));
    }
  });
});

describe('a card and a tie of the same two powers say the same', () => {
  test('soldiers whom the criminals have bought hunt nobody, on the card as in the tie', async () => {
    await loadGenerationLawPayloads();
    const HUNTS = /enough to keep them down|A slow war with the criminals|roughly even with the military/;
    expectNoSeedFailures(collectSeedFailures(['bought-24', 'bought-57', 'bought-69'], (seed) => {
      const s = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed, customContent: {} }));
      const ps = s.powerStructure;
      expect(tie(ps.factionRelationships, 'Military', 'Organized Crime').narrative, seed).toMatch(/have a working arrangement/);
      // on the ties of a hall that nobody bought, the same powers would be at odds
      expect(ps.factions.map((f) => standingToday({ ...ps, factionRelationships: [] }, s.institutions, f.faction)).join(' '), seed).toMatch(HUNTS);
      for (const f of ps.factions) expect(f.desc, `${seed}: ${f.faction}`).not.toMatch(HUNTS);
    }), 'soldiers whom the criminals have bought hunt nobody');
  });
});

describe('the artisans close behind the merchants', () => {
  test('push their decisions through the council where one sits, and through nothing under one who holds the office alone; the sentence stands once', async () => {
    await loadGenerationLawPayloads();
    const born = (config, seed) => copy(generateSettlementPipeline({ ...config, _seatLawVersion: 3 }, null, { seed, customContent: {} }));
    const council = born(birthConfig({ settType: 'village', selectedStresses: [], selectedStressesRandom: false, priorityMilitary: 90 }), 'ck-20');
    const alone = born({ settType: 'town', priorityEconomy: 80 }, 'mayor-4');
    for (const [s, way, end] of [[council, 'council', ' council.'], [alone, 'office', '.']]) {
      expect(s.powerStructure.seat.way).toBe(way);
      expect(s.powerStructure.factions.find((f) => f.faction === 'Merchants').desc.split('The artisans are close behind').slice(1), way).toEqual([`, contesting every pricing and quality-standard decision they try to push through${end}`]);
    }
  });
});

describe('a crisis tells one story', () => {
  const born = (type, settType, seed) => copy(generateSettlementPipeline({ settType, _seatLawVersion: 3, selectedStresses: [type], selectedStressesRandom: false }, null, { seed, customContent: {} }));
  const FAITH = [/^A new faith is gaining ground/, /has fractured|are split in two/, /^An outside authority is requiring/];
  const TOLD = [/^The new faith does not yet have a building/, /^The split is now open/, /^The order to convert came from/];
  test('the split of faith: the recent conflict is the story the crisis tells, read back off its own words', () => {
    const seen = new Set();
    for (let i = 0; i < 9; i += 1) {
      const s = born('religious_conversion', SIZES[i % 6], `one-story-${i}`);
      const at = FAITH.findIndex((line) => line.test(s.stress.summary));
      expect(faithStoryTold(s.stress), s.stress.summary).toBe(at);
      expect(s.powerStructure.recentConflict).toMatch(TOLD[at]);
      expect(saidOfPowers(s).recentConflict).toBe(s.powerStructure.recentConflict);
      // the seat that gave the order to convert has declared itself; in the two other stories it has not
      expect(/It has not done so yet/.test(String(s.powerStructure.seat.desc)), s.stress.summary).toBe(at !== 2);
      seen.add(at);
    }
    expect([...seen].sort()).toEqual([0, 1, 2]);
    expect(faithStoryTold([{ type: 'religious_conversion', summary: 'As its maker wrote it.' }])).toBe(null);
    expect(faithStoryTold(null)).toBe(null);
  }, 60000);
  test('a war that pays and one that does not, on the prices the place holds', () => {
    for (let i = 0; i < 8; i += 1) {
      const s = born('wartime', SIZES[2 + (i % 4)], `one-war-${i}`);
      expect(saidOfPowers(s).recentConflict, s.stress.summary).toBe(s.powerStructure.recentConflict);
    }
  }, 60000);
  test('under occupiers the settlement\'s own government protests, never the occupiers\' office', () => {
    for (const [i, settType] of ['village', 'town', 'city'].entries()) {
      const s = born('occupied', settType, `held-${i}`);
      expect(s.powerStructure.seat.kind).toBe('occupation');
      const { recentConflict } = saidOfPowers(s);
      expect(recentConflict).toBe(s.powerStructure.recentConflict);
      expect(recentConflict).not.toContain(s.powerStructure.seat.name);
    }
  }, 60000);
});

describe('the ties follow the powers', () => {
  test('whoever rules is the one the others stand to', () => {
    for (const f of TOWN.powerStructure.factions.filter((row) => Object.hasOwn(GRID_POWER_OF_ROW, row.faction))) {
      const rows = tiesOf(ruledBy(TOWN, f.faction));
      const beside = ['Military', 'Merchants'].filter((name) => name !== f.faction);
      for (const name of beside) expect(tie(rows, f.faction, name), `${f.faction} rules, ${name} beside it`).toMatchObject({ pair: expect.arrayContaining([f.faction, name]), ratio: expect.any(Number) });
    }
  });
  test('a power much stronger than the ruler takes no orders, and one it holds down does', () => {
    const at = (power) => tie(tiesOf(sharesOf(ruledBy(TOWN, 'Officials'), { Officials: 20, Military: power })), 'Officials', 'Military');
    expect(at(40)).toMatchObject({ type: 'competitive', ratio: 2 });
    expect(at(40).narrative).toContain('no longer takes orders from the Officials');
    expect(at(6).type).toBe('subordinate');
  });
  test('a power its maker renamed is found by what it is', () => {
    const s = ruledBy(TOWN, 'Officials'); const was = tiesOf(s);
    const named = copy(s); const row = named.powerStructure.factions.find((f) => f.faction === 'Merchants');
    Object.assign(row, { faction: 'The Salt League', formerNames: ['Merchants'] });
    expect(powerOfRow(row)).toBe('merchants');
    const now = tiesOf(named);
    expect(now.map((r) => [r.pair.map((name) => (name === 'The Salt League' ? 'Merchants' : name)), r.type, r.ratio])).toEqual(was.map((r) => [r.pair, r.type, r.ratio]));
    expect(tie(now, 'Officials', 'The Salt League').narrative).toContain('the Salt League');
  });
});

describe('the word for stability', () => {
  const REFUSED = "Tense (the hall's orders are refused)";
  const place = (type, extra = {}, category = 'government') => ({ publicLegitimacy: { score: 60, label: 'Approved' }, factions: [{ faction: 'Officials', isGoverning: true, category }, { faction: 'Military', category: 'military' }],
    factionRelationships: [{ pair: ['Officials', 'Military'], type, ratio: 1.6, ...extra }] });
  test('no hall whose orders are refused is stable, and the word goes with the tie', () => {
    expect(stabilityAsItStands('Stable', place('competitive'))).toBe(REFUSED);
    expect(stabilityAsItStands('Stable; new rulers', place('competitive'))).toBe(`${REFUSED}; new rulers`);
    expect(stabilityAsItStands(REFUSED, place('symbiotic'))).toBe('Stable');
    expect(stabilityAsItStands(REFUSED, place('competitive'))).toBe(REFUSED);
  });
  test('the ruler\'s standing speaks first, a crisis keeps its own word, and a place the criminals rule says nothing of it', () => {
    const disputed = { ...place('competitive'), publicLegitimacy: { score: 20, label: 'Legitimacy Crisis', isLegitimacyCrisis: true } };
    expect(stabilityAsItStands('Stable', disputed)).toMatch(/^Tense \(/);
    expect(stabilityAsItStands('Stable', disputed)).not.toBe(REFUSED);
    expect(stabilityAsItStands(stabilityAsItStands('Stable', disputed), place('symbiotic'))).toBe('Stable');
    expect(stabilityAsItStands('Besieged', place('competitive'))).toBe('Besieged');
    expect(stabilityAsItStands('Stable', place('competitive', {}, 'criminal'))).toBe('Stable');
    expect(stabilityAsItStands(null, place('competitive'))).toBe(null);
  });
  test('no birth calls a hall stable whose soldiers take no orders', () => {
    for (const s of BORN) {
      const ruler = rulerOf(s); const armed = s.powerStructure.factions.find((f) => f.category === 'military' && f !== ruler);
      const row = armed && tie(s.powerStructure.factionRelationships, ruler.faction, armed.faction);
      if (row?.type === 'competitive' && ruler.category !== 'criminal') expect(s.powerStructure.stability, s.name).not.toMatch(/^Stable/);
    }
  });
});

describe('the quarrel over the levies', () => {
  test('a pressure line that is the recent conflict is settled with it: the merchants do not stay away from their own sessions', () => {
    const s = generateSettlementPipeline({ settType: 'town', _seatLawVersion: 3, _randomizePriorities: true }, null, { seed: 'levy-181', customContent: {} });
    expect(rulerOf(s).faction).toBe('Merchants');
    expect(s.pressureSentence).toBe(s.powerStructure.recentConflict);
    expect(s.pressureSentence).toContain('The smaller traders say the rich ones');
  });
  const said = 'The Town Mayor has been debating market levies for three months. The merchants have stopped attending the sessions. Each side behaves as if it had already won.';
  const at = (type, direction = 'stable') => [{ pair: ['Officials', 'Merchants'], type, direction }];
  test('the merchants stay away, argue, or rule themselves: each has its own sentence, there and back', () => {
    const settled = boycottReadsRelation(said, at('dependent'), 'Officials', 'Merchants');
    const theirs = boycottReadsRelation(said, [], 'Merchants', 'Merchants');
    expect(settled).toContain('have argued against every one of them');
    expect(theirs).toContain('The smaller traders say the rich ones mean to pay the least');
    for (const line of [said, settled, theirs]) {
      expect(boycottReadsRelation(line, at('competitive', 'escalating'), 'Officials', 'Merchants')).toBe(said);
      expect(boycottReadsRelation(line, at('dependent'), 'Officials', 'Merchants')).toBe(settled);
      expect(boycottReadsRelation(line, [], 'Merchants', 'Merchants')).toBe(theirs);
      expect(line).toContain('has been debating market levies');
    }
  });
  test('merchants its maker renamed are the merchants still; any other conflict, and an older law, stand as they are', () => {
    expect(boycottReadsRelation(said, [{ pair: ['Officials', 'The Salt League'], type: 'dependent', direction: 'stable' }], 'Officials', 'The Salt League')).toContain('have argued against');
    expect(boycottReadsRelation('Two families are at odds over a well.', at('dependent'), 'Officials', 'Merchants')).toBe('Two families are at odds over a well.');
    expect(boycottReadsRelation(said, [{ pair: ['Town Council', 'Merchant Guilds'], type: 'competitive', direction: 'stable' }], 'Town Council')).toBe(said);
    expect(boycottReadsRelation(said, [{ pair: ['Town Council', 'Merchant Guilds'], type: 'dependent', direction: 'stable' }], 'Town Council')).toContain('have argued against');
  });
});
