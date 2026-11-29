// node splitseat4.mjs <plans bundle> <tree key> <out.json> : V-9 (10) READ. On the towns whose ruling power holds the seat of
// ANOTHER named power: the two cards (the governing BODY's, named by `seatOf`; the FACTION's, the ruler's row), each with its
// state, its quote, the line's speaker rule and who signs (of the body, of the faction, of neither), beside the page's own word
// for the seat's risk. Works on trees before and after V-9 (10) (before: the context holds one `seatName`).
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, KEY, OUT] = process.argv.slice(2);
const E = await import(BUNDLE); const T = E.TREES[KEY]; if (!T) throw new Error(`no tree ${KEY}`);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const of = (npc, power) => (npc.memberships || []).some((m) => str(m && (m.power || m.faction || m.name)) === power);
const find = (o, key, out = []) => { if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { if (k === key) out.push(v); find(v, key, out); } } return out; };
const all = [];
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const res = { split: 0, bodyQuoted: 0, factionQuoted: 0, bothQuoted: 0, sameLineOnBoth: 0, sameWordsOnBoth: 0, states: {}, bodyOutcomes: {}, factionOutcomes: {}, quotesBySignerAndRule: {}, dependsBySeat: 0, notMemberLineByOtherRow: 0, memberLineOnFactionByOneNotOfBody: 0, holdingContestedCards: 0, holdingContestedQuoted: 0 };
  for (const seed of seeds) {
    const s = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    const plan = T.VP.voicePlanOf(s, { audience: 'owner' });
    const ctx = plan.cards.context || {};
    const body = ctx.seatName;
    let faction = ctx.seatNames ? [...ctx.seatNames].find((n) => n !== body) : null;
    if (!ctx.seatNames) { const rc = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state)); faction = rc && rc.label !== body ? rc.label : null; }
    if (!body || !faction) continue;
    res.split += 1;
    const glance = (find(s.publicProse, 'successionRisk')[0] || {}).glance || '(none)';
    const sentence = (find(s.publicProse, 'successionRisk')[0] || {}).sentence || '';
    const npcs = new Map((s.npcs || []).map((n) => [str(n.id), n]));
    const row = { corpus, seed, town: s.name, tier: s.tier, body, faction, glance, sentence, cards: {} };
    const texts = [];
    for (const [which, name] of [['body', body], ['faction', faction]]) {
      const c = plan.cards.find((x) => x.kind === 'power' && x.label === name);
      if (!c) { row.cards[which] = null; continue; }
      const k = `power:${c.id}`; const q = plan.quotes.get(k); const o = plan.outcome.get(k);
      res.states[`${which} ${c.state}`] = (res.states[`${which} ${c.state}`] || 0) + 1;
      res[`${which}Outcomes`][o] = (res[`${which}Outcomes`][o] || 0) + 1;
      if (glance === 'Holding' && c.state === 'seat-contested') { res.holdingContestedCards += 1; if (q) res.holdingContestedQuoted += 1; }
      const card = { name, state: c.state, outcome: o };
      if (q) {
        res[`${which}Quoted`] += 1;
        const line = (T.SAID[c.pools[0]] || []).find((l) => l.id === q.lineId);
        const rule = (line?.speaker || []).join('+');
        const npc = npcs.get(q.speaker.id) || {};
        const ofBody = of(npc, body); const ofFaction = of(npc, faction);
        const signer = ofBody && ofFaction ? 'of both' : ofBody ? 'of the body' : ofFaction ? 'of the faction' : 'of neither';
        const key = `${which} card | ${c.state} | rule ${rule} | signer ${signer}`;
        res.quotesBySignerAndRule[key] = (res.quotesBySignerAndRule[key] || 0) + 1;
        if (rule === 'depends' && (ofBody || ofFaction)) res.dependsBySeat += 1;
        if (rule === 'not-member' && (which === 'body' ? ofFaction && !ofBody : ofBody && !ofFaction)) res.notMemberLineByOtherRow += 1;
        if (rule === 'member' && which === 'faction' && !ofBody) res.memberLineOnFactionByOneNotOfBody += 1;
        Object.assign(card, { text: q.text, lineId: q.lineId, rule, by: `${q.speaker.name}, ${q.speaker.role}`, signer });
        texts.push([q.lineId, q.text]);
      }
      row.cards[which] = card;
    }
    if (texts.length === 2) { res.bothQuoted += 1; if (texts[0][0] === texts[1][0]) res.sameLineOnBoth += 1; if (texts[0][1] === texts[1][1]) res.sameWordsOnBoth += 1; }
    all.push(row);
  }
  console.log(corpus, KEY, JSON.stringify({ ...res, quotesBySignerAndRule: undefined }));
  for (const [k, n] of Object.entries(res.quotesBySignerAndRule).sort()) console.log(`   ${String(n).padStart(4)}  ${k}`);
}
if (OUT) writeFileSync(OUT, JSON.stringify(all, null, 0).replace(/\},\{"corpus"/g, '},\n{"corpus"'));
process.exit(0);
