/**
 * dossierSearch.js — THE DOSSIER SEARCH, its pure half (RULINGS-CROSS X-19, corrected by
 * X-19b: "the results should be whatever object exists within the dossier ... this is to be
 * a one stop shop").
 *
 * A result is one of the dossier's OWN objects: a person, an institution, a service, a
 * faction, a tie, a conflict, a neighbour, an event, a tension, a tradition, a plot hook, a
 * worked resource. This module only FINDS them; the view mounts each one through the same
 * component and props its tab gives it (components/dossier/DossierSearchResults.jsx). So
 * every object here carries the RAW record its tab renders, never a summary of it (R2).
 *
 *   enumerateDossierObjects(settlement, viewer, options) -> { settlement, objects }
 *   rankDossierObjects(enumeration, query, options)      -> { total, groups }
 *   searchDossier(settlement, query, viewer, options)    -> both, in one call
 *
 * The indexed families (people, factions, institutions, events) come off
 * `entityLinks.js :: buildDossierEntityIndex`, so a result carries the index id the
 * navigator lands on, and the owning tab is `TYPE_TO_TAB`'s. The families the index does not
 * hold (ties, conflicts, tensions, traditions, hooks, services, worked resources) are read
 * from the same fields their tabs read.
 *
 * RANKING (X-19, kept by X-19b; the steps since 2026-12-25 in the head of dossierSearchMatch.js): the thing itself, by its
 * name, its office or its kind, then what the table's own words find, then a text that only mentions the word. Who rules is
 * read from the record (`seat`, dossierSearchPages.js) and stands first where the words ask for it. A plot hook never stands
 * before the person, the house or the power it is about. Ties break by prominence (influence, power share, service count,
 * severity, priority), then by the order the tab itself lists them. Results group under their owning tab; the groups run by
 * their best object, and a tie runs in SEARCH_TAB_ORDER (the strip's own tab order, X-25c).
 *
 * AUDIENCE (X-19: "no DM secret in a public or player-view result"):
 *   playerView     the whole settlement is projected through `toPublicSafe` before anything
 *                  is enumerated, so a secret, a goal or a hook is not in the objects at all
 *                  (the server's own gallery projection, mirrored client-side), and the plot
 *                  hooks family is not enumerated.
 *   publicDossier  the owner chose what the payload carries, and the objects render as their
 *                  tabs render them; a person's secret, goal, constraint and whereabouts are
 *                  never MATCHED, so a query can never surface a card by its secret.
 *   `tabs`         a family whose tab the viewer does not have is dropped whole.
 *
 * Pure: no React, no store, no writes. Lazy by construction (only the search view imports it).
 */
import { tensionNameOf } from '../display/historyKindNames.js';
import { buildDossierEntityIndex, neighbourIdFor, slugifyEntity } from './entityLinks.js';
import { isLiveInstitution } from '../institutions/institutionRoster.js';
import { collectPlotHooks } from './plotHooks.js';
import { toPublicSafe } from '../display/publicSafe.js';
import { institutionDisplayName, nameMarkPrinted, earlierPrintedNames } from '../display/institutionDisplayName.js'; import { houseNameShownIn } from '../display/churchLinesElsewhere.js'; // U1b (3)
import { resourceDisplayName } from '../display/resourceDisplayName.js';
import { relationshipsDeskLists } from '../display/stateProse/relationshipsDeskRead.js';
import { shownTraditionsOf, descriptionSetOf } from '../traditions/shownTraditions.js';
import { describeTradition } from '../traditions/traditionDescription.js';
import { compareCodepoint } from '../deterministicSort.js';
import { cardPowerNames, cardHouseOf } from '../people/cardPowers.js';
import { seatPowerOf } from '../seat/governmentRecord.js';
import { governmentNamesOf } from './governmentNames.js';
import { withoutRivalNotes } from '../display/rivalNotes.js';
import { isMakersWords } from '../display/makersWords.js';

/**
 * @typedef {{ publicDossier?: boolean, playerView?: boolean }} SearchViewer
 *
 * @typedef {Object} SearchObject
 * @property {string} type        the object family ('npc', 'institution', 'tie', ...)
 * @property {string} key         unique within one enumeration
 * @property {string} tab         the tab that owns the object (its group header)
 * @property {string|null} id     the entity-index id, when the family is indexed
 * @property {string[]} names     the strings the object is NAMED by
 * @property {string[]} text      the other strings its card shows the reader
 * @property {string[]} [kinds]   those of its strings that say WHAT it is: an office, a role, a kind of tie or of feast
 * @property {number} prominence  the tiebreak within one match tier
 * @property {number} order       the order its tab lists it in
 * @property {unknown} raw        the record its tab's component renders
 * @property {Record<string, unknown>} meta  render context the tab carries beside the record
 *
 * @typedef {SearchObject & { score: number }} SearchHit
 * @typedef {{ tab: string, score: number, objects: SearchHit[] }} SearchGroup
 * @typedef {{ settlement: Record<string, unknown>, objects: SearchObject[] }} SearchEnumeration
 * @typedef {{ id: string, tab: string, currentName: string, traits?: unknown }} IndexEntry  one entity-index entry
 */

/** The DOM id of the results region; the search bar's combobox points its aria-controls at it. */
export const SEARCH_RESULTS_ID = 'sf-search-results';

/** Whether a typed query is long enough to search on: one letter matches nearly every object,
 *  so a query is two characters or more.
 *  @param {unknown} query @returns {boolean} */
export function isSearchActive(query) {
  return foldSearchText(query).length > 1;
}

/** The tie order of groups whose best objects score alike: the strip's own order
 *  (OutputContainer.jsx :: TAB_GROUPS, Summary · Systems · World), so the dossier has ONE tab
 *  order and not two (chair ruling X-25c, BUILD-W2-BLOCKLAW). Pinned against TAB_GROUPS in
 *  tests/ui/dossier.smoke.test.jsx. */
