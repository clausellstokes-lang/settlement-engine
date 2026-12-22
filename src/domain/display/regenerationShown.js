/**
 * domain/display/regenerationShown.js: WHAT IS NEW, WHAT IS GONE AND WHAT CHANGED between two states of a settlement, by name (row
 * 461). It reads the delta domain/regenerationDelta.js derives and names each thing as the pages do. What stayed the same is not
 * listed, and nothing is counted twice: a thing that left and came back under the same name (a new inside id) is neither new nor
 * gone, and a measure is named once however many layers of the delta moved with it.
 */
import { orderByName } from '../../design/organic/lookOrder.js';
import { VARIABLE_LABEL } from '../causalState.js';
import { institutionHouseLabelShownIn } from './institutionDisplayNameShown.js';
import { withStop } from './townText.js';

/** The kinds a page names one by one. The rest of the catalogue (measures, clocks, districts, the past's headings) is no thing a reader meets by name. */
const NAMED_KINDS = new Set(['institution', 'faction', 'npc', 'chain', 'supplyChain', 'hook', 'condition', 'threat']);

/** The two measures whose stored label is spelled in the American way, as the Foundations print them. @type {Readonly<Record<string, string>>} */
const BRITISH_MEASURES = Object.freeze({ labor_capacity: 'Labour capacity', defense_readiness: 'Defence readiness' });

/** @param {any} e @param {any} town @returns {string} */
function nameOf(e, town) {
  const label = typeof e?.label === 'string' ? e.label.trim() : '';
  if (!label || label === e.id) return '';
  if (e.type === 'institution') return institutionHouseLabelShownIn(label, town) || label;
  return e.type === 'hook' ? withStop(label) : label;
}

/** @param {any} list @param {any} town @returns {Map<string, string>} kind and name → the name */
function namesOf(list, town) {
  const out = new Map();
  for (const e of Array.isArray(list) ? list : []) {
    const name = NAMED_KINDS.has(e?.type) ? nameOf(e, town) : '';
    if (name) out.set(`${e.type}:${name}`, name);
  }
  return out;
}

/** @param {Map<string, string>} mine @param {Map<string, string>} other @returns {string[]} */
const onlyIn = (mine, other) => orderByName([...mine].filter(([k]) => !other.has(k)).map(([, name]) => name), (n) => n);

/**
 * @param {any} delta
 * @param {any} [town] the settlement, whose culture names its houses
 * @returns {{ added: string[], gone: string[], changed: string[] }} each A to Z by the printed name
 */
export function regenerationShown(delta, town = null) {
  const added = namesOf(delta?.newEntities, town);
  const gone = namesOf(delta?.removedEntities, town);
  /** @type {Set<string>} */
  const changed = new Set();
  for (const d of delta?.rippleEffects || []) {
    if (!d || d.bandBefore === d.bandAfter) continue;
    const name = BRITISH_MEASURES[d.variable] || /** @type {Record<string, string>} */ (VARIABLE_LABEL)[d.variable];
    if (name) changed.add(name);
  }
  if (delta?.dailyLifeShifts?.length) changed.add('Daily life');
  return { added: onlyIn(added, gone), gone: onlyIn(gone, added), changed: orderByName([...changed], (n) => n) };
}

/** How many lines of it stand. @param {any} delta @returns {number} */
export function regenerationShownSize(delta) {
  const { added, gone, changed } = regenerationShown(delta);
  return added.length + gone.length + changed.length;
}
