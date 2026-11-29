// node replan2.mjs <plans.<sha>.bundle> <fromTree> <toTree> : two trees' plans over every saved record of C and V; what moves.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, A, B] = process.argv.slice(2);
const E = await import(BUNDLE);
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const t = { towns: 0, moved: 0, quotes: 0, appeared: 0, gone: 0, speaker: 0, line: 0, words: 0, speakers: 0 }; const list = []; const byPool = {};
  const tot = { quotes: 0, noLine: 0, noSpeaker: 0, floor: 0, liar: 0, later: 0, laterUnspentAtDraw: 0, laterUnspentCouldAtDraw: 0, tabsRepeat: 0 };
  for (const seed of seeds) {
    const json = gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8');
    const a = E.compactPlan(E.TREES[A].VP.voicePlanOf(JSON.parse(json), { audience: 'owner' }));
    const s = JSON.parse(json); const pb = E.TREES[B].VP.voicePlanOf(s, { audience: 'owner' }); const b = E.compactPlan(pb);
    const m = E.measure(E.TREES[B], s, pb); for (const k of Object.keys(tot)) tot[k] += m[k];
    t.towns += 1; let any = 0;
    const qa = new Map(a.quotes.map((q) => [q.k, q])); const qb = new Map(b.quotes.map((q) => [q.k, q]));
    for (const k of new Set([...qa.keys(), ...qb.keys()])) {
      const x = qa.get(k); const y = qb.get(k);
      if (x && y && x.sp === y.sp && x.line === y.line && x.text === y.text) continue;
      any += 1; t.quotes += 1;
      if (!x) t.appeared += 1; else if (!y) t.gone += 1; else if (x.sp !== y.sp) t.speaker += 1; else if (x.line !== y.line) t.line += 1; else t.words += 1;
      const card = pb.cards.find((c) => `${c.kind}:${c.id}` === k); const pool = card ? card.pools.join('+') : '?'; byPool[pool] = (byPool[pool] || 0) + 1;
      list.push(`${seed} ${k} [${pool}] | ${x ? `"${x.text}" — ${x.name}` : '(silent)'} => ${y ? `"${y.text}" — ${y.name}` : '(silent)'}`);
    }
    for (const k of new Set([...Object.keys(a.speakers), ...Object.keys(b.speakers)])) if (a.speakers[k] !== b.speakers[k]) t.speakers += 1;
    if (any) t.moved += 1;
  }
  console.log(`${corpus} ${A} -> ${B}:`, JSON.stringify(t)); console.log('   at', B, JSON.stringify(tot)); console.log('   by pool:', JSON.stringify(byPool));
  for (const l of list.slice(0, Number(process.env.SHOW || 12))) console.log('   ', l.slice(0, 300));
}
process.exit(0);
