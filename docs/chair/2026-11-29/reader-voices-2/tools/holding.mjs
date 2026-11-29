// node holding.mjs <plans bundle> <tree key> : the page's own word for the seat's risk (the stamped record's
// publicProse ... successionRisk: its glance and its sentence) against the plan's seat state and the quote on the seat's card.
// X = my reading: the version says a contest for the seat is UNDER WAY (sides, a losing side, a fight, "this goes on");
// S = it says only that rivals exist or wait.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY, OUT] = process.argv.slice(2);
const ALL = [];
const E = await import(BUNDLE); const T = E.TREES[KEY];
const X = new Set(['1.T', '3.W', '3.T', '3.C', '3.D', '4.T', '4.C', '4.D', '5.W', '5.T', '5.C', '5.D', '6.W', '6.T', '6.C', '6.D', '7.W', '7.T', '7.C', '7.D', '8.W', '8.T', '8.D']);
const HARD = new Set(['1.T', '3.C', '3.D', '5.W', '5.T', '5.C', '5.D', '6.W', '6.T', '6.C', '6.D', '8.W']); // sides, a losing side, a fight, "goes on"
const find = (o, key, out = []) => { if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { if (k === key) out.push(v); find(v, key, out); } } return out; };
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const tab = {}; const sent = {}; const res = { holdingSeatContestedQuoted: 0, X: 0, HARD: 0, S: 0, explicitPage: 0, explicitPageX: 0, explicitPageHARD: 0 }; const ex = [];
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const sr = find(s.publicProse, 'successionRisk')[0] || {};
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    const seat = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
    const q = seat && plan.quotes.get(`power:${seat.id}`);
    const key = `${sr.glance || '(none)'} | ${seat ? seat.state : 'no seat card'}`;
    tab[key] = tab[key] || { towns: 0, quoted: 0 }; tab[key].towns += 1; if (q) tab[key].quoted += 1;
    if (!(q && seat.state === 'seat-contested' && sr.glance === 'Holding')) continue;
    res.holdingSeatContestedQuoted += 1;
    const temper = Object.entries(T.SAID['power.seat-contested'].find((l) => l.id === q.lineId).versions).find(([, v]) => v.text.replace('{seat}', '').slice(0, 30) === q.text.slice(0, 30))?.[0] || '?';
    const code = `${q.lineId.split('.').pop()}.${temper[0].toUpperCase()}`;
    const explicit = /has moved against|would be contested; none does/.test(sr.sentence || '');
    const variant = /has moved against/.test(sr.sentence) ? 'Nobody has moved against' : /none does/.test(sr.sentence) ? 'would be contested; none does' : /would take the hall if they could/.test(sr.sentence) ? 'would take the hall if they could; for now they cannot' : /has to watch them/.test(sr.sentence) ? 'outweighs everyone; has to watch them' : /no rival yet outweighs/.test(sr.sentence) ? 'holds because no rival yet outweighs' : /more than one name/.test(sr.sentence) ? 'more than one name spoken' : 'other';
    sent[variant] = (sent[variant] || 0) + 1;
    ALL.push({ corpus, seed, town: s.name, glance: sr.glance, page: sr.sentence, card: seat.label, quote: q.text, by: `${q.speaker.name}, ${q.speaker.role}`, version: code, underWay: X.has(code), sidesOrFight: HARD.has(code), pageSaysNoneMoves: explicit });
    if (X.has(code)) res.X += 1; else res.S += 1;
    if (HARD.has(code)) res.HARD += 1;
    if (explicit) { res.explicitPage += 1; if (X.has(code)) res.explicitPageX += 1; if (HARD.has(code)) { res.explicitPageHARD += 1; if (ex.length < 10) ex.push(`${corpus} ${seed} ${s.name}: PAGE "${sr.sentence}" | CARD ${seat.label}: "${q.text}" — ${q.speaker.name}, ${q.speaker.role}`); } }
  }
  console.log(corpus, KEY, JSON.stringify(res));
  console.log('   the page\'s glance | the seat card\'s state: towns (quoted):', Object.entries(tab).sort().map(([k, v]) => `${k}: ${v.towns} (${v.quoted})`).join('; '));
  console.log('   the Holding sentence beside a quoted seat-contested card:', JSON.stringify(sent));
  for (const e of ex) console.log('     ', e.slice(0, 380));
}
if (OUT) { const { writeFileSync } = await import('node:fs'); writeFileSync(OUT, JSON.stringify(ALL, null, 0).replace(/\},\{/g, '},\n{')); }
process.exit(0);
