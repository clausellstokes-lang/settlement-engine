/**
 * dossierSearchPages.js - WHAT THE DOSSIER'S OTHER PAGES PRINT, as things the search can find (the lane SEARCH WORDS of
 * 2026-12-25, S2 and S4): who rules (the Power page's head), the rumours, the goods of the trade lists, what defends the
 * settlement, and the crisis. Each family is read by the function its own page reads, over the record that page is handed,
 * for the reader who searches: so nothing is found here that the page would not show that reader.
 *
 *   seat     Power      `seatHead.js :: seatHeadOf`, the rows of the page's head
 *   rumour   Rumours    the maker: `rumorWords.js :: townRumorWordsOf`; a reader: the rumours the maker shared (`town:rumors`)
 *   good     Economics  `tradeListDisplay.js :: tradeListsAsPrinted`, one good once, with every list it stands on
 *   force    Defence    `defenseDisplay.js :: deriveArmedForces`, its five groups
 *   crisis   Crisis     the maker: `crisisPage.js :: composeCrisisPage`; a reader: the Overview's crisis lines
 *
 * Pure: no React, no store, no writes. Read by the search's lazy chunk alone.
 *
 * @enforced-by tests/domain/dossier/dossierSearchPages.test.js
 * @enforced-by tests/security/dossierSearchPages.test.jsx
 */
import { seatHeadOf } from './seatHead.js';
import { rulingChainOf } from './powerStrata.js';
import { entityAnchor } from './entityLinks.js';
import { SEAT_PLACE, TRADE_PLACE, READERS_CRISIS_PLACE, forceAddressOf, rumourAddressOf } from './searchPlaces.js';
import { townRumorWordsOf } from '../rumors/rumorWords.js';
import { publicProseOf } from '../display/publicProse.js';
import { tradeListsAsPrinted, tradeMarkOf } from '../display/tradeListDisplay.js';
import { tradePillWord } from '../display/tradePillWord.js';
import { goodNamePrinted } from '../display/goodNamesPrinted.js';
import { neededNamesOf } from '../display/criticalImportsShown.js';
import { printedName } from '../display/printedNames.js';
import { deriveArmedForces } from '../display/defenseDisplay.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../display/institutionDisplayNameShown.js';
import { institutionDescShown } from '../display/institutionDescShown.js';
import { composeCrisisPage } from '../crisis/crisisPage.js';
import { crisisHookFor } from '../crisis/crisisHooks.js'; import { crisisStoryOf } from '../crisis/crisisStory.js';
import { crisisNamePrinted } from '../display/crisisNamePrinted.js';

/**
 * @typedef {{ type: string, key: string, tab: string, id: string|null, names: unknown[], text: unknown[], kinds?: unknown[], prominence: number, raw: unknown, meta: Record<string, unknown> }} PageThing
 * @typedef {{ playerView?: boolean, publicDossier?: boolean, fromBefore?: boolean }} Reader
 */

/** @param {any} view @param {boolean} reader @param {boolean} kept what only the GM sees is kept back @returns {PageThing[]} */
function seatOf(view, reader, kept) {
  const seen = seatHeadOf(view, { reader }); const head = kept ? headForReader(seen) : seen;
  if (!head) return [];
  const holder = head.ruler ? rulingChainOf(view).npc?.name || head.ruler.name : null;
  return [{
    type: 'seat', key: 'seat', tab: 'power', id: null,
    names: [head.government],
    text: [head.modifier, head.seat?.name, head.seat?.strength, head.ruler?.name, head.ruler?.title, head.ruler ? '' : head.absence],
    kinds: [head.ruler?.title],
    prominence: 0, raw: head,
    // who the seat's own words find beside it: the holder's card and the power's, each as the head names it to this reader
    meta: { holder, power: head.seat?.name || null, government: head.government, at: SEAT_PLACE },
  }];
}

/** @param {any} view @param {boolean} reader @returns {PageThing[]} */
function rumoursOf(view, reader) {
  const shared = reader ? publicProseOf(view, 'town:rumors') : null;
  const rows = reader ? (Array.isArray(shared) ? shared : []).filter((r) => r && typeof r.telling === 'string' && r.telling && typeof r.heard === 'string')
    : townRumorWordsOf(view);
  return rows.map((/** @type {any} */ r, /** @type {number} */ i) => ({
    type: 'rumour', key: `rumour:${i}`, tab: 'rumors', id: null, names: [],
    text: reader ? [r.telling, r.heard] : [r.telling, r.heard, r.kind, r.so, r.card?.name], kinds: reader ? [] : [r.kind], prominence: 0, raw: r, meta: { at: rumourAddressOf(r) },
  }));
}

/** The lists of the Economics page's trade, by the heads the page prints over them; a good of transit by the words of the page's key (deviceChoices.js :: TRANSIT_KEYS). */
export const TRADE_HEADS = Object.freeze({ exports: 'Exports', imports: 'Imports', local: 'Produced locally', needed: 'Needed, and not brought in', transit: 'Brought in and sold on' });
const upperFirst = (/** @type {string} */ s) => s.charAt(0).toUpperCase() + s.slice(1);

