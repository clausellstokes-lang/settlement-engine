/**
 * domain/display/gmOnly.js: WHAT ONLY THE GM SEES (the owner's order of 2026-12-26). The one place that holds the rule: for each part of a page and
 * of the record, whether a reader has it. A reader learns what a stranger could see, or be told by anybody in the street; what weighs, rates, ties
 * and foretells is the GM's alone. Seven kinds:
 *   a  a person's flaw                                     b  how strong each power is, and who is stronger than whom
 *   c  who is bound to whom, and who is at odds with whom  d  where the defences are thin, and what the place lacks
 *   e  what the living depends on                          f  every gauge and verdict on the state of the place
 *   g  what a past event left behind
 *
 * THE READER is whom the pages call so today: the private link always, the Gallery while its maker keeps the secrets hidden, and the maker's own look
 * at the page as a reader (`playerView`). A Gallery page whose maker shows the secrets, and the maker's own pages, are not asked anything here. A copy
 * shared before the sharing rules changed keeps what it shows until its maker updates it (`fromBefore`).
 *
 * No page holds a list of its own: it asks `readerHas(part, audience)`. A part that is not in the table is kept back from a reader.
 * Pure: no store, no page, no draw.
 * @enforced-by tests/domain/display/gmOnly.test.js, tests/components/gmOnlyPages.test.jsx
 */

/** @typedef {{ playerView?: boolean, publicDossier?: boolean, fromBefore?: boolean, copy?: boolean }} Audience `copy`: the maker's own page of a settlement they took from a shared page */

/** Every part the pages ask about: the letter of its kind where only the GM has it, `true` where a reader has it too. @type {Readonly<Record<string, string | true>>} */
export const PARTS = Object.freeze({
  // Pages that go whole, their tabs with them
  'tab.substrate': 'f', 'tab.viability': 'f',
  // Overview
  'overview.stability': 'f', 'overview.health': 'f', 'overview.trend': 'f', 'overview.pressure': 'c', 'overview.crisisCourse': 'f', 'overview.conflicts': 'c', 'overview.connection': 'c',
  'overview.prosperity': true, 'overview.safety': true, 'overview.place': true, 'overview.crisis': true, 'overview.tensions': true, 'overview.siteLines': true, 'overview.origin': true,
  // Institutions, Services
  'institutions.backs': 'c', 'institutions.supply': 'e', 'services.reason': 'e', 'services.supply': 'e', 'services.missing': 'd', 'services.standing': 'f', 'services.price': true,
  // Economics
  'economics.head': true, 'economics.trade': true, 'economics.output': 'f', 'economics.weighed': 'e', 'economics.income': 'e', 'economics.marks': 'e', 'economics.needs': 'e',
  'economics.food': 'e', 'economics.chains': 'e', 'economics.shadow': 'f', 'economics.live': 'f',
  // Resources
  'resources.around': true, 'resources.goods': true, 'resources.spent': 'e', 'resources.workings': 'e', 'resources.gaps': 'e', 'resources.value': 'f',
  // Power
  'power.government': true, 'power.ruler': true, 'power.powers': true, 'power.strength': 'b', 'power.standing': 'f', 'power.why': 'c', 'power.contenders': 'b', 'power.behindTheSeat': 'c', 'power.ties': 'c',
  'power.faults': 'f', 'power.succession': 'f', 'power.weighedText': 'b',
  // Defence
  'defense.safety': true, 'defense.works': true, 'defense.posture': 'd', 'defense.guard': 'd', 'defense.threats': 'd', 'defense.food': 'e', 'defense.crime': 'f', 'defense.forces': 'd',
  'defense.capabilities': 'd', 'defense.missing': 'd', 'defense.course': 'f',
  // Magic
  'magic.standing': true, 'magic.risk': 'f', 'magic.uses': 'e', 'magic.reliance': 'e',
  // NPCs
  'npcs.flaw': 'a', 'npcs.strength': 'b', 'npcs.supply': 'e', 'npcs.constraint': 'e', 'npcs.wants': 'c', 'npcs.ties': 'c', 'npcs.place': true, 'npcs.temperament': true, 'npcs.dealing': true,
  // Relationships
  'relationships.neighbours': true, 'relationships.contacts': 'c', 'relationships.ties': 'c',
  // Daily life, Traditions, Rumours
  'dailyLife.food': 'e', 'dailyLife.lines': true, 'traditions.all': true, 'rumors.told': true,
  // History
  'history.founding': true, 'history.events': true, 'history.tensions': true, 'history.weight': 'f', 'history.effects': 'g', 'history.legacy': 'g',
});

