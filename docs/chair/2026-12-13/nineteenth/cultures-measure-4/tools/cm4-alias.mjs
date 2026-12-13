#!/usr/bin/env node
/**
 * cm4-alias.mjs (CULTURES MEASURE 4; a measure, it changes nothing and writes nothing but stdout).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-alias.mjs <saTipWorktree>
 *
 * THE LEGACY ALIAS (N-12 point 4 (c), the start file's (f)), by execution:
 *   1. A NEW BIRTH: the same seed born with `culture: 'mediterranean'` and with `culture: 'latin'` (a city and a village),
 *      through this base's pipeline: what each stores at `config.culture`, `culturalIdentity.key` and `_config.culture`,
 *      and whether the two records are equal once `_config` is set aside.
 *   2. A RECORD THAT STILL CARRIES THE TOKEN (a town saved by an older build), stood in for by A COPY IN MEMORY of the
 *      latin-born city whose `config.culture` and `culturalIdentity.key` are both `mediterranean`: what it prints through
 *      the gate, the leaf, the door and the label seam (the South Asian lane's tip, from the read-only worktree), beside
 *      the same town read as `latin` and as a town of the five.
 *   3. EVERY TABLE KEYED BY CULTURE that this tool can read directly: whether it holds a `latin` row and a
 *      `mediterranean` row, and what a raw lookup of the token gives.
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const wt = process.argv[2];
const W = (p) => resolve(wt, p); const R = (p) => resolve(ROOT, p);
const { generateSettlementPipeline } = await import(R('src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(R('src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(R('src/store/configSlice.js'));
const { DIALS } = await import(R('tests/components/pageCensusWalk.shared.mjs'));
const L = await import(W('src/domain/display/churchLinesElsewhere.js'));
const G = await import(W('src/domain/display/churchWordCultures.js'));
const C = await import(W('src/domain/display/chainNeedShown.js'));
const S = await import(W('src/domain/display/institutionDisplayName.js'));
const P = await import(R('src/data/cultureProfiles.js'));
const { NAMING_DATA } = await import(R('src/data/namingData.js'));
const { CULTURE_OFFICE_TITLES } = await import(R('src/data/cultureOfficeTitles.js'));
const { FACE_HONORIFICS_BY_CULTURE } = await import(R('src/data/faceHonorifics.js'));
await loadGenerationLawPayloads();
const born = (size, culture) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: size, culture }), null, { seed: `la1-alias-${size}`, customContent: {} });
console.log('## 1. A NEW BIRTH FROM THE TOKEN\n');
console.log('| size | born from | config.culture | culturalIdentity.key | _config.culture | equal to the latin birth, _config aside |'); console.log('|---|---|---|---|---|---|');
const keep = {};
for (const size of ['city', 'village']) {
  const a = born(size, 'mediterranean'); const b = born(size, 'latin'); keep[size] = b;
  const strip = (s) => JSON.stringify({ ...s, _config: undefined });
  for (const [k, s] of [['mediterranean', a], ['latin', b]]) console.log(`| ${size} | ${k} | ${s.config?.culture} | ${s.culturalIdentity?.key} | ${s._config?.culture} | ${k === 'latin' ? '' : strip(a) === strip(b)} |`);
}
console.log('\n## 2. A RECORD THAT STILL CARRIES THE TOKEN, read today (the latin-born city, copied in memory)\n');
const town = keep.city;
const as = (c) => ({ ...town, config: { ...town.config, culture: c }, culturalIdentity: { ...(town.culturalIdentity || {}), key: c } });
const probes = [
  ['the gate (churchWordsHeld)', (r) => String(G.churchWordsHeld(r))],
  ['the leaf: "Tithes are collected."', (r) => L.churchLineShown('Tithes are collected.', r)],
  ['the leaf: "Every parish served."', (r) => L.churchLineShown('Every parish served.', r)],
  ['the leaf: "Brother X, the abbot"', (r) => L.churchLineShown('Brother X, the abbot', r)],
  ['the leaf (titleShownIn): "the bishop"', (r) => String(L.titleShownIn('the bishop', r, 'male'))],
  ['the leaf (churchTagsShown): the bare tag', (r) => JSON.stringify(L.churchTagsShown(['religious', 'church'], r))],
  ['chainNeedShown: "Cathedral repairs"', (r) => C.chainServiceShown('Cathedral repairs', r)],
  ['the door: "Druid Circle"', (r) => L.houseNameShownIn('Druid Circle', r)],
  ['the label seam: "Parish church" (it takes no record)', () => S.institutionDisplayName('Parish church')],
];
console.log('| reader | mediterranean | latin | arabic (a town of the five) |'); console.log('|---|---|---|---|');
for (const [n, f] of probes) console.log(`| ${n} | ${f(as('mediterranean'))} | ${f(as('latin'))} | ${f(as('arabic'))} |`);
console.log('\n## 3. TABLES KEYED BY CULTURE, read with the token raw\n');
const tables = [
  ['cultureProfiles.js CULTURE_PROFILES', P.CULTURE_PROFILES], ['namingData.js NAMING_DATA', NAMING_DATA],
  ['cultureOfficeTitles.js CULTURE_OFFICE_TITLES', CULTURE_OFFICE_TITLES], ['faceHonorifics.js FACE_HONORIFICS_BY_CULTURE', FACE_HONORIFICS_BY_CULTURE],
  ['churchLinesElsewhere.js HOUSE_NAMES_BY_CULTURE["Druid Circle"]', L.HOUSE_NAMES_BY_CULTURE['Druid Circle']],
];
console.log('| table | a latin row | a mediterranean row |'); console.log('|---|---|---|');
for (const [n, t] of tables) console.log(`| ${n} | ${Object.hasOwn(t, 'latin')} | ${Object.hasOwn(t, 'mediterranean')} |`);
console.log(`\nresolveCultureProfileKey('mediterranean') = ${P.resolveCultureProfileKey('mediterranean')}; materializeCulturalIdentity('mediterranean').key = ${P.materializeCulturalIdentity('mediterranean').key}`);
