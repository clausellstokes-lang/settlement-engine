#!/usr/bin/env node
// probe.mjs (ENGINE STEP MEASURE 1): one birth of the look city; prints the record's shape where supply is written.
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
await loadGenerationLawPayloads();
const steps = [];
const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'look-city', customContent: {}, onStep: (n) => steps.push(n) });
const e = s.economicState;
console.log('STEPS', steps.join(' > '));
console.log('TOP', Object.keys(s).join(', '));
console.log('ECON', Object.keys(e).join(', '));
console.log('CHAIN0', JSON.stringify(e.activeChains?.[0]).slice(0, 900));
console.log('FOOD', Object.keys(e.foodSecurity || {}).join(', '), JSON.stringify(e.foodSecurity?.foodRecord).slice(0, 400));
console.log('INST0', JSON.stringify(s.institutions?.[0]).slice(0, 600));
console.log('DEP0', JSON.stringify(e.tradeDependencies?.[0]));
console.log('IMP', JSON.stringify(e.primaryImports)); console.log('EXP', JSON.stringify(e.primaryExports));
for (const k of Object.keys(e)) { const v = e[k]; if (Array.isArray(v) && v.length && typeof v[0] === 'string') console.log('STRARR', k, v.length); }
