/**
 * utils/playersPages.js: WHAT THE PLAYERS' PDF PRINTS (2026-12-26), all of it: the lines of one reader's copy that a stranger could see, or be told by
 * anybody in the street. What weighs, rates, ties and foretells is what only the GM sees, and stands in no line made here.
 *
 * NOTHING BUT THESE LINES REACHES THE DOCUMENT (`pdf/PlayersPDF.jsx`): it is handed plain words, chapter by chapter, and never a record, so whatever is not
 * written here cannot be printed. Every line is made by the function the reader's own page asks, from the opened answer of the private link alone
 * (`readersRecordOf` looks at it first). What the page has and the file has not is OMITTED below, each row with its reason.
 *
 * It stands apart from `lib/printedPages.js`, which every export reads, because the page's reading of a person lives beside its components
 * (peopleView.js), and components are kept out of the type gate (tsconfig.full.json). Reached with the export alone; it asks for no renderer.
 * @enforced-by tests/pdf/playersPdfEntry.test.jsx, tests/pdf/playersPdf.shared.jsx
 */
import { PRIVATE_KEY_RE, PUBLIC_TOPLEVEL_KEYS, recordWithRoleTitlesFollowed } from '../domain/display/publicSafe.js';
import { withVeilMarksOf } from '../domain/display/galleryVeil.js';
import { printRecordOf } from '../domain/display/printRecord.js';
import { publicProseOf } from '../domain/display/publicProse.js';
import { drawnAtMount } from '../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../domain/display/stateProse/weaveBlock.js';
import { thorpePrinted } from '../domain/display/thorpePrinted.js';
import { crisisNamePrinted } from '../domain/display/crisisNamePrinted.js';
import { goodNamePrinted } from '../domain/display/goodNamesPrinted.js';
import { printedName, terrainPrinted } from '../domain/display/printedNames.js';
import { statusCase, tokenCase, upperFirst } from '../domain/display/labelCase.js';
import { sideShown } from '../domain/display/sideShown.js';
import { eventKindBesideName, eventKindNameOf, eventKindOfItsName, tensionNameOf } from '../domain/display/historyKindNames.js';
import { tensionDescriptionShown } from '../domain/display/tensionDescriptionShown.js';
import { withStop } from '../domain/display/townText.js';
import { ownNameOf } from '../domain/display/powerOwnName.js';
import { houseNameShownIn } from '../domain/display/churchLinesElsewhere.js';
import { institutionHouseLabel, institutionHouseLabelShownIn, institutionDisplayNameShownIn, houseLabelsInTextShownIn, nameMarkPrinted } from '../domain/display/institutionDisplayNameShown.js';
import { institutionDisplayName } from '../domain/display/institutionDisplayName.js';
import { isNameOnlyCard, nameOnlyCardsOf, nameOnlyOf, openCardsOf } from '../domain/display/nameOnlyCard.js';
import { ownWordsText } from '../domain/editKit/ownWords.js';
import { isMaterializedCustomContent } from '../domain/content/customContentSemanticAuthority.js';
import { resourceDisplayName, RESOURCE_DISPLAY_LABELS } from '../domain/display/resourceDisplayName.js';
import { serviceLabel, SERVICE_LABELS } from '../domain/display/servicesDisplay.js';
import { lineBritish } from '../domain/display/servicesLineBritish.js';
import { serviceLinePrinted } from '../domain/display/serviceLinePrinted.js';
import { servicesShownOf } from '../domain/display/townOffers.js';
import { pricesSaidOf } from '../domain/display/priceShown.js';
import { tradeListsAsPrinted } from '../domain/display/tradeListDisplay.js';
import { tradePillWord } from '../domain/display/tradePillWord.js';
import { derivePowerStrata, powerDescShownOf } from '../domain/dossier/powerStrata.js';
import { houseConnectionLines } from '../domain/dossier/houseConnections.js';
import { entityIdFor } from '../domain/dossier/entityLinks.js';
import { deriveDailyLifeSlot, DAILY_LIFE_EMPTY_SLOT_TEXT } from '../domain/dailyLife.js';
import { formatCount } from '../domain/formatNumber.js';
import { printedGroupingOf } from '../data/categoryVocabulary.js';
import { orderByGroup, orderByName } from '../design/organic/lookOrder.js';
import { generalDeskLines } from '../components/new/generalDeskRead.js';
import { economyDeskRead } from '../components/new/economyDeskRead.js';
import { overviewIdentityOf } from '../components/new/overviewIdentity.js';
import { groupsOf, personOf } from '../components/new/tabs/peopleView.js';
import { houseNameShownOf, rosterShownOf } from '../components/new/tabs/powerView.js';
import { buildViewModel } from '../pdf/lib/viewModel.js';
import { cap, humanize, label } from '../pdf/lib/format.js';
import { markOnPage } from '../pdf/lib/crisisMarksOnPage.js';
import { printedMagicOf } from '../lib/printedPages.js';

/** A lack: a court, a gaol, healers, a garrison, or that nobody is there. */
const ONLY_LACKS = /\bno (?:other )?(?:\w+ )?(?:garrison|court|gaol|jail|healers?|physicians?|watch|militia|patrol|walls?|defences?|clergy|priest|mill)\b|\bnone of its own\b|\black(?:s|ing)?\b|\bmissing here\b/i;
/** Where the defences are thin, or too few for what they guard. */
const THIN_DEFENCES = /\bdefences? (?:here )?(?:are|were|is) \b|\bhold such things off\b|\bstands? ready\b|\bcan (?:not )?secure\b|\bcould (?:not )?secure\b|\bnobody who is determined\b|\bcasual thief\b|\bone officer for every\b|\boverwhelmed\b|\bunder(?:manned|staffed|funded)\b|\bfaster than those in charge\b|\bno one with authority\b/i;
/** What the living depends on, and what runs out. */
const HANGS_ON = /\bdepends? on\b|\blives? by\b.*\balone\b|\brun(?:ning)? short\b|\bshort(?:age)? of\b|\bless food\b|\bharvest\b.*\b(?:failed|will come in)\b|\bcrops failed\b|\bhas to stretch\b|\bby a little\b|\bcan feed\b|\bnot been enough\b|\b(?:brings?|earns?|takes in|makes|pays?) (?:\S+ )?more\b|\bthan from anything else\b|\bhas gone short of food\b/i;
/** What a past event left behind. */
const LEFT_BEHIND = /\bleft behind\b|\bstill\b|\bsince\b(?! the last)|\bfor (?:good|a generation)\b|\bnever been\b|\bpolitical force\b|\bto this day\b|\bunresolved\b|\bchanged (?:it|the place|how people)\b/i;
/** What happened, without what it left behind: a sentence that goes on to that ends before it does, or is left out. @param {string} said @returns {string} */
function whatHappened(said) {
  if (!LEFT_BEHIND.test(said)) return said;
  const at = Math.max(said.lastIndexOf(', and '), said.lastIndexOf(', which '), said.lastIndexOf(', so '));
  const before = at > 0 ? said.slice(0, at) : '';
  return before && !LEFT_BEHIND.test(before) ? `${before}.` : '';
}

