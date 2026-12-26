/**
 * sampleWords.js: A SAMPLE'S OWN SETTLEMENT WITH ITS WRITTEN WORDS LAID ON (SAMPLE WORDS, 2026-12-25).
 *
 * `src/data/samples/<name>.words.json` holds what was written by hand for the settlement "Visit <name>" opens:
 *   words            [{ path, was, text }]: `path` the field's place in the record, dotted; `was` the forge's own text there
 *   thesis, notes, dailyLife, identityMarkers, frictionPoints, connectionsMap, dmCompass: in the shapes the narration service returns
 *   powers           { <the power that speaks>: { <whom it speaks of>: { was, text } } }: a power by its name in the record, itself as "self", the settlement
 *                    as "place"; `was` the row's own text (domain/display/powerSays.js). The rows are chosen as a page prints them, so there each text is held
 *                    against its row (domain/display/writtenWords.js :: saysAsWritten); here only the things it needs are asked for
 *   needs            { <text's own key>: [<thing>, ...] }: the things of the settlement each text speaks of, written by scripts/sample-words.mjs
 *
 * A VISITOR'S SETTLEMENT IS THEIRS TO CHANGE, so a text is laid on only while it is still true of what stands: its `was` is letter for letter
 * what the record says at that place, and every thing it needs still stands. What speaks of something that has gone is left out.
 * The record is never touched, nothing written is stored or sent, and no rule reads it.
 *
 * What a file may hold is held by tests/data/sampleWords.test.js. Pure: the script, the tests and the page read it.
 */
import { NPC_UNAVAILABLE_STATUSES } from '../domain/entities/npcs.js';
import { isLiveInstitution } from '../domain/institutions/institutionRoster.js';

const isText = (/** @type {unknown} */ v) => typeof v === 'string' && v.trim().length > 0;
const isObject = (/** @type {unknown} */ v) => !!v && typeof v === 'object' && !Array.isArray(v);
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v : []);

/**
 * The string at `path`, and the record that carries it. Null where the path leads to no string.
 * @param {any} record @param {unknown} path @returns {{ holder: any, key: string, text: string } | null}
 */
export function textAt(record, path) {
  if (typeof path !== 'string' || !path) return null;
  const keys = path.split('.');
  const key = /** @type {string} */ (keys.pop());
  let holder = record;
  for (const k of keys) {
    if (!holder || typeof holder !== 'object' || !Object.hasOwn(holder, k)) return null;
    holder = holder[k];
  }
  if (!holder || typeof holder !== 'object' || !Object.hasOwn(holder, key)) return null;
  return typeof holder[key] === 'string' ? { holder, key, text: holder[key] } : null;
}

/** Whether a place of the record says these very words. @param {any} record @param {unknown} path @param {unknown} words */
const stands = (record, path, words) => { const at = textAt(record, path); return !!at && at.text === words; };

/** What a text of the lists says, as one string: a grievance's party and matter, a connection's four parts. @param {any} v @returns {string} */
const said = (v) => (typeof v === 'string' ? v : isObject(v) ? Object.values(v).filter(isText).join('\n') : '');

/** An entry of `words` under its key. @param {any} entry */
function entryOf(entry) {
  const { path, text } = entry || {};
  return { key: `words.${path}`, text: said(text), path: String(path) };
}

/**
 * Every text of a words file, by its own key: the key its `needs` stand under.
 * @param {any} words @returns {{ key: string, text: string, path?: string, powers?: string[] }[]} `powers`: who speaks and who is spoken of, by name
 */
