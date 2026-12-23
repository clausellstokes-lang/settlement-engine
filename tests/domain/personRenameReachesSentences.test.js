/**
 * tests/domain/personRenameReachesSentences.test.js — POINT 124d, K12: A PERSON's RENAME REACHES THE GENERATED SENTENCES
 * ABOUT THAT PERSON, BY THE TOWN's RULE (the owner left K12 to the chair by name, 02:04 UTC on 2026-11-30; the chair decided
 * the town's rule: `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` on `lane/chair-2026-11-08`; the measure
 * `docs/chair/2026-11-28/twelfth/rename-tail/K12-MEASURE.md`).
 *
 * The product's person rename (`renameNpcImpl` / the Library's `withNpcRenamed` -> `factionRename.js ::
 * applyNpcRenameToSettlement`) rewrote the name KEYS only, so every stored sentence kept the old name (C 465 leaves on 61
 * towns, V 542 on 67) and the owner's page printed it. The writer now passes the person's stored sentence homes
 * (`relationships[].description` / `.tension`, `npcs[].goal.short` / `.long`, `npcs[].secret.what` / `.stakes`,
 * `prominentRelationship.full` / `.phrasing` / `.tension`, `pressureSentence`; and `prominentRelationship.npc1` / `.npc2` by
 * equality) through `townRename.js :: personNameRewrite`, the town's shielded rule with its do-nothing arm, which knows TWO
 * FORMS: the full stored name, and the possessive the generator writes for a born name that holds its role in brackets,
 * "Masao Deng the brewer's".
 *
 * THE DM's OWN WORDS ARE NEVER REWRITTEN, ON ANY PATH (the town's rule, K2-3 (A)): a home the DM edited keeps its field and
 * its ledger `value` as typed; only the ledger's `originalValue`, the ENGINE's sentence, follows, so a revert prints the
 * generated sentence under the new name. The filed patch moved the DM's words too (the power's rule); that half is not taken.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyNpcRenameToSettlement, npcRenameChanges } from '../../src/domain/factionRename.js';
import { applyUserEdit, getOriginalValue, isEdited, revertUserEdit } from '../../src/domain/userEdits.js';
import { ownerSetNameOf, renameTownInRecord } from '../../src/domain/townRename.js';
import { personBareNameRewrite, personNameRewrite } from '../../src/domain/personRename.js';
import { applySettlementLifecycleOutcomeToSettlement } from '../../src/domain/worldPulse/settlementLifecycleFirstClass.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { savedBeforeSteppeV21 } from '../helpers/savedBeforeSteppeV21.js';

const HEAVY = 120_000;
const NEW = 'Odalric Venn';
const V_CONFIG = Object.freeze({ settType: 'city', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
/** @type {Record<string, any>} */ const born = {};
/**
 * K12-S3's V dp-city-78 AS SAVED BEFORE FAITH-CURE D-4 (the fifteenth chair's ruling "K12 AND STRUCTURE RULED" (1), 2026-12-05;
 * the saved-town form of tests/components/handlerNotCrossed.test.jsx). D-4 re-dealt Uxmalucan's council, and its tie 5 (Dzuna
 * Moo, mentor of Chac Chel Koh (the senior guild master); the same ids, archetype and type) now draws another pair of lines. A
 * town saved before D-4 holds the pair below (the birth at f4a1ca6d2b), so tie 5's description, tension and prose variant are
 * restored as that record held them. NO BORN CARRIER of the case exists at the tip over the populations searched (a bracketed
 * card whose surname's possessive prints later in a line that names it): dp-city 0-599, dp-town 0-199 and dp-metropolis 0-199
 * at V_CONFIG; r2r-city 0-299, r2r-town 0-299 and r2r-metropolis 0-149 at the reader's dials (five hits, each another person
 * of the same surname). Before D-4 dp-city 0-149 held only dp-city-78.
 * THE NAMES TOO (2026-12-14, NAME FORMS D 4, in the form N-137 point 3 (a) signed for `savedBeforeNorseM98` below): the
 * Mesoamerican-inspired row names every card of Uxmalucan anew and draws no whole name twice, so no bracket stands; a town saved
 * before D-4 is saved before the row too, and holds the three cards' names below (the birth at ff2447b81: the same ids) and the
 * tie's two name keys.
 * @param {any} t @returns {any}
 */
// RE-AIMED 2026-12-22 (the grid's law): the nobles' card and its tie were npc_power_noble_families
function savedBeforeD4V78(t) {
  const named = { npc_power_nobility: 'Dzuna Moo', npc_merchant_guilds_15_40: 'Chac Chel Koh (the senior guild master)', npc_brewery: 'Chac Chel Koh (the brewer)' };
  for (const c of t.npcs) if (c.id in named) c.name = named[/** @type {keyof typeof named} */ (c.id)];
  const tie = t.relationships.find((/** @type {any} */ r) => r.id === 'tie_npc_power_nobility' && r.from === 'npc_power_nobility');
  Object.assign(tie, {
    to: 'npc_merchant_guilds_15_40', // today's birth runs this tie to another card, of another kind: the saved kind too
    type: 'mentor_student',
    typeName: 'Mentor and Successor',
    archetypeKey: 'mentor_legacy',
    npc1Name: 'Dzuna Moo',
    npc2Name: 'Chac Chel Koh (the senior guild master)',
    description: 'Dzuna Moo once told a full room that Chac Chel Koh (the senior guild master) was the best pupil they had taught. Dzuna Moo has not said it since.',
    tension: "Chac Chel Koh (the senior guild master) has begun teaching Dzuna Moo's methods as Koh's own.",
    proseVariant: 7,
  });
  savedRoles(t, { npc_merchant_guilds_15_40: 'Master of the Guilds', npc_power_nobility: 'the lady' });
  for (const c of t.npcs) if (c.id === 'npc_power_nobility') c.gender = 'female'; // the saved card's: two women named, so the later word is the surname
  return t;
}
/**
 * K12-S3's C dp-metropolis-98 AS SAVED BEFORE THE NORSE-INSPIRED ROW (2026-12-14, NAME FORMS BUILD 9, SIGNED BY THE CHAIR on its
 * STOP: the record's source moves, the assertion is unchanged, as `savedBeforeD4V78` above). The row draws no whole name twice
 * in a town, so the exchange master and the miller no longer share a name and no bracket stands; a town saved before the row
 * (the birth at 2b07f17df) holds the three cards' names and tie_npc_stone_quarry's lines below (the same ids, type and variant).
 * NO BORN CARRIER of the case exists on the tree: no plan-C birth of metropolis 0 to 199, city 0 to 599 or town 0 to 199 holds a
 * bracketed name's first mention in its stripped possessive with a later surname.
 * @param {any} t @returns {any}
 */
function savedBeforeNorseM98(t) {
  const named = { npc_international_trade_center: 'Hildigunn Illugason (the exchange master)', npc_mills_2_5: 'Hildigunn Illugason (the miller)', npc_stone_quarry: 'Alfhild Svensson' };
  // three women, as that birth held them: two women named, so the later word is the surname
  for (const c of t.npcs) if (c.id in named) { c.name = named[/** @type {keyof typeof named} */ (c.id)]; c.gender = 'female'; }
  const tie = t.relationships.find((/** @type {any} */ r) => r.id === 'tie_npc_stone_quarry' && r.from === 'npc_stone_quarry' && r.to === 'npc_international_trade_center');
  // RE-AIMED 2026-12-22: today's birth draws this tie as another kind; the saved tie's kind too
  Object.assign(tie, {
    type: 'debtor_creditor',
    typeName: 'Outstanding Debt',
    archetypeKey: 'old_debt',
    proseVariant: 9,
    description: 'Hildigunn Illugason (the exchange master) stood surety for Alfhild Svensson once, and the quarry master has kept every term since so that Illugason would never have to pay.',
    tension: "Hildigunn Illugason the exchange master's surety for Alfhild Svensson still stands, and Illugason would like to be released from it.",
    npc1Name: 'Alfhild Svensson',
    npc2Name: 'Hildigunn Illugason (the exchange master)',
  });
  for (const c of t.npcs) if (c.id === 'npc_international_trade_center') c.role = 'Master of the Guilds'; // the saved card's role
  return t;
}
/**
 * K12's V dp-village-99 AS SAVED BEFORE THE SOUTH-ASIAN-INSPIRED ROW (2026-12-14, NAME FORMS D 2, in the form N-137 point 3 (a)
 * signed for `savedBeforeNorseM98` above: the record's source moves, the assertion is unchanged). The row draws no whole name
 * twice in a town, so the militia captain and the boat-headman no longer share a base and no bracket stands; a town saved before
 * the row (the birth at aea99e6b2) holds the two cards' names and the healer's keyed goal below (the same ids and intent). NO
 * BORN CARRIER of the case exists on the tree: no plan-V village of 0 to 199 holds two people of one base with a goal keyed by id
 * to one of them that names the bare base.
 * @param {any} t @returns {any}
 */