/** Why most of what is left out is left out. */
const GM = 'only the GM sees it';

/**
 * WHAT THE READER'S PAGE HAS AND THE FILE LEAVES OUT, the one list: the page, the head it stands under and, where only some of it is meant, its words.
 * The proof (tests/pdf/playersPdf.shared.jsx) holds it closed: what is neither printed nor here is red.
 * @type {ReadonlyArray<{ page: string, under?: RegExp, words?: RegExp, why: string }>}
 */
export const OMITTED = Object.freeze([
  { page: 'substrate', why: `${GM}: Foundations rates the place, whole` },
  { page: 'viability', why: `${GM}: Outlook foretells, whole` },
  { page: 'relationships', why: `${GM}: who is bound to or at odds with whom` },
  { page: 'overview', under: /^Systems health$/, why: `${GM}: gauges` },
  { page: 'overview', under: /^Tensions and conflicts$/, why: `${GM}: the quarrels between powers, what is scarce, how hot a tension is` },
  { page: 'overview', under: /^Arrival scene$/, why: `${GM}: where a crisis is heading and what the place has not to meet it; the scene is printed` },
  { page: 'overview', under: /^$/, why: `${GM}: the stability, and the saying on what the past made of the place` },
  { page: 'overview', under: /^What the settlement is living through$|^Notable connection$/, why: `${GM}: a judgment of the place, and a tie` },
  { page: 'overview', words: /^[^.]+ and [^.]+$/, why: 'the crises in one line; in print each stands by its name' },
  { page: 'institutions', words: /^Backs:|^\((?:scarce|short|curtailed|stopped)\)$|^(?:Trade dependent|Failing|Abandoned|Hampered|Degraded|Vulnerable)\b|^(?:Curtailed|Stopped|Scarce|Short|Needs)\b.*\.$|is marked\.$|^An entry marked|^The descriptions here/, why: `${GM}: which power a house backs, and what it depends on` },
  { page: 'institutions', words: ONLY_LACKS, why: `${GM}: what the place has not` },
  { page: 'institutions', words: THIN_DEFENCES, why: `${GM}: where the defences are thin` },
  { page: 'institutions', words: HANGS_ON, why: `${GM}: what the living depends on` },
  { page: 'overview', under: /^Settlement origin$/, words: HANGS_ON, why: `${GM}: what the living depends on` },
  { page: 'institutions', words: /^Everyday needs$/, why: 'the catch-all head, printed "Other"' },
  { page: 'services', why: `${GM}: the reason of a price, what a service depends on, what the place has not; the service and its price in words are printed` },
  { page: 'economics', under: /^(?:Income sources|Supply chains|Food security|Shadow economy)/, why: `${GM}: shares, dependencies and how long the food lasts` },
  { page: 'economics', under: /^(?:Trade profile)?$/, why: `${GM}: what weighs one trade against the rest, what cannot be done without, what the ground no longer gives; the goods are printed as plain lists` },
  { page: 'resources', why: `${GM}: what is worked out, who works the ground and what it is worth; what lies around and the raw goods are printed` },
  { page: 'power', why: `${GM}: shares, legitimacy, stability, contenders, ties, quarrels, and every clause that weighs a power or says where it stands; the form, the seat, the ruler, how it decides, the powers and what each is are printed` },
  { page: 'defense', why: `${GM}: readiness, threats, crime and what is missing; the walls and the watches that stand are printed` },
  { page: 'magic', under: /^(?:Uses of magic|Reliance on magic|Deity and magic)$/, why: `${GM}: how far each field leans on it` },
  { page: 'magic', words: /^(?:Risk:?|low|moderate|high|severe|extreme)$/i, why: `${GM}: a rating` },
  { page: 'npcs', words: /^\(\d+\)$|^NPCs \(\d+\)$/, why: 'the counts beside the heads' },
  { page: 'npcs', why: `${GM}: the flaw, how strong their power is, what holds them back, what they want, what their house lacks; the name, the title, the house, the place in a power, the temperament and how they deal are printed` },
  { page: 'daily_life', why: `${GM}: the food, who decides, what is resented, what a stranger is not told and what the past left; the hours of the day, where people meet, the road and the country are printed` },
  { page: 'traditions', words: /\blives by\b|\btakes in\b|\bliving from\b|\bbrings?\b/, why: `${GM}: what the living depends on` },
  { page: 'history', under: /^\d+ years? old$|^Newly founded$|^$/, why: `${GM}: the saying on what the past made of the place` },
  { page: 'history', under: /^(?:Current tensions|Founding)$/, why: `${GM}: what is scarce, who is too weak, what may come` },
  { page: 'history', under: /^Past events$/, why: `${GM}: what an event left behind, and how grave it was; the counts beside the heads` },
  { page: 'rumors', words: /^No rumours at present\.$/, why: 'a page with nothing on it is not printed' },
]);

/** What is thrown where a record that is no reader's copy is handed to the players' PDF. Nothing has been drawn by then. */
export class NotAReadersCopyError extends Error {
  /** @param {string} why what was missing or stood where it may not; never a word of the record */
  constructor(why) {
    super(`The players' PDF prints a reader's copy alone: ${why}.`);
    this.name = 'NotAReadersCopyError';
  }
}