/** @param {any} view @param {boolean} reader @param {boolean} kept what only the GM sees is kept back @returns {PageThing[]} */
function goodsOf(view, reader, kept) {
  const eco = view?.economicState;
  if (!eco) return [];
  const lists = tradeListsAsPrinted(view, { audience: reader ? 'player' : 'owner' });
  /** @type {Map<string, { good: string, heads: string[], route: string }>} */
  const goods = new Map();
  const route = String(eco.tradeAccess || 'road').replace(/_/g, ' ');
  const put = (/** @type {unknown} */ word, /** @type {string[]} */ heads, /** @type {boolean} */ travels) => {
    const good = upperFirst(String((kept ? goodForReader(word) : word) ?? '').trim());
    if (!good) return;
    const row = goods.get(good.toLowerCase()) || { good, heads: [], route: '' };
    for (const h of heads) if (!row.heads.includes(h)) row.heads.push(h);
    if (travels) row.route = route;
    goods.set(good.toLowerCase(), row);
  };
  for (const raw of lists.exports) {
    const mark = tradeMarkOf(raw);
    put(goodNamePrinted(tradeMarkOf(tradePillWord(raw, 'exports')).label), mark.kinds.includes('transit') && !kept ? [TRADE_HEADS.exports, TRADE_HEADS.transit] : [TRADE_HEADS.exports], true);
  }
  if (!lists.tradeStopped) for (const raw of lists.arriving) put(goodNamePrinted(tradePillWord(raw, 'imports')), [TRADE_HEADS.imports], true);
  for (const raw of lists.local) put(printedName(goodNamePrinted(String(raw).replace(/_/g, ' '))), [TRADE_HEADS.local], false);
  if (!kept) for (const name of neededNamesOf(lists.needed)) put(name, [TRADE_HEADS.needed], false);
  return [...goods.values()].map((row, i) => ({
    // what stands in brackets only explains the good: "timber (for large vessels)" is a timber
    type: 'good', key: `good:${i}`, tab: 'economics', id: null, names: [row.good.replace(/\s*\([^()]*\)\s*$/, '') || row.good], text: [row.good, row.route], kinds: row.heads, prominence: row.heads.length, raw: row, meta: { at: TRADE_PLACE },
  }));
}

/** The Defence page's groups of what defends the settlement, in the page's order and by the page's labels. */
export const FORCE_GROUPS = Object.freeze([
  ['fortifications', 'Fortifications'], ['standing', 'Local forces'], ['contracted', 'Contracted forces'], ['charter', 'Monster response'], ['arcane', 'Arcane defence'],
]);

/** @param {any} view @param {boolean} reader @param {boolean} kept what only the GM sees is kept back @returns {PageThing[]} */
function forcesOf(view, reader, kept) {
  const groups = /** @type {Record<string, any[]>} */ (/** @type {unknown} */ (deriveArmedForces(view)));
  return FORCE_GROUPS.flatMap(([key, label]) => (groups[key]?.length && (!kept || READER_FORCES.includes(key)) ? [{
    type: 'force', key: `force:${key}`, tab: 'defense', id: null, names: [label],
    text: groups[key].flatMap((i) => [institutionDisplayNameShownIn(i, /** @type {never} */ (view)), institutionDescShown(i, view, { audience: reader ? 'reader' : 'owner' })]),
    prominence: groups[key].length, raw: { label, members: groups[key] }, meta: { at: forceAddressOf(label) },
  }] : []));
}

/** The named strings of every row of a list. @param {unknown} rows @param {string[]} keys @returns {unknown[]} */
const fieldsOf = (rows, keys) => (Array.isArray(rows) ? rows.flatMap((r) => keys.map((k) => r?.[k])) : []);

/** @param {any} view @param {boolean} reader @returns {PageThing[]} */
function crisesOf(view, reader) {
  if (!reader) {
    return composeCrisisPage(view).map((/** @type {any} */ section, i) => ({
      type: 'crisis', key: `crisis:${i}`, tab: 'crisis', id: section.id || null, names: [section.label, section.line],
      text: [section.summary, ...fieldsOf(section.cast, ['roleLabel', 'reason']), ...fieldsOf(section.levers, ['holderName']),
        // a house by the name the page prints for it, a person by their own
        ...(section.cast || []).map((/** @type {any} */ r) => (r.kind === 'institution' ? institutionHouseLabelShownIn(r.name, view) : r.name)),
        ...(section.levers || []).map((/** @type {any} */ l) => institutionHouseLabelShownIn(l.institution, view)),
        ...fieldsOf(section.seeFirst, ['label', 'text']), section.ifNothingIsDone, section.hook],
      prominence: 0, raw: section, meta: { at: entityAnchor('crisis', { id: section.id }) },
    }));
  }
  const stresses = (Array.isArray(view?.stress) ? view.stress : [view?.stress]).filter(Boolean);
  return stresses.map((/** @type {any} */ v, /** @type {number} */ i) => {
    const hook = crisisHookFor(view, v);
    const said = crisisNamePrinted(v.label || v.type), story = crisisStoryOf(view, v);
    return { type: 'crisis', key: `crisis:${i}`, tab: 'overview', id: null, names: [said, v.label || v.type], text: [story, hook], prominence: 0, raw: { said, story, hook }, meta: { at: READERS_CRISIS_PLACE } };
  });
}

/**
 * The things of the other pages, for one reader, over THE RECORD THE PAGES ARE HANDED (never a copy projected again: the page reads its record
 * once, so a second projection answers otherwise than the page, and the difference would tell of what is withheld).
 * @param {unknown} view @param {Reader} viewer @returns {PageThing[]}
 */
export function thingsOnPages(view, viewer) {
  const reader = viewer.playerView === true || viewer.publicDossier === true; const kept = isReader(viewer); // what only the GM sees
  return [seatOf, goodsOf, forcesOf, crisesOf, rumoursOf].flatMap((family) => {
    // a list its own page cannot read (a record saved broken) is no list to search, and must not take the search line down with it
    try { return family(view, reader, kept); } catch { return []; }
  });
}
import { READER_FORCES, goodForReader, headForReader, isReader } from '../display/gmOnly.js'; // at the end of the file, so no cited line moves
