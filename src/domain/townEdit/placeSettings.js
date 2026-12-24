/**
 * domain/townEdit/placeSettings.js: WHERE A CHANGED PLACE STANDS IN THE SETTINGS (the owner's orders 98 and 99 of 2026-12-24).
 *
 * `writePlace` and `writeResource` write a change of placeChange.js into the settings of a record, in both homes it holds them in: the
 * worked settings (`config`) and the settings as chosen (`_config`), each where a birth would have put it. So a later making of the
 * people or the history, and every later change, goes on from them.
 *
 * THE RESOURCES NEVER MOVE BY THEMSELVES. The forge draws them from the size, the land and the route; so whatever changes one of these
 * keeps the settlement's lists letter for letter, and the maker's standing word on them (`resourceEdits`, steps/resolveResources.js) is
 * written again as the difference between those lists and what the forge would now draw. `resourceEdits.abundant` is that word for
 * "Abundant": a list of its own, read by `placeFit.js :: resourceStateOf`.
 *
 * WHAT IT WAS AT FIRST is kept in the settings as chosen alone (`placeWas`), key by key, for as long as something differs: the settlement
 * whose place is changed back has its settings back as they were, and nothing is left of the memory (the rest: firstPlace.js).
 * No draw is moved: the forge's own two first steps are asked what they would draw, on the settlement's own seed.
 */
import { sameJson } from '../../kernel/sameJson.js';
import { LAND_LISTS, landDrawn } from './houseWorking.js';
import { placeOf, resourceStateOf } from './placeFit.js';
import { PLACE_WAS } from './firstPlace.js';

/** @typedef {Record<string, any>} Rec */

/** The record's two homes of the settings. */
export const SETTINGS_HOMES = Object.freeze(['config', '_config']);
/** The settings each part of the place stands in. */
const PART_KEYS = Object.freeze({
  population: Object.freeze(['settType', 'population', 'tier', '_population']),
  ground: Object.freeze(['terrainOverride', 'terrainType', 'tradeRouteAccess', '_routeIntent']),
  threat: Object.freeze(['monsterThreat', 'priorityMilitary']),
});
/** Under an embattled region a defence left low stands at this at the least (steps/resolveConfig.js). */
const EMBATTLED_FLOOR = 25;

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
/** @param {Rec} settlement */
const homesOf = (settlement) => SETTINGS_HOMES.filter((home) => settlement[home] && typeof settlement[home] === 'object' && !Array.isArray(settlement[home]));
/** The keys of a bag that it holds. @param {Rec} from @param {readonly string[]} keys @returns {Rec} */
const held = (from, keys) => Object.fromEntries(keys.filter((key) => Object.hasOwn(from, key)).map((key) => [key, structuredClone(from[key])]));
/** A bag with these keys as the memory holds them, one it does not hold taken out. @param {Rec} bag @param {readonly string[]} keys @param {Rec} was @returns {Rec} */
function givenBack(bag, keys, was) {
  /** @type {Rec} */
  const next = {};
  for (const [key, value] of Object.entries(bag)) if (!keys.includes(key)) next[key] = value; else if (Object.hasOwn(was, key)) next[key] = structuredClone(was[key]);
  for (const key of keys) if (Object.hasOwn(was, key) && !Object.hasOwn(next, key)) next[key] = structuredClone(was[key]);
  return next;
}

/** The settings without the maker's word on the resources. @param {Rec} settings @returns {Rec} */
const withoutEdits = ({ resourceEdits: _edits, ...settings }) => settings;

/** One list of the edits as it now stands: emptied, it goes, unless the bag holds its empty lists. @param {Rec} edits @param {string} key @param {any[]} next */
function layList(edits, key, next) {
  const keepsEmpties = Object.entries(edits).some(([k, v]) => k !== key && Array.isArray(v) && !v.length);
  if (next.length || (keepsEmpties && Object.hasOwn(edits, key))) edits[key] = next;
  else delete edits[key];
}

/**
 * THE MAKER'S WORD ON THE RESOURCES, written again in every home as the difference between the lists that stand and what the forge
 * would draw from that home. @param {Rec} settlement written in place @param {readonly string[]} abundant
 */
function editsFromTheLists(settlement, abundant) {
  const { nearbyResources, nearbyResourcesDepleted } = rec(settlement.config);
  const [stand, spent] = [list(nearbyResources), new Set(list(nearbyResourcesDepleted))];
  for (const home of homesOf(settlement)) {
    const bare = withoutEdits(settlement[home]);
    const drawn = landDrawn(settlement, bare);
    const [there, usedUp] = [new Set(drawn.nearbyResources), new Set(drawn.nearbyResourcesDepleted)];
    /** @type {Rec} */
    const edits = {
      added: stand.filter((key) => !there.has(key)).map((key) => list(rec(settlement[home].resourceEdits).added).find((entry) => rec(entry).key === key) ?? { key, custom: false }),
      removed: [...there].filter((key) => !stand.includes(key)),
      depleted: stand.filter((key) => spent.has(key) && !usedUp.has(key)),
      recovered: stand.filter((key) => !spent.has(key) && usedUp.has(key)),
      abundant: [...abundant],
    };
    // an emptied list of the abundant stands beside the form's own word for it, which would speak again without the list
    const formSays = Object.values(rec(bare.nearbyResourcesState)).includes('abundant');
    for (const key of Object.keys(edits)) if (!edits[key].length && !(key === 'abundant' && formSays)) delete edits[key];
    settlement[home] = Object.keys(edits).length ? { ...bare, resourceEdits: edits } : bare;
  }
}