/** The fields of a person a reader is never served under these names, whatever they hold. */
const NEVER_ON_A_PERSON = ['goal', 'relationships', 'plotHooks', 'secret', 'secrets', 'motivation'];

/** The first key, at any depth, that no reader's copy holds, or null. @param {unknown} value @returns {string | null} */
function privateKeyIn(value) {
  if (Array.isArray(value)) { for (const x of value) { const found = privateKeyIn(x); if (found) return found; } return null; }
  if (!value || typeof value !== 'object') return null;
  for (const [key, child] of Object.entries(value)) {
    if (PRIVATE_KEY_RE.test(key)) return key;
    const found = privateKeyIn(child);
    if (found) return found;
  }
  return null;
}

/**
 * THE GUARD: the answer of the private link, opened (gallery.js :: fetchPartyLinkDossier), or a thrown NotAReadersCopyError. It is known by the
 * marks its own door gives it, and its record by what the projection leaves standing: a maker's record put into the same wrapping is refused too.
 * @param {any} opened @returns {any} its record
 */
export function readersRecordOf(opened) {
  const refuse = (/** @type {string} */ why) => { throw new NotAReadersCopyError(why); };
  if (!opened || typeof opened !== 'object') refuse('nothing was handed in');
  if (opened.unlisted !== true || opened.shareDm !== false || !Array.isArray(opened.ownWords)) refuse('it was not opened as the private link opens one');
  const record = opened.settlement;
  if (!record || typeof record !== 'object' || Array.isArray(record)) refuse('it holds no settlement');
  if (Object.keys(record).some((key) => !PUBLIC_TOPLEVEL_KEYS.includes(key))) refuse('its record holds a part no reader is served');
  if (privateKeyIn(record)) refuse('its record holds a private field');
  if ((Array.isArray(record.npcs) ? record.npcs : []).some((/** @type {any} */ n) => n && typeof n === 'object' && NEVER_ON_A_PERSON.some((key) => key in n))) refuse('a person in it carries what no reader is served');
  if ((record.powerStructure?.factions || []).some((/** @type {any} */ f) => f?.hidden === true)) refuse('a hidden power stands in it');
  return record;
}

/** The maker's own words in a copy, as its own door told them: each is printed whole. @type {WeakMap<object, Set<string>>} */
const MAKERS = new WeakMap();
/** @param {any} r @param {string} text */
const isMakersWords = (r, text) => !!MAKERS.get(r)?.has(text.trim());

