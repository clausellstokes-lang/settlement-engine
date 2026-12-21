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
/**
 * C dp-city-15 AS SAVED BEFORE THE GREEK-INSPIRED ROW (2026-12-14, NAME FORMS B 4, as N-137 point 3 (a) and N-141 point 4 (e) (1)
 * rule a premise no birth holds any more: the record's source moves, the assertions are unchanged, as `savedBeforeNorseM98` and
 * `savedBeforeLatinCity5` on the other lane). The row draws no whole name twice in a town, so no namesake holds the college
 * master's base; a town saved before the row (the birth at `84dbb4445888`) holds the five cards' names, the three ties' lines
 * and the prominent tie below (the same ids, types and ends).
 * @param {any} t @returns {any}
 */
function savedBeforeGreekCity15(t) {
  const named = {npc_elder_grove_council: "Archestrate Angelos",npc_brickmaker: "Meletos Nikerites (the brickmaker)",npc_bardic_college: "Meletos Nikerites (the college master)",npc_chandler: "Dexileos Protostrator",npc_veiled_22005557756c7cb1: "Phila Iasites"};
  for (const c of t.npcs) if (c.id in named) c.name = named[/** @type {keyof typeof named} */ (c.id)];
  const lines = {tie_npc_brickmaker: {description: "Meletos Nikerites (the brickmaker) married into Archestrate Angelos's family. Archestrate Angelos opposed the match and still calls Meletos Nikerites (the brickmaker) by surname.",tension: "Meletos Nikerites the brickmaker's child wants to marry into Archestrate Angelos's household. Neither parent has given an answer.",npc1Name: "Meletos Nikerites (the brickmaker)",npc2Name: "Archestrate Angelos",proseVariant: 3},tie_npc_bardic_college: {description: "Phila Iasites bought up Meletos Nikerites the college master's debts when the lenders would wait no longer. Now Meletos Nikerites (the college master) pays in information every week, and the sum never seems to fall.",tension: "Phila Iasites has asked for a favour worth more than the whole debt. Meletos Nikerites (the college master) has asked what happens if the answer is no.",npc1Name: "Meletos Nikerites (the college master)",npc2Name: "Phila Iasites",proseVariant: 1},tie_npc_chandler: {description: "Dexileos Protostrator borrowed Meletos Nikerites the college master's good name to win a post. Meletos Nikerites (the college master) has never asked for it back.",tension: "Meletos Nikerites (the college master) has begun to count the debt Dexileos Protostrator owes among the college master's assets, and has had it written down before witnesses.",npc1Name: "Dexileos Protostrator",npc2Name: "Meletos Nikerites (the college master)",proseVariant: 7}};
  for (const r of t.relationships) if (r.id in lines) Object.assign(r, lines[/** @type {keyof typeof lines} */ (r.id)]);
  t.prominentRelationship = {npc1: "Dexileos Protostrator",npc2: "Meletos Nikerites (the college master)",type: "Outstanding Debt",phrasing: "Dexileos Protostrator and Meletos Nikerites (the college master) are tied by a debt not yet paid. Meletos Nikerites (the college master) has begun to count the debt Dexileos Protostrator owes among the college master's assets, and has had it written down before witnesses.",full: "Dexileos Protostrator borrowed Meletos Nikerites the college master's good name to win a post. Meletos Nikerites (the college master) has never asked for it back.",tension: "Meletos Nikerites (the college master) has begun to count the debt Dexileos Protostrator owes among the college master's assets, and has had it written down before witnesses."};
  return t;
}
/** @type {Record<string, any>} */ const born = {};
/**
 * K12-S2's C dp-town-297 AS SAVED BEFORE THE ARABIC-INSPIRED ROW (2026-12-14, NAME FORMS C 3; N-137 point 3 (a), SIGNED BY THE
 * CHAIR: the record's source moves, the assertion is unchanged, as `savedBeforeNorseM98` in personRenameReachesSentences.test.js).
 * The row draws no whole name twice in a town, so no Arabic-inspired birth holds two namesakes and no bracket stands; a town saved
 * before the row (the birth at 289380fc2) holds the five cards' names and the eleven lines below that name the two Dalila
 * al-Wahabis (the same ids, the same lines at the same places; on the tree every one of them names the same cards by their new
 * names). The goal keyed by id to the tavern keeper is the same intent on the tree.
 * @param {any} t @returns {any}
 */
