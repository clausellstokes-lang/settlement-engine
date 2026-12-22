/**
 * domain/compendium/catalogData.js — shared, pure Compendium reference data.
 *
 * These two arrays were previously inlined inside CompendiumPanel.jsx.
 * They're lifted here so two consumers can share one source of truth:
 *
 *   1. CompendiumPanel.jsx          — renders them in the Power & Neighbour tabs.
 *   2. domain/compendium/searchIndex.js — builds the global type-ahead
 *      index (P139 / CP-4) so a search for "theocracy" or "cold war"
 *      lands the reader on the right tab.
 *
 * Pure data only — no React, no side effects — so the domain test suite
 * and the search index can import it without dragging in the component
 * tree. Display-only concerns (CAT_COLORS, icons) stay in the component.
 */

// Neighbour-system relationship types. `effect` is the generation-time
// influence; `color` is the display swatch the Neighbour tab paints.
export const REL_TYPES = [
  { id:'trade_partner',label:'Trade Partner',color:'#1a5a28',effect:'Exports shift toward what the neighbor imports. Supply chains partially share. Complements rather than competes.' },
  { id:'allied',       label:'Allied',       color:'#1a3a7a',effect:'Military and economic cooperation. Elevated garrison institutions and shared defense logic on both sides.' },
  { id:'patron',       label:'Patron',       color:'#4a1a6a',effect:'The settlement being forged is client-dependent. Economy shaped by patron demands. Fewer autonomous institutions.' },
  { id:'client',       label:'Client',       color:'#6a3a1a',effect:'Production biased toward what the patron needs. Trade dependency embedded in exports.' },
  { id:'rival',        label:'Rival',        color:'#8a5010',effect:'Competing for the same markets. Exports tend to mirror the rival and stay contested. Criminal presence elevated.' },
  { id:'cold_war',     label:'Cold War',     color:'#8a3010',effect:'Covert conflict. Intelligence infrastructure elevated. Criminal and military institutions higher on both sides.' },
  { id:'hostile',      label:'Hostile',      color:'#8b1a1a',effect:'Open conflict. Military dominates. Exports embargoed. Safety degraded. Criminal infiltration likely.' },
  { id:'neutral',      label:'Neutral',      color:'#6b5340',effect:'Leaves the settlement\'s scores, defense, and market as they are; a power echoing or opposing the neighbor\'s may rarely appear. Minor economic contact only.' },
];

// The archetypes of the Forge (`components/generate/characterPresets.js`), by the names it prints, each with what it sets.
export const ARCHETYPES_LINE = 'Each sets the five priorities and the regional threat. The Forge offers them all.';
export const ARCHETYPES = [
  { name: 'Arcane academy', desc: 'Magic first by a wide margin.' },
  { name: 'Balanced', desc: 'All five priorities even.' },
  { name: 'Beset by creatures', desc: 'Faith first, arms close behind, in an embattled region.' },
  { name: 'Besieged holdout', desc: 'Arms first, faith second, in an embattled region.' },
  { name: 'Criminal haven', desc: 'Crime first, trade close behind.' },
  { name: 'Crusader chapter', desc: 'Arms and faith first together, on the frontier.' },
  { name: 'Devout community', desc: 'Faith first, above trade and arms.' },
  { name: 'Frontier outpost', desc: 'Arms first, on the frontier.' },
  { name: 'Holy sanctuary', desc: 'Faith first; little crime and few arms.' },
  { name: 'Lawless frontier', desc: 'Crime first, arms second, on the frontier.' },
  { name: 'Mage city', desc: 'Magic first, trade second.' },
  { name: 'Merchants’ haven', desc: 'Trade first, above arms and faith.' },
  { name: 'Military fortress', desc: 'Arms first by a wide margin.' },
  { name: 'Mining colony', desc: 'Arms first, trade close behind, on the frontier.' },
  { name: 'Monster hunters’ lodge', desc: 'Arms first, magic close behind, in an embattled region.' },
  { name: 'Safe province capital', desc: 'Trade first, in the settled heartland.' },
  { name: 'Trade crossroads', desc: 'Trade first by a wide margin.' },
];

// What a settlement can turn into where its priorities combine (`generators/priorityHelpers.js`): nobody chooses these.
export const PRIORITY_TURNS_LINE = 'Where two priorities are strong, or one is strong and another weak, a settlement can take one or more of these turns. The right institutions must stand there, and none is certain.';
export const PRIORITY_TURNS = [
  { name: 'Arcane black market', desc: 'Strong magic and strong crime. Charms and stolen scrolls are sold under the counter.' },
  { name: 'Crime fills the vacuum', desc: 'Strong crime and weak arms, with no garrison and no walls. The gang bosses’ word is the only law.' },
  { name: 'Crusader synthesis', desc: 'Arms and faith both strong. The temple has the garrison at its side.' },
  { name: 'Heresy suppression', desc: 'Strong faith and weak magic. The temple preaches that magic is heresy, and can hunt those who work it.' },
  { name: 'Mage theocracy', desc: 'Magic and faith both strong. Priests and mages share the authority.' },
  { name: 'Magic fills the void', desc: 'Strong magic, little faith and little trade. With no temple, people take their troubles to the mages.' },
  { name: 'Magic militarized', desc: 'Strong arms and strong magic. Soldiers command the mages.' },
  { name: 'Merchant army', desc: 'Strong trade and weak arms. The trading houses’ private army keeps order.' },
  { name: 'Merchant-criminal blur', desc: 'Strong trade and strong crime. The richest merchants and the criminal bosses are often the same people.' },
  { name: 'Religious fraud', desc: 'Strong faith and strong crime. Some of the clergy work with thieves, and relics are sold twice.' },
  { name: 'Secular brutalism', desc: 'Strong arms and hardly any faith. Soldiers rule by force, and no priest stands between the people and punishment.' },
  { name: 'State crime', desc: 'Strong arms and weak trade. The garrison keeps the place quiet, and takes its own cut for doing it.' },
  { name: 'Theocratic economy', desc: 'Strong faith and weak trade. The clergy have the last word on trade.' },
];
