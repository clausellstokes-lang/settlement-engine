/**
 * characterPresets.js — the 17 "Character" archetypes.
 *
 * Extracted VERBATIM from ConfigurationPanel.jsx's in-file ARCHETYPES /
 * ARCHETYPE_GROUPS so the same data drives both the promoted top-level Character
 * preset card (Create Tier-1) and the legacy slider-panel dropdown. Applying a
 * preset writes the SAME priority slider values + monsterThreat it always did —
 * the Create reorg is a UI reshuffle, not a config→generator mapping change, so
 * generation stays byte-identical.
 *
 * Pure data. No store, no React.
 *
 * A preset's line (`desc`, the chip's title) says only what the preset itself sets: which priority leads, which
 * follow, and the threat. It never says who governs or what size of place it is: a preset writes five priorities
 * and a threat and nothing else, and who governs follows the house of government the town draws (measured over
 * every size, N-134 point 2 (c); tests/components/characterPresetLines.test.js).
 * A preset's NAME states no form of government either: "Theocracy" became "Devout Community" and "Merchant Republic"
 * became "Merchants' Haven" (the chair's words at FIRST SCREENS CURES 2's seating); the keys do not move.
 */

export const ARCHETYPES = [
  { key: 'balanced', name: 'Balanced', desc: 'All five priorities even', threat: 'frontier', e: 50, m: 50, mg: 50, r: 50, c: 50 },
  { key: 'merchant_republic', name: 'Merchants’ haven', desc: 'Trade first, above arms and faith', threat: 'heartland', e: 82, m: 38, mg: 42, r: 32, c: 62 },
  { key: 'trade_crossroads', name: 'Trade crossroads', desc: 'Trade first by a wide margin', threat: 'heartland', e: 85, m: 55, mg: 45, r: 40, c: 55 },
  { key: 'mining_colony', name: 'Mining colony', desc: 'Arms first, trade close behind, on the frontier', threat: 'frontier', e: 68, m: 72, mg: 22, r: 35, c: 52 },
  { key: 'military_fortress', name: 'Military fortress', desc: 'Arms first by a wide margin', threat: 'frontier', e: 28, m: 92, mg: 18, r: 42, c: 28 },
  { key: 'frontier_outpost', name: 'Frontier outpost', desc: 'Arms first, on the frontier', threat: 'frontier', e: 35, m: 80, mg: 25, r: 38, c: 40 },
  { key: 'besieged_holdout', name: 'Besieged holdout', desc: 'Arms first, faith second, in an embattled region', threat: 'plagued', e: 25, m: 88, mg: 32, r: 65, c: 35 },
  { key: 'plague_of_beasts', name: 'Beset by creatures', desc: 'Faith first, arms close behind, in an embattled region', threat: 'plagued', e: 22, m: 75, mg: 38, r: 78, c: 48 },
  { key: 'theocracy', name: 'Devout community', desc: 'Faith first, above trade and arms', threat: 'heartland', e: 38, m: 52, mg: 35, r: 92, c: 18 },
  { key: 'holy_sanctuary', name: 'Holy sanctuary', desc: 'Faith first; little crime and few arms', threat: 'heartland', e: 35, m: 22, mg: 38, r: 95, c: 15 },
  { key: 'crusader_chapter', name: 'Crusader chapter', desc: 'Arms and faith first together, on the frontier', threat: 'frontier', e: 32, m: 82, mg: 28, r: 82, c: 18 },
  { key: 'mage_city', name: 'Mage city', desc: 'Magic first, trade second', threat: 'heartland', e: 62, m: 28, mg: 92, r: 22, c: 38 },
  { key: 'arcane_academy', name: 'Arcane academy', desc: 'Magic first by a wide margin', threat: 'heartland', e: 52, m: 32, mg: 96, r: 28, c: 35 },
  { key: 'monster_hunters', name: "Monster hunters’ lodge", desc: 'Arms first, magic close behind, in an embattled region', threat: 'plagued', e: 42, m: 72, mg: 68, r: 38, c: 30 },
  { key: 'lawless_frontier', name: 'Lawless frontier', desc: 'Crime first, arms second, on the frontier', threat: 'frontier', e: 42, m: 58, mg: 30, r: 28, c: 82 },
  { key: 'criminal_haven', name: 'Criminal haven', desc: 'Crime first, trade close behind', threat: 'heartland', e: 72, m: 25, mg: 35, r: 20, c: 90 },
  { key: 'safe_province_capital', name: 'Safe province capital', desc: 'Trade first, in the settled heartland', threat: 'heartland', e: 68, m: 42, mg: 48, r: 55, c: 38 },
];

export const ARCHETYPE_GROUPS = [
  { label: 'Neutral', keys: ['balanced'] },
  { label: 'Economic', keys: ['merchant_republic', 'trade_crossroads', 'mining_colony'] },
  { label: 'Military', keys: ['military_fortress', 'frontier_outpost', 'besieged_holdout', 'plague_of_beasts'] },
  { label: 'Religious', keys: ['theocracy', 'holy_sanctuary', 'crusader_chapter'] },
  { label: 'Arcane', keys: ['mage_city', 'arcane_academy', 'monster_hunters'] },
  { label: 'Criminal', keys: ['lawless_frontier', 'criminal_haven'] },
  { label: 'Civic', keys: ['safe_province_capital'] },
];

/**
 * The config patch a Character archetype applies — the SAME priority values +
 * monsterThreat the legacy SliderPanel dropdown wrote. Returns null for an
 * unknown key. Pure.
 * @param {string} key
 * @returns {{ priorityEconomy: number, priorityMilitary: number, priorityMagic: number, priorityReligion: number, priorityCriminal: number, monsterThreat: string } | null}
 */
export function archetypePatch(key) {
  const a = ARCHETYPES.find(x => x.key === key);
  if (!a) return null;
  return {
    priorityEconomy: a.e,
    priorityMilitary: a.m,
    priorityMagic: a.mg,
    priorityReligion: a.r,
    priorityCriminal: a.c,
    monsterThreat: a.threat,
  };
}

/**
 * Infer which archetype (if any) the current sliders match — so reopening the
 * panel shows the active character selected rather than always "Custom". Exact
 * match on the five priority values; otherwise null ("Custom"). Where magic does
 * not exist its own value is forged as none and is not read.
 * @param {any} config
 */
export function activeArchetypeKey(config) {
  return ARCHETYPES.find(a =>
    (config.priorityEconomy ?? 50) === a.e &&
    (config.priorityMilitary ?? 50) === a.m &&
    (config.magicExists === false || (config.priorityMagic ?? 50) === a.mg) &&
    (config.priorityReligion ?? 50) === a.r &&
    (config.priorityCriminal ?? 50) === a.c,
  )?.key || null;
}