function savedBeforeSouthAsianV99(t) {
  const named = { npc_citizen_militia: 'Pradeep Kapur (the militia captain)', npc_fisher_s_landing: 'Pradeep Kapur (the boat-headman)' };
  for (const c of t.npcs) if (c.id in named) c.name = named[/** @type {keyof typeof named} */ (c.id)];
  const healer = t.npcs.find((/** @type {any} */ c) => c.id === 'npc_healer_divine_1st_level');
  healer.goal.long = 'Clear the debt to Pradeep Kapur without anyone ever learning there was one.';
  // RE-AIMED 2026-12-22: the saved goal's key too (today's birth keys the healer's goal elsewhere)
  healer.goal.intent.long = { family: 'TIES', kind: 'debtor', key: 'repay_debt', target: { kind: 'npc', id: 'npc_citizen_militia' } };
  return t;
}
/**
 * RE-AIMED 2026-12-22 (the grid's law): today's birth holds the nobles' card as npc_power_nobility (was npc_power_noble_families)
 * and three of the saved ties run to other people; a town saved before the row holds the ids `savedBeforeSteppeV21` names.
 * @param {any} born
 */
function heldAsSaved(born) {
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the same seed; the house of the red light district has its keeper under another id now, and the nobles' tie runs to other people
  const t = JSON.parse(JSON.stringify(born).split('npc_power_nobility').join('npc_power_noble_families').split('npc_brothel_red_light_district').join('npc_red_light_district'));
  for (const [from, to] of [['npc_merchant_guilds_15_40', 'npc_red_light_district'], ['npc_veiled_c253182cd2c83fa3', 'npc_cobbler_s_guild'], ['npc_cobbler_s_guild', 'npc_weavers_textile_workers'], ['npc_power_noble_families', 'npc_merchant_guilds_15_40']]) {
    t.relationships.find((/** @type {any} */ r) => r.id === `tie_${from}` && r.from === from).to = to;
  }
  // the crafts' power rules it today (3d53e4737e, 3d544685b9); a town saved before is ruled by its merchants, as that birth held it
  for (const f of t.powerStructure.factions) f.isGoverning = f.faction === 'Merchants';
  Object.assign(t.powerStructure, { governingName: 'Merchants', government: 'Merchant Council' });
  return t;
}
/**
 * RE-AIMED 2026-12-22 (the grid's law): today's births of V dp-village-575 and C dp-city-71 draw other ties (no plan-V village of
 * 0 to 1199 holds the K12-S1 shape, no plan-C city of 0 to 299 prints a surname's "a hold on ... too"), so each is read as a town
 * saved before holds it (the birth at b5f1943b67: the same ids), in the form of `savedBeforeNorseM98`: the names swapped
 * whole, the one tie restored. The assertions are unchanged.
 * @param {any} born @param {Array<[string, string]>} names today's name, the saved name @param {any} tie the saved tie's fields
 */
function savedWithTie(born, names, tie) {
  let text = JSON.stringify(born);
  for (const [now, then] of names) text = text.split(now).join(JSON.stringify(then).slice(1, -1));
  const t = JSON.parse(text);
  Object.assign(t.relationships.find((/** @type {any} */ r) => r.id === tie.id && r.from === tie.from), tie);
  return t;
}
/** the saved cards' roles (a later mention reads them) @param {any} t @param {Record<string, string>} roles */
function savedRoles(t, roles) {
  for (const c of t.npcs) if (c.id in roles) c.role = roles[c.id];
  return t;
}
// RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the same two cards of dp-village-575, were M\u00f6ge of the J\u00fcrkin and M\u00f6ge daughter of Yis\u00fcgei
/** K12-S1's V dp-village-575 as saved: the mentor tie (also the town's prominent tie) and the keyed goal. @param {any} born */
function savedBeforeV575(born) {
  const t = savedWithTie(born, [['Atinuk\u1eb9 Aj\u1ecdk\u1eb9', "Moge of the Ba'arin"], ['Atinuk\u1eb9 Adunni', 'Moge daughter of Yisugei']], {
    id: 'tie_npc_blacksmith', from: 'npc_blacksmith', to: 'npc_lord_s_steward', type: 'mentor_student', typeName: 'Mentor and Successor', archetypeKey: 'mentor_legacy', proseVariant: 4,
    npc1Name: "Moge of the Ba'arin", npc2Name: 'Moge daughter of Yisugei', npc1Role: 'the smith', npc2Role: 'the steward',
    description: "Moge daughter of Yisugei spent seven years at Moge of the Ba'arin's side. Half of the people Moge daughter of Yisugei deals with first came through Moge of the Ba'arin's door.",
    tension: "Moge of the Ba'arin has taken a new apprentice, and Moge daughter of Yisugei has heard the apprentice is being taught things the steward never was.",
  });
  const tie = t.relationships.find((/** @type {any} */ r) => r.id === 'tie_npc_blacksmith' && r.from === 'npc_blacksmith');
  t.prominentRelationship = { ...t.prominentRelationship, npc1: tie.npc1Name, npc2: tie.npc2Name, full: tie.description, phrasing: tie.description, tension: tie.tension };
  t.prominentRelationship.phrasing = "Moge of the Ba'arin mentors Moge daughter of Yisugei";
  const priest = t.npcs.find((/** @type {any} */ n) => n.id === 'npc_parish_church');
  priest.goal.short = 'Make sure no one else learns how much is owed to Moge daughter of Yisugei.';
  priest.goal.intent.short = { family: 'TIES', kind: 'debtor', key: 'repay_debt', target: { kind: 'npc', id: 'npc_lord_s_steward' } };
  return t;
}
// RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the same two cards of dp-city-71, were Gong Ai and Zhang Ai
/** K12-S3's C dp-city-71 as saved: the two cards' names, the holder's role and the debt tie. @param {any} born */
const savedBeforeC71 = (born) => savedRoles(savedWithTie(born, [['Berhan Zamada daughter of Gabra Masqal', 'Lanying Wang'], ['Berhan Zamada daughter of Samuel', 'Kozue Gao']], {
  id: 'tie_npc_merchant_guilds_15_40', from: 'npc_merchant_guilds_15_40', to: 'npc_enchanter_s_shop', type: 'debtor_creditor', typeName: 'Outstanding Debt', archetypeKey: 'old_debt', proseVariant: 2,
  npc1Name: 'Lanying Wang', npc2Name: 'Kozue Gao', npc1Role: 'Lord Mayor', npc2Role: 'the enchanter',
  description: 'Lanying Wang owes Kozue Gao for an old kindness. Neither mentions it, and both know exactly how much is still owed.',
  tension: 'Someone else has learned what favour Lanying Wang owes Kozue Gao, and now has a hold on Wang too.',
}), { npc_merchant_guilds_15_40: 'Lord Mayor' });
beforeAll(async () => {
  await loadGenerationLawPayloads();
  // AS SAVED BEFORE THE STEPPE-INSPIRED ROW (2026-12-14, NAME FORMS C 5; N-137 point 3 (a)): the row draws no whole name twice in a
  // town, so the seat holder's bracket no longer stands; the record's source moves, the assertions are unchanged
  born.V = savedBeforeSteppeV21(heldAsSaved(generateSettlementPipeline(birthConfig(V_CONFIG), null, { seed: 'dp-city-21', customContent: {} })));
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was dp-town-2, whose sentences name its first person twice now; the lowest plan-C town
  // that names its first person more than twice
  born.C = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-0', customContent: {} });
  born.V99 = generateSettlementPipeline(birthConfig({ ...V_CONFIG, settType: 'village' }), null, { seed: 'dp-village-99', customContent: {} }); // the bare base (the chair's BUILD, 03:09)
  born.V99S = savedBeforeSouthAsianV99(generateSettlementPipeline(birthConfig({ ...V_CONFIG, settType: 'village' }), null, { seed: 'dp-village-99', customContent: {} })); // K12's measured case, as saved before the South-Asian-inspired row
  born.V98 = generateSettlementPipeline(birthConfig({ ...V_CONFIG, settType: 'village' }), null, { seed: 'dp-village-98', customContent: {} }); // K12-S1 (READER 124d's stopper)
  born.V575 = savedBeforeV575(generateSettlementPipeline(birthConfig({ ...V_CONFIG, settType: 'village' }), null, { seed: 'dp-village-575', customContent: {} })); // K12-S1, re-picked by NAMES WIRE 3 (the case says how)
  born.T5200 = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-644', customContent: {} }); // RE-AIMED 2026-12-23 (81215189b0, R126 re-dealt the ties): was dp-thorp-22, whose Ilse Thalmann is so named no more; before it dp-thorp-3042, Rognvald Fjallgeisson // K12-S3 (READER 124d's F2). RE-PICKED BY THE PREMISE 2026-12-21 by NAMES WIRE 3: under the grown pools dp-thorp-5200's pair prints another line; dp-thorp-3042 is the lowest plan-C thorp whose later mention is a second name (was dp-thorp-5200, Megingoz Clemens). RE-AIMED 2026-12-14 by NAME FORMS BUILD 7 (N-57 point 4 (a) (3)): the name forms left no dp-thorp of 0 to 999 holding the shape; dp-thorp-5200 holds it under the forms as built (dp-thorp-1163 does too, in a culture whose row is not yet built, so it is passed over)
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS BUILD 9): under the Norse-inspired row (N-132 point 1) dp-thorp-87 prints no
  // "a hold on <surname> too" (its pair's tie draws another line), nor does any plan-C thorp of 0 to 599 (two print the line, each
  // with a pronoun); dp-metropolis-10 is the lowest plan-C metropolis whose line takes the surname as the later mention (was
  // dp-thorp-87, Eirik Ragnarsson). RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS MEET 1, the second lane met, N-96 (a)
  // and (b)): under the Slavic-inspired row dp-metropolis-10 prints the line no more; on the merged tree no plan-C metropolis or city
  // of 0 to 199 of a wired row prints it with a surname; dp-city-71 is the lowest plan-C carrier of a culture no name forms' lane
  // wires whose surname no other card bears (metropolis 80, 90, 100, 122 and city 31 are of rows the third and the fourth lanes
  // wire, and would move at their meetings; in metropolis 146 two more cards bear "Qian") (was dp-metropolis-10, Boleslav Ilić)
  born.C_C71 = savedBeforeC71(generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-71', customContent: {} })); // K12-S3
  born.V78 = savedBeforeD4V78(generateSettlementPipeline(birthConfig({ ...V_CONFIG, settType: 'city' }), null, { seed: 'dp-city-78', customContent: {} })); // K12-S3 (a bracketed later possessive), as saved before D-4
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was dp-metropolis-98, which holds no stone quarry and no exchange now; the lowest plan-C
  // metropolis with the three cards and the quarry master's tie to the exchange master, an outstanding debt as the saved one
  born.C_M98 = savedBeforeNorseM98(generateSettlementPipeline(birthConfig({ settType: 'metropolis' }), null, { seed: 'dp-metropolis-161', customContent: {} })); // K12-S3 (a first mention in the stripped possessive), as saved before the Norse-inspired row
}, HEAVY);

