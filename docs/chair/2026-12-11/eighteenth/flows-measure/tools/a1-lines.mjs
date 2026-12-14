#!/usr/bin/env node
/**
 * a1-lines.mjs (FLOWS MEASURE 1, part A1; a reader's tool, it changes nothing under src or tests).
 *
 * Run from the repository root:
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/a1-lines.mjs <out.tsv>
 *
 * For each of the 74 lines of src/data/supplyChainData.js :: SUPPLY_CHAIN_NEEDS it sets the seat's JUDGED reading of each
 * list (the table below, one row a line) beside how the code reads that list (READ, src/generators/computeActiveChains.js),
 * counts the lists where the two part, and compares each line's feeding list with the code's own second table
 * (computeActiveChains.js :: CHAIN_DEPS, copied below word for word as read at 0b10c0f5).
 *
 * JUDGED codes. Lists of grounds, houses, inputs, feeders: A any one is enough; L all are needed; M mixed (some entries are
 * alternatives for one step, others are different steps or needs); S one entry; '-' empty; Y the list names the line's own
 * yields, not what goes in. Outputs: O any house of the list makes them all; P parted (some outputs only one house of the
 * list, or a house outside it, makes); S one entry; '-' empty. A feeding list with one entry is marked S* where the one
 * entry is not a need of the whole line (an alternative to the line's own ground, or the need of one house only).
 *
 * HOW THE CODE READS EACH LIST (READ): substitutes, any (the first available, L272-277); houses, any (one match runs the
 * line, L295-301); raw inputs and intermediate goods, not read by the line's code at all (the row does not carry them);
 * outputs, all made where the line stands (L365-370; cut by processor only for the arena and for fine arms); feeders, all
 * needed (any missing or troubled entry lowers the line, L520-565).
 */
import { writeFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS } from '../../../../../../src/data/goods/chains.js';

const out = process.argv[2];
if (!out) { console.error('usage: a1-lines.mjs <out.tsv>'); process.exit(2); }

/** computeActiveChains.js :: CHAIN_DEPS, word for word (L472-487 at 0b10c0f5). */
const CHAIN_DEPS = {
  brewing: ['grain'], food_processing: ['grain'], animal_husbandry: ['livestock', 'forage'], smelting: ['fuel', 'timber'],
  weapons_armor: ['iron', 'smelting'], ceramics_brick: ['fuel', 'reed_marsh'], textile_finishing: ['textiles'],
  leather_goods: ['leather', 'livestock', 'hunting'], bowyer_fletcher: ['timber'], shipbuilding: ['timber'],
  coastal_shipbuilding: ['timber'], beekeeping_wax: ['forage'], precious_metals_mining: ['fuel'], caravan_trade: ['animal_husbandry', 'grain'],
};

