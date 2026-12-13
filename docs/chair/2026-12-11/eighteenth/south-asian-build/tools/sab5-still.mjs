// sab5-still.mjs (SOUTH ASIAN BUILD 5; a measure): every printed line holding a word of a family, by culture, distinct
// lines (digits masked) with towns and views.  node sab5-still.mjs <out> <church|druid> [cultures,comma] [--n=N]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const FAM = {
  druid: /\b(druid(s|ic)?|archdruid|grove-warden)\b/i,
  church: /\b(church(es)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|abbots?|abbess(es)?|bishops?|tithes?|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|clergy|clergyman|vicar|deacon|dean|monaster(y|ies)|monks?|nuns?|heres(y|ies)|heretics?)\b/i,
};
const [dir, fam, cs, ...fl] = process.argv.slice(2);
const N = Number((fl.find((f) => f.startsWith('--n=')) || '--n=60').split('=')[1]);
const want = cs ? cs.split(',') : null; const re = FAM[fam];
const m = new Map(); const per = new Map();
for (const f of readdirSync(join(dir, 'rows')).filter((x) => x.endsWith('.json'))) {
  const t = JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8')); if (want && !want.includes(t.culture)) continue;
  const p = per.get(t.culture) || { births: 0, towns: 0, lines: 0 }; per.set(t.culture, p); p.births++; let h = 0;
  for (const [v, ls] of Object.entries(t.views || {})) for (const l of ls || []) if (typeof l === 'string' && re.test(l)) {
    h++; p.lines++; const k = l.replace(/\d+/g, '#').slice(0, 180); const e = m.get(k) || { towns: new Set(), lines: 0, views: new Set(), cs: new Set() }; m.set(k, e); e.towns.add(f); e.lines++; e.views.add(v.split('/')[0] + '/' + (v.split('/')[1] || '').slice(0, 20)); e.cs.add(t.culture);
  }
  if (h) p.towns++;
}
for (const [c, p] of per) console.log(`${c}: ${p.births} births; ${p.towns} towns, ${p.lines} lines hold a ${fam} word`);
for (const [k, e] of [...m].sort((a, b) => b[1].towns.size - a[1].towns.size).slice(0, N)) console.log(`${e.towns.size}t ${e.lines}l [${[...e.cs].join(',')}] [${[...e.views].slice(0, 3).join(';')}] ${k}`);