/** @param {unknown} v @returns {string[]} */
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
/** every other person's and house's name @param {any} s @param {string} except */
const otherNames = (s, except) => [...(s.npcs || []).map((n) => n.name).filter((n) => n !== except), ...(s.institutions || []).map((i) => i.name)];
/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {any} o @param {string} path */ const at = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);

/** the renamed person: V's bracketed seat holder, and C's first plain-named person a stored sentence names @param {'V'|'C'} k */
function personOf(k) {
  const s = born[k];
  if (k === 'V') return 'Senggum Chagatai (the senior guild master)';
  return (s.npcs || []).map((n) => n.name).find((n) => !/\(/.test(n) && (s.relationships || []).some((r) => String(r.description || '').includes(n)));
}

/** no stored sentence keeps the old name, in either form @param {'V'|'C'} k */
function reachesTheSentences(k) {
  const s = born[k]; const who = personOf(k);
  expect(who && (s.npcs || []).some((n) => n.name === who), `${k}: the premise: the person stands`).toBe(true);
  const before = strings(s).filter((t) => t !== who && t.includes(who));
  expect(before.length, `${k}: the premise: stored sentences name the person`).toBeGreaterThan(2);
  const rec = clone(s);
  expect(applyNpcRenameToSettlement(rec, who, NEW).changed).toBe(true);
  const stripped = who.replace(/\s*\(([^)]+)\)$/, ' $1');
  expect(strings(rec).filter((t) => t.includes(who)), `${k}: the full old name left`).toEqual([]);
  if (stripped !== who) expect(strings(rec).filter((t) => t.includes(`${stripped}'s`)), `${k}: the possessive left`).toEqual([]);
  expect(strings(rec).filter((t) => t.includes(NEW)).length, `${k}: the new name stands in the sentences`).toBeGreaterThanOrEqual(before.length);
  expect(otherNames(rec, NEW), `${k}: every other person's and house's name unmoved`).toEqual(otherNames(s, who));
}

describe('K12: the person\'s rename reaches the generated sentences (the town\'s rule)', () => {
  it('V dp-city-21, a bracketed name: no stored sentence keeps the old name, in either form', () => { reachesTheSentences('V'); });
  it('C dp-town-0, a plain name: no stored sentence keeps the old name', () => { reachesTheSentences('C'); });
  it('the Library\'s immutable form (npcRenameChanges) moves the same sentences and never mutates its input', () => {
    for (const k of /** @type {const} */ (['V', 'C'])) {
      const s = clone(born[k]); const who = personOf(k); const before = JSON.stringify(s);
      const { changed, changes } = npcRenameChanges(s, who, NEW);
      expect(changed).toBe(true);
      expect(JSON.stringify(s), `${k}: the input is untouched`).toBe(before);
      const inPlace = clone(born[k]); applyNpcRenameToSettlement(inPlace, who, NEW);
      expect(JSON.stringify({ ...s, ...changes }), `${k}: the two forms agree`).toBe(JSON.stringify(inPlace));
    }
  });
  it('a rename back (A to B to A) is byte for byte (both towns)', () => {
    for (const k of /** @type {const} */ (['V', 'C'])) {
      const s = born[k]; const who = personOf(k);
      const rec = clone(s);
      applyNpcRenameToSettlement(rec, who, NEW);
      applyNpcRenameToSettlement(rec, NEW, who);
      expect(JSON.stringify(rec), k).toBe(JSON.stringify(s));
    }
  });
  it('THE NAMED EXCEPTION to the byte-for-byte rename back: a sentence that wrote a bracketed name\'s FULL possessive comes back STRIPPED', () => {
    // The generator writes the possessive of a bracketed name stripped ("Masao Deng the brewer's"); where a sentence holds the
    // full name's possessive instead ("Masao Deng (the brewer)'s"), the rename writes "Odalric Venn's" and the rename back can
    // only write the form the generator writes, the stripped one. Everything else in the record comes back byte for byte.
    const who = 'Masao Deng (the brewer)';
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'npc.1', name: who }, { id: 'npc.2', name: 'Mira Solt' }],
      relationships: [{ npc1Name: who, npc2Name: 'Mira Solt', description: `Mira Solt keeps ${who}'s books.`, tension: `Masao Deng the brewer's debts are due.` }] };
    const back = clone(rec);
    applyNpcRenameToSettlement(back, who, NEW);
    expect(back.relationships[0].description).toBe(`Mira Solt keeps ${NEW}'s books.`);
    applyNpcRenameToSettlement(back, NEW, who);
    expect(back.relationships[0].description, 'the full possessive comes back stripped').toBe('Mira Solt keeps Masao Deng the brewer\'s books.');
    expect(back.relationships[0].tension, 'the stripped possessive comes back byte for byte').toBe(rec.relationships[0].tension);
    expect(JSON.stringify({ ...back, relationships: [{ ...back.relationships[0], description: null }] }))
      .toBe(JSON.stringify({ ...rec, relationships: [{ ...rec.relationships[0], description: null }] }));
  });
});

