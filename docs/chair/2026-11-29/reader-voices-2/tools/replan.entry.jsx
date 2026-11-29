// READER VOICES 2 scratch: two trees' plans over the SAVED records (a JSON round trip plans the same: 900 | 900 at the tip).
import * as VA from 'TREE:f29c9bb6b/src/domain/voices/voicePlan.js';
import * as VB from 'TREE:d9fcec972/src/domain/voices/voicePlan.js';
import * as CB from 'TREE:d9fcec972/src/domain/voices/cardsOf.js';
import * as CWB from 'TREE:d9fcec972/src/domain/voices/cardWords.js';
import * as FVB from 'TREE:d9fcec972/src/domain/facts/factVocabulary.js';
import { factsOf as factsOfB } from 'TREE:d9fcec972/src/domain/facts/factsOf.js';
import { SAID_LINES as SAIDB } from 'TREE:d9fcec972/src/data/voices/saidLines.js';
import { compactPlan, measure } from './plans.lib.jsx';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
export function run(corpus) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const t = { towns: 0, moved: 0, quotes: 0, speakers: 0, appeared: 0, gone: 0, speaker: 0, line: 0, words: 0, list: [] };
  const M = { VP: VB, CO: CB, CW: CWB, FV: FVB, factsOf: factsOfB, SAID: SAIDB };
  const tot = { quotes: 0, noLine: 0, noSpeaker: 0, floor: 0, liar: 0, later: 0, laterUnspentAtDraw: 0, laterUnspentCouldAtDraw: 0, tabsRepeat: 0 };
  for (const seed of seeds) {
    const json = gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8');
    const a = compactPlan(VA.voicePlanOf(JSON.parse(json), { audience: 'owner' }));
    const s = JSON.parse(json); const pb = VB.voicePlanOf(s, { audience: 'owner' }); const b = compactPlan(pb);
    const m = measure(M, s, pb); for (const k of Object.keys(tot)) tot[k] += m[k];
    t.towns += 1;
    const qa = new Map(a.quotes.map((q) => [q.k, q])); const qb = new Map(b.quotes.map((q) => [q.k, q]));
    let any = 0;
    for (const k of new Set([...qa.keys(), ...qb.keys()])) {
      const x = qa.get(k); const y = qb.get(k);
      if (x && y && x.sp === y.sp && x.line === y.line && x.text === y.text) continue;
      any += 1; t.quotes += 1;
      if (!x) t.appeared += 1; else if (!y) t.gone += 1; else if (x.sp !== y.sp) t.speaker += 1; else if (x.line !== y.line) t.line += 1; else t.words += 1;
      t.list.push({ seed, k, was: x ? `"${x.text}" — ${x.name} (${x.temper})` : '(silent)', now: y ? `"${y.text}" — ${y.name} (${y.temper})` : '(silent)' });
    }
    for (const k of new Set([...Object.keys(a.speakers), ...Object.keys(b.speakers)])) if (a.speakers[k] !== b.speakers[k]) t.speakers += 1;
    if (any) t.moved += 1;
  }
  return { t, tot };
}
