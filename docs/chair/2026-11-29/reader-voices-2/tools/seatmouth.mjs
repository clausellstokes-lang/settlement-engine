// node seatmouth.mjs <plans bundle> <tree key> [out.json] : EVERY card that takes a seat state (after V-9 (10) a split seat
// has two: the governing BODY's row and the ruling FACTION's row), on all 1,800 towns:
//   (1) the page's own risk word (the stamped record's successionRisk glance) against the card's state, cards and quotes;
//   (2) on "Holding" pages, the seat-contested quotes by MY reading of the version (X = a contest under way; HARD = sides, a
//       losing side, a fight, "this goes on"; the classes of holding.mjs), and those beside a page sentence that says outright
//       that nobody has moved;
//   (3) who signs: of this card's row, of the seat's OTHER row, of neither; and the versions whose WORDS set the speaker
//       outside those who rule (OUT, my reading, listed below; STRICT = the speaker says "we/us" of the ruled).
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY, OUT] = process.argv.slice(2);
const E = await import(BUNDLE); const T = E.TREES[KEY]; if (!T) throw new Error(`no tree ${KEY}`);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const of = (npc, power) => (npc.memberships || []).some((m) => str(m && (m.power || m.faction || m.name)) === power);
const rankOf = (npc, power) => { const m = (npc.memberships || []).find((x) => str(x && x.power) === power); return m ? (Number.isInteger(m.rank) ? `rank ${m.rank}` : 'unranked') : 'none'; };
const find = (o, key, out = []) => { if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { if (k === key) out.push(v); find(v, key, out); } } return out; };
const X = new Set(['1.T', '3.W', '3.T', '3.C', '3.D', '4.T', '4.C', '4.D', '5.W', '5.T', '5.C', '5.D', '6.W', '6.T', '6.C', '6.D', '7.W', '7.T', '7.C', '7.D', '8.W', '8.T', '8.D']);
const HARD = new Set(['1.T', '3.C', '3.D', '5.W', '5.T', '5.C', '5.D', '6.W', '6.T', '6.C', '6.D', '8.W']);
// MY READING: the words speak of those who rule as "they / them / the people in charge / the seat by name" from the side of the ruled
const OUTW = {
  'seat-secure': ['8.W', '8.T', '8.C'],
  'seat-contested': ['1.T', '3.W', '4.T', '6.D'],
  'seat-doubted': ['1.W', '1.T', '1.D', '2.W', '3.T', '3.C', '3.D', '4.W', '4.T', '4.C', '4.D', '5.W'],
  'seat-captured': ['1.C', '2.W', '2.C', '3.W', '5.C'],
};
const STRICT = { 'seat-contested': ['6.D'], 'seat-doubted': ['1.T', '1.D', '3.T'] }; // "we / us" of the ruled
const all = [];
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const tab = {}; const res = { towns: 0, splitTowns: 0, seatCards: 0, seatCardsQuoted: 0, holdingContestedCards: 0, holdingContestedQuoted: 0, X: 0, HARD: 0, explicitPage: 0, explicitPageX: 0, explicitPageHARD: 0 };
  const sign = {}; const out = { otherRowOutsiderRule: 0, otherRowRanked: 0, otherRowFirst: 0, otherRowOUT: 0, otherRowOUTranked: 0, otherRowSTRICT: 0, namedRowSignsItsOwnName: 0, byCard: {}, byVersion: {}, rank: {}, rankAll: {} };
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    const ctx = plan.cards.context || {};
    const sr = find(s.publicProse, 'successionRisk')[0] || {};
    const glance = sr.glance || '(none)';
    const npcs = new Map((s.npcs || []).map((n) => [str(n.id), n]));
    const seatCards = plan.cards.filter((c) => c.kind === 'power' && /^seat-/.test(c.state));
    const names = ctx.seatNames ? [...ctx.seatNames] : [...new Set([ctx.seatName, ...seatCards.map((c) => c.label)].filter(Boolean))]; // before V-9 (10) the context holds the body's name only
    const body = ctx.seatName; const split = names.length === 2;
    res.towns += 1; if (split) res.splitTowns += 1;
    for (const c of seatCards) {
      const k = `power:${c.id}`; const q = plan.quotes.get(k);
      const row = !split ? 'sole' : c.label === body ? 'body' : 'faction';
      const key = `${glance} | ${c.state}`;
      tab[key] = tab[key] || { cards: 0, quoted: 0 }; tab[key].cards += 1; if (q) tab[key].quoted += 1;
      res.seatCards += 1; if (!q) { if (glance === 'Holding' && c.state === 'seat-contested') res.holdingContestedCards += 1; continue; }
      res.seatCardsQuoted += 1;
      const line = (T.SAID[c.pools[0]] || []).find((l) => l.id === q.lineId);
      const temper = line ? (Object.entries(line.versions).find(([, v]) => v.text.replace('{seat}', '').slice(0, 28) === q.text.slice(0, 28)) || ['?'])[0] : '?';
      const code = `${q.lineId.split('.').pop()}.${temper[0].toUpperCase()}`;
      const rule = (line?.speaker || []).join('+');
      const npc = npcs.get(q.speaker.id) || {};
      const other = names.find((n) => n !== c.label);
      const ofThis = of(npc, c.label); const ofOther = !!other && of(npc, other);
      const signer = ofThis && ofOther ? 'of both rows' : ofThis ? 'of this row' : ofOther ? 'of the OTHER row' : 'of neither';
      const sk = `${row} card | rule ${rule} | signer ${signer}`; sign[sk] = (sign[sk] || 0) + 1;
      const rec = { corpus, seed, town: s.name, glance, page: sr.sentence, row, card: c.label, other: other || null, state: c.state, version: code, rule, quote: q.text, by: `${q.speaker.name}, ${q.speaker.role}`, signer, signerRank: ofOther ? rankOf(npc, other) : ofThis ? rankOf(npc, c.label) : 'none' };
      if (glance === 'Holding' && c.state === 'seat-contested') {
        res.holdingContestedCards += 1; res.holdingContestedQuoted += 1;
        const explicit = /has moved against|would be contested; none does/.test(sr.sentence || '');
        rec.underWay = X.has(code); rec.sidesOrFight = HARD.has(code); rec.pageSaysNoneMoves = explicit;
        if (X.has(code)) res.X += 1; if (HARD.has(code)) res.HARD += 1;
        if (explicit) { res.explicitPage += 1; if (X.has(code)) res.explicitPageX += 1; if (HARD.has(code)) res.explicitPageHARD += 1; }
      }
      if (ofOther && !ofThis && /not-member|depends|not-seat/.test(rule)) {
        out.otherRowOutsiderRule += 1; out.rankAll[rec.signerRank] = (out.rankAll[rec.signerRank] || 0) + 1;
        if (/^rank/.test(rec.signerRank)) out.otherRowRanked += 1; if (rec.signerRank === 'rank 1') out.otherRowFirst += 1;
        const isOut = (OUTW[c.state] || []).includes(code); const isStrict = (STRICT[c.state] || []).includes(code);
        // a line that NAMES the seat (the slot `seat` prints the body's name), signed by a member of that very row
        const namesOwn = /\{seat\}/.test(line?.versions?.[temper]?.text || '') && of(npc, body);
        rec.otherRow = true; rec.outWords = isOut; rec.strict = isStrict; rec.namesOwnRow = namesOwn;
        if (isOut && /^rank/.test(rec.signerRank)) out.otherRowOUTranked += 1;
        if (isOut) { out.otherRowOUT += 1; out.byCard[`${row} card`] = (out.byCard[`${row} card`] || 0) + 1; const vk = `${c.state} ${code} "${line.versions[temper].text}"`; out.byVersion[vk] = (out.byVersion[vk] || 0) + 1; out.rank[rec.signerRank] = (out.rank[rec.signerRank] || 0) + 1; }
        if (isStrict) out.otherRowSTRICT += 1;
        if (namesOwn) out.namedRowSignsItsOwnName += 1;
      }
      all.push(rec);
    }
  }
  console.log(`\n${corpus} ${KEY}`, JSON.stringify(res));
  console.log('   glance | state: cards (quoted):', Object.entries(tab).sort().map(([k, v]) => `${k}: ${v.cards} (${v.quoted})`).join('; '));
  console.log('   who signs, by the card\'s row and the line\'s rule:');
  for (const [k, n] of Object.entries(sign).sort()) console.log(`     ${String(n).padStart(5)}  ${k}`);
  console.log('   an outsider\'s rule signed by a member of the seat\'s OTHER row:', JSON.stringify({ ...out, byVersion: undefined }));
  for (const [k, n] of Object.entries(out.byVersion).sort((a, b) => b[1] - a[1])) console.log(`     ${String(n).padStart(4)}  ${k}`);
}
if (OUT) writeFileSync(OUT, JSON.stringify(all, null, 0).replace(/\},\{"corpus"/g, '},\n{"corpus"'));
process.exit(0);
