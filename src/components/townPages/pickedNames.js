import { rowOfSave } from '../../store/lastChangeReads.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { ALL_GOVERNMENT_NAMES, CRISIS_ROWS, OLD_GOVERNMENT_NAMES } from '../../data/governmentGrid.js';
import { BASE_POWER_RENAMES, BASE_POWER_WORDS } from '../../data/basePowerNames.js';
import { CRISIS_KINDS } from '../../domain/facts/crisisKind.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/goods/chains.js';
import { GOOD_CATALOG } from '../../domain/region/goodsCatalog.js';
import { governmentNameOf, seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { nameCode, pickedNames } from '../../lib/suggestionTally.js';

/**
 * townPages/pickedNames.js: the names a Save adds and removes, counted by code (lib/suggestionTally.js :: pickedNames). A name of the site's own
 * catalogue is its code; a name typed by hand, or of custom content, is `other` and never as it was written.
 */

const OTHER = 'other';
/** A good's label without its marks. @param {unknown} label */
const plain = (label) => String(label ?? '').replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+\s*$/i, '').trim().toLowerCase();
/** @type {Set<string> | null} */
let goods = null;
const isGood = (/** @type {unknown} */ label) => { goods ??= new Set([...Object.values(SUPPLY_CHAIN_NEEDS).flatMap((need) => (need.chains || []).flatMap(({ outputs }) => outputs || [])), ...Object.values(RESOURCE_DATA).flatMap(({ tradeGoods }) => tradeGoods || []), ...Object.values(GOOD_CATALOG).filter((g) => g.kind === 'good').map((g) => g.label)].map(plain)); return goods.has(plain(label)); };
const GOVERNMENTS = new Set([...ALL_GOVERNMENT_NAMES, ...OLD_GOVERNMENT_NAMES].map(nameCode));
const POWERS = new Set([...Object.keys(BASE_POWER_WORDS), ...Object.keys(BASE_POWER_RENAMES), ...CRISIS_ROWS.stays].map(nameCode));

/** Each kind's code of a name. @type {Readonly<Record<'institution'|'good'|'crisis'|'government'|'ruler', (name: any) => string>>} */
export const PICKED_CODE = Object.freeze({
  institution: (name) => (catalogIdForName(name) ? nameCode(name) : OTHER),
  good: (label) => (isGood(label) ? nameCode(plain(label)) : OTHER),
  crisis: (type) => (/** @type {readonly string[]} */ (CRISIS_KINDS).includes(type) ? type : OTHER),
  government: (name) => (GOVERNMENTS.has(nameCode(name)) ? nameCode(name) : OTHER),
  ruler: (name) => (POWERS.has(nameCode(name)) ? nameCode(name) : OTHER),
});

/**
 * The changes of one Save, counted: one event for each kind. Never throws.
 * @param {any} before the settlement as it was saved before @param {ReadonlyArray<any>} changes the changes the Save wrote, in their order
 */
export function countPicked(before, changes) {
  try {
    /** @type {Record<string, { added: string[], removed: string[] }>} */
    const by = {};
    const of = (/** @type {string} */ kind) => (by[kind] ??= { added: [], removed: [] });
    for (const c of changes) {
      const [, act, thing] = /^(add|remove)-(institution|export|import|crisis)$/.exec(String(c?.kind)) || [];
      if (act) {
        const kind = /** @type {'institution'|'good'|'crisis'} */ (thing === 'export' || thing === 'import' ? 'good' : thing);
        of(kind)[act === 'add' ? 'added' : 'removed'].push(PICKED_CODE[kind](kind === 'institution' ? c.name : kind === 'crisis' ? c.type : c.label));
      // of several choices of one thing the last one stands
      } else if (c?.kind === 'choose-ruler') by.ruler = { added: [PICKED_CODE.ruler(c.power)], removed: [PICKED_CODE.ruler(seatPowerOf(before))] };
      else if (c?.kind === 'choose-government' || c?.kind === 'rename-government') by.government = { added: [c.kind === 'choose-government' ? PICKED_CODE.government(c.name) : OTHER], removed: [PICKED_CODE.government(governmentNameOf(before))] };
    }
    for (const [kind, { added, removed }] of Object.entries(by)) pickedNames(/** @type {any} */ (kind), added, removed, before);
  } catch { /* counting never stands in a Save's way */ }
}

/** A settlement measured as it stands after a Save that changed it. Never throws and holds nothing back. @param {any} state the store's, after the Save @param {unknown} saveId */
export function measureSaved(state, saveId) {
  try {
    const settlement = rowOfSave(state, saveId)?.settlement;
    if (settlement) import('../../lib/balanceCodes.js').then(({ measured }) => measured('changed', settlement)).catch(() => {});
  } catch { /* counting never stands in a Save's way */ }
}