export const SEARCH_TAB_ORDER = Object.freeze([
  // THE OWNER, 2026-11-01 (ODQ §934.103): Institutions first, then Services, as the strip runs.
  'overview', 'crisis', 'plot_hooks', 'institutions', 'services', 'economics', 'resources', 'power', 'defense',
  'npcs', 'relationships', 'traditions', 'history', 'rumors',
]);

export { MATCH, foldSearchText, matchScore, wholeWordsTier }; // the one matcher (dossierSearchMatch.js), read through this door

/** @param {unknown} v @returns {Record<string, unknown>|null} */
function asRecord(v) {
  return v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : null;
}
/** @param {unknown} v @returns {unknown[]} */
function asList(v) {
  return Array.isArray(v) ? v : [];
}
/** @param {unknown} v @returns {string} */
function asText(v) {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return '';
}
/** @param {unknown} v @returns {number} */
function asNumber(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}
/** Every string inside a value: a string, a list of strings, or an object's string fields.
 *  @param {unknown} v @returns {string[]} */
function textsOf(v) {
  if (typeof v === 'string') return v ? [v] : [];
  if (Array.isArray(v)) return v.flatMap((item) => (typeof item === 'string' && item ? [item] : []));
  const rec = asRecord(v);
  if (!rec) return [];
  return Object.values(rec).flatMap((item) => (typeof item === 'string' && item ? [item] : []));
}
/** An engine token read as words ('crime_wave' -> 'crime wave'), for matching only.
 *  @param {unknown} v @returns {string} */
function tokenWords(v) {
  return asText(v).replace(/[_-]+/g, ' ').trim();
}

const INFLUENCE_RANK = Object.freeze({ high: 3, moderate: 2, low: 1 });
const SEVERITY_RANK = Object.freeze({ catastrophic: 3, major: 2, minor: 1 });
const INTENSITY_RANK = Object.freeze({ high: 3, moderate: 2, low: 1 });
const VALUE_RANK = Object.freeze({ 'very high': 4, high: 3, medium: 2, low: 1 });

/** @param {Readonly<Record<string, number>>} table @param {unknown} key @returns {number} */
function rankOf(table, key) {
  return table[asText(key)] || 0;
}
/** The worst severity a tension or event carries (it may be one word or a list).
 *  @param {unknown} severity @returns {number} */
function severityRank(severity) {
  const list = Array.isArray(severity) ? severity : [severity];
  return list.reduce((best, s) => Math.max(best, rankOf(SEVERITY_RANK, s)), 0);
}

/**
 * Every service row as `{ category, svc }`, flattened out of the category map the generator
 * writes (the Services tab's own walk; its categories are lower-case keys, so the codepoint
 * order is the tab's alphabetical one).
 * @param {unknown} availableServices
 * @returns {Array<{ category: string, svc: unknown, index: number }>}
 */
function serviceRows(availableServices) {
  const map = asRecord(availableServices);
  if (!map) return [];
  return Object.keys(map).sort(compareCodepoint).flatMap((category) =>
    asList(map[category]).map((svc, index) => ({ category, svc, index })));
}

/**
 * THE TRADITIONS A SEARCH FINDS, composed with the view's own audience (TRAD-2 unit 2; CTR9, CTR11): what the Traditions
 * tab prints for this view. A shared page (`publicDossier`) reads ONLY the rows the owner's save drew (`publicProse`, site
 * `traditions`: sharedTraditionsOf, below) and never derives a set from `id`; with none drawn, none. The owner's views read
 * the tab's one set rule (shownTraditions.js) over the OWNER's record (a player view's projection carries no seed), each described for the view's audience over its set (descriptionSetOf, TRAD-4 unit 10), as the tab does.
 * @param {Record<string, unknown>} source  the owner's record @param {Record<string, unknown>} view  the enumerated view
 * @param {SearchViewer} viewer @param {unknown} customTraditions @returns {FoundTradition[]}
 */
function traditionsOf(source, view, viewer, customTraditions) {
  if (viewer.publicDossier === true) return sharedTraditionsOf(view);
  const { preview, recs } = shownTraditionsOf(/** @type {Parameters<typeof shownTraditionsOf>[0]} */ (source), customTraditions);
  const audience = viewer.playerView === true ? 'reader' : 'owner';
  const set = descriptionSetOf(/** @type {Parameters<typeof descriptionSetOf>[0]} */ (source), audience, customTraditions);
  return recs.map((rec) => { // composed whole by the leaf, its pools drawn through drawDeclared inside it, as the tab does
    const described = describeTradition(rec, source, { audience, set });
    return { rec, preview, shared: false, description: described ? described.text : '', calendarLine: null }; });
}

/**
 * The index id of a historical event: the index keys an event without its own id by its name
 * (`entityLinks.js :: eventIdFor`), and a generated event carries no id. Resolved against the
 * index by the caller; an event the name does not reach opens its tab without a landing.
 * @param {Record<string, unknown>} evt
 * @returns {string}
 */
function eventNameKey(evt) {
  return asText(evt.name) ? `event.${slugifyEntity(evt.name)}` : '';
}

/**
 * Enumerate every searchable object of one settlement, for one viewer. Run once per
 * settlement (the view memoises it); ranking a query over it is the cheap half.
 *
 * @param {unknown} settlement
 * @param {SearchViewer} [viewer]
 * @param {{ customTraditions?: unknown, powerSays?: ReadonlyMap<string, ReadonlyArray<{ text: string }>> | null }} [options]
 *   powerSays: what each power says on this page (`lib/powerSays.js`), handed where the page prints it: the audience of the voices decides, and nothing here
 * @returns {SearchEnumeration}
 */
