/**
 * ROUND THREE (the chair's ruling on the increment's #176, #303 and #856; ROUND-3-CUT-INCREMENT at fe6d5b741): ONE HOME FOR
 * WHAT A PERSON WANTS — the person's own goal, as the card prints it. The Tonight sheet printed the crisis role's line
 * (CAST_WANTS) over the card's own goal:
 *   rpf-metropolis-wartime-13   Narantuya Tanghud (defends): "Wants to hold the line through the war with fewer hands than
 *                               the line needs." — her card: "Find one person willing to speak against Dogshin Kipchak …";
 *   rpf-city-succession_void+politically_fractured-13  Drusilla Pacuvius (instigator): "Wants to keep the pressure on until
 *                               the seat gives way …" where the seat has given way (the town re-cast at 65dc92af9: its
 *                               instigator now Publicola Maximus, the pin re-keyed to him by identity);
 *   rpf-village-politically_fractured-13  Eudoxia Bryennios (instigator): "Wants to use this crisis to take the seat for
 *                               themselves." — her card: "Pay someone back for a wrong done to them."
 * Measured on the census's 720 and the readers' 80 (app shape) at 0570b3441: 406 of 427 cast people carry a goal of their
 * own, every one overprinted. The role's line now prints only for a cast person whose card carries none (the 21 there,
 * every one a minted temporary lever-holder: the GUARD towns below), and only where the town leaves it true.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { CAST_WANTS, castWantOf, composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { crisisCastSenseFindings } from '../../src/domain/coherence/crisisFactFindings.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** The readers' shape (rpf-: the increment's render.rw3.jsx) and the census's (r2s-: births.mjs). */
const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
function cfgFor(seed) {
  let m = seed.match(/^rpf-(\w+)-([a-z_+]+)-(\d+)$/);
  if (m) return birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true });
  m = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...dials, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
  throw new Error(seed);
}
// RE-AIMED 2026-12-22 (the grid's law): the city and village were -13 (they cast no person on the sheet now); -1 and -11 are the
// lowest of each family whose sheet does
const READERS = ['rpf-metropolis-wartime-13', 'rpf-city-succession_void+politically_fractured-1', 'rpf-village-politically_fractured-2']; // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): the village was -11, which casts no person now; -2 is the lowest of its family that does
// GUARD towns: a cast person with no goal of their own still voices the role's line (the minted temporary lever-holders).
const GUARDS = ['r2s-plague_onset-thorp-0', 'r2s-monster_pressure-village-1'];
/** @type {Record<string, any>} */
const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of [...READERS, ...GUARDS]) born[seed] = generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} });
}, 300_000);

/** Does the card carry a goal of its own (what it prints after "Wants")? @param {any} npc */
const hasOwnGoal = (npc) => !!String((npc?.goal && typeof npc.goal === 'object' ? (npc.goal.short || npc.goal.long) : npc?.goal) || '').trim();
/** @param {unknown} v */
const bare = (v) => String(v || '').replace(/^to\s+/i, '').replace(/[.!?]$/, '').toLowerCase();
/** @param {any} s @param {string} name */
const npcNamed = (s, name) => (s.npcs || []).find((n) => n.name === name);

