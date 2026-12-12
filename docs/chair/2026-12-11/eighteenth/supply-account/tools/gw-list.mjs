#!/usr/bin/env node
/**
 * gw-list.mjs (SUPPLY 5; a measure, it changes nothing under src or tests): LISTS G AND W, PROPOSED BEFORE ANYTHING OF
 * THEM IS BUILT (E-104 point 4 (f) and (g); E-105 point 2 (a) and (b); E-107 point 2 (f)). Run from the root:
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/gw-list.mjs docs/chair/2026-12-11/eighteenth/supply-account/data/GW-list.md
 *
 * MACHINE-MADE ROWS, read from the tables as they stand (`supplyRecipes.js`, `supplyGoods.js`, the account's households):
 *   G, A GROUND GIVES RAW GOODS AND CONDITIONS ONLY: every worked or finished good a ground of the table gives; and the
 *     rows the chair named: who wins the gem deposits and the precious-metal ground; beeswax; feathers.
 *   W, THE WORLD CLOSES: every carried good (not a class) a recipe or the townsfolk take that no recipe makes (or makes to
 *     order), no ground gives and the place does not give; every raw or worked good made or given that no recipe and no
 *     row of the townsfolk takes (a finished good is taken by the townsfolk wherever it is made, H1, and closes).
 * HAND-WRITTEN, MARKED: each row's proposal (`PROPOSE` below), READ (a catalogue sentence or the engine's own words, quoted)
 * or JUDGED (a phrase of reason). A row with no proposal makes the tool fail; so does a proposal with no row.
 */
import { writeFileSync } from 'node:fs';
import { SUPPLY_RECIPES as R, SUPPLY_GROUNDS as G, SUPPLY_PLACE_GIVES as P } from '../../../../../../src/data/supplyRecipes.js';
import { SUPPLY_GOODS as GO, CARRIED_KINDS } from '../../../../../../src/data/supplyGoods.js';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';

const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: gw-list.mjs <out.md>');
const carried = (g) => !!GO[g] && GO[g].class !== true && CARRIED_KINDS.includes(GO[g].kind);