/** The keys the maker holds abundant. @param {Rec} settlement @returns {string[]} */
const abundantOf = (settlement) => list(rec(settlement.config).nearbyResources).filter((key) => resourceStateOf(settlement.config, key) === 'abundant');

/** The resources of the settlement as a set of keys with their states, whatever their order. @param {Rec} config */
const landRead = (config) => list(config.nearbyResources).map((key) => `${key}:${resourceStateOf(config, key)}`).sort();

/** The memory of the first place, or a fresh one that holds nothing. @param {Rec} settlement @returns {Rec} */
const memoryOf = (settlement) => structuredClone(rec(rec(settlement._config)[PLACE_WAS]));

/** What a part's settings are in each home now. @param {Rec} settlement @param {readonly string[]} keys */
const partHeld = (settlement, keys) => Object.fromEntries(homesOf(settlement).map((home) => [home, held(settlement[home], keys)]));

/**
 * The memory laid down, or taken away where nothing differs any more; and the resources as they first were, in the order and with the
 * words they had, where the same ones stand in the same states. @param {Rec} settlement written in place @param {Rec} memory
 */
function layMemory(settlement, memory) {
  const placeBack = !memory.population && !memory.ground;
  if (memory.land && same(landRead(rec(settlement.config)), memory.land.reads)) {
    settlement.config = givenBack(settlement.config, LAND_LISTS, memory.land.lists);
    if (placeBack) {
      for (const home of homesOf(settlement)) settlement[home] = givenBack(settlement[home], ['resourceEdits'], rec(memory.land.edits[home]));
      delete memory.land;
    }
  }
  if (!settlement._config) return;
  const { [PLACE_WAS]: _was, ...chosen } = settlement._config;
  settlement._config = Object.keys(memory).some((key) => key !== 'back') ? { ...chosen, [PLACE_WAS]: memory } : chosen;
}

/** The resources as they stand, kept before the first change that may touch them. @param {Rec} settlement @param {Rec} memory */
function rememberLand(settlement, memory) {
  if (memory.land) return;
  memory.land = { reads: landRead(rec(settlement.config)), lists: held(rec(settlement.config), LAND_LISTS),
    edits: Object.fromEntries(homesOf(settlement).map((home) => [home, held(settlement[home], ['resourceEdits'])])) };
}

/**
 * A changed place in the settings, with the record's size and number of people.
 * @param {Rec} settlement written in place @param {{ size?: string, population?: number, terrain?: string, route?: string, threat?: string }} to the parts that change; the size and the number of people stand together or not at all
 * @param {'keep' | 'land'} resources
 */
export function writePlace(settlement, to, resources) {
  const was = placeOf(settlement);
  const memory = memoryOf(settlement);
  rememberLand(settlement, memory);
  const abundant = abundantOf(settlement);
  /** One part, written as a birth would hold it, or given back as it first was. @param {'population' | 'ground' | 'threat'} part @param {Rec} at what it was @param {Rec} next what it becomes @param {(home: string) => Rec} written */
  const lay = (part, at, next, written) => {
    const first = memory[part] ?? { at, ...partHeld(settlement, PART_KEYS[part]) };
    const back = Object.entries(next).every(([key, value]) => first.at[key] === value);
    for (const home of homesOf(settlement)) {
      if (back && first[home]) settlement[home] = givenBack(settlement[home], PART_KEYS[part], first[home]);
      else settlement[home] = { ...settlement[home], ...written(home) };
    }
    if (back) delete memory[part]; else memory[part] = first;
    return back ? first.at : next;
  };
  if (to.size !== undefined && to.population !== undefined) {
    // the size as Create's own choice of one stands, with the number of people beside it: the size is the one chosen, whatever the number
    const { size, population } = to;
    lay('population', { size: was.size, population: was.population }, { size, population }, (home) => ({ settType: size, population, ...(home === 'config' ? { tier: size, _population: population } : {}) }));
    settlement.population = population;
    settlement.tier = size;
  }
  if (to.terrain !== undefined || to.route !== undefined) {
    const next = { terrain: to.terrain ?? was.terrain, route: to.route ?? was.route };
    lay('ground', { terrain: was.terrain, route: was.route }, next, (home) => ({ terrainOverride: next.terrain, tradeRouteAccess: next.route, ...(home === 'config' ? { terrainType: next.terrain, _routeIntent: 'explicit' } : {}) }));
  }
  if (to.threat !== undefined) {
    const threat = to.threat;
    const chosen = rec(settlement._config).priorityMilitary ?? rec(settlement.config).priorityMilitary;
    const military = threat === 'plagued' && (chosen ?? 50) < EMBATTLED_FLOOR ? EMBATTLED_FLOOR : chosen;
    lay('threat', { threat: was.threat }, { threat }, (home) => ({ monsterThreat: threat, ...(home === 'config' && military !== undefined && rec(settlement._config)._randomizePriorities !== true ? { priorityMilitary: military } : {}) }));
  }
  if (resources === 'land' && to.terrain !== undefined) {
    if (!memory.ground && !memory.population) settlement.config = givenBack(settlement.config, LAND_LISTS, memory.land.lists);
    else settlement.config = { ...settlement.config, ...landDrawn(settlement, { ...givenBack(withoutEdits(settlement.config), LAND_LISTS, {}), nearbyResourcesRandom: true }) };
    editsFromTheLists(settlement, !memory.ground && !memory.population ? memory.land.reads.filter((/** @type {string} */ r) => r.endsWith(':abundant')).map((/** @type {string} */ r) => r.split(':')[0]) : []);
  } else if (to.population !== undefined || to.terrain !== undefined || to.route !== undefined) editsFromTheLists(settlement, abundant);
  layMemory(settlement, memory);
}

