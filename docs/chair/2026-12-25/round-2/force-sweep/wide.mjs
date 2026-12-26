// node wide.mjs <tree> <out> <i> <n> <seeds>
import { writeFileSync } from 'node:fs'; import { towns, tally, SIZES } from './lib.mjs';
const [T, OUT, I, N, SEEDS = '8', PRE = 'mx'] = process.argv.slice(2); const imp = (p) => import(`${T}/${p}`);
const { loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js'); await loadGenerationLawPayloads();
const H = await imp('tests/helpers/round2Force.js'); const { applyTownChange } = await imp('src/domain/townEdit/door.js');
const { buildViewModel } = await imp('src/pdf/lib/viewModel.js'); const { buildJournalPages } = await imp('src/foundry/journalPages.js');
const { defenseSlice } = await imp('src/pdf/lib/viewModelBodySlices.js'); const { deriveSupportingCapabilities } = await imp('src/domain/display/defenseDisplay.js');
const { ready } = await imp('src/domain/editKit/ready/safety.js');
const { liveInstitutions } = await imp('src/domain/institutions/institutionRoster.js'); const { printRecordOf } = await imp('src/domain/display/printRecord.js'); const { composeTonightSheet } = await imp('src/domain/summary/tonightSheet.js'); const { deriveDefenseVulnerabilities } = await imp('src/domain/display/defenseDisplay.js'); const { crisisSummaryForSurface } = await imp('src/domain/crisis/crisisSummaryVantage.js'); const strs = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strs) : []); const map = {}; const cls = {}; const stat = { births: 0, towns: 0, cultures: {} }; let j = -1; const STEP = Number(process.env.STEP || 1); let stepN = Number(I);
for (const z of [...SIZES].reverse()) for (let i = 0; i < Number(SEEDS); i++) { j++; if (j % Number(N) !== Number(I)) continue;
  const b = H.born(i % 3 === 2 ? `x-${['under_siege+occupied', 'occupied+famine', 'occupied+plague_onset'][(i / 3 | 0) % 3]}-${z}-${i + 100}` : `${PRE === 'mx' ? 'b' : PRE}-${z}-${i + 100}`); stat.births++; stat.cultures[b.config?.culture] = 1;
  for (const [k, s] of towns(applyTownChange, b)) { if (stepN++ % STEP) continue; stat.towns++; const key = `${z}-${i} ${k}`; let p; try { p = H.pagesOf(s); } catch (e) { map[`THREW ${String(e.stack).slice(0, 300)}`] = { n: 1, w: {}, k: key }; continue; }
    for (const [name, f] of H.CLASSES) if (f(p, s)) (cls[name] ||= []).push(key);
    for (const w of ['guard', 'safety', 'kinds', 'invasion', 'beasts', 'internal', 'heads', 'drawn', 'headline', 'stability', 'governs', 'power']) tally(map, s, w, key, p[w]);
    tally(map, s, 'box', key, defenseSlice(s).militaryStress?.summary ?? ''); tally(map, s, 'caps', key, deriveSupportingCapabilities(s).map((c) => c.note).join('\n'));
for (const address of ['part:defense.guard', 'part:defense.order']) tally(map, s, 'ready', key, ready({ settlement: s, houses: liveInstitutions(s), address, id: null, field: ['words'] }).map((x) => x.words).join('\n'));
    tally(map, s, 'tonight', key, strs(composeTonightSheet(printRecordOf(s, { audience: 'owner' }), { audience: 'owner' })).join('\n')); tally(map, s, 'weak', key, strs(deriveDefenseVulnerabilities(s)).join('\n')); for (const f of ['cover', 'overview', 'tonight']) tally(map, s, `sum-${f}`, key, [s.stress].flat().filter(Boolean).map((e) => crisisSummaryForSurface(e, s.name, f, undefined, s.id, s) ?? '').join('\n'));
    tally(map, s, 'journal', key, buildJournalPages(buildViewModel({ settlement: printRecordOf(s, { audience: 'owner' }), phase: 'canon' })).map((x) => x.markdown).join('\n'));
  } writeFileSync(`${OUT}.${I}.json`, JSON.stringify({ stat, cls, map })); }
writeFileSync(`${OUT}.${I}.json`, JSON.stringify({ stat, cls, map })); console.log(I, JSON.stringify(stat), Object.keys(map).length, Object.entries(cls).map(([a, v]) => `${v.length} ${a} ${v[0]}`).join('\n'));
