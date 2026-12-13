#!/usr/bin/env node
/**
 * am-naming-ea.mjs (ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-naming-ea.mjs <render-plan.json> <renderDir>
 *
 * Question (2), the naming list (src/data/namingData.js, `east_asian`): its description reads "Chinese, Japanese and
 * Korean medieval influenced". Each East Asian row of the plan is born again through the pipeline alone (the render's
 * config) and its people's names read from the record (`npcs[].name`, drawn by npcGenerator.js :: pickFirst as
 * "<given> <surname>"). Each given name and surname is placed in its language by the list's own blocks (the sets
 * below are the list read by eye; a name the list holds in two blocks counts for both). A HYBRID is a person whose
 * given name and surname share no language. Counted over the record, and checked as printed in the render (the
 * person's full name found in any view). Then: town names whose prefix is a Japanese word (Kita, Nishi) before a
 * Chinese suffix; the list's repeated entries; and which of the culture's own title and office words print at all.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [planPath, renderDir] = process.argv.slice(2);
const { generateSettlementPipeline } = await import(resolve(ROOT, 'src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(resolve(ROOT, 'src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(resolve(ROOT, 'src/store/configSlice.js'));
const { DIALS } = await import(resolve(ROOT, 'tests/components/pageCensusWalk.shared.mjs'));
const { resolveSettlementCulture } = await import(resolve(ROOT, 'src/domain/resolveCulture.js'));
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const { CULTURE_OFFICE_TITLES } = await import(resolve(ROOT, 'src/data/cultureOfficeTitles.js'));
const EA = NAMING_DATA.east_asian;
const JA = new Set('Akira Daisuke Fujio Genji Haruto Ichiro Jiro Kenji Masao Noboru Ren Saburo Takeshi Uto Yuki Souta Haruki Naoki Isamu Hiroshi Daichi Ryota Satoshi Ai Akemi Chiyo Emiko Fumiko Hanako Isako Jun Kazuko Keiko Midori Natsuko Noriko Reiko Sakura Tomoko Umeko Yoko Yoshiko Riko Setsuko Tama Ukon Haruka Natsuki Miho Asuka Koharu Sato Suzuki Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Yamaguchi Matsumoto Inoue Kimura Hayashi Shimizu Yamazaki Kai Hana'.split(' '));
const KO = new Set('Byung Cheol Dong Eun Gwon Ho Hyun Il Jae Jong Jun Ki Min Myung Oh Sang Soo Tae Won Yong Yun Chae Dawon Hana Hyunji Ji Jiyeon Seoyeon Minjung Narae Sohee Sujin Yuna Kim Lee Park Choi Jung Kang Cho Yoon Lim Han Shin Kwon Jang Im Ryu An Bae Song Moon Gang'.split(' '));
const ZH_ALSO = new Set('Dong Jun Yong Yun Han An Song Kang Gang Li Lin Ren Kai Hong Jin Xin'.split(' ')); // names the list holds in its Chinese block too
const langs = (n) => { const out = new Set(); if (JA.has(n)) out.add('ja'); if (KO.has(n)) out.add('ko'); if (ZH_ALSO.has(n) || (!JA.has(n) && !KO.has(n))) out.add('zh'); return out; };
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const rendered = new Map(readdirSync(join(renderDir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => [f.replace(/\.json$/, ''), join(renderDir, 'rows', f)]));
await loadGenerationLawPayloads();
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const byTier = Object.fromEntries(TIERS.map((t) => [t, { people: 0, hybrid: 0, towns: 0, townsHybridPrinted: 0 }]));
const pairs = {}; let people = 0; let hybrid = 0; let printedHybrid = 0; let townsPrintingHybrid = 0; let towns = 0; const townNames = []; const examples = [];
for (const row of plan) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  if (resolveSettlementCulture(s) !== 'east_asian') continue;
  towns += 1; byTier[s.tier].towns += 1; townNames.push(s.name);
  const file = rendered.get(row.seed); const text = file ? Object.values(JSON.parse(readFileSync(file, 'utf8')).views).flat().join('\n') : '';
  let townHyb = false;
  for (const p of s.npcs || []) {
    const [given, ...rest] = String(p.name || '').split(' '); const sur = rest.join(' '); if (!sur) continue;
    people += 1; byTier[s.tier].people += 1;
    const g = langs(given); const f = langs(sur); const shared = [...g].some((l) => f.has(l));
    const key = `${[...g].sort().join('/')} given, ${[...f].sort().join('/')} surname`; pairs[key] = (pairs[key] || 0) + 1;
    if (!shared) { hybrid += 1; byTier[s.tier].hybrid += 1; if (text.includes(p.name)) { printedHybrid += 1; townHyb = true; if (examples.length < 12) examples.push(`${p.name} (${p.gender}, ${row.seed})`); } }
  }
  if (townHyb) { townsPrintingHybrid += 1; byTier[s.tier].townsHybridPrinted += 1; }
}
console.log(`## am-naming-ea over ${towns} East Asian births\n`);
console.log(`- people with a surname: ${people}; HYBRID (given name and surname of no shared language): ${hybrid} (${(100 * hybrid / Math.max(1, people)).toFixed(0)}%); hybrids whose full name prints in the render: ${printedHybrid}; towns printing one: ${townsPrintingHybrid} of ${towns}`);
console.log(`- examples as printed: ${examples.join('; ')}\n`);
console.log('| tier | towns | people | hybrid | towns printing a hybrid |'); console.log('|---|---|---|---|---|');
for (const t of TIERS) console.log(`| ${t} | ${byTier[t].towns} | ${byTier[t].people} | ${byTier[t].hybrid} | ${byTier[t].townsHybridPrinted} |`);
console.log('\n| given name, surname, by language | people |'); console.log('|---|---|');
for (const [k, n] of Object.entries(pairs).sort((a, b) => b[1] - a[1])) console.log(`| ${k} | ${n} |`);
const ratio = { thorp: 0.12, hamlet: 0.2, village: 0.35, town: 0.6, city: 0.8, metropolis: 1 };
console.log('\n| tier | surnames drawn (pickFirst: the list\'s first N) | of them Chinese, Japanese, Korean |'); console.log('|---|---|---|');
for (const t of TIERS) { const n = Math.max(3, Math.round(EA.surnames.length * ratio[t])); const L = EA.surnames.slice(0, n); console.log(`| ${t} | ${n} | ${L.filter((x) => !JA.has(x) && !KO.has(x)).length}, ${L.filter((x) => JA.has(x)).length}, ${L.filter((x) => KO.has(x)).length} |`); }
const dup = (L) => [...new Set(L.filter((x, i) => L.indexOf(x) !== i))];
console.log(`\n- the list's repeated entries: suffixes ${JSON.stringify(dup(EA.settlementSuffixes))}; surnames ${JSON.stringify(dup(EA.surnames))}; male ${JSON.stringify(dup(EA.maleNames))}; female ${JSON.stringify(dup(EA.femaleNames))}; in both given lists ${EA.maleNames.filter((n) => EA.femaleNames.includes(n)).length}`);
console.log(`- town names from a Japanese prefix (Kita, Nishi) before a Chinese suffix: ${townNames.filter((n) => /^(Kita|Nishi)/.test(n)).length} of ${towns} (${townNames.filter((n) => /^(Kita|Nishi)/.test(n)).join(', ')})`);
const all = [...rendered.values()].map((f) => JSON.parse(readFileSync(f, 'utf8'))).filter((t) => t.culture === 'east_asian');
const words = { ...Object.fromEntries(Object.entries(EA.titles).map(([k, w]) => [`title ${k}: ${w}`, w])) };
for (const [fam, lad] of Object.entries(CULTURE_OFFICE_TITLES.east_asian)) for (const w of new Set(Object.values(lad).filter(Boolean).map(String))) words[`office ${fam}: ${w}`] = w;
console.log('\n| the culture\'s own word | towns printing it | printed lines |'); console.log('|---|---|---|');
for (const [label, w] of Object.entries(words)) { const re = new RegExp(`\\b${w}\\b`); let tw = 0; let n = 0; for (const t of all) { let hit = false; for (const ls of Object.values(t.views)) for (const l of ls) if (re.test(l)) { hit = true; n += 1; } if (hit) tw += 1; } console.log(`| ${label} | ${tw} | ${n} |`); }