/** Whether the rule stands for this audience: a reader's page, and not one from before the rules changed. @param {Audience} [audience] @returns {boolean} */
export const isReader = (audience) => audience?.playerView === true && audience?.fromBefore !== true;

/** The parts that print what stands in the record and work nothing out: on a copy taken from a shared page they say nothing until its new maker writes something there. */
const AS_WRITTEN = Object.freeze(['overview.pressure', 'overview.conflicts', 'overview.connection', 'npcs.flaw', 'npcs.constraint', 'npcs.wants', 'npcs.ties', 'relationships.contacts', 'relationships.ties', 'power.ties', 'history.weight', 'history.effects']);

/** Whether this audience has a part. @param {string} part @param {Audience} [audience] @returns {boolean} */
export const readerHas = (part, audience) => PARTS[part] === true || (!isReader(audience) && (audience?.copy !== true || AS_WRITTEN.includes(part)));

// ── A POWER'S OWN TEXT ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Only what a power does stays. A sentence, or the half of one, that weighs it against another or speaks of its standing goes. The forge's sentences are
// a closed set, so each is written down with what is left of it (`$1`: the words the pattern took); a sentence that stands in no row is left out, so a
// new one of the forge's reaches a reader only by being added here. A text the maker wrote is never handed here.

/** @type {ReadonlyArray<readonly [RegExp, string]>} */
const KEPT_LINES = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  // the whole sentence
  [/^((?:Ordinary residents trusted with the common business|The faithful here, with or without a priest of their own;|They measure the place by how it could be defended|The people who (?:hold land here|run the land for its absent lord) also hold the seat;|Able-bodied residents who take up arms;|Craftspeople set the rules here,|The people who bear arms (?:for the place also run it|here run the place for an army based elsewhere),|The merchants here run the place for a trading company|The clergy here run the place for a great temple|Religious law is the law here;|Town watch; it enforces|Market merchants who profit from|Noble families with land and old privileges;).*)$/, '$1'],
  [/^(The established merchants fund civic works)\b.*$/, '$1.'],
  [/^((?:They drink with their own|Their boots and their steel|People confide in them,|Those who deal with them learn|They sit with the sick,|Traders with goods to shift|Prices and news reach them first,|They seldom raise their voices|When they dislike a thing,|They speak for what is holy|The faithful gather at their call|What is said to them there|They buy, sell and lend,|Cross one of them|Apprentices learn that|Plain dealers,|Others find them quick|They speak of the fields as theirs,|Their word on anything strange|Those who work magic here,|The people who make and mend things here,|They argue over who may practise|You hear them before you meet them|They are asked for charms|They deal in favours,|They have learning to offer,|They keep up appearances|People bring them what they cannot explain,|Its people meet in homes,|Disputes are carried to them,|Those who carry arms on behalf of the place).*)$/, '$1'],
  [/^((?:The breakaway side in the religious schism|It says it has the true teaching|On paper the order to convert|How many of the congregation|The incoming population has begun|They have leaders of a sort,|They have demands,|They hold the debt|Officially it does not exist|A local protection operation;|Criminal network operating in shadows; it keeps).*)$/, '$1'],
  // the half that says what it does
  [/^(The traders of the place; they speak up on prices and tolls)\b.*$/, '$1.'],
  [/^(A (?:small group of|few) traders(?: who come on market days)?; they speak up in small disputes)\b.*$/, '$1.'],
  [/^(The local lord's household; the land and the old duties owed on it give them a claim to rule)\b.*$/, '$1.'],
  [/^(The trades regulate their own production and apprenticeships)\b.*$/, '$1.'],
  [/^(Those who make and mend things here; they are asked about work and prices)\b.*$/, '$1.'],
  [/^(The faith holds no office in the hall)\b.*$/, '$1.'],
  [/^(Gentry families with land nearby; active in local politics)\b.*$/, '$1.'],
  [/^(The village priest is the most educated person for miles)\b.*$/, '$1.'],
  [/^(The ruling class and the merchant class are the same people)\b.*$/, '$1.'],
  [/^No watch or patrol stands here; (those who .*)$/, '^$1'],
  [/^((?:Merchants|Mages|Believers) who act together)\b.*$/, '$1.'],
  [/^(Landed families who act together to keep their rights)\b.*$/, '$1.'],
  [/^Minor landed families\b.*$/, 'Landed families.'],
  [/^(Old blood and old claims to land)\b.*$/, '$1.'],
  [/^(Organized criminal network controls the black market and several informal revenue streams)\b.*$/, '$1.'],
  [/^A rival (criminal network that wants a share of the black market and its takings)\b.*$/, 'A $1.'],
  [/^(Criminal network operating in shadows); controls illicit trade\b.*$/, '$1; it lives by illicit trade.'],
  [/^(A second armed company that wants a share of keeping order here)\b.*$/, '$1.'],
  [/^(External administrative body)\b.*$/, '$1.'],
  [/^(Small groups of people who already knew one another)\b.*$/, '$1.'],
  [/^(Their agent sits in wherever money is decided)\b.*$/, '$1.'],
  [/^(The enslaved people who have risen)\b.*$/, '$1.'],
  [/^(They hold no office yet)\b.*$/, '$1.'],
  [/^(Organized common-population movement)\b.*$/, '$1.'],
  [/^(They are sent for when shouting turns to blows)\b.*$/, '$1.'],
  [/^(They mark the births, the marriages and the burials)\b.*$/, '$1.'],
  [/^(A broken tool or a leaking roof puts anyone in their hands sooner or later)\b.*$/, '$1.'],
  [/^(Those who carry arms here, paid or sworn)\b.*$/, '$1.'],
  [/^(A group of the well-off)\b.*$/, '$1.'],
  [/^(City watch; it answers for keeping order)\b.*$/, '$1.'],
  [/^(City watch; law enforcement and external defence)\b.*$/, '$1.'],
  [/^Merchants with local reach; they trade here\b.*$/, 'Merchants; they trade here.'],
  [/^(?:Merchants with local reach|Dominant commercial class; their capital)\b.*$/, 'Merchants of the place.'],
  [/^Dominant commercial class at a trade nexus; they (set prices, control warehousing)\b.*$/, 'Merchants; they $1.'],
  [/^(International merchant houses controlling port licences and import flows)\b.*$/, '$1.'],
  [/^(Maritime traders and factor houses that control the imports and exports)\b.*$/, '$1.'],
  [/^Hereditary landowners\b.*$/, 'Hereditary landowners.'],
  [/^(Hereditary great families with land grants, court appointments, and dynastic marriage networks)\b.*$/, '$1.'],
  [/^(?:Militarized noble|Landed noble|Old landed|Noble|Landed) families\b.*$/, 'Families with land and old titles.'],
  [/^(Standing army|Part-time armed volunteers)\b.*$/, '$1.'],
  [/^Operationally distinct from the command council: these are (.*, not the officers who govern\.)$/, 'These are $1'],
  [/^Church authority is the formal source .*; (clergy hold both spiritual and temporal jurisdiction\.)$/, '^$1'],
  [/^Church institutions hold direct temporal power; (tithes, land, and courts are all ecclesiastical\.)$/, '^$1'],
  [/^Church holds substantial temporal power; (tithes fund civic works)\b.*$/, '^$1.'],
  [/^(The local clergy serve a real pastoral role)\b.*$/, 'Clergy who serve a pastoral role.'],
  [/^Well-organized (craft guilds) with established trade monopolies\b.*$/, 'Craft guilds, each with a trade of its own.'],
  [/^(Craft masters controlling production standards and apprenticeships|Craft guilds regulating production and apprenticeships)\b.*$/, '$1.'],
  [/^Artisan guilds maintaining standards\b.*$/, 'Artisan guilds maintaining standards.'],
  [/^(Magical practitioners outside the seat hold no office of their own|The arcane interest outside the seat holds no office of its own)\b.*$/, '$1.'],
]));