/** A paragraph's sentences. @param {string} text @returns {string[]} */
const sentencesOf = (text) => String(text || '').split(/(?<=[.!?]["\u201d\u2019]?)\s+(?=\S)/).map((said) => said.trim()).filter(Boolean);

/** WHAT ONLY THE GM SEES, IN A SENTENCE: what each pattern catches stands before it. The maker's own words are never held against it. */
const ONLY_THE_GM = Object.freeze([
  ONLY_LACKS,
  /* what a past event left behind */ /\bleft behind\b|\bstill lives? with\b|\bstill keep apart\b|\bunresolved\b/i,
  THIN_DEFENCES,
  /* a figure, a share, a measure */ /\d\s?%|\ba (?:third|fifth|half|tenth) (?:of|further)\b|\ba quarter (?:of (?:the|its|what)|further)\b|\bfew(?:er)? and few(?:er)?\b/i,
  /* one thing weighed against another */ /\b(?:stronger|weaker|too weak|outnumber(?:s|ed)?|outmatch(?:es|ed)?|strong enough|a power at|more than any)\b/i,
  HANGS_ON,
  /* what is to come */ /\bwill be (?:hungry|if)\b|\bif nothing changes\b/i,
  /* what nobody has been told */ /\bnobody (?:here|there) knows\b|\bin secret\b|\bsome of (?:them|it) true\b|\bsecretly\b/i,
]);
/** A text without the sentences only the GM sees; the maker's own is whole. @param {any} r the record @param {unknown} text @param {RegExp} [more] what this place leaves out besides */
function openSaid(r, text, more) {
  if (typeof text !== 'string' || !text.trim()) return '';
  if (isMakersWords(r, text)) return text.trim();
  return sentencesOf(text).filter((said) => !ONLY_THE_GM.some((secret) => secret.test(said)) && !more?.test(said)).join(' ');
}

/** One rung of a desk as the page prints it: its sentence, or null. @param {string} mount @param {any} rung */
const sentenceAt = (mount, rung) => drawnAtMount(mount, rung)?.sentence || null;
/** Lines the maker's save drew for a reader, set together as the page sets them. @param {any} r @param {Array<string | null | undefined>} lines */
const woven = (r, lines) => {
  const { paragraph } = weaveBlock(lines.filter(Boolean), { settlementName: r.name || '', tierNoun: tierNounFor(r.tier) });
  return paragraph ? String(thorpePrinted(paragraph)) : '';
};

/**
 * A part of a chapter: `kind` says how it is drawn (PlayersPDF.jsx), the rest is its words. A chapter is its name and its parts; a group is a tab.
 * @typedef {{ kind: string, [words: string]: any }} Part @typedef {{ key: string, title: string, sub?: string, parts: Part[] }} Chapter
 */
/** @param {Array<Part | false | null | undefined | ''>} parts @returns {Part[]} */
const only = (parts) => /** @type {Part[]} */ (parts.filter(Boolean));

/** A crisis nobody in the place knows of, or one it does not tell its visitors, is on no paper a player holds. */
const UNKNOWN_CRISES = /infiltrat|indebted/i;
/** The crises of today that anybody could tell of: the name, what is seen of it. @param {any} r @param {any} vm @returns {Array<{ name: string, words: string }>} */
const crisesOf = (r, vm) => (vm.overview.stress || []).filter((/** @type {any} */ x) => !UNKNOWN_CRISES.test(`${x.type || ''} ${x.label || ''} ${x.icon || ''}`))
  .map((/** @type {any} */ x) => ({ name: String(crisisNamePrinted(x.label) || x.icon || 'Crisis'), words: openSaid(r, x.summary) }));

/** The tensions a stranger is not told of (data/dailyLife/unspokenTopics.js), what is scarce, who owes, and what is held against a family. */
const UNTOLD_TENSIONS = /scarcity|shortage|debt|occupation legacy|legitimacy|leadership vacuum|infiltration/i;
/** What the place quarrels over today that anybody could tell of: the name, the sides but for the powers, what is said of it. @param {any} r @param {any} vm */
function tensionsOf(r, vm) {
  const held = Array.isArray(r.institutions) ? r.institutions : [];
  const powers = new Set((r.powerStructure?.factions || []).flatMap((/** @type {any} */ f) => [f?.faction, f?.name]).filter(Boolean).flatMap((/** @type {string} */ n) => [n.toLowerCase(), String(houseNameShownOf(n, r)).toLowerCase()]));
  return orderByName((vm.history.tensions || []).filter((/** @type {any} */ t) => t && !UNTOLD_TENSIONS.test(`${t.type || ''} ${t.label || ''}`.replace(/_/g, ' '))), (/** @type {any} */ t) => humanize(t.label || 'Tension'))
    .map((/** @type {any} */ t) => ({
      name: String(tensionNameOf(t.label || t.type) || 'Tension'),
      sides: orderByName((t.parties || []).map((/** @type {any} */ p) => (typeof p === 'string' ? p : label(p) || humanize(String(p)))).filter((/** @type {string} */ w) => w && !powers.has(w.toLowerCase()) && !ONLY_THE_GM.some((secret) => secret.test(w))), (/** @type {string} */ w) => w).map(sideShown).join(' \u00b7 '),
      words: typeof t.description !== 'string' ? '' : isMakersWords(r, t.description) ? t.description.trim() : openSaid(r, withStop(houseLabelsInTextShownIn(t.description, held, r))),
    }));
}

/** @param {any} r @param {any} vm @returns {Chapter} */
function overviewOf(r, vm) {
  const o = vm.overview; const id = vm.identity;
  const crises = crisesOf(r, vm); const tensions = tensionsOf(r, vm);
  const general = /** @type {any} */ (generalDeskLines(r, { publicDossier: true, playerView: true, tier: r.tier, publicSite: 'general:overview' })).overview;
  // the paragraph on the market and the streets, without what the place has not and who counts for how much in it
  const streets = openSaid(r, woven(r, general.siteLines || []), /\bno\b|\bfew\b|\bnobody\b|\balmost nothing\b|\bnothing new\b|\bhas stopped\b|\bmost of the\b/i);
  const scope = overviewIdentityOf(r, { publicDossier: true }).scope;
  return { key: 'overview', title: 'Overview', parts: only([
    scope && { kind: 'text', words: String(scope) },
    o.arrivalScene && { kind: 'scene', head: 'Arrival scene', words: String(o.arrivalScene) },
    { kind: 'facts', rows: [
      ['Size', id.tier], ['Population', id.population ? formatCount(id.population) : null],
      ['Age', id.age ? `${id.age} ${id.age === 1 ? 'year' : 'years'}` : id.age === 0 ? 'Newly founded' : null], ['Terrain', id.terrain],
      ['Prosperity', statusCase(o.prosperity)], ['Safety', statusCase(o.safetyBand || o.safety)],
    ].filter(([, word]) => word) },
    streets && { kind: 'text', words: streets, slanted: true },
    crises.length > 0 && { kind: 'named', head: crises.length === 1 ? 'Active crisis' : 'Active crises', rows: crises },
    tensions.length > 0 && { kind: 'entries', head: 'Current tensions', rows: tensions.map((t) => ({ name: t.name, words: t.sides.split(' \u00b7 ').join(' / ') })) },
    o.settlementReason && { kind: 'entries', head: 'Character and origin', rows: [{ name: '', label: 'Settlement origin', words: String(o.settlementReason).split('\n').map((line) => openSaid(r, line)).filter(Boolean).join('\n') }] },
  ]) };
}

/** @param {any} r @param {any} vm @returns {Chapter | null} */
function institutionsOf(r, vm) {
  const detailed = vm.services.detailed || [];
  if (!detailed.length) return null;
  const raw = new Map((Array.isArray(r.institutions) ? r.institutions : []).filter((/** @type {any} */ x) => x && typeof x === 'object').map((/** @type {any} */ x) => [x.id || entityIdFor('institution', x), x]));
  const keeper = houseConnectionLines(r);
  /** @type {Map<string, any[]>} */ const offers = new Map();
  for (const list of Object.values(servicesShownOf(r, { audience: 'player' }) || {})) for (const svc of Array.isArray(list) ? list : []) {
    if (!svc || typeof svc !== 'object' || !(/** @type {any} */ (svc)).institution) continue;
    const house = institutionDisplayName(/** @type {any} */ (svc).institution); offers.set(house, [...(offers.get(house) || []), svc]);
  }
  const groupPrinted = (/** @type {string} */ kind) => String(printedGroupingOf(cap(humanize(kind))));
  const nameOf = (/** @type {any} */ i) => String(houseNameShownIn(raw.get(i.id) || i, r));
  const groups = orderByGroup(detailed, { nameOf, groupOf: (/** @type {any} */ i) => groupPrinted((i.category || 'other').toLowerCase()), catchAll: [groupPrinted('other')] });
  return { key: 'institutions', title: 'Institutions', parts: [{ kind: 'houses', groups: groups.map(({ members }) => ({
    label: groupPrinted(((/** @type {any} */ (members[0])).category || 'other').toLowerCase()),
    rows: members.map((/** @type {any} */ i) => {
      const [who, ...rest] = String(keeper?.(raw.get(i.id)?.name) || '').split(': ');
      return {
        name: nameOf(i), words: openSaid(r, (markOnPage(r, 'house', raw.get(i.id)) && raw.get(i.id)?.descOrdinary) || i.description), see: rest.length ? [who, rest.join(': ')] : who ? ['', who] : null,
        offers: orderByName(offers.get(i.name) || [], (/** @type {any} */ svc) => institutionHouseLabel(svc.name)).map((/** @type {any} */ svc) => ({ name: String(nameMarkPrinted(institutionHouseLabel(svc.name))), words: openSaid(r, serviceLinePrinted(svc.desc, r)) })),
      };
    }),
  })) }] };
}

/** @param {any} svc @param {any} r */
const serviceNamed = (svc, r) => String(lineBritish(humanize(nameMarkPrinted(institutionHouseLabel(svc))) || (svc?.institution ? humanize(institutionHouseLabelShownIn(svc.institution, r)) : '')));
/** @param {any} r @param {any} vm @returns {Chapter | null} */
function servicesOf(r, vm) {
  const shown = /** @type {any} */ (servicesShownOf(r, { audience: 'player', stored: vm.services.available }) || {});
  const priceOf = pricesSaidOf(r);
  const listOf = (/** @type {any} */ v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.entries(v).map(([name, x]) => (x && typeof x === 'object' ? x : x ? { name } : null)) : []).filter(Boolean);
  // the price in words, and never why it is so: the reason stands behind the first comma
  const kinds = orderByName(Object.keys(SERVICE_LABELS), serviceLabel).map((key) => ({ label: String(tokenCase(serviceLabel(key))),
    items: orderByName(listOf(shown[key]).map((/** @type {any} */ svc) => ({ name: serviceNamed(svc, r), price: String(priceOf?.(svc)?.words || '').split(', ')[0] })).filter((/** @type {any} */ x) => x.name), (/** @type {any} */ x) => x.name) })).filter((c) => c.items.length);
  return kinds.length ? { key: 'services', title: 'Services', parts: only([priceOf && { kind: 'text', words: 'Price: usual, where none is given.' }, { kind: 'services', kinds }]) } : null;
}

/** A note behind a good that says what the ground or a ruler does to it; one that only says what the good is stays. */
const GOODS_NOTE = /\s*\((?:local|ancient|nearby|taxed|seized|needs|short|naval|by )[^)]*\)|\s*\([^)]*(?:exhausted|depleted|cleared|damaged|only|blocked)\)/gi;
/** Goods as plain words, A to Z, each once. @param {readonly unknown[]} list @param {(good: any) => unknown} word */
const goodsOf = (list, word) => orderByName([...new Set((list || []).map((x) => String(cap(label(printedName(goodNamePrinted(String(word(x) || '')))) || '')).replace(GOODS_NOTE, '').trim()).filter(Boolean))], (w) => w);

/** @param {any} r @param {any} vm @returns {Chapter} */
function economicsOf(r, vm) {
  const e = vm.economics;
  const trade = tradeListsAsPrinted(r, { audience: 'player' });
  const pill = (/** @type {'exports' | 'imports'} */ way) => (/** @type {any} */ item) => tradePillWord(item, way);
  const opening = openSaid(r, woven(r, [sentenceAt('economics.prosperityHeader', /** @type {any} */ (economyDeskRead(r, { publicDossier: true, playerView: true, tier: r.tier, publicSite: 'economy:economics' })).prosperityHeader)]), /\bow(?:e|es|ed|ing)\b|\bdebts?\b/i);
  const lists = [
    ['Exports', trade.tradeStopped ? [] : goodsOf(trade.exports, pill('exports'))], ['Imports', trade.tradeStopped ? [] : goodsOf(trade.imports, pill('imports'))],
    ['Produced locally', goodsOf(trade.local, (x) => x)],
  ].filter(([, items]) => items.length);
  return { key: 'economics', title: 'Economics', parts: only([
    opening && { kind: 'text', words: opening, slanted: true },
    { kind: 'facts', rows: [['Prosperity', cap(e.prosperity)], ['Kind of market', cap(e.economicComplexity)], ['Trade route', tokenCase(humanize(e.tradeAccess))]].filter(([, word]) => word) },
    lists.length > 0 && { kind: 'lists', head: 'Trade', rows: lists },
  ]) };
}

/** @param {any} vm @returns {Chapter | null} */
function resourcesOf(vm) {
  const v = vm.resources; const own = new Set(v.nearbyCustom || []);
  const ground = (/** @type {any} */ it) => (own.has(it) ? humanize(goodNamePrinted(label(it))) : cap(Object.hasOwn(RESOURCE_DISPLAY_LABELS, it) ? resourceDisplayName(it) : humanize(goodNamePrinted(label(it)))));
  // what lies around, with no word on how much of it there is; what is worked out is left out
  const rows = [
    ['Nearby', orderByName([...new Set([...(v.nearbyAbundant || []), ...(v.nearbyAvailable || [])].map(ground))], (/** @type {string} */ w) => w)],
    ['Raw commodities', orderByName([...new Set((v.availableCommodities || []).map(ground))], (/** @type {string} */ w) => w)],
  ].filter(([, items]) => items.length);
  return rows.length ? { key: 'resources', title: 'Resources', sub: v.terrain ? String(cap(terrainPrinted(v.terrain))) : '', parts: [{ kind: 'lists', rows }] } : null;
}

/**
 * WHAT A POWER IS, in the clauses the record's own lines have for it: the only ones printed of a line the maker did not write. Every other clause of
 * those lines weighs the power, says where it stands or whom it stands with, and a clause that is not known is taken for one of them.
 */
const WHAT_A_POWER_IS = new Set([
  'Craft guilds regulating production and apprenticeships', 'The trades regulate their own production and apprenticeships', 'Craft masters controlling production standards and apprenticeships', 'Artisan guilds maintaining standards in a thin economy',
  'Those who make and mend things here', 'The people who make and mend things here, and who say so when they see bad work', 'You hear them before you meet them: tools at work from first light, and talk of prices when the tools are laid down', 'Plain dealers, by their own account',
  'Gentry families with land nearby', 'Noble families with land and old privileges', "The local lord's household", 'Old blood and old claims to land', 'They speak of the fields as theirs, and of the people who work them as if they came with the ground',
  'One family owns the land, and its head rules everyone who lives on it', 'The people who hold land here also hold the seat',
  'Merchants with local reach', 'The traders of the place', 'A small group of traders who come on market days', 'The established merchants fund civic works', 'Traders with goods to shift and debts to collect', 'They seldom raise their voices',
  'International merchant houses controlling port licences and import flows', 'Maritime traders and factor houses that control the imports and exports',
  'City watch', 'Town watch', 'Village watch', 'it enforces ordinances, manages disorder, and reports to the council', 'it enforces ordinances, manages disorder, and reports to the hall', 'Those who carry arms here, paid or sworn', 'Those who carry arms on behalf of the place',
  'Able-bodied residents who take up arms', 'Their boots and their steel are kept clean, and they like to be seen', 'They drink with their own and vouch for their own', 'The people who bear arms for the place also run it', 'Part-time armed volunteers with little organization',
  'Outside professionals brought in or passing through', 'An outside force that took the place and keeps it', 'External administrative body', 'Healers, clerics, and pragmatists with emergency health powers', 'They hold the debt and live elsewhere',
  'Emergency committee with authority over rationing, conscription, and defence spending',
  'Ordinary residents trusted with the common business, whatever their trade', 'Ordinary residents trusted with the common business', 'They keep the records, collect what is due, and decide which paper is the right one', 'Nothing here counts as finished until one of them has written it down',
  'They have a rule for most occasions, and now and then a way round it',
  'The oldest heads of the community decide things together', 'Elders guide the community by custom, not by formal authority', 'Respected elders guide the community', 'They remember who agreed to what, and who was standing there at the time',
  'The oldest heads in the place, asked about boundaries, marriages and bad blood, and seldom in a hurry to answer', 'They meet where everyone can see them and talk a matter right through', 'Neighbours bring them a quarrel before it grows into a feud',
  'The faithful here, with or without a priest of their own', 'The village priest is the most educated person for miles', 'Religious law is the law here', 'They mark the births, the marriages and the burials', 'The faithful gather at their call', 'They sit with the sick',
  'They speak for what is holy and have firm opinions about everything else', 'Disputes are carried to them, because an oath sworn before them is harder to break than one sworn anywhere else',
  'Those who work magic here, and those who would like to', 'People bring them what they cannot explain, such as a light where none was lit or a door that will not stay shut', 'The few who can work magic, which everyone here needs, decide everything else too',
  'They buy, sell and lend',
].map((clause) => clause.toLowerCase()));
/** Clauses that stand before another in one breath: what follows them is what the power wants or knows. */
const OPENINGS = /^((?:Believers|Mages|Merchants|Craftspeople|Landed families|Artisans|Traders) who act together|A second armed company|They mark the births, the marriages and the burials|They buy, sell and lend|They sit with the sick|The established merchants fund civic works)\b/;
/** What a power is, of the line the page prints of it. @param {any} r @param {string} text @returns {string} */
function whatItIs(r, text) {
  if (isMakersWords(r, text)) return text.trim();
  return sentencesOf(text).map((said) => {
    const clauses = said.replace(/[.!?]+$/, '').split(/;\s+/).map((clause) => (WHAT_A_POWER_IS.has(clause.toLowerCase()) ? clause : OPENINGS.exec(clause)?.[1] || '')).filter(Boolean);
    return clauses.length ? `${upperFirst(clauses.join('; '))}.` : '';
  }).filter(Boolean).join(' ');
}

/** @param {any} r @param {any} vm @returns {Chapter} */
function powerOf(r, vm) {
  const p = vm.power; const { head } = p;
  const { roster } = /** @type {any} */ (derivePowerStrata(r));
  const powers = rosterShownOf(roster, r).map(({ row }) => {
    const { faction: f = {}, name, powerRole } = /** @type {any} */ (row);
    const shown = houseNameShownOf(name, r);
    if (isNameOnlyCard('faction', f)) return { name: String(nameOnlyOf('faction', f) || shown), mark: '', words: '', first: false };
    const own = ownNameOf(r, name, { reader: true });
    return { name: [shown, own].filter(Boolean).join(', '), mark: powerRole === 'ruler' ? 'Holds the seat' : '', words: whatItIs(r, String(thorpePrinted(powerDescShownOf(r, f, f.desc) || ''))), first: powerRole === 'ruler' };
  });
  const rows = [
    ['Government', head ? head.governmentListed : p.governingName], ['The seat', head?.seatListed], ['Ruler', head?.ruler ? (typeof head.ruler === 'string' ? head.ruler : head.ruler.name) : null],
  ].filter(([, word]) => typeof word === 'string' && word);
  return { key: 'power', title: 'Power', sub: String(head?.government || ''), parts: only([
    rows.length > 0 && { kind: 'ledger', head: 'Who runs this settlement', rows },
    head?.how && { kind: 'text', words: String(head.how) },
    powers.length > 0 && { kind: 'entries', head: 'The powers', rows: [...powers.filter((x) => x.first), ...orderByName(powers.filter((x) => !x.first), (x) => x.name)].map(({ name, mark, words }) => ({ name, mark, words })) },
  ]) };
}

/** The walls and the watches that stand, each with its own text; without one there is no chapter. @param {any} r @param {any} vm @returns {Chapter | null} */
function defenceOf(r, vm) {
  const d = vm.defense;
  const nameOf = (/** @type {any} */ force) => String(institutionDisplayNameShownIn(force.name, r) || force.name);
  const groups = /** @type {Array<[string, string]>} */ ([['fortifications', 'Fortifications'], ['standing', 'Local forces']])
    .map(([key, head]) => ({ kind: 'entries', head, rows: orderByName(d.armedForces?.[key] || [], nameOf).map((/** @type {any} */ force) => ({ name: nameOf(force), words: openSaid(r, force.desc) })) })).filter((g) => g.rows.length);
  return groups.length ? { key: 'defense', title: 'Defence', parts: only([vm.overview.safetyBand || vm.overview.safety ? { kind: 'facts', rows: [['Safety', statusCase(vm.overview.safetyBand || vm.overview.safety)]] } : null, ...groups]) } : null;
}

/** How common magic is, whether the law allows it, who controls it, what it costs and how the faith sees it. */
const OF_MAGIC = ['Availability', 'Legality', 'Control', 'Price', 'Religion'];
/** @param {any} r @returns {Chapter | null} */
function magicOf(r) {
  const page = printedMagicOf(r, { faithUnlocked: false, reader: true });
  if (page.state === 'none-recorded') return null;
  const rows = page.standing.filter(([name, word]) => OF_MAGIC.includes(name) && word);
  if (page.state === 'no-magic') return page.line ? { key: 'magic', title: 'Magic', parts: [{ kind: 'text', words: page.line }] } : null;
  return rows.length ? { key: 'magic', title: 'Magic', parts: [{ kind: 'ledger', head: 'Magic in this settlement', rows }] } : null;
}

/**
 * The people as the page words them (peopleView.js :: personOf), under the powers it lists them by: the name, the title, the house, the place in a power, the
 * temperament and how they deal. A person their maker closed is a name and nothing more, after the rest.
 * @param {any} r @returns {Chapter | null}
 */
function peopleOf(r) {
  const all = Array.isArray(r.npcs) ? r.npcs : [];
  const groups = groupsOf(openCardsOf('npc', all), r).map(({ label: power, members }) => ({
    label: String(power),
    people: members.map((/** @type {any} */ npc) => {
      const c = /** @type {any} */ (personOf(npc, { page: r, town: null, reader: true, placeNames: null, canAuthorNpc: false, editMode: false }));
      const lines = [...c.publicTraits.filter((/** @type {any} */ t) => t.label === 'Temperament').map((/** @type {any} */ t) => [t.label, t.value]), ['', c.wLine], ['How they deal', c.dealing]];
      return {
        name: String(c.shownName || npc.name || ''),
        beside: [[c.titled || (!c.cardDoor && npc.title) || '', (c.hasSubline && c.honorific) || ''].filter(Boolean).join(', '), c.born || c.nativeRole, c.cardDoor && houseNameShownIn(c.cardDoor.name, r), c.cardPowerTail].filter(Boolean).map((w) => String(thorpePrinted(w))),
        lines: lines.filter(([, words]) => typeof words === 'string' && words).map(([name, words]) => ({ label: name, words: String(thorpePrinted(words)) })),
      };
    }),
  }));
  const named = orderByName(nameOnlyCardsOf('npc', all).map((card) => nameOnlyOf('npc', card)), (name) => name);
  return groups.length || named.length ? { key: 'npcs', title: 'NPCs', parts: [{ kind: 'people', groups, named }] } : null;
}

/** The hours of the day, where people meet and what children are told; of a stranger's first words, those on the road and the country. The rest of the page's lines
 *  weigh the powers, the food and the law, or say what a stranger is not told. @param {any} r @returns {Chapter | null} */
function dailyLifeOf(r) {
  const slot = (/** @type {string} */ key, /** @type {RegExp | undefined} */ leave = undefined, /** @type {RegExp | undefined} */ keep = undefined) => {
    const said = String(deriveDailyLifeSlot(key, r)?.text || '').trim();
    return said === DAILY_LIFE_EMPTY_SLOT_TEXT ? '' : sentencesOf(openSaid(r, said, leave)).filter((x) => !keep || keep.test(x)).join(' ');
  };
  const lines = [
    slot('outsider_impressions', undefined, /\b(?:road|wild|frontier|beasts|country|the way)\b/i),
    slot('dawn_work', /\bfood\b|\bcounted\b|\bgaps\b|\bqueue\b|\bleft to gather\b/i),
    slot('gathering_places'),
    slot('child_warnings', /\bspare\b|\bquarrels?\b|\blittle enough\b|\bgoing without\b|\btempers\b|\bfeelings\b|\bangry\b/i),
  ].filter(Boolean);
  return lines.length ? { key: 'dailyLife', title: 'Daily life', parts: lines.map((words) => ({ kind: 'text', words })) } : null;
}

/** What a rite's text says of the trade the place lives by. */
const WHO_LIVES_BY = /\btakes in\b|\bliving from\b|\blives by\b|\bbrings?\b.*\b(?:more than|money too)\b/i;
/** The rows of the shared page's Traditions, drawn by the maker's save. @param {any} r @returns {import('../lib/printedPages.js').PrintedTradition[]} */
function servedTraditionsOf(r) {
  const rows = publicProseOf(r, 'traditions');
  return (Array.isArray(rows) ? rows : []).map((row) => ({
    name: String(row?.name || 'An observance'), word: String(row?.chip || ''), when: typeof row?.when === 'string' && row.when ? row.when : null,
    text: String(thorpePrinted(typeof row?.text === 'string' ? row.text : '')), card: null, keptBy: null, lastHeld: null, provenance: null, own: false,
  }));
}

/** The rumours the maker lifted onto the shared page, each its telling and where it is heard. @param {any} r */
function liftedRumoursOf(r) {
  const rows = publicProseOf(r, 'town:rumors');
  return (Array.isArray(rows) ? rows : []).filter((row) => row && typeof row.telling === 'string' && row.telling && typeof row.heard === 'string')
    .map(({ telling, heard }) => ({ telling, heard }));
}


/** @param {any} r @param {any} vm @returns {Chapter | null} */
function historyOf(r, vm) {
  const h = vm.history;
  const said = (/** @type {any} */ v) => { const words = String((typeof v === 'string' ? v : v?.text || v?.description || v?.name) || '').trim(); return !words || isMakersWords(r, words) ? words : upperFirst(withStop(words)); };
  const founding = [['Summary', 'summary'], ['Origin', 'origin'], ['Founded by', 'foundedBy'], ['Early trial', 'initialChallenge'], ['How it survived', 'overcoming']].map(([name, key]) => [name, openSaid(r, said(h.founding?.[key]))]).filter(([, words]) => words);
  const site = /** @type {any} */ (generalDeskLines(r, { publicDossier: true, playerView: true, tier: r.tier, publicSite: 'general:history' })).history;
  const founded = openSaid(r, woven(r, [site.foundedLine]));
  const tensions = tensionsOf(r, vm).filter((t) => t.words);
  const shown = (vm.history.tensions || []).map((/** @type {any} */ t) => (typeof t?.description === 'string' ? withStop(t.description) : ''));
  const events = [...(h.events || [])].sort((a, b) => (a?.yearsAgo ?? 0) - (b?.yearsAgo ?? 0)).map((ev) => {
    const kind = ev.title && ev.type && eventKindOfItsName(ev.title, ev.type) !== 'exile_return' ? eventKindBesideName(ev.title, ev.type) : '';
    return {
      ago: ev.yearsAgo ?? null, when: ev.yearsAgo != null ? `${ev.yearsAgo} ${ev.yearsAgo === 1 ? 'year' : 'years'} ago` : (ev.recencyLabel || 'Past'),
      name: String(ev.title || (ev.type ? eventKindNameOf(ev.type) : 'Event')), kind: String(kind || ''),
      words: !ev.description || shown.includes(tensionDescriptionShown(r, ev)) ? '' : isMakersWords(r, ev.description) ? ev.description.trim() : sentencesOf(withStop(ev.description)).map(whatHappened).filter(Boolean).join(' '), cause: openSaid(r, said(ev.cause)),
    };
  });
  const parts = only([
    tensions.length > 0 && { kind: 'entries', head: 'Current tensions', rows: tensions.map(({ name, sides, words }) => ({ name, label: 'Sides', said: sides, words })) },
    (founding.length > 0 || founded) && { kind: 'ledger', head: 'Founding', lead: founded, rows: founding, plain: true },
    events.length > 0 && { kind: 'events', head: 'Past events', age: Number(h.age) > 0 ? Number(h.age) : null, rows: events },
  ]);
  return parts.length ? { key: 'history', title: 'History', parts } : null;
}

/** The cover's line and rows. @param {any} vm @param {Array<{ name: string, words: string }>} crises */
function coverOf(vm, crises) {
  const id = vm.identity; const o = vm.overview; const { head } = vm.power;
  const access = id.tradeAccess && id.tradeAccess !== 'random' ? cap(humanize(id.tradeAccess)) : null;
  const top = crises.slice(0, 2); const more = crises.length - top.length;
  return {
    line: [id.tier, id.population && `population ${formatCount(id.population)}`, access, id.age ? `${id.age} years old` : null, id.terrain && cap(terrainPrinted(id.terrain))].filter(Boolean).join(' \u00b7 '),
    rows: [
      (head?.government || vm.power.governingName) && { label: 'Governed by', value: head?.government || vm.power.governingName, after: head?.government && head.seat ? [' \u00b7 ', head.seat] : '' },
      o.prosperity && { label: 'Prosperity', value: cap(o.prosperity) }, (o.safetyBand || o.safety) && { label: 'Safety', value: String(statusCase(o.safetyBand || o.safety)) },
      ...top.map((x, i) => ({ label: i ? '' : crises.length === 1 ? 'Active crisis' : 'Active crises', value: x.name, note: [x.words, i === top.length - 1 && more > 0 ? `${more} more inside.` : ''].filter(Boolean).join(' ') })),
    ].filter(Boolean),
  };
}

/** The strings the maker typed, which the print leaves as typed (display/townPrinted.js). @param {any} r @returns {string[]} */
function typedBy(r) {
  /** @type {Set<string>} */ const out = new Set(); const seen = new Set();
  const take = (/** @type {any} */ v) => { if (typeof v === 'string') { if (v.trim()) out.add(v.trim()); } else if (v && typeof v === 'object') Object.values(v).forEach(take); };
  const walk = (/** @type {any} */ v) => {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (isMaterializedCustomContent(v) || (typeof v.id === 'string' && v.id.startsWith('npc_added_'))) take(v);
    if (v._userEdits && typeof v._userEdits === 'object') for (const e of Object.values(v._userEdits)) take(/** @type {any} */ (e)?.value);
    Object.values(v).forEach(walk);
  };
  walk(r); take(r.config?.customName);
  return [...out];
}

/**
 * ALL THE PLAYERS' PDF PRINTS, from the opened answer of the private link and nothing else. Everything is plain and can be cloned to the worker.
 * @param {any} opened gallery.js :: fetchPartyLinkDossier's answer @throws {NotAReadersCopyError}
 */
export function playersPagesOf(opened) {
  const served = readersRecordOf(opened);
  const r = /** @type {any} */ (withVeilMarksOf(served, { ...recordWithRoleTitlesFollowed(printRecordOf(served, { audience: 'reader' })) }));
  MAKERS.set(r, new Set((opened.ownWords || []).map((/** @type {any} */ own) => (ownWordsText(own?.html) || '').trim()).filter(Boolean)));
  const vm = /** @type {any} */ (buildViewModel({ settlement: r, audience: 'reader' }));
  const rites = servedTraditionsOf(r); const rumours = liftedRumoursOf(r);
  const groups = [
    { title: 'Summary', chapters: [overviewOf(r, vm)] },
    { title: 'Systems', chapters: [institutionsOf(r, vm), servicesOf(r, vm), economicsOf(r, vm), resourcesOf(vm), powerOf(r, vm), defenceOf(r, vm), magicOf(r)] },
    { title: 'World', chapters: [
      peopleOf(r), dailyLifeOf(r),
      rites.length > 0 && { key: 'traditions', title: 'Traditions', parts: [{ kind: 'rites', rows: rites.map(({ name, word, when, text }) => ({ name, when: [word, when].filter(Boolean).join(' \u00b7 '), words: openSaid(r, text, WHO_LIVES_BY) })) }] },
      historyOf(r, vm),
      rumours.length > 0 && { key: 'rumors', title: `Rumours in ${r.name || 'this settlement'}`, parts: [{ kind: 'entries', rows: rumours.map(({ telling, heard }) => ({ name: telling, words: heard })) }] },
    ] },
  ].map((g) => ({ title: g.title, chapters: /** @type {Chapter[]} */ (g.chapters.filter((c) => c && c.parts.length > 0)) })).filter((g) => g.chapters.length > 0);
  const printed = JSON.stringify(groups);
  return {
    name: String(r.name || ''), tier: String(r.tier || ''), cover: coverOf(vm, crisesOf(r, vm)), groups,
    typed: typedBy(r).filter((words) => printed.includes(JSON.stringify(words).slice(1, -1))),
    staple: dailyFoodOf(r),
  };
}
import { dailyFoodOf } from '../domain/display/stapleSaid.js'; // what is eaten here daily, for the print's last step