describe('K12: the DM\'s own words are never rewritten (the town\'s rule, K2-3 (A))', () => {
  it('a DM-EDITED home keeps its field and its ledger value as typed; the engine\'s original follows (both towns)', () => {
    for (const k of /** @type {const} */ (['V', 'C'])) {
      const who = personOf(k);
      const rec = clone(born[k]);
      // every person-sentence home, edited by the ledger's one writer to DM words that name the person (the registered
      // editable paths AND two that are not, `goal.long` and `secret.stakes`: the rule holds on ANY path the ledger holds)
      /** @type {Array<[any, string]>} */ const homes = [[rec, 'pressureSentence'], [rec, 'prominentRelationship.phrasing'], [rec, 'prominentRelationship.full']];
      for (const npc of rec.npcs || []) homes.push([npc, 'goal.short'], [npc, 'goal.long'], [npc, 'secret.what'], [npc, 'secret.stakes']);
      for (const rel of rec.relationships || []) homes.push([rel, 'description']);
      const edited = homes.filter(([owner, path]) => typeof at(owner, path) === 'string');
      /** @type {Map<any, Map<string, { typed: string, original: string }>>} */ const typed = new Map();
      for (const [owner, path] of edited) {
        const original = String(at(owner, path));
        const words = `${original} So says ${who}.`;
        applyUserEdit(owner, path, words, { editedAt: '2026-11-30T00:00:00.000Z' });
        if (!typed.has(owner)) typed.set(owner, new Map());
        typed.get(owner)?.set(path, { typed: words, original });
      }
      expect(edited.length, `${k}: the premise: edited homes`).toBeGreaterThan(5);
      expect(edited.filter(([owner, path]) => String(getOriginalValue(owner, path)).includes(who)).length, `${k}: the premise: originals that name the person`).toBeGreaterThan(0);
      expect(applyNpcRenameToSettlement(rec, who, NEW).changed).toBe(true);
      for (const [owner, path] of edited) {
        const was = typed.get(owner)?.get(path);
        expect(isEdited(owner, path), `${k} ${path}: still the DM's edit`).toBe(true);
        expect(at(owner, path), `${k} ${path}: the field is the DM's words, as typed`).toBe(was?.typed);
        expect(owner._userEdits[path].value, `${k} ${path}: the ledger value is the DM's words, as typed`).toBe(was?.typed);
        expect(owner._userEdits[path].editedAt, `${k} ${path}: the edit's stamp is kept`).toBe('2026-11-30T00:00:00.000Z');
        const original = String(getOriginalValue(owner, path));
        expect(original.includes(who), `${k} ${path}: the engine's original follows the rename`).toBe(false);
        // the original names the person by the full name, or (a goal keyed to the person by id) by the bare base
        const self = rec.npcs.find((/** @type {any} */ n) => n.name === NEW);
        const which = path.startsWith('goal.') ? path.slice(5) : null;
        const keyedToSelf = which && owner.goal?.intent?.[which]?.target?.kind === 'npc' && owner.goal.intent[which].target.id === self?.id;
        const bareBase = who.replace(/\s*\([^()]+\)$/, '');
        if (was?.original.includes(who) || (keyedToSelf && was?.original.includes(bareBase))) expect(original.includes(NEW), `${k} ${path}: the original says the new name`).toBe(true);
        else expect(original, `${k} ${path}: an original that never named the person is unmoved`).toBe(was?.original);
      }
    }
  });
  it('a revert prints the engine\'s sentence under the new name; the DM\'s words name the old one until the DM changes them', () => {
    const rec = { name: 'Bramblewatch', pressureSentence: 'Aldis Vane holds the granary keys.',
      npcs: [{ id: 'npc.1', name: 'Aldis Vane', secret: { what: 'Aldis Vane sells manifests.', stakes: 'Aldis Vane would hang.' } }] };
    applyUserEdit(rec, 'pressureSentence', 'Li Yang trusts nobody, least of all Aldis Vane.');
    applyNpcRenameToSettlement(rec, 'Aldis Vane', NEW);
    expect(rec.pressureSentence, 'the DM\'s words').toBe('Li Yang trusts nobody, least of all Aldis Vane.');
    expect(rec.npcs[0].secret.what, 'the generated sentence on the same card follows').toBe(`${NEW} sells manifests.`);
    revertUserEdit(rec, 'pressureSentence');
    expect(rec.pressureSentence).toBe(`${NEW} holds the granary keys.`);
  });
  it('the Library\'s immutable form keeps the DM\'s words too, and moves the settlement root\'s originals on a copy', () => {
    const rec = { name: 'Bramblewatch', pressureSentence: 'Aldis Vane holds the granary keys.', npcs: [{ id: 'npc.1', name: 'Aldis Vane' }] };
    applyUserEdit(rec, 'pressureSentence', 'Aldis Vane, says the DM.');
    const before = JSON.stringify(rec);
    const { changes } = npcRenameChanges(rec, 'Aldis Vane', NEW);
    expect(JSON.stringify(rec), 'the input is untouched').toBe(before);
    const after = /** @type {any} */ ({ ...rec, ...changes });
    expect(after.pressureSentence).toBe('Aldis Vane, says the DM.');
    expect(after._userEdits.pressureSentence.value).toBe('Aldis Vane, says the DM.');
    expect(after._userEdits.pressureSentence.originalValue).toBe(`${NEW} holds the granary keys.`);
  });
  it('the DM\'s notes, canon and chronicle are not person-sentence homes: never touched', () => {
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'npc.1', name: 'Aldis Vane' }], dmNotes: 'Aldis Vane is the twist.',
      userCanon: [{ text: 'Aldis Vane drowned the reeve.' }], campaignState: { eventLog: [{ type: 'DM_NOTE', narrativeSummary: 'Aldis Vane was seen.' }] } };
    const kept = JSON.stringify({ dmNotes: rec.dmNotes, userCanon: rec.userCanon, campaignState: rec.campaignState });
    applyNpcRenameToSettlement(rec, 'Aldis Vane', NEW);
    expect(rec.npcs[0].name).toBe(NEW);
    expect(JSON.stringify({ dmNotes: rec.dmNotes, userCanon: rec.userCanon, campaignState: rec.campaignState })).toBe(kept);
  });
});

describe('K12: the cases READER 124c named NOT CHECKED', () => {
  it('TWO PEOPLE OF ONE NAME: both keys move (the join cannot tell them apart), and no sentence moves (the do-nothing rule)', () => {
    const s = clone(born.C); const who = personOf('C');
    const twin = (s.npcs || []).find((n) => n.name !== who && strings(s).some((t) => t !== n.name && t.includes(n.name)));
    expect(twin, 'the premise: a second person a sentence names').toBeTruthy();
    twin.name = who; // the data defect: two people of one name
    const base = clone(s);
    /** the person-sentence homes alone (K12-MEASURE's list) @param {any} r */
    const sentencesOf = (r) => JSON.stringify([r.pressureSentence, r.prominentRelationship?.full, r.prominentRelationship?.phrasing, r.prominentRelationship?.tension,
      ...(r.npcs || []).flatMap((/** @type {any} */ n) => [n.goal?.short, n.goal?.long, n.secret?.what, n.secret?.stakes]),
      ...(r.relationships || []).flatMap((/** @type {any} */ e) => [e.description, e.tension])]);
    expect(sentencesOf(s).includes(who), 'the premise: a sentence names the old name').toBe(true);
    expect(applyNpcRenameToSettlement(s, who, NEW).changed).toBe(true);
    expect(s.npcs.filter((/** @type {any} */ n) => n.name === NEW).length, 'both records move').toBe(2);
    expect(strings(s).filter((t) => t !== who && t.includes(who)).length, 'the premise: sentences still name the old name').toBeGreaterThan(0);
    expect(sentencesOf(s).includes(NEW), 'no sentence says the new name').toBe(false);
    applyNpcRenameToSettlement(s, NEW, who);
    expect(JSON.stringify(s), 'and back, byte for byte').toBe(JSON.stringify(base));
  });
  it('a LIFECYCLE "New X" after the owner\'s rename of the town: a person\'s rename moves the person\'s sentences and none of the town\'s', () => {
    const who = personOf('C');
    const owned = renameTownInRecord(clone(born.C), born.C.name, 'Quillmarsh');
    const dead = /** @type {any} */ ({ ...owned, lifecycleStatus: 'abandoned_site' });
    const reborn = /** @type {any} */ (applySettlementLifecycleOutcomeToSettlement(dead, { id: 'o.1', lifecyclePatch: { kind: 'resettle', name: 'New Quillmarsh' }, metadata: { tick: 5 } }));
    expect(reborn.name).toBe('New Quillmarsh');
    expect(ownerSetNameOf(reborn), 'the lifecycle\'s name carries no owner mark').toBe(null);
    const town = (/** @type {any} */ r) => JSON.stringify({ name: r.name, nameSetByOwner: r.nameSetByOwner, config: r.config, _config: r._config, lifecycleHistory: r.lifecycleHistory, history: r.history, arrivalScene: r.arrivalScene });
    const rec = clone(reborn);
    expect(applyNpcRenameToSettlement(rec, who, NEW).changed).toBe(true);
    expect(strings(rec).filter((t) => t.includes(who)), 'the person\'s old name left').toEqual([]);
    expect(town(rec), 'the town\'s name, mark, configs and chronicle unmoved').toBe(town(reborn));
    applyNpcRenameToSettlement(rec, NEW, who);
    expect(JSON.stringify(rec), 'and back, byte for byte').toBe(JSON.stringify(reborn));
  });
  it('the SHARED page\'s projection (toPublicSafe, both modes) of the renamed town carries no old name', () => {
    for (const k of /** @type {const} */ (['V', 'C'])) {
      const who = personOf(k); const rec = clone(born[k]);
      expect(JSON.stringify(toPublicSafe(rec, { full: true })).includes(who), `${k}: the premise: the share prints the person`).toBe(true);
      applyNpcRenameToSettlement(rec, who, NEW);
      for (const full of [false, true]) {
        const page = JSON.stringify(toPublicSafe(rec, { full }));
        expect(page.includes(who), `${k} full=${full}: the old name`).toBe(false);
        expect(page.includes(NEW), `${k} full=${full}: the new name`).toBe(true);
      }
    }
  });
});