export function textsOf(words) {
  const file = isObject(words) ? words : {};
  const compass = isObject(file.dmCompass) ? file.dmCompass : {};
  const under = (/** @type {string} */ part, /** @type {any} */ v) => Object.keys(isObject(v) ? v : {}).map((k) => ({ key: `${part}.${k}`, text: said(v[k]) }));
  const rows = (/** @type {string} */ part, /** @type {unknown} */ v) => list(v).map((row, i) => ({ key: `${part}.${i}`, text: said(row) }));
  return [
    ...list(file.words).map(entryOf),
    { key: 'thesis', text: said(file.thesis) },
    ...under('notes', file.notes),
    ...under('dailyLife', file.dailyLife),
    ...rows('identityMarkers', file.identityMarkers),
    ...rows('frictionPoints', file.frictionPoints),
    ...rows('connectionsMap', file.connectionsMap),
    ...rows('dmCompass.hooks', compass.hooks),
    ...rows('dmCompass.redFlags', compass.redFlags),
    { key: 'dmCompass.twist', text: said(compass.twist) },
    ...Object.entries(isObject(file.powers) ? file.powers : {}).flatMap(([speaker, rows]) => Object.entries(isObject(rows) ? rows : {})
      .map(([of, row]) => ({ key: `powers.${speaker}.${of}`, text: said(row?.text), powers: ['self', 'place'].includes(of) ? [speaker] : [speaker, of] }))),
  ].filter(({ text }) => isText(text));
}

/** Whether anything is written at all: an empty file changes nothing anywhere. @param {any} words @returns {boolean} */
export const hasSampleWords = (words) => textsOf(words).length > 0;

/** Whether a person is there to be spoken of: alive, not sent away or locked up, and nobody's hostage. @param {any} p */
const isHere = (p) => !!p && !NPC_UNAVAILABLE_STATUSES.includes(/** @type {any} */ (String(p.status ?? '').toLowerCase())) && p.whereabouts?.state !== 'hostage';
const nameOf = (/** @type {any} */ x) => (typeof x === 'string' ? x : x?.name ?? x?.good ?? '');
/** A power's row names it by `faction`. @param {any} x */
const powerOf = (x) => x?.faction ?? x?.name ?? '';

/** The rows whose place a path counts by number: the row that stands there is named, so a text is never laid on its neighbour's. */
const ROWS = /** @type {const} */ ([
  ['institutions', (/** @type {any} */ s) => s.institutions, nameOf],
  ['npcs', (/** @type {any} */ s) => s.npcs, nameOf],
  ['powerStructure.factions', (/** @type {any} */ s) => s.powerStructure?.factions, powerOf],
  ['history.historicalEvents', (/** @type {any} */ s) => s.history?.historicalEvents, nameOf],
]);

/** The row a path stands in, as a thing, or null where it stands in none. @param {any} record @param {string} path @returns {string | null} */
export function rowOf(record, path) {
  for (const [at, rows, called] of ROWS) {
    const [, i] = path.startsWith(`${at}.`) ? path.slice(at.length).split('.') : [];
    if (i !== undefined && list(rows(record))[Number(i)]) return `row:${at}.${i}:${called(list(rows(record))[Number(i)])}`;
  }
  return null;
}

/**
 * Where the house or the person a text was written for stands now, by its name: one that has moved up because another before it has gone is still the same.
 * Null where the thing is no such row, or its name is not there once. A power's place is its rank and an event's its time: their texts stay with the place.
 * @param {any} record @param {string} thing @returns {{ list: string, i: number } | null}
 */
function rowNow(record, thing) {
  const [, at, i, name] = /^row:(institutions|npcs)\.(\d+):(.+)$/s.exec(thing) || [];
  if (!at) return null;
  const names = list(record[at]).map(nameOf);
  const n = names[Number(i)] === name ? Number(i) : names.indexOf(name);
  return n === Number(i) || (n >= 0 && names.lastIndexOf(name) === n) ? { list: at, i: n } : null;
}

/** The place of a text in the settlement as it stands: its own, or where its house or person has moved to. @param {any} record @param {string} path @param {string[]} needs */
function placeNow(record, path, needs) {
  const row = needs.map((thing) => rowNow(record, thing)).find(Boolean);
  return row ? path.replace(/^\w+\.\d+/, `${row.list}.${row.i}`) : path;
}