/** THE PROPOSALS, by row id. `do` is what would be built; `mark` READ or JUDGED; `why` the sentence or the reason. */
const PROPOSE = {
  // ── G
  'G:alpine_pasture>dairy': { do: 'strike dairy from the ground; the dairy farmer makes it from livestock (its recipe already does)', mark: 'READ', why: 'CAT dairy farmer: "A dairy for milk, butter, and cheese from cattle or goats"' },
  'G:camel_herds>dairy': { do: 'strike dairy from the ground, as alpine pasture', mark: 'READ', why: 'the same sentence' },
  'G:grazing_land>dairy': { do: 'strike dairy from the ground, as alpine pasture', mark: 'READ', why: 'the same sentence' },
  'G:ancient_ruins>rare_texts': { do: 're-kind rare texts RAW (a find, as the ground gives it); no maker', mark: 'JUDGED', why: 'a text recovered from ruins is had, not made, like the recovered artefacts beside it' },
  'G:foraging_areas>beeswax': { do: 'strike beeswax from the ground; the beekeeper makes beeswax (makes [beeswax])', mark: 'READ', why: 'CAT beekeeper: "Maintains hives for honey and beeswax"' },
  'G:hot_springs>healing_waters': { do: 're-kind healing waters RAW (the water as the spring gives it)', mark: 'JUDGED', why: '"bottled" rides on the record\'s name as a code\'s mark; no house bottles it' },
  'G:hunting_grounds>hunting_trophies': { do: 're-kind hunting trophies RAW (the hunt\'s own take)', mark: 'JUDGED', why: 'a trophy is taken, not made; no house of the table works it' },
  'G:magical_node>reagents': { do: 'strike reagents from the ground; the node gives the ley line and arcane energy', mark: 'READ', why: 'the alchemist shop and quarter make reagents (their recipes, unit K); a node is a condition' },
  'G:precious_metals>precious_metals': { do: 'strike refined precious metals from the ground; it gives precious ore', mark: 'READ', why: 'CAT mint: "Converts refined precious metal into standardised coinage ... while metal comes in"; no house of the table refines precious ore (the smelter\'s recipe takes iron ore)' },
  'G:wins:gemstone_deposits': { do: 'NO HOUSE WINS IT (read). Lean: the mine and the open-cast mine win it, a deposit ground under unit D; else it lies unworked wherever named', mark: 'JUDGED', why: 'CAT mine: "extract iron ore, coal, or stone": the catalogue names no winner; a shaft wins what its deposit holds' },
  'G:wins:precious_metals': { do: 'as the gem deposits: lean the mine and the open-cast mine', mark: 'JUDGED', why: 'the same sentence' },
  'G:beeswax': { do: 'see G:foraging_areas>beeswax (the beekeeper its maker; the chandler its taker, as today)', mark: 'READ', why: 'CAT chandler: "Makes candles from tallow and beeswax"' },
  'G:feathers': { do: 'marshlands give feathers too, beside the hunting grounds', mark: 'JUDGED', why: 'the fowl of the marsh; the fletchers bring feathers in where neither is named' },
  // ── W: taken, made nowhere: a first member, bought over the road
  'W:taken:animal_feed': { do: 're-kind animal feed RAW (fodder), given by grazing land, alpine pasture, grain fields and the fertile floodplain', mark: 'JUDGED', why: 'CAT caravanserai and stable yard give "fodder"; fodder is hay and grain as the land gives it' },
  'W:taken:draft_horses': { do: 'the stable master makes draft horses (beside trained horses)', mark: 'READ', why: 'CAT stable master: "trains horses for riding and draft work"' },
  'W:taken:pack_animals': { do: 'A GOOD OF THE FAR ROAD (always brought in, never made here)', mark: 'JUDGED', why: 'CAT pack animal trader: "Buys and sells mules, donkeys": a trader, no breeder in the catalogue' },
  'W:taken:canvas': { do: 'the weavers make canvas (beside cloth)', mark: 'JUDGED', why: 'CAT weavers: "Cloth production"; canvas is a heavy cloth; the shipyard\'s "sail loft" works it' },
  'W:taken:dyes': { do: 'A GOOD OF THE FAR ROAD', mark: 'READ', why: 'the chair\'s leaning, E-107 point 2 (f): the engine\'s luxury head names dyes as brought in' },
  'W:taken:fine_cloth': { do: 'A GOOD OF THE FAR ROAD', mark: 'READ', why: 'E-107 point 2 (d) (iii): cloth "that local wool cannot substitute"' },
  'W:taken:incense': { do: 'A GOOD OF THE FAR ROAD', mark: 'READ', why: 'E-107 point 2 (d) (i): "almost never produced locally", imported "by default"' },
  'W:taken:glass': { do: 'the glassmakers and the glassblower make glass beside their wares', mark: 'JUDGED', why: 'CAT glassblower: "Requires silica sand, potash, and a skilled furnace operator": raw glass is their first step' },
  'W:taken:linen': { do: 'the weavers make linen from flax (makes [cloth, linen])', mark: 'JUDGED', why: 'their need is [wool | flax]; linen is flax\'s cloth' },
  'W:taken:paper': { do: 'A GOOD OF THE FAR ROAD', mark: 'JUDGED', why: 'no house of the catalogue makes paper; twenty-three houses take it' },
  'W:taken:enslaved_people': { do: 'A GOOD OF THE FAR ROAD', mark: 'JUDGED', why: 'the market trades people and makes none' },
  // ── W: taken, made nowhere: a later member, never reached (the road brings the first)
  'W:taken:arrow_shafts': { do: 'strike from the fletchers\' need (after ash wood)', mark: 'JUDGED', why: 'never reached: the road brings ash wood, and nothing here makes shafts' },
  'W:taken:bow_staves': { do: 'strike from the fletchers\' need (after yew wood)', mark: 'JUDGED', why: 'the same' },
  'W:taken:coin_blanks': { do: 'strike from the mint\'s need (after precious metals)', mark: 'JUDGED', why: 'the same' },
  'W:taken:cut_gems': { do: 'strike from the jeweller\'s, the luxury quarter\'s and the great craft guilds\' need (after gems)', mark: 'JUDGED', why: 'the same' },
  'W:taken:paper_materials': { do: 'strike from the sage\'s quarter\'s need (after paper)', mark: 'JUDGED', why: 'the same' },
  'W:taken:rags': { do: 'strike from the printing house\'s need (after paper)', mark: 'JUDGED', why: 'the same' },
  // ── W: taken by the townsfolk only, made nowhere (a use that never fires)
  'W:taken:dried_fruit': { do: 'strike from the townsfolk\'s alsoEat row', mark: 'JUDGED', why: 'a use met only where made, and nothing makes it' },
  'W:taken:eggs': { do: 'strike from the townsfolk\'s alsoEat row', mark: 'JUDGED', why: 'the same' },
  'W:taken:fruit': { do: 'strike from the townsfolk\'s alsoEat row', mark: 'JUDGED', why: 'the same' },
  'W:taken:preserved_meat': { do: 'strike from the townsfolk\'s alsoEat row (the held foods keep it, by their join)', mark: 'JUDGED', why: 'the same' },
  'W:taken:mead': { do: 'strike from the townsfolk\'s drink row', mark: 'JUDGED', why: 'the same; CAT beekeeper names honey and beeswax, no mead' },
  // ── W: made or given, taken nowhere (raw or worked)
  'W:made:palm_products': { do: 'strike from the date palms (they give dates)', mark: 'JUDGED', why: 'palm oil, palm sugar and woven palm goods have no recipe' },
  'W:made:pig_iron': { do: 'strike from the smelter\'s makes', mark: 'READ', why: 'CAT smelter: "Converts raw ore to refined metal"' },
  'W:made:ritual_components': { do: 'the druid circle and the elder grove council use them', mark: 'JUDGED', why: 'CAT druid circle: "A circle of druids tied to the land"; the grove\'s own goods' },
  'W:made:sacred_wood': { do: 'the druid circle and the elder grove council use it; the woodcarver uses it beside timber', mark: 'JUDGED', why: 'the same; CAT woodcarver: "Produces sacred images and reliquaries"' },
};

