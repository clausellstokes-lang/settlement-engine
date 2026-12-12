#!/usr/bin/env node
/**
 * a0-inputs.mjs (SUPPLY ACCOUNT 1, A0; a measure, it changes nothing under src or tests).
 *
 * Run from the repository root, on the corpus the flows measure's tool births:
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/birth-corpus.mjs <scratch>/corpus.json
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/a0-inputs.mjs <scratch>/corpus.json
 *
 * It counts what a stored town holds for each input the account reads: the houses and their catalogue ids, the
 * houses' own states, the grounds and their states (spent; held up by magic; standing in), and the facts that say
 * whether the road is open (the route, a siege, the poor road of an isolated place, magical trade).
 */
import { readFileSync } from 'node:fs';
import { catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';
import { minorRoutesReach } from '../../../../../../src/domain/facts/tradeReach.js';
import { SUPPLY_RECIPES, SUPPLY_RECIPES_OWED } from '../../../../../../src/data/supplyRecipes.js';

const towns = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const show = (title, m) => console.log(title, JSON.stringify([...m.entries()].sort((a, b) => b[1] - a[1])));
const universe = new Set([...Object.keys(SUPPLY_RECIPES), ...SUPPLY_RECIPES_OWED]);
const TELEPORT_IDS = ['teleportation_circle', 'airship_docking_high_magic', 'planar_embassy', 'planar_traders'];

const houseBy = new Map(); const status = new Map(); const condition = new Map(); const unresolved = new Map();
const route = new Map(); const roadOpen = new Map(); const groundState = new Map(); const dupes = new Map();
let rows = 0, siegeTowns = 0, intendedOnly = 0, nativeDiffers = 0, liftedLines = 0, liftedFull = 0, substituteLines = 0, teleportTowns = 0;
for (const t of towns) {
  const ids = [];
  for (const h of t.institutions) {
    rows++;
    const byName = catalogIdForName(h.name);
    const id = h.catalogId || byName;
    const how = h.catalogId ? (byName === h.catalogId ? 'catalogId (name agrees)' : byName ? 'catalogId (name differs)' : 'catalogId (name is none)') : byName ? 'exact name only' : 'neither';
    inc(houseBy, how);
    if (!id) inc(unresolved, `${h.name}|${h.source ?? ''}`);
    else if (!universe.has(id)) inc(unresolved, `outside the 282: ${id}`);
    if (id) ids.push(id);
    inc(status, String(h.status)); inc(condition, String(h.condition));
  }
  const seen = new Set(); for (const id of ids) { if (seen.has(id)) inc(dupes, id); seen.add(id); }
  const tier = t.tier, r = String(t.route);
  inc(route, `${r}`);
  const siege = t.stressTypes.includes('under_siege') || t.intendedStressTypes.includes('under_siege');
  if (siege) siegeTowns++;
  if (!t.stressTypes.includes('under_siege') && t.intendedStressTypes.includes('under_siege')) intendedOnly++;
  const teleport = ids.some((id) => TELEPORT_IDS.includes(id)) && t.magic > 0;
  if (teleport) teleportTowns++;
  const isolated = r === 'isolated' || r === 'none';
  let road;
  if (teleport) road = 'open: magical trade';
  else if (siege) road = r === 'port' ? 'by sea only: siege at a port' : 'closed: siege';
  else if (isolated) road = minorRoutesReach({ route: r, tier, siege }) ? 'open: poor road (isolated, village or larger)' : 'closed: isolated thorp or hamlet';
  else road = 'open';
  inc(roadOpen, `${road} [${tier}]`);
  const native = new Set(t.nearbyNative.length ? t.nearbyNative : t.nearby);
  if (JSON.stringify([...native].sort()) !== JSON.stringify([...t.nearby].sort())) nativeDiffers++;
  const spent = new Set(t.nativeDepleted.length ? t.nativeDepleted : t.depleted);
  for (const g of native) inc(groundState, spent.has(g) ? 'spent' : 'sound');
  for (const l of t.econ.activeChains) {
    if (l.magicNote) { liftedLines++; if (l.status === 'magically sustained') liftedFull++; }
    if (l.substituteActive) substituteLines++;
  }
}
console.log(`towns ${towns.length}; house rows ${rows}`);
show('house id by', houseBy); show('house status', status); show('house condition', condition);
show('unresolved or outside', unresolved); show('a catalogue id twice in one town', dupes);
show('route', route); console.log(`siege towns ${siegeTowns} (intended only ${intendedOnly}); teleport towns ${teleportTowns}`);
show('road', roadOpen); show('ground state (native roster)', groundState);
console.log(`native roster differs from nearby in ${nativeDiffers} towns; lines held up by magic ${liftedLines} (in full ${liftedFull}); lines on a substitute ground ${substituteLines}`);