export function enumerateDossierObjects(settlement, viewer = {}, options = {}) {
  const playerView = viewer.playerView === true;
  const dmFieldsSearchable = !playerView && viewer.publicDossier !== true;
  const source = asRecord(settlement);
  if (!source) return { settlement: {}, objects: [] };
  // THE PLAYER GATE: the projection is the payload a player view is served, so nothing the
  // projection strips can be found, and nothing found can carry it into a card. A shared page is HANDED that payload, veiled: it is searched as it is.
  const view = playerView && viewer.publicDossier !== true ? toPublicSafe(source) : source;
  const index = buildDossierEntityIndex(view);
  // An event's index id: the entry that wraps this very record (an authored id), else the
  // name key the index gives a generated, id-less event.
  const eventIds = new Map(index.events.map((entry) => [entry.raw, entry.id]));
  /** @param {Record<string, unknown>} evt @returns {string|null} */
  const eventId = (evt) => eventIds.get(evt) ?? index.resolve(eventNameKey(evt))?.id ?? null;
  /** @type {SearchObject[]} */
  const objects = [];
  /** @param {Omit<SearchObject, 'order'|'names'|'text'|'kinds'> & { names: unknown[], text: unknown[], kinds?: unknown[] }} o */
  const push = (o) => {
    const text = o.text.flatMap(textsOf); const kinds = (o.kinds || []).map(asText).filter(Boolean);
    objects.push({
      ...o,
      names: o.names.map(asText).filter(Boolean),
      text: [...text, ...kinds.filter((k) => !text.includes(k))], // a kind is a string of the thing's own, so it is of its text too
      kinds,
      order: objects.length,
    });
  };

  // The index builds each family by mapping its settlement array in order, so entry `i` IS
  // element `i`: the id, tab, live name and traits come off the entry, and every field the card
  // shows is read off the settlement's own record (the same object the entry wraps).
  // PEOPLE — the NPC card's `npc`.
  // the government's name finds the people of the power that rules by it (GOVERNMENT ONE 7)
  const seatPower = seatPowerOf(view); const governmentNames = governmentNamesOf(view);
  const people = asList(view.npcs);
  index.npcs.forEach((/** @type {IndexEntry} */ entry, /** @type {number} */ i) => {
    const card = asRecord(people[i]) || {}; const npc = personShownOf(view, card); // R90: the ruler is found by the official title
    const traits = asList(entry.traits).map(asRecord).filter((t) => t && (dmFieldsSearchable || t.visibility !== 'gm') && !(t.key === 'goal' && goalWithheld(view, npc).includes(String(t.value)))); // FAITH-CURE D-3b: the index's Goal trait as the door shows it
    push({
      type: 'npc', key: `npc:${entry.id}:${objects.length}`, tab: entry.tab, id: entry.id,
      names: [entry.currentName],
      text: [
        npc.title, officeAsHeld(npc), npc.role, ...cardPowerNames(npc), ...(cardPowerNames(npc).includes(seatPower) ? governmentNames : []), cardHouseOf(npc), npc.structuralPosition, // 127-35 (5): the role as printed (the one print door) and as stored; read here, not through a shared helper (the observed-shape resolver unifies a shared helper's parameter across its callers); one line, so no cited line below moves
        ...traits.map((t) => (t ? toldTrait(npc, t.value) : '')),
        ...(dmFieldsSearchable ? [npc.activeConstraint, toldTrait(npc, asRecord(npcGoalShownOf(view, npc).goal)?.short), textsOf(npcGoalShownOf(view, npc).goal).map((t) => toldTrait(npc, t))] : []), // FAITH-CURE D-3b
      ],
      kinds: [npc.title, officeAsHeld(npc), npc.role],
      prominence: dmFieldsSearchable ? rankOf(INFLUENCE_RANK, npc.influence) * 1000 + asNumber(npc.power) : 0, // no page prints either to a reader, so their order tells neither
      raw: card, meta: npc === card ? {} : { shown: npc },
    });
  });

  // INSTITUTIONS — the index's entries, each with the service rows the Institutions tab joins
  // under it (every row names its real provider since lane REVIEW-INTAKE unit 2).
  /** @type {Map<string, Array<Record<string, unknown>>>} */
  const servicesByInstitution = new Map();
  for (const { svc } of serviceRows(view.availableServices)) {
    const row = asRecord(svc);
    const host = row ? asText(row.institution) : '';
    if (!row || !host) continue;
    const list = servicesByInstitution.get(host) || [];
    list.push(row);
    servicesByInstitution.set(host, list);
  }
  // Every house is listed, as on its tab (display, not a provider count); a ruin is shown but
  // never credited with function, so it ranks under every live house (institutionRoster).
  const roster = asList(view.institutions);
  index.institutions.forEach((/** @type {IndexEntry} */ entry, /** @type {number} */ i) => {
    const inst = asRecord(roster[i]) || {};
    const services = servicesByInstitution.get(asText(inst.name)) || [];
    push({
      type: 'institution', key: `institution:${entry.id}:${objects.length}`, tab: entry.tab, id: entry.id,
      names: [nameMarkPrinted(houseNameShownIn(inst, /** @type {never} */ (source))), institutionDisplayName(inst), inst.name, ...earlierPrintedNames(asText(inst.name))], // SOUTH ASIAN BUILD 2, U1b (3) (N-6): the name as printed first
      text: [tokenWords(inst.category), toldOf(inst, 'desc'), ...services.flatMap((s) => [institutionDisplayName(s.name), s.desc])], // a service's own name, no house's (NAMES BUILD 5)
      kinds: [tokenWords(inst.category)],
      prominence: isLiveInstitution(inst) ? services.length : -1,
      raw: inst, meta: {},
    });
  });

  // SERVICES — every row of the catalogue, as the Services tab lists it, under its category.
  for (const { category, svc, index: i } of serviceRows(servicesShownOf(view, { audience: playerView || viewer.publicDossier === true ? 'player' : 'owner', stored: view.availableServices }))) { // (S5 A) the rows the Services page lists for this reader (ServicesTab.jsx :: serviceEntriesOf), derived rows with them, from this copy
    const row = asRecord(svc);
    const name = row ? asText(row.name) : asText(svc);
    if (!name) continue;
    push({

      type: 'service', key: `service:${category}:${i}`, tab: 'services', id: null,
      names: [institutionDisplayName(name), name], // a service's own name, no house's (NAMES BUILD 5)
      text: row ? [row.desc, houseNameShownIn(row.institution, /** @type {never} */ (source)), institutionDisplayName(row.institution)] : [], // the host house, its name as printed first (NAMES BUILD 5, unit 2)
      prominence: 0,
      raw: svc, meta: { category, host: row ? asText(row.institution).toLowerCase() : name.toLowerCase() },
    });
  }

  // FACTIONS — the Power roster rows (the index reads the same list, in the same order).
  // The powers only (PEOPLE-5A): the NPC grouping's fallback is deleted, as the index's is.
  const factionList = asList(asRecord(view.powerStructure)?.factions);
  index.factions.forEach((/** @type {IndexEntry} */ entry, /** @type {number} */ i) => {
    const faction = asRecord(factionList[i]) || {};
    const says = options.powerSays?.get(asText(faction.faction) || asText(faction.name)) || [];
    push({
      type: 'faction', key: `faction:${entry.id}:${objects.length}`, tab: entry.tab, id: entry.id,
      names: [entry.currentName, ...asList(/** @type {{ printedNames?: unknown }} */ (entry).printedNames).map(asText)], // the power in the seat answers to its government's name too (GOVERNMENT ONE 6)
      text: [says.length && !isMakersWords(source, faction.desc) && !writtenFor(faction, 'desc') ? withoutRivalNotes(faction.desc) : toldOf(faction, 'desc'), ...says.map((row) => row.text), faction.crisisNote, tokenWords(dmFieldsSearchable || !isVeiledPower(faction) ? faction.category : null), baseNameTwinOf(entry.currentName)], // AR-4 (A''): a reader's index carries no category word for a power the veil classes as veiled; BIRTHS 1 (e): a base power's other name (baseNameTwinOf, at the end)
      kinds: [tokenWords(dmFieldsSearchable || !isVeiledPower(faction) ? faction.category : null)],
      prominence: dmFieldsSearchable ? asNumber(faction.power) : 0,
      raw: faction, meta: {},
    });
  });

  // RELATIONSHIPS — the neighbour cards, the ties; and POWER's conflicts.
  for (const row of relationshipsDeskLists(view).neighbours) {
    const id = neighbourIdFor(row);
    push({
      type: 'neighbour', key: `neighbour:${id || objects.length}`, tab: 'relationships', id,
      names: [row.neighbourName, row.name],
      text: [tokenWords(row.relationshipType), row.description, row.summary],
      kinds: [tokenWords(row.relationshipType)],
      prominence: 0,
      raw: row, meta: {},
    });
  }
  // CULTURE-TRUE 127 (127-33): a tie's copy of a person's role is indexed as it prints, through the one print door, by the tie's
  // person (this town's card, by id, else by name)
  const titled = peopleShownOf(view);
  const titledAs = (/** @type {ReadonlyArray<{ id?: unknown, name?: unknown, titled?: unknown }>} */ list, /** @type {unknown} */ id, /** @type {unknown} */ name) => (list.find((p) => id != null && p?.id === id) || list.find((p) => p?.name === name))?.titled === true;
  asList(view.relationships).forEach((tie, i) => {
    const rel = asRecord(tie);
    if (!rel) return;
    push({
      type: 'tie', key: `tie:${i}`, tab: 'relationships', id: null,
      names: [rel.npc1Name, rel.npc2Name],
      text: [rel.typeName || tokenWords(rel.type), tieKindShown(rel.typeName), rel.description, rel.tension, ...[[rel.from, rel.npc1Name, rel.npc1Role], [rel.to, rel.npc2Name, rel.npc2Role]].flatMap(([id, name, role]) => { const shown = copiedRoleAsHeld(titled, { id, name }, role); return titledAs(titled, id, name) ? [shown] : [shown, role]; })], // 127-35 (5): printed, and stored
      kinds: [rel.typeName || tokenWords(rel.type), tieKindShown(rel.typeName)],
      prominence: 0,
      raw: rel, meta: { tieType: asText(rel.type) },
    });
  });
  asList(view.conflicts).forEach((c, i) => {
    const conflict = asRecord(c);
    if (!conflict) return;
    push({
      type: 'conflict', key: `conflict:${i}`, tab: 'power', id: null,
      names: [...asList(conflict.parties), ...(pointLineOf(view, conflict, { reader: !dmFieldsSearchable })?.sides.map((side) => side.name) ?? [])], // and by who stands for each power, as its entry prints them for this reader
      text: [toldOf(conflict, 'issue'), toldOf(conflict, 'stakes'), conflict.issue ? '' : conflict.desc],
      prominence: rankOf(INTENSITY_RANK, conflict.intensity),
      raw: conflict, meta: {},
    });
  });

  // HISTORY — the event cards and the tension rows.
  const history = asRecord(view.history) || {};
  asList(history.historicalEvents).forEach((e, i) => {
    const evt = asRecord(e);
    if (!evt) return;
    push({
      type: 'event', key: `event:${i}`, tab: 'history', id: eventId(evt),
      names: [evt.name, dmFieldsSearchable ? tokenWords(evt.type) : null], // the stored kind is printed nowhere: a reader's page is not searched by it
      text: [toldOf(evt, 'description'), ...asList(evt.lastingEffects)],
      prominence: severityRank(evt.severity),
      raw: evt, meta: {},
    });
  });
  asList(history.currentTensions).forEach((t, i) => {
    const tension = asRecord(t);
    if (!tension) return;
    push({
      type: 'tension', key: `tension:${i}`, tab: 'history', id: null,
      names: [tensionNameOf(tension.type), dmFieldsSearchable ? tokenWords(tension.type) : null],
      text: [toldOf(tension, 'description')],
      prominence: 0,
      raw: tension, meta: {},
    });
  });

  // TRADITIONS — what the Traditions tab prints for this view (traditionsOf): on a shared page the rows the owner's save
  // drew, by their name, chip and text alone; on the owner's views the tab's set, with the description for the audience.
  traditionsOf(source, view, viewer, options.customTraditions).forEach((found, i) => {
    const { rec, description } = found;
    const motif = asRecord(rec.coreMotif) || {};
    push({
      type: 'tradition', key: `tradition:${asText(rec.id) || i}:${i}`, tab: 'traditions', id: null,
      names: [rec.name],
      text: found.shared ? [rec.chip, description]
        : [tokenWords(motif.element), tokenWords(motif.act), found.preview && !rec.custom ? null : asRecord(rec.expression)?.epithet, description], // the epithet where the page prints it (traditionsView.js)
      kinds: found.shared ? [rec.chip] : [tokenWords(motif.act), tokenWords(motif.element)],
      prominence: 0,
      raw: rec, meta: { preview: found.preview, description, calendarLine: found.calendarLine },
    });
  });

  // PLOT HOOKS — the collector's cards (the Plot Hooks tab is their one home, X-2). Never in a
  // player view: a hook is DM-only material.
  if (!playerView) {
    collectPlotHooks(/** @type {Parameters<typeof collectPlotHooks>[0]} */ (/** @type {unknown} */ (view)))
      .forEach((hook, i) => {
        push({
          type: 'hook', key: `hook:${i}`, tab: 'plot_hooks', id: null,
          names: [hook.source],
          text: [hook.text, hook.role, hook.sub],
          prominence: asNumber(hook.priority),
          raw: hook, meta: {},
        });
      });
  }

  // RESOURCES — the worked chains, in the Resources tab's stage order.
  const exploitation = asRecord(asRecord(view.resourceAnalysis)?.exploitation) || {};
  /** @param {string} stage @param {unknown} chains */
  const pushChains = (stage, chains) => asList(chains).forEach((c, i) => {
    const chain = asRecord(c);
    if (!chain) return;
    push({
      type: 'resource', key: `resource:${stage}:${i}`, tab: 'resources', id: null,
      names: [resourceDisplayName(chain.rawResource), tokenWords(chain.rawResource)],
      text: [
        ...asList(chain.intermediateGoods), ...asList(chain.finalProducts),
        ...asList(chain.processingInstitutions).flatMap((h) => [houseNameShownIn(h, /** @type {never} */ (source)), institutionDisplayName(h)]), ...asList(chain.dependsOn), // the houses as printed first (NAMES BUILD 5, unit 2)
      ],
      prominence: rankOf(VALUE_RANK, chain.exportValue),
      raw: chain, meta: { stage },
    });
  });
  pushChains('unexploited', exploitation.unexploited);
  pushChains('partial', exploitation.partiallyExploited);
  pushChains('full', exploitation.fullyExploited);

  // THE OTHER PAGES (S2, S4 of 2026-12-25): who rules, the goods of the trade lists, what defends the settlement, the crisis
  // and the rumours, each as its own page prints it for this reader (dossierSearchPages.js): read off the very record the page is
  // handed, by the page's own functions told that a reader reads, and never off a second projection of it, which would answer otherwise.
  for (const thing of thingsOnPages(source, viewer)) push(thing);

  // THE SHIPPED PROSE (STYLE-RULINGS-2 B10(a), SW-B7b item 3) — PLAYER VIEW ONLY. The blocks the
  // owner's save composed as text (`publicProse`), one object per shipped site keyed by its
  // address and tabbed to the tab that prints it, so a search finds what the page prints. NO NEW
  // WORDS: the object's text is the carried block's own strings, verbatim. THE VEIL FIRST: on a
  // shared page `view` is the VEILED projection (gallery.js projects and veils before any reader),
  // so a block the share veil hides for this viewer was dropped before it could be indexed.
  if (playerView) {
    const blocks = asRecord(asRecord(view.publicProse)?.blocks) || {};
    for (const site of Object.keys(blocks)) {
      const tab = PROSE_SITE_TAB[site];
      if (!tab) continue;
      const strings = printedProseOf(publicProseOf(/** @type {Parameters<typeof publicProseOf>[0]} */ (view), site));
      if (!strings.length) continue;
      push({
        type: 'prose', key: `prose:${site}`, tab, id: null,
        names: [],
        text: strings,
        prominence: 0,
        raw: strings, meta: { site },
      });
    }
  }

  return { settlement: view, objects };
}