function savedBeforeArabicT297(t) {
  const named = { npc_inn_multiple: 'Dalila al-Wahabi (the innkeeper)', npc_taverns_5_20: 'Dalila al-Wahabi (the tavern keeper)', npc_power_the_highborn_circle: 'Hilal al-Andalusi', npc_town_granary: 'Yasmeen ibn Jubayr', npc_wizard_s_tower: 'Ghalia ibn Rushd' };
  const byId = (/** @type {string} */ id) => t.npcs.find((/** @type {any} */ c) => c.id === id);
  for (const c of t.npcs) if (c.id in named) c.name = named[/** @type {keyof typeof named} */ (c.id)];
  byId('npc_town_granary').goal.short = "Make sure their work and Dalila al-Wahabi's never clash in public this season.";
  byId('npc_carriers_guild').secret.what = 'Owes Dalila al-Wahabi (the innkeeper) a debt from before either of them held their current position: one that Dalila al-Wahabi (the innkeeper) has never formally called in';
  /** @param {string} id @param {Record<string, string>} lines */
  const tie = (id, lines) => Object.assign(t.relationships.find((/** @type {any} */ r) => r.id === id), lines);
  tie('tie_npc_inn_multiple', {
    description: "Hilal al-Andalusi still keeps Dalila al-Wahabi the innkeeper's hours and her ledger format. Everyone who deals with Hilal al-Andalusi recognises the teacher.",
    tension: 'Dalila al-Wahabi (the innkeeper) has asked Hilal al-Andalusi for a loan. It is the first time a debt between teacher and student has run that way.',
    npc1Name: 'Dalila al-Wahabi (the innkeeper)', npc2Name: 'Hilal al-Andalusi',
  });
  tie('tie_npc_town_granary', {
    description: "Dalila al-Wahabi (the tavern keeper) is Yasmeen ibn Jubayr's half-sibling, raised in the same house and left out of the same will.",
    tension: 'A family property must be sold, and Yasmeen ibn Jubayr and Dalila al-Wahabi (the tavern keeper) each want the money for a different purpose.',
    npc1Name: 'Yasmeen ibn Jubayr', npc2Name: 'Dalila al-Wahabi (the tavern keeper)',
  });
  tie('tie_npc_taverns_5_20', {
    description: "Dalila al-Wahabi (the tavern keeper) trusts Ghalia ibn Rushd's word over any written contract. Ghalia ibn Rushd has never given a reason to regret it.",
    tension: 'Ghalia ibn Rushd has publicly backed a plan that Dalila al-Wahabi (the tavern keeper) thinks will fail. Dalila al-Wahabi (the tavern keeper) has said so once, in private.',
    npc1Name: 'Dalila al-Wahabi (the tavern keeper)', npc2Name: 'Ghalia ibn Rushd',
  });
  return t;
}
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.town297 = savedBeforeArabicT297(generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-297', customContent: {} })); // K12-S2's first case, re-keyed (FAITH-CURE D-4), as saved before the Arabic-inspired row
  born.city15 = savedBeforeGreekCity15(generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-15', customContent: {} })); // K12-S5's exemption's witness (LINE-REDS), as saved before the Greek-inspired row
  born.hamlet139 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} });
  born.hamlet8 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-8', customContent: {} });
  born.village99 = generateSettlementPipeline(birthConfig(V_CONFIG), null, { seed: 'dp-village-99', customContent: {} }); // RE-AIMED 2026-12-14 by NAME FORMS D 2: the South-Asian-inspired row names the same card anew, by id (npc_healer_divine_1st_level; was Tukaram Kapoor)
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
  it('V dp-village-99: a power the DM named "The Dev son of Prithvi Company", then Dev son of Prithvi renamed: the power\'s name moves in NO form', async () => {
    open(born.village99);
    const fi = live().powerStructure.factions.findIndex((/** @type {any} */ f) => f.faction === 'Elder Council');
    expect(fi >= 0 && idx(live(), 'Dev son of Prithvi') >= 0, 'the premise: the Elder Council and Dev son of Prithvi').toBe(true);
    await S().renameFaction(fi, 'The Dev son of Prithvi Company');
    expect(strings(live()).some((t) => t.includes('the Dev son of Prithvi Company')), 'the premise: a sentence prints the power\'s article form').toBe(true);
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Dev son of Prithvi'), NEW);
    const after = live();
    expect(after.powerStructure.factions[fi].faction).toBe('The Dev son of Prithvi Company');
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
      const pre = live(); const who = 'Dev son of Prithvi'; const i = idx(pre, who);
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
    // its stripped possessive, outside a leaf left as born: the same exemption as the full name's, no wider (LINE-REDS, the fifteenth
    // chair's K12-S5 (a), 2026-12-05). Since pdfcure AR-24 (3079fdeecc, a mentor tie written elder first) a no-id leaf can hold the
    // name in full AND its stripped possessive in one sentence, and K12-S7 leaves that leaf whole, as born; the witness arm below.
    // THE EXEMPTION IS THE LEAF'S, not the form's (the nineteenth chair's ruling N-125, 2026-12-14): since the staple's births
    // (merge 15) the pressure sentence holds the possessive without the full name, a no-id leaf left as born all the same.
    const POSS = 'Masao Deng the warehouse factor\'s'; const possOf = (/** @type {any} */ rec) => strings(rec).filter((t) => t.includes(POSS));
    const bornPoss = new Set(possOf(pre));
    expect(possOf(after).filter((t) => !bornLeaves.has(t) && !bornPoss.has(t)), 'its stripped possessive, outside a leaf left as born').toEqual([]);
    expect(possOf(after).length, 'fewer than at birth: the keyed homes moved (a leaf with an id that keeps it reds here)').toBeLessThan(possOf(pre).length);
    expect(brewerPrint(after, brewer.id), 'the brewer\'s forms and goals').toBe(brewerPrint(pre, brewer.id));
  });
  // THE EXEMPTION'S WITNESS (LINE-REDS, the fifteenth chair's K12-S5 (a), 2026-12-05). At the line's tip 449d54a17e dp-town-2's
  // pressure sentence ("Saburo Lin and Masao Deng (the warehouse factor) are teacher and heir. Saburo Lin has begun teaching Masao
  // Deng the warehouse factor's methods as the tavern keeper's own.") was such a leaf; FAITH-CURE D-4 re-deals that town's ties,
  // so on the joined tree the case stands here: C dp-city-15 (Makrokastro), found by a search of the 600 plan C towns dp-<tier>-0
  // to 99 at the line-reds tip (AR-24 and D-4 both in), the only one of 25 bracket drops onto a namesake's base whose no-id leaf
  // holds the dropped name's stripped possessive.
  it('the exemption\'s witness, C dp-city-15: a no-id leaf left AS BORN keeps the dropped name in full and its stripped possessive; every leaf with an id follows', async () => {
    const DROPPED = 'Meletos Nikerites (the college master)'; const BASE = 'Meletos Nikerites'; const POSS = 'Meletos Nikerites the college master\'s'; // RE-AIMED 2026-12-14 by NAME FORMS BUILD 7: the signed Greek-inspired men's names (N-124 point 5) rename this card
    open(born.city15); const pre = live();
    expect(pre.name).toBe('Makrokastro');
    expect(pre.npcs.some((/** @type {any} */ n) => n.name !== DROPPED && String(n.name).startsWith(`${BASE} (`)), 'the premise: a namesake holds the base').toBe(true);
    const leaf = pre.prominentRelationship.full;
    expect([leaf.includes(DROPPED), leaf.includes(POSS)], 'the premise: the no-id leaf holds the name in full and its stripped possessive').toEqual([true, true]);
    expect(strings(pre.relationships).some((t) => t.includes(POSS)), 'the premise: a leaf with an id holds the possessive too').toBe(true);
    const bornLeaves = new Set(strings(pre).filter((t) => t.includes(POSS)));
    await refusedThenAsTheLine(useStore, idx(pre, DROPPED), BASE);
    const after = live();
    expect(after.prominentRelationship.full, 'the no-id leaf, left exactly as born (K12-S7)').toBe(leaf);
    expect(strings(after.relationships).filter((t) => t.includes(POSS) || t.includes(DROPPED)), 'every leaf with an id follows').toEqual([]);
    expect(strings(after).filter((t) => t.includes(POSS) && !bornLeaves.has(t)), 'the stripped possessive, outside a leaf left as born').toEqual([]);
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
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS D 4): the Mesoamerican-inspired row draws no whole name twice in a town, so
  // dp-hamlet-118's innkeeper and alewife no longer share a base and no bracket stands; of the plan-C hamlets 0 to 9999 of the cultures
  // no lane wires, dp-hamlet-139 (this file's own Qingxian, east_asian) alone holds a bracketed name beside its namesake whose
  // pressure sentence names it in full: the dairy farmer (was dp-hamlet-118, Itzel Hau (the innkeeper)), for both cases below
  it('C dp-hamlet-139: "Fang Sun (the dairy farmer)" dropped to "Fang Sun", then put back: the town\'s PRESSURE SENTENCE is as born after each act', async () => {
    const FARMER = 'Fang Sun (the dairy farmer)';
    open(born.hamlet139); const pre = live(); const self = idx(pre, FARMER);
    const leaves = noIdLeaves(pre, FARMER, self).filter(([path]) => path === 'pressureSentence');
    expect(leaves.length, 'the premise: the pressure sentence names the dairy farmer in full').toBe(1);
    await refusedThenAsTheLine(useStore, self, 'Fang Sun');
    expect(now(live(), leaves), 'after the drop: as born').toEqual(leaves);
    await renameAsTheLineWhereRefused(useStore, idx(live(), 'Fang Sun'), FARMER);
    expect(now(live(), leaves), 'after the put-back: as born').toEqual(leaves);
  });
  it('C dp-hamlet-139: "Fang Sun (the dairy farmer)" renamed to a FREE name, then back: the pressure sentence moves WHOLE and returns WHOLE', async () => {
    const FARMER = 'Fang Sun (the dairy farmer)';
    open(born.hamlet139); const pre = live(); const self = idx(pre, FARMER);
    const leaves = noIdLeaves(pre, FARMER, self).filter(([path]) => path === 'pressureSentence');
    await renameAsTheLineWhereRefused(useStore, self, NEW);
    const moved = String(live().pressureSentence);
    expect(moved.includes(NEW) && !moved.includes(FARMER), 'moved whole').toBe(true);
    await renameAsTheLineWhereRefused(useStore, idx(live(), NEW), FARMER);
    expect(now(live(), leaves), 'returned whole').toEqual(leaves);
  });
});
