// node mut-compare.mjs <plans.mut.bundle> <mutant tree key> [ruin] : the plan of the mutated tree against d9fcec972's on C and V
// (my saved records); with `ruin`, each record first has the house of its first quoted institution card marked ruined
// (`_worldPulseInactive: true, status: 'ruined'`) AND, for the liar, the house of every tie-holder in turn is left as it is.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY, MODE = ''] = process.argv.slice(2);
const E = await import(BUNDLE);
const A = E.TREES[process.env.RV2_BASE || 'd9fcec972']; const B = E.TREES[KEY]; if (!B) throw new Error(`no ${KEY} in ${Object.keys(E.TREES)}`);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const res = { towns: 0, townsMoved: 0, quotesA: 0, quotesB: 0, speakerMoved: 0, lineMovedSameSpeaker: 0, gained: 0, lost: 0, liarA: 0, liarB: 0, outcomeMoved: 0, ex: [] };
  for (const seed of seeds) {
    let s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    if (MODE === 'ruin-liar') {
      // ruin the house of the person the UNMUTATED plan makes its liar (so the rule "a ruined house tells no lie" is asked)
      const p0 = A.VP.voicePlanOf(s, { audience: 'owner' });
      const lq = [...p0.quotes.entries()].find(([, q]) => q.liar);
      if (!lq) continue;
      const card = p0.cards.find((c) => `${c.kind}:${c.id}` === lq[0]);
      s = { ...s, institutions: s.institutions.map((i) => (i && i.name === card.house ? { ...i, _worldPulseInactive: true, status: 'ruined' } : i)) };
      s.__ruined = card.house;
    }
    if (MODE === 'ruin-person') {
      // ruin the house of every person the UNMUTATED plan quotes on their own person card (V-7 (10): "its people's own cards fall silent")
      const p0 = A.VP.voicePlanOf(s, { audience: 'owner' });
      const houses = new Set(p0.cards.filter((c) => c.kind === 'person' && p0.quotes.has(`person:${c.id}`) && c.house).map((c) => c.house));
      if (!houses.size) continue;
      s = { ...s, institutions: s.institutions.map((i) => (i && houses.has(i.name) ? { ...i, _worldPulseInactive: true, status: 'ruined' } : i)) };
      s.__ruinedSet = houses;
    }
    const pa = A.VP.voicePlanOf(s, { audience: 'owner' }); const pb = B.VP.voicePlanOf(s, { audience: 'owner' });
    if (s.__ruinedSet) {
      res.ruinedHouses = (res.ruinedHouses || 0) + s.__ruinedSet.size;
      for (const [nm, pl] of [['A', pa], ['B', pb]]) for (const c of pl.cards) {
        if (c.kind !== 'person') continue;
        const npc = (s.npcs || []).find((n) => String(n.id) === String(c.npc?.id));
        const hs = c.house || null;
        const q = pl.quotes.get(`person:${c.id}`);
        if (q && [...s.__ruinedSet].some((h) => (npc && JSON.stringify(npc).includes(JSON.stringify(h))))) { res[`personQuotesOfRuined${nm}`] = (res[`personQuotesOfRuined${nm}`] || 0) + 1; if (nm === 'B' && (res.exB ||= []).length < 5) res.exB.push(`${corpus} ${seed} person:${c.id} [${c.pools}] "${q.text}" — ${q.speaker.name} (${q.lineId}); card house ${hs}; silent ${c.silent}`); }
      }
    }
    res.towns += 1; res.quotesA += pa.quotes.size; res.quotesB += pb.quotes.size;
    const la = [...pa.quotes.values()].find((q) => q.liar); const lb = [...pb.quotes.values()].find((q) => q.liar);
    if (la) res.liarA += 1; if (lb) res.liarB += 1;
    let moved = 0;
    for (const k of new Set([...pa.quotes.keys(), ...pb.quotes.keys()])) {
      const a = pa.quotes.get(k); const b = pb.quotes.get(k);
      if (a && !b) { res.lost += 1; moved += 1; } else if (!a && b) { res.gained += 1; moved += 1; }
      else if (a.speaker.id !== b.speaker.id) { res.speakerMoved += 1; moved += 1; }
      else if (a.lineId !== b.lineId || a.text !== b.text) { res.lineMovedSameSpeaker += 1; moved += 1; }
      if ((!a || !b || a.speaker.id !== b.speaker.id || a.text !== b.text) && res.ex.length < 6) res.ex.push(`${corpus} ${seed} ${k}: ${a ? `"${a.text}" — ${a.speaker.name}${a.liar ? ' [LIAR]' : ''}` : '(none)'}  =>  ${b ? `"${b.text}" — ${b.speaker.name}${b.liar ? ' [LIAR]' : ''}` : '(none)'}${s.__ruined ? `  (ruined: ${s.__ruined})` : ''}`);
    }
    for (const [k, o] of pa.outcome) if (pb.outcome.get(k) !== o) res.outcomeMoved += 1;
    if (moved) res.townsMoved += 1;
  }
  const { ex, ...head } = res;
  console.log(corpus, KEY, MODE, JSON.stringify(head));
  for (const e of ex) console.log('    ', e.slice(0, 330));
}
process.exit(0);
