// COLD-READ PILOT, SIZING (d): node size-probe-d.mjs <repo root> <pilot read dir> — deriveCausalState over the owner's record and the players' sanitized payload of the pilot towns, with each contributor.
import { readFileSync } from 'node:fs';
const ROOT = process.argv[2]; const DIR = process.argv[3];
const { deriveCausalState } = await import(`${ROOT}/src/domain/causalState.js`);
for (const t of ['b-village', 'c-town', 'd-city', 'e-metropolis']) {
  const rec = JSON.parse(readFileSync(`${DIR}/crp-1130-${t}/record.json`, 'utf8')).town;
  const pub = JSON.parse(readFileSync(`${DIR}/crp-1130-${t}/player.payload.json`, 'utf8')).settlement;
  const a = deriveCausalState(rec); const b = deriveCausalState(pub);
  const vars = a?.variables || a;
  const get = (m, k) => (m?.variables?.[k] ?? m?.[k]);
  for (const k of ['social_trust', 'criminal_opportunity']) {
    const x = get(a, k); const y = get(b, k);
    console.log(t, k, 'owner', x?.score, 'players', y?.score);
    const cs = (v) => (v?.contributors || []).map((c) => `${c.source || c.id}:${c.kind || c.type}:${c.delta ?? c.value}`).join(' | ');
    console.log('   owner  :', cs(x)); console.log('   players:', cs(y));
  }
  const crimO = (rec.powerStructure?.factions || []).filter((f) => /crim/i.test(JSON.stringify([f.category, f.archetype, f.type, f.kind]))).map((f) => `${f.faction || f.name}(${f.power})`);
  const crimP = (pub.powerStructure?.factions || []).filter((f) => /crim/i.test(JSON.stringify([f.category, f.archetype, f.type, f.kind]))).map((f) => `${f.faction || f.name}(${f.power})`);
  console.log('   criminal factions owner', JSON.stringify(crimO), 'players', JSON.stringify(crimP), '| factions', (rec.powerStructure?.factions || []).length, '->', (pub.powerStructure?.factions || []).length);
  console.log('   blackMarketCapture owner', rec.economicState?.safetyProfile?.blackMarketCapture ?? rec.safetyProfile?.blackMarketCapture, 'players', pub.economicState?.safetyProfile?.blackMarketCapture ?? pub.safetyProfile?.blackMarketCapture);
  console.log('   npcs owner', (rec.npcs || []).length, 'players', (pub.npcs || []).length, '| legitimacy owner', JSON.stringify(rec.powerStructure?.publicLegitimacy)?.slice(0, 80), 'players', JSON.stringify(pub.powerStructure?.publicLegitimacy)?.slice(0, 80));
}
