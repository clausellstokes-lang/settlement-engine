/** @vitest-environment jsdom */
/**
 * tests/store/personRenameAiCopyServerBar.test.js — POINT 124d, K12-S14 (the fourteenth chair's ruling of 18:52 UTC on 2026-12-01,
 * on the fourth READER 124d's stopper against 5f510d6e7): THE BAR ON COPIES BUILT BY THE SERVER's OWN PASSES.
 *
 * The clone bar (`personRenameAiCopyBar.test.js`) cannot see a field the record does not hold. The narrative server adds fields of
 * its own (`supabase/functions/generate-narrative/prompts.ts :: REFINEMENT_PASSES`), and four of them are NAME REFERENCES (a leaf
 * meant to hold exactly an entity's name): `connectionsMap[].from`, `.to`, `.via` and `frictionPoints[].who`. So the copy here is
 * built as the server builds it (READER 124d's fourth seat's method, `r4-zz_r124d4_refined.test.js.txt`): the record's deep
 * clone, a thesis, EVERY refinement pass's own `extract` and `apply` over an answer in the shape that pass applies (the words of
 * each string kept inside a mark, R⟨…⟩; connectionsMap and frictionPoints answered with the payload's own names, as their
 * instructions demand), the server's `wrapEntityRefsInProse`, and the client's `scrubClerkRegister`; daily life naming people.
 *
 * THE BAR, on the 263 bracketed people, for each act (a free name at once; the bracket dropped; the drop then a free name; the
 * put-back), through the REAL store, from a fresh open:
 *   (1) every name-reference leaf that held the person's exact name at narration holds the person's name as the record's card
 *       does, wherever no entity the rename leaves in place held the old name in the record before the act (no power,
 *       institution, service, quarter nor the town; another person of the exact name is renamed with him by the record's join,
 *       L2); where one held it, the leaf is left as it stood, and those are counted;
 *   (2) every leaf the copy shares with the record says what the record says (the mark and the id tokens taken out);
 *   (3) no other entity's name moved in the copy.
 */
import { describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { renameAsTheLineWhereRefused } from '../helpers/refusedRenameLegacyRoad.js'; // CUT-3 (K12-S22 (2)): a set-up act the guard now refuses, asserted refused, then the line's road
import { isSavedWithNamesakes, townSavedWithNamesakes } from '../helpers/townsSavedWithNamesakes.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { scrubClerkRegister } from '../../src/lib/ai.js';
import { REFINEMENT_PASSES } from '../../supabase/functions/generate-narrative/prompts.ts';
import { wrapEntityRefsInProse } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';

const NEW = 'Odalric Venn';
/** the same 128 towns as the clone bar (READER 124d's `bracket-seeds-{C,V}.json`) */
const SEEDS = {
  C: ['dp-city-24', 'dp-city-66', 'dp-metropolis-18', 'dp-metropolis-30', 'dp-metropolis-84', 'dp-metropolis-132', 'dp-metropolis-138', 'dp-metropolis-144', 'dp-hamlet-118', 'dp-hamlet-139', 'dp-village-63', 'dp-town-2', 'dp-town-3', 'dp-city-4', 'dp-city-8', 'dp-city-14', 'dp-city-15', 'dp-city-16', 'dp-city-19', 'dp-city-21', 'dp-city-29', 'dp-city-37', 'dp-city-40', 'dp-city-47', 'dp-city-50', 'dp-city-55', 'dp-city-77', 'dp-city-98', 'dp-city-122', 'dp-city-124', 'dp-city-135', 'dp-city-137', 'dp-city-146', 'dp-metropolis-5', 'dp-metropolis-7', 'dp-metropolis-17', 'dp-metropolis-19', 'dp-metropolis-23', 'dp-metropolis-28', 'dp-metropolis-29', 'dp-metropolis-37', 'dp-metropolis-50', 'dp-metropolis-52', 'dp-metropolis-67', 'dp-metropolis-73', 'dp-metropolis-81', 'dp-metropolis-82', 'dp-metropolis-87', 'dp-metropolis-89', 'dp-metropolis-98', 'dp-metropolis-99', 'dp-metropolis-100', 'dp-metropolis-101', 'dp-metropolis-117', 'dp-metropolis-121', 'dp-metropolis-130', 'dp-metropolis-135', 'dp-metropolis-137', 'dp-metropolis-140', 'dp-metropolis-141', 'dp-metropolis-149'],
  V: ['dp-city-24', 'dp-city-66', 'dp-city-78', 'dp-city-108', 'dp-city-132', 'dp-metropolis-72', 'dp-metropolis-78', 'dp-metropolis-120', 'dp-hamlet-7', 'dp-hamlet-118', 'dp-village-91', 'dp-village-99', 'dp-town-11', 'dp-town-19', 'dp-town-35', 'dp-town-63', 'dp-town-67', 'dp-town-116', 'dp-town-137', 'dp-town-142', 'dp-town-148', 'dp-city-5', 'dp-city-8', 'dp-city-15', 'dp-city-16', 'dp-city-19', 'dp-city-21', 'dp-city-37', 'dp-city-50', 'dp-city-65', 'dp-city-69', 'dp-city-91', 'dp-city-92', 'dp-city-98', 'dp-city-106', 'dp-city-128', 'dp-city-135', 'dp-city-143', 'dp-city-146', 'dp-city-149', 'dp-metropolis-7', 'dp-metropolis-9', 'dp-metropolis-19', 'dp-metropolis-29', 'dp-metropolis-31', 'dp-metropolis-43', 'dp-metropolis-55', 'dp-metropolis-57', 'dp-metropolis-64', 'dp-metropolis-65', 'dp-metropolis-74', 'dp-metropolis-81', 'dp-metropolis-82', 'dp-metropolis-86', 'dp-metropolis-87', 'dp-metropolis-98', 'dp-metropolis-100', 'dp-metropolis-101', 'dp-metropolis-113', 'dp-metropolis-116', 'dp-metropolis-117', 'dp-metropolis-118', 'dp-metropolis-130', 'dp-metropolis-134', 'dp-metropolis-135', 'dp-metropolis-146', 'dp-metropolis-149'],
};
/** @param {string} settType */
const PLAN_V = (settType) => ({ settType, population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** @param {'C' | 'V'} plan @param {string} seed */
const birth = (plan, seed) => { if (isSavedWithNamesakes(plan, seed)) return townSavedWithNamesakes(plan, seed); const settType = seed.split('-')[1]; return generateSettlementPipeline(birthConfig(plan === 'C' ? { settType } : PLAN_V(settType)), null, { seed, customContent: {} }); };

/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => { if (typeof v === 'string') out.push([p, v]); else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out); return out; };
/** @param {string} p */ const gen = (p) => p.replace(/\[\d+\]/g, '[]');
const BR = /^(.*\S)\s*\(([^()]+)\)$/;
const NAMEBEARING = /(?:^|\.)(?:name|faction|label|[A-Za-z0-9]*Name|npc1|npc2)$/;
const NAME_REFERENCE = /^\.(?:connectionsMap\[\]\.(?:from|to|via)|frictionPoints\[\]\.who)$/;
const TOKEN = /⟦(entity|pronoun):([^|⟧]+)\|([^⟧]+)⟧/gu;
/** a leaf's words: the refinement's mark and the id tokens taken out @param {unknown} t */
const norm = (t) => String(t).replace(TOKEN, (_m, _mode, _id, shown) => shown).split('R⟨').join('').split('⟩').join('');

/** a refinement that rewrites every string it is handed and keeps its words (ids kept) @param {any} v @param {string} [k] @returns {any} */
const refine = (v, k = '') => (typeof v === 'string' ? (k === 'id' ? v : `R⟨${v}⟩`) : Array.isArray(v) ? v.map((x) => refine(x)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([kk, x]) => [kk, refine(x, kk)])) : v);
/** the model's answer, in the shape the pass applies (READER 124d's fourth seat) @param {string} key @param {any} payload */
function answer(key, payload) {
  if (key === 'connectionsMap') {
    const n = payload.npcs || []; const f = payload.factions || []; const i = payload.institutions || [];
    const items = n.map((/** @type {any} */ x, /** @type {number} */ j) => ({ from: x.name, to: f[j % Math.max(1, f.length)]?.name || i[0]?.name || n[(j + 1) % n.length]?.name, via: i[j % Math.max(1, i.length)]?.name || '', nature: 'owes money to' })).filter((/** @type {any} */ x) => x.from && x.to);
    return { items };
  }
  if (key === 'frictionPoints') {
    const n = payload.npcs || []; const f = payload.factions || [];
    return { items: n.slice(0, 4).map((/** @type {any} */ x, /** @type {number} */ j) => (j % 2 === 0 ? { who: x.name, what: `R⟨${x.name} resents ${f[0]?.name || 'the council'} for an old slight.⟩` } : { who: `${x.name} and ${n[0].name}`, what: `R⟨${x.name} owes ${n[0].name} a debt.⟩` })) };
  }
  if (key === 'tabNotes') {
    const n = (payload.npcs || []).map((/** @type {any} */ x) => x.name);
    return { npcs: `R⟨${n.join(', ')} hold the threads here.⟩`, power: `R⟨${(payload.factions || []).map((/** @type {any} */ x) => x.name).join(' and ')} weigh on ${n[0] || 'the town'}.⟩` };
  }
  if (key === 'identityMarkers') return { items: ['R⟨a bell that rings at noon⟩'] };
  if (Array.isArray(payload)) return { items: refine(payload) };
  return refine(payload);
}
/** the server's narration of a record, executed @param {any} record */
function narrate(record) {
  const c = clone(record);
  c.thesis = `R⟨${(record.npcs || []).map((/** @type {any} */ n) => n?.name).filter(Boolean).join(', ')}: these people hold the town.⟩`;
  for (const [key, spec] of Object.entries(REFINEMENT_PASSES)) {
    let payload; try { payload = spec.extract(record, { pinnedNpcIds: [] }); } catch { continue; }
    if (payload == null || (typeof payload === 'object' && !Array.isArray(payload) && !Object.keys(payload).length) || (Array.isArray(payload) && !payload.length)) continue;
    try { spec.apply(c, answer(key, payload)); } catch { /* a pass the shape does not fit */ }
  }
  wrapEntityRefsInProse(c);
  return /** @type {any} */ (scrubClerkRegister(c));
}

/** the daily life the server writes, naming the first people (READER 124d's fourth seat) @param {any} rec */
function dailyOf(rec) { const n = (rec.npcs || []).map((/** @type {any} */ x) => x?.name).filter(Boolean); return { dawn: `R⟨${n.slice(0, 3).join(' and ')} open the stalls.⟩`, night: `R⟨${n[0] || 'No one'} walks the wall.⟩` }; }
const S = () => useStore.getState();
let SAVE = 'save-k12-s14'; let seq = 0;
/** @param {any} rec @param {any} ai */
function open(rec, ai) {
  seq += 1; SAVE = `save-k12-s14-${seq}`;
  const entry = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z', aiData: { narrativeMode: 'narrated', aiSettlement: clone(ai), aiDailyLife: dailyOf(rec) } };
  useStore.setState((s) => { s.savedSettlements = [entry]; });
  S().hydrateFromSave(entry);
}
const settle = async () => { await S().applyCosmeticRename?.({ saveId: SAVE, oldName: '\u0001zz', newName: '\u0001yy', kind: 'person' }); await new Promise((r) => setTimeout(r, 5)); };
const record = () => clone(S().settlement);
const copy = () => clone(S().savedSettlements.find((/** @type {any} */ e) => e.id === SAVE)?.aiData?.aiSettlement ?? null);
const aiAll = () => clone(S().savedSettlements.find((/** @type {any} */ e) => e.id === SAVE)?.aiData ?? null);
/** the names the rename leaves where they are, held by other entities (powers, institutions, services, quarters, the town; and, since
 * K12-S33 (8), a TWIN: another card of the exact name, renamed apart by id, keeps it) @param {any} rec @param {number} self */
const othersHold = (rec, self) => new Set([
  // K12-S33 (8): ANOTHER CARD of the exact name (a twin) is renamed apart, so it holds the name the act leaves in place
  ...(rec.npcs || []).filter((/** @type {any} */ n, /** @type {number} */ j) => j !== self && rec.npcs.filter((/** @type {any} */ m) => m.name === n.name).length > 1).map((/** @type {any} */ n) => n.name),
  ...(rec.powerStructure?.factions || []).flatMap((/** @type {any} */ f) => [f?.name, f?.faction]),
  ...(rec.institutions || []).map((/** @type {any} */ x) => x?.name),
  ...Object.values(rec.availableServices || {}).flatMap((/** @type {any} */ l) => (Array.isArray(l) ? l.map((x) => x?.name) : [])),
  ...(rec.spatialLayout?.quarters || []).map((/** @type {any} */ q) => q?.name),
  rec.name,
].filter((n) => typeof n === 'string' && n).map((n) => n.trim()));

const ROWS = { people: 0, oldAfterAFreeName: /** @type {string[]} */ ([]), oldInAReference: /** @type {string[]} */ ([]), doubled: /** @type {string[]} */ ([]), backByteForByte: 0, backNot: /** @type {string[]} */ ([]), agreedLeaves: 0, refsAtNarration: 0, refFollowed: 0, refLeftHeldByAnother: 0, refLeft: /** @type {string[]} */ ([]), refWrong: /** @type {string[]} */ ([]) };
/** @type {Record<string, Record<string, number>>} */ const SHARED = {};
/** @type {Record<string, string[]>} */ const OTHERS = {};

/** @param {'C' | 'V'} plan */
async function corpus(plan) {
  await loadGenerationLawPayloads();
  for (const seed of SEEDS[plan]) {
    const born = birth(plan, seed); const copy0 = narrate(born);
    const c0 = leaves(copy0); const r0 = new Map(leaves(born));
    const agreed = new Set(c0.filter(([q, t]) => r0.has(q) && norm(t) === r0.get(q)).map(([q]) => q));
    ROWS.agreedLeaves += agreed.size;
    const names = (born.npcs || []).map((/** @type {any} */ n) => String(n?.name || ''));
    for (let i = 0; i < names.length; i += 1) {
      const name = names[i]; const m = BR.exec(name); if (!m) continue;
      const base = m[1]; ROWS.people += 1;
      const refs = c0.filter(([q, t]) => NAME_REFERENCE.test(gen(q)) && t.trim() === name).map(([q]) => q);
      ROWS.refsAtNarration += refs.length;
      /** one act's rows @param {string} act @param {any} before the record before the act */
      const check = (act, before) => {
        const rec = record(); const cp = copy(); const rm = new Map(leaves(rec)); const cm = new Map(leaves(cp));
        // (5) K12-S17: EVERY leaf of the copy and its daily life: the person's original full name or its stripped possessive
        for (const [q, t] of leaves(aiAll())) {
          const old = t.includes(name) || t.includes(`${base} ${m[2]}'s`);
          if (old && act.includes('free name at once')) ROWS.oldAfterAFreeName.push(`${plan} ${seed} ${name}: ${gen(q)} "${t.slice(0, 120)}"`);
          if (old && !act.includes('put back') && NAME_REFERENCE.test(gen(q).replace(/^\.aiSettlement/, ''))) ROWS.oldInAReference.push(`${act} ${seed} ${name}: ${gen(q)} "${t}"`);
          if (/\(([^()]+)\) \(\1\)/.test(t)) ROWS.doubled.push(`${act} ${seed} ${name}: ${gen(q)} "${t.slice(0, 120)}"`);
        }
        const card = rec.npcs[i].name; const old = before.npcs[i].name;
        for (const q of refs) {
          if (cm.get(q) === card) { if (old !== card) ROWS.refFollowed += 1; continue; }
          if (othersHold(before, i).has(old)) { ROWS.refLeftHeldByAnother += 1; ROWS.refLeft.push(`${plan} ${seed} ${act} ${name}: ${gen(q)} "${cm.get(q)}"`); continue; }
          ROWS.refWrong.push(`${plan} ${seed} ${act} ${name}: ${gen(q)} "${cm.get(q)}" (the card "${card}")`);
        }
        // (2) over the leaves whose words the narration kept (the record's, once the mark and the tokens are out)
        for (const [q, t] of cm) if (agreed.has(q) && norm(t) !== rm.get(q)) { SHARED[act] = SHARED[act] || {}; SHARED[act][gen(q)] = (SHARED[act][gen(q)] || 0) + 1; }
        // (3) a name leaf that does not name the person (nor his bare base) and moved, where the record's did not
        for (const [q, t] of c0) if (NAMEBEARING.test(q) || NAME_REFERENCE.test(gen(q))) {
          if (t.includes(name) || t.includes(base) || q === `.npcs[${i}].name`) continue;
          if (cm.get(q) !== t && rm.get(q) === r0.get(q)) (OTHERS[act] = OTHERS[act] || []).push(`${plan} ${seed} ${name}: ${gen(q)} "${t}" -> "${cm.get(q)}"`);
        }
      };
      open(born, copy0); let pre = record(); await renameAsTheLineWhereRefused(useStore, i, NEW); await settle(); check(`${plan} D a free name at once`, pre);
      open(born, copy0); pre = record(); await renameAsTheLineWhereRefused(useStore, i, base); await settle(); check(`${plan} A the bracket dropped`, pre);
      pre = record(); await renameAsTheLineWhereRefused(useStore, i, name); await settle(); check(`${plan} B then put back`, pre);
      if (JSON.stringify(copy()) === JSON.stringify(copy0)) ROWS.backByteForByte += 1; else ROWS.backNot.push(`${plan} ${seed} ${name}`);
      open(born, copy0); await renameAsTheLineWhereRefused(useStore, i, base); await settle(); pre = record(); await renameAsTheLineWhereRefused(useStore, i, NEW); await settle(); check(`${plan} C dropped, then a free name`, pre);
    }
  }
}

/**
 * V dp-city-5 AS SAVED BEFORE THE LATIN-INSPIRED ROW (2026-12-14, NAME FORMS BUILD 10, by the chair's ruling of 12:17 UTC: a premise
 * no birth holds any more is kept as the record saved before the row, as N-137 point 3 ruled `savedBeforeNorseM98`; the record's
 * source moves, the assertions are unchanged). The row draws no whole name twice in a town, so the grove elder bears no bracket;
 * a town saved before the row (the birth at `a62be841be2e`) holds the four cards' names and the grove elder's two ties' lines
 * below (the same ids, types and ends).
 * @param {any} t @returns {any}
 */
function savedBeforeLatinCity5(t) {
  const named = { npc_elder_grove_council: 'Messalina Ravilla (the grove elder)', npc_veiled_a75712c890571338: 'Messalina Ravilla the Younger', npc_mercenary_quarter: 'Gratus Rutilius', npc_veiled_b7c180a9c1161677: 'Lucia Celer' };
  for (const c of t.npcs) if (c.id in named) c.name = named[/** @type {keyof typeof named} */ (c.id)];
  const lines = {
    tie_npc_elder_grove_council: {
      description: 'Gratus Rutilius took Messalina Ravilla (the grove elder) under their wing early and taught them the customs, the clients, and the names worth knowing.',
      tension: 'Messalina Ravilla (the grove elder) has taken on a client Gratus Rutilius turned away on principle.',
      npc1Name: 'Messalina Ravilla (the grove elder)', npc2Name: 'Gratus Rutilius',
    },
    tie_npc_veiled_b7c180a9c1161677: {
      description: "Lucia Celer's money goes into Messalina Ravilla the grove elder's alms box and comes out clean, and nobody checks the grove elder's accounts.",
      tension: "A visiting cleric has asked to audit the shrine's books. Lucia Celer has offered to handle it.",
      npc1Name: 'Lucia Celer', npc2Name: 'Messalina Ravilla (the grove elder)',
    },
  };
  for (const r of t.relationships) if (r.id in lines) Object.assign(r, lines[/** @type {keyof typeof lines} */ (r.id)]);
  return t;
}
describe('K12-S14\'s addendum: V dp-city-5, a name reference is never walked as prose (no bracket appended inside it)', () => {
  it('"Messalina Ravilla (the grove elder)": the bracket dropped, then put back: the copy the server built comes back byte for byte, its references included', async () => {
    await loadGenerationLawPayloads();
    const born = savedBeforeLatinCity5(birth('V', 'dp-city-5')); const copy0 = narrate(born); const WHO = 'Messalina Ravilla (the grove elder)'; // as saved before the Latin-inspired row
    const i = born.npcs.findIndex((/** @type {any} */ n) => n.name === WHO);
    expect(i >= 0 && leaves(copy0).some(([q, t]) => NAME_REFERENCE.test(gen(q)) && t === WHO), 'the premise: a reference names her').toBe(true);
    open(born, copy0); await renameAsTheLineWhereRefused(useStore, i, 'Messalina Ravilla'); await settle(); await renameAsTheLineWhereRefused(useStore, i, WHO); await settle();
    expect(leaves(copy()).filter(([, t]) => t.includes('(the grove elder) (the grove elder)')).map(([q]) => q), 'a bracket appended twice').toEqual([]);
    expect(copy(), 'byte for byte').toEqual(copy0);
  }, 120_000);
});

describe('K12-S14: THE BAR ON COPIES THE SERVER\'s OWN PASSES BUILT', () => {
  it('plan C: every bracketed person, four acts each', async () => { await corpus('C'); }, 1_800_000);
  it('plan V: every bracketed person, four acts each', async () => { await corpus('V'); }, 1_800_000);
  it('(1) every name-reference leaf that named the person names him as the record\'s card does, where no entity the rename leaves in place held the old name', () => {
    // RE-PINNED 2026-12-13 (NAME FORMS BUILD 5; the nineteenth chair's N-43 point 4 (h), signed in advance within bounds, a name, a sentence, a count or a digest alone): 263 -> 245 bracketed people. THE CAUSE: the
    // Germanic-inspired name forms (N-43 (a)) draw no whole name twice in a town, so fewer people need a bracket.
    // RE-PINNED 2026-12-14 (NAME FORMS BUILD 9; the nineteenth chair's N-132 point 2 (a), signed for every row on either lane, here as in
    // the sister file): 245 -> 190 bracketed people, the Norse-inspired row's name forms drawing no whole name twice in a town.
    // RE-PINNED 2026-12-14 (NAME FORMS BUILD 10; N-132 point 2 (a), signed for every row on either lane): 190 -> 178 bracketed
    // people, the Latin-inspired row's name forms drawing no whole name twice in a town.
    // RE-PINNED 2026-12-14 (NAME FORMS MEET 1, the second lane met; N-132 point 2 (a), signed for every row on either lane): 178 -> 122
    // bracketed people on the merged tree, the Celtic-, the Slavic- and the Greek-inspired rows' name forms beside the three above.
    // RE-PINNED 2026-12-14 (NAME FORMS MEET 2, the fourth lane met; the twentieth chair's T-20 point 3 (a)): 122 -> 76 bracketed
    // people on the merged tree, the South-Asian- and the Mesoamerican-inspired rows' name forms beside the six above.
    // SET 2026-12-15 (NAME FORMS MEET 3, the last meeting, the third lane met; the twentieth chair's ruling of 05:45 UTC amending T-20
    // point 3 (b) by name): 76 -> 20 bracketed people on the merged tree, the Arabic- and the Steppe-inspired rows' name forms beside
    // the eight above; the 20 are the East-Asian-inspired towns'.
    expect(ROWS.people, 'the 20 (anti-vacuity: both corpora ran)').toBe(20);
    expect(ROWS.refsAtNarration, 'the name-reference leaves that named the person at narration (anti-vacuity; the passes hand the model the first six to eight people)').toBe(10);
    // SET 2026-12-15 (NAME FORMS MEET 3, the last meeting; the chair's ruling of 05:45 UTC, the references counted again): 21 -> 10, the
    // references to the 56 fewer bracketed people (the third lane's rows).
    // RE-PINNED 2026-12-14 (NAME FORMS MEET 2, the fourth lane met; T-20 point 3 (a) read with the count above, as MEET 1 read it;
    // named for the chair's veto): 40 -> 21, the references to the 46 fewer bracketed people (the fourth lane's rows).
    // RE-PINNED 2026-12-14 (NAME FORMS MEET 1, the second lane met; N-132 point 2 (a) read with the count above, as BUILD 9 and 10
    // read it; named for the chair's veto): 43 -> 40, the references to the 56 fewer bracketed people (the second lane's rows).
    // RE-PINNED 2026-12-14 (NAME FORMS BUILD 10; N-132 point 2 (a) read with the count above, as BUILD 9 read it; named for the
    // chair's veto): 49 -> 43, the references to the 12 fewer bracketed people (the Latin-inspired row's name forms).
    // RE-PINNED 2026-12-14 (NAME FORMS BUILD 9; N-132 point 2 (a) read with the count above, as BUILD 5 read N-43 point 4 (h); named for the
    // chair's veto): 57 -> 49, the references to the 55 fewer bracketed people (the Norse-inspired row's name forms).
    // RE-PINNED 2026-12-13 (NAME FORMS BUILD 5; N-43 point 4 (h), within bounds, a count alone): 63 -> 57, the references to the 18
    // fewer bracketed people above (the Germanic-inspired name forms, N-43 (a)); every reference still follows or is left as counted.
    // JOIN B (the fourteenth chair's ruling JB-6, 2026-12-02): 62 -> 63 by measurement on the joined tree. The 63rd is V dp-town-11
    // `.connectionsMap[7].from` "Christophoros Comnenus (the master baker)", new in point 127's re-dealt birth of that town; it
    // follows the rename like the other 62.
    expect(ROWS.agreedLeaves, 'the leaves whose words the narration kept (anti-vacuity for (2))').toBeGreaterThan(10_000);
    expect(ROWS.refWrong, 'a name-reference leaf that did not follow, the old name his alone').toEqual([]);
    expect(ROWS.refLeft, 'left where an entity the rename leaves in place held the old name').toEqual(LEFT_HELD_BY_ANOTHER);
  });
  it('(5) K12-S17, every leaf of the copy and its daily life: after a free name no leaf carries the old full name or its stripped possessive; after any act no NAME REFERENCE does (a two-party `who` included); no bracket doubled anywhere', () => {
    expect(ROWS.oldAfterAFreeName, 'after a free name').toEqual([]);
    expect(ROWS.oldInAReference, 'in a name reference, after the free name, the drop, the drop then a free name').toEqual([]);
    expect(ROWS.doubled, 'a doubled bracket').toEqual([]);
  });
  it('(4) the put-back: the copy the server built comes back byte for byte for 244 of 245; the one is V dp-city-143, where the drop made TWINS (K12-S33 (8): renamed apart by id, a reference by name alone names the twin still and stays)', () => {
    expect(ROWS.backNot, 'not byte for byte').toEqual(['V dp-city-143 Rong Xu (the lady)']);
    expect(ROWS.backByteForByte).toBe(19); // SET 2026-12-15 (NAME FORMS MEET 3, the last meeting; the chair's ruling of 05:45 UTC): 75 -> 19, as the 76 -> 20 above. RE-PINNED 2026-12-14 (NAME FORMS MEET 2, the fourth lane met; T-20 point 3 (a)): 121 -> 75, as the 122 -> 76 above. RE-PINNED 2026-12-14 (NAME FORMS MEET 1, the second lane met; N-132 point 2 (a)): 177 -> 121, as the 178 -> 122 above. RE-PINNED 2026-12-14 (NAME FORMS BUILD 10; N-132 point 2 (a)): 189 -> 177, as the 190 -> 178 above. RE-PINNED 2026-12-14 (NAME FORMS BUILD 9; N-132 point 2 (a)): 244 -> 189, as the 245 -> 190 above, the same one not back. RE-PINNED 2026-12-13 (NAME FORMS BUILD 5; the nineteenth chair's N-43 point 4 (h), signed in advance within bounds, a name, a sentence, a count or a digest alone): 262 -> 244, as the 263 -> 245 above
  });
  it('(2) every leaf the copy shares with the record says what the record says (the mark and the id tokens out), after each act', () => {
    expect(SHARED).toEqual({});
  });
  it('(3) no other entity\'s name moved in the copy', () => {
    expect(OTHERS).toEqual({});
  });
});

/**
 * The measured remainder of (1): V dp-city-143's two leaves, "Rong Xu", where the plain Rong Xu holds the exact name too. Since
 * K12-S33 (8) (the fourteenth chair's ruling on READER 124d's FINAL 6) TWINS ARE RENAMED APART BY ID: the renamed card moves, the
 * twin keeps the name, and a reference by name alone names the twin still and stays (before, the record's join renamed BOTH cards,
 * L2, and the reference followed them).
 */
const LEFT_HELD_BY_ANOTHER = /** @type {string[]} */ ([
  'V dp-city-143 V B then put back Rong Xu (the lady): .connectionsMap[].from "Rong Xu"',
  'V dp-city-143 V C dropped, then a free name Rong Xu (the lady): .connectionsMap[].from "Rong Xu"',
]);
