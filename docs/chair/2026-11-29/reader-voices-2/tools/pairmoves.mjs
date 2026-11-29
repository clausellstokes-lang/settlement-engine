// node pairmoves.mjs <plans bundle> <from key> <to key> <out.json> : every card whose outcome, speaker or words differ between
// two trees, on all 1,800 saved records: kind, label, state and pools on each side, the outcome and the quote on each side.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, A, B, OUT] = process.argv.slice(2);
const E = await import(BUNDLE); const TA = E.TREES[A]; const TB = E.TREES[B]; if (!TA || !TB) throw new Error(`trees ${Object.keys(E.TREES)}`);
const all = [];
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const tally = {};
  for (const seed of seeds) {
    const json = gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8');
    const pa = TA.VP.voicePlanOf(JSON.parse(json), { audience: 'owner' }); const pb = TB.VP.voicePlanOf(JSON.parse(json), { audience: 'owner' });
    const ka = new Map(pa.cards.map((c) => [`${c.kind}:${c.id}`, c])); const kb = new Map(pb.cards.map((c) => [`${c.kind}:${c.id}`, c]));
    for (const k of new Set([...ka.keys(), ...kb.keys()])) {
      const ca = ka.get(k); const cb = kb.get(k);
      const oa = pa.outcome.get(k); const ob = pb.outcome.get(k); const qa = pa.quotes.get(k); const qb = pb.quotes.get(k);
      const same = oa === ob && (qa ? qa.text : null) === (qb ? qb.text : null) && (qa ? qa.speaker.id : null) === (qb ? qb.speaker.id : null);
      const stateMoved = (ca && ca.state) !== (cb && cb.state) || JSON.stringify(ca && ca.pools) !== JSON.stringify(cb && cb.pools);
      if (same && !stateMoved) continue;
      const kind = (ca || cb).kind;
      const how = !same ? (oa !== ob ? `outcome ${oa} -> ${ob}` : (qa.speaker.id !== qb.speaker.id ? 'speaker moved' : 'words moved, same speaker')) : 'state or pools moved, same print';
      const key = `${kind} | ${how}`; tally[key] = (tally[key] || 0) + 1;
      all.push({ corpus, seed, k, kind, label: (ca || cb).label, stateA: ca && ca.state, stateB: cb && cb.state, poolsA: ca && ca.pools, poolsB: cb && cb.pools, outcomeA: oa, outcomeB: ob,
        quoteA: qa ? `${qa.text} — ${qa.speaker.name}, ${qa.speaker.role}` : null, quoteB: qb ? `${qb.text} — ${qb.speaker.name}, ${qb.speaker.role}` : null, lineA: qa && qa.lineId, lineB: qb && qb.lineId,
        excludeA: ca && ca.exclude ? ca.exclude.size : null, excludeB: cb && cb.exclude ? cb.exclude.size : null, tiersA: ca && ca.tiers ? ca.tiers.map((t) => t.length) : null, tiersB: cb && cb.tiers ? cb.tiers.map((t) => t.length) : null });
    }
  }
  console.log(`\n${corpus} ${A} -> ${B}`);
  for (const [k, n] of Object.entries(tally).sort()) console.log(`   ${String(n).padStart(4)}  ${k}`);
}
writeFileSync(OUT, JSON.stringify(all, null, 0).replace(/\},\{"corpus"/g, '},\n{"corpus"'));
process.exit(0);
