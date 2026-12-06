// MEASURE TOOL (SERVER-VEIL 6): write the lane's records to a directory, one JSON file each ({ seed, owner, log, plant }).
//   node --import <measure>/env-register.mjs <measure>/gen-records.mjs <out-dir> lane|reader [from] [to]
// lane:   sv5-birth-<i> (i < 200, tier TIER_ORDER[i % 6], the dial and the infiltrated stress on odd i) and sv5-camp-<i> (i < 40,
//         village..metropolis by i % 4, at the dial, run forward: events on three houses and each hidden power, twelve ticks).
// reader: rc16-<i> (i < 570, tier TIER_ORDER[i % 6], the dial on odd i, as the lane's births); of those that hide a power, the first 60 carry a
//         planted case form of a hidden name: in a free-text leaf (thesis), a column the gallery cuts (config.terrainType), or
//         the sharer's facet (gallery_facet_culture), by turn.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = '/home/user/settlement-engine';
const { DEFAULT_CONFIG } = await import(`${ROOT}/src/store/configSlice.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${ROOT}/src/domain/density/densityCreateBoundary.js`);
const { generateSettlementPipeline } = await import(`${ROOT}/src/generators/generateSettlementPipeline.js`);
const { applyEvent } = await import(`${ROOT}/src/domain/events/applyEvent.js`);
const { buildTargetOptions, institutionTargets } = await import(`${ROOT}/src/domain/events/targetRosters.js`);
const { simulateCampaignWorldPulse } = await import(`${ROOT}/src/domain/worldPulse/index.js`);
const { ensureRegionalGraph } = await import(`${ROOT}/src/domain/region/index.js`);
const TIER_ORDER = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const NOW = '2026-01-01T00:00:00.000Z';
const json = (x) => JSON.parse(JSON.stringify(x));
const [out, shape, from = '0', to = '1000000'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
await loadGenerationLawPayloads();
const born = (settType, seed, dial) => json(generateSettlementPipeline(birthConfig(dial
  ? { ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }
  : { ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} }));
const hiddenPowers = (s) => [...new Set((s.powerStructure?.factions || []).filter((f) => f && f.hidden === true && typeof f.faction === 'string' && f.faction.trim()).map((f) => f.faction))];
function runCampaign(s0) {
  let live = s0; let applied = 0; const log = [];
  const event = (type, targetId, payload = {}) => {
    const r = applyEvent({ settlement: live, systemState: null, event: { id: `${type}-${applied}`, type, targetId, payload, cause: 'world_event' }, now: NOW });
    if (r.veto) return;
    live = json(r.nextSettlement); log.push({ id: `e${applied}`, ...json(r.logEntry) }); applied += 1;
  };
  const houses = institutionTargets(live).slice(0, 3);
  const powers = buildTargetOptions(live, 'factions');
  for (const h of houses) { event('DAMAGE_INSTITUTION', h.id); event('IMPAIR_INSTITUTION', h.id); }
  for (const name of hiddenPowers(live)) {
    const id = powers.find((o) => o.name === name)?.id || name;
    event('IMPAIR_FACTION', id, { severity: 0.6 }); event('EXPOSE_CORRUPTION', id); event('KILL_LEADER', id);
  }
  event('STARTED_RIOT', ''); event('PLAGUE', ''); event('RAID_OR_MONSTER_ATTACK', '');
  let campaign = { id: 'veil-scan', name: 'Veil scan', settlementIds: ['home'],
    worldState: { rngSeed: s0.name, tick: 1, simulationRules: { infoMode: 'full' }, calendar: { elapsedWeeks: 30 } },
    regionalGraph: ensureRegionalGraph({ updatedAt: NOW, edges: [] }, { now: NOW }), wizardNews: { currentTick: 1, entries: [] } };
  let save = { id: 'home', name: live.name, phase: 'canon', settlement: live, campaignState: { phase: 'canon', eventLog: [], locks: {} } };
  for (let t = 0; t < 12; t++) {
    const r = simulateCampaignWorldPulse({ campaign, saves: [save], interval: 'one_month', now: NOW, commit: true });
    const u = (r.settlementUpdates || []).find((x) => String(x.saveId) === 'home');
    if (u) save = { ...save, settlement: json(u.settlement) };
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph || campaign.regionalGraph };
  }
  return { owner: save.settlement, log };
}
const jobs = [];
if (shape === 'lane') {
  for (let i = 0; i < 200; i++) jobs.push({ seed: `sv5-birth-${i}`, run: () => ({ owner: born(TIER_ORDER[i % 6], `sv5-birth-${i}`, i % 2 === 1), log: [] }) });
  for (let i = 0; i < 40; i++) jobs.push({ seed: `sv5-camp-${i}`, run: () => runCampaign(born(TIER_ORDER[2 + (i % 4)], `sv5-camp-${i}`, true)) });
} else {
  let planted = 0;
  for (let i = 0; i < 570; i++) jobs.push({ seed: `rc16-${i}`, run: () => {
    const owner = born(TIER_ORDER[i % 6], `rc16-${i}`, i % 2 === 1);
    const hp = hiddenPowers(owner); let plant = null;
    if (hp.length && planted < 60) {
      const k = planted++ % 3; const form = hp[0].toUpperCase() === hp[0] ? hp[0].toLowerCase() : hp[0].toUpperCase();
      if (k === 0) { owner.thesis = `${typeof owner.thesis === 'string' ? owner.thesis : ''} Rumour names ${form}.`; plant = 'leaf'; }
      else if (k === 1) { owner.config = { ...(owner.config || {}), terrainType: `${form} hills` }; plant = 'column'; }
      else plant = { facet_culture: `${form} ways` };
    }
    return { owner, log: [], plant };
  } });
}
let done = 0;
for (const [i, j] of jobs.entries()) {
  if (i < Number(from) || i >= Number(to)) continue;
  const f = join(out, `${j.seed}.json`);
  if (existsSync(f)) continue;
  writeFileSync(f, JSON.stringify({ seed: j.seed, ...j.run() }));
  done += 1;
}
console.log(`wrote ${done} to ${out}`);
