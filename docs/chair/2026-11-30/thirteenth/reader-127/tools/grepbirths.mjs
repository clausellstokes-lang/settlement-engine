// node grepbirths.mjs <dir> <regex> [flags] : count towns and print sample matches (with 60 chars of context) in stamped births
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [D, RE, FL = 'g'] = process.argv.slice(2);
const re = new RegExp(RE, FL.includes('g') ? FL : FL + 'g');
let towns = 0; const samples = []; const counts = {};
for (const c of ['C', 'V']) for (const f of readdirSync(`${D}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const s = gunzipSync(readFileSync(`${D}/${c}/${f}`)).toString('utf8');
  let hit = false; let m; re.lastIndex = 0;
  while ((m = re.exec(s))) { hit = true; counts[m[0]] = (counts[m[0]] || 0) + 1; if (samples.length < 12) samples.push(`${c}/${f.slice(0, -8)}: …${s.slice(Math.max(0, m.index - 70), m.index + m[0].length + 50)}…`); }
  if (hit) towns++;
}
console.log('towns', towns, JSON.stringify(counts)); for (const x of samples) console.log(' ', x);
