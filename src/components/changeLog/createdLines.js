/**
 * changeLog/createdLines.js: WHAT STANDS BENEATH "Created the settlement." (CHRONICLE 2): where it came from, and, of one forged on the Create page, every
 * choice made there, by that page's own labels and words. What was left to chance, or as the page set it, is no choice and is not told. Read from the
 * configuration the settlement was forged with (`_config`), which holds the page's fields and its three lists as they stood. A visited sample is saved as
 * any other settlement is; it is known by its seed and its mark (lib/sampleVisit.js), and its settings are nobody's choices. Pure.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Line} Line
 * @typedef {'forged' | 'sample' | 'gallery' | 'file'} Source
 */
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { popToTier } from '../../data/constants.js';
import { CULTURE_PROFILES } from '../../domain/cultureProfiles.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';
import { priorityBandLabel } from '../../domain/priorityBands.js';
import { sampleOf } from '../../lib/sampleVisit.js';
import { ROUTE_WORD, TERRAIN_WORD, THEME_WORD, THREAT_WORD, typedYears } from '../generate/choiceWords.js';
import { ARCHETYPES, activeArchetypeKey } from '../generate/characterPresets.js';
import { houseNamePrinted, serviceNamePrinted } from '../generate/formNames.js';
import { goodsChosen } from '../generate/goodsStanding.js';
import { standingChoice } from '../generate/institutionStanding.js';

const BOUNDARIES = Object.freeze([['hard_drugs', 'Hard-drug trade and use'], ['human_trafficking', 'Human trafficking'], ['slavery', 'Slavery and forced labour']]);
const SLIDERS = Object.freeze([['priorityCriminal', 'Crime'], ['priorityEconomy', 'Economy'], ['priorityMagic', 'Magic'], ['priorityMilitary', 'Military'], ['priorityReligion', 'Religion']]);