describe('K12: THE BARE BASE IN A KEYED GOAL (the chair\'s ruling of 03:09 UTC on 2026-11-30: BUILD)', () => {
  // The generator names a bracketed person in a goal by the BARE BASE ("Clear the debt to Pradeep Kapur ..."), and the base is
  // shared by a second person ("Pradeep Kapur (the boat-headman)"), so the text alone cannot say who is meant. A goal whose keyed
  // intent targets the renamed person BY ID (`goal.intent[w].target` {kind: 'npc', id}) names that person: its bare base moves,
  // to the new name's own bare form. A goal keyed to ANOTHER person never moves; every other home of the bare base is a NAMED
  // LIMIT under the do-nothing rule (the text cannot say which of the two it means).
  const WHO = 'Pradeep Kapur (the militia captain)';
  const fixture = () => ({ name: 'Bramblewatch', npcs: [
    { id: 'm', name: WHO },
    { id: 'b', name: 'Pradeep Kapur (the boat-headman)' },
    { id: 't', name: 'Tukaram Kapoor', goal: { long: 'Clear the debt to Pradeep Kapur without anyone ever learning there was one.', short: 'Learn what Pradeep Kapur has been saying about them.',
      intent: { long: { kind: 'debtor', target: { kind: 'npc', id: 'm' } }, short: { kind: 'rival', target: { kind: 'npc', id: 'b' } } } } },
  ], relationships: [{ npc1Name: WHO, npc2Name: 'Tukaram Kapoor', description: 'Pradeep Kapur keeps a boat on the reach.' }] });
  it('the goal keyed to the renamed person moves; the goal keyed to the other Pradeep Kapur and the unkeyed home do not; back byte for byte', () => {
    const rec = fixture(); const base = clone(rec);
    applyNpcRenameToSettlement(rec, WHO, NEW);
    expect(rec.npcs[2].goal.long, 'keyed to the renamed person, by id').toBe(`Clear the debt to ${NEW} without anyone ever learning there was one.`);
    expect(rec.npcs[2].goal.short, 'keyed to ANOTHER person: never moves').toBe(base.npcs[2].goal.short);
    expect(rec.relationships[0].description, 'unkeyed: the named limit (the do-nothing rule)').toBe(base.relationships[0].description);
    expect(rec.npcs[1].name, 'the other person').toBe('Pradeep Kapur (the boat-headman)');
    applyNpcRenameToSettlement(rec, NEW, WHO);
    expect(JSON.stringify(rec), 'and back, the bare base restored').toBe(JSON.stringify(base));
  });
  it('a renamed name that holds a bracket writes its own bare base into the keyed goal', () => {
    const rec = fixture();
    applyNpcRenameToSettlement(rec, WHO, 'Odalric Venn (the reeve)');
    expect(rec.npcs[2].goal.long).toBe('Clear the debt to Odalric Venn without anyone ever learning there was one.');
  });
  it('a keyed goal that holds the person\'s FULL bracketed form, or its stripped possessive, takes the sentence rule there, never a half-renamed bracket', () => {
    const rec = fixture();
    rec.npcs[2].goal.long = `Watch ${WHO} closely, and Pradeep Kapur the militia captain's men, and Pradeep Kapur.`;
    applyNpcRenameToSettlement(rec, WHO, NEW);
    expect(rec.npcs[2].goal.long).toBe(`Watch ${NEW} closely, and ${NEW}'s men, and ${NEW}.`);
  });
  it('the bare rule\'s own do-nothing: null where two people share the name, or where a stored name IS the bare base', () => {
    const twins = { name: 'Bramblewatch', npcs: [{ id: 'm', name: WHO }, { id: 'n', name: WHO }] };
    expect(personBareNameRewrite(twins, WHO, NEW), 'two people of one name').toBe(null);
    const plain = { name: 'Bramblewatch', npcs: [{ id: 'm', name: WHO }, { id: 'p', name: 'Pradeep Kapur' }] };
    expect(personBareNameRewrite(plain, WHO, NEW), 'a person named the bare base').toBe(null);
    const rec = fixture(); rec.npcs.push({ id: 'p', name: 'Pradeep Kapur' }); const base = clone(rec);
    applyNpcRenameToSettlement(rec, WHO, NEW);
    expect(rec.npcs[2].goal.long, 'the keyed goal cannot say which: it stays').toBe(base.npcs[2].goal.long);
    expect(rec.npcs[0].name).toBe(NEW);
  });
  it('a keyed goal the DM edited keeps the DM\'s words; its original (the engine\'s) takes the bare rule', () => {
    const rec = fixture();
    applyUserEdit(rec.npcs[2], 'goal.long', 'Pradeep Kapur owes me, says the DM.');
    applyNpcRenameToSettlement(rec, WHO, NEW);
    expect(rec.npcs[2].goal.long).toBe('Pradeep Kapur owes me, says the DM.');
    expect(rec.npcs[2]._userEdits['goal.long'].value).toBe('Pradeep Kapur owes me, says the DM.');
    expect(getOriginalValue(rec.npcs[2], 'goal.long')).toBe(`Clear the debt to ${NEW} without anyone ever learning there was one.`);
  });
  it('V dp-village-99 (the measured case): the militia captain\'s keyed goal moves; the boat-headman\'s keyed goals do not; back byte for byte', () => {
    const s = born.V99S; const who = 'Pradeep Kapur (the militia captain)'; // as saved before the South-Asian-inspired row (NAME FORMS D 2)
    const person = s.npcs.find((/** @type {any} */ n) => n.name === who);
    expect(person && s.npcs.some((/** @type {any} */ n) => n.name === 'Pradeep Kapur (the boat-headman)'), 'the premise: two people of one base').toBeTruthy();
    /** @param {any} r @param {(id: string) => boolean} pick */
    const keyed = (r, pick) => r.npcs.flatMap((/** @type {any} */ n) => ['short', 'long'].filter((w) => n.goal?.intent?.[w]?.target?.kind === 'npc' && pick(n.goal.intent[w].target.id)).map((w) => String(n.goal[w])));
    const mine = keyed(s, (id) => id === person.id);
    const others = keyed(s, (id) => id !== person.id);
    expect(mine.some((g) => /Pradeep Kapur(?! \()/.test(g)), 'the premise: a keyed goal names the bare base').toBe(true);
    const rec = clone(s);
    applyNpcRenameToSettlement(rec, who, NEW);
    expect(keyed(rec, (id) => id === person.id).filter((g) => g.includes('Pradeep Kapur')), 'the renamed person\'s keyed goals').toEqual([]);
    expect(keyed(rec, (id) => id !== person.id), 'every goal keyed to another person, unmoved').toEqual(others);
    applyNpcRenameToSettlement(rec, NEW, who);
    expect(JSON.stringify(rec), 'and back, byte for byte').toBe(JSON.stringify(s));
  });
});

describe('K12-S1: A NEW NAME THAT HOLDS THE OLD ONE writes each form of the old name ONCE (the thirteenth chair\'s ruling of 09:53 UTC on 2026-11-30; READER 124d\'s stopper)', () => {
  // The person's rename runs up to three forms over one text: the keyed goal's bare base, the stripped possessive, the full name.
  // Where the new name holds the old one ("Old Minghao Ma", "Minghao Ma II", "Minghao Ma (the elder)"), a later form must never
  // find the old name inside what an earlier form wrote: "Old Old Minghao Ma", "Daiyu Li (the elder) the elder's".
  // THE ORACLE: the same rename to a NEUTRAL name of the same shape (one that holds no old name), whose forms are then swapped
  // for the new name's own: the stripped possessive, the full name, the bare base.
  /** @param {string} n */ const stripped = (n) => { const m = /^(.*\S)\s*\(([^()]+)\)$/.exec(n); return m ? `${m[1]} ${m[2]}` : null; };
  /** @param {string} n */ const bareOf = (n) => { const m = /^(.*\S)\s*\(([^()]+)\)$/.exec(n); return m ? m[1] : n; };
  /** @param {string} t */ const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** the oracle's text, its neutral forms swapped for the new name's @param {string} t @param {string} Z @param {string} B */
  const swap = (t, Z, B) => {
    const pairs = /** @type {[string, string][]} */ ([[stripped(Z) ? `${stripped(Z)}'s` : '', stripped(B) ? `${stripped(B)}'s` : `${B}'s`], [Z, B], [bareOf(Z), bareOf(B)]].filter(([a]) => a));
    return t.replace(new RegExp(pairs.map(([a]) => esc(a)).join('|'), 'g'), (m) => /** @type {[string, string]} */ (pairs.find(([a]) => a === m))[1]);
  };
  /** the four shapes of a new name that holds `who`, each with its neutral twin @param {string} who */
  const shapes = (who) => [[`Old ${who}`, 'Odalric Venn'], [`${who} II`, 'Odalric Venn'], [`${who} (the elder)`, 'Odalric Venn (the elder)'], [`Sir ${who} (the elder)`, 'Odalric Venn (the elder)']];
  /** rename `who` to `B` on a copy of `s`; the leaves that differ from the oracle; and whether the rename back is byte for byte
   * @param {any} s @param {string} who @param {string} B @param {string} Z */
  const judge = (s, who, B, Z) => {
    const got = clone(s); applyNpcRenameToSettlement(got, who, B);
    const ora = clone(s); applyNpcRenameToSettlement(ora, who, Z);
    const g = strings(got); const o = strings(ora);
    const wrong = g.filter((t, i) => t !== swap(o[i], Z, B));
    const back = clone(got); applyNpcRenameToSettlement(back, B, who);
    return { got, wrong, back: JSON.stringify(back) === JSON.stringify(s) };
  };
  /** @param {any} s @param {string} needle */ const leafWith = (s, needle) => strings(s).filter((t) => t.includes(needle));

  it('READER 124d\'s four renames on V dp-village-575, through the writer: each new name written once', () => {
    const s = born.V575;
    expect(leafWith(s, 'how much is owed to Moge daughter of Yisugei.').length, 'the premise: a keyed goal names Moge daughter of Yisugei').toBe(1);
    // RE-KEYED BY IDENTITY (LINE-REDS, the fifteenth chair's seat, 2026-12-05): THE CAUSE, pdfcure AR-24 (3079fdeecc: a mentor tie is
    // written elder first), bisected 9ef2cdc3a (green) -> 9d8a1b64ac (red). Daiyu Li's two mentor ties in this town now print the elder
    // first, so the line that held her possessive ("Gwon Wei vouched for Daiyu Li when nobody else would. Daiyu Li's first post came
    // from that word.") reads the other way round, and her possessive now prints in the Minghao Ma tie (tie_npc_parish_church, the
    // same ids): "Minghao Ma spent seven years at Daiyu Li's side. … through Daiyu Li's door." The same town, the same person, the
    // same form (her plain possessive, twice in one sentence), so the arm reads that line; every assertion is unchanged in kind. The
    // tie is also the town's prominent relationship, so the sentence is stored twice (the tie's description, prominentRelationship.full).
    // RE-AIMED 2026-12-21 by NAMES WIRE 3, RE-PICKED BY THE PREMISE: under the pools the owner ordered grown, dp-village-98's tie draws a line with
    // no possessive twice in one sentence; dp-village-575 is the lowest plan-V village of 0 to 1127 whose keyed goal names one person and whose mentor tie
    // of that person holds the other's possessive twice, stored in both homes (was dp-village-98, Minghao Ma and Daiyu Li)
    expect(leafWith(s, 'at Moge of the Ba\'arin\'s side').length, 'the premise: a sentence holds Moge of the Ba\'arin\'s possessive (the tie and the prominent tie)').toBe(2);
    const old = judge(s, 'Moge daughter of Yisugei', 'Old Moge daughter of Yisugei', 'Odalric Venn').got;
    expect(leafWith(old, 'how much is owed to'), 'Old Moge daughter of Yisugei, once').toEqual(['Make sure no one else learns how much is owed to Old Moge daughter of Yisugei.']);
    const second = judge(s, 'Moge daughter of Yisugei', 'Moge daughter of Yisugei II', 'Odalric Venn').got;
    expect(leafWith(second, 'how much is owed to'), 'Moge daughter of Yisugei II, once').toEqual(['Make sure no one else learns how much is owed to Moge daughter of Yisugei II.']);
    // the bracket's arm reads the person whose possessive prints (re-keyed with the line above: before AR-24 it was Moge daughter of Yisugei's, at
    // the same tie read the other way round; at the tip Moge daughter of Yisugei's possessive prints nowhere in this town)
    const elder = judge(s, "Moge of the Ba'arin", 'Moge of the Ba\'arin (the elder)', 'Odalric Venn (the elder)').got;
    expect(leafWith(elder, 'the elder) the elder'), 'no possessive rewritten twice').toEqual([]);
    expect(leafWith(elder, 'Moge of the Ba\'arin the elder\'s').length, 'the possessive, written once in the generator\'s stripped form').toBeGreaterThan(0);
    const sir = judge(s, "Moge of the Ba'arin", 'Sir Moge of the Ba\'arin (the elder)', 'Odalric Venn (the elder)').got;
    expect(leafWith(sir, 'spent seven years at'), 'Sir Moge of the Ba\'arin the elder\'s, once').toEqual(leafWith(s, 'at Moge of the Ba\'arin\'s side')
      .map((t) => t.replace('at Moge of the Ba\'arin\'s side', 'at Sir Moge of the Ba\'arin the elder\'s side').replace('through Moge of the Ba\'arin\'s door', 'through Sir Moge of the Ba\'arin the elder\'s door')));
  });
  it('THE CLASS on V dp-village-98 and -99: every plain person a stored sentence names, renamed to a prefix, a suffix, a bracket and a title with a bracket (100 renames), writes what the neutral oracle writes, and each RENAME BACK is byte for byte', () => {
    /** @type {string[]} */ const faults = [];
    let renames = 0;
    for (const s of [born.V98, born.V99]) {
      const all = strings(s);
      const people = (s.npcs || []).map((/** @type {any} */ n) => String(n.name)).filter((n) => !/\(/.test(n) && all.some((t) => t !== n && t.includes(n)));
      for (const who of people) {
        for (const [B, Z] of shapes(who)) {
          renames += 1;
          const { wrong, back } = judge(s, who, B, Z);
          if (wrong.length) faults.push(`${who} -> ${B}: ${wrong.length} leaf(s), first: ${wrong[0]}`);
          if (!back) faults.push(`${B} -> ${who}: the rename back is not byte for byte`);
        }
      }
    }
    // RE-PINNED 2026-12-14 by NAME FORMS D 2 (N-96 (a)): the South-Asian-inspired row names dp-village-99's two Pradeep Kapurs anew
    // with no bracket, so both join the class: "Gopal from Padmaagam" (the boat-headman) and "Mohan son of Ravi" (the militia
    // captain), four shapes each (was 36)
    // RE-AIMED 2026-12-22 (the grid's law): the two villages' sentences name twelve people, four shapes each (was 44)
    // 2026-12-23 (81215189b0, R126: one NPC more in most places): fifteen people, four shapes each (was 48)
    // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): twenty-five people, four shapes each (was 60)
    expect(renames, 'the premise: the reader\'s 48 renames, grown to 100').toBe(100);
    expect(faults).toEqual([]);
  });
  it('THE CLASS on a BRACKETED old name with a keyed goal (the bare base, the stripped possessive, the full name in one text): each shape written once, and back byte for byte', () => {
    const WHO = 'Pradeep Kapur (the militia captain)';
    const fixture = () => ({ name: 'Bramblewatch', npcs: [
      { id: 'm', name: WHO },
      { id: 't', name: 'Tukaram Kapoor', goal: { long: `Clear the debt to Pradeep Kapur before ${WHO} learns of it, or Pradeep Kapur the militia captain's men will.`,
        intent: { long: { kind: 'debtor', target: { kind: 'npc', id: 'm' } } } } },
    ], relationships: [{ npc1Name: WHO, npc2Name: 'Tukaram Kapoor', description: `Tukaram Kapoor keeps Pradeep Kapur the militia captain's books for ${WHO}.` }] });
    /** @type {string[]} */ const faults = [];
    for (const [B, Z] of [[`Old ${WHO}`, 'Odalric Venn (the reeve)'], ['Sir Pradeep Kapur (the militia captain)', 'Odalric Venn (the reeve)'], ['Pradeep Kapur II (the militia captain)', 'Odalric Venn (the reeve)'], ['Pradeep Kapur (the elder)', 'Odalric Venn (the elder)']]) {
      const { wrong, back } = judge(fixture(), WHO, B, Z);
      if (wrong.length) faults.push(`${B}: ${wrong.join(' | ')}`);
      if (!back) faults.push(`${B}: the rename back is not byte for byte`);
    }
    expect(faults).toEqual([]);
  });
});

describe('K12-S2 (1): ANOTHER PERSON\'s STRIPPED POSSESSIVE shields, where the old name sits inside that person\'s role', () => {
  it('"Ana Ford (the Masao Deng widow)" prints "Ana Ford the Masao Deng widow\'s": renaming Masao Deng leaves it whole', () => {
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'm', name: 'Masao Deng' }, { id: 'a', name: 'Ana Ford (the Masao Deng widow)' }],
      pressureSentence: 'Mira Solt keeps Ana Ford the Masao Deng widow\'s books, and Masao Deng keeps quiet.' };
    applyNpcRenameToSettlement(rec, 'Masao Deng', NEW);
    expect(rec.pressureSentence).toBe(`Mira Solt keeps Ana Ford the Masao Deng widow's books, and ${NEW} keeps quiet.`);
  });
});

