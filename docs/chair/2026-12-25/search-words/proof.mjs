/**
 * THE PROOF of the lane SEARCH WORDS: every player's word of tests/fixtures/dossierSearch/playersWords.js over 72 born
 * settlements (six sizes, every culture, twelve of them under a crisis), by one tree's search.
 *
 *   node docs/chair/2026-12-25/search-words/proof.mjs                    the search of this tree
 *   node docs/chair/2026-12-25/search-words/proof.mjs --search <dir>     the search of another tree (a folder that holds its `src`)
 *   --list      the words that find nothing though it is there, or a wrong thing first, with one settlement each
 *   --eye <n>   n results drawn evenly over all, to be read
 *   --part i/n  one part of the settlements (the parts run side by side; `--json` prints the sums)
 *
 * WHAT IS THERE is read off this tree's own list of the dossier's things: a thing whose name, office or kind (or, where the
 * row says so, text) the row's hand-written pattern matches. RIGHT: a thing that is there is among the results. NOTHING:
 * there, and no result at all. WRONG FIRST: there, and the first result is another thing.
 */
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const at = (dir, path) => import(pathToFileURL(resolve(dir, path)).href);
const { generateSettlementPipeline } = await at(root, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(root, 'src/domain/density/densityCreateBoundary.js');
await loadGenerationLawPayloads(); // a settlement is born as the Forge button bears it
const { DEFAULT_CONFIG } = await at(root, 'src/store/configSlice.js');
const { foldSeat } = await at(root, 'src/domain/openSettlement.js');
const { printRecordOf } = await at(root, 'src/domain/display/printRecord.js');
const { CULTURES } = await at(root, 'src/data/worldFactOptions.js');
const { CHOSEN_ONLY_CULTURES } = await at(root, 'src/data/cultureProfiles.js');
const here = await at(root, 'src/domain/dossier/dossierSearch.js');
const { foldedOf } = await at(root, 'src/domain/dossier/dossierSearchMatch.js');
const { judge } = await at(root, 'tests/fixtures/dossierSearch/judge.js');
const { withHistoryShown } = await at(root, 'src/domain/display/historyShown.js');
const asked = arg('--search') ? await at(resolve(arg('--search')), 'src/domain/dossier/dossierSearch.js') : here;

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = ['under_siege', 'famine', 'plague_onset', 'insurgency', 'succession_void', 'indebted'];
const cultures = [...CULTURES, ...CHOSEN_ONLY_CULTURES];
// `--seed <word>` measures on other settlements than the ones the table was tuned against; `--turn <n>` meets other cultures with other sizes
const seedWord = arg('--seed') || 'players-words';
const turn = Number(arg('--turn') || 0);
export const SETTLEMENTS = Array.from({ length: 72 }, (_, i) => ({
  config: { settType: SIZES[i % 6], culture: cultures[(Math.floor(i / 6 + (i % 6)) + turn) % cultures.length], ...(i % 6 === Math.floor(i / 6 + turn) % 6 ? { selectedStresses: [CRISES[Math.floor(i / 6) % 6]], selectedStressesRandom: false } : {}) },
  seed: `${seedWord}-${i}`,
}));

const [part, parts] = (arg('--part') || '0/1').split('/').map(Number);
const sum = { settlements: 0, crises: 0, asked: 0, there: 0, right: 0, nothing: 0, wrongFirst: 0, missed: 0, notThereEmpty: 0, notThereSome: 0 };
const bad = new Map();
const rows = [];
for (const [i, { config, seed }] of SETTLEMENTS.entries()) {
  if (i % parts !== part) continue;
  const born = foldSeat(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...config }), null, { seed, customContent: {} }));
  const record = printRecordOf(withHistoryShown(born), { audience: 'owner' }); // as OutputContainer hands it to the search
  sum.settlements += 1;
  if ([born.stress].flat().filter(Boolean).length) sum.crises += 1;
  const things = here.enumerateDossierObjects(record, {}).objects;
  const page = asked === here ? { settlement: record, objects: things } : asked.enumerateDossierObjects(record, {});
  for (const { word, verdict, hits, right } of judge(things, foldedOf, (w) => asked.rankDossierObjects(page, w).groups.flatMap((g) => g.objects))) {
    sum.asked += 1;
    if (verdict === 'not there') { if (hits.length) sum.notThereSome += 1; else sum.notThereEmpty += 1; } else {
      sum.there += 1;
      if (verdict === 'NOTHING') sum.nothing += 1; else if (verdict === 'MISSED') sum.missed += 1; else sum.right += 1;
      if (verdict === 'MISSED' || verdict === 'WRONG FIRST') sum.wrongFirst += 1;
      if (verdict !== 'right') {
        const first = hits[0] ? `${hits[0].type}: ${hits[0].names[0] || String(hits[0].text[0]).slice(0, 40)} @${Math.round(hits[0].score)}` : 'nothing';
        const k = `${verdict} | ${word}`;
        const b = bad.get(k) || { n: 0, one: `${config.settType} ${born.name}: ${first} -- there: ${things.filter((o) => right.has(o.key)).slice(0, 2).map((o) => `${o.type}: ${o.names[0]} [${(o.kinds || []).filter(Boolean).join('/')}]`).join(', ')}` };
        b.n += 1; bad.set(k, b);
      }
    }
    rows.push([`${config.settType} ${config.culture}`, word, verdict, hits.length, hits.slice(0, 4).map((o) => `${o.type}: ${o.names[0] || String(o.text[0]).slice(0, 60)}${(o.kinds || [])[0] ? ` [${o.kinds[0]}]` : ''} @${Math.round(o.score)}`).join(' ; ')]);
  }
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ sum, bad: [...bad] }));
else {
  console.log(sum);
  if (process.argv.includes('--list')) for (const [k, b] of [...bad].sort((a, b2) => b2[1].n - a[1].n)) console.log(b.n, k, '|', b.one);
  if (arg('--eye')) { const n = Number(arg('--eye')); for (let k = 0; k < n; k += 1) console.log(rows[Math.floor((k + 0.5) * rows.length / n)].join(' | ')); }
}
