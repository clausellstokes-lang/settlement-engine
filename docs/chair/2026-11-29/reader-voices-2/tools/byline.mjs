// node byline.mjs <plans bundle> <tree key> : every HOUSE line (institution and person cards) printed on C and V: the houses it
// prints on (the card's catalogue id, or its name where it has none), with counts. For reading a line against each house.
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
      if (c.kind !== 'institution' && c.kind !== 'person') continue;
      const q = plan.quotes.get(`${c.kind}:${c.id}`); if (!q || q.liar) continue;
      const house = c.catalogId || (c.house ? `"${c.house}"` : '(no house)');
      const key = `${q.lineId} | ${q.text}`;
      if (!by.has(key)) by.set(key, new Map());
      by.get(key).set(house, (by.get(key).get(house) || 0) + 1);
    }
  }
}
for (const [k, m] of [...by].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))) {
  const n = [...m.values()].reduce((a, b) => a + b, 0);
  console.log(`${String(n).padStart(4)}  ${k}\n        ${[...m].sort((a, b) => b[1] - a[1]).map(([h, c]) => `${h}${c > 1 ? `×${c}` : ''}`).join(', ')}`);
}
process.exit(0);
