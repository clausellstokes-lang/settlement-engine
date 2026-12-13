// sab5-kinds.mjs (SOUTH ASIAN BUILD 5; a measure): the lines of one culture that still hold a church word, sorted by
// kind: clergy alone (stands), the head monk and the monastery's family (stand / names), the heresy family (no ruling),
// and the rest (each named). node sab5-kinds.mjs <out> <culture> [--n=N]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, culture, ...fl] = process.argv.slice(2); const N = Number((fl.find((f) => f.startsWith('--n=')) || '--n=30').split('=')[1]);
const CH = /\b(church(es)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|abbots?|abbess(es)?|bishops?|tithes?|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid|clergy|monks?|nuns?|monaster(y|ies)|heres(y|ies)|heretics?|dean|vicar|deacon|sexton)\b/gi;
const kindOf = (ws) => { const s = new Set(ws.map((w) => w.toLowerCase())); const rest = [...s].filter((w) => !/^(clergy)$/.test(w)); if (!rest.length) return 'clergy alone'; if (rest.every((w) => /^(monks?|nuns?|monaster(y|ies))$/.test(w))) return 'monastery family'; if (rest.every((w) => /^(heres(y|ies)|heretics?|monks?|nuns?|monaster(y|ies)|clergy)$/.test(w))) return 'heresy family'; return 'other'; };
const by = new Map(); const lines = new Map();
for (const f of readdirSync(join(dir, 'rows')).filter((x) => x.endsWith('.json'))) {
  const t = JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8')); if (t.culture !== culture) continue;
  for (const [v, ls] of Object.entries(t.views || {})) for (const l of ls || []) { if (typeof l !== 'string') continue; const ws = l.match(CH); if (!ws) continue;
    const k = kindOf(ws); const e = by.get(k) || { towns: new Set(), lines: 0 }; by.set(k, e); e.towns.add(f); e.lines++;
    if (k === 'other') { const key = l.replace(/\d+/g, '#').slice(0, 170); const x = lines.get(key) || { towns: new Set(), n: 0, v: new Set(), ws: new Set() }; lines.set(key, x); x.towns.add(f); x.n++; x.v.add(v.split('/')[0] + '/' + (v.split('/')[1] || '').slice(0, 16)); ws.forEach((w) => x.ws.add(w.toLowerCase())); } }
}
for (const [k, e] of by) console.log(`${k}: ${e.lines} lines in ${e.towns.size} towns`);
for (const [k, x] of [...lines].sort((a, b) => b[1].towns.size - a[1].towns.size).slice(0, N)) console.log(`${x.towns.size}t ${x.n}l {${[...x.ws].join(',')}} [${[...x.v].slice(0, 2).join(';')}] ${k}`);
