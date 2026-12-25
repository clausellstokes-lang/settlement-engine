/**
 * scripts/sample-words.mjs: WHAT THE WRITTEN WORDS OF THE SAMPLES NEED (SAMPLE WORDS, 2026-12-25).
 *
 *   node scripts/sample-words.mjs            reads each sample's record, works out `needs` for every text of its words file and writes it back
 *   node scripts/sample-words.mjs --check    writes nothing; exit 1 where a file is not what this script gives, or the guard finds a fault
 *   node scripts/sample-words.mjs --fields cnocby   lists the fields that may carry a text, each with its cap and the forge's own words, as JSON entries;
 *                                            after them the lines the powers say, each with who speaks and of whom, for the file's part `powers`
 *
 * THE RECORD IS THE TRUTH: src/data/samples/<name>.record.json, written by scripts/sample-records.mjs. After a change of the forge, that script first.
 *
 * `needs` says which THINGS of the settlement a text speaks of, by their stored names (lib/sampleWords.js :: thingsOf). A thing is found by its stored
 * name and by the names the site prints it under; a person by any part of their name; an institution also by the telling words of its name ("militia"
 * for "Citizen militia"); a tie where both its people are named. A need too many leaves a text out sooner; one too few would tell a reader of what is gone.
 *
 * It also writes src/data/samples/written.js, the list of the samples something is written for: no other file is ever fetched; and names.js, every sample by
 * its id, its name, its size and its address. A sample of data/sampleSettlements.js that has no words file yet is given an empty one.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generateSettlementPipeline } from '../src/generators/generateSettlementPipeline.js';
import { EVERY_SAMPLE } from '../src/data/sampleSettlements.js';
import { birthOf } from '../src/lib/sampleVisit.js';
import { DEFAULT_CONFIG } from '../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../src/domain/density/densityCreateBoundary.js';
import { hasSampleWords, rowOf, textAt, textsOf, thingsOf } from '../src/lib/sampleWords.js';
import { institutionDisplayName, institutionHouseLabel } from '../src/domain/display/institutionDisplayName.js';
import { houseNameShownIn } from '../src/domain/display/churchLinesElsewhere.js';
import { resourceDisplayName, resourceSentenceNoun } from '../src/domain/display/resourceDisplayName.js';
import { goodNamePrinted } from '../src/domain/display/goodNamesPrinted.js';
import { ownNameLabel } from '../src/domain/display/powerOwnName.js';
import { crisisNamePrinted } from '../src/domain/display/crisisNamePrinted.js';
import { readRecord, slugOf } from './sample-records.mjs';
import { capFor, emptyFile, faultsOf, figuresIn, rewrittenPaths, saidRowsOf, SAYS_WORDS } from '../tests/helpers/sampleWordsGuard.js';

await loadGenerationLawPayloads(); // the create boundary's async edge, before the first birth, as the store's lane awaits it

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'samples');
export { slugOf };
export const fileOf = (/** @type {{ name: string }} */ sample) => join(HERE, `${slugOf(sample)}.words.json`);
const WRITTEN_FILE = join(HERE, 'written.js');
const NAMES_FILE = join(HERE, 'names.js');

/** The settlement a sample's own seed and settings make. @param {any} sample @returns {any} */
export function forgeSample(sample) {
  const { seed, config, rolled } = birthOf(sample);
  const forged = generateSettlementPipeline(
    birthConfig({ ...DEFAULT_CONFIG, ...config, ...(rolled ? { _randomizePriorities: true } : {}) }),
    null,
    { seed, customContent: {} },
  );
  return JSON.parse(JSON.stringify(forged)); // as it is kept: a list that stands in two places is two lists
}

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const nameOf = (/** @type {any} */ x) => (typeof x === 'string' ? x : x?.name ?? x?.good ?? '');
/** Words that tell of no one institution. */
const PLAIN = new Set(['multiple', 'common', 'major', 'annual', 'weekly', 'daily', 'resident', 'local', 'small', 'large', 'established', 'official', 'professional', 'commercial', 'specialized',
  'workers', 'district', 'districts', 'quarter', 'house', 'houses', 'households', 'facilities', 'office', 'craft', 'parish', 'citizen', 'sources']);