// The rows.
const rows = [];
for (const [k, g] of Object.entries(G)) for (const x of g.gives) if (GO[x] && ['worked', 'finished'].includes(GO[x].kind)) rows.push({ id: `G:${k}>${x}`, list: 'G', fact: `ground ${k} gives ${x} (${GO[x].kind})` });
const winners = (k) => Object.keys(R).filter((id) => (R[id].wins || []).includes(k));
for (const k of ['gemstone_deposits', 'precious_metals']) rows.push({ id: `G:wins:${k}`, list: 'G', fact: `ground ${k} gives ${G[k].gives.join(', ')}; won by: ${winners(k).join(', ') || 'none'}` });
const makersOf = (g) => [...Object.keys(R).filter((id) => R[id].makes.includes(g) || (R[id].toOrder || []).includes(g)), ...Object.keys(G).filter((k) => G[k].gives.includes(g)).map((k) => `ground:${k}`), ...(P[g] ? ['place'] : [])];
const takersOf = (g) => [...Object.keys(R).filter((id) => [...R[id].needs, ...(R[id].uses || []), ...(R[id].wants || [])].some((l) => l.includes(g))), ...HOUSEHOLD_NEEDS.filter((h) => h.goods.includes(g)).map((h) => `households:${h.key}`)];
for (const g of ['beeswax', 'feathers']) rows.push({ id: `G:${g}`, list: 'G', fact: `${g} (${GO[g].kind}): made by ${makersOf(g).join(', ') || 'none'}; taken by ${takersOf(g).join(', ') || 'none'}` });
const all = Object.keys(GO).filter(carried).sort();
for (const g of all) {
  const t = [...new Set(takersOf(g))], m = [...new Set(makersOf(g))];
  if (t.length > 0 && m.length === 0) rows.push({ id: `W:taken:${g}`, list: 'W', fact: `${g} (${GO[g].kind}) taken by ${t.length}: ${t.slice(0, 6).join(', ')}${t.length > 6 ? ', ...' : ''}; made nowhere` });
  if (m.length > 0 && t.length === 0 && GO[g].kind !== 'finished') rows.push({ id: `W:made:${g}`, list: 'W', fact: `${g} (${GO[g].kind}) made by ${m.join(', ')}; taken nowhere` });
}
const closedByH1 = all.filter((g) => GO[g].kind === 'finished' && makersOf(g).length > 0 && takersOf(g).length === 0);
const neither = all.filter((g) => makersOf(g).length === 0 && takersOf(g).length === 0);

const missing = rows.filter((r) => !PROPOSE[r.id]).map((r) => r.id);
const orphan = Object.keys(PROPOSE).filter((id) => !rows.some((r) => r.id === id));
if (missing.length || orphan.length) throw new Error(`gw-list: rows with no proposal: ${missing.join(', ') || 'none'}; proposals with no row: ${orphan.join(', ') || 'none'}`);

const lines = ['# LISTS G AND W (SUPPLY 5), PROPOSED, NOTHING BUILT', '', `Machine-made by \`tools/gw-list.mjs\` from the tables as they stand; ${rows.length} rows (G ${rows.filter((r) => r.list === 'G').length}, W ${rows.filter((r) => r.list === 'W').length}). A row with no proposal fails the tool.`, ''];
lines.push('| Row | The fact (read from the tables) | Proposed | Mark | Why |', '|---|---|---|---|---|');
for (const r of rows) { const p = PROPOSE[r.id]; lines.push(`| ${r.id} | ${r.fact} | ${p.do} | ${p.mark} | ${p.why} |`); }
lines.push('', `CLOSED BY H1, NO ROW (a finished good made here is taken by the townsfolk): ${closedByH1.join(', ')}.`, '', `NEITHER TAKEN NOR MADE, NO ROW (the law reaches only what is taken or made; names of today's tables): ${neither.join(', ')}.`);
lines.push('', 'A GOOD OF THE FAR ROAD (the chair\'s leaning, E-107 point 2 (f)), as these rows would build it: a closed mark `farRoad: true` in the goods\' table; always brought in where taken and the road is open, never made here; the law of the world reads it as closed. Proposed for: pack animals, dyes, fine cloth, incense, paper, enslaved people.');
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}: ${rows.length} rows`);