/**
 * Every thing that stands in a settlement now, by its stored name, each as `kind:name`. The kinds: `settlement`, `tier`, `population`,
 * `institution`, `person`, `role` (who holds what), `power`, `resource` (with its state), `export`, `import`, `product`, `service`, `tie`,
 * `neighbour`, `crisis`, and `row` (which one stands at a numbered place).
 * @param {any} record @returns {Set<string>}
 */
export function thingsOf(record) {
  const out = new Set();
  if (!record || typeof record !== 'object') return out;
  const add = (/** @type {string} */ kind, /** @type {unknown} */ name) => { if (name != null && name !== '') out.add(`${kind}:${name}`); };
  add('settlement', record.name);
  add('tier', record.tier);
  add('population', record.population);
  for (const x of list(record.institutions)) if (isLiveInstitution(x)) add('institution', nameOf(x));
  for (const x of list(record.npcs)) if (isHere(x)) { add('person', nameOf(x)); if (isText(x.role)) add('role', `${nameOf(x)}, ${x.role}`); }
  for (const x of list(record.powerStructure?.factions)) add('power', powerOf(x));
  for (const x of list(record.resourceAnalysis?.resourceConditions)) add('resource', `${x?.key}, ${x?.condition}`);
  const economy = record.economicState || {};
  for (const x of list(economy.primaryExports)) add('export', nameOf(x));
  for (const x of [...list(economy.primaryImports), ...list(economy.necessityImports)]) add('import', nameOf(x));
  for (const x of list(economy.localProduction)) add('product', nameOf(x));
  for (const group of Object.values(record.availableServices || {})) for (const x of list(group)) add('service', nameOf(x));
  for (const x of list(record.relationships)) if (x?.npc1Name && x?.npc2Name) add('tie', `${x.npc1Name} and ${x.npc2Name}, ${x.typeName ?? x.type}`);
  for (const x of [record.neighborRelationship, ...list(record.neighbourNetwork)]) add('neighbour', x?.name ?? x?.neighbourName);
  for (const x of [record.stress].flat()) add('crisis', x?.label ?? x?.type);
  for (const [at, rows, called] of ROWS) list(rows(record)).forEach((x, i) => add('row', `${at}.${i}:${called(x)}`));
  return out;
}

/** Whether the maker typed the words that stand at `path` themselves (`_userEdits`, domain/userEdits.js): theirs stand, whatever they say. @param {any} record @param {string} path */
function typedByTheMaker(record, path) {
  const keys = path.split('.');
  let at = record;
  for (let i = 0; i < keys.length && at && typeof at === 'object'; i += 1) {
    if (isObject(at._userEdits) && Object.hasOwn(at._userEdits, keys.slice(i).join('.'))) return true;
    at = at[keys[i]];
  }
  return false;
}

/**
 * The other places of a record that hold the same field of the same thing: an institution stands in the defence profile too, a conflict of the
 * powers in the settlement's own list. A text written for the one stands in both. @param {any} record @param {string} path @returns {string[]}
 */
function twinsOf(record, path) {
  const [, home, i, key] = /^(institutions|powerStructure\.conflicts)\.(\d+)\.(\w+)$/.exec(path) || [];
  if (!home) return [];
  const row = (home === 'institutions' ? record.institutions : record.powerStructure.conflicts)[Number(i)];
  const lists = home === 'institutions' ? Object.entries(record.defenseProfile?.institutions || {}).map(([kind, rows]) => [`defenseProfile.institutions.${kind}`, rows]) : [['conflicts', record.conflicts]];
  const same = (/** @type {any} */ x) => x?.[key] === row[key] && (home === 'institutions' ? nameOf(x) === nameOf(row) : String(x?.parties) === String(row.parties));
  return lists.flatMap(([at, rows]) => list(rows).flatMap((x, n) => (same(x) ? [`${at}.${n}.${key}`] : [])));
}