// id: [SUB, H, RAW, MID, OUT, UP, phrase]   (JUDGED; the phrase says why where a list is M, P, L, Y or S*)
const J = {
  grain: ['S', 'M', 'A', 'S', 'P', '-', 'H: the mills and the external mill grind, the maltster malts; OUT: baked goods need a baker, not in the list'],
  livestock: ['A', 'M', 'M', 'M', 'P', '-', 'H: herders raise, a cooper makes casks, stables and traders keep or sell beasts; OUT: leather needs a tanner, preserved food a butcher'],
  salt: ['S', 'S', 'A', 'S', 'S', '-', 'RAW: one good under two names'],
  forage: ['A', 'M', 'A', 'A', 'P', '-', 'H: gatherers gather, the beekeeper keeps bees; OUT: honey is the beekeeper\'s alone'],
  fishing: ['S', 'M', 'A', 'L', 'P', '-', 'H: the landing catches, the fishmongers and markets sell, the cooper makes casks, the salt works salts; OUT: salted fish needs the salt works'],
  river_fishing: ['-', 'M', 'A', 'S', 'P', '-', 'H: catch, sale and casks are three trades; OUT: salted fish needs salt, no salt works in the list'],
  hunting: ['-', 'M', 'Y', 'A', 'P', '-', 'H: hunters, wardens and wildfowlers hunt, the tanner tans; RAW names the hunt\'s yields; OUT: leather goods are the tanner\'s'],
  brewing: ['A', 'M', 'M', 'L', 'P', 'S', 'H: brewers and alehouses brew, a cooper only makes the casks; RAW: grain or malt, hops for beer only; OUT: mead is honey\'s, malt the maltster\'s'],
  animal_husbandry: ['A', 'M', 'A', 'A', 'P', '-', 'H: stables and trainers breed and train, traders and guilds sell; OUT: falcons and dogs are the trainers\''],
  timber: ['A', 'M', 'Y', 'A', 'P', '-', 'H: the sawmill saws, carpenters join, a thatcher works reed; RAW names the line\'s yields; OUT: barrels are a cooper\'s, not in the list'],
  iron: ['-', 'M', 'M', 'L', 'P', '-', 'H: mines dig, smiths work; OUT: a mine alone makes no tools'],
  stone: ['-', 'M', 'Y', 'S', 'O', '-', 'H: the quarry cuts stone, a brickmaker fires clay; RAW names the line\'s yields'],
  fuel: ['-', 'A', 'A', 'A', 'O', '-', ''],
  clay: ['-', 'A', 'Y', 'A', 'P', '-', 'RAW names the line\'s yields; OUT: barrels are a cooper\'s, not clay\'s'],
  smelting: ['-', 'M', 'M', 'L', 'O', 'L', 'H: the smelter smelts, metalworkers work bought iron; RAW: ore and (charcoal or coal)'],
  reed_marsh: ['-', 'M', 'A', 'A', 'P', '-', 'H: each house works a different good of the marsh; OUT: each good is its own house\'s'],
  shipbuilding: ['A', 'M', 'M', 'L', 'O', '-', 'H: boatyards build, a ferry and a barge company use boats; RAW: timber or lumber, and rope'],
  precious_metals_mining: ['S', 'M', 'A', 'L', 'P', '-', 'H: neither house mines (no mine in the list); OUT: coin needs a mint'],
  petty_mining: ['A', 'A', 'A', 'A', 'O', '-', 'the code keys houses and outputs by ground, as judged'],
  harbour_trade: ['-', 'M', 'L', 'A', 'P', '-', 'H: the shipyard builds, the docks and the harbour master handle; OUT: ships are the shipyard\'s'],
  coastal_shipbuilding: ['-', 'M', 'A', 'L', 'P', '-', 'H: the sawmill saws planks, the yards build; OUT: ocean-going vessels need the shipyard'],
  river_milling: ['-', 'M', 'M', 'A', 'P', '-', 'H: grain mills grind, the sawmill saws; OUT: fulled cloth needs a fuller, not in the list'],
  floodplain_agriculture: ['-', 'M', 'A', 'A', 'O', '-', 'H: the farm grows, the mill grinds, the granary stores'],
  mountain_timber_harvest: ['-', 'M', 'A', 'A', 'P', '-', 'H: saw, charcoal and carpentry are three trades; OUT: charcoal is the burner\'s'],
  alpine_wool: ['-', 'M', 'A', 'A', 'P', '-', 'H: the shepherd raises, weavers weave, the dairy makes cheese; OUT: cloth is the weavers\', cheese the dairy\'s'],
  oasis_agriculture: ['-', 'M', 'A', 'A', 'P', '-', 'H: the farm grows, traders and the caravanserai serve caravans; OUT: resupply is the caravanserai\'s'],
  date_palm_harvest: ['-', 'M', 'A', 'A', 'O', '-', 'H: growers grow, the caravanserai and the market sell'],
  desert_glasswork: ['-', 'A', 'A', 'L', 'O', '-', ''],
  textiles: ['S', 'M', 'A', 'M', 'P', '-', 'H: shepherd, weaver, fuller, dyer and tailor are five steps; OUT: dyed cloth needs the dyer'],
  leather: ['-', 'M', 'A', 'S', 'O', 'S*', 'H: tanners tan, the cobbler and the furrier work the leather and fur; UP: herds are an alternative to the line\'s own ground (the hunt), not a further need'],
  food_processing: ['A', 'M', 'M', 'A', 'P', 'S*', 'H: the dairy, the bakers and the butchers each make their own food; UP: grain is the bakers\' need only'],
  weapons_armor: ['-', 'A', 'A', 'S', 'O', 'S', ''],
  luxury_goods: ['-', 'A', 'A', 'A', 'O', 'S', ''],
  glass_print: ['-', 'M', '-', 'A', 'P', 'S*', 'H: glass and printing are two trades; UP: clay feeds neither glass nor print'],
  bowyer_fletcher: ['-', 'A', 'M', 'A', 'O', '-', 'RAW: yew or ash, and feathers and sinew'],
  textile_finishing: ['-', 'M', 'M', 'L', 'P', 'S', 'H: fuller, dyer and tailor are three steps; OUT: clothing is the tailor\'s, dyed cloth the dyer\'s'],
  leather_goods: ['A', 'M', 'A', 'L', 'P', 'S*', 'H: tanners tan, the cobbler finishes; OUT: boots and saddles are the cobbler\'s (the export gate says so); UP: herds are an alternative to the hunt it may run on'],
  ceramics_brick: ['-', 'A', 'M', 'L', 'P', 'S', 'RAW: clay and (peat or firewood); OUT: pottery is the potter\'s, brick and tile the brickmaker\'s'],
  beekeeping_wax: ['A', 'M', 'A', 'A', 'P', '-', 'H: the beekeeper keeps bees, the chandler makes candles; OUT: mead needs a brewer, not in the list'],
  spices_dyes: ['-', 'A', 'S', 'S', 'S', '-', ''],
  silk_luxury_textiles: ['-', 'A', 'A', 'A', 'O', '-', ''],
  transit_finance: ['-', 'A', '-', 'A', 'O', 'S*', 'UP: letters of credit do not need a warehouse'],
  warehouse_logistics: ['-', 'A', 'M', '-', 'O', '-', 'RAW: toll revenue is not an input'],
  furs_north: ['-', 'M', 'A', 'S', 'P', 'S', 'H: the hunter traps, the furrier works furs; OUT: leather goods need a tanner'],
  wine_spirits: ['-', 'A', '-', '-', 'P', '-', 'OUT: meals are a tavern\'s, not a vintner\'s; RAW is empty (no grapes)'],
  caravan_trade: ['-', 'A', 'L', 'A', 'O', 'S*', 'RAW: beasts, goods and provisions all; UP: a caravan does not need a warehouse (the code\'s own table names herds and grain)'],
  crossroads_trade: ['-', 'A', 'M', 'A', 'P', '-', 'OUT: toll income needs a toll house (the export gate asks one)'],
  camel_caravan: ['-', 'A', 'L', 'A', 'O', '-', ''],
  mountain_pass_trade: ['-', 'A', 'L', 'A', 'O', '-', ''],
  garrison: ['-', 'A', 'A', '-', 'O', 'S*', 'UP: names food alone; the line\'s own inputs are arms, and no arms line feeds it'],
  fortification: ['-', 'A', 'A', '-', '-', 'S*', 'OUT is empty; UP: stone for walls, timber for a palisade (houses of one list)'],
  mercenary: ['-', 'A', '-', '-', 'O', '-', ''],
  adventuring_escort: ['-', 'A', '-', '-', 'O', '-', ''],
  herbalism: ['-', 'A', 'A', 'A', 'P', '-', 'OUT: potions need an apothecary, not a midwife or a warden'],
  hospital: ['-', 'A', '-', '-', 'P', '-', 'OUT: surgery and training need a hospital, not an almshouse or a foundling home'],
  divine_healing: ['-', 'A', 'S', '-', 'O', '-', ''],
  cartography: ['-', 'A', '-', '-', 'P', '-', 'OUT: maps are the cartographers\', news the network\'s'],
  scholarship: ['-', 'A', 'A', 'S', 'P', '-', 'OUT: printing needs a press, not in the list'],
  intelligence: ['-', 'M', '-', '-', 'P', 'S*', 'H: the relay carries messages, the sages divine; UP: messages do not need maps'],
  news_information: ['-', 'S', 'A', 'A', 'P', 'S', 'OUT: broadsheets and printing need a press; the one house is a cartographers\' guild'],
  alchemy: ['-', 'A', 'A', 'S', 'O', '-', ''],
  spellcasting: ['-', 'A', '-', '-', 'P', '-', 'OUT: teleportation and greater spells are not a hedge wizard\'s'],
  magical_goods: ['-', 'A', 'A', 'S', 'P', '-', 'OUT: extraplanar goods need planar trade'],
  planar: ['-', 'A', 'A', 'S', 'O', '-', ''],
  parish: ['-', 'A', 'A', '-', 'P', '-', 'OUT: manuscripts are a monastery\'s, poor relief an almshouse\'s; a wayside shrine teaches no one'],
  law_governance: ['-', 'A', '-', '-', 'O', '-', ''],
  pilgrimage: ['-', 'A', 'A', '-', 'P', '-', 'OUT: hospitality needs an inn (the export gate asks one)'],
  tavern_social: ['-', 'A', '-', '-', 'P', '-', 'OUT: a bathhouse lodges no one, an alehouse keeps no stable'],
  performance: ['-', 'A', '-', '-', 'P', '-', 'OUT: musical education is a bardic college\'s'],
  gambling_arena: ['-', 'A', '-', '-', 'O', '-', 'the code ties the arena\'s outputs to the arena, as judged'],
  smuggling: ['-', 'A', 'S', 'S', 'O', '-', ''],
  black_market: ['-', 'A', '-', '-', 'O', '-', ''],
  guild_crime: ['-', 'A', '-', '-', 'P', '-', 'OUT: a street gang runs no comprehensive black market'],
  slave_trade: ['-', 'A', 'A', 'A', 'O', '-', ''],
};