// Imported HERE, below the enumeration, not with the imports above: the legacy-faction walker's
// FPZ list keys this file's reads by LINE, and a line added above them would move every key.
// An import declaration is hoisted wherever it sits at the top level.
import { publicProseOf } from '../display/publicProse.js';

/**
 * One tradition as the search mounts it: the record TraditionRow renders, and the description and calendar line the
 * view prints under it (`calendarLine` null: the row computes its own from the record's window).
 * @typedef {{ rec: Record<string, unknown>, preview: boolean, shared: boolean, description: string, calendarLine: string|null }} FoundTradition
 */

/**
 * The shared page's traditions (CTR9): the rows the owner's save drew, as the tab's SharedTraditionRow mounts them (the
 * record's name, chip and element; the drawn calendar line and the reader's description as text). No row, no tradition.
 * @param {Record<string, unknown>} view @returns {FoundTradition[]}
 */
function sharedTraditionsOf(view) {
  const rows = publicProseOf(/** @type {Parameters<typeof publicProseOf>[0]} */ (view), 'traditions');
  return asList(rows).flatMap((r) => {
    const row = asRecord(r);
    if (!row) return [];
    const rec = { id: asText(row.id), name: asText(row.name), chip: asText(row.chip), coreMotif: { element: asText(row.element) } };
    return [{ rec, preview: true, shared: true, description: asText(row.text), calendarLine: asText(row.when) }];
  });
}

