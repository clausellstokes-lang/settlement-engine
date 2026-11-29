// node splitseat3.mjs <plans bundle> <tree key> : V-4 (B) on the RULER's card of a town whose ruling power holds the seat of another
// named power: the quotes on the card that carries the seat-* state, by the line's speaker rule, the signer of the SEAT or not.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY] = process.argv.slice(2);
const E = await import(BUNDLE);
const T = E.TREES[KEY];
const str = (v) => (typeof v === 'string' ? v.trim() : '');
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const res = { splitRulerQuoted: 0, bySpeakerRule: {}, dependsBySeatMember: 0, dependsBySeatMemberLines: {}, sameSeatDependsBySeatMember: 0, sameSeatQuoted: 0, ex: [] };
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    const ctx = plan.cards.context || {};
    const rulerCard = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
    if (!rulerCard) continue;
    const q = plan.quotes.get(`power:${rulerCard.id}`);
    if (!q) continue;
    const line = (T.SAID[rulerCard.pools[0]] || []).find((l) => l.id === q.lineId);
    const rule = (line?.speaker || []).join('+');
    const ofSeat = ctx.seatMembers.has(q.speaker.id);
    const split = rulerCard.label !== ctx.seatName;
    if (!split) { res.sameSeatQuoted += 1; if (rule === 'depends' && ofSeat) res.sameSeatDependsBySeatMember += 1; continue; }
    res.splitRulerQuoted += 1;
    const key = `${rule} ${ofSeat ? 'by one OF THE SEAT' : 'by one not of the seat'}`;
    res.bySpeakerRule[key] = (res.bySpeakerRule[key] || 0) + 1;
    if (rule === 'depends' && ofSeat) {
      res.dependsBySeatMember += 1;
      res.dependsBySeatMemberLines[`${q.lineId} "${q.text}"`] = (res.dependsBySeatMemberLines[`${q.lineId} "${q.text}"`] || 0) + 1;
      const npc = (s.npcs || []).find((n) => str(n.id) === q.speaker.id) || {};
      if (res.ex.length < 14) res.ex.push(`${corpus} ${seed} ${s.name}: seat ${ctx.seatName}; card ${rulerCard.label} [${rulerCard.state}] "${q.text}" — ${q.speaker.name}, ${q.speaker.role} (${(npc.memberships || []).map((m) => (typeof m === 'string' ? m : `${m.faction || m.name}#${m.rank ?? ''}`)).join(', ')}; title ${npc.role || '-'})`);
    }
  }
  const { ex, ...head } = res;
  console.log(corpus, KEY, JSON.stringify(head, null, 1));
  for (const e of ex) console.log('   ', e);
}
process.exit(0);
