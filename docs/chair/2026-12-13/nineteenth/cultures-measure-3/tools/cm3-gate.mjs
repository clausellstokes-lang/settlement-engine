#!/usr/bin/env node
/**
 * cm3-gate.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests, and writes nothing but its out file).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-gate.mjs <renderDir> <saTip> <out.json> [--cultures=norse,celtic,germanic]
 *
 * THE GATE'S MEASURE (N-12 point 4 (c); the start file's first duty). <renderDir> is `sab-render.mjs`'s output over this
 * seat's plan (`cm3-plan.mjs`); <saTip> is a READ-ONLY worktree of the South Asian lane's tip, outside this tree, from
 * which the leaf (`src/domain/display/churchLinesElsewhere.js`) is imported as it stands there. Nothing in either tree is
 * changed, the gate's file least of all.
 *
 * For every rendered town of the cultures named: the town is born again through the pipeline alone at this base, with the
 * render's own config (the census dials, the row's size and crisis, and its `over`), and checked equal to the rendered
 * town by its roster of houses. THE COPY: a shallow copy in memory of that record whose culture alone is changed, in both
 * legs `resolveSettlementCulture` reads (`config.culture` and `culturalIdentity.key`), to the blend's key `mixed`, which
 * the gate does not hold (N-12 point 4 (c)); every other field is the town's own object, read and never written.
 * Every printed line of the town (every view the render walked, the print's chapters with them) that carries a word of
 * the church's, the monastery's or the druid's families is handed to the leaf's `churchLineShown(line, copy)`; a line
 * that equals a stored title the leaf twins is handed to `titleShownIn` as well, a line that is a bare tag to `churchTagsShown`,
 * and every line to the gate's two other readers (the description's twins, the service word) in the order the
 * description reader composes them (its twin first, then the leaf). `by` names every reader that changed the line. Each line is written to <out.json> with
 * its town, view, families, the leaf's output, and which of the leaf's phrases matched it (by index and family).
 * The phrase's family is read from the phrase itself: a phrase whose pattern names a druid is the druid's.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { DIALS } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';

const [dirArg, tipArg, outArg, ...flags] = process.argv.slice(2);
const CULTURES = (flags.find((f) => f.startsWith('--cultures=')) || '--cultures=norse,celtic,germanic').split('=')[1].split(',');
const tip = resolve(tipArg);
const leaf = await import(join(tip, 'src/domain/display/churchLinesElsewhere.js'));
const { CHURCH_PHRASES_ELSEWHERE, churchLineShown, titleShownIn, churchTagsShown } = leaf;
// THE GATE'S OTHER TWO READERS, as they stand at the tip: the house description's twins (`institutionDescShown.js ::
// cultureWordsOf`, its owner's page: the stored line's identity, its declared set answered through the door on the
// record) and the chain need's service word (`chainNeedShown.js :: chainServiceShown`).
const { DESC_CHURCH_TWIN_SETS, twinIdentityOf } = await import(join(tip, 'src/domain/display/institutionDescChurchTwins.js'));
const { resolveSibling } = await import(join(tip, 'src/domain/facts/drawDeclared.js'));
const { factsOf } = await import(join(tip, 'src/domain/facts/factsOf.js'));
const { chainServiceShown } = await import(join(tip, 'src/domain/display/chainNeedShown.js'));
/** `institutionDescShown.js :: cultureWordsOf` for the owner's page, outside the six (the gate not held). */
const descTwinOf = (line, record) => {
  const id = twinIdentityOf(line);
  if (id === null) return line;
  const shown = resolveSibling(id, DESC_CHURCH_TWIN_SETS, { facts: () => factsOf(record), poolId: 'institutionDescChurchTwins:DESC_CHURCH_TWIN_SETS', surface: 'institutions', drawKind: 'H' });
  return typeof shown === 'string' && shown !== id ? shown : line;
};

