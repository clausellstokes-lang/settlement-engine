// TOWN FIT 3, THE MEASURE OF THE KINDS TO COME, GOODS (a) and (b): who READS the lists of exports and imports after the
// step that writes them, and after which step each list stops changing. The forge is run on the fourteen towns with a
// watcher that, after each step, sets an accessor on the economy's two lists; every read is put down by the first
// frame of the simulator that asked (file and line), with the step it ran in. Nothing under `src` is changed.
// Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/k-readers.mjs
import { AMEND_TOWNS } from './kinds-lib.mjs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';

const LISTS = ['primaryExports', 'primaryImports'];
const reads = {};      // list -> "step | file:line" -> towns
const lastChange = {}; // list -> step -> towns
let current = '(before)';
const order = [];
const frameOf = () => {
  const lines = String(new Error().stack).split('\n').slice(3);
  for (const l of lines) {
    const m = l.match(/\/src\/(.+?):(\d+):\d+/);
    if (m && !m[1].startsWith('generators/pipeline.js') && !m[1].startsWith('generators/generateSettlementPipeline.js')) return `${m[1]}:${m[2]}`;
  }
  return '(outside src)';
};
function arm(es, seen) {
  if (!es || typeof es !== 'object') return;
  for (const key of LISTS) {
    const d = Object.getOwnPropertyDescriptor(es, key);
    if (!d || d.get) continue;
    let value = d.value;
    Object.defineProperty(es, key, {
      enumerable: true, configurable: true,
      get() { const k = `${current} | ${frameOf()}`; (seen[key] ||= new Set()).add(k); return value; },
      set(v) { value = v; },
    });
  }
}
for (const t of AMEND_TOWNS) {
  const seen = {};
  const hashes = {};
  const last = {};
  const onStep = (name, ctx) => {
    if (!order.includes(name)) order.push(name);
    current = `after ${name}`;
    const es = ctx.settlement?.economicState ?? ctx.economicState;
    for (const key of LISTS) {
      const raw = es ? Object.getOwnPropertyDescriptor(es, key) : null;
      const v = raw ? (raw.get ? raw.get.call(es) : raw.value) : undefined;
      const h = JSON.stringify(v ?? null);
      if (hashes[key] !== undefined && hashes[key] !== h) last[key] = name;
      if (hashes[key] === undefined && v !== undefined) last[key] = name;
      hashes[key] = h;
    }
    arm(ctx.economicState, seen);
    arm(ctx.settlement?.economicState, seen);
    current = `in ${name}+1`;
  };
  generateSettlementPipeline(t.config, null, { seed: t.seed, customContent: {}, onStep });
  current = '(after the forge)';
  for (const key of LISTS) {
    for (const k of seen[key] || []) { reads[key] ||= {}; reads[key][k] = (reads[key][k] || 0) + 1; }
    lastChange[key] ||= {}; lastChange[key][last[key]] = (lastChange[key][last[key]] || 0) + 1;
  }
}
console.log('THE LAST STEP AFTER WHICH EACH LIST CHANGED (towns):', JSON.stringify(lastChange));
for (const key of LISTS) {
  console.log(`\nREADS OF ${key} after the step that first wrote it (step the read ran in | first frame of src; towns):`);
  const named = (k) => k.replace(/^in (\w+)\+1/, (_, s) => `in ${order[order.indexOf(s) + 1] ?? '(after the forge)'}`);
  const folded = {};
  for (const [k, n] of Object.entries(reads[key] || {})) folded[named(k)] = Math.max(folded[named(k)] || 0, n);
  for (const [k, n] of Object.entries(folded).sort()) console.log(`${n}  ${k}`);
}
