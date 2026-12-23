// onecold.mjs <tree> <size|heavy:size> <seed> <force-all json (docs/chair/2026-11-10/deploy-check-force-all.json of the record lane)>: a fresh process = a fresh worker; the time of loading the forge and of ONE forge, as the server's handler does it (main thread, ms)
import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs'; import process from 'node:process';
const [tree, what, seed, forced] = process.argv.slice(2);
const t = () => { if (process.threadCpuUsage) { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; } return performance.now(); };
const all = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
const a0 = t(); const p0 = all();
const E = await import(pathToFileURL(tree + '/supabase/functions/_shared/engineBundle.js').href);
await E.loadGenerationLawPayloads(); const a1 = t();
const heavy = what.startsWith('heavy:'); const size = what.replace('heavy:', '');
const config = heavy ? { ...JSON.parse(readFileSync(forced, 'utf8')).config, settType: size } : { settType: size };
const run = (s) => JSON.stringify(E.runGenerationRequest({ op: 'settlement', requestId: null, payload: { fullConfig: E.birthConfig(config), neighbour: null, seed: s, contentRuntime: { customContent: {}, contentProvenance: { scope: 'standalone', environment: E.VANILLA_CONTENT_ENVIRONMENT, bindingHash: null } } } }));
const out = run(seed); const a2 = t(); const p2 = all();
const more = []; for (let i = 0; i < 4; i += 1) { const b = t(); run(`${seed}-w${i}`); more.push(Math.round(t() - b)); }
console.log(JSON.stringify({ what, seed, load: Math.round(a1 - a0), first: Math.round(a2 - a1), sum: Math.round(a2 - a0), everyThread: Math.round(p2 - p0), next: more, kb: Math.round(out.length / 1024) }));