import { FAMILIES } from './cm3-gate-families.mjs';
const familiesOf = (l) => FAMILIES.filter(([, re]) => re.test(l)).map(([k]) => k);
const phraseFamily = (e) => (/druid/i.test(e.re.source) ? 'druid' : 'church');

await loadGenerationLawPayloads();
const dir = resolve(dirArg);
const rows = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8')))
  .filter((t) => CULTURES.includes(t.culture));
const plan = new Map(JSON.parse(readFileSync(join(dir, 'plan.0.json'), 'utf8')).concat(...[1, 2, 3].map((i) => { try { return JSON.parse(readFileSync(join(dir, `plan.${i}.json`), 'utf8')); } catch { return []; } })).map((r) => [r.seed, r]));
const out = []; const mismatch = []; const perTown = [];
for (const t of rows) {
  const row = plan.get(t.seed);
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const town = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const names = (town.institutions || []).map((h) => h.name);
  if (JSON.stringify(names) !== JSON.stringify(t.institutions)) { mismatch.push(t.seed); continue; }
  const copy = { ...town, config: { ...(town.config || {}), culture: 'mixed' }, culturalIdentity: { ...(town.culturalIdentity || {}), key: 'mixed' } };
  let n = 0;
  for (const [view, lines] of Object.entries(t.views)) for (const line of lines) {
    const fams = familiesOf(line);
    if (!fams.length) continue;
    n += 1;
    const hits = CHURCH_PHRASES_ELSEWHERE.map((e, i) => { e.re.lastIndex = 0; const ok = e.re.test(line); e.re.lastIndex = 0; return ok ? i : -1; }).filter((i) => i >= 0);
    // the anchored phrases (^...$) are matched whole at their own call site; inside a composed line they are tried unanchored
    const loose = CHURCH_PHRASES_ELSEWHERE.map((e, i) => (e.re.source.startsWith('^') || e.re.source.endsWith('$')) && new RegExp(e.re.source.replace(/^\^|\$$/g, ''), e.re.flags.replace('g', '')).test(line) && !hits.includes(i) ? i : -1).filter((i) => i >= 0);
    const desc = descTwinOf(line, copy);
    const phrased = churchLineShown(desc, copy);
    const service = chainServiceShown(phrased, copy);
    const tagDropped = churchTagsShown([line.trim()], copy).length === 0;
    const asTitle = titleShownIn(line, copy, 'male');
    const by = [desc !== line && 'desc-twin', phrased !== desc && 'leaf-phrase', service !== phrased && 'service-word', tagDropped && 'tag', asTitle !== line && 'title'].filter(Boolean);
    const shown = tagDropped ? '(the tag is not printed)' : asTitle !== line ? asTitle : service;
    out.push({ seed: t.seed, culture: t.culture, size: t.size, tier: t.tier, view, line, fams, hits, hitFams: [...new Set(hits.map((i) => phraseFamily(CHURCH_PHRASES_ELSEWHERE[i])))], loose, by, shown: shown === line ? null : shown, hasDruidCircle: t.institutions.includes('Druid Circle') });
  }
  perTown.push({ seed: t.seed, culture: t.culture, tier: t.tier, lines: n, institutions: t.institutions });
}
writeFileSync(resolve(outArg), JSON.stringify({ phrases: CHURCH_PHRASES_ELSEWHERE.map((e, i) => ({ i, family: phraseFamily(e), re: String(e.re), lines: e.lines })), perTown, lines: out }));
const by = {}; for (const t of perTown) by[t.culture] = (by[t.culture] || 0) + 1;
console.log(`cm3-gate: ${perTown.length} towns born again and equal to their render ${JSON.stringify(by)}; ${mismatch.length} unequal${mismatch.length ? ` (${mismatch.slice(0, 5).join(', ')})` : ''}; ${out.length} family lines -> ${outArg}`);
process.exit(mismatch.length ? 2 : 0);