/**
 * What of a words file is still true of a settlement: the places where a text stands instead of the forge's own, and the parts beside
 * them by the names the pages read (`thesis`, `narrativeNotes`, `identityMarkers`, `frictionPoints`, `connectionsMap`, `dmCompass`, and
 * the hours as `narratedDay`), only those that hold something; and `says`, what is written for the powers' lines. Null where nothing is left.
 * @param {any} record @param {any} words
 * @returns {{ places: { path: string, text: string }[], parts: Record<string, any>, says: import('../domain/display/writtenWords.js').WrittenSays | null } | null}
 */
export function standingWords(record, words) {
  if (!record || typeof record !== 'object' || !hasSampleWords(words)) return null;
  const things = thingsOf(record);
  const written = new Set(textsOf(words).map(({ key }) => key).filter((key) => {
    const needs = Object.hasOwn(words.needs || {}, key) ? words.needs[key] : null;
    return Array.isArray(needs) && needs.every((thing) => things.has(thing) || rowNow(record, thing) !== null);
  }));
  const rows = (/** @type {string} */ part, /** @type {unknown} */ v) => list(v).filter((_, i) => written.has(`${part}.${i}`));
  const under = (/** @type {string} */ part, /** @type {any} */ v) => Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([k]) => written.has(`${part}.${k}`)));

  const places = list(words.words).filter(({ path }) => written.has(`words.${path}`)).map((entry) => ({ ...entry, path: placeNow(record, entry.path, words.needs[`words.${entry.path}`]) }))
    .filter(({ path, was }) => stands(record, path, was) && !typedByTheMaker(record, path))
    .flatMap(({ path, text }) => [path, ...twinsOf(record, path)].map((at) => ({ path: at, text })));
  const compass = {
    hooks: rows('dmCompass.hooks', words.dmCompass?.hooks),
    redFlags: rows('dmCompass.redFlags', words.dmCompass?.redFlags),
    twist: written.has('dmCompass.twist') ? words.dmCompass.twist : '',
  };
  const parts = Object.fromEntries(Object.entries({
    thesis: written.has('thesis') ? words.thesis : '',
    narrativeNotes: under('notes', words.notes),
    narratedDay: under('dailyLife', words.dailyLife),
    identityMarkers: rows('identityMarkers', words.identityMarkers),
    frictionPoints: rows('frictionPoints', words.frictionPoints),
    connectionsMap: rows('connectionsMap', words.connectionsMap),
    dmCompass: compass.hooks.length || compass.redFlags.length || compass.twist ? compass : '',
  }).filter(([, part]) => Object.keys(part).length > 0));
  const says = Object.fromEntries(Object.entries(isObject(words.powers) ? words.powers : {}).map(([speaker, of]) => [speaker, under(`powers.${speaker}`, of)]).filter(([, of]) => Object.keys(of).length > 0));
  const saysAny = Object.keys(says).length > 0;
  return places.length || Object.keys(parts).length || saysAny ? { places, parts, says: saysAny ? says : null } : null;
}

/**
 * The narrated copy: the whole record again with everything that is still true of it laid on, as the narration service would hand it
 * back. For the home page's fixture, the script and the tests; the dossier's pages keep the record itself and read the texts beside it
 * (domain/display/writtenWords.js), so that no rule is ever handed this copy. The powers' lines stand in no field, so the copy holds none of theirs.
 * Null where nothing is left to lay on.
 * @param {any} record @param {any} words @returns {any}
 */
export function narratedSample(record, words) {
  const standing = standingWords(record, words);
  if (!standing) return null;
  const copy = structuredClone(record);
  for (const { path, text } of standing.places) { const at = textAt(copy, path); if (at) at.holder[at.key] = text; }
  return Object.assign(copy, structuredClone(standing.parts));
}
