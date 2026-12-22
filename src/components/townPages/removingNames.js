import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { tradeListsAsPrinted } from '../../domain/display/tradeListDisplay.js';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { composeCrisisPage } from '../../domain/crisis/crisisPage.js';
import { seatCandidatesOf } from '../../domain/dossier/seatHolder.js';
import { rulerWordsOf, seatTitleOnCard } from '../../domain/seat/rulerTitleShown.js';
import { governmentNameOf, seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { namesStanding } from '../../domain/townEdit/namesStanding.js';
import { groupsOf } from '../new/tabs/peopleView.js';
import { upperFirst } from '../new/tabs/economicsView.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { goodGroups, institutionGroups, oneRun } from './addingGroups.js';
import { TOWN_PAGE_WORDS as W, namedPage, nowReads, ownNamesLine, stillNamedLine } from '../../copy/townPages.js';

/**
 * townPages/removingNames.js: WHAT A REMOVING PAGE READS (REMOVING 1, (b) and (c); the owner's words of 2026-12-18 and 2026-12-22). The
 * page itself is the adding page's (TownAddingPage.jsx :: AddingPage): this leaf hands it the settlement's OWN names, as its pages
 * print them and in the groups they stand in, what its own page says first of each, and what a removal tells beyond the door's delta:
 * who rules now, and where a removed name still stands. It writes nothing and removes nothing.
 *
 * @typedef {{ key: string, name: string, fits: boolean, side?: 'export' | 'import', label?: string, row: any, change: Record<string, unknown> }} RemovingEntry
 */

const list = (v) => (Array.isArray(v) ? v : []);
const entriesOfStress = (s) => [s?.stress].flat().filter((e) => e && typeof e === 'object' && e.type);
/** A good's words, marks and case aside, by which a stored label meets the one the page prints. */
const plain = (label) => String(label ?? '').replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+\s*$/i, '').trim().toLowerCase();
const houseName = (name, town) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');

/** The goods of one side that Economics prints, each by the word it prints there. @param {any} base @param {'export' | 'import'} side @returns {RemovingEntry[]} */
function goodsHeld(base, side) {
  const eco = base?.economicState;
  if (!eco) return [];
  const [stored, word] = /** @type {const} */ (side === 'export' ? [eco.primaryExports, 'exports'] : [eco.primaryImports, 'imports']);
  const printed = tradeListsAsPrinted(base, { audience: 'owner' });
  const shown = new Set((side === 'export' ? printed.exports : [...printed.arriving, ...printed.needed]).map(plain));
  // under a crisis that stops all trade the page prints a side empty: the goods are still the settlement's own
  return list(stored).map(String).filter((label) => !shown.size || shown.has(plain(label)))
    .map((label) => ({ key: `${side}:${label}`, name: upperFirst(String(goodNamePrinted(tradePillWord(label, word)))), fits: true, side, label, row: label, change: { kind: `remove-${side}`, label } }));
}

/** Every name of a kind the settlement holds, and how a run of them is grouped. @param {string} of @param {any} base @returns {{ rows: RemovingEntry[], groups: (rows: RemovingEntry[]) => import('./addingGroups.js').EntryGroup[] }} */
export function removingEntries(of, base) {
  if (of === 'institution') {
    const rows = list(base.institutions).filter((i) => i?.name).map((i) => ({ key: String(i.name), name: houseName(i.name, base), fits: true, row: i, change: { kind: 'remove-institution', name: String(i.name) } }));
    return { rows, groups: (shown) => institutionGroups([...new Set(shown.map((e) => String(e.row.category || '')))].map((category) => ({ category, entries: shown.filter((e) => String(e.row.category || '') === category) }))) };
  }
  if (of === 'person') {
    // the groups of the NPCs tab, by the one function that tab reads them with
    const rows = list(base.npcs).filter((p) => p?.id != null && p.name).map((p) => ({ key: String(p.id), name: String(p.name), fits: true, row: p, change: { kind: 'remove-person', id: String(p.id) } }));
    const entryOf = new Map(rows.map((e) => [e.row, e]));
    return { rows, groups: (shown) => groupsOf(shown.map((e) => e.row), base).map((g) => ({ id: g.label, word: g.label, entries: /** @type {any[]} */ (g.members.map((p) => entryOf.get(p)).filter(Boolean)) })) };
  }
  if (of === 'crisis') {
    const rows = entriesOfStress(base).map((e) => ({ key: String(e.type), name: crisisNamePrinted(String(e.label || e.type)), fits: true, row: e, change: { kind: 'remove-crisis', type: String(e.type) } }));
    return { rows, groups: (shown) => [{ id: '', word: '', entries: oneRun(shown) }] };
  }
  return { rows: [...goodsHeld(base, 'export'), ...goodsHeld(base, 'import')], groups: (shown) => goodGroups(/** @type {any} */ (shown)) };
}

