// READER 128 DELTA: node sibkeys.mjs <line tree> <tip tree> — the print-time twin map's keys at two trees (the line and the tip), and which stress catalog field each key is.
const [A, B] = process.argv.slice(2);
const load = async (root) => import(`${root}/src/data/stressTypes.js`);
const a = await load(A); const b = await load(B);
const fieldOf = (m, text) => { for (const [k, v] of Object.entries(m.STRESS_TYPE_MAP)) for (const f of ['crisisHook', 'viabilityNote']) if (v[f] === text) return `${k}.${f}`; return '(not a catalog field)'; };
const ka = Object.keys(a.STRESS_TYPE_PRINT_SIBLINGS); const kb = new Set(Object.keys(b.STRESS_TYPE_PRINT_SIBLINGS));
console.log(JSON.stringify({ lineKeys: ka.length, tipKeys: kb.size }));
for (const k of ka) { const f = fieldOf(a, k); const tf = f !== '(not a catalog field)' ? (() => { const [t, fld] = f.split('.'); return b.STRESS_TYPE_MAP[t]?.[fld]; })() : null; console.log(`${kb.has(k) ? 'SAME KEY ' : 'REWORDED '}\t${f}\t${kb.has(k) ? k.slice(0, 120) : `the line: ${k}`}${kb.has(k) ? '' : `\n\t\t-> the tip: ${String(tf)}`}`); }
for (const k of kb) if (!ka.includes(k)) console.log(`NEW AT TIP\t${fieldOf(b, k)}\t${k.slice(0, 120)}`);
