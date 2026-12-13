#!/usr/bin/env node
/**
 * k-list.mjs (SUPPLY 3, unit K; a measure, it changes nothing under src or tests): THE REST OF K5, PROPOSED BEFORE IT
 * IS BUILT (E-101 point 8 (a) to (f)). Run from the root:
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/k-list.mjs docs/chair/2026-12-11/eighteenth/supply-account/data/K-list.md
 *
 * MACHINE-MADE: for every row of the engine's table `INSTITUTION_FINISHED_GOODS_DEMAND`, consumers and suppliers, the
 * catalogue id it names BY ID (the id whose catalogue name equals the keyword, case and outer spaces aside: READ; where
 * none does, the one id whose name begins with it: JUDGED, the keyword being a fragment) beside every id the engine's
 * own matcher reaches by a fragment (`finishedGoodsDemand.js :: hasInst`); the category's goods (its import labels
 * resolved by the goods' table); what the recipe holds of them today (needs, uses, wants, makes; a ground's gives).
 * HAND-WRITTEN, MARKED: the proposal of each row (`PROPOSE` below), READ (the catalogue's sentence or the engine's
 * comment says it) or JUDGED (a phrase of reason). A row whose proposal is missing makes the tool fail.
 */
import { writeFileSync } from 'node:fs';
import { INSTITUTION_FINISHED_GOODS_DEMAND as TABLE } from '../../../../../../src/data/finishedGoodsCategory.js';
import { institutionalCatalog, INSTITUTION_TIERS, catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';
import { supplyGoodsOfName } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';

/** The ten houses of prayer built by K-tables 2 (E-101 point 8 (e)), and the house that takes nothing here (8 (a)). */
const BUILT = new Set(['parish_church', 'parish_churches_2_5', 'parish_churches_10_30', 'parish_churches_50_100', 'priest_resident', 'monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10', 'cathedral_10_000_only', 'great_cathedral']);
const NO_WANT_BY_RULING = new Set(['access_to_parish_church']);

/**
 * THE PROPOSALS. Consumers: `wants` (lists, at most three, the most wanted first; [] for none), `uses` where a use
 * changes, the mark and the reason. Suppliers: `makes: true` (it makes the good named) or false (the engine's fact is not
 * carried), the good, the mark and the reason.
 */
const PROPOSE = {
  consumer: {
    citizen_militia: { wants: [], mark: 'READ', why: '(b) its need [arms | bar_iron] holds the category: the need stays whole' },
    palisade_or_earthworks: { wants: [], mark: 'READ', why: 'CAT "Basic wooden palisade or earthwork berm": it takes no arms; its need of timber stands' },
    veteran_s_lodge: { wants: [], mark: 'JUDGED', why: 'CAT "A drinking hall where retired soldiers ... gather": a hall takes drink, not arms' },
    town_watch: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    professional_city_watch: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    barracks: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    free_company_hall: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    warden_s_lodge: { wants: [['arms']], mark: 'JUDGED', why: 'CAT "A ranger station ... emergency scouts and trackers": it makes defence and holds no need of arms' },
    garrison: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    multiple_garrisons: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]; two rows of the engine reach it, counted once (8 (a))' },
    mercenary_quarter: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    citadel: { wants: [], mark: 'READ', why: '(b) need [arms | bar_iron]' },
    massive_walls_and_fortifications: { wants: [], mark: 'READ', why: 'the engine\'s comment "iron fittings, maintenance": its need [bar_iron] already holds it' },
    adventurers_charter_hall: { wants: [['arms', 'fine_arms']], uses: [['potions', 'herbal_remedies']], mark: 'READ', why: '(c) its use [arms | fine_arms] becomes a want; the use of potions stays (no good of the category)' },
    multiple_adventurers_guilds: { wants: [['arms', 'fine_arms']], uses: [['potions', 'herbal_remedies']], mark: 'READ', why: '(c) as the charter hall' },
    small_hospital: { wants: [['candles'], ['incense']], mark: 'READ', why: 'the engine\'s comment "linen, herbs already in dep table; add ritual": the ritual goods, as the houses of prayer' },
    major_hospital: { wants: [['candles'], ['incense']], mark: 'READ', why: 'as the small hospital; its need [linen | cloth] holds cloth and stays (b)' },
    hospital_network: { wants: [['candles'], ['incense']], mark: 'READ', why: 'as the major hospital' },
    docks_port_facilities: { wants: [['rope']], mark: 'JUDGED', why: 'a dock moors and hoists by rope; its need of timber holds sawn_timber and stays (b)' },
    harbour_master_s_office: { wants: [], mark: 'READ', why: 'CAT "Regulates harbour and river-port traffic, collects anchorage fees": an office takes no vessel supplies' },
    barge_and_river_transport_company: { wants: [['rope']], mark: 'JUDGED', why: 'CAT "Operates a fleet of river barges": tow and mooring lines; it uses its river craft' },
    shipyard: { wants: [['rope'], ['canvas']], mark: 'READ', why: 'CAT (city) "Multiple dry docks, ropewalk, sail loft": it rigs and sails the ships it makes; its need of timber holds sawn_timber and stays (b)' },
    river_boatyard: { wants: [], mark: 'READ', why: '(b) its needs hold rope and sawn_timber' },
    river_ferry: { wants: [['rope']], mark: 'JUDGED', why: 'CAT "A flat-bottomed ferry crossing the river": a ferry warped across on its rope' },
    luxury_goods_quarter: { wants: [], mark: 'READ', why: '(b) its need [fine_cloth] holds the category' },
    slave_market_district: { wants: [], mark: 'JUDGED', why: 'named by its catalogue id only (start file): no want proposed' },
    auction_house: { wants: [], mark: 'READ', why: 'a house of trade (`tradeHouse`): it takes no good of the trade itself (the chair\'s ruling on A0 (c))' },
    opera_house: { wants: [['cloth', 'fine_cloth']], uses: [['candles']], mark: 'READ', why: '(c) its use [cloth | fine_cloth] becomes a want; candles stay a use (no good of the category); the recipe is shared with theaters and multiple_theaters' },
    theaters: { wants: [['cloth', 'fine_cloth']], uses: [['candles']], mark: 'READ', why: '(c) as the opera house, the same recipe' },
    bardic_college: { wants: [['clothing']], mark: 'JUDGED', why: 'CAT "Formal musical education. Amphitheater": performers\' dress, the one good of the category it takes' },
    alchemist_shop: { wants: [['reagents']], mark: 'JUDGED', why: 'CAT "Potions and alchemical wares": a potion takes reagents beside its herbs; it makes none' },
    alchemist_quarter: { wants: [['rare_materials']], mark: 'JUDGED', why: 'it makes reagents (never wanted); CAT "Multiple alchemical workshops" take rare minerals' },
    academy_of_magic: { wants: [['paper']], uses: [['books']], mark: 'JUDGED', why: '(c) its use [paper | books] holds paper, a good of the category: paper becomes a want, books stay a use; its need [reagents] stays (b)' },
    scroll_scribe: { wants: [], mark: 'READ', why: '(b) its needs hold paper and reagents' },
    great_library: { wants: [], mark: 'READ', why: '(b) its need [paper | books] holds paper' },
    sage_s_quarter: { wants: [], mark: 'READ', why: '(b) its need [paper | paper_materials] holds paper' },
    printing_house: { wants: [], mark: 'READ', why: '(b) its need [paper | rags] holds paper' },
    enchanter_s_shop: { wants: [], mark: 'JUDGED', why: '(b) its need [reagents] holds the category; its use of gems and precious metals is the rest of its matter' },
  },
  supplier: {
    resident_smith_part_time: { makes: false, good: 'arms', mark: 'READ', why: 'CAT "Repairs tools, shoes horses. Farms also.": no arms' },
    blacksmith: { makes: true, good: 'arms', mark: 'JUDGED', why: 'the engine\'s supplier (supply 2) and its bonus "Quality tools and weapons"; CAT "Full-time metalworker"; the plain arms of the import label "Replacement arms and basic equipment"' },
    blacksmiths_3_10: { makes: true, good: 'arms', mark: 'JUDGED', why: 'as the blacksmith (supply 3); CAT "Multiple smiths with specializations"' },
    smelter: { makes: false, good: 'arms', mark: 'READ', why: 'the engine\'s comment "additive": it adds the iron (bar_iron, pig_iron) the smiths work' },
    specialized_metalworkers: { makes: true, good: 'arms, fine_arms', mark: 'READ', why: 'made today' },
    dungeon_delving_supply_district: { makes: true, good: 'fine_arms', mark: 'READ', why: 'made today' },
    beekeeper: { makes: false, good: 'candles', mark: 'READ', why: 'its ground gives beeswax, the chandler\'s need: a good from land is the land\'s (E-101 point 4 (d))' },
    chandler: { makes: true, good: 'candles', mark: 'READ', why: 'made today' },
    apothecary: { makes: true, good: 'incense', mark: 'JUDGED', why: 'the engine names it a supplier of the religious goods and incense is the one it could make; CAT "Stocked with herbalism supplies"; no house makes incense today, so every town that wants it buys it' },
    managed_forest: { makes: false, good: 'sawn_timber', mark: 'READ', why: 'a ground gives timber; sawn timber is the sawmill\'s (the grounds\' table)' },
    ropemaker: { makes: true, good: 'rope', mark: 'READ', why: 'made today' },
    weavers_textile_workers: { makes: true, good: 'cloth', mark: 'READ', why: 'made today' },
    tailor: { makes: true, good: 'clothing', mark: 'READ', why: 'made today' },
    dyer: { makes: false, good: 'dyes', mark: 'READ', why: 'CAT "Applies colour to raw or woven cloth": it needs dyes and makes finished cloth, which the goods\' table keeps apart from fine cloth' },
    luxury_goods_quarter: { makes: true, good: 'clothing', mark: 'READ', why: 'made today' },
    apothecary_district: { makes: false, good: 'reagents', mark: 'READ', why: 'CAT (apothecary) "No magical compounds": remedies, not reagents' },
    foraging_areas: { makes: false, good: 'reagents', mark: 'READ', why: 'the engine\'s comment "resource key (herbs)": it gives herbs, carried as herbs, the alchemists\' need' },
    magical_node: { makes: true, good: 'reagents', mark: 'READ', why: 'the ground gives reagents today' },
  },
};
/** The apothecary is a supplier of two categories; its alchemical row is read here. */
const PROPOSE_SECOND = { 'alchemical|apothecary': { makes: false, good: 'reagents', mark: 'READ', why: 'CAT "No magical compounds": remedies, not reagents' } };