describe('ROUND THREE · the Tonight sheet voices a cast person with the card\'s own goal', () => {
  it('the readers\' three towns: each cast person with a goal of their own wants that goal, never a role\'s line', () => {
    expectNoSeedFailures(collectSeedFailures(READERS, (seed) => {
      const s = born[seed];
      const cast = composeTonightSheet(s).people.filter((p) => p.why === 'cast');
      expect(cast.length, seed).toBeGreaterThan(0);
      for (const p of cast) {
        const npc = npcNamed(s, p.name);
        expect(hasOwnGoal(npc), `${seed} ${p.name}`).toBe(true);
        if (p.says === 'want') expect(bare(p.line), `${seed} ${p.name}`).toBe(bare(npc.goal.short || npc.goal.long));
      }
    }), 'each cast person wants their own goal');
  });

  it('the three lines the reader read are gone, and the cards\' own goals print in their place', () => {
    const by = (seed, name) => composeTonightSheet(born[seed]).people.find((p) => p.name === name);
    // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): the same town's defender (was Beyrek of the Döger), and the village above (was Three Water)
    expect(by('rpf-metropolis-wartime-13', 'Udret of the Döger')?.line).toBe('keep unit cohesion as conscription pulls away experienced soldiers and replaces them with frightened substitutes.');
    // RE-KEYED BY IDENTITY (TAIL-CRISIS-7): the same town's instigator. JOIN-4 · point 2 (65dc92af9, lane/upkeep-monotone at
    // 0ca0bbe94, the defence rating's rebuild, whose declared moves shift pins: its merge LISTS them) re-cast the town: its
    // instigator is now Publicola Maximus, and Drusilla Pacuvius is off the sheet. He prints his card's own goal in the
    // place of the role's line, as she did (the first test holds every cast person of the town to their own goal).
    // the lit birth's value (the flip, 2026-11-23, CLOSE-5 F-SEAT), RE-KEYED BY IDENTITY again: lit the town re-casts its
    // instigator as Severus Sabinus (the miller; Publicola Maximus is off the sheet), and the sheet voices his card's own
    // words (its secret), never the role's line (was: Publicola Maximus, /^do Iulia Laenas a favour /)
    // RE-AIMED 2026-12-22 (the grid's law): the two readers' towns above (was Severus Sabinus and Eudoxia Bryennios)
    // RE-AIMED 2026-12-24 (the owner's yes of 2026-12-23: the people a crisis hits hardest want something because of it): the instigator's
    // card says it itself now, so the sheet and the card agree (was: 'make sure every decision of Organized Crime this season ...')
    const instigator = 'Hierophon son of Herakleides';
    expect(by('rpf-city-succession_void+politically_fractured-1', instigator)?.line).toBe('use this crisis to take the seat for himself.');
    expect(npcNamed(born['rpf-city-succession_void+politically_fractured-1'], instigator).goal.short).toBe('Use this crisis to take the seat for himself.');
    // RE-KEYED BY IDENTITY 2026-12-24 (63a3c7d1b1, a power's figure follows the institutions behind it): the village's instigator is the
    // watch sergeant now, with a goal of the same kind (was Aina Ajikẹ, 'find one person willing to speak against Ilọri Ariyọ ...')
    expect(by('rpf-village-politically_fractured-2', 'Ige Adigun')?.line).toBe('catch Ilọri Ariyọ with something from the underground network on them, in front of witnesses.');
  });

  // RE-AIMED 2026-12-24 (the owner's yes of 2026-12-23): at a birth a stand-in's card wants it itself now; a settlement saved before then
  // still holds stand-ins without a want, so the guard takes the want off the card and asks the sheet again
  it('GUARD: a cast person whose card carries no goal still voices the role\'s line, true of the role', () => {
    expectNoSeedFailures(collectSeedFailures(GUARDS, (seed) => {
      const own = born[seed].npcs.find((n) => n.temporary && hasOwnGoal(n));
      expect(own, seed).toBeDefined();
      const s = { ...born[seed], npcs: born[seed].npcs.map((n) => { const { goal: _own, ...bareCard } = n; return n === own ? bareCard : n; }) };
      const p = composeTonightSheet(s).people.find((x) => x.why === 'cast' && !hasOwnGoal(npcNamed(s, x.name)));
      expect(p, seed).toBeDefined();
      expect(p.says, seed).toBe('want');
      // R2-CODE-B-12, ruling (c): the scarce good is one the town has. r2s-monster_pressure-village-1 keeps no walls and
      // no standing force, so its stand-in wants shelter, never guards (tests/domain/crisisStandInWords.test.js).
      const scarce = { 'r2s-plague_onset-thorp-0': 'medicine', 'r2s-monster_pressure-village-1': 'shelter' }[seed];
      expect(p.line, seed).toMatch(new RegExp(`^(decide who gets the|share out the) ${scarce}\\b`));
      expect(bare(own.goal.short), seed).toMatch(new RegExp(`^(decide who gets the|share out the) ${scarce}\\b`));
    }), 'a goal-less cast person voices the role line');
  });

  it('the Tonight cast reads back clean: no want over a goal, no role line the writer would not fill', () => {
    expectNoSeedFailures(collectSeedFailures([...READERS, ...GUARDS], (seed) => {
      expect(crisisCastSenseFindings(born[seed]).filter((f) => /^want_not_/.test(f.detail)), seed).toEqual([]);
    }), 'the Tonight cast reads back clean');
  });
});

describe('ROUND THREE · a role\'s line is said only where the town leaves it true (castWantOf)', () => {
  it('a seat that stands empty never "gives way" or "fails": the pool resolves draw-free to the line that holds', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const held = castWantOf('instigator', id, 'succession_void', '', 'Noble Families');
      const empty = castWantOf('instigator', id, 'succession_void', '', 'Noble Families', { seatEmpty: true });
      expect(CAST_WANTS.instigator.map((w) => w.text)).toContain(held);
      expect(empty).toBe(CAST_WANTS.instigator.find((w) => w.id === 'instigator.2')?.text); // point 121: read by id
    }
  });
  it('a line naming the person\'s house is never said of a person with none ("their house")', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const lever = castWantOf('lever', id, 'famine', '', '');
      const defender = castWantOf('defender', id, 'under_siege', '', '');
      expect(defender).toBe('hold the line through the siege with the people they have.');
      expect(lever).toMatch(/^(decide who gets the food|share out the food)/);
      // anchored: both lines are asserted to their exact admitted text on the two lines just above
      expect([lever, defender].join(' ')).not.toMatch(/their house|\{house\}/);
    }
  });
  it('the raids never "takes": a singular verb is not said of a plural crisis', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const want = castWantOf('brunt', id, 'monster_pressure', '', 'Elder Council');
      expect(want).toMatch(/the people of the Elder Council/);
      // anchored: the same want is asserted to name its house on the line just above
      expect(want).not.toMatch(/the raids takes/);
    }
  });
});
