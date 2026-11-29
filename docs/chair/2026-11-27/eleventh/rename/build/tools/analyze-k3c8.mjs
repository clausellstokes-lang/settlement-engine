import { readFileSync } from 'node:fs';
const out = {};
for (const c of ['C', 'V']) {
  let rows; try { rows = readFileSync(`${process.argv[2]}/k3c8-${c}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch { continue; }
  const o = { towns: rows.length, errors: rows.filter((r) => r.err).length, powers: 0, renamed: 0 };
  const per = ['crisisCast', 'powerStrata', 'powerSupport', 'allegiance', 'seatTable', 'thievesGuild', 'seatCircumstances'];
  for (const k of per) o[k] = { firesPowers: 0, movedPowers: 0, firesMoved: 0, ex: [] };
  o.crimeSignal = { townsFire: 0, firesPowers: 0, movedTowns: 0, ex: [] }; o.decider = { movedTowns: 0, ex: [] }; o.circumstances = { movedTowns: 0, ex: [] };
  o.holder = { ownerMoved: 0, readerMoved: 0, ex: [] }; o.office = { townsFire: 0, moved: 0 }; o.pua = { bareDecimalNames: 0, homesWithRange: 0 };
  const k28 = { towns: 0, byKind: {}, words: {} };
  for (const r of rows) {
    if (r.err) continue;
    o.powers += r.powers; o.renamed += r.renamed;
    for (const k of per) { o[k].firesPowers += r[k].fires; o[k].movedPowers += r[k].moved; o[k].firesMoved += r[k].firesMoved; if (r[k].moved && o[k].ex.length < 4) o[k].ex.push(`${r.seed}: ${r[k].ex.join(' / ')}`); }
    o.crimeSignal.townsFire += r.crimeSignal.fires; o.crimeSignal.firesPowers += r.crimeSignal.firesPowers; if (r.crimeSignal.moved) { o.crimeSignal.movedTowns += 1; if (o.crimeSignal.ex.length < 4) o.crimeSignal.ex.push(`${r.seed}: ${r.crimeSignal.ex}`); }
    if (r.decider.moved) { o.decider.movedTowns += 1; if (o.decider.ex.length < 4) o.decider.ex.push(`${r.seed}: ${r.decider.ex}`); }
    if (r.circumstances.moved) { o.circumstances.movedTowns += 1; if (o.circumstances.ex.length < 4) o.circumstances.ex.push(`${r.seed}: ${r.circumstances.ex}`); }
    if (r.holder) { o.holder.ownerMoved += r.holder.owner; o.holder.readerMoved += r.holder.reader; if ((r.holder.owner || r.holder.reader) && o.holder.ex.length < 6) o.holder.ex.push(`${r.seed}: ${r.holder.ex.join(' -> ')}`); }
    if (r.office) { o.office.townsFire += r.office.fires; o.office.moved += r.office.moved; }
    if (r.pua) { o.pua.bareDecimalNames += r.pua.name; o.pua.homesWithRange += r.pua.homes; }
    if (r.k28?.hits?.length) { k28.towns += 1; for (const h of r.k28.hits) { const [kind, w] = h.split(':'); k28.byKind[kind] = (k28.byKind[kind] || 0) + 1; k28.words[w] = (k28.words[w] || 0) + 1; } }
  }
  k28.topWords = Object.entries(k28.words).sort((a, b) => b[1] - a[1]).slice(0, 25); delete k28.words;
  o.k28 = k28; out[c] = o;
}
console.log(JSON.stringify(out, null, 1));
