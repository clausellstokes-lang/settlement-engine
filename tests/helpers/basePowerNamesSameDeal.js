/**
 * tests/helpers/basePowerNamesSameDeal.js: WHAT THE SAME SEED DEALS, BUT FOR THE POWERS' PRINTED NAMES (POWER LAW 6).
 * The corpus of same-seed births and one reading of a born record: its people, ties, quarrels, shares, kinds, legitimacy
 * and income lines, every old base name written as the name a birth writes now, each section as one short digest. The
 * sentences that name a power in its sentence form (a person's two goal lines, a quarrel's one-line account) are left
 * out: the sentence forms are ruled to move with the names. The stored digests were taken on the code before the births
 * wrote the simpler names (`tests/fixtures/base-power-names/same-deal-before.json`).
 */
import { createHash } from 'node:crypto';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {ReadonlyArray<[string, string, string[]]>} the size, the seed, the chosen crises */
export const SAME_DEAL_CORPUS = [
  ...TIERS.flatMap((settType) => [0, 1, 2, 3].map((n) => /** @type {[string, string, string[]]} */ ([settType, `c24-${settType}-${n}`, []]))),
  ['town', 'pl-occupied-town-0', ['occupied']], ['city', 'pl-politically_fractured-city-0', ['politically_fractured']],
  ['town', 'pl-succession_void-town-1', ['succession_void']], ['hamlet', 'pl-wartime-hamlet-0', ['wartime']],
  ['village', 'pl-indebted-village-0', ['indebted']], ['metropolis', 'pl-religious_conversion-metropolis-0', ['religious_conversion']],
];

const OLD_NAMES = Object.keys(BASE_POWER_RENAMES);
/** @param {string} text @returns {string} every old base name as the name a birth writes now */
const renamed = (text) => OLD_NAMES.reduce((out, old) => out.split(old).join(BASE_POWER_RENAMES[/** @type {keyof typeof BASE_POWER_RENAMES} */ (old)]), text);
/** @param {any} value @returns {any} */
const deepRenamed = (value) => (typeof value === 'string' ? renamed(value)
  : Array.isArray(value) ? value.map(deepRenamed)
    : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepRenamed(v)])) : value);
/** @param {any} value @returns {string} */
const digest = (value) => createHash('sha256').update(JSON.stringify(deepRenamed(value ?? null))).digest('hex').slice(0, 16);

/** @param {any} record a born record @returns {Record<string, string>} one digest a section */
export function sameDealOf(record) {
  const factions = record?.powerStructure?.factions || [];
  return {
    people: digest((record?.npcs || []).map((/** @type {any} */ npc) => ({ ...npc, goal: npc.goal && { ...npc.goal, long: null, short: null } }))),
    ties: digest(record?.relationships || []),
    quarrels: digest((record?.conflicts || []).map((/** @type {any} */ c) => ({ ...c, desc: null }))),
    shares: digest(factions.map((/** @type {any} */ f) => [f.faction, f.power, f.isGoverning === true])),
    kinds: digest(factions.map((/** @type {any} */ f) => [f.faction, f.category])),
    legitimacy: digest(record?.powerStructure?.publicLegitimacy),
    incomeLines: digest(record?.economicState?.incomeSources || []),
  };
}
