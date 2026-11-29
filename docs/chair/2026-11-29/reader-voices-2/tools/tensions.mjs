// node tensions.mjs <plans bundle> <tree key> : every tension card id on C and V with its pool, how often it is quoted, the
// tension's own words on the record (what the History tab prints), and the lines printed on it with their counts.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY] = process.argv.slice(2);
const E = await import(BUNDLE); const T = E.TREES[KEY];
const by = new Map();
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    for (const c of plan.cards) {
      if (c.kind !== 'tension') continue;
      const key = `${c.id} [${c.pools.join('+')}]`;
      if (!by.has(key)) by.set(key, { cards: 0, quoted: 0, lines: new Map(), desc: new Set() });
      const b = by.get(key); b.cards += 1;
      const t = JSON.stringify(s).match(new RegExp(`"type":"${c.id}"[^}]{0,600}`));
      const q = plan.quotes.get(`tension:${c.id}`);
      if (q) { b.quoted += 1; b.lines.set(q.text, (b.lines.get(q.text) || 0) + 1); }
      if (b.desc.size < 2) { const hist = (s.history?.currentTensions || s.currentTensions || s.history?.tensions || []); const row = Array.isArray(hist) ? hist.find((x) => x && (x.type === c.id || x.id === c.id)) : null; if (row) b.desc.add(String(row.description || row.text || row.summary || '').slice(0, 260)); else if (t) b.desc.add(t[0].slice(0, 260)); }
    }
  }
}
for (const [k, b] of [...by].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`\n== ${k}: cards ${b.cards}, quoted ${b.quoted}`);
  for (const d of b.desc) console.log(`   PAGE: ${d}`);
  for (const [t, n] of [...b.lines].sort((a, b2) => b2[1] - a[1])) console.log(`   ${String(n).padStart(3)}  "${t}"`);
}
process.exit(0);