/** One of the forge's sentences as a reader has it: whole, its half, or nothing. @param {string} sentence @returns {string} */
export function powerLineForReader(sentence) {
  const plain = sentence.trim().replace(/\u2019/g, "'");
  for (const [pattern, kept] of KEPT_LINES) {
    if (!pattern.test(plain)) continue;
    const left = plain.replace(pattern, kept);
    return left.startsWith('^') ? left.charAt(1).toUpperCase() + left.slice(2) : left;
  }
  return '';
}

/** A power's forged text as a reader has it. @param {unknown} text @returns {string} */
export function powerTextForReader(text) {
  return typeof text !== 'string' ? '' : text.split(/(?<=[.!?])\s+/).map(powerLineForReader).filter(Boolean).join(' ');
}

/** What a crisis adds to the government's line, and the half of a line that weighs one voice against another (generators/power/stressFactions.js). */
const GOVERNMENT_WEIGHED = /\s*(?:Both sides of the faith are pressing the government[^.]*\. It has not done so yet\.|The government says it has the revolt under control[^.]*\.)|(?:, and|;) the richest? guilds? (?:have|has) the most say(?=\.)|; the richer the guild, the more say it has(?=\.)/g;
/** How a government decides, as a reader is told. @param {unknown} line @returns {string} */
export const governmentLineForReader = (line) => (typeof line === 'string' ? line.replace(GOVERNMENT_WEIGHED, '').trim() : '');