const rows = [];
const parts = { SUB: 0, H: 0, OUT: 0, UP: 0 };
const judged = { SUB: {}, H: {}, RAW: {}, MID: {}, OUT: {}, UP: {} };
let lines = 0, depsDiffer = 0; const dups = []; const emptyOut = []; const depRows = [];
for (const [needKey, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
  for (const c of need.chains) {
    lines++;
    const j = J[c.id];
    if (!j) throw new Error(`no judgement for ${c.id}`);
    const [SUB, H, RAW, MID, OUT, UP, why] = j;
    for (const [k, v] of Object.entries({ SUB, H, RAW, MID, OUT, UP })) judged[k][v] = (judged[k][v] || 0) + 1;
    // where the JUDGED reading and the code's reading part
    const p = [];
    if (SUB === 'L' || SUB === 'M') { parts.SUB++; p.push('SUB'); }
    if (H === 'M' || H === 'L') { parts.H++; p.push('H'); }
    if (OUT === 'P') { parts.OUT++; p.push('OUT'); }
    if (UP === 'A' || UP === 'M' || UP === 'S*') { parts.UP++; p.push('UP'); }
    const hs = c.processingInstitutions || [];
    const dupH = hs.filter((h, i) => hs.indexOf(h) !== i);
    if (dupH.length) dups.push(`${c.id}: ${dupH.join(', ')}`);
    if (!(c.outputs || []).length) emptyOut.push(c.id);
    const up = c.upstreamChains || []; const cd = CHAIN_DEPS[c.id] || [];
    const same = up.length === cd.length && up.every((u) => cd.includes(u));
    if ((up.length || cd.length) && !same) { depsDiffer++; depRows.push(`${c.id}: table {${up.join(', ')}} / code {${cd.join(', ')}}`); }
    rows.push([needKey, c.id, c.resource || '', (c.resourceSubstitutes || []).join('; '), SUB, hs.length, H, (c.rawInputs || []).length, RAW, (c.intermediateGoods || []).length, MID, (c.outputs || []).length, OUT, up.join('; '), UP, cd.join('; '), p.join(' '), why].join('\t'));
  }
}
const head = ['need', 'line', 'ground', 'substitutes', 'SUB judged', 'houses', 'H judged', 'raw inputs', 'RAW judged', 'intermediates', 'MID judged', 'outputs', 'OUT judged', 'feeders (table)', 'UP judged', 'feeders (code table CHAIN_DEPS)', 'judgement and code part on', 'why (JUDGED)'].join('\t');
writeFileSync(out, `${head}\n${rows.join('\n')}\n`);
const listsRead = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((n) => n.chains).reduce((a, c) => a + ['resourceSubstitutes', 'processingInstitutions', 'outputs', 'upstreamChains'].filter((k) => (c[k] || []).length > 1).length, 0);
console.log(JSON.stringify({ lines, judged, parts, partsTotal: Object.values(parts).reduce((a, b) => a + b, 0), multiEntryListsTheCodeReads: listsRead, linesWithAPart: rows.filter((r) => r.split('\t')[16]).length, dupHouses: dups, emptyOutputs: emptyOut, feederTablesDiffer: depsDiffer, depRows }, null, 1));