/**
 * The tab that prints each shipped site (the hosts of `publicProseCompose.js :: PUBLIC_PROSE_SITES`).
 * @type {Readonly<Record<string, string>>}
 */
const PROSE_SITE_TAB = Object.freeze({
  'economy:economics': 'economics', 'economy:services': 'services', 'economy:resources': 'resources',
  'economy:daily_life': 'daily_life', 'general:overview': 'overview', 'general:history': 'history',
  'general:viability': 'viability', 'general:economics': 'economics', 'stressors:overview': 'overview',
  'overview:identity': 'overview', 'defense:state': 'defense', 'defense:threat': 'defense',
  'defense:forces': 'defense', 'defense:posture': 'defense', 'defense:status': 'defense',
  'defense:wall': 'defense', 'defense:supporting': 'defense', 'defense:criminal': 'defense',
  'power:desk': 'power', 'power:governance': 'power', 'power:ladder': 'power',
  'warFaith:faith': 'faith', 'magic': 'magic', 'viability': 'viability', 'viewModel:viability': 'viability',
});

/**
 * The strings a page prints from one shipped site, in the block's own order: every rung's
 * `sentence` and every plain string the site carries (a paragraph, a `beside` line, a summary),
 * never a rung's `glance` or `detail` (the page draws those at other depths, if at all).
 * @param {unknown} shipped @returns {string[]}
 */
