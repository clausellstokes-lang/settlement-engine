/**
 * domain/display/overlayFindingsPrinted.js: WHERE A NARRATION DIFFERS FROM ITS SETTLEMENT, ONE LINE FOR EACH (row 462). The check
 * (domain/aiOverlayVerifier.js) names its findings by inside kinds and keys; a page prints them here, by kind and then by name, A
 * to Z, a line once. A finding that is nothing a reader can see (an inside number of the record) has no line.
 */
import { orderByName } from '../../design/organic/lookOrder.js';
import { formatCount } from '../formatNumber.js';
import { humanizeToken } from './humanizeEngineTokens.js';
import { institutionHouseLabelShownIn } from './institutionDisplayNameShown.js';

/** The facts of the record a reader sees, by the words the pages have for them. @type {Readonly<Record<string, string>>} */
const FACT_WORDS = Object.freeze({ name: 'name', tier: 'size', population: 'population' });

/** What a part with no name of its own is called. @type {Readonly<Record<string, string>>} */
const NAMELESS = Object.freeze({
  conflict: 'a conflict', hook: 'a hook', plotHook: 'a hook', condition: 'a condition', supplyChain: 'a supply chain',
  historicalEvent: 'a past event', currentTension: 'a current tension', npc: 'a person', institution: 'an institution', faction: 'a power',
});

/** @param {any} v @param {any} town @returns {string} */
function nameOf(v, town) {
  const label = String(v.label ?? '').trim();
  if (v.kind === 'removed_history_beat') return humanizeToken(label.replace(/([a-z])([A-Z])/g, '$1_$2')).toLowerCase();
  if (v.kind === 'changed_user_field' && /^#\d+$/.test(label)) return NAMELESS[String(v.key ?? '').split(':')[0]] || '';
  return v.field === 'institutions' && label ? institutionHouseLabelShownIn(label, town) || label : label;
}

/** @param {unknown} value @returns {string} */
const factOf = (value) => (typeof value === 'number' ? formatCount(value) : humanizeToken(String(value ?? '')));

/** @param {any} v one finding @param {any} town @returns {string} its line, or '' */
function lineOf(v, town) {
  if (v.kind === 'changed_fact') {
    const fact = FACT_WORDS[v.field];
    if (!fact) return '';
    const as = v.field === 'name' ? (/** @type {unknown} */ x) => String(x ?? '') : factOf;
    return `Changed: ${fact}, ${as(v.before)} in the settlement, ${as(v.after)} in the narration`;
  }
  const name = nameOf(v, town);
  if (!name) return '';
  if (v.kind === 'invented_entity') return `Added: ${name}`;
  if (v.kind === 'removed_entity' || v.kind === 'removed_history_beat') return `Left out: ${name}`;
  if (v.kind === 'renamed_entity') return `Renamed: ${name}, now ${v.newLabel}`;
  if (v.kind === 'changed_user_field') return `Your words replaced: ${name}`;
  return v.kind === 'changed_canon' ? `Changed: ${name}` : '';
}

/** @param {unknown} findings the check's findings @param {any} [town] the settlement, whose culture names its houses @returns {string[]} */
export function overlayFindingLines(findings, town = null) {
  const lines = (Array.isArray(findings) ? findings : []).filter((v) => v && typeof v === 'object').map((v) => lineOf(v, town)).filter(Boolean);
  return orderByName([...new Set(lines)], (l) => l);
}
