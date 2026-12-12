#!/usr/bin/env node
/**
 * a3-goods.mjs (FLOWS MEASURE 1, A3 the goods' names; a reader's tool).
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/a3-goods.mjs
 * Gathers every good's name the supply tables hold (the 74 lines' raw inputs, intermediates and outputs; the grounds'
 * commodities and trade goods; RESOURCE_CHAINS; the house-need labels; the thirteen feeder-import labels; the
 * finished-goods import labels), counts them case aside, and asks the engine's own identity of a good
 * (src/domain/region/goodsCatalog.js :: normalizeGood) which canonical id each takes: one id under several names is one good
 * under several names; a name that takes no catalogue id is unknown to the identity (it becomes `custom.<slug>`).
 * Then, for each line's raw inputs, whether any made good of the tables (a line's output, a ground's good, a RESOURCE_CHAINS
 * product) meets it by its exact name, by its catalogue id, or by neither.
 */
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, RESOURCE_CHAINS, INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/goods/chains.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';
import { normalizeGood, GOOD_CATALOG } from '../../../../../../src/domain/region/goodsCatalog.js';
const lines = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((n) => n.chains);
const UP = ['Iron ore', 'Charcoal and fuel', 'Grain and malt', 'Raw hides and animal products', 'Raw cloth', 'Clay and raw materials', 'Preserved provisions', 'Refined iron and metalwork', 'Warehousing and logistics services', 'Route maps and intelligence', 'Raw furs and pelts', 'Precious metals and bullion', 'Cut stone and masonry'];
const made = new Set([...lines.flatMap((c) => [...(c.outputs || []), ...Object.values(c.outputsByResource || {}).flat()]), ...Object.values(RESOURCE_DATA).flatMap((r) => [...(r.tradeGoods || []), ...(r.commodities || [])]), ...Object.values(RESOURCE_CHAINS).flatMap((r) => [...(r.finalProducts || []), ...(r.intermediateGoods || [])])]);
const needed = new Set([...lines.flatMap((c) => c.rawInputs || []), ...Object.values(TRADE_DEPENDENCY_NEEDS).map((t) => t.label)]);
const all = new Set([...made, ...needed, ...lines.flatMap((c) => c.intermediateGoods || []), ...Object.values(RESOURCE_CHAINS).map((r) => r.rawResource), ...UP, ...Object.values(INSTITUTION_FINISHED_GOODS_DEMAND).flatMap((r) => r.importLabels || [])]);
const lower = new Map(); for (const n of all) { const k = n.toLowerCase(); if (!lower.has(k)) lower.set(k, n); }
const idOf = (n) => { const g = normalizeGood(n); return typeof g === 'string' ? g : g?.id ?? null; };
const byId = new Map(); let custom = 0;
for (const n of lower.values()) { const id = idOf(n); if (!id || String(id).startsWith('custom.')) { custom++; continue; } if (!byId.has(id)) byId.set(id, []); byId.get(id).push(n); }
const multi = [...byId.entries()].filter(([, ns]) => ns.length > 1).sort((a, b) => b[1].length - a[1].length);
console.log(`names (case aside): ${lower.size}; catalogue goods: ${Object.keys(GOOD_CATALOG).length}; names taking a catalogue id: ${lower.size - custom}; names unknown to the identity: ${custom}; ids with two or more names: ${multi.length}`);
console.log('largest groups:', multi.slice(0, 8).map(([id, ns]) => `${id} = ${ns.join(' | ')}`).join(' ;; '));
const madeL = new Set([...made].map((x) => x.toLowerCase())); const madeIds = new Set([...made].map(idOf).filter((x) => x && !String(x).startsWith('custom.')));
let exact = 0, byIdOnly = 0, never = 0; const nev = [];
const raws = lines.flatMap((c) => (c.rawInputs || []).map((r) => [c.id, r]));
for (const [id, r] of raws) { if (madeL.has(r.toLowerCase())) exact++; else if (madeIds.has(idOf(r))) byIdOnly++; else { never++; if (nev.length < 12) nev.push(`${id}: ${r}`); } }
console.log(`raw inputs of the lines: ${raws.length}; met by a made good's exact name ${exact}; only by the catalogue id ${byIdOnly}; by neither ${never}`);
console.log('by neither (first twelve):', nev.join(' | '));
const twins = [['Milled timber', 'Milled lumber'], ['Sea salt', 'Salt for preservation'], ['Tanned leather', 'Leather goods'], ['Raw hides', 'animal hides'], ['Toll income', 'Toll revenue'], ['Flour and meal', 'Milled flour'], ['Weapons and armour', 'Advanced weapons and armor'], ['Jewellery', 'Fine metalwork and jewelry']];
console.log('pairs read as one good under two names, and the id each takes:', twins.map(([a, b]) => `${a} -> ${idOf(a)} / ${b} -> ${idOf(b)}`).join(' ;; '));
