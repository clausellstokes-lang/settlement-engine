/** @vitest-environment jsdom */
/**
 * tests/store/personRenameHeldForms.test.js — POINT 124d, K12-S2 AND K12-S4 (the thirteenth chair's rulings of 09:58 and 10:35
 * UTC on 2026-11-30, on READER 124d's stopper 2 and its row 8). Through the REAL store (`renameNPC`, `renameFaction`), on born
 * towns, the reader's acts as it ran them.
 *
 * K12-S2: THE SHIELD KNOWS ANOTHER NAME BY EVERY FORM THE GENERATOR PRINTS IT IN. A person's rename never rewrites another
 * stored name in any printed form: another person's stripped possessive ("Masao Deng the brewer's") and bare base in a goal
 * keyed to that person, a power's article form ("the Tukaram Kapoor Company"), another person's later mention ("Petrov").
 * Where the OLD name is itself another entity's printed form and a text does not say by id whom it means, nothing moves there
 * (the do-nothing rule, fail closed); a goal keyed by id to the renamed person still moves.
 * K12-S4 (row 8): where the NEW name is a name another stored entity holds (a person, a house, a power, the town, in any printed
 * form), the sentence cascade does not run (the card's name moves, as on the line), so the rename back is byte for byte.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { refusedThenAsTheLine, renameAsTheLineWhereRefused } from '../helpers/refusedRenameLegacyRoad.js'; // CUT-3 (K12-S22 (2)): a set-up act the guard now refuses, asserted refused, then the line's road
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const SAVE = 'save-k12-s2';
const NEW = 'Odalric Venn';
const V_CONFIG = Object.freeze({ settType: 'village', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.town297 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-297', customContent: {} }); // K12-S2's first case, re-keyed (FAITH-CURE D-4)
  born.hamlet139 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} });
  born.hamlet118 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-118', customContent: {} });
  born.hamlet8 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-8', customContent: {} });
  born.village99 = generateSettlementPipeline(birthConfig(V_CONFIG), null, { seed: 'dp-village-99', customContent: {} });
}, 120_000);

/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {unknown} v @returns {string[]} */
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const S = () => useStore.getState();
const live = () => clone(S().settlement);
/** @param {any} rec */
function open(rec) {
  const entry = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' };
  useStore.setState((s) => { s.savedSettlements = [entry]; });
  S().hydrateFromSave(entry);
}
/** @param {any} rec @param {string} name */ const idx = (rec, name) => (rec.npcs || []).findIndex((/** @type {any} */ n) => n.name === name);
/** every goal text keyed by id to `id` @param {any} rec @param {string} id */
const keyedTo = (rec, id) => (rec.npcs || []).flatMap((/** @type {any} */ n) => ['short', 'long'].filter((w) => n.goal?.intent?.[w]?.target?.kind === 'npc' && n.goal.intent[w].target.id === id).map((w) => String(n.goal[w])));

