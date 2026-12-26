import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { tradeListsAsPrinted, tradeMarkOf } from '../../domain/display/tradeListDisplay.js';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { composeCrisisPage } from '../../domain/crisis/crisisPage.js';
import { seatCandidatesOf } from '../../domain/dossier/seatHolder.js';
import { rulerWordsOf } from '../../domain/seat/rulerTitleShown.js';
import { governmentNameOf, seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { heldGoods } from '../../domain/townEdit/goodsListed.js';
import { namesStanding } from '../../domain/townEdit/namesStanding.js';
import { asPagesSay } from './saidOnPages.js';
import { wholeNameTest } from '../../domain/townEdit/wholeName.js';
import { houseLabel } from './changeSummary.js';
import { upperFirst } from '../new/tabs/economicsView.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { FIELDS_APART, TOWN_PAGE_WORDS as W, goodTells, nowReads, ownNamesLine, pagesThatSay, stillNamedLine } from '../../copy/townPages.js';

/**
 * townPages/heldNames.js: WHAT THE SETTLEMENT HAS, AND WHAT TAKING IT OUT LEAVES (REMOVING 1; the owner's words of 2026-12-18 and
 * 2026-12-22). For the pages that change a kind (TownAddingPage.jsx) it hands the settlement's OWN names, as its pages print them, each
 * with the door's removal of it, and what its own page says first of it. For them and for a person's page it tells what the door's
 * delta does not: who rules now, and where a removed name still stands. It writes nothing and removes nothing.
 *
 * @typedef {{ key: string, name: string, fits: boolean, held: true, side?: 'export' | 'import', label?: string, category?: string, row: any, change: Record<string, unknown> }} HeldEntry
 */

const list = (v) => (Array.isArray(v) ? v : []);
const entriesOfStress = (s) => [s?.stress].flat().filter((e) => e && typeof e === 'object' && e.type);
/** A good's words, marks and case aside, by which a stored label meets the one the page prints. */
const plain = (label) => String(label ?? '').replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+\s*$/i, '').trim().toLowerCase();
const houseName = (name, town) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');

/** The goods of one side that Economics prints, each by the word it prints there. @param {any} base @param {'export' | 'import'} side @returns {HeldEntry[]} */
function goodsHeld(base, side) {
  const eco = base?.economicState;
  if (!eco) return [];
  const [stored, word] = /** @type {[any, 'exports' | 'imports']} */ (side === 'export' ? [eco.primaryExports, 'exports'] : [eco.primaryImports, 'imports']);
  const printed = tradeListsAsPrinted(base, { audience: 'owner' });
  const shown = new Set((side === 'export' ? printed.exports : [...printed.arriving, ...printed.needed]).map(plain));
  // under a crisis that stops all trade the page prints a side empty: the goods are still the settlement's own
  const filed = list(stored).map(String), named = new Set(filed.map(plain));
  // a ware that began to pass since the lists were written is printed and not filed: it is taken off by the label the page prints
  const passing = side === 'export' ? printed.exports.map(String).filter((label) => !named.has(plain(label))) : [];
  return [...filed.filter((label) => !shown.size || shown.has(plain(label))), ...passing]
    .map((label) => ({ key: `${side}:${label}`, name: upperFirst(String(goodNamePrinted(tradePillWord(label, word)))), fits: true, held: true, side, label, row: label, change: { kind: `remove-${side}`, label } }));
}

/** Every name of a kind the settlement has. @param {string} of @param {any} base @returns {HeldEntry[]} */
export function heldEntries(of, base) {
  if (of === 'institution') return list(base.institutions).filter((i) => i?.name).map((i) => ({ key: String(i.name), name: houseName(i.name, base), fits: true, held: true, category: String(i.category || ''), row: i, change: { kind: 'remove-institution', name: String(i.name) } }));
  if (of === 'crisis') return entriesOfStress(base).map((e) => ({ key: String(e.type), name: crisisNamePrinted(String(e.label || e.type)), fits: true, held: true, row: e, change: { kind: 'remove-crisis', type: String(e.type) } }));
  return [...goodsHeld(base, 'export'), ...goodsHeld(base, 'import')];
}

/** What the settlement's own page says first of a name. @param {string} of @param {HeldEntry} entry @param {any} base @param {(house: any) => string | null | undefined} descOf the page's one reader of a house's description */
export function heldTold(of, entry, base, descOf) {
  const desc = of === 'institution' ? descOf(entry.row) : of === 'crisis' ? composeCrisisPage(base).find((c) => c.type === entry.row.type)?.line : goodTells(String(base?.name || ''), entry.side, true);
  return { name: entry.name, desc: desc || null, needs: [], notes: [], facts: [] };
}

/** The ruler as Power names them: the name, and the words of the seat. @param {any} s */
function rulerOf(s) {
  const name = seatCandidatesOf(s)[0]?.name;
  return name ? [String(name), rulerWordsOf(s, String(name))].filter(Boolean).join(', ') : '';
}

/** Whether the same person rules under the same words, by another name alone (a new name is told on their card). @param {any} before @param {any} after */
function rulerRenamed(before, after) {
  const [was, now] = [before, after].map((s) => seatCandidatesOf(s)[0]);
  return !!was?.id && was.id === now?.id && rulerWordsOf(before, String(was.name)) === rulerWordsOf(after, String(now.name));
}

