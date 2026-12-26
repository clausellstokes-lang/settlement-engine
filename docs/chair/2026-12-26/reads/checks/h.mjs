// import with the tree in env T: T=/home/user/wt/persons node --experimental-import-meta-resolve my.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export const T = process.env.T; if (!T) throw new Error('set T to a tree');
const { birthConfig, loadGenerationLawPayloads } = await import(T + '/src/domain/density/densityCreateBoundary.js'); await loadGenerationLawPayloads();
const { generateSettlementPipeline } = await import(T + '/src/generators/generateSettlementPipeline.js');
const { applyTownChange } = await import(T + '/src/domain/townEdit/door.js');
export const { rulerChoicesOf } = await import(T + '/src/domain/townEdit/rulerChoose.js');
export const { governmentChoicesOf } = await import(T + '/src/domain/townEdit/governmentChoose.js');
export const { institutionChoices } = await import(T + '/src/domain/townEdit/institutionChoices.js');
export const imp = (p) => import(T + '/' + p);
// what the forge button sends
export const BUTTON = { settType: 'town', tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [] };
export const forge = (o, seed) => generateSettlementPipeline(birthConfig({ ...BUTTON, ...o, ...(o.stress ? { selectedStresses: [o.stress], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
// change(row, {kind,...}) -> {ok, town, delta, code}; row = {id, settlement}
export const row = (s) => ({ id: 'save-1', settlement: s });
export const change = (r, c) => applyTownChange(r, c);
export const save = (dir, key, s) => { mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/${key}.json`, JSON.stringify(s)); };
