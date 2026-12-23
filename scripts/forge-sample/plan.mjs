/**
 * forge-sample/plan.mjs: a row worked out from its number alone.
 *
 * EVEN numbers are the even sample: each setting of the Create page over its whole range, apart from the others. Each setting's values are
 * dealt out like cards (rng.mjs :: dealt), so each has come up once within as many even rows as it has values.
 * ODD numbers are the likely sample: the page as it opens, with none to three settings picked (weights.mjs).
 * Every list is read from the site at run time. What the page does not offer is in WITHHELD, by name.
 */
import { dealt, stream } from './rng.mjs';
import { site } from './site.mjs';
import { CHANGES, PICKED, PICKS, PRESSED, SIZES, TYPED_NAMES } from './weights.mjs';

/** What the page withholds or cannot combine, and so no row has. */
export const WITHHELD = Object.freeze([
  ['a DM\'s own institutions, resources and trade routes', 'the page of custom content is closed (underDevelopment.js); a forge drops them'],
  ['a god chosen at the forge, and its rivals', 'closed with custom content; a forge drops them (settlementGenerateAction.js)'],
  ['a campaign or region to be placed in', 'the Realm is closed'],
  ['an imported neighbour', 'no control of the Create page brings one while the Realm is closed'],
  ['a slider under 5 or over 95', 'the page\'s sliders run from 5 to 95; magic alone stands at 0, where magic is off'],
  ['the magic slider and the three arcane characters where magic is off', 'the page hides them'],
  ['a magical node among the resources where magic is off', 'the page hides it'],
  ['any setting of a signed-out visitor', 'a visitor forges a town left to chance'],
  ['an institution, good or service of another size where the size is left to chance or typed as a population', 'the lists show that size\'s own (all sizes together where left to chance)'],
  ['a good the chosen theme does not allow', 'the page does not list it'],
]);

const SLIDERS = Object.freeze(['priorityEconomy', 'priorityMilitary', 'priorityMagic', 'priorityReligion', 'priorityCriminal']);
export { SLIDERS };
/** The ends and the middle twice as often as what lies between. */
const BANDS = Object.freeze(['5', '5', '6-29', '30-49', '50', '50', '51-70', '71-94', '95', '95']);
const AGES = Object.freeze(['auto', 'new', '0', '1-49', '50-199', '200-499', '500-1999', '2000-4999', '5000']);
const range = (/** @type {string} */ words) => { const [a, b = a] = words.split('-').map(Number); return [a, b]; };
const within = (/** @type {any} */ s, /** @type {string} */ words) => { const [a, b] = range(words); return a + s.int(b - a + 1); };

/** @type {any} */
let lists = null;
/** The settings of the even sample and their values, from the site's own tables. */
export function settingsOf() {
  if (lists) return lists;
  const p = site.panel;
  const of = (/** @type {any[]} */ choices) => choices.map((c) => c.value);
  const tiers = Object.keys(site.constants.POPULATION_RANGES);
  const crises = Object.keys(site.stress.STRESS_TYPE_MAP);
  const boundaries = of(p.BOUNDARY_CHOICES);
  lists = {
    size: ['random', ...tiers, ...tiers.map((t) => `people:${t}`), 'people:least', 'people:beyond'],
    route: of(p.ROUTE_CHOICES), terrain: of(p.TERRAIN_CHOICES), culture: of(p.TRADITION_CHOICES), threat: of(p.THREAT_CHOICES),
    theme: [...of(p.THEME_CHOICES).filter((/** @type {string} */ v) => v !== 'custom'), ...Array.from({ length: 2 ** boundaries.length }, (_, i) => `custom:${boundaries.filter((_b, at) => i & (1 << at)).join('+') || 'nothing'}`)],
    age: AGES, magic: ['yes', 'yes', 'yes', 'no', 'no:first'],
    priorities: ['hand', 'hand', 'hand', 'hand', 'hand', 'hand', 'hand', 'archetype', 'archetype', 'random'],
    archetype: site.presets.ARCHETYPES.map((/** @type {any} */ a) => a.key),
    ...Object.fromEntries(SLIDERS.map((k) => [k, BANDS])),
    resources: ['chance', 'all', 'none', 'some', 'some', 'some', 'misfits'],
    crisis: ['chance', 'none', ...crises, 'two', 'two', 'three', 'three', 'all'],
    institutions: ['none', 'none', 'none', 'force', 'force', 'force', 'force', 'exclude', 'exclude', 'exclude', 'exclude', 'both', 'both', 'both', 'both', 'both', 'both', 'both', 'every:forced', 'every:excluded'],
    goods: ['none', 'none', 'none', 'force', 'exclude', 'both', 'both', 'both', 'both', 'every:forced'],
    services: ['none', 'none', 'force', 'exclude', 'both', 'both', 'both', 'both', 'both', 'every:forced'],
    name: ['drawn', 'drawn', 'typed'],
    changes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  };
  return lists;
}

