#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c7-criminal-income-rows: EVERY CRIMINAL INCOME ROW THE CURE STILL
 * SERVES AT REST, AND WHAT IT TELLS A READER ABOUT THE HOUSES THE VEIL HIDES (S1, widened).
 *
 *   TOWNS=300 node c7-criminal-income-rows.mjs <out.json>
 *
 * `generators/economy/economicState.js` labels the criminal income row from WHICH criminal
 * houses exist (`safetyProfile.criminalInstitutions`): guild and market "Criminal Syndicate
 * Revenue", a guild "Thieves' Guild Revenue", smuggling "Smuggling Network Revenue", else
 * "Shadow Economy (untaxed)" or "Black Market Revenue". LL-7 withholds a row that names a
 * hidden house by its exact roster name (Q2: the tier parenthesis kept). So a row whose label
 * was COMPOSED from a hidden house, and does not spell its roster name, stays.
 *
 * Per town at rest (unedited births), on the cure's reader page: the criminal row served, the
 * houses hidden whole, which of them the label was composed from (by the generator's own
 * stems), whether any of those is still shown (then the row tells nothing new), and whether a
 * visible power carries the same words.
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, json, leaves, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c7-criminal-income-rows.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
// The generator's own stems, read off `safetyProfile.criminalInstitutions` (economicState.js).
const KIND = { guild: /guild|thieves/i, market: /black market|underground/i, smuggling: /smuggl|front/i };
const KINDS_OF = { "Thieves' Guild Revenue": ['guild'], 'Criminal Syndicate Revenue': ['guild', 'market'], 'Smuggling Network Revenue': ['smuggling'], 'Black Market Revenue': [], 'Shadow Economy (untaxed)': [] };
// What the row's own printed words say (label and description), for "said elsewhere on the page".
const SAYS = { "Thieves' Guild Revenue": /thieves'? guild/i, 'Criminal Syndicate Revenue': /syndicate|thieves'? guild/i, 'Smuggling Network Revenue': /smuggl/i };
const R = { probe: 'c7-criminal-income-rows', at: now(), towns: TOWNS, served: {}, tellsOfAHiddenHouse: {}, withAllItsHousesHidden: {}, aloneOnThePage: {}, spellsAHiddenHousesNameWithoutItsRank: {}, examples: {}, rows: [] };
for (let k = 0; k < TOWNS; k += 1) {
  const born = json(birth(M, cfg, k));
  const pub = C.V.galleryPayloadFor(born, {});
  const page = C.V.projectShareVeil(pub, overridesOf(C));
  const row = (page.economicState?.incomeSources || []).find(r => r && r.isCriminal);
  if (!row) continue;
  const label = String(row.source);
  R.served[label] = (R.served[label] || 0) + 1;
  const hiddenIds = new Set(C.V.defaultVeilFor(pub).map(d => d.address).filter(a => a.startsWith('card:institution:')).map(a => a.slice('card:institution:'.length)));
  const houses = pub.institutions || [];
  const hidden = houses.filter(h => hiddenIds.has(String(C.V.CARD_KINDS.institution.idOf(h))));
  const shownNames = new Set((page.institutions || []).map(h => h.name));
  const kinds = KINDS_OF[label] || [];
  if (!kinds.length) continue; // the two fallback labels are composed from no house
  const crim = (born.economicState?.safetyProfile?.criminalInstitutions || []).map(String);
  const stems = kinds.map(kd => KIND[kd]);
  const fromNames = crim.filter(n => stems.some(re => re.test(n)));
  const norm = (n) => String(n).toLowerCase();
  const madeFrom = houses.filter(h => fromNames.some(n => norm(n) === norm(h.name)));
  const madeFromHidden = madeFrom.filter(h => !shownNames.has(h.name));
  if (!madeFromHidden.length) continue;
  R.tellsOfAHiddenHouse[label] = (R.tellsOfAHiddenHouse[label] || 0) + 1;
  const allHidden = madeFromHidden.length === madeFrom.length;
  if (allHidden) R.withAllItsHousesHidden[label] = (R.withAllItsHousesHidden[label] || 0) + 1;
  // Is the same thing said elsewhere on the page (a visible power, another line)?
  const ls = leaves(page).filter(([p]) => !/economicState\.incomeSources/.test(p));
  const elsewhere = ls.filter(([, t]) => SAYS[label].test(t)).length;
  if (allHidden && !elsewhere) R.aloneOnThePage[label] = (R.aloneOnThePage[label] || 0) + 1;
  const spellsAHiddenName = madeFromHidden.some(h => norm(label).includes(norm(h.name).replace(/\s*\([^)]*\)\s*$/, '')));
  if (spellsAHiddenName) R.spellsAHiddenHousesNameWithoutItsRank[label] = (R.spellsAHiddenHousesNameWithoutItsRank[label] || 0) + 1;
  const rec = { town: seedOf(k), tier: born.tier, label, share: row.percentage ?? row.share ?? null, desc: String(row.desc || '').slice(0, 140), hiddenHousesItWasMadeFrom: madeFromHidden.map(h => h.name), shownHousesItWasMadeFrom: madeFrom.filter(h => shownNames.has(h.name)).map(h => h.name), sameWordsElsewhereOnThePage: elsewhere, hiddenHouses: hidden.map(h => h.name) };
  R.rows.push(rec);
  const ex = (R.examples[label] ||= []); if (ex.length < 4) ex.push(rec);
  if ((k + 1) % 50 === 0) console.error(`${k + 1}/${TOWNS}`);
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ towns: R.towns, criminalRowsServedByTheCure: R.served }));
console.log('rows whose label was composed from a house the veil hides:', JSON.stringify(R.tellsOfAHiddenHouse));
console.log('  ...and EVERY house it was composed from is hidden:', JSON.stringify(R.withAllItsHousesHidden));
console.log('  ...and nothing else on the page says the same words:', JSON.stringify(R.aloneOnThePage));
console.log('  the label spells a hidden house\'s name without its rank:', JSON.stringify(R.spellsAHiddenHousesNameWithoutItsRank));
for (const [label, ex] of Object.entries(R.examples)) console.log(`\n${label}\n   ${ex.map(e => `${e.town} (${e.tier}) made from hidden ${JSON.stringify(e.hiddenHousesItWasMadeFrom)}; elsewhere ${e.sameWordsElsewhereOnThePage}; desc: ${e.desc.slice(0, 90)}`).join('\n   ')}`);
