// K3-2 PROOF analyser: node analyze-k3p.mjs <dir>  (reads K3P-C/V.jsonl, the cure; K3B-C/V.jsonl, the base)
import { createReadStream, existsSync } from 'node:fs';
import readline from 'node:readline';
const DIR = process.argv[2] || '/home/user/scratch/work';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
async function read(f) { const m = new Map(); if (!existsSync(f)) return m; const rl = readline.createInterface({ input: createReadStream(f), crlfDelay: Infinity }); for await (const l of rl) if (l) { const j = JSON.parse(l); m.set(j.seed, j); } return m; }
function movedBeyondName(diff, old, neu, ex, seed, tag) {
  const re = new RegExp(esc(old), 'g'); let moved = 0; const byView = {};
  const bare = (x) => String(x).replace(/^the\s+/i, '');
  const forms = (g) => { const o = bare(old), w = bare(neu); return [g.replace(re, neu), g.split(old).join(w), g.split(o).join(w), g.split(`the ${o}`).join(`the ${w}`).split(`The ${o}`).join(`The ${w}`), g.split(o).join(neu)]; };
  for (const [view, d] of Object.entries(diff || {})) { const came = [...(d.came || [])].map(norm); let n = 0;
    for (const g of (d.gone || []).map(norm)) { const i = forms(g).map((f) => (f !== g ? came.indexOf(f) : -1)).find((x) => x >= 0); if (i !== undefined) came.splice(i, 1); else { n++; if (ex.length < 14) ex.push(`${seed} ${tag} ${view} GONE ${g.slice(0, 170)}`); } }
    for (const c of came) if (ex.length < 14) ex.push(`${seed} ${tag} ${view} CAME ${c.slice(0, 170)}`);
    n += came.length; if (n) { byView[view] = n; moved += n; } }
  return { moved, byView };
}
for (const C of ['C', 'V']) {
  const P = await read(`${DIR}/K3P-${C}.jsonl`); const B = await read(`${DIR}/K3B-${C}.jsonl`);
  const R = { births: 0, errors: 0, skip: 0, bornKinds: 0, baseRows: B.size, bornShaMoved: 0, neverRenamedOwnerMoved: 0, neverRenamedShareMoved: 0,
    renamed: 0, notChanged: 0, verdictMoved: { owner: 0, served: 0, second: 0, back: 0 }, byField: {}, labelAloneMoved: 0, labelAloneByField: {},
    noKind: 0, noKindServed: 0, kindHoldsOld: 0, servedHoldsOld: 0, kind2Differs: 0, kindBackDiffers: 0,
    ownerPagesMoved: 0, ownerLinesMoved: 0, ownerByView: {}, sharePagesMoved: 0, shareLinesMoved: 0, shareByView: {},
    backPagesNotSame: 0, backRecordNotSame: 0, coups: 0, coupErrors: 0, coupSeatKeptKind: 0, coupRulerNotLabel: 0, coupDemotedKinds: 0, bySize: {} };
  const ex = []; const vex = [];
  for (const [seed, j] of P) {
    if (j.error) { R.errors++; if (vex.length < 3) vex.push(`${seed} ERROR ${j.error.slice(0, 300)}`); continue; }
    R.births++; R.bornKinds += j.bornKinds || 0;
    const b = B.get(seed);
    if (b && !b.error) { if (b.bornSha !== j.bornSha) R.bornShaMoved++; }
    if (j.skip) { R.skip++; continue; }
    if (b && !b.error) { if (!same(b.bornViews, j.bornViews)) R.neverRenamedOwnerMoved++; if (!same(b.bornShare, j.bornShare)) R.neverRenamedShareMoved++; }
    R.renamed++; if (!j.changed) R.notChanged++;
    const sz = (R.bySize[j.size] ||= { n: 0, verdictMoved: 0, labelAloneMoved: 0, ownerPagesMoved: 0 }); sz.n++;
    const cmp = (a, bb, key) => { let m = false; for (const f of Object.keys(bb || {})) if (!same(a?.[f], bb[f])) { m = true; R.byField[`${key}.${f}`] = (R.byField[`${key}.${f}`] || 0) + 1; if (vex.length < 10) vex.push(`${seed} ${key}.${f}: ${JSON.stringify(bb[f])} -> ${JSON.stringify(a?.[f])}`); } return m; };
    if (cmp(j.vF, j.vB, 'owner')) { R.verdictMoved.owner++; sz.verdictMoved++; }
    if (cmp(j.vSF, j.vSB, 'served')) R.verdictMoved.served++;
    if (cmp(j.vF2, j.vB, 'second')) R.verdictMoved.second++;
    if (cmp(j.vBack, j.vB, 'back')) R.verdictMoved.back++;
    let la = false; for (const f of Object.keys(j.vB)) if (!same(j.vLabel?.[f], j.vB[f])) { la = true; R.labelAloneByField[f] = (R.labelAloneByField[f] || 0) + 1; } if (la) { R.labelAloneMoved++; sz.labelAloneMoved++; }
    if (!j.kind) R.noKind++; if (!j.kindServed) R.noKindServed++; if (j.kindHoldsOld) R.kindHoldsOld++; if (j.servedHoldsOld) R.servedHoldsOld++;
    if (!same(j.kind2, j.kind)) R.kind2Differs++; if (!same(j.kindBack, j.kind)) R.kindBackDiffers++;
    const o = movedBeyondName(j.owner, j.old, 'The Ashen Compact', ex, seed, 'owner'); if (o.moved) { R.ownerPagesMoved++; sz.ownerPagesMoved++; R.ownerLinesMoved += o.moved; for (const [v, n] of Object.entries(o.byView)) R.ownerByView[v] = (R.ownerByView[v] || 0) + n; }
    const s = movedBeyondName(j.share, j.old, 'The Ashen Compact', ex, seed, 'share'); if (s.moved) { R.sharePagesMoved++; R.shareLinesMoved += s.moved; for (const [v, n] of Object.entries(s.byView)) R.shareByView[v] = (R.shareByView[v] || 0) + n; }
    if (Object.keys(j.back || {}).length) { R.backPagesNotSame++; if (ex.length < 14) ex.push(`${seed} back ${JSON.stringify(j.back).slice(0, 300)}`); }
    if (!j.backRecord) R.backRecordNotSame++;
    if (j.coup) { if (j.coup.error) R.coupErrors++; else { R.coups++; if (j.coup.seatHasKind) R.coupSeatKeptKind++; if (j.coup.ruler !== j.coup.rulerByLabel) R.coupRulerNotLabel++; R.coupDemotedKinds += j.coup.demotedKinds || 0; } }
  }
  console.log(`== ${C}`, JSON.stringify(R, null, 1));
  console.log('  verdict examples:\n   ' + vex.join('\n   '));
  console.log('  line examples:\n   ' + ex.join('\n   '));
}