describe('K12-S4 (2): THE FIVE TEST HOLES READER 124d\'s surviving mutants found (R2, R9, R10, R11, R15 / R16)', () => {
  const WHO = 'Aldis Vane';
  /** a record whose sentences name the person beside stored names that hold the person's name */
  const fixture = () => ({ name: 'Aldis Vane Crossing', npcs: [{ id: 'a', name: WHO, goal: { short: `Outlast every rival of ${WHO}.` } }, { id: 'm', name: 'Mira Solt' }],
    institutions: [{ name: 'Aldis Vane Hall' }], powerStructure: { factions: [{ faction: 'Aldis Vane Company' }] }, spatialLayout: { quarters: [{ name: 'Aldis Vane Row' }] },
    traditions: [{ name: 'The Aldis Vane Vigil' }],
    relationships: [{ npc1Name: WHO, npc2Name: 'Mira Solt', description: `${WHO} owes Mira Solt.` }],
    prominentRelationship: { npc1: WHO, npc2: 'Mira Solt', full: `${WHO} and Mira Solt share a debt.`, phrasing: `${WHO} owes Mira Solt`, tension: `${WHO} has not paid.` },
    pressureSentence: `${WHO} keeps the keys of Aldis Vane Hall, pays the Aldis Vane Company, walks Aldis Vane Row in Aldis Vane Crossing and leads The Aldis Vane Vigil.` });
  const PRESSURE_AFTER = `${NEW} keeps the keys of Aldis Vane Hall, pays the Aldis Vane Company, walks Aldis Vane Row in Aldis Vane Crossing and leads The Aldis Vane Vigil.`;
  it('R2: the Library\'s road (npcRenameChanges) is shielded by the WHOLE record: the house, the power, the quarter, the town and every stored name', () => {
    const { changes } = npcRenameChanges(fixture(), WHO, NEW);
    expect(/** @type {any} */ (changes).pressureSentence).toBe(PRESSURE_AFTER);
  });
  it('R11: every stored name shields a person\'s rename, not the people, houses, powers and quarters alone (a tradition\'s name)', () => {
    const rec = fixture(); applyNpcRenameToSettlement(rec, WHO, NEW);
    expect(rec.pressureSentence).toBe(PRESSURE_AFTER);
  });
  it('R15 / R16: the Library\'s road moves an unedited pressure sentence and the prominent tie\'s three sentences', () => {
    const { changes } = /** @type {{ changes: any }} */ (npcRenameChanges(fixture(), WHO, NEW));
    expect(changes.pressureSentence).toBe(PRESSURE_AFTER);
    expect([changes.prominentRelationship?.npc1, changes.prominentRelationship?.full, changes.prominentRelationship?.phrasing, changes.prominentRelationship?.tension])
      .toEqual([NEW, `${NEW} and Mira Solt share a debt.`, `${NEW} owes Mira Solt`, `${NEW} has not paid.`]);
  });
  it('R9: the stripped possessive\'s pass is shielded too (a stored name that holds that form stays whole)', () => {
    const who = 'Masao Deng (the brewer)';
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'b', name: who }, { id: 'm', name: 'Mira Solt' }], institutions: [{ name: 'Masao Deng the brewer\'s Yard' }],
      pressureSentence: 'Mira Solt keeps Masao Deng the brewer\'s books beside Masao Deng the brewer\'s Yard.' };
    applyNpcRenameToSettlement(rec, who, NEW);
    expect(rec.pressureSentence).toBe(`Mira Solt keeps ${NEW}'s books beside Masao Deng the brewer's Yard.`);
  });
  it('R10: a rename INTO a name another person holds moves no sentence; and the AI copy\'s road (a record renamed already) still takes the rule', () => {
    const rec = fixture(); const base = clone(rec);
    applyNpcRenameToSettlement(rec, WHO, 'Mira Solt');
    expect(rec.npcs[0].name, 'the card\'s name moves').toBe('Mira Solt');
    expect([rec.pressureSentence, rec.relationships[0].description, rec.npcs[0].goal.short], 'no sentence moves').toEqual([base.pressureSentence, base.relationships[0].description, base.npcs[0].goal.short]);
    const renamed = fixture(); applyNpcRenameToSettlement(renamed, WHO, NEW);
    const rule = personNameRewrite(renamed, WHO, NEW);
    expect(rule && rule(`${WHO} rules.`), 'the AI copy reads the renamed record').toBe(`${NEW} rules.`);
  });
});

