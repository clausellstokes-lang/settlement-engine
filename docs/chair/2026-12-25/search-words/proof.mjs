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
const { DEFAULT_CONFIG } = await at(root, 'src/store/configSlice.js');
const { foldSeat } = await at(root, 'src/domain/openSettlement.js');
const { printRecordOf } = await at(root, 'src/domain/display/printRecord.js');
const { CULTURES } = await at(root, 'src/data/worldFactOptions.js');
const { CHOSEN_ONLY_CULTURES } = await at(root, 'src/data/cultureProfiles.js');
const here = await at(root, 'src/domain/dossier/dossierSearch.js');
const { foldedOf } = await at(root, 'src/domain/dossier/dossierSearchMatch.js');
const { PLAYERS_WORDS, SEAT } = await at(root, 'tests/fixtures/dossierSearch/playersWords.js');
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

const ASKED_BY_NOUN = new Set(['rumour', 'hook', 'tradition', 'crisis', 'tension', 'conflict', 'event']);
const patterns = new Map();
const begins = (/** @type {RegExp} */ p) => { if (!patterns.has(p)) patterns.set(p, new RegExp(`(?<![a-z0-9])(?:${p.source})`)); return patterns.get(p); };

const [part, parts] = (arg('--part') || '0/1').split('/').map(Number);
const sum = { settlements: 0, crises: 0, asked: 0, there: 0, right: 0, nothing: 0, wrongFirst: 0, missed: 0, notThereEmpty: 0, notThereSome: 0 };
const bad = new Map();
const rows = [];
for (const [i, { config, seed }] of SETTLEMENTS.entries()) {
  if (i % parts !== part) continue;
  const born = foldSeat(generateSettlementPipeline({ ...DEFAULT_CONFIG, ...config }, null, { seed, customContent: {} }));
  const record = printRecordOf(born, { audience: 'owner' });
  sum.settlements += 1;
  if ([born.stress].flat().filter(Boolean).length) sum.crises += 1;
  const things = here.enumerateDossierObjects(record, {}).objects;
  const page = asked === here ? { settlement: record, objects: things } : asked.enumerateDossierObjects(record, {});
  const seat = things.find((o) => o.type === 'seat');
  for (const row of PLAYERS_WORDS) {
    const right = new Set(things.filter((o) => {
      if (row.named === SEAT) return o === seat || (o.type === 'npc' && o.names.includes(seat?.meta.holder)) || (o.type === 'faction' && o.names.includes(seat?.meta.power));
      // the past and a plot hook only mention a thing, but where the row asks for the past or for work
      const f = foldedOf(o);
      const label = [...f.names.map((n) => n.replace(/^(?:the|a) /, '')), ...f.kinds, ...(ASKED_BY_NOUN.has(o.type) ? f.nouns : [])].join(' \u0001 ');
      const mentions = (o.type === 'event' && !/histor|\bwar\\b|plague|famine/.test(row.named.source)) || (o.type === 'hook' && !/plot hook/.test(row.named.source));
      return (!mentions && begins(row.named).test(label)) || (!!row.text && begins(row.text).test(f.text));
    }).map((o) => o.key));
    for (const word of row.words) {
      const { groups } = asked.rankDossierObjects(page, word);
      const hits = groups.flatMap((g) => g.objects);
      sum.asked += 1;
      const first = hits[0] ? `${hits[0].type}: ${hits[0].names[0] || String(hits[0].text[0]).slice(0, 40)} @${Number(hits[0].score.toFixed(2))}` : 'nothing';
      const say = (kind) => { const k = `${kind} | ${word}`; const b = bad.get(k) || { n: 0, one: `${config.settType} ${born.name}: ${first} -- there: ${things.filter((o) => right.has(o.key)).slice(0, 2).map((o) => `${o.type}: ${o.names[0]} [${(o.kinds || []).filter(Boolean).join('/')}]`).join(', ')}` }; b.n += 1; bad.set(k, b); };
      let verdict = 'not there';
      if (!right.size) { if (hits.length) sum.notThereSome += 1; else sum.notThereEmpty += 1; }
      else {
        sum.there += 1;
        if (!hits.length) { sum.nothing += 1; verdict = 'NOTHING'; say(verdict); }
        else if (!hits.some((o) => right.has(o.key))) { sum.missed += 1; verdict = 'MISSED'; say(verdict); }
        else { sum.right += 1; verdict = 'right'; if (!right.has(hits[0].key)) { verdict = 'WRONG FIRST'; say(verdict); } }
        if (hits.length && !right.has(hits[0].key)) sum.wrongFirst += 1;
      }
      rows.push([`${config.settType} ${config.culture}`, word, verdict, hits.length, hits.slice(0, 3).map((o) => `${o.type}: ${o.names[0] || ''} @${Number(o.score.toFixed(2))}`).join(' ; ')]);
    }
  }
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ sum, bad: [...bad] }));
else {
  console.log(sum);
  if (process.argv.includes('--list')) for (const [k, b] of [...bad].sort((a, b2) => b2[1].n - a[1].n)) console.log(b.n, k, '|', b.one);
  if (arg('--eye')) { const n = Number(arg('--eye')); for (let k = 0; k < n; k += 1) console.log(rows[Math.floor((k + 0.5) * rows.length / n)].join(' | ')); }
}