/**
 * Who rules, by what government, and in whose person, old and new, where a change moves one.
 * @param {any} before @param {any} after @returns {Array<[string, string, string]>} the page's label, what was, what is
 */
export function rulersMoved(before, after) {
  if (!before?.powerStructure || !after?.powerStructure) return [];
  const pairs = /** @type {Array<[string, string, string]>} */ ([
    [W.whoRules, seatPowerOf(before), seatPowerOf(after)],
    [W.governmentLabel, String(printedGovernmentName(governmentNameOf(before)) || ''), String(printedGovernmentName(governmentNameOf(after)) || '')],
    [W.rulerLabel, rulerOf(before), rulerRenamed(before, after) ? rulerOf(before) : rulerOf(after)],
  ]);
  return pairs.filter(([, was, now]) => now && was !== now);
}
/** The same as a page says it. @param {any} before @param {any} after @returns {Array<[string, string]>} */
export const rulersTold = (before, after) => rulersMoved(before, after).map(([label, was, now]) => [label, nowReads(was, now)]);

/**
 * The goods a settlement still makes, sells or buys, what its work asks from outside with them, and whether one of them is this good: its whole name in one
 * of theirs, whatever the case and without its bracket ("Iron" stands in "Iron ore (local iron mines exhausted)"). @param {any} town @returns {(label: unknown) => boolean}
 */
function stillAtHand(town) {
  const { exports, imports } = heldGoods(town);
  const all = [...exports, ...imports, ...list(town?.economicState?.localProduction), ...list(town?.economicState?.tradeDependencies).map((d) => d?.resource)].map(String);
  return (label) => {
    const whole = wholeNameTest(String(label ?? '').replace(/\s*\([^)]*\)\s*$/, '').trim());
    return !!whole && all.some((words) => new RegExp(whole.source, 'iu').test(words));
  };
}

/** Everything that stood before and does not after, by the name a sentence would say. @param {any} before @param {any} after @param {boolean} [altogether] a good that is still made, sold or bought there is not gone @returns {Array<{ name: string, words: string[], anyCase: boolean }>} */
function goneNames(before, after, altogether = false) {
  const kept = altogether ? stillAtHand(after) : () => false;
  const gone = (was, now, keyOf) => { const held = new Set(list(now).map(keyOf)); return list(was).filter((x) => !held.has(keyOf(x))); };
  const standing = new Set(list(after?.npcs).map((p) => String(p?.name)));
  const goods = (side) => gone(before?.economicState?.[side], after?.economicState?.[side], plain).filter((label) => !kept(label))
    .map((label) => ({ name: upperFirst(String(goodNamePrinted(tradePillWord(tradeMarkOf(label).label, side === 'primaryExports' ? 'exports' : 'imports')))), words: [String(label).replace(/\s*\([^)]*\)\s*$/, '')], anyCase: true }));
  return [
    ...gone(before?.npcs, after?.npcs, (p) => String(p?.id)).filter((p) => !standing.has(String(p.name))).map((p) => ({ name: String(p.name), words: [String(p.name).replace(/\s*\(.*\)$/, '')], anyCase: false })),
    ...gone(before?.institutions, after?.institutions, (i) => String(i?.name)).map((i) => ({ name: houseLabel(i.name, before), words: [...new Set([String(i.name), houseName(i.name, before)])], anyCase: false })),
    ...gone(entriesOfStress(before), entriesOfStress(after), (e) => String(e.type)).map((e) => ({ name: crisisNamePrinted(String(e.label || e.type)), words: [String(e.label || e.type)], anyCase: true })),
    ...goods('primaryExports'), ...goods('primaryImports'),
  ];
}

/**
 * Each removed name that some words still say, with the pages that print them, A to Z: `said` by the settlement's words, `own` by the maker's.
 * @param {any} before @param {any} after @param {boolean} [altogether] @returns {Array<{ name: string, words: string[], anyCase: boolean, said: string[], own: string[] }>}
 */
export function namesOnPages(before, after, altogether = false) {
  if (!before || !after) return [];
  const names = goneNames(before, after, altogether);
  const printed = names.length ? asPagesSay(after, { publicDossier: false }) : null;
  return names.map((gone) => {
    const found = (/** @type {any} */ town) => gone.words.map((w) => namesStanding(town, w, { anyCase: gone.anyCase, apart: FIELDS_APART }));
    return { ...gone, said: pagesSaying(found(printed).flatMap((f) => f.parts)), own: pagesSaying(found(after).flatMap((f) => f.own)) };
  });
}

/** The pages that print these parts and fields of the record, each once, A to Z. @param {string[]} places @returns {string[]} */
export const pagesSaying = (places) => orderByName([...new Set(places.flatMap(pagesThatSay))], (p) => String(p)).map(String);

/** A line for each removed name that some words still say, with the pages they stand on. @param {any} before @param {any} after @param {boolean} [altogether] @returns {string[]} */
export function namesTold(before, after, altogether = false) {
  const lines = namesOnPages(before, after, altogether).flatMap(({ name, said, own }) => [said.length ? stillNamedLine(name, said) : '', own.length ? ownNamesLine(name, own) : ''].filter(Boolean));
  return [...new Set(lines)];
}