/** Who runs the settlement, as a reader is told: the government and how it decides, the power in the seat, the ruler. No word of strength, and not why.
 * @template T @param {T} head domain/dossier/seatHead.js's answer @returns {T} */
export function headForReader(head) {
  const h = /** @type {any} */ (head);
  return h && { ...h, modifier: '', why: '', line: governmentLineForReader(h.line), absence: String(h.absence || '').replace('; the succession is unsettled', ''), seat: h.seat && { ...h.seat, strength: '' } };
}

/** The forces a reader sees standing: walls, gates and towers; watches and garrisons (defenseDisplay.js :: deriveArmedForces). */
export const READER_FORCES = Object.freeze(['fortifications', 'standing']);

/** A good as a reader's plain list has it: without the note on what its own ground no longer gives. @template T @param {T} word @returns {T} */
export const goodForReader = (word) => /** @type {T} */ (typeof word === 'string' ? word.replace(/ \([^()]* (?:depleted|exhausted|damaged|cleared)\)/g, '') : word);

export { isReadersCopy };

// ── THE RECORD A READER IS SENT ────────────────────────────────────────────────────────────────────────────────────────────────────────
// What a reader's page does not print is not sent to it either. The copy is BUILT from one table: a key it does not name is left out, whatever wrote it.
// `true` keeps what stands there whole; a table keeps the keys it names, of a list each entry by itself; `*` is every key. The server's twin reads the
// same table (supabase/migrations/274_what_only_the_gm_sees.sql :: _gm_only_kept; held alike by tests/security/gmOnlyServed.pglite.test.js).

const HOUSE = Object.freeze({
  id: true, name: true, category: true, desc: true, source: true, isCustom: true, custom: true, customDefinitionId: true, customDefinitionCategory: true, catalogId: true, status: true,
  tags: true, tier: true, title: true, magicLicense: true, exclusiveGroup: true, _worldPulseInactive: true, _userEdits: true, _authored: true,
});
const SERVICE = Object.freeze({ name: true, storedName: true, desc: true, institution: true, derived: true, custom: true, source: true, isCustom: true, _userEdits: true });
const CRISIS = Object.freeze({ type: true, label: true, colour: true, summary: true });
const NEIGHBOUR = Object.freeze({
  id: true, neighbourId: true, name: true, neighbourName: true, neighbourTier: true, tier: true, relationshipType: true, type: true, sharedHistory: true, cause: true, diplomaticStatus: true,
  tensions: true, opportunities: true, tradeGoods: true, description: true, summary: true,
});