function printedProseOf(shipped) {
  /** @type {string[]} */
  const out = [];
  /** @param {unknown} v @param {string} key */
  const walk = (v, key) => {
    if (key === 'glance' || key === 'detail') return;
    if (typeof v === 'string') {
      if (v.trim().split(/\s+/).length >= 4 && !out.includes(v)) out.push(v);
      return;
    }
    if (Array.isArray(v)) { v.forEach((item) => walk(item, key)); return; }
    if (v && typeof v === 'object') for (const [k, child] of Object.entries(v)) walk(child, k);
  };
  walk(shipped, '');
  return out;
}

/**
 * Rank one query over an enumeration: every object the query matches, grouped under its
 * owning tab, the groups by their best object then SEARCH_TAB_ORDER, the objects by match tier then
 * prominence then the tab's own order.
 *
 * THE READINGS (dossierSearchMatch.js :: readingsOf): the words as typed first; a question's own words are taken off only
 * where the reading before found no thing by its name, its office or its kind; and the words one by one come last.
 *
 * @param {SearchEnumeration} enumeration
 * @param {unknown} query
 * @param {{ tabs?: ReadonlyArray<string>|null }} [options]  the tab ids the viewer has; a
 *   family whose tab is absent is dropped (null keeps every family).
 * @returns {{ total: number, groups: SearchGroup[] }}
 */
export function rankDossierObjects(enumeration, query, options = {}) {
  if (!isSearchActive(query)) return { total: 0, groups: [] };
  const q = foldSearchText(query);
  const allowed = Array.isArray(options.tabs) ? new Set(options.tabs) : null;
  const objects = allowed ? enumeration.objects.filter((o) => allowed.has(o.tab)) : enumeration.objects;
  const placeWords = new Set(wordsOfQuery(foldSearchText(enumeration.settlement?.name)).flatMap((w) => [w, `${w}'s`, `${w}s`]));
  const seat = objects.find((o) => o.type === 'seat') || null;
  const reading = readingsOf(q, placeWords);
  /** @type {Map<SearchObject, number>} */
  const scores = new Map();
  let thing = false; // whether a thing was found by its name, its office or its kind
  const keep = (/** @type {SearchObject} */ object, /** @type {number} */ score) => {
    if (score > (scores.get(object) || 0)) scores.set(object, score);
    if (score >= MATCH.NAME && object.type !== 'hook') thing = true;
  };
  if (seat && asksForTheSeat(q, placeWords)) for (const object of objects) keep(object, seatScore(object, seat));
  for (let i = 0; i < reading.phrases.length && !(thing && i > 0); i += 1) {
    const unit = unitOf(reading.phrases[i], [], i > 0 && reading.asked);
    for (const object of objects) keep(object, unitScore(object, unit));
  }
  if (!thing && reading.words.length > 1) {
    const holder = seat ? foldSearchText(seat.meta.holder) : '';
    const units = reading.words.slice(0, 6).map((word) => unitOf(word, holder && asksForTheSeat(word, placeWords) ? [holder] : []));
    for (const object of objects) {
      let least = /** @type {number} */ (STEP.OWN);
      for (const unit of units) { least = Math.min(least, unitScore(object, unit)); if (least === MATCH.NONE) break; }
      keep(object, least);
    }
  }
  holdHooksBack(scores);
  /** @type {Map<string, SearchHit[]>} */
  const byTab = new Map();
  for (const object of objects) {
    const score = scores.get(object) || MATCH.NONE;
    if (score === MATCH.NONE) continue;
    const list = byTab.get(object.tab) || [];
    list.push({ ...object, score });
    byTab.set(object.tab, list);
  }
  const tabRank = (/** @type {string} */ tab) => {
    const i = SEARCH_TAB_ORDER.indexOf(tab);
    return i < 0 ? SEARCH_TAB_ORDER.length : i;
  };
  /** @type {SearchGroup[]} */
  const groups = [...byTab].map(([tab, hits]) => {
    hits.sort((a, b) => b.score - a.score || b.prominence - a.prominence || a.order - b.order);
    return { tab, score: hits[0].score, objects: hits };
  });
  groups.sort((a, b) => b.score - a.score || tabRank(a.tab) - tabRank(b.tab));
  return { total: groups.reduce((n, g) => n + g.objects.length, 0), groups };
}

/**
 * Enumerate and rank in one call.
 * @param {unknown} settlement
 * @param {unknown} query
 * @param {SearchViewer} [viewer]
 * @param {{ tabs?: ReadonlyArray<string>|null, customTraditions?: unknown }} [options]
 * @returns {{ settlement: Record<string, unknown>, total: number, groups: SearchGroup[] }}
 */