/** What the settlement's own page says first of a name. @param {string} of @param {RemovingEntry} entry @param {any} base @param {(house: any) => string | null | undefined} descOf the page's one reader of a house's description */
export function removingTold(of, entry, base, descOf) {
  const told = (desc) => ({ name: entry.name, desc: desc || null, needs: [], notes: [], facts: [] });
  if (of === 'institution') return told(descOf(entry.row));
  if (of === 'crisis') return told(composeCrisisPage(base).find((c) => c.type === entry.row.type)?.line);
  if (of !== 'person') return told(null);
  const p = entry.row;
  const house = p.institution?.kind === 'house' && p.institution.key ? houseName(p.institution.key, base) : '';
  const words = [seatTitleOnCard(base, p), p.title || p.role, house].filter(Boolean).map(String);
  return told(upperFirst(words.filter((w, i) => words.findIndex((x) => x.toLowerCase() === w.toLowerCase()) === i).join(', ')));
}

/** The ruler as Power names them: the name, and the words of the seat. @param {any} s */
function rulerOf(s) {
  const name = seatCandidatesOf(s)[0]?.name;
  return name ? [String(name), rulerWordsOf(s, String(name))].filter(Boolean).join(', ') : '';
}

/**
 * Who rules, by what government, and in whose person, old and new, where a removal moves one.
 * @param {any} before @param {any} after @returns {Array<[string, string]>}
 */
export function rulersTold(before, after) {
  if (!before?.powerStructure || !after?.powerStructure) return [];
  const pairs = /** @type {Array<[string, string, string]>} */ ([
    [W.whoRules, seatPowerOf(before), seatPowerOf(after)],
    [W.governmentLabel, String(printedGovernmentName(governmentNameOf(before)) || ''), String(printedGovernmentName(governmentNameOf(after)) || '')],
    [W.rulerLabel, rulerOf(before), rulerOf(after)],
  ]);
  return pairs.filter(([, was, now]) => now && was !== now).map(([label, was, now]) => [label, nowReads(was, now)]);
}

/** Everything that stood before and does not after, by the name a sentence would say. @param {any} before @param {any} after @returns {Array<{ name: string, words: string[], anyCase: boolean }>} */
function goneNames(before, after) {
  const gone = (was, now, keyOf) => { const held = new Set(list(now).map(keyOf)); return list(was).filter((x) => !held.has(keyOf(x))); };
  const standing = new Set(list(after?.npcs).map((p) => String(p?.name)));
  const goods = (side) => gone(before?.economicState?.[side], after?.economicState?.[side], plain)
    .map((label) => ({ name: upperFirst(String(goodNamePrinted(tradePillWord(label, side === 'primaryExports' ? 'exports' : 'imports')))), words: [String(label).replace(/\s*\([^)]*\)\s*$/, '')], anyCase: true }));
  return [
    ...gone(before?.npcs, after?.npcs, (p) => String(p?.id)).filter((p) => !standing.has(String(p.name))).map((p) => ({ name: String(p.name), words: [String(p.name).replace(/\s*\(.*\)$/, '')], anyCase: false })),
    ...gone(before?.institutions, after?.institutions, (i) => String(i?.name)).map((i) => ({ name: houseName(i.name, before), words: [...new Set([String(i.name), houseName(i.name, before)])], anyCase: false })),
    ...gone(entriesOfStress(before), entriesOfStress(after), (e) => String(e.type)).map((e) => ({ name: crisisNamePrinted(String(e.label || e.type)), words: [String(e.label || e.type)], anyCase: true })),
    ...goods('primaryExports'), ...goods('primaryImports'),
  ];
}

/** A line for each removed name that some words still say, with the pages they stand on. @param {any} before @param {any} after @returns {string[]} */
export function namesTold(before, after) {
  if (!before || !after) return [];
  const pages = (/** @type {string[]} */ parts) => orderByName([...new Set(parts.map(namedPage).filter(Boolean))], (p) => String(p)).map(String);
  const lines = goneNames(before, after).flatMap(({ name, words, anyCase }) => {
    const found = words.map((w) => namesStanding(after, w, { anyCase }));
    const said = pages(found.flatMap((f) => f.parts));
    const own = pages(found.flatMap((f) => f.own));
    return [said.length ? stillNamedLine(name, said) : '', own.length ? ownNamesLine(name, own) : ''].filter(Boolean);
  });
  return [...new Set(lines)];
}