/** @typedef {true | { readonly [key: string]: Kept }} Kept */
/** @type {{ readonly [key: string]: Kept }} */
export const KEPT = Object.freeze({
  id: true, name: true, tier: true, population: true, generatorVersion: true, schemaVersion: true, simulationVersion: true,
  arrivalScene: true, settlementReason: true, thesis: true, dailyLife: true,
  stress: CRISIS,
  config: Object.freeze({ tier: true, settType: true, tradeRouteAccess: true, culture: true, cultureProfileKey: true, magicLevel: true, nearbyResources: true, _densityLawVersion: true, _livingContentLawVersion: true, _seatLawVersion: true, _fortuneLawVersion: true, _troubleLawVersion: true, terrainType: true, terrainOverride: true, customName: true, primaryDeitySnapshot: true, cultDeitySnapshots: true, primaryDeityRef: true, faithProfile: true }),
  availableServices: Object.freeze({ '*': SERVICE }),
  institutions: HOUSE,
  npcs: Object.freeze({
    id: true, name: true, role: true, title: true, category: true, secret: true, whereabouts: true, replacedNpc: true, ousted: true, _userEdits: true, _authored: true,
    personality: Object.freeze({ dominant: true, ideal: true, ideals: true }), presentation: Object.freeze({ disposition: true, behaviour: true }),
    institution: Object.freeze({ kind: true, key: true, name: true, family: true, title: true, veiled: true }), memberships: Object.freeze({ power: true, rank: true, title: true, veiled: true }),
  }),
  economicState: Object.freeze({
    prosperity: true, economicComplexity: true, tradeAccess: true, safetyProfile: Object.freeze({ safetyLabel: true }),
  }),
  defenseProfile: Object.freeze({ institutions: Object.freeze({ walls: HOUSE, garrison: HOUSE, militia: HOUSE, watch: HOUSE }) }),
  resourceAnalysis: Object.freeze({ terrain: true, economicStrengths: true }),
  powerStructure: Object.freeze({
    governingName: true, government: true,
    factions: Object.freeze({ id: true, faction: true, name: true, category: true, kind: true, desc: true, isGoverning: true, hidden: true, own: true, _userEdits: true, _authored: true }),
    seat: Object.freeze({
      v: true, from: true, kind: true, sex: true, way: true, box: true, name: true, title: true, desc: true, first: true, vacant: true, verdicts: true,
      crisis: Object.freeze({ government: Object.freeze({ name: true, title: true, desc: true }) }),
    }),
  }),
  history: Object.freeze({
    age: true, founding: true, historicalCharacter: true,
    historicalEvents: Object.freeze({ id: true, name: true, type: true, templateType: true, yearsAgo: true, description: true, _userEdits: true, _authored: true }),
    eventsTimeline: Object.freeze({ year: true, yearsAgo: true, name: true, type: true }),
    currentTensions: Object.freeze({ id: true, name: true, type: true, description: true, factions: true, _userEdits: true, _authored: true }),
  }),
  neighbourNetwork: NEIGHBOUR, neighborRelationship: NEIGHBOUR,
  publicProse: Object.freeze({ v: true, law: true, for: true, cut: true, blocks: true, ownWords: true }),
  goneInstitutions: true,
});