describe('K12-S2: the shield knows another name by every form the generator prints it in (the reader\'s acts, through the store)', () => {
  // RE-KEYED BY IDENTITY (FAITH-CURE D-4, the fifteenth chair's floor ruling of 2026-12-05): D-4 re-dealt dp-town-2's council and
  // ties, and the brewer's possessive no longer prints there (the factor's does). The same case on the lowest dp-town that holds
  // it: Markazmahal (dp-town-297), two Dalila al-Wahabis, the innkeeper's possessive printed, a goal keyed to the tavern keeper
  // naming the bare base.
  it('C dp-town-297: the tavern keeper\'s bracket dropped, then renamed: the INNKEEPER\'s possessive and the innkeeper\'s keyed goals never move', async () => {
    const BASE = 'Dalila al-Wahabi'; const DROPPED = `${BASE} (the tavern keeper)`; const OTHER = `${BASE} (the innkeeper)`;
    const bare = new RegExp(`${BASE}(?! \\()`, 'g');
    open(born.town297);
    expect(live().name).toBe('Markazmahal');
    const other = live().npcs.find((/** @type {any} */ n) => n.name === OTHER);
    expect(other && idx(live(), DROPPED) >= 0, 'the premise: two Dalila al-Wahabis').toBeTruthy();
    expect(strings(live()).some((t) => t.includes(`${BASE} the innkeeper's`)), 'the premise: the innkeeper\'s possessive is printed').toBe(true);
    const othersGoals = keyedTo(live(), other.id);
    const dropped = live().npcs.find((/** @type {any} */ n) => n.name === DROPPED);
    const droppedsGoals = keyedTo(live(), dropped.id);
    expect(droppedsGoals.some((g) => new RegExp(`${BASE}(?! \\()`).test(g)), 'the premise: a goal keyed to the tavern keeper names the bare base').toBe(true);
    await refusedThenAsTheLine(useStore, idx(live(), DROPPED), BASE);
    await renameAsTheLineWhereRefused(useStore, idx(live(), BASE), NEW);
    const after = live();
    expect(strings(after).filter((t) => t.includes(`${NEW} the innkeeper's`)), 'the other person\'s possessive').toEqual([]);
    expect(keyedTo(after, other.id), 'every goal keyed to the innkeeper').toEqual(othersGoals);
    expect(keyedTo(after, dropped.id), 'the goal keyed BY ID to the renamed tavern keeper moves (it says whom it means)').toEqual(droppedsGoals.map((g) => g.replace(bare, NEW)));
  });
  it('C dp-town-2: the brewer\'s bracket dropped, then renamed: a goal KEYED BY ID to the warehouse factor never moves', async () => {
    open(born.town2);
    const factor = live().npcs.find((/** @type {any} */ n) => n.name === 'Masao Deng (the warehouse factor)');
    const factorsGoals = keyedTo(live(), factor.id);
    expect(factorsGoals.some((g) => g.includes('Masao Deng')), 'the premise: a goal keyed to the factor names Masao Deng').toBe(true);
    await refusedThenAsTheLine(useStore, idx(live(), 'Masao Deng (the brewer)'), 'Masao Deng');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Masao Deng'), NEW);
    expect(keyedTo(live(), factor.id), 'every goal keyed to the warehouse factor').toEqual(factorsGoals);
  });
  it('C dp-hamlet-139: "Fang Sun (the stable keeper)" to "Fang Sun" to a new name: the goals keyed by id to Fang Sun (the dairy farmer) never move', async () => {
    open(born.hamlet139);
    const farmer = live().npcs.find((/** @type {any} */ n) => n.name === 'Fang Sun (the dairy farmer)');
    const farmersGoals = keyedTo(live(), farmer.id);
    expect(farmersGoals.filter((g) => g.includes('Fang Sun')).length, 'the premise: goals keyed to the farmer name Fang Sun').toBeGreaterThan(0);
    await refusedThenAsTheLine(useStore, idx(live(), 'Fang Sun (the stable keeper)'), 'Fang Sun');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Fang Sun'), NEW);
    expect(keyedTo(live(), farmer.id), 'every goal keyed to the dairy farmer').toEqual(farmersGoals);
  });
  it('V dp-village-99: a power the DM named "The Tukaram Kapoor Company", then Tukaram Kapoor renamed: the power\'s name moves in NO form', async () => {
    open(born.village99);
    const fi = live().powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Elder Council');
    expect(fi >= 0 && idx(live(), 'Tukaram Kapoor') >= 0, 'the premise: the Elder Council and Tukaram Kapoor').toBe(true);
    await S().renameFaction(fi, 'The Tukaram Kapoor Company');
    expect(strings(live()).some((t) => t.includes('the Tukaram Kapoor Company')), 'the premise: a sentence prints the power\'s article form').toBe(true);
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Tukaram Kapoor'), NEW);
    const after = live();
    expect(after.powerStructure.factions[fi].faction).toBe('The Tukaram Kapoor Company');
    expect(strings(after).filter((t) => t.includes(`${NEW} Company`)), 'the power\'s name, in any form').toEqual([]);
  });
  it('C dp-hamlet-8: a person renamed "Petrov" (another man\'s later mention), then renamed again: Vasili Petrov\'s later mention never moves', async () => {
    open(born.hamlet8);
    const line = strings(live()).find((t) => /Vasili Petrov's position, and Petrov wants/.test(t));
    expect(line && idx(live(), 'Vesna Aleksandrov') >= 0, 'the premise: Vasili Petrov\'s later mention, and Vesna Aleksandrov').toBeTruthy();
    await refusedThenAsTheLine(useStore, idx(live(), 'Vesna Aleksandrov'), 'Petrov');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Petrov'), 'Bjorn Halvard');
    expect(strings(live()).filter((t) => t.includes('Bjorn Halvard wants')), 'another man\'s later mention').toEqual([]);
    expect(strings(live()).includes(/** @type {string} */ (line)), 'the sentence stands as born').toBe(true);
  });
});

describe('K12-S4 (row 8): a rename to a name another stored entity holds runs no sentence cascade, and the rename back is byte for byte', () => {
  for (const what of ['house', 'power', 'power\'s article form', 'town']) {
    it(`V dp-village-99: a person renamed to the ${what}'s name, and back`, async () => {
      open(born.village99);
      const pre = live(); const who = 'Tukaram Kapoor'; const i = idx(pre, who);
      const target = what === 'house' ? pre.institutions[0].name : what === 'power' ? pre.powerStructure.factions[0].faction : what === 'town' ? pre.name : `The ${pre.powerStructure.factions[0].faction.replace(/^The\s+/, '')}`;
      expect(strings(pre).filter((t) => t !== who && t.includes(who)).length, 'the premise: sentences name the person').toBeGreaterThan(0);
      await renameAsTheLineWhereRefused(useStore, i, target);
      expect(live().npcs[i].name, 'the card\'s name moves').toBe(target);
      expect(strings(live()).filter((t) => t !== who && t.includes(who)).length, 'no sentence moved').toBe(strings(pre).filter((t) => t !== who && t.includes(who)).length);
      await renameAsTheLineWhereRefused(useStore, i, who);
      expect(JSON.stringify(live()), 'and back, byte for byte').toBe(JSON.stringify(pre));
    });
  }
});

describe('K12-S5: a BRACKET DROPPED runs the cascade (the do-nothing rule fires only on another entity\'s FULL stored name); after it, S2\'s fail-closed rule governs', () => {
  // The thirteenth chair's ruling K12-S5 (12:42 UTC), on READER 124d's census (probe 14): the reader's three steps on one town,
  // C dp-town-2: "Masao Deng (the warehouse factor)" beside "Masao Deng (the brewer)".
  const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)';
  /** the brewer's printed forms and keyed goals, as a fingerprint @param {any} rec @param {string} brewerId */
  const brewerPrint = (rec, brewerId) => JSON.stringify({ full: strings(rec).filter((t) => t !== BREWER && t.includes(BREWER)), poss: strings(rec).filter((t) => t.includes('Masao Deng the brewer\'s')), goals: keyedTo(rec, brewerId) });
  const notKeys = (/** @type {any} */ rec, /** @type {string} */ name) => strings(rec).filter((t) => t !== name && t.includes(name));
  it('step 1, THE DROP: the factor\'s sentences follow, save a leaf with no id, left AS BORN (K12-S7); the brewer\'s forms and keyed goals moved 0', async () => {
    open(born.town2); const pre = live(); const brewer = pre.npcs.find((/** @type {any} */ n) => n.name === BREWER);
    expect(notKeys(pre, FACTOR).length, 'the premise: sentences name the factor in full').toBeGreaterThan(0);
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng');
    const after = live();
    // K12-S7 (the thirteenth chair's ruling of 15:34 UTC) narrows "left nowhere": a leaf with no id that names the factor in full is
    // left exactly as born (the drop writes a base the brewer holds), so the old bracketed name stands only in a leaf born so.
    const bornLeaves = new Set(notKeys(pre, FACTOR));
    expect(notKeys(after, FACTOR).filter((t) => !bornLeaves.has(t)), 'the old bracketed name, outside a leaf left as born').toEqual([]);
    expect(notKeys(after, FACTOR).length, 'fewer than at birth: the keyed homes moved').toBeLessThan(bornLeaves.size);
    expect(strings(after).filter((t) => t.includes('Masao Deng the warehouse factor\'s')), 'its stripped possessive').toEqual([]);
    expect(brewerPrint(after, brewer.id), 'the brewer\'s forms and goals').toBe(brewerPrint(pre, brewer.id));
  });
  it('step 2, THE PUT-BACK: the brewer\'s forms and keyed goals moved 0; the factor\'s keyed goals come back byte for byte', async () => {
    open(born.town2); const pre = live(); const brewer = pre.npcs.find((/** @type {any} */ n) => n.name === BREWER); const factor = pre.npcs.find((/** @type {any} */ n) => n.name === FACTOR);
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Masao Deng'), FACTOR);
    expect(brewerPrint(live(), brewer.id)).toBe(brewerPrint(pre, brewer.id));
    expect(keyedTo(live(), factor.id)).toEqual(keyedTo(pre, factor.id));
  });
  it('step 3, THE SECOND RENAME (drop, then a free name): another person\'s sentences rewritten 0', async () => {
    open(born.town2); const pre = live(); const brewer = pre.npcs.find((/** @type {any} */ n) => n.name === BREWER);
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Masao Deng'), NEW);
    expect(brewerPrint(live(), brewer.id)).toBe(brewerPrint(pre, brewer.id));
  });
  it('L2 IN ONE ACT (V dp-city-143): "Rong Xu (the lady)" renamed "Rong Xu", the FULL stored name of a plain Rong Xu: the card\'s name moves and no sentence moves (the do-nothing rule)', async () => {
    const v143 = generateSettlementPipeline(birthConfig({ ...V_CONFIG, settType: 'city' }), null, { seed: 'dp-city-143', customContent: {} });
    open(v143); const pre = live();
    expect(idx(pre, 'Rong Xu (the lady)') >= 0 && idx(pre, 'Rong Xu') >= 0, 'the premise: a bracketed and a plain Rong Xu').toBe(true);
    const i = idx(pre, 'Rong Xu (the lady)');
    await refusedThenAsTheLine(useStore, i, 'Rong Xu');
    const after = live();
    expect(after.npcs[i].name).toBe('Rong Xu');
    expect(notKeys(after, 'Rong Xu (the lady)').length, 'no sentence moved').toBe(notKeys(pre, 'Rong Xu (the lady)').length);
  }, 60_000);
});

