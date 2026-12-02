// READER 128 DELTA: node fea-occ.mjs <scratch> — the chair's ask (a) on fea8cff6b, read off the probes' files: the 21 occupied
// towns of C and V, each (1) the LINE-BORN stored record on the LINE's page (f5/base-on-base.jsonl, savedpage on the line) and in
// the LINE's PDF (fea/occ-pdf-line-stored.jsonl); (2) the same stored record on fea's page and in fea's PDF; (3) the town born
// on the tip (ab01c1481's birth; fea's births equal it, rdb) on fea's page and in fea's PDF. The hook line is the owner's
// line on every view (owner's page, session, players' page) holding "resistance cell"; the PDF's, every text leaf holding "resistance cell". A census: it changes nothing.
import { readFileSync, existsSync } from 'node:fs';
const S = process.argv[2];
const rd = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const byFile = (rows) => { const m = new Map(); for (const r of rows) m.set(r.file, r); return m; }; // a warm-up row (the first file twice) is overwritten by its second reading
const hookOf = (r) => [...(r?.owner || []), ...(r?.session || []).map((l) => `session :: ${l}`), ...(r?.players || []).map((l) => `PLAYERS ${l}`)].filter((l) => /resistance cell/.test(l));
const pdfOf = (r) => (r?.hits || []).filter((l) => /resistance cell/.test(l));
const linePage = byFile(rd(`${S}/f5/base-on-base.jsonl`)); const feaStored = byFile(rd(`${S}/fea/occ-page-fea-stored.jsonl`)); const feaNew = byFile(rd(`${S}/fea/occ-page-fea-newborn.jsonl`));
const linePdf = byFile(rd(`${S}/fea/occ-pdf-line-stored.jsonl`)); const feaPdfS = byFile(rd(`${S}/fea/occ-pdf-fea-stored.jsonl`)); const feaPdfN = byFile(rd(`${S}/fea/occ-pdf-fea-newborn.jsonl`));
const files = JSON.parse(readFileSync(`${S}/occ21-line-born.json`, 'utf8')).map((f) => f.split('/').pop());
const LEAD = "The occupation's local collaborators include ";
const count = (s, sub) => s.split(sub).length - 1;
const tally = { towns: 0, cast: 0, noCast: 0, pageStoredEqualsLine: 0, pdfStoredEqualsLinePdf: 0, storedSentenceTwice: 0, newbornForms: {}, storedForms: {} };
const rows = [];
for (const f of files) {
  tally.towns++;
  const town = JSON.parse(readFileSync(`${S}/f5/base-born.dir/${f}`, 'utf8')).town;
  const entry = [town.stress].flat().find((e) => e?.type === 'occupied');
  const cast = (entry?.cast?.roles || []).some((r) => r.role === 'collaborator' && r.kind === 'npc');
  tally[cast ? 'cast' : 'noCast']++;
  const L = hookOf(linePage.get(f)); const FS = hookOf(feaStored.get(f)); const FN = hookOf(feaNew.get(f));
  const LP = pdfOf(linePdf.get(f)); const FSP = pdfOf(feaPdfS.get(f)); const FNP = pdfOf(feaPdfN.get(f));
  if (JSON.stringify(L) === JSON.stringify(FS) && L.length) tally.pageStoredEqualsLine++;
  if (JSON.stringify(LP) === JSON.stringify(FSP) && LP.length) tally.pdfStoredEqualsLinePdf++;
  if ([...FS, ...FSP].some((l) => count(l, LEAD) > 1)) tally.storedSentenceTwice++;
  const form = (l) => l.replace(/^[^:]+ :: /, '').replace(/include [^.,]+?(,| someone|\.)/, (m, end) => (m.startsWith('include someone') ? m : `include {name}${end}`));
  for (const l of FN) tally.newbornForms[`${cast ? 'cast' : 'no cast'}: ${form(l)}`] = (tally.newbornForms[`${cast ? 'cast' : 'no cast'}: ${form(l)}`] || 0) + 1;
  for (const l of FS) tally.storedForms[`${cast ? 'cast' : 'no cast'}: ${form(l)}`] = (tally.storedForms[`${cast ? 'cast' : 'no cast'}: ${form(l)}`] || 0) + 1;
  rows.push({ f, cast, line: L, feaStored: FS, feaNewborn: FN, linePdf: LP, feaStoredPdf: FSP, feaNewbornPdf: FNP });
}
console.log(JSON.stringify(tally, null, 1));
for (const r of rows) console.log(JSON.stringify(r));
