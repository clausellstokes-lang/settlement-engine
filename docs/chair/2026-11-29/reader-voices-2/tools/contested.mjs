// node contested.mjs <strata bundle> : the seat card's state against the page's own contenders: how many press the seat
// (the roster's "Contests the seat") and how many only could (bound to the ruler: "Could contest the seat"); what a seat
// card in the state `seat-contested` prints where NO power contests and one or more only could.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE);
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const tab = {}; const lines = {}; const ex = []; let quotedOnlyBound = 0; let contenderCardsBound = 0; let contenderCardsBoundQuoted = 0; const boundLines = {};
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = E.voicePlanOf(s, { audience: 'owner' });
    const strata = E.derivePowerStrata(s, { audience: 'owner' });
    const cont = strata.roster.filter((r) => r.powerRole === 'contender');
    const active = cont.filter((r) => !r.powerBound).length; const bound = cont.filter((r) => r.powerBound).length;
    const seat = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
    const key = `${seat ? seat.state : 'no seat card'} | pressing ${active > 0 ? '1+' : '0'} | could ${bound > 0 ? '1+' : '0'}`;
    tab[key] = (tab[key] || 0) + 1;
    for (const r of cont.filter((x) => x.powerBound)) { contenderCardsBound += 1; const c = plan.cards.find((y) => y.kind === 'power' && y.label === r.name); const q = c && plan.quotes.get(`power:${c.id}`); if (q) { contenderCardsBoundQuoted += 1; boundLines[q.text] = (boundLines[q.text] || 0) + 1; } }
    if (seat && seat.state === 'seat-contested' && active === 0) {
      const q = plan.quotes.get(`power:${seat.id}`);
      if (q) { quotedOnlyBound += 1; lines[q.text] = (lines[q.text] || 0) + 1; if (ex.length < 6) ex.push(`${corpus} ${seed} ${s.name}: ${seat.label} [seat-contested]; could contest: ${cont.map((r) => r.name).join(', ')}: "${q.text}" — ${q.speaker.name}`); }
    }
  }
  console.log(corpus, JSON.stringify(Object.entries(tab).sort()));
  console.log(`  seat-contested cards QUOTED where no power presses the seat and one or more only could: ${quotedOnlyBound}`);
  for (const [t, n] of Object.entries(lines).sort((a, b) => b[1] - a[1])) console.log(`     ${n}  "${t}"`);
  for (const e of ex) console.log('    ', e.slice(0, 300));
  console.log(`  "Could contest the seat" cards ${contenderCardsBound}, quoted ${contenderCardsBoundQuoted}`);
  for (const [t, n] of Object.entries(boundLines).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(`     ${n}  "${t}"`);
}
process.exit(0);