describe('T2 (the chair\'s word of 12:30 UTC; READER 124d\'s landed-rules run): the TOWN\'s rename never rewrites a power\'s article form', () => {
  it('C dp-town-0: the power "Town Council" renamed "The Xiaxian Company", then the town renamed "Quillmarsh": no sentence says "the Quillmarsh Company"', async () => {
    const town0 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-0', customContent: {} });
    open(town0);
    const fi = live().powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Town Council');
    expect(fi >= 0 && live().name === 'Xiaxian', 'the premise').toBe(true);
    await S().renameFaction(fi, 'The Xiaxian Company');
    expect(strings(live()).some((t) => t.includes('the Xiaxian Company')), 'the premise: the article form is printed').toBe(true);
    await S().renameSettlement(SAVE, 'Quillmarsh');
    const after = live();
    expect(after.powerStructure.factions[fi].faction).toBe('The Xiaxian Company');
    expect(strings(after).filter((t) => /the Quillmarsh Company/i.test(t)), 'the power\'s name, in any form').toEqual([]);
  }, 60_000);
});

describe('K12-S6: an EDGE sentence says whom it means by the edge\'s own ids (the thirteenth chair\'s ruling of 15:10 UTC)', () => {
  // After a bracket drop two people print by the same words ("Masao Deng"). An edge sentence on an edge whose own `from` / `to`
  // hold the renamed person and NO namesake means that person, as a goal's keyed target does: it moves with the person. An edge
  // that also holds a namesake does not move (the limit, for the ids point).
  const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)';
  /** the edges of `rec` holding the id `a` and not the id `b`, as their two sentences @param {any} rec @param {string} a @param {string} b */
  const edgesOf = (rec, a, b) => (rec.relationships || []).filter((/** @type {any} */ e) => [e.from, e.to].includes(a) && ![e.from, e.to].includes(b)).map((/** @type {any} */ e) => [e.description, e.tension]);
  const both = (/** @type {any} */ rec, /** @type {string} */ a, /** @type {string} */ b) => (rec.relationships || []).filter((/** @type {any} */ e) => [e.from, e.to].includes(a) && [e.from, e.to].includes(b)).map((/** @type {any} */ e) => [e.description, e.tension]);
  it('the PUT-BACK after a drop: the factor\'s edge sentences (edges without the brewer) come back byte for byte', async () => {
    open(born.town2); const pre = live(); const factor = pre.npcs.find((/** @type {any} */ n) => n.name === FACTOR); const brewer = pre.npcs.find((/** @type {any} */ n) => n.name === BREWER);
    const mine = edgesOf(pre, factor.id, brewer.id);
    expect(mine.flat().filter((t) => String(t).includes(FACTOR)).length, 'the premise: the factor\'s edges name him in full').toBeGreaterThan(0);
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Masao Deng'), FACTOR);
    expect(edgesOf(live(), factor.id, brewer.id)).toEqual(mine);
    expect(both(live(), factor.id, brewer.id), 'an edge holding both: never moved').toEqual(both(pre, factor.id, brewer.id));
  });
  it('the SECOND RENAME after a drop: the factor\'s edge sentences (edges without the brewer) follow to the new name', async () => {
    open(born.town2); const pre = live(); const factor = pre.npcs.find((/** @type {any} */ n) => n.name === FACTOR); const brewer = pre.npcs.find((/** @type {any} */ n) => n.name === BREWER);
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng');
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Masao Deng'), NEW);
    const after = edgesOf(live(), factor.id, brewer.id).flat().map(String);
    expect(after.filter((t) => /Masao Deng(?! \()/.test(t.replace(new RegExp(BREWER.replace(/[()]/g, '\\$&'), 'g'), '').replace(/Masao Deng the brewer's/g, ''))), 'the factor\'s own edge sentences left under the bare base').toEqual([]);
    expect(after.some((t) => t.includes(NEW)), 'they say the new name').toBe(true);
    expect(both(live(), factor.id, brewer.id), 'an edge holding both: never moved').toEqual(both(pre, factor.id, brewer.id));
  });
});

describe('K12-S7: in a home with NO id, a leaf is never half-rewritten (the thirteenth chair\'s ruling of 15:34 UTC)', () => {
  // Outside an edge and a keyed goal a leaf holds no id: another person's `secret`, the town's `pressureSentence`. It either moves
  // WHOLE and returns WHOLE (the full bracketed name is itself the key), or it is left exactly as born, as the line leaves it. No
  // act may leave it under a bare base a namesake holds ("Owes Fang Sun a debt", beside "Fang Sun (the dairy farmer)").
  /** every no-id leaf of `rec` that names `name` in full: the other people's secrets and the town's pressure sentence @param {any} rec @param {string} name @param {number} self */
  const noIdLeaves = (rec, name, self) => [
    ...(rec.npcs || []).flatMap((/** @type {any} */ n, /** @type {number} */ i) => (i === self ? [] : ['what', 'stakes'].map((k) => [`npcs[${i}].secret.${k}`, n.secret?.[k]]))),
    ['pressureSentence', rec.pressureSentence],
  ].filter(([, t]) => typeof t === 'string' && t.includes(name));
  /** the same paths' text now @param {any} rec @param {any[]} leaves */
  const now = (rec, leaves) => leaves.map(([path]) => [path, path === 'pressureSentence' ? rec.pressureSentence : rec.npcs[Number(path.match(/\d+/)[0])].secret[path.split('.').pop()]]);
  it('C dp-hamlet-139: "Fang Sun (the stable keeper)" dropped to "Fang Sun", then put back: another person\'s SECRET that names him is as born after each act', async () => {
    const KEEPER = 'Fang Sun (the stable keeper)';
    open(born.hamlet139); const pre = live(); const self = idx(pre, KEEPER);
    const leaves = noIdLeaves(pre, KEEPER, self).filter(([path]) => path.includes('secret'));
    expect(leaves.length, 'the premise: another person\'s secret names the stable keeper in full').toBeGreaterThan(0);
    await refusedThenAsTheLine(useStore, self, 'Fang Sun');
    expect(now(live(), leaves), 'after the drop: as born, never "Fang Sun" alone beside the dairy farmer').toEqual(leaves);
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Fang Sun'), KEEPER);
    expect(now(live(), leaves), 'after the put-back: as born').toEqual(leaves);
  });
  it('C dp-hamlet-118: "Itzel Hau (the innkeeper)" dropped to "Itzel Hau", then put back: the town\'s PRESSURE SENTENCE is as born after each act', async () => {
    const INNKEEPER = 'Itzel Hau (the innkeeper)';
    open(born.hamlet118); const pre = live(); const self = idx(pre, INNKEEPER);
    const leaves = noIdLeaves(pre, INNKEEPER, self).filter(([path]) => path === 'pressureSentence');
    expect(leaves.length, 'the premise: the pressure sentence names the innkeeper in full').toBe(1);
    await refusedThenAsTheLine(useStore, self, 'Itzel Hau');
    expect(now(live(), leaves), 'after the drop: as born').toEqual(leaves);
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Itzel Hau'), INNKEEPER);
    expect(now(live(), leaves), 'after the put-back: as born').toEqual(leaves);
  });
  it('C dp-hamlet-118: "Itzel Hau (the innkeeper)" renamed to a FREE name, then back: the pressure sentence moves WHOLE and returns WHOLE', async () => {
    const INNKEEPER = 'Itzel Hau (the innkeeper)';
    open(born.hamlet118); const pre = live(); const self = idx(pre, INNKEEPER);
    const leaves = noIdLeaves(pre, INNKEEPER, self).filter(([path]) => path === 'pressureSentence');
    await renameAsTheLineWhereRefused(useStore, self, NEW);
    const moved = String(live().pressureSentence);
    expect(moved.includes(NEW) && !moved.includes('Itzel Hau (the innkeeper)'), 'moved whole').toBe(true);
    await renameAsTheLineWhereRefused(useStore, idx(live(), NEW), INNKEEPER);
    expect(now(live(), leaves), 'returned whole').toEqual(leaves);
  });
});