const out = process.argv[2];
const namesOf = new Map();
for (const t of INSTITUTION_TIERS) for (const rows of Object.values(institutionalCatalog[t])) for (const n of Object.keys(rows)) {
  const id = catalogIdForName(n); if (!namesOf.has(id)) namesOf.set(id, new Set()); namesOf.get(id).add(n);
}
const low = (s) => s.trim().toLowerCase();
const byFragment = (kw) => [...namesOf.entries()].filter(([, ns]) => [...ns].some((n) => low(n).includes(low(kw)))).map(([id]) => id).sort();
const byId = (kw) => {
  const exact = [...namesOf.entries()].filter(([, ns]) => [...ns].some((n) => low(n) === low(kw))).map(([id]) => id);
  if (exact.length === 1) return { id: exact[0], how: 'READ (the name)' };
  const pre = [...namesOf.entries()].filter(([, ns]) => [...ns].some((n) => low(n).startsWith(low(kw)))).map(([id]) => id);
  if (pre.length === 1) return { id: pre[0], how: 'JUDGED (a fragment: the one name it begins)' };
  return { id: null, how: `NONE (exact ${exact.length}, prefix ${pre.length})` };
};
const list = (xs) => (xs || []).map((l) => `[${l.join(' | ')}]`).join(' ') || '-';
const lines = []; const md = (s = '') => lines.push(s);
let missing = 0;
md('# K: THE REST OF K5 AND THE ENGINE\'S SUPPLIERS, FOR THE CHAIR\'S RULING');
md();
md('Machine-made by `tools/k-list.mjs` from `src/data/finishedGoodsCategory.js :: INSTITUTION_FINISHED_GOODS_DEMAND`, the catalogue and the tables as committed; the proposals are the tool\'s marked data. Nothing of it is built.');
const seen = new Set();
for (const [cat, cfg] of Object.entries(TABLE)) {
  const goods = [...new Set((cfg.importLabels || []).flatMap((l) => supplyGoodsOfName(l) || []))];
  md(); md(`## ${cat}: the category's goods ${goods.join(', ')} (minTier ${cfg.minTier}${cfg.routeRequired ? `; route ${cfg.routeRequired.join(' or ')}` : ''})`);
  md(); md('### Consumers'); md();
  md('| Keyword (demand) | By id | The engine also reaches | Recipe today (needs; uses; wants) | Proposed wants | Use changed | Mark | Why |'); md('|---|---|---|---|---|---|---|---|');
  for (const [kw, { demand }] of Object.entries(cfg.consumers)) {
    const { id, how } = byId(kw); const frag = byFragment(kw).filter((x) => x !== id);
    const r = id ? SUPPLY_RECIPES[id] : null;
    const today = r ? `${list(r.needs)}; ${list(r.uses)}; ${list(r.wants)}` : 'NO RECIPE';
    let p;
    if (BUILT.has(id)) p = { wants: r.wants, mark: 'BUILT', why: 'K-tables 2 (E-101 point 8 (e))' };
    else if (NO_WANT_BY_RULING.has(id)) p = { wants: [], mark: 'RULED', why: '8 (a)' };
    else p = PROPOSE.consumer[id];
    if (!p) { missing += 1; p = { wants: [], mark: 'MISSING', why: '' }; }
    const again = seen.has(`c|${id}`) ? ' (counted once)' : ''; seen.add(`c|${id}`);
    md(`| ${kw} (${demand}) | ${id ?? '-'} ${how}${again} | ${frag.join(', ') || '-'} | ${today} | ${list(p.wants)} | ${p.uses ? list(p.uses) : ''} | ${p.mark} | ${p.why} |`);
  }
  md(); md('### Suppliers'); md();
  md('| Keyword (supply) | By id, or the ground | The engine also reaches | Of the category (the goods of its import labels and of its export bonus) it makes or gives today | Proposal | Mark | Why |'); md('|---|---|---|---|---|---|---|');
  for (const [kw, { supply }] of Object.entries(cfg.suppliers)) {
    const ground = SUPPLY_GROUNDS[kw];
    const { id, how } = ground ? { id: kw, how: 'the ground' } : byId(kw);
    const frag = ground ? [] : byFragment(kw).filter((x) => x !== id);
    const madeAll = ground ? ground.gives : (SUPPLY_RECIPES[id]?.makes || []);
    const made = madeAll.filter((g) => goods.includes(g) || (supplyGoodsOfName(cfg.exportBonus || '') || []).includes(g));
    const again = seen.has(`s|${cat}|${id}`) ? ' (counted once)' : ''; seen.add(`s|${cat}|${id}`);
    const p = PROPOSE_SECOND[`${cat}|${id}`] || PROPOSE.supplier[id];
    if (!p) { missing += 1; }
    const prop = p ? (p.makes ? `it makes ${p.good}` : `not carried (${p.good})`) : 'MISSING';
    md(`| ${kw} (${supply}) | ${id ?? '-'} ${how}${again} | ${frag.join(', ') || '-'} | ${made.join(', ') || 'none'} (all: ${madeAll.join(', ') || 'none'}) | ${prop} | ${p?.mark ?? ''} | ${p?.why ?? ''} |`);
  }
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`k-list: ${lines.length} lines -> ${out}; proposals missing ${missing}`);
process.exit(missing ? 1 : 0);