export function searchDossier(settlement, query, viewer = {}, options = {}) {
  const enumeration = enumerateDossierObjects(settlement, viewer, options);
  return { settlement: enumeration.settlement, ...rankDossierObjects(enumeration, query, options) };
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
import { isVeiledPower } from '../people/cardVeil.js'; // AR-4 (A''); at the end of the file, so no cited line moves
import { npcGoalShownOf } from '../display/npcInteriorityRead.js'; // FAITH-CURE D-3b: a saved town's crossed goal half withheld; at the end, so no cited line moves
/** FAITH-CURE D-3b: the goal halves the door withholds on this card (the index's Goal trait reads the record). @param {unknown} view @param {unknown} npc @returns {string[]} */
const goalWithheld = (view, npc) => { const g = asRecord(asRecord(npc)?.goal) || {}; const shown = asRecord(asRecord(npcGoalShownOf(view, npc))?.goal) || {}; return ['short', 'long'].filter((k) => g[k] && shown[k] !== g[k]).map((k) => String(g[k])); };
import { SEARCH_WORD_GROUPS, SEARCH_SEAT_WORDS, SEARCH_HELD_ROWS } from './dossierSearchWords.js'; // SEARCH 1 (AA-2 point 8 (i)): the table of common words; at the end of the file, so no cited line moves
import { SEARCH_SPELLING_PAIRS } from './dossierSearchSpellings.js'; // SEARCH 1 (W4): the spelling pairs
import { servicesShownOf } from '../display/townOffers.js'; // SEARCH 5, S5 (A): the Services page's own rows for a reader; at the end of the file, so no cited line moves

import { MATCH, STEP, foldSearchText, escapeRegExp, matchScore, wholeWordsTier, ownWordScore, ownWordsOf, singularOf, stemsOf, wordsOfQuery, readingsOf, foldedOf, patternOf, wordsHeldBy } from './dossierSearchMatch.js';
import { thingsOnPages } from './dossierSearchPages.js';

/** @type {Map<string, string[]>|null} each common word (in the singular) to its rows' own words, folded once on first use */
let ownWordsByCommon = null;
/** @type {Map<string, string>|null} each spelling to its twin, both ways, folded once on first use */
let spellingTwins = null;

/** A folded phrase as the table is looked up by: its last word in the singular. @param {string} q @returns {string} */
const tableKey = (q) => q.replace(/[a-z0-9]+$/, (w) => singularOf(w));

/**
 * THE COMMON WORDS (SEARCH 1, the chair's AA-2 point 8 (i), and its rulings of 00:16, about 00:56 and 01:14 UTC on
 * 2026-12-20): the own words of every row of the table of which the folded query is a common word, WHOLE, in the singular or
 * the plural, or, for one word that is none, a common word it is a form of ("gambling" is "gamble"); a query that is only
 * part of a common word names no row. The own words stand in their row's order, the best answer first. Each is then matched
 * over the same names and text as the typed word, so a common word finds nothing its row's own words, typed in full, would
 * not find on the same page for the same reader (tests/security/dossierSearchWords.test.js).
 * @param {string} q  an already-folded query
 * @returns {string[]}  folded own words, each once
 */
export function searchOwnWordsFor(q) {
  if (!q) return [];
  if (!ownWordsByCommon) {
    ownWordsByCommon = new Map();
    for (const g of SEARCH_WORD_GROUPS) for (const c of g.common) {
      const key = tableKey(foldSearchText(c));
      ownWordsByCommon.set(key, [...new Set([...(ownWordsByCommon.get(key) || []), ...g.own.map(foldSearchText)])]);
    }
  }
  const table = /** @type {Map<string, string[]>} */ (ownWordsByCommon);
  const own = table.get(tableKey(q)) || stemsOf(q).map((s) => table.get(s)).find(Boolean) || [];
  return own.filter((w) => !patternOf(q).whole.test(w)); // an own word that holds the typed word is what the typed word finds itself
}

/**
 * SEARCH 1 (W4): the folded query, then the query with each of its words that has a spelling twin replaced by it
 * (every mix of the two, each once), its first four such words alone, so sixteen mixes at most (the chair's ruling of
 * about 00:56 UTC); a later one is matched as typed. A twin is the typed word itself in its other spelling, so it is matched as the
 * query is, with the same rank.
 * @param {string} q  an already-folded query
 * @returns {string[]}
 */
export function searchQueryTwins(q) {
  if (!spellingTwins) {
    spellingTwins = new Map();
    for (const [gb, us] of SEARCH_SPELLING_PAIRS) {
      spellingTwins.set(foldSearchText(gb), foldSearchText(us));
      spellingTwins.set(foldSearchText(us), foldSearchText(gb));
    }
  }
  const twins = /** @type {Map<string, string>} */ (spellingTwins);
  /** @type {string[]} */
  let out = [q];
  const twinned = [...new Set(q.split(/[^a-z0-9']+/).filter(Boolean))].filter((word) => twins.has(word)).slice(0, 4);
  for (const word of twinned) {
    const twin = /** @type {string} */ (twins.get(word));
    const re = new RegExp(`(^|[^a-z0-9'])${escapeRegExp(word)}(?![a-z0-9'])`, 'g');
    out = [...new Set(out.flatMap((v) => [v, v.replace(re, `$1${twin}`)]))];
  }
  return out;
}

/** @typedef {{ typed: string[], own: import('./dossierSearchMatch.js').OwnWords, asked: boolean }} Unit  one phrase or word of a query, as it is matched */
/**
 * One phrase of a query: itself in both spellings, and the own words of the rows it names.
 * @param {string} phrase  folded @param {string[]} [more]  folded strings it also stands for here
 * @param {boolean} [asked]  whether a question left it alone ("where can we hide"): then what the table answers stands before
 *   a service or a good that only holds the word ("Hide processing") @returns {Unit}
 */
function unitOf(phrase, more = [], asked = false) {
  const typed = searchQueryTwins(phrase);
  return { typed, own: ownWordsOf([...new Set([...more, ...typed.flatMap(searchOwnWordsFor)])]), asked: asked && !phrase.includes(' ') };
}
/** @param {SearchObject} object @param {Unit} unit @returns {number} the better of the typed word and the table's own words */
function unitScore(object, unit) {
  let best = 0;
  for (const t of unit.typed) best = Math.max(best, matchScore(object, t));
  if (best === STEP.TEXT_PART && unit.own.patterns.length) best = MATCH.NONE; // a word of the table is typed whole: "quest" is no "question"
  if (unit.asked && best === STEP.NOUN) return STEP.ASKED; // "hear any rumours" asks for the rumours before the inn they are heard in
  if ((best >= STEP.OWN && !unit.asked) || heldBack(object)) return best;
  const own = ownWordScore(object, unit.own);
  return Math.max(best, unit.asked && own > MATCH.TEXT ? own + STEP.ASKED_MORE : own);
}

/** THE HELD ROWS take no word of the table: their houses, what those give, and their good (dossierSearchWords.js :: SEARCH_HELD_ROWS). */
const HELD_NAME = new RegExp(`\\b(?:slaves?|enslaved|${SEARCH_HELD_ROWS.houseNames.map((n) => escapeRegExp(foldSearchText(n))).join('|')})\\b`);
/** @param {SearchObject} object @returns {boolean} */
function heldBack(object) {
  if (object.type !== 'institution' && object.type !== 'service' && object.type !== 'good') return false;
  return foldedOf(object).names.some((n) => HELD_NAME.test(n)) || (object.type === 'service' && HELD_NAME.test(foldSearchText(asRecord(object.raw)?.institution)));
}

/** The words that ask who rules, folded once. @type {Set<string>|null} */
let seatWords = null;
/** What a question about the seat may also say: the place, and the small words. */
const SEAT_ASIDE = new Set('the a an of on this that our your their here there now town city village settlement place hamlet thorp around local really actually'.split(' '));
/**
 * WHETHER THE WORDS ASK WHO RULES (S2): a word or a question of the one list (`SEARCH_SEAT_WORDS`), with the place's own name
 * and the small words aside.
 * @param {string} q  a folded query @param {ReadonlySet<string>} placeWords @returns {boolean}
 */
function asksForTheSeat(q, placeWords) {
  const plainly = (/** @type {string} */ said) => wordsOfQuery(said).map((w) => w.replace(/'/g, '')).filter((w) => !SEAT_ASIDE.has(w)).join(' ');
  seatWords ??= new Set(SEARCH_SEAT_WORDS.map((w) => plainly(foldSearchText(w))));
  const asks = (/** @type {string} */ plain) => !!plain && [plain, tableKey(plain), plain.replace(/^(?:who is|whos|who are|where is|wheres) /, '')].some((s) => /** @type {Set<string>} */ (seatWords).has(s));
  const plain = plainly(q);
  // the place's own name aside, but for a place called after a ruler ("Lord Harbour"): there the word itself still asks
  return asks(plain) || asks(plain.split(' ').filter((w) => !placeWords.has(w)).join(' ').replace(/ in$/, ''));
}
/**
 * Who holds the seat, then what the Power page's head says of it, then the power that rules, each as the page names it to
 * this reader (the seat's own `meta`); never MATCH.EXACT, so none opens as a typed name does.
 * @param {SearchObject} object @param {SearchObject} seat @returns {number}
 */
function seatScore(object, seat) {
  if (object === seat) return STEP.SEAT - 100;
  if (object.type === 'npc') return seat.meta.holder && object.names.includes(asText(seat.meta.holder)) ? STEP.SEAT : MATCH.NONE;
  return object.type === 'faction' && seat.meta.power && object.names.includes(asText(seat.meta.power)) ? STEP.SEAT - 200 : MATCH.NONE;
}

/** What a plot hook can be about, by the name its heading or its words say. */
const HOOK_IS_ABOUT = new Set(['npc', 'institution', 'faction', 'event', 'tension', 'crisis', 'conflict', 'neighbour']);
/**
 * A PLOT HOOK NEVER STANDS BEFORE WHO OR WHAT IT IS ABOUT (S5): where a found hook names a found person, house or power, the
 * hooks, which stand together under their page, are held under the least of them.
 * @param {Map<SearchObject, number>} scores
 */
function holdHooksBack(scores) {
  // a hook asked for as a hook ("quest", "plot hook") is the thing itself, found by the word for its family
  const asked = (/** @type {number} */ score) => score >= MATCH.NAME && score <= STEP.ASKED;
  const hooks = [...scores.keys()].filter((o) => o.type === 'hook' && !asked(/** @type {number} */ (scores.get(o))));
  if (!hooks.length) return;
  const words = hooks.map(wordsHeldBy).join(' \u0001 ');
  let least = Infinity;
  for (const [object, score] of scores) {
    if (score >= least || !HOOK_IS_ABOUT.has(object.type)) continue;
    if (foldedOf(object).names.some((n) => n.length > 2 && words.includes(n) && patternOf(n).whole.test(words))) least = score;
  }
  for (const hook of hooks) {
    const score = /** @type {number} */ (scores.get(hook));
    // the hooks under it keep their own order: a held score is a hundredth of its own below the bar
    scores.set(hook, score < least ? score : least - 20 + score / 1000);
  }
}
import { basePowerNameAtBirth, bornNameOf } from '../../data/basePowerNames.js'; // BIRTHS 1 (e); at the end of the file, so no cited line moves
/**
 * BIRTHS 1 (e): a base power's OTHER name, searched as its text: for an old base name (a town born before), the simpler
 * name a birth writes now; for a simpler name (a town born now), the old name its readers read it as (`bornNameOf`), so
 * the group words of the old names ("Craft guilds", "Merchant guilds") still reach it. Any other name: none.
 * @param {unknown} name @returns {string}
 */
function baseNameTwinOf(name) {
  const n = asText(name);
  const now = basePowerNameAtBirth(n);
  if (now !== n) return now;
  const born = String(bornNameOf(n));
  return born !== n ? born : '';
}
import { peopleShownOf, personShownOf } from '../seat/rulerTitleShown.js';
import { copiedRoleAsHeld } from '../../data/copiedRoleAsHeld.js'; // R90: the ruler by the official title, never by the trade
import { tieKindShown } from '../relationships/cardTies.js'; // a tie is found by its printed kind as well as its stored one
import { pointLineOf } from '../display/pointPeopleLine.js'; // who stands for each power in a conflict; at the end of the file, so no cited line moves

// SAMPLE WORDS (2026-12-25): a search finds the text that stands on the page. At the end of the file, so no line above moves.
import { toldOf, writtenFor } from '../display/writtenWords.js';
/** A line of a person's card as the page prints it: the text written for their goal or their secret in its place. @param {Record<string, unknown>} npc @param {unknown} value @returns {unknown} */
function toldTrait(npc, value) {
  if (!value) return value;
  if (value === asRecord(npc.goal)?.short) return toldOf(npc.goal, 'short');
  return value === asRecord(npc.secret)?.what ? toldOf(npc.secret, 'what') : value;
}