/**
 * One resource's state in the settings: the settlement's lists, and the maker's word on it in every home.
 * @param {Rec} settlement written in place @param {string} key @param {'none' | 'there' | 'abundant' | 'depleted'} state
 */
export function writeResource(settlement, key, state) {
  const memory = memoryOf(settlement);
  rememberLand(settlement, memory);
  const without = (/** @type {any} */ keys) => list(keys).filter((k) => k !== key);
  const config = rec(settlement.config);
  const wasThere = list(config.nearbyResources).includes(key);
  const abundant = without(abundantOf(settlement));
  /** @type {Rec} */
  const lists = {};
  for (const name of ['nearbyResources', 'nearbyResourcesNative']) lists[name] = state === 'none' ? without(config[name]) : list(config[name]).includes(key) ? config[name] : [...list(config[name]), key];
  for (const name of ['nearbyResourcesDepleted', 'nearbyResourcesNativeDepleted']) lists[name] = state !== 'depleted' ? without(config[name]) : list(config[name]).includes(key) ? config[name] : [...list(config[name]), key];
  settlement.config = { ...config, ...lists };
  if (state === 'abundant') abundant.push(key);
  for (const home of homesOf(settlement)) {
    const bare = withoutEdits(settlement[home]);
    const drawn = landDrawn(settlement, bare);
    /** @type {Rec} */
    const edits = structuredClone(rec(settlement[home].resourceEdits));
    const added = list(edits.added).filter((entry) => rec(entry).key !== key);
    const [there, usedUp] = [list(drawn.nearbyResources).includes(key), list(drawn.nearbyResourcesDepleted).includes(key)];
    const byHand = state !== 'none' && (!there || added.length < list(edits.added).length);
    const next = {
      added: byHand ? [...added, { key, custom: false }] : added,
      removed: state === 'none' && there ? [...without(edits.removed), key] : without(edits.removed),
      removedNative: without(edits.removedNative),
      depleted: state === 'depleted' && (byHand || !usedUp) ? [...without(edits.depleted), key] : without(edits.depleted),
      recovered: state !== 'none' && state !== 'depleted' && usedUp && !byHand ? [...without(edits.recovered), key] : without(edits.recovered),
    };
    for (const [name, value] of Object.entries(next)) layList(edits, name, value);
    // the form's own word for "Abundant" stands until the maker's list is there, so an emptied list stays beside it
    if (abundant.length || Object.values(rec(bare.nearbyResourcesState)).includes('abundant')) edits.abundant = abundant;
    else delete edits.abundant;
    settlement[home] = Object.keys(edits).length ? { ...bare, resourceEdits: edits } : bare;
  }
  // a name put back stands where the forge's own list has it
  if (state !== 'none' && !wasThere) settlement.config = { ...settlement.config, ...inTheDrawnOrder(settlement, key) };
  layMemory(settlement, memory);
}

/** The two lists that hold a name just put in, with the name where a fresh draw would have it. @param {Rec} settlement @param {string} key */
function inTheDrawnOrder(settlement, key) {
  const config = rec(settlement.config);
  const order = list(landDrawn(settlement, config).nearbyResources);
  const placed = (/** @type {string[]} */ keys) => {
    const rest = keys.filter((k) => k !== key);
    const before = new Set(order.slice(0, Math.max(0, order.indexOf(key))));
    const at = rest.reduce((n, k, i) => (before.has(k) ? i + 1 : n), order.includes(key) ? 0 : rest.length);
    return [...rest.slice(0, at), key, ...rest.slice(at)];
  };
  return { nearbyResources: placed(list(config.nearbyResources)), nearbyResourcesNative: placed(list(config.nearbyResourcesNative)) };
}