describe('K12-S3: THE GENERATOR\'s LATER MENTION FOLLOWS THE RENAME (the thirteenth chair\'s ruling of 10:07 UTC on 2026-11-30; READER 124d\'s F2)', () => {
  // The generator names a person once in full and later in the same sentence by the surname or the given name
  // (`data/people/personMention.js :: secondMentions`). Where the generator's own function reproduces the sentence from the
  // full name, the later mention takes the form that function gives the NEW name; anywhere else the sentence is left to the rule.
  /** @param {any} s @param {string} needle */ const lineWith = (s, needle) => strings(s).find((t) => t.includes(needle));
  it('C dp-thorp-644: "... Manaliub Schäfer\'s position, and Schäfer wants ..." follows: "... Odalric Venn\'s position, and Venn wants ..."; back byte for byte', () => {
    const s = born.T5200; const line = lineWith(s, ', and Schäfer wants');
    expect(line, 'the premise: the later mention').toBeTruthy();
    const rec = clone(s); applyNpcRenameToSettlement(rec, 'Manaliub Schäfer', NEW);
    expect(lineWith(rec, 'the lady\'s reputation')).toBe(String(line).replace('Manaliub Schäfer\'s', `${NEW}'s`).replace('and Schäfer wants', 'and Venn wants'));
    applyNpcRenameToSettlement(rec, NEW, 'Manaliub Schäfer');
    expect(JSON.stringify(rec), 'and back, byte for byte').toBe(JSON.stringify(s));
  });
  it('K12-S10 (READER 124d\'s N9): a later mention OUTSIDE an edge (the pressure sentence, the prominent tie) follows by the sentence rule; back byte for byte', () => {
    // The reader counted 36 later mentions in those homes on its sample (31 in the prominent tie, 5 in the pressure sentence); since
    // K12-S6 every other tested one rode an edge's rule. C dp-thorp-644's own sentence, set in the two homes that hold no id.
    const s = born.T5200; const line = String(lineWith(s, ', and Schäfer wants'));
    expect(line, 'the premise: the later mention').toContain('Manaliub Schäfer\'s position');
    const rec0 = clone(s); rec0.relationships = []; rec0.pressureSentence = line;
    rec0.prominentRelationship = { npc1: 'Manaliub Schäfer', npc2: 'Someone Else', full: line, phrasing: line, tension: line };
    const rec = clone(rec0); applyNpcRenameToSettlement(rec, 'Manaliub Schäfer', NEW);
    const want = line.replace('Manaliub Schäfer\'s', `${NEW}'s`).replace('and Schäfer wants', 'and Venn wants');
    expect(rec.pressureSentence, 'the pressure sentence').toBe(want);
    expect([rec.prominentRelationship.full, rec.prominentRelationship.phrasing, rec.prominentRelationship.tension], 'the prominent tie').toEqual([want, want, want]);
    applyNpcRenameToSettlement(rec, NEW, 'Manaliub Schäfer');
    expect(JSON.stringify(rec), 'and back, byte for byte').toBe(JSON.stringify(rec0));
  });
  it('C dp-city-71: "... a hold on Wang too." follows the rename to "... a hold on Venn too."; back byte for byte', () => {
    // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same card (npc_merchant_guilds_15_40), the same line; was the Chen of dp-city-71, Ruihua
    const s = born.C_C71; const line = lineWith(s, 'a hold on Wang too');
    expect(line, 'the premise').toBeTruthy();
    const rec = clone(s); applyNpcRenameToSettlement(rec, 'Lanying Wang', NEW);
    expect(strings(rec).filter((t) => /(?<![\p{L}'’-])Wang(?![\p{L}'’-])/u.test(t) && !/Lanying Wang/.test(t)), 'no later mention of the old name').toEqual([]);
    expect(lineWith(rec, 'a hold on Venn too'), 'the new surname').toBeTruthy();
    applyNpcRenameToSettlement(rec, NEW, 'Lanying Wang');
    expect(JSON.stringify(rec)).toBe(JSON.stringify(s));
  });
  it('a ONE-WORD new name: the later mention is the name in full (the generator has no shorter word), and back byte for byte', () => {
    const s = born.T5200; const rec = clone(s);
    applyNpcRenameToSettlement(rec, 'Manaliub Schäfer', 'Bjorn');
    expect(lineWith(rec, 'the lady\'s reputation')).toBe(String(lineWith(s, ', and Schäfer wants')).replace('Manaliub Schäfer\'s', 'Bjorn\'s').replace('and Schäfer wants', 'and Bjorn wants'));
    applyNpcRenameToSettlement(rec, 'Bjorn', 'Manaliub Schäfer');
    expect(JSON.stringify(rec)).toBe(JSON.stringify(s));
  });
  it('V dp-city-78: a BRACKETED name\'s later possessive ("as Koh\'s own") follows, and back byte for byte (the full name, never its stripped possessive, rides to the generator)', () => {
    const s = born.V78; const who = 'Chac Chel Koh (the senior guild master)';
    const line = lineWith(s, 'as Koh\'s own');
    expect(line, 'the premise').toBeTruthy();
    const rec = clone(s); applyNpcRenameToSettlement(rec, who, NEW);
    expect(lineWith(rec, 'as Venn\'s own'), 'the new surname\'s possessive').toBeTruthy();
    applyNpcRenameToSettlement(rec, NEW, who);
    expect(JSON.stringify(rec)).toBe(JSON.stringify(s));
  });
  it('C dp-metropolis-161: a FIRST mention in the stripped possessive ("Hildigunn Illugason the exchange master\'s surety ...; Illugason would like ...") follows too, and back byte for byte', () => {
    const s = born.C_M98; const who = 'Hildigunn Illugason (the exchange master)';
    const line = lineWith(s, 'and Illugason would like');
    expect(line && line.includes('Hildigunn Illugason the exchange master\'s'), 'the premise').toBe(true);
    const rec = clone(s); applyNpcRenameToSettlement(rec, who, NEW);
    expect(lineWith(rec, 'would like to be released')).toBe(String(line).replace('Hildigunn Illugason the exchange master\'s', `${NEW}'s`).replace('and Illugason would', 'and Venn would'));
    applyNpcRenameToSettlement(rec, NEW, who);
    expect(JSON.stringify(rec)).toBe(JSON.stringify(s));
  });
  it('FAIL CLOSED: a later word another stored name in the sentence holds (a house "Weber Mill") is left to the rule; and a word the generator\'s own function does not reproduce stays', () => {
    const held = { name: 'Bramblewatch', npcs: [{ id: 'g', name: 'Gregor Weber' }, { id: 'a', name: 'Ana Ford' }], institutions: [{ name: 'Weber Mill' }],
      pressureSentence: 'Gregor Weber owes Ana Ford; Weber pays at Weber Mill.' };
    applyNpcRenameToSettlement(held, 'Gregor Weber', NEW);
    expect(held.pressureSentence).toBe(`${NEW} owes Ana Ford; Weber pays at Weber Mill.`);
    const gated = { name: 'Bramblewatch', npcs: [{ id: 'g', name: 'Gregor Weber', gender: 'male' }], pressureSentence: 'Gregor Weber walks the Weber road.' };
    applyNpcRenameToSettlement(gated, 'Gregor Weber', NEW);
    expect(gated.pressureSentence, 'the generator would print a pronoun there: not its later mention').toBe(`${NEW} walks the Weber road.`);
  });
});

