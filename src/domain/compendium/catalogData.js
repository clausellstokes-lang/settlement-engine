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

// Neighbour-system relationship types. `effect` is what the tie does on the
// map; `color` is the display swatch the Neighbour tab paints.
export const REL_TYPES = [
  { id:'trade_partner',label:'Trade partner',color:'#1a5a28',effect:'They buy from each other and sell to each other, and news travels with the goods.' },
  { id:'allied',       label:'Allied',       color:'#1a3a7a',effect:'Each is bound to defend the other. Trade and news pass between them.' },
  { id:'patron',       label:'Patron',       color:'#4a1a6a',effect:'The stronger of the two. It has a say in how its client is run, and may protect it or press it.' },
  { id:'client',       label:'Client',       color:'#6a3a1a',effect:'It answers to a stronger settlement, its patron, and may owe it taxes or favours.' },
  { id:'rival',        label:'Rival',        color:'#8a5010',effect:'They want the same markets and resources, and watch each other.' },
  { id:'cold_war',     label:'Cold war',     color:'#8a3010',effect:'Enemies short of open war. They want the same resources, and spy on each other.' },
  { id:'hostile',      label:'Hostile',      color:'#8b1a1a',effect:'Enemies. They fight, and they do not trade.' },
  { id:'neutral',      label:'Neutral',      color:'#6b5340',effect:'Neither friends nor enemies, though their people may deal or quarrel with each other.' },
  { id:'vassal',           label:'Vassal',           color:'#5a2a5a',effect:'It is ruled by an overlord, which protects it and takes tribute.' },
  { id:'criminal_network', label:'Criminal network', color:'#4a4a4a',effect:'Smugglers run goods between them, out of the law’s sight.' },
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
// `address`: the end of its page's address where its name has changed since, so an old link still opens it; every other is made from its name.
export const PRIORITY_TURNS_LINE = 'Where two priorities are strong, or one is strong and another weak, a settlement can take one or more of these turns. The right institutions must stand there, and none is certain.';
export const PRIORITY_TURNS = [
  { name: 'Arcane black market', desc: 'Strong magic and strong crime. Charms and stolen scrolls are sold under the counter.' },
  { name: 'Crime in charge', address: 'crime-fills-the-vacuum', desc: 'Strong crime and weak arms, with no garrison and no walls. The gang bosses run the place.' },
  { name: 'Faith and arms', address: 'crusader-synthesis', desc: 'Arms and faith both strong. The temple has the garrison at its side.' },
  { name: 'Heresy suppression', desc: 'Strong faith and weak magic. The temple preaches that magic is heresy, and can hunt those who work it.' },
  { name: 'Mage theocracy', desc: 'Magic and faith both strong. Priests and mages share the authority.' },
  { name: 'Mages in place of priests', address: 'magic-fills-the-void', desc: 'Strong magic, little faith and little trade. With no temple, people take their troubles to the mages.' },
  { name: 'Mages under orders', address: 'magic-militarized', desc: 'Strong arms and strong magic. Soldiers command the mages.' },
  { name: 'Merchant army', desc: 'Strong trade and weak arms. The trading houses’ private army keeps order.' },
  { name: 'Merchant crime', address: 'merchant-criminal-blur', desc: 'Strong trade and strong crime. The richest merchants and the criminal bosses are often the same people.' },
  { name: 'Religious fraud', desc: 'Strong faith and strong crime. Some of the clergy work with thieves, and relics are sold twice.' },
  { name: 'Rule by force', address: 'secular-brutalism', desc: 'Strong arms and hardly any faith. The soldiers rule, with no priest to plead for mercy.' },
  { name: 'State crime', desc: 'Strong arms and weak trade. The garrison keeps the place quiet, and takes its own cut for doing it.' },
  { name: 'Temple economy', address: 'theocratic-economy', desc: 'Strong faith and weak trade. The clergy have the last word on trade.' },
];
