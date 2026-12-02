// READER 128 DELTA: node fea-mill.mjs <scratch> — the chair's ask (c) on fea8cff6b, read off the mill plant's files: per town
// (the 18 line-born records storing the line's famine key), what the LINE and fea print before the mill is lost and after
// (crisisHookFor, the one reader of every surface), on the owner's page (savedpage) and in the PDF (pdfocc). A census.
import { readFileSync, existsSync } from 'node:fs';
const S = process.argv[2];
const rd = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const by = (rows, k) => { const m = new Map(); for (const r of rows) m.set(r[k], r); return m; };
const L = by(rd(`${S}/fea/mill-line.jsonl`), 'town'); const F = by(rd(`${S}/fea/mill-fea.jsonl`), 'town');
const LP = by(rd(`${S}/fea/mill-page-line.jsonl`), 'file'); const FP = by(rd(`${S}/fea/mill-page-fea.jsonl`), 'file');
const LD = by(rd(`${S}/fea/mill-pdf-line.jsonl`), 'file'); const FD = by(rd(`${S}/fea/mill-pdf-fea.jsonl`), 'file');
const tally = { towns: 0, lineSwapsToTwin: 0, feaSwapsToTwin: 0, feaPrintsStoredMain: 0, bothEqual: 0, leverOnRoster: 0, plantedAt: {} };
const forms = {};
const pageHook = (r) => (r?.owner || []).filter((l) => /stores laid in|food put by/.test(l));
for (const [town, l] of L) {
  const f = F.get(town); if (!f) continue; tally.towns++;
  const st = (x) => (x.plantedAt === 'step1' ? x.step1 : x.step2);
  const la = st(l).hooks[0] || ''; const fa = st(f).hooks[0] || '';
  if (/food put by/.test(la)) tally.lineSwapsToTwin++;
  if (/food put by/.test(fa)) tally.feaSwapsToTwin++; else if (/stores laid in/.test(fa)) tally.feaPrintsStoredMain++;
  if (la === fa) tally.bothEqual++;
  if ((f.lever?.[0] || []).every((x) => x.onRoster)) tally.leverOnRoster++;
  tally.plantedAt[`line ${l.plantedAt} / fea ${f.plantedAt}`] = (tally.plantedAt[`line ${l.plantedAt} / fea ${f.plantedAt}`] || 0) + 1;
  const k = `LINE after: ${la.replace(/^[A-Z][^ ]* [^ ]* has stores/, '{name} has stores')}\n      FEA after:  ${fa.replace(/^[A-Z][^ ]* [^ ]* has stores/, '{name} has stores')}`; forms[k] = (forms[k] || 0) + 1;
  console.log(JSON.stringify({ town, removed1: f.step1.removed, removed2: f.step2.removed, plantedAt: [l.plantedAt, f.plantedAt], lever: f.lever, before: [l.before.hooks[0], f.before.hooks[0]], after: [la, fa], page: [pageHook(LP.get(`${town}.json`)), pageHook(FP.get(`${town}.json`))], pdf: [LD.get(`${town}.json`)?.hits || null, FD.get(`${town}.json`)?.hits || null] }));
}
console.log(JSON.stringify(tally));
for (const [k, n] of Object.entries(forms)) console.log(`${n}\t${k}`);