describe('K12-S6: an edge says whom it means by its own ids (a fixture for each arm)', () => {
  it('after a drop, renaming the factor ("Masao Deng"): his own edge moves; an edge that also holds the brewer, the brewer\'s own edge, and an edge holding neither, never move', () => {
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'f', name: 'Masao Deng' }, { id: 'b', name: 'Masao Deng (the brewer)' }, { id: 'm', name: 'Mira Solt' }, { id: 'a', name: 'Ana Ford' }],
      relationships: [
        { from: 'f', to: 'm', npc1Name: 'Masao Deng', npc2Name: 'Mira Solt', description: 'Masao Deng owes Mira Solt.' },
        { from: 'f', to: 'b', npc1Name: 'Masao Deng', npc2Name: 'Masao Deng (the brewer)', description: 'Masao Deng and Masao Deng (the brewer) quarrel over Masao Deng the brewer\'s still.' },
        { from: 'b', to: 'm', npc1Name: 'Masao Deng (the brewer)', npc2Name: 'Mira Solt', description: 'Masao Deng keeps Mira Solt\'s books.' },
        { from: 'm', to: 'a', npc1Name: 'Mira Solt', npc2Name: 'Ana Ford', description: 'Mira Solt and Ana Ford heard Masao Deng sing.' },
      ] };
    const base = clone(rec);
    applyNpcRenameToSettlement(rec, 'Masao Deng', NEW);
    expect(rec.relationships[0].description, 'his own edge: its ids say whom it means').toBe(`${NEW} owes Mira Solt.`);
    expect(rec.relationships[1].description, 'an edge holding both: the limit').toBe(base.relationships[1].description);
    expect(rec.relationships[2].description, 'the brewer\'s own edge').toBe(base.relationships[2].description);
    expect(rec.relationships[3].description, 'an edge holding neither: its ids do not say whom the base means').toBe(base.relationships[3].description);
  });
  it('K12-S10 (READER 124d\'s N21): the PROMINENT TIE holds no id: after the drop its sentences are left as born, and the put-back is byte for byte', () => {
    const FACTOR = 'Masao Deng (the warehouse factor)';
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'f', name: FACTOR }, { id: 'b', name: 'Masao Deng (the brewer)' }, { id: 'm', name: 'Mira Solt' }],
      relationships: [{ from: 'f', to: 'm', npc1Name: FACTOR, npc2Name: 'Mira Solt', description: `${FACTOR} owes Mira Solt.` }],
      prominentRelationship: { npc1: FACTOR, npc2: 'Mira Solt', full: `${FACTOR} owes Mira Solt, and everyone knows it.`, phrasing: `${FACTOR} and Mira Solt`, tension: `Mira Solt will not wait on ${FACTOR} much longer.` } };
    const base = clone(rec);
    applyNpcRenameToSettlement(rec, FACTOR, 'Masao Deng');
    const tie = (/** @type {any} */ r) => [r.prominentRelationship.full, r.prominentRelationship.phrasing, r.prominentRelationship.tension];
    expect(tie(rec), 'the prominent tie: as born, never "Masao Deng" beside the brewer').toEqual(tie(base));
    expect(rec.relationships[0].description, 'his own edge: its ids say whom it means').toBe('Masao Deng owes Mira Solt.');
    applyNpcRenameToSettlement(rec, 'Masao Deng', FACTOR);
    expect(JSON.stringify(rec), 'the put-back').toBe(JSON.stringify(base));
  });
  it('K12-S7: THE DROP itself ("Masao Deng (the warehouse factor)" to "Masao Deng", beside the brewer): an edge holding both is left as born, his own edge moves, and the put-back is byte for byte', () => {
    const FACTOR = 'Masao Deng (the warehouse factor)';
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'f', name: FACTOR }, { id: 'b', name: 'Masao Deng (the brewer)' }, { id: 'm', name: 'Mira Solt' }],
      relationships: [
        { from: 'f', to: 'm', npc1Name: FACTOR, npc2Name: 'Mira Solt', description: `${FACTOR} owes Mira Solt.` },
        { from: 'f', to: 'b', npc1Name: FACTOR, npc2Name: 'Masao Deng (the brewer)', description: `${FACTOR} taught Masao Deng (the brewer) everything.` },
      ] };
    const base = clone(rec);
    applyNpcRenameToSettlement(rec, FACTOR, 'Masao Deng');
    expect(rec.relationships[0].description, 'his own edge: its ids say whom it means').toBe('Masao Deng owes Mira Solt.');
    expect(rec.relationships[1].description, 'an edge holding both: never "Masao Deng taught Masao Deng (the brewer)"').toBe(base.relationships[1].description);
    applyNpcRenameToSettlement(rec, 'Masao Deng', FACTOR);
    expect(JSON.stringify(rec), 'the put-back').toBe(JSON.stringify(base));
  });
});
