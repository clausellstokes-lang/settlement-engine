// READER 124b's analyser: node analyze-r124b.mjs <tip.jsonl> [line.jsonl] [examples.txt]
// Lines beyond the names: every power's old name and new name map to ONE token per power (§P<i>), so a line that names a
// DIFFERENT power than before, or says anything else differently, counts. Also: born and coup pages, tip against the line.
import { createReadStream, writeFileSync } from 'node:fs';
import readline from 'node:readline';
import { formsOf, pluralPowerName } from './forms2.mjs';
const [TIP, LINE, EXF] = process.argv.slice(2);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/[\u2018\u2019]/g, "'");
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

// (this seat) the new names are each line's own: j.news (order-flipping names)
async function read(f) { const m = new Map(); if (!f) return m; const rl = readline.createInterface({ input: createReadStream(f), crlfDelay: Infinity }); for await (const l of rl) if (l) { const j = JSON.parse(l); m.set(j.seed, j); } return m; }
function canonFor(olds, news) {
  const pairs = [];
  olds.forEach((o, i) => { if (o) for (const f of formsOf(o)) pairs.push([f, i]); });
  news.forEach((n, i) => { if (n) for (const f of formsOf(n)) pairs.push([f, i]); });
  pairs.sort((a, b) => b[0].length - a[0].length);
  const plural = olds.map((o) => !!(o && pluralPowerName(o)));
  const anyPlural = plural.some(Boolean);
  const canon = (line) => {
    let t = norm(line);
    for (const [n, i] of pairs) {
      const bare = String(n).replace(/^the\s+/i, '');
      if (!bare) continue;
      t = t.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'gi'), `\u00a7P${i}`);
      t = t.split(slug(n)).join(`\u00a7S${i}`);
    }
    return t.replace(/\b[Tt]he\s+(\u00a7P\d+)/g, '$1');
  };
  canon.agree = (t) => (!anyPlural ? t : t
    .replace(/\b(is|are)\b/g, 'BE').replace(/\b(has|have)\b/g, 'HAVE').replace(/\b(was|were)\b/g, 'WAS').replace(/\b(does|do)\b/g, 'DO')
    .replace(/\b(its|their)\b/g, 'POSS').replace(/\b(it|they)\b/g, 'PRON').replace(/\b(itself|themselves)\b/g, 'REFL').replace(/\b(them)\b/g, 'PRON')
    .replace(/(\u00a7P\d+(?:'s?)?\s+(?:no longer |still |now |also |alone |all |)?)([a-z]+)ies\b/g, '$1$2y')
    .replace(/(\u00a7P\d+(?:'s?)?\s+(?:no longer |still |now |also |alone |all |)?)([a-z]+(?:sh|ch|ss|x))es\b/g, '$1$2')
    .replace(/(\u00a7P\d+(?:'s?)?\s+(?:no longer |still |now |also |alone |all |)?)([a-z]+?)s\b/g, '$1$2')
    .replace(/(PRON\s+(?:no longer |still |now |also |alone |all |)?)([a-z]+)ies\b/g, '$1$2y').replace(/(PRON\s+(?:no longer |still |now |also |alone |all |)?)([a-z]+?)s\b/g, '$1$2'));
  return canon;
}
function moved(diff, canon, ex, tag, agreeOut) {
  let n = 0; const byView = {};
  for (const [view, d] of Object.entries(diff || {})) {
    const came = (d.came || []).map(canon); let k = 0;
    const lost = [];
    for (const g of d.gone || []) { const cg = canon(g); const i = came.indexOf(cg); if (i >= 0) came.splice(i, 1); else lost.push(cg); }
    // agreement only (a plural born name renamed to a singular one): matched under the agreement normalization, counted apart
    if (canon.agree) for (let li = lost.length - 1; li >= 0; li -= 1) { const a = canon.agree(lost[li]); const j = came.findIndex((c) => canon.agree(c) === a); if (j >= 0) { came.splice(j, 1); lost.splice(li, 1); if (agreeOut) agreeOut.n += 1; } }
    k += lost.length;
    const firstDiff = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
    const used = new Set();
    for (const g of lost) {
      let best = -1; let bi = -1; came.forEach((c, j) => { if (used.has(j)) return; const f = firstDiff(g, c); if (f > best) { best = f; bi = j; } });
      if (bi >= 0 && best > 20) { used.add(bi); const c = came[bi]; const at = Math.max(0, best - 60);
        ex.push(`${tag} ${view} CHANGED @${best}: «${g.slice(at, best + 120)}» -> «${c.slice(at, best + 120)}»`); }
      else ex.push(`${tag} ${view} GONE ${g.slice(0, 260)}`);
    }
    came.forEach((c, j) => { if (!used.has(j)) ex.push(`${tag} ${view} CAME ${c.slice(0, 260)}`); });
    k += came.length - used.size; if (k) { byView[view] = k; n += k; }
  }
  return { n, byView };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const A = new Set(a?.[k] || []); const B = new Set(b?.[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
const T = await read(TIP); const L = await read(LINE);
const R = { towns: 0, errors: 0, renamedTowns: 0, powersRenamed: 0, renameNotChanged: 0, ownerPagesMoved: 0, ownerLines: 0, ownerByView: {}, sharePagesMoved: 0, shareLines: 0, shareByView: {},
  coupTowns: 0, coupPagesMoved: 0, coupLines: 0, coupByView: {}, servedHoldsOld: 0,
  vsLine: { compared: 0, bornShaDiffer: 0, coupBornShaDiffer: 0, bornOwnerPagesDiffer: 0, bornShareDiffer: 0, coupBornOwnerDiffer: 0, lines: 0 } };
const AG = { owner: { n: 0 }, share: { n: 0 }, coupOwner: { n: 0 }, coupShare: { n: 0 } }; const coupShareTowns = [];
let doubledThe = 0; const doubledTowns = new Set();
const ex = []; const ownerTowns = []; const shareTowns = []; const coupTownsMoved = [];
for (const [seed, j] of T) {
  if (j.error) { R.errors++; ex.push(`${seed} ERROR ${j.error.slice(0, 300)}`); continue; }
  R.towns++;
  if (j.olds) {
    R.renamedTowns++; R.powersRenamed += (j.olds || []).length - (j.unchanged || []).length; R.renameNotChanged += (j.unchanged || []).length;
    if ((j.servedHoldsOld || []).length) R.servedHoldsOld++;
    const canon = canonFor(j.olds, j.news || []);
    for (const v of Object.values(j.owner || {})) for (const c of v.came || []) if (/\b[Tt]he The [A-Z]/.test(c)) { doubledThe += 1; doubledTowns.add(seed); }
    const o = moved(j.owner, canon, ex, `${seed} owner`, AG.owner); if (o.n) { R.ownerPagesMoved++; R.ownerLines += o.n; ownerTowns.push(seed); for (const [v, k] of Object.entries(o.byView)) R.ownerByView[v] = (R.ownerByView[v] || 0) + k; }
    const s = moved(j.share, canon, ex, `${seed} share`, AG.share); if (s.n) { R.sharePagesMoved++; R.shareLines += s.n; shareTowns.push(seed); for (const [v, k] of Object.entries(s.byView)) R.shareByView[v] = (R.shareByView[v] || 0) + k; }
    if (j.coup && j.coup.olds) { R.coupTowns++; const cc = canonFor(j.coup.olds, j.coup.news || []);
      for (const v of Object.values(j.coup.owner || {})) for (const c of v.came || []) if (/\b[Tt]he The [A-Z]/.test(c)) { R.coupDoubledThe = (R.coupDoubledThe || 0) + 1; }
      const co = moved(j.coup.owner, cc, ex, `${seed} coupowner`, AG.coupOwner); if (co.n) { R.coupPagesMoved++; R.coupLines += co.n; coupTownsMoved.push(seed); for (const [v, k] of Object.entries(co.byView)) R.coupByView[v] = (R.coupByView[v] || 0) + k; }
      const cs = moved(j.coup.share, cc, ex, `${seed} coupshare`, AG.coupShare); if (cs.n) { R.coupSharePagesMoved = (R.coupSharePagesMoved || 0) + 1; R.coupShareLines = (R.coupShareLines || 0) + cs.n; coupShareTowns.push(seed); }
      if ((j.coup.namesAleft || []).length) R.coupNamesAleft = (R.coupNamesAleft || 0) + 1;
      if (j.coup.c2 && j.coup.c2.born && typeof j.coup.c2.born === 'object') { R.secondCoups = (R.secondCoups || 0) + 1; const c2k = (x) => JSON.stringify([x.kept, x.seatIndex, x.winner, x.kept ? null : x.label]); /* a kept seat's label is its (renamed) name */ if (c2k(j.coup.c2.born) !== c2k(j.coup.c2.renamed)) { R.secondCoupDiffer = (R.secondCoupDiffer || 0) + 1; ex.push(`${seed} SECOND-COUP ${JSON.stringify(j.coup.c2)}`); } }
      if (!j.coup.inPlace) R.coupNotInPlace = (R.coupNotInPlace || 0) + 1;
    } else if (j.coup) { R.coupNone = (R.coupNone || 0) + 1; }
  }
  const b = L.get(seed);
  if (b && !b.error) {
    R.vsLine.compared++;
    if (b.bornSha !== j.bornSha) R.vsLine.bornShaDiffer++;
    if (b.coupBornSha !== j.coupBornSha) R.vsLine.coupBornShaDiffer++;
    const id = (x) => x;
    if (b.B && j.B && !same(b.B, j.B)) { R.vsLine.bornOwnerPagesDiffer++; const m = moved(diffViews(b.B, j.B), id, ex, `${seed} BORN-vs-line owner`); R.vsLine.lines += m.n; }
    if (b.SB && j.SB && !same(b.SB, j.SB)) { R.vsLine.bornShareDiffer++; const m = moved(diffViews(b.SB, j.SB), id, ex, `${seed} BORN-vs-line share`); R.vsLine.lines += m.n; }
    if (b.CB && j.CB && !same(b.CB, j.CB)) { R.vsLine.coupBornOwnerDiffer++; const m = moved(diffViews(b.CB, j.CB), id, ex, `${seed} COUPBORN-vs-line owner`); R.vsLine.lines += m.n; }
  }
}
R.agreementOnlyLines = { owner: AG.owner.n, share: AG.share.n, coupOwner: AG.coupOwner.n, coupShare: AG.coupShare.n }; R.coupShareTowns = coupShareTowns; R.notInPlace = [...T.values()].filter((j) => j.olds && j.inPlace === false).length;
R.doubledArticleOwnerLines = doubledThe; R.doubledArticleTowns = doubledTowns.size;
R.ownerTowns = ownerTowns; R.shareTowns = shareTowns; R.coupTownsMoved = coupTownsMoved;
console.log(JSON.stringify(R, null, 1));
if (EXF) writeFileSync(EXF, ex.join('\n') + '\n');