/** The numbers and lists a value stands for, drawn from the row's own chance. @param {any} v @param {any} s */
function settle(v, s) {
  const crises = Object.keys(site.stress.STRESS_TYPE_MAP);
  const ranges = site.constants.POPULATION_RANGES;
  const boundaries = site.panel.BOUNDARY_CHOICES.map((/** @type {any} */ c) => c.value);
  /** @type {any} */
  const out = { ...v };
  if (String(v.size).startsWith('people:')) {
    const [, tier] = v.size.split(':');
    out.population = tier === 'least' ? 10 : tier === 'beyond' ? 50000 + s.int(150001) : ranges[tier].min + s.int(ranges[tier].max - ranges[tier].min + 1);
    if (out.population < 10) out.population = 10;
  }
  if (String(v.theme).startsWith('custom')) out.boundaries = Object.fromEntries(boundaries.map((/** @type {string} */ b) => [b, v.theme.split(':')[1].split('+').includes(b)]));
  if (!['auto', 'new', undefined].includes(v.age)) out.years = within(s, v.age);
  if (v.crisis && !['chance', 'none'].includes(v.crisis)) out.crises = v.crisis === 'all' ? crises : v.crisis === 'two' ? s.some(crises, 2) : v.crisis === 'three' ? s.some(crises, 3) : [v.crisis];
  out.sliders = Object.fromEntries(SLIDERS.filter((k) => v[k] !== undefined).map((k) => [k, within(s, v[k])]));
  if (v.name === 'typed') out.typed = s.pick(TYPED_NAMES);
  return out;
}

const ARCANE = Object.freeze(['mage_city', 'arcane_academy', 'monster_hunters']);
/**
 * Whether the page itself keeps two values apart: a slider and a character are not set together, and no magic is set where it is off.
 * @param {string} a @param {string} x @param {string} b @param {string} y
 */
export function keptApart(a, x, b, y) {
  const has = (/** @type {string} */ n) => (a === n ? x : b === n ? y : null);
  const hand = has('priorities'); const character = has('archetype'); const magic = has('magic');
  const slider = SLIDERS.includes(a) || SLIDERS.includes(b);
  return !!((character && (slider || (hand && hand !== 'archetype'))) || (slider && hand && hand !== 'hand')
    || (magic && magic !== 'yes' && (a === 'priorityMagic' || b === 'priorityMagic' || (character && ARCANE.includes(character)))));
}

