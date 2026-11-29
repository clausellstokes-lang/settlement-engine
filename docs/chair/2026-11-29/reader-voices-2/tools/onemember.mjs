// node onemember.mjs <plans bundle> <tree key> : the quotes on the card of a power the page prints with ONE member (or none)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY] = process.argv.slice(2);
const E = await import(BUNDLE); const T = E.TREES[KEY];
const str = (v) => (typeof v === 'string' ? v.trim() : '');
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const res = { powerCards: 0, quoted: 0, oneMemberCards: 0, oneMemberQuoted: 0, by: {} };
  const ex = {};
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    for (const c of plan.cards) {
      if (c.kind !== 'power' || c.silent) continue;
      res.powerCards += 1;
      if (!/^lesser-/.test(c.state)) continue; // the lesser states' tiers are [members, others]: the card's own count
      const members = c.tiers[0];
      const q = plan.quotes.get(`power:${c.id}`);
      if (q) res.quoted += 1;
      if (members.length > 1) continue;
      res.oneMemberCards += 1;
      if (!q) continue;
      res.oneMemberQuoted += 1;
      const k = `${c.state} | ${q.lineId.replace('SAID.power.', '')} "${q.text}"`;
      res.by[k] = (res.by[k] || 0) + 1; ex[k] ||= `${seed} ${c.label} (${members.length})`;
    }
  }
  console.log(corpus, KEY, JSON.stringify({ ...res, by: undefined }));
  for (const [k, n] of Object.entries(res.by).sort((a, b) => b[1] - a[1])) console.log(`   ${String(n).padStart(3)}  ${k}   e.g. ${ex[k]}`);
}
process.exit(0);