const chance = (/** @type {unknown} */ v) => v == null || v === '' || v === 'auto' || /^random/i.test(String(v));
const byName = (/** @type {string[]} */ names) => [...new Set(names.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en'));
/** @param {string} label @param {string | string[]} words @returns {Line[]} */
const chose = (label, words) => {
  const now = Array.isArray(words) ? words.join(', ') : words;
  return now ? [{ label, now, op: 'add' }] : [];
};
/** What a list of the page forces and excludes. @param {string} what @param {string[]} forced @param {string[]} excluded @returns {Line[]} */
const lists = (what, forced, excluded) => [...chose(`${what}, forced`, byName(forced)), ...chose(`${what}, excluded`, byName(excluded))];

/** @param {any} c the settlement's own configuration @returns {Line[]} */
function choicesOf(c) {
  const population = Number(c.population || 1500);
  const size = c.settType === 'custom' ? popToTier(population) : chance(c.settType) ? 'all' : String(c.settType);
  const custom = c.contentProfile === 'custom';
  const states = c.nearbyResourcesState || {};
  const preset = ARCHETYPES.find((a) => a.key === activeArchetypeKey(c));
  const slid = c._randomizePriorities !== true && SLIDERS.some(([key]) => c[key] != null && c[key] !== 50 && !(key === 'priorityMagic' && c.magicExists === false));
  const houses = Object.keys(c._institutionToggles || {}).map((key) => key.split('::')).filter((p) => p.length > 2)
    .map(([, category, ...name]) => ({ name: name.join('::'), choice: standingChoice(c._institutionToggles, size, category, name.join('::')) }));
  const goods = [...goodsChosen(c._goodsToggles, size)];
  const services = Object.entries(c._servicesToggles || {}).map(([key, v]) => ({ parts: key.split('_service_'), v: /** @type {any} */ (v) })).filter((s) => s.parts.length > 1)
    .map(({ parts: [house, ...name], v }) => ({ name: `${serviceNamePrinted(name.join('_service_'))} (${houseNamePrinted(house)})`, forced: v?.force === true && !v?.forceExclude, out: v === false || v?.forceExclude === true || (v?.allow === false && !v?.force) }));
  return [
    ...chose('Name', String(c.customName || '').trim()),
    ...(c.settType === 'custom' ? chose('Population', population.toLocaleString('en-US')) : chance(c.settType) ? [] : chose('Size', SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (c.settType)] || '')),
    ...(chance(c.tradeRouteAccess) ? [] : chose('Trade route', ROUTE_WORD[c.tradeRouteAccess] || '')),
    ...(chance(c.terrainOverride) ? [] : chose('Terrain', TERRAIN_WORD[c.terrainOverride] || '')),
    ...(chance(c.culture) ? [] : chose('Cultural tradition', c.culture === 'mixed' ? 'Mixed' : /** @type {any} */ (CULTURE_PROFILES)[c.culture]?.label || '')),
    ...(chance(c.contentProfile) || c.contentProfile === 'grounded' ? [] : chose('Themes', THEME_WORD[c.contentProfile] || '')),
    ...(custom ? chose('Themes allowed', BOUNDARIES.filter(([key]) => (c.contentBoundaries ? c.contentBoundaries[key] === true : key === 'hard_drugs')).map(([, label]) => label)) : []),
    ...(chance(c.settlementAgeMode) ? [] : chose('Age', typedYears(c.settlementAgeMode === 'custom' ? c.settlementAgeYears : 0))),
    ...(chance(c.monsterThreat) ? [] : chose('Regional threat', THREAT_WORD[c.monsterThreat] || '')),
    ...(c.magicExists === false ? chose('Magic in the world', 'No') : []),
    ...(slid && preset ? chose('Archetype', preset.name) : []),
    ...(slid ? SLIDERS.filter(([key]) => !(key === 'priorityMagic' && c.magicExists === false)).flatMap(([key, label]) => {
      const band = priorityBandLabel(c[key] ?? 50);
      return chose(label, `${band.charAt(0)}${band.slice(1).toLowerCase()} (${c[key] ?? 50})`);
    }) : []),
    ...(c.nearbyResourcesRandom === false ? chose('Nearby resources', (c.nearbyResources || []).length
      ? byName(c.nearbyResources.map((/** @type {string} */ key) => `${resourceDisplayName(key)}${states[key] === 'abundant' || states[key] === 'depleted' ? ` (${states[key]})` : ''}`)) : 'None') : []),
    ...(c.selectedStressesRandom === false ? chose('Crises', (c.selectedStresses || []).length
      ? byName(c.selectedStresses.map((/** @type {string} */ key) => { const d = /** @type {any} */ (STRESS_TYPE_MAP)[key]; return d ? tokenCase(d.label) : ''; })) : 'None') : []),
    ...lists('Institutions', houses.filter((h) => h.choice?.require).map((h) => houseNamePrinted(h.name)), houses.filter((h) => h.choice?.forceExclude).map((h) => houseNamePrinted(h.name))),
    ...lists('Services', services.filter((s) => s.forced).map((s) => s.name), services.filter((s) => s.out).map((s) => s.name)),
    ...lists('Exports', goods.filter(([, g]) => g.choice?.force).map(([name]) => goodNamePrinted(name)), goods.filter(([, g]) => g.choice?.forceExclude).map(([name]) => goodNamePrinted(name))),
  ];
}

/**
 * The lines beneath a settlement's first entry. @param {Source} from @param {any} settlement as it was first saved @param {string} [name] the sample's name, or the maker's
 * @returns {Line[]}
 */
export function createdLines(from, settlement, name = '') {
  if (from === 'sample') return [{ now: `From the sample settlement ${name}.`, op: 'add' }];
  if (from === 'gallery') return [{ now: name ? `Imported from the Gallery, made by ${name}.` : 'Imported from the Gallery.', op: 'add' }];
  if (from === 'file') return [{ now: 'From a data file.', op: 'add' }];
  const sample = sampleOf(settlement);
  if (sample) return createdLines('sample', null, sample.name);
  return [...choicesOf(settlement?._config || {}),
    ...(settlement?.neighborRelationship?.name ? chose('Neighbour', String(settlement.neighborRelationship.name)) : [])];
}
