// node splitseat2.mjs <plans bundle> <tree key> <out.json> : on C and V at one commit's source, the towns whose ruling power holds
// the seat OF another named power: the seat's OWN card (the card labelled with the plan's seatName), its state, its quote, its signer.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY, OUT] = process.argv.slice(2);
const E = await import(BUNDLE);
const T = E.TREES[KEY]; if (!T) throw new Error(`no tree ${KEY}`);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
// MY READING of the pool's 32 versions on a card of the body that GOVERNS: F = false of the town there; O = odd; - = can stand
const READ = {
  '1.W': 'F', '1.T': 'F', '1.C': 'F', '1.D': 'F',
  '2.W': 'O', '2.T': 'O', '2.C': 'O', '2.D': 'O',
  '3.W': 'F', '3.T': 'F', '3.C': 'F', '3.D': 'F',
  '4.W': '-', '4.T': 'O', '4.C': '-', '4.D': 'O',
  '5.W': '-', '5.T': '-', '5.C': 'F', '5.D': 'O',
  '6.W': '-', '6.T': 'F', '6.C': 'F', '6.D': 'F',
  '7.W': '-', '7.T': '-', '7.C': '-', '7.D': '-',
  '8.W': '-', '8.T': 'F', '8.C': 'F', '8.D': 'F',
};
const out = { tree: KEY };
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const res = { towns: 0, split: 0, seatCardStates: {}, seatCardQuoted: 0, read: { F: 0, O: 0, '-': 0 }, signerOfSeat: 0, signerFirstOfSeat: 0, byLine: {}, list: [] };
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    const ctx = plan.cards.context || {};
    res.towns += 1;
    const rulerCard = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
    const seatCard = plan.cards.find((c) => c.kind === 'power' && c.label === ctx.seatName);
    if (!ctx.seatName || (rulerCard && rulerCard.label === ctx.seatName)) continue;
    res.split += 1;
    if (!seatCard) { res.seatCardStates.none = (res.seatCardStates.none || 0) + 1; continue; }
    res.seatCardStates[seatCard.state] = (res.seatCardStates[seatCard.state] || 0) + 1;
    const q = plan.quotes.get(`power:${seatCard.id}`);
    if (!q) continue;
    res.seatCardQuoted += 1;
    const tm = Object.entries(T.SAID['power.lesser-standing'].find((l) => l.id === q.lineId)?.versions || {}).find(([, v]) => v.text === q.text)?.[0] || '?';
    const code = `${q.lineId.split('.').pop()}.${tm[0].toUpperCase()}`;
    const verdict = READ[code] || '?';
    res.read[verdict] = (res.read[verdict] || 0) + 1;
    const of = ctx.seatMembers.has(q.speaker.id);
    if (of) res.signerOfSeat += 1;
    const npc = (s.npcs || []).find((n) => str(n.id) === q.speaker.id) || {};
    const rank = (npc.memberships || []).map((m) => (typeof m === 'string' ? null : (str(m.faction || m.name) === ctx.seatName ? m.rank ?? m.order ?? null : null))).find((x) => x != null);
    const first = seatCard.tiers[0][0] && str(seatCard.tiers[0][0].id) === q.speaker.id;
    if (first) res.signerFirstOfSeat += 1;
    res.byLine[`${code} ${verdict} "${q.text}"`] = (res.byLine[`${code} ${verdict} "${q.text}"`] || 0) + 1;
    res.list.push({ seed, town: s.name, tier: s.tier, seat: ctx.seatName, ruler: rulerCard ? `${rulerCard.label} [${rulerCard.state}]` : null, text: q.text, by: q.speaker, ofSeat: of, first, code, verdict, role: npc.role || null });
  }
  out[corpus] = res;
  const { list, ...head } = res;
  console.log(corpus, KEY, JSON.stringify(head));
}
writeFileSync(OUT, JSON.stringify(out, null, 1));
process.exit(0);
