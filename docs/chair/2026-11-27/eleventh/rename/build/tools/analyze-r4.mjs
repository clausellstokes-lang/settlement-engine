// R4 analyser: node analyze-r4.mjs <run.jsonl> [examples.txt]
// Each power's old and new names are canonicalised to one token per position (§P<i>) on BOTH sides (as analyze-k3p's canon,
// extended to every power); a line that still differs is a line moved beyond the name.
import { createReadStream, writeFileSync } from 'node:fs';
import readline from 'node:readline';
const PSN = await import('/home/user/settlement-engine/src/data/people/powerSentenceName.js');
const formsOf = (n) => { try { return [PSN.powerSentenceName(n), PSN.powerNameWithArticle(n, true), PSN.powerNameWithArticle(n, false)].filter((x) => typeof x === 'string'); } catch { return []; } };
const ARGS = process.argv.slice(2); const EXOUT = ARGS.find((a) => a.endsWith('.txt')); const FILES = ARGS.filter((a) => a.endsWith('.jsonl'));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/’/g, "'");
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const kebab = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function canonizer(names) {
  const pairs = [];
  names.forEach(([o, n, , fo = formsOf(o), fn = formsOf(n)], i) => { for (const nm of [o, n, ...fo, ...fn]) if (nm && String(nm).replace(/^the\s+/i, '').length > 2) pairs.push([String(nm), `§P${i}§`]); });
  pairs.sort((a, b) => b[0].length - a[0].length);
  return (line) => {
    let t = norm(line);
    for (const [nm, tok] of pairs) {
      const bare = nm.replace(/^the\s+/i, '');
      t = t.replace(new RegExp(`(?:the\\s+)?${esc(bare)}`, 'gi'), tok);
      t = t.split(slug(nm)).join(tok).split(slug(bare)).join(tok).split(kebab(nm)).join(tok).split(kebab(bare)).join(tok);
    }
    return t;
  };
}
const R = { sharedNameLines: 0, coup: { arms: 0, kept: 0, none: 0, ownerPagesMoved: 0, sharePagesMoved: 0, lines: 0, secondSame: 0, secondDiffers: 0, secondNone: 0 }, births: 0, errors: 0, powers: 0, unchanged: 0, owner: { pages: 0, lines: 0, byView: {} }, share: { pages: 0, lines: 0, byView: {} }, bySize: {} };
const ex = []; const towns = { owner: [], share: [] }; const sigs = {};
const mid = (a, b) => { const A = a.split(/(\s+)/); const B = b.split(/(\s+)/); let i = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++; let j = 0; while (j < A.length - i && j < B.length - i && A[A.length - 1 - j] === B[B.length - 1 - j]) j++; return { same: i + j, of: Math.max(A.length, B.length), g: A.slice(i, A.length - j).join('').trim(), c: B.slice(i, B.length - j).join('').trim() }; };
for (const FILE of FILES) { const corpus = /(?:^|[-/])(?:out-)?(C|V)\d/.exec(FILE.split("/").pop())?.[1] || "?";
const rl = readline.createInterface({ input: createReadStream(FILE), crlfDelay: Infinity });
for await (const l of rl) {
  if (!l) continue; const j = JSON.parse(l); j.seed = `${corpus}:${j.seed}`;
  if (j.skipped) continue;
  if (j.error) { R.errors++; ex.push(`${j.seed} ERROR ${j.error.slice(0, 300)}`); continue; }
  R.births++; j.names ||= []; R.powers += j.names.length; R.unchanged += j.names.filter((x) => !x[2]).length;
  const sz = (R.bySize[j.size] ||= { n: 0, ownerPages: 0, sharePages: 0 }); sz.n++;
  const canon = canonizer(j.names);
  for (const side of ['owner', 'share']) {
    let moved = 0;
    for (const [view, d] of Object.entries(j[side] || {})) {
      const came = (d.came || []).map(canon); let n = 0;
      const gone = [];
      for (const g of d.gone || []) { const cg = canon(g); const i = came.indexOf(cg); if (i >= 0) came.splice(i, 1); else { n++; gone.push(cg); } }
      n += 0;
      for (const cg of gone) { let best = -1; let bm = null; came.forEach((c, k) => { const m = mid(cg, c); if (m.same / m.of > (bm ? bm.same / bm.of : 0.5)) { best = k; bm = m; } });
        const sig = bm ? `${bm.g.slice(0, 80)} -> ${bm.c.slice(0, 80)}` : `GONE ${cg.slice(0, 90)}`;
        (sigs[sig] ||= []).push(`${j.seed}/${side}/${view}`);
        ex.push(`${j.seed} ${side} ${view} ${bm ? 'PAIR' : 'GONE'} ${cg.slice(0, 200)}${bm ? `\n      => ${came[best].slice(0, 200)}` : ''}`);
        if (bm) { came.splice(best, 1); n--; } }
      const stay = new Set(((j.bornNamed?.[side] || {})[view] || []).filter((l) => !(d.gone || []).includes(l)).map(canon));
      for (const c of came) { if (stay.has(c)) { R.sharedNameLines++; n--; continue; } (sigs[`CAME ${c.slice(0, 90)}`] ||= []).push(`${j.seed}/${side}/${view}`); ex.push(`${j.seed} ${side} ${view} CAME ${c.slice(0, 200)}`); }
      n += came.length;
      if (n) { R[side].byView[view] = (R[side].byView[view] || 0) + n; moved += n; }
    }
    if (moved) { R[side].pages++; R[side].lines += moved; towns[side].push(j.seed); if (side === 'owner') sz.ownerPages++; else sz.sharePages++; }
  }
  if (j.coupArm) { const a = j.coupArm; if (a.none) { if (a.none === 'kept') R.coup.kept++; else R.coup.none++; } else { R.coup.arms++;
    const cc = canonizer(a.names);
    for (const side of ['owner', 'share']) { let m = 0; for (const [view, d] of Object.entries(a[side] || {})) { const came = (d.came || []).map(cc); for (const g of d.gone || []) { const i = came.indexOf(cc(g)); if (i >= 0) came.splice(i, 1); else { m++; ex.push(`${j.seed} COUP ${side} ${view} GONE ${cc(g).slice(0, 200)}`); } } for (const c of came) { m++; ex.push(`${j.seed} COUP ${side} ${view} CAME ${c.slice(0, 200)}`); } }
      if (m) { R.coup[side === 'owner' ? 'ownerPagesMoved' : 'sharePagesMoved']++; R.coup.lines += m; } }
    const s2 = a.second || {}; if (!s2.coupOnly || !s2.renamed) R.coup.secondNone++; else if ((s2.coupOnly[0] === s2.coupOnly[1]) === (s2.renamed[0] === s2.renamed[1]) && (s2.coupOnly[0] === s2.coupOnly[1] || s2.coupOnly[1] === s2.renamed[1])) R.coup.secondSame++; else { R.coup.secondDiffers++; ex.push(`${j.seed} COUP second ${JSON.stringify(s2)}`); } } }
}
}
console.log(JSON.stringify(R, null, 1));
console.log('owner towns:', towns.owner.join(' '));
console.log('share towns:', towns.share.join(' '));
const sorted = Object.entries(sigs).sort((a, b) => b[1].length - a[1].length);
console.log('SIGNATURES (lines, towns):'); for (const [k, v] of sorted) console.log(`${String(v.length).padStart(4)} ${String(new Set(v.map((x) => x.split('/')[0])).size).padStart(4)}  ${k}   e.g. ${v[0]}`);
if (EXOUT) writeFileSync(EXOUT, ex.join('\n') + '\n'); else console.log(ex.slice(0, 80).join('\n'));