/** A name in every form a text may take: without its figures and its bracket, and each side of a stroke or an "or". @param {unknown} name @returns {string[]} */
function formsOf(name) {
  const bare = String(name ?? '').replace(/\s*\([^)]*\)/g, '').trim();
  return [...new Set([String(name ?? ''), bare, ...bare.split(/\s*\/\s*|\s+or\s+/)])].filter((n) => n.length > 1);
}
/** The words of an institution's name that tell which one it is. @param {string} name */
const tellingWords = (name) => formsOf(name).flatMap((n) => n.split(/[^\p{L}'\u2019]+/u)).filter((w) => w.length > 4 && !PLAIN.has(w.toLowerCase()));
/** The parts of a person's name, without its small words. @param {string} name */
const partsOfName = (name) => [name, ...name.split(/\s+/).filter((w) => w.length > 2 && /^\p{Lu}/u.test(w) && !['The', 'Junge'].includes(w))];

const flat = (/** @type {string} */ text) => text.normalize('NFC').replaceAll('\u2019', "'").replaceAll('\u2018', "'").toLowerCase();
/** Whether a text says a name, whole words, in the singular or the plural. @param {string} text already flat @param {string} name */
function says(text, name) {
  const n = flat(name).replace(/^the /, '').trim();
  if (n.length < 2) return false;
  const one = n.replace(/ies$/, 'y').replace(/(?<=[^s])s$/, '');
  const any = [...new Set([n, one])].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${any})(?:e?s)?(?![\\p{L}\\p{N}])`, 'u').test(text);
}

/** Every thing of a settlement with the names a text may call it by. @param {any} record @returns {{ thing: string, names: string[] }[]} */
export function namedThings(record) {
  /** @type {{ thing: string, names: string[] }[]} */
  const out = [];
  const add = (/** @type {string} */ kind, /** @type {unknown} */ name, /** @type {unknown[]} */ names) => { out.push({ thing: `${kind}:${name}`, names: names.filter((n) => typeof n === 'string' && n).map(String) }); };
  add('settlement', record.name, [record.name]);
  add('tier', record.tier, [record.tier]);
  for (const i of list(record.institutions)) add('institution', i.name, [...[i.name, institutionDisplayName(i), institutionHouseLabel(i), houseNameShownIn(i, record)].flatMap(formsOf), ...tellingWords(i.name)]);
  for (const p of list(record.npcs)) {
    add('person', p.name, partsOfName(p.name));
    if (p.role) add('role', `${p.name}, ${p.role}`, [p.role]);
  }
  for (const f of list(record.powerStructure?.factions)) { const name = f.faction ?? f.name; add('power', name, [name, ownNameLabel(record, name)]); }
  for (const c of list(record.resourceAnalysis?.resourceConditions)) {
    const printed = String(resourceDisplayName(c.key));
    add('resource', `${c.key}, ${c.condition}`, [String(c.key).replaceAll('_', ' '), c.label, printed, resourceSentenceNoun(c.key), printed.split(' ').at(-1)]);
  }
  const economy = record.economicState || {};
  const goods = (/** @type {string} */ kind, /** @type {any} */ rows) => { for (const g of list(rows)) add(kind, nameOf(g), [nameOf(g), goodNamePrinted(nameOf(g))].flatMap(formsOf)); };
  goods('export', economy.primaryExports);
  goods('import', [...list(economy.primaryImports), ...list(economy.necessityImports)]);
  goods('product', economy.localProduction);
  for (const rows of Object.values(record.availableServices || {})) for (const s of list(rows)) add('service', nameOf(s), [nameOf(s), institutionDisplayName(nameOf(s))].flatMap(formsOf));
  for (const n of [record.neighborRelationship, ...list(record.neighbourNetwork)]) { const name = n?.name ?? n?.neighbourName; if (name) add('neighbour', name, [name]); }
  for (const c of [record.stress].flat()) { const name = c?.label ?? c?.type; if (name) add('crisis', name, [name, crisisNamePrinted(name)]); }
  return out;
}

/** What one text needs, in the order the things stand in the settlement. @param {any} record @param {{ text: string, path?: string, powers?: string[] }} said @returns {string[]} */
export function needsOf(record, { text, path, powers = [] }) {
  const said = flat(text);
  // the settlement's own name says nothing of its houses: "Black Crag" is no black market
  const spoken = record.name ? said.replaceAll(flat(record.name), '.') : said;
  const wanted = new Set(record.name && says(said, record.name) ? [`settlement:${record.name}`] : []);
  const people = new Set();
  for (const { thing, names } of namedThings(record)) {
    // an office is spoken of as "the miller"; the word alone may be the trade
    const hit = thing.startsWith('role:') ? names.some((n) => spoken.includes(flat(n)) && says(spoken, n)) : names.some((n) => says(spoken, n));
    if (!hit) continue;
    wanted.add(thing);
    if (thing.startsWith('person:')) people.add(thing.slice('person:'.length));
  }
  if (figuresIn(text).has(record.population)) wanted.add(`population:${record.population}`);
  for (const t of list(record.relationships)) if (people.has(t.npc1Name) && people.has(t.npc2Name)) wanted.add(`tie:${t.npc1Name} and ${t.npc2Name}, ${t.typeName ?? t.type}`);
  const row = path ? rowOf(record, path) : null;
  if (row) wanted.add(row);
  for (const name of powers) wanted.add(`power:${name}`);
  return [...thingsOf(record)].filter((thing) => wanted.has(thing));
}

/** The file as this script gives it: its `needs` worked out anew. @param {any} record @param {any} file */
export const withNeeds = (record, file) => ({ ...file, needs: Object.fromEntries(textsOf(file).map((said) => [said.key, needsOf(record, said)])) });

/** Every fault of a file: the guard's, and a `needs` that is not what this script gives. @param {any} record @param {any} file @returns {string[]} */
export function faultsOfFile(record, file) {
  const faults = faultsOf(record, file);
  if (Array.isArray(file.words) && JSON.stringify(file.needs) !== JSON.stringify(withNeeds(record, file).needs)) faults.push('needs: not what scripts/sample-words.mjs gives; run it');
  return faults;
}

const asText = (/** @type {any} */ file) => `${JSON.stringify(file, null, 2)}\n`;
/** names.js as this script gives it. */
export const namesModule = (/** @type {ReadonlyArray<{ id: string, name: string, tier: string }>} */ samples) => readFileSync(NAMES_FILE, 'utf8')
  .replace(/\(\[\n[^\]]*\]\)/, `([\n${samples.map((s) => `  { id: '${s.id}', name: '${s.name.replaceAll("'", "\\'")}', tier: '${s.tier}', slug: '${slugOf(s)}' },\n`).join('')}])`);
const writtenModule = (/** @type {string[]} */ ids) => readFileSync(WRITTEN_FILE, 'utf8').replace(/\(\[[^\]]*\]\)/, `([${ids.map((id) => `'${id}'`).join(', ')}])`);

function main() {
  const [flag, only] = process.argv.slice(2);
  if (flag === '--fields') {
    const sample = EVERY_SAMPLE.find((s) => slugOf(s) === only);
    if (!sample) { console.error(`which one: ${EVERY_SAMPLE.map(slugOf).join(', ')}`); process.exit(2); }
    const record = readRecord(sample);
    if (!record) { console.error('it has no record yet: node scripts/sample-records.mjs'); process.exit(2); }
    process.stdout.write(asText([
      ...[...rewrittenPaths(record)].map((path) => ({ path, was: textAt(record, path)?.text, holds: capFor(record, path) })),
      ...saidRowsOf(record).map(({ speaker, of, was }) => ({ speaker, of, was, holds: `${SAYS_WORDS.join(' to ')} words` })),
    ]));
    return;
  }
  const check = flag === '--check';
  let wrong = 0;
  const written = [];
  for (const sample of EVERY_SAMPLE) {
    const name = `${slugOf(sample)}.words.json`;
    if (!existsSync(fileOf(sample))) {
      if (check) { console.error(`${name}: there is none; run this script`); wrong += 1; continue; }
      writeFileSync(fileOf(sample), asText(emptyFile()));
    }
    const text = readFileSync(fileOf(sample), 'utf8');
    const file = JSON.parse(text);
    if (hasSampleWords(file)) written.push(sample.id);
    const record = readRecord(sample);
    if (!record) { console.error(`${name}: the sample has no record yet; run scripts/sample-records.mjs`); wrong += 1; continue; }
    const given = check || !Array.isArray(file.words) ? file : withNeeds(record, file);
    const faults = faultsOfFile(record, given);
    if (check && text !== asText(file)) faults.push('not set as this script sets it; run it');
    if (!check && asText(given) !== text) writeFileSync(fileOf(sample), asText(given));
    faults.forEach((fault) => console.error(`${name}: ${fault}`));
    wrong += faults.length;
    if (!faults.length) console.log(`${name}: ${textsOf(given).length} texts, no fault`);
  }
  for (const [file, module] of [[WRITTEN_FILE, writtenModule(written)], [NAMES_FILE, namesModule(EVERY_SAMPLE)]]) {
    if (module === readFileSync(file, 'utf8')) continue;
    if (check) { console.error(`${basename(file)}: not what this script gives; run it`); wrong += 1; } else writeFileSync(file, module);
  }
  process.exit(wrong ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
