#!/usr/bin/env node
/**
 * hn3-scan.mjs (HOUSE NAMES MEASURE 3; a measure, it changes nothing under src or tests). A copy of CULTURE NAMES
 * MEASURE 1's `cn-scan.mjs`, changed: a house or face is counted where its cell in this seat's table is NEW (a proposed
 * name), and the old words of a town's lines are this seat's `LINE_TWINS`.
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-3/tools/hn3-scan.mjs <table.tsv> <out.json> [prefix | plan.json]
 *
 * Questions (4) (b) and (5). Births the census plan (`censusPlan(prefix)`, default 'r2', the banked 720), or the rows of a
 * plan file (each `{ seed, size, crisis?, culture }`, a culture forced through the config), through the pipeline alone,
 * as `sa-corpus-scan.mjs` does. Per birth: its culture (`resolveSettlementCulture`), the blend's two keys, its tier, and
 * for each house whose cell in its culture is not TODAY in the table: whether it stands (5, the weight). Then every
 * STORED string of the record is walked (the record as born, arrays generalised to `[]` in the path): a string that names
 * such a house (its key or its seam label, whole) is counted by path, as a sentence where it holds more than the name and
 * as a reference where it is the name alone (4 (b)). Faces: the cast's cards whose `institution.title` is a face the
 * table changes in that culture. Writes JSON; prints the counts.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const imp = (q) => import(resolve(ROOT, q));
const [tsv, out, planArg = 'r2'] = process.argv.slice(2);
if (!tsv || !out) throw new Error('usage: hn3-scan.mjs <table.tsv> <out.json> [prefix | plan.json]');

const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
const { resolveSettlementCulture } = await imp('src/domain/resolveCulture.js');
const seam = await imp('src/domain/display/institutionDisplayName.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
/** culture -> Set of stored names whose cell is not TODAY; culture -> Set of faces likewise */
const changed = new Map();
const changedFaces = new Map();
const nocounter = new Map();
for (const r of rows) if (r.rule === 'NOCOUNTER') { if (!nocounter.has(r.culture)) nocounter.set(r.culture, new Set()); nocounter.get(r.culture).add(r.stored); }
const { LINE_TWINS } = await import('./hn3-proposals.mjs');
/** the old words of a renamed house in a culture, as one test */
const oldOf = (n, k) => { const tw = LINE_TWINS[k]?.[n]; return tw && tw.length ? { test: (t) => tw.some(([re]) => re.test(t)) } : null; };
const oldLines = {}; // culture|house|kind -> Set of towns
for (const r of rows) {
  if (r.rule !== 'NEW') continue;
  const m = r.kind === 'house' ? changed : changedFaces;
  if (!m.has(r.culture)) m.set(r.culture, new Set());
  m.get(r.culture).add(r.stored);
}