/** @param {unknown} value @param {Kept} kept @returns {unknown} */
function keptOf(value, kept) {
  if (kept === true || !value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((entry) => keptOf(entry, kept));
  return Object.fromEntries(Object.entries(value).flatMap(([key, child]) => { const of = Object.hasOwn(kept, key) ? kept[key] : kept['*']; return of ? [[key, keptOf(child, of)]] : []; }));
}

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** The words drawn for a reader at the save, in the place of the maker's desks: before anything else is done with the record, so that every rule that
 * takes words off a shared page finds them where it looks. A record saved without them has none, and its page is silent there until its next save.
 * @template T @param {T} record @returns {T} */
export function withReadersWords(record) {
  if (!isRec(record) || /** @type {any} */ (record).publicProse?.for === 'reader') return record;
  const stamped = /** @type {any} */ (record).publicProse; const { blocks: _makers, reader, ...stamp } = isRec(stamped) ? stamped : {};
  return /** @type {T} */ ({ ...record, publicProse: { ...stamp, for: 'reader', blocks: isRec(reader) ? reader : {} } });
}

/** A shared record as a reader is sent it: nothing but what the table keeps, each power's text the one drawn for a reader. A new record; the one given is not changed.
 * @param {any} record the record after every other rule, `withReadersWords` among the first @returns {any} */
export function readersCopy(record) {
  if (!isRec(record)) return record;
  const out = /** @type {any} */ (structuredClone(keptOf(record, KEPT)));
  pruneUserEdits(out, { bare: true }); // a field that went takes its entry in the ledger of edits with it
  if (isReadersCopy(record)) return out; // laid already: the maker's own words may stand there now
  const { [POWERS_SITE]: powers, [SCENE_SITE]: scene, [LINES_SITE]: lines, ...blocks } = isRec(out.publicProse?.blocks) ? out.publicProse.blocks : {};
  out.publicProse = { ...(isRec(out.publicProse) ? out.publicProse : {}), for: 'reader', cut: true, blocks };
  const now = new Map((Array.isArray(lines) ? lines : []).filter((row) => isRec(row) && typeof row.was === 'string' && typeof row.now === 'string').map((row) => [row.was, row.now]));
  const said = (/** @type {any} */ row, /** @type {string} */ key) => (isRec(row) && now.has(row[key]) ? { ...row, [key]: now.get(row[key]) } : row);
  if (now.size && isRec(out.availableServices)) for (const [kind, rows] of Object.entries(out.availableServices)) if (Array.isArray(rows)) out.availableServices[kind] = rows.map((row) => said(row, 'desc'));
  if (now.size && Array.isArray(out.history?.currentTensions)) out.history.currentTensions = out.history.currentTensions.map((/** @type {any} */ row) => said(row, 'description'));
  const around = blocks['reader:grounds']?.around;
  if (isRec(out.config)) delete out.config.nearbyResources;
  if (isRec(out.config) && Array.isArray(around)) out.config.nearbyResources = around.filter((/** @type {unknown} */ key) => typeof key === 'string');
  const seat = out.powerStructure?.seat;
  for (const home of [seat, seat?.crisis?.government]) if (isRec(home) && typeof home.desc === 'string') home.desc = governmentLineForReader(home.desc);
  if (typeof out.arrivalScene === 'string' && typeof scene === 'string') out.arrivalScene = scene;
  if (Array.isArray(out.powerStructure?.factions)) {
    const told = new Map((Array.isArray(powers) ? powers : []).filter(isRec).map((row) => [row.faction, row.desc]));
    out.powerStructure.factions = out.powerStructure.factions.map((/** @type {any} */ row) => (isRec(row) && Object.hasOwn(row, 'desc') ? { ...row, desc: typeof told.get(row.faction) === 'string' ? told.get(row.faction) : '' } : row));
  }
  return out;
}
/** Where the save lays the powers' texts for a reader: a list of a name and its words, since a name is never a key. */
export const POWERS_SITE = 'reader:powers';
/** Where it lays the arrival scene as a page prints it. */
export const SCENE_SITE = 'reader:scene';
/** Where it lays the stored lines a page prints otherwise because of what a reader is not sent: `{ was, now }`, of a service's text and a tension's. */
export const LINES_SITE = 'reader:lines';
import { isReadersCopy } from './readersCopyMark.js';
import { pruneUserEdits } from './publicSafe.js';
