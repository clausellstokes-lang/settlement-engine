/**
 * SETTLEMENTS AS THE FORGE BUTTON SENDS THEM, AND EACH OF THEM CHANGED AS ITS MAKER WOULD CHANGE IT (round 2, the lane "after"): the sweeps of
 * tests/domain/coherence/round2After*.test.js read these. A change goes through the one door; `takeBack` names the change that undoes it.
 */
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { institutionChoices } from '../../src/domain/townEdit/institutionChoices.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const BUTTON = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
export const loadForge = loadGenerationLawPayloads;
const wire = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @param {string} seed @param {string} settType @param {string | null} [crisis] @param {Record<string, unknown>} [more] @returns {any} */
export const forged = (seed, settType, crisis = null, more = {}) => wire(generateSettlementPipeline(/** @type {any} */ (birthConfig({ ...BUTTON, settType, ...more, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) })), null, { seed, customContent: {} }));

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const typesOf = (/** @type {any} */ s) => [s.stress].flat().filter(Boolean).map((e) => e.type);
const other = (/** @type {any[]} */ rows, /** @type {number} */ i) => { const free = rows.filter((r) => !r.on); return free[i % Math.max(1, free.length)]?.id; };
const offered = (/** @type {any} */ s, /** @type {number} */ i) => { const rows = institutionChoices(s).groups.flatMap((g) => g.rows).filter((r) => r.fit.fits); return rows[(i * 5) % Math.max(1, rows.length)]?.name; };
const CRISES = Object.freeze(['under_siege', 'famine', 'occupied', 'plague_onset', 'monster_pressure', 'insurgency', 'indebted', 'succession_void']);
const GROWN = Object.freeze({ thorp: ['village', 380], hamlet: ['town', 1800], village: ['town', 2200], town: ['city', 9000], city: ['metropolis', 30000], metropolis: ['city', 9000] });
const SHRUNK = Object.freeze({ thorp: ['hamlet', 90], hamlet: ['thorp', 30], village: ['hamlet', 90], town: ['village', 380], city: ['village', 380], metropolis: ['town', 1800] });

/**
 * Every kind of change, for a settlement as it stands; one that has nothing to change gives nothing. `i` picks among several.
 * @type {Readonly<Record<string, (s: any, i: number) => any>>}
 */
export const CHANGES = Object.freeze({
  'crisis in': (s, i) => { const free = CRISES.filter((c) => !typesOf(s).includes(c)); return { kind: 'add-crisis', type: free[i % free.length] }; },
  'crisis out': (s) => typesOf(s)[0] && { kind: 'remove-crisis', type: typesOf(s)[0] },
  'institution in': (s, i) => { const name = offered(s, i); return name && { kind: 'add-institution', name }; },
  'institution out': (s, i) => { const all = list(s.institutions); return all.length && { kind: 'remove-institution', name: all[(i * 7) % all.length].name }; },
  'church out': (s) => { const h = list(s.institutions).find((x) => /church|temple|shrine|chapel|cathedral|worship/i.test(x.name)); return h && { kind: 'remove-institution', name: h.name }; },
  'watch out': (s) => { const h = list(s.institutions).find((x) => /watch|garrison|barracks|militia/i.test(x.name)); return h && { kind: 'remove-institution', name: h.name }; },
  'import out': (s, i) => { const all = list(s.economicState?.primaryImports); return all.length && { kind: 'remove-import', label: all[i % all.length] }; },
  'export out': (s, i) => { const all = list(s.economicState?.primaryExports); return all.length && { kind: 'remove-export', label: all[i % all.length] }; },
  'import in': () => ({ kind: 'add-import', label: 'Spices' }),
  'export in': () => ({ kind: 'add-export', label: 'Trained falcons' }),
  larger: (s) => { const [size, population] = GROWN[/** @type {keyof typeof GROWN} */ (s.tier)]; return { kind: 'change-place', size, population }; },
  smaller: (s) => { const [size, population] = SHRUNK[/** @type {keyof typeof SHRUNK} */ (s.tier)]; return { kind: 'change-place', size, population }; },
  'road cut': (s) => (s.config?.tradeRouteAccess === 'isolated' ? { kind: 'change-place', route: 'crossroads' } : { kind: 'change-place', route: 'isolated' }),
  'other land': (s, i) => { const all = ['desert', 'riverside', 'forest', 'hills', 'coastal']; const at = s.config?.terrainType; const terrain = all.filter((x) => x !== at)[i % 4]; return { kind: 'change-place', terrain, ...(terrain === 'riverside' ? { route: 'river' } : terrain === 'coastal' ? { route: 'port' } : { route: 'road' }), resources: 'land' }; },
  'ground spent': (s, i) => { const all = list(s.config?.nearbyResources).filter((k) => !list(s.config?.nearbyResourcesDepleted).includes(k)); return all.length && { kind: 'change-resource', key: all[i % all.length], state: 'depleted' }; },
  'other ruler': (s, i) => { const power = other(rulerChoicesOf(s), i); return power && { kind: 'choose-ruler', power }; },
  'other government': (s, i) => { const name = other(governmentChoicesOf(s), i); return name && { kind: 'choose-government', name }; },
  'ruler gone': (s) => { const id = seatCandidatesOf(s)[0]?.id; return id && { kind: 'remove-person', id }; },
  'person gone': (s, i) => { const all = list(s.npcs); return all.length > 2 && { kind: 'remove-person', id: all[(i * 3 + 1) % all.length].id }; },
});
export const KINDS = Object.freeze(Object.keys(CHANGES));

/** The change made through the one door; null where the settlement has nothing to change or the door refuses. @param {any} settlement @param {any} change @returns {any} */
export function changedBy(settlement, change) {
  if (!change) return null;
  const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement }, change));
  return done.ok ? wire(done.town.settlement) : null;
}

/** The change that takes a change back, or null where none does. @param {any} before @param {any} change @returns {any} */
export function takeBack(before, change) {
  switch (change.kind) {
    case 'add-crisis': return { kind: 'remove-crisis', type: change.type };
    case 'remove-institution': return { kind: 'add-institution', name: change.name };
    case 'add-institution': return { kind: 'remove-institution', name: change.name };
    case 'remove-import': return { kind: 'add-import', label: change.label };
    case 'remove-export': return { kind: 'add-export', label: change.label };
    case 'add-import': return { kind: 'remove-import', label: change.label };
    case 'add-export': return { kind: 'remove-export', label: change.label };
    case 'change-place': return change.resources ? null : { kind: 'change-place', ...(change.size ? { size: before.tier, population: before.population } : {}), ...(change.route ? { route: before.config.tradeRouteAccess } : {}) };
    case 'change-resource': return { kind: 'change-resource', key: change.key, state: 'there' };
    case 'choose-ruler': { const on = rulerChoicesOf(before).find((r) => r.on)?.id; return on ? { kind: 'choose-ruler', power: on } : null; }
    case 'choose-government': { const on = governmentChoicesOf(before).find((r) => r.on)?.id; return on ? { kind: 'choose-government', name: on } : null; }
    default: return null;
  }
}