await loadGenerationLawPayloads();
const plan = planArg.endsWith('.json') ? JSON.parse(readFileSync(planArg, 'utf8')) : censusPlan(planArg);
const births = [];
const pathCount = {}; // culture|kind|path -> { strings, towns:Set, example }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const row of plan) {
  const cfg = configOf(row, DEFAULT_CONFIG, birthConfig);
  if (row.culture) cfg.culture = row.culture;
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const culture = resolveSettlementCulture(s) || '(none)';
  const names = (Array.isArray(s.institutions) ? s.institutions : []).map((i) => i?.name).filter((n) => typeof n === 'string');
  const mine = changed.get(culture) || new Set();
  const stands = names.filter((n) => mine.has(n));
  const faces = (Array.isArray(s.npcs) ? s.npcs : []).map((c) => c?.institution?.title).filter((t) => typeof t === 'string' && (changedFaces.get(culture) || new Set()).has(t));
  const nc = names.filter((n) => (nocounter.get(culture) || new Set()).has(n));
  for (const inst of Array.isArray(s.institutions) ? s.institutions : []) {
    const re = mine.has(inst?.name) ? oldOf(inst.name, culture) : null;
    if (re && typeof inst.desc === 'string' && re.test(inst.desc)) (oldLines[`${culture}|${inst.name}|description`] ||= new Set()).add(row.seed);
  }
  for (const list of Object.values(s.availableServices || {})) for (const sv of Array.isArray(list) ? list : []) {
    const re = mine.has(sv?.institution) ? oldOf(sv.institution, culture) : null;
    if (re && (re.test(String(sv.name || '')) || re.test(String(sv.desc || '')))) (oldLines[`${culture}|${sv.institution}|service`] ||= new Set()).add(row.seed);
  }
  births.push({ seed: row.seed, culture, sourceKeys: s.culturalIdentity?.sourceKeys || null, tier: s.tier, stands, faces, nc });
  if (!mine.size) continue;
  // the forms a stored string may carry for each changed house of this culture (any house of the catalogue, standing or not)
  const forms = [];
  for (const n of mine) for (const f of new Set([n, seam.institutionDisplayName(n)])) forms.push({ n, f, re: new RegExp(`(^|[^A-Za-z])${esc(f)}($|[^A-Za-z])`, 'i') });
  const walk = (v, path) => {
    if (typeof v === 'string') {
      if (v.length < 4) return;
      for (const { n, f, re } of forms) {
        if (!re.test(v)) continue;
        const kind = v.trim().toLowerCase() === f.toLowerCase() ? 'reference' : 'sentence';
        const key = `${culture}|${kind}|${path}`;
        const c = pathCount[key] || (pathCount[key] = { strings: 0, towns: new Set(), houses: new Set(), example: v.slice(0, 160) });
        c.strings += 1; c.towns.add(row.seed); c.houses.add(n);
        break;
      }
      return;
    }
    if (Array.isArray(v)) { v.forEach((x) => walk(x, `${path}[]`)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
      if (path === 'institutions[]' && k === 'name') continue; // the house's own key, not a sentence
      if (k === 'config' || k === '_config') continue;
      walk(x, path ? `${path}.${k}` : k);
    }
  };
  walk(s, '');
}

// (5) the weight: culture -> house -> tier -> towns
const weight = {};
const perCulture = {};
for (const b of births) {
  perCulture[b.culture] = perCulture[b.culture] || { births: 0, byTier: {} };
  perCulture[b.culture].births += 1;
  perCulture[b.culture].byTier[b.tier] = (perCulture[b.culture].byTier[b.tier] || 0) + 1;
  for (const n of new Set(b.stands)) {
    const w = (weight[b.culture] = weight[b.culture] || {});
    const h = (w[n] = w[n] || {});
    h[b.tier] = (h[b.tier] || 0) + 1;
  }
}
const faceWeight = {};
for (const b of births) for (const t of new Set(b.faces)) {
  const w = (faceWeight[b.culture] = faceWeight[b.culture] || {});
  w[t] = (w[t] || 0) + 1;
}
const stored = Object.entries(pathCount).map(([k, c]) => { const [culture, kind, path] = k.split('|'); return { culture, kind, path, strings: c.strings, towns: c.towns.size, houses: [...c.houses], example: c.example }; })
  .sort((a, b) => a.culture.localeCompare(b.culture) || b.towns - a.towns);
const touched = {};
for (const b of births) { const t = (touched[b.culture] = touched[b.culture] || { births: 0, houses: 0, faces: 0, either: 0 }); t.births += 1; if (b.stands.length) t.houses += 1; if (b.faces.length) t.faces += 1; if (b.stands.length || b.faces.length) t.either += 1; }
const ncWeight = {};
for (const b of births) for (const n of new Set(b.nc)) { const w = ((ncWeight[b.culture] ||= {})[n] ||= {}); w[b.tier] = (w[b.tier] || 0) + 1; }
const oldLineTowns = Object.fromEntries(Object.entries(oldLines).map(([k, v]) => [k, v.size]));
writeFileSync(out, JSON.stringify({ plan: planArg, births: births.length, touched, ncWeight, oldLineTowns, perBirth: births.map((b) => ({ seed: b.seed, culture: b.culture, tier: b.tier, stands: b.stands, faces: b.faces })), perCulture, weight, faceWeight, stored, mixed: births.filter((b) => b.culture === 'mixed').map((b) => ({ seed: b.seed, tier: b.tier, sourceKeys: b.sourceKeys })) }, null, 1));
console.log(`hn3-scan: touched ${JSON.stringify(touched)}`);
console.log(`hn3-scan: ${births.length} births ${JSON.stringify(Object.fromEntries(Object.entries(perCulture).map(([k, v]) => [k, v.births])))}; ${stored.length} stored paths -> ${out}`);
