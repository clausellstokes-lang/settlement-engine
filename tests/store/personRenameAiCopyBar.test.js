/** @vitest-environment jsdom */
/**
 * tests/store/personRenameAiCopyBar.test.js — POINT 124d, K12-S13 (the thirteenth chair's ruling of 20:07 UTC on 2026-11-30, on
 * READER 124d's probes 21 and 22 against 83a2faaa2): THE AI COPY IS A SECOND TARGET OF THE RECORD's OWN RULE SET.
 *
 * The AI copy (`aiData.aiSettlement`) IS the record's deep clone with prose refined in place (generate-narrative's
 * `deepClone(settlement)`): ids, edges and keyed goal targets byte for byte. So a person's rename reaches the copy by the record's
 * own cascade (`factionRename.js :: applyNpcRenameToSettlement`, the copy as its target and the record's names as its shields),
 * and the copy's own prose by the record's no-id rule. THE BAR: on every bracketed person of the corpora's born towns (263 in 128
 * towns), for EACH act (a free name at once; the bracket dropped; a free name after the drop; the put-back), from a fresh open of
 * a narrated save whose copy is the born record, through the REAL store, the copy equals the record leaf for leaf.
 *
 * And each item READER 124d found on 83a2faaa2, by its own case:
 *   probe 21: the goals keyed BY ID to the renamed person follow in the copy as in the record (163 of 163 after the drop and a
 *             free name; none left under the bare base, which then names the namesake);
 *   probe 22: another entity whose NAME equals the person's old name (an institution, a service) is NOT renamed in the copy; a
 *             guard walks every list home that carries a `name`: other entities' names moved, 0.
 */
import { describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { renameAsTheLineWhereRefused } from '../helpers/refusedRenameLegacyRoad.js'; // CUT-3 (K12-S22 (2)): a set-up act the guard now refuses, asserted refused, then the line's road
import { isSavedWithNamesakes, townSavedWithNamesakes } from '../helpers/townsSavedWithNamesakes.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const NEW = 'Odalric Venn';
/** plan C's and plan V's born towns that hold a bracketed person (READER 124d's `bracket-seeds-{C,V}.json`) */
const SEEDS = {
  C: ['dp-city-24', 'dp-city-66', 'dp-metropolis-18', 'dp-metropolis-30', 'dp-metropolis-84', 'dp-metropolis-132', 'dp-metropolis-138', 'dp-metropolis-144', 'dp-hamlet-118', 'dp-hamlet-139', 'dp-village-63', 'dp-town-2', 'dp-town-3', 'dp-city-4', 'dp-city-8', 'dp-city-14', 'dp-city-15', 'dp-city-16', 'dp-city-19', 'dp-city-21', 'dp-city-29', 'dp-city-37', 'dp-city-40', 'dp-city-47', 'dp-city-50', 'dp-city-55', 'dp-city-77', 'dp-city-98', 'dp-city-122', 'dp-city-124', 'dp-city-135', 'dp-city-137', 'dp-city-146', 'dp-metropolis-5', 'dp-metropolis-7', 'dp-metropolis-17', 'dp-metropolis-19', 'dp-metropolis-23', 'dp-metropolis-28', 'dp-metropolis-29', 'dp-metropolis-37', 'dp-metropolis-50', 'dp-metropolis-52', 'dp-metropolis-67', 'dp-metropolis-73', 'dp-metropolis-81', 'dp-metropolis-82', 'dp-metropolis-87', 'dp-metropolis-89', 'dp-metropolis-98', 'dp-metropolis-99', 'dp-metropolis-100', 'dp-metropolis-101', 'dp-metropolis-117', 'dp-metropolis-121', 'dp-metropolis-130', 'dp-metropolis-135', 'dp-metropolis-137', 'dp-metropolis-140', 'dp-metropolis-141', 'dp-metropolis-149'],
  V: ['dp-city-24', 'dp-city-66', 'dp-city-78', 'dp-city-108', 'dp-city-132', 'dp-metropolis-72', 'dp-metropolis-78', 'dp-metropolis-120', 'dp-hamlet-7', 'dp-hamlet-118', 'dp-village-91', 'dp-village-99', 'dp-town-11', 'dp-town-19', 'dp-town-35', 'dp-town-63', 'dp-town-67', 'dp-town-116', 'dp-town-137', 'dp-town-142', 'dp-town-148', 'dp-city-5', 'dp-city-8', 'dp-city-15', 'dp-city-16', 'dp-city-19', 'dp-city-21', 'dp-city-37', 'dp-city-50', 'dp-city-65', 'dp-city-69', 'dp-city-91', 'dp-city-92', 'dp-city-98', 'dp-city-106', 'dp-city-128', 'dp-city-135', 'dp-city-143', 'dp-city-146', 'dp-city-149', 'dp-metropolis-7', 'dp-metropolis-9', 'dp-metropolis-19', 'dp-metropolis-29', 'dp-metropolis-31', 'dp-metropolis-43', 'dp-metropolis-55', 'dp-metropolis-57', 'dp-metropolis-64', 'dp-metropolis-65', 'dp-metropolis-74', 'dp-metropolis-81', 'dp-metropolis-82', 'dp-metropolis-86', 'dp-metropolis-87', 'dp-metropolis-98', 'dp-metropolis-100', 'dp-metropolis-101', 'dp-metropolis-113', 'dp-metropolis-116', 'dp-metropolis-117', 'dp-metropolis-118', 'dp-metropolis-130', 'dp-metropolis-134', 'dp-metropolis-135', 'dp-metropolis-146', 'dp-metropolis-149'],
};
/** plan V's wizard config (plan C's is `{ settType }`) @param {string} settType */
const PLAN_V = (settType) => ({ settType, population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** @param {'C' | 'V'} plan @param {string} seed */
const birth = (plan, seed) => { if (isSavedWithNamesakes(plan, seed)) return townSavedWithNamesakes(plan, seed); const settType = seed.split('-')[1]; return generateSettlementPipeline(birthConfig(plan === 'C' ? { settType } : PLAN_V(settType)), null, { seed, customContent: {} }); };

/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** every string leaf with its path @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => { if (typeof v === 'string') out.push([p, v]); else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out); return out; };
/** @param {string} p */ const gen = (p) => p.replace(/\[\d+\]/g, '[]');
const BR = /^(.*\S)\s*\(([^()]+)\)$/;
const S = () => useStore.getState();
let SAVE = 'save-k12-s13'; let seq = 0;
/** a narrated save whose AI copy is the born record (the least copy there can be: the record's own clone), opened @param {any} rec */
function open(rec) {
  seq += 1; SAVE = `save-k12-s13-${seq}`;
  const entry = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z', aiData: { narrativeMode: 'narrated', aiSettlement: clone(rec), aiDailyLife: null } };
  useStore.setState((s) => { s.savedSettlements = [entry]; });
  S().hydrateFromSave(entry);
}
/** wait for the save's AI-copy tail (each rename reaches the copy in order, after its lazy modules) */
const settle = async () => { await S().applyCosmeticRename?.({ saveId: SAVE, oldName: '\u0001zz', newName: '\u0001yy', kind: 'person' }); await new Promise((r) => setTimeout(r, 5)); };
const record = () => clone(S().settlement);
const copy = () => clone(S().savedSettlements.find((/** @type {any} */ e) => e.id === SAVE)?.aiData?.aiSettlement ?? null);
/** the leaves where the copy differs from the record, counted by generic path @param {any} rec @param {any} cp */
const differing = (rec, cp) => {
  const r = new Map(leaves(rec)); const c = new Map(leaves(cp)); /** @type {Record<string, number>} */ const out = {};
  for (const q of new Set([...r.keys(), ...c.keys()])) if (r.get(q) !== c.get(q)) out[gen(q)] = (out[gen(q)] || 0) + 1;
  return out;
};

/** the rows of both corpora, summed after each corpus */
const ROWS = { people: 0, keyedGoals: 0, keyedGoalsFollowInTheCopy: 0, keyedGoalsFollowInTheRecord: 0, keyedGoalsUnderTheBareBaseInTheCopy: 0 };
/** @type {Record<string, Record<string, number>>} act -> generic path -> leaves where the copy differs from the record */
const DIFF = {};
/** @param {string} act @param {Record<string, number>} d */
const note = (act, d) => { for (const [q, n] of Object.entries(d)) { DIFF[act] = DIFF[act] || {}; DIFF[act][q] = (DIFF[act][q] || 0) + n; } };

/** @param {'C' | 'V'} plan */
async function corpus(plan) {
  await loadGenerationLawPayloads();
  for (const seed of SEEDS[plan]) {
    const born = birth(plan, seed);
    const names = (born.npcs || []).map((/** @type {any} */ n) => String(n?.name || ''));
    for (let i = 0; i < names.length; i += 1) {
      const name = names[i]; const m = BR.exec(name); if (!m) continue;
      const base = m[1]; const selfId = born.npcs[i].id; ROWS.people += 1;
      // the goals keyed BY ID to this person (`goal.intent[w].target`), whose text the generator prints under the bare base
      const keyed = leaves(born).filter(([q, t]) => { const g = /^\.npcs\[(\d+)\]\.goal\.(short|long)$/.exec(q); const tg = g && born.npcs[Number(g[1])]?.goal?.intent?.[g[2]]?.target; return !!tg && tg.kind === 'npc' && tg.id === selfId && t.includes(base); }).map(([q]) => q);
      ROWS.keyedGoals += keyed.length;
      // D: a free name at once
      open(born); await renameAsTheLineWhereRefused(useStore, i, NEW); await settle(); note(`${plan} D a free name at once`, differing(record(), copy()));
      // A: the bracket dropped; B: then put back
      open(born); await renameAsTheLineWhereRefused(useStore, i, base); await settle(); note(`${plan} A the bracket dropped`, differing(record(), copy()));
      await renameAsTheLineWhereRefused(useStore, i, name); await settle(); note(`${plan} B then put back`, differing(record(), copy()));
      // C: the bracket dropped, then a free name
      open(born); await renameAsTheLineWhereRefused(useStore, i, base); await settle(); await renameAsTheLineWhereRefused(useStore, i, NEW); await settle();
      const rec = record(); const cp = copy(); note(`${plan} C dropped, then a free name`, differing(rec, cp));
      const rm = new Map(leaves(rec)); const cm = new Map(leaves(cp));
      ROWS.keyedGoalsFollowInTheRecord += keyed.filter((q) => String(rm.get(q)).includes(NEW)).length;
      ROWS.keyedGoalsFollowInTheCopy += keyed.filter((q) => String(cm.get(q)).includes(NEW)).length;
      ROWS.keyedGoalsUnderTheBareBaseInTheCopy += keyed.filter((q) => !String(cm.get(q)).includes(NEW) && String(cm.get(q)).includes(base)).length;
    }
  }
}

describe('K12-S13: THE BAR. On the bracketed people of the born corpora, after each act, the AI copy equals the record leaf for leaf', () => {
  it('plan C: every bracketed person, four acts each, from a fresh open', async () => {
    await corpus('C');
    expect(Object.fromEntries(Object.entries(DIFF).filter(([act]) => act.startsWith('C '))), 'leaves where the copy differs from the record, by act and home').toEqual({});
  }, 1_800_000);
  it('plan V: every bracketed person, four acts each, from a fresh open', async () => {
    await corpus('V');
    expect(Object.fromEntries(Object.entries(DIFF).filter(([act]) => act.startsWith('V '))), 'leaves where the copy differs from the record, by act and home').toEqual({});
  }, 1_800_000);
  // RE-KEYED BY IDENTITY (LINE-REDS, the fifteenth chair's seat, 2026-12-05): 158 -> 163. THE CAUSE, FAITH-CURE D-4 (12e8507275 and its
  // floor fix 0c4a1e1c46: a one-kind council seats its own kind, so the re-dealt seats re-deal ranks, ties and goals, the class the chair
  // accepted at D-4 (b)); green at f4a1ca6d2b (before D-4), red at d52c329a79. The 263 bracketed people are the same; the goals keyed to
  // nine of them moved (old -> new keyed goals, by the card that holds them): C dp-city-21 Pakal Dzunum (the senior craft-guild master)
  // +1 (Yaxal Kab); V dp-city-78 Chac Chel Koh (the senior guild master) -1 (Nakul Tec's long); V dp-metropolis-72 Saida ibn Qutayba
  // (the master carpenter) +1 (Yara al-Wahabi), (the master metalworker) 0 (Sabir ibn Rushd's short re-worded); V dp-metropolis-78
  // Halfdan Hrafnsson (the garrison commander) +3 (Iðunn Randversson, Idun Ketilsson, Ragna Ogmundsson); V dp-town-35 Bozhena Kozlov
  // (the pawnbroker) 0 (two out, two in); V dp-city-15 Naoise Sweetman (the college master) 0 (re-worded); V dp-metropolis-86 Hoelun
  // Tayichi'ud (the chief priest) 0 (one out, one in); V dp-metropolis-98 Úna MacCulloch (the miller) +1 (Credhe O'Riordan). Net +5.
  // Every keyed goal still follows in the record and in the copy, and none is left under the bare base.
  it('the rows of both corpora: 20 people; probe 21: the 16 goals keyed by id to the person follow in the copy as in the record, none left under the bare base', () => {
    // RE-PINNED 2026-12-13 (NAME FORMS BUILD 5; the nineteenth chair's N-43 point 4 (h), signed in advance within bounds, a name, a sentence, a count or a digest alone): the anti-vacuity
    // count alone, 263 -> 245 bracketed people (the Germanic-inspired name forms, N-43 (a), draw no whole name twice in a town, so fewer
    // people need a bracket). The goals figure below is not retaken (named for the join).
    // RE-PINNED 2026-12-14 (NAME FORMS BUILD 9; the nineteenth chair's N-132 point 2 (a), signed for every row on either lane): the
    // count alone, 245 -> 190 bracketed people, the Norse-inspired row's name forms drawing no whole name twice in a town.
    // RE-PINNED 2026-12-14 (NAME FORMS BUILD 10; N-132 point 2 (a), signed for every row on either lane): 190 -> 178 bracketed
    // people, the Latin-inspired row's name forms drawing no whole name twice in a town.
    // RE-PINNED 2026-12-14 (NAME FORMS MEET 2, the fourth lane met; the twentieth chair's T-20 point 3 (a)): 178 -> 76 bracketed
    // people on the merged tree, the South-Asian- and the Mesoamerican-inspired rows' name forms beside the six above.
    // SET 2026-12-15 (NAME FORMS MEET 3, the last meeting, the third lane met; the twentieth chair's ruling of 05:45 UTC amending T-20
    // point 3 (b) by name): 76 -> 20 bracketed people on the merged tree, the Arabic- and the Steppe-inspired rows' name forms beside
    // the eight above; the 20 are the East-Asian-inspired towns', the one culture still named by today's rule.
    expect(ROWS.people, 'the 20 (anti-vacuity: both corpora ran)').toBe(20);
    // RETAKEN 2026-12-22 (the figure BUILD 5 left for the join): 163 -> 16, the goals keyed to the 20, their eleven towns kept as saved
    // (townsSavedWithNamesakes.js); a town born today holds no bracketed person.
    expect(ROWS.keyedGoals, 'the goals keyed by id to the renamed person').toBe(16);
    expect(ROWS.keyedGoalsFollowInTheRecord, 'the record').toBe(16);
    expect(ROWS.keyedGoalsFollowInTheCopy, 'the copy, as the record').toBe(16);
    expect(ROWS.keyedGoalsUnderTheBareBaseInTheCopy, 'the copy\'s keyed goals left under the bare base (the namesake\'s)').toBe(0);
  });
});

/**
 * K12-S15 (the fourteenth chair's ruling of 20:16 UTC on 2026-12-01; the fourth READER 124d's F2): A COPY NARRATED BEFORE THE RECORD
 * LOST A CARD (the shape `worldPulse/partyImpact.js` writes: `npcs.filter((_n, i) => i !== idx)`; the AI copy keeps the card). The
 * record loses its first card; the copy, the born record's clone, keeps it. For every bracketed person after it: the drop, and (from
 * a fresh open) a free name. THE BAR: every leaf both hold (a card's leaves under its id) agrees after each act that agreed before
 * it; the lost card's own leaves are the copy's alone. (The line under the same shape, the reader's count: 985 leaves in 258 people
 * after the drop, 1,008 in 262 after a free name; `results/r4/shields-line-s6-*` on lane/reader-124d-2026-11-30.)
 */
const LOST = { people: 0, added: /** @type {Record<string, string[]>} */ ({}) };
/** a record's leaves, a card's under its id @param {any} rec */
const byId = (rec) => new Map(leaves(rec).map(([q, t]) => { const m = /^\.npcs\[(\d+)\]/.exec(q); return [m ? q.replace(/^\.npcs\[\d+\]/, `.npcs{${rec.npcs[Number(m[1])]?.id}}`) : q, t]; }));
/** the places both hold where they disagree @param {any} rec @param {any} cp */
const disagreeing = (rec, cp) => { const r = byId(rec); const c = byId(cp); return new Set([...r].filter(([q, t]) => c.has(q) && c.get(q) !== t).map(([q]) => q)); };
/** @param {'C' | 'V'} plan */
async function lostCard(plan) {
  await loadGenerationLawPayloads();
  for (const seed of SEEDS[plan]) {
    const born = birth(plan, seed); const rec = { ...clone(born), npcs: born.npcs.slice(1) };
    for (let i = 1; i < born.npcs.length; i += 1) {
      const name = born.npcs[i].name; const m = BR.exec(name); if (!m) continue;
      LOST.people += 1; const id = born.npcs[i].id;
      /** @param {string} act @param {Set<string>} before */
      const note2 = (act, before) => { for (const q of disagreeing(record(), copy())) if (!before.has(q)) (LOST.added[act] = LOST.added[act] || []).push(`${plan} ${seed} ${name}: ${q.replace(/\[\d+\]/g, '[]')}`); };
      const at = () => S().settlement.npcs.findIndex((/** @type {any} */ n) => n.id === id);
      open(rec); useStore.setState((s) => { const e = s.savedSettlements.find((/** @type {any} */ x) => x.id === SAVE); e.aiData.aiSettlement = clone(born); });
      let before = disagreeing(record(), copy()); await renameAsTheLineWhereRefused(useStore, at(), m[1]); await settle(); note2(`${plan} the drop`, before);
      open(rec); useStore.setState((s) => { const e = s.savedSettlements.find((/** @type {any} */ x) => x.id === SAVE); e.aiData.aiSettlement = clone(born); });
      before = disagreeing(record(), copy()); await renameAsTheLineWhereRefused(useStore, at(), NEW); await settle(); note2(`${plan} a free name`, before);
    }
  }
}
describe('K12-S15 (F2): a copy narrated before the record lost a card: the shields read by id', () => {
  it('plan C', async () => { await lostCard('C'); }, 1_800_000);
  it('plan V', async () => { await lostCard('V'); }, 1_800_000);
  it('every leaf both hold that agreed before an act agrees after it (0 added disagreement)', () => {
    // THE FLOOR FALLS WITH THE COUNT (2026-12-14, NAME FORMS BUILD 9; SIGNED BY THE CHAIR IN ADVANCE WITHIN A BOUND, N-132 point 2 (a):
    // the round fifty next below the tree's count, never thirty or under): 186 people after the lost card, was more than 200.
    // NAME FORMS B 4 fell it the same way on the second lane (181 there). FALLS AGAIN 2026-12-14 (NAME FORMS MEET 1, the second lane
    // met; N-132 point 2 (a), the same bound): 119 people after the lost card on the merged tree, was more than 150. SET 2026-12-14
    // (NAME FORMS MEET 2, the fourth lane met; the twentieth chair's T-20 point 3 (a), the floor set to seventy): 75 people after the
    // lost card on the merged tree, was more than 100. SET 2026-12-15 (NAME FORMS MEET 3, the last meeting; the twentieth chair's
    // ruling of 05:45 UTC amending T-20 point 3 (b) by name, the floor ten, the bars' guard against proving nothing): 20 people after
    // the lost card on the merged tree, was more than 70
    expect(LOST.people, 'the bracketed people after the lost card (anti-vacuity)').toBeGreaterThan(10);
    expect(Object.fromEntries(Object.entries(LOST.added).map(([a, l]) => [a, l.length])), 'added disagreement, by act').toEqual({});
  });
});