/** The pairs that chance alone leaves out of the first ten thousand rows, each laid on a row of its own from the end back. @type {Map<number, any> | null} */
let mended = null;
/** Every pair of values of two settings, and which of them have not come up by row 10,000. */
export function pairsMissing() {
  const all = settingsOf(); const names = Object.keys(all); const seen = new Set(); const missing = []; let wanted = 0; let apart = 0;
  for (let k = 0; k < 5000; k += 1) {
    const v = valuesOf(k); const has = names.filter((n) => v[n] !== undefined);
    for (let i = 0; i < has.length; i += 1) for (let j = i + 1; j < has.length; j += 1) seen.add(`${has[i]}=${v[has[i]]}|${has[j]}=${v[has[j]]}`);
  }
  names.forEach((a, i) => { for (const b of names.slice(i + 1)) for (const x of new Set(all[a])) for (const y of new Set(all[b])) {
    if (keptApart(a, String(x), b, String(y))) { apart += 1; continue; }
    wanted += 1; if (!seen.has(`${a}=${x}|${b}=${y}`)) missing.push([a, x, b, y]);
  } });
  return { wanted, apart, missing };
}
/** @param {number} k the place in the even sample @returns {any} */
function valuesOf(k) {
  const v = Object.fromEntries(Object.entries(settingsOf()).map(([name, list]) => [name, dealt(name, /** @type {any[]} */ (list), k)]));
  Object.assign(v, mended?.get(k));
  if (v.priorities !== 'archetype') delete v.archetype;
  if (v.priorities !== 'hand') for (const key of SLIDERS) delete v[key];
  if (v.magic !== 'yes') delete v.priorityMagic;
  if (v.magic !== 'yes' && ARCANE.includes(v.archetype)) v.archetype = 'balanced';
  return v;
}
function mend() {
  mended = new Map(); let at = 4999;
  for (let round = 0; round < 6; round += 1) {
    const { missing } = pairsMissing();
    if (!missing.length) return;
    for (const [a, x, b, y] of missing) {
      const names = [a, b];
      mended.set(at, { ...(names.includes('archetype') ? { priorities: 'archetype' } : {}), ...(names.some((n) => SLIDERS.includes(n)) ? { priorities: 'hand' } : {}), ...(names.includes('priorityMagic') || ARCANE.includes(x) || ARCANE.includes(y) ? { magic: 'yes' } : {}), [a]: x, [b]: y });
      at -= 1;
    }
  }
}

/** @param {number} row @returns {any} the row's settings as words; forge.mjs lays them on the page */
export function planOf(row) {
  const all = settingsOf();
  const s = stream(`row:${row}`);
  const even = row % 2 === 0;
  if (even) {
    const k = row / 2;
    if (!mended && k > 4000 && k < 5000) mend();
    const v = valuesOf(k);
    return { row, sample: 'even', k, form: true, ...settle(v, s) };
  }
  const v = /** @type {any} */ ({});
  const form = s.weigh(PRESSED) === 'form';
  const picks = new Set();
  const wanted = form ? s.weigh(PICKS) : 0;
  while (picks.size < wanted) picks.add(s.weigh(PICKED));
  const other = (/** @type {string} */ name, /** @type {(v: any) => boolean} */ keep) => s.pick(all[name].filter(keep));
  const set = /** @type {Record<string, () => void>} */ ({
    size: () => { const size = s.weigh(SIZES); v.size = size === 'custom' ? `people:${s.weigh(SIZES.filter(([t]) => t !== 'custom'))}` : size; },
    culture: () => { v.culture = other('culture', (x) => x !== 'random_culture'); }, terrain: () => { v.terrain = other('terrain', (x) => x !== 'auto'); },
    route: () => { v.route = other('route', (x) => x !== 'random_trade'); }, threat: () => { v.threat = other('threat', (x) => x !== 'random_threat'); },
    archetype: () => { v.priorities = 'archetype'; v.archetype = other('archetype', (x) => x !== 'balanced'); },
    crisis: () => { v.crisis = other('crisis', (x) => !['chance', 'all', 'three'].includes(x)); }, name: () => { v.name = 'typed'; }, magic: () => { v.magic = 'no'; },
    theme: () => { v.theme = s.pick(['heroic', 'grim']); }, age: () => { v.age = other('age', (x) => x !== 'auto' && x !== '5000'); },
    sliders: () => { v.priorities = 'hand'; for (const key of s.some(SLIDERS, 1 + s.int(3))) v[key] = other(key, (x) => x !== '50'); },
    resources: () => { v.resources = s.pick(['some', 'some', 'all', 'none']); }, institutions: () => { v.institutions = s.pick(['force', 'force', 'exclude']); },
    services: () => { v.services = s.pick(['force', 'exclude']); }, goods: () => { v.goods = s.pick(['force', 'exclude']); },
  });
  for (const name of picks) set[name]();
  if (v.magic === 'no') delete v.priorityMagic;
  if (v.magic === 'no' && ARCANE.includes(v.archetype)) v.archetype = 'theocracy';
  return { row, sample: 'likely', k: (row - 1) / 2, form, changes: s.weigh(CHANGES), ...settle(v, s) };
}

/** The setting's value as the counts name it: what was left alone is `left`. @param {any} plan @param {string} name */
export const valueOf = (plan, name) => String(plan[name] ?? 'left');
