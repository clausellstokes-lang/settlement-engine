/**
 * forge-sample/forge.mjs: a row's settings laid on the Create page's own state, one press at a time, and the page's own forge pressed
 * (store/settlementGenerateAction.js through the store). What comes out is what a person gets.
 */
import { heldEvent, takeEvents } from './collector.mjs';
import { dealt, freeTheMachine, seedTheMachine, stream } from './rng.mjs';
import { get, set, site } from './site.mjs';

const settled = () => new Promise((done) => { setTimeout(done, 0); });
const FRESH = ['institutionToggles', 'categoryToggles', 'goodsToggles', 'servicesToggles'];

/** The page as it opens, with nothing on it. */
export function clearPage() {
  get().clearSettlement();
  set((/** @type {any} */ d) => {
    d.config = { ...site.config.DEFAULT_CONFIG }; d.configExplicitFields = {}; d.randomSliderMode = null; d.customSlidersExplicit = false;
    for (const bag of FRESH) d[bag] = {};
    d.savedSettlements = []; d.townEdit = null; d.sessionRegenCount = 0; d.lockedSections = d.lockedSections ? {} : d.lockedSections;
  });
  site.reasons.choicesForged();
}

/** The resources the panel lists for the settings as they stand: those offered, and those it shows dim and can still be pressed. */
function resourcesShown() {
  const c = get().config;
  const route = c.tradeRouteAccess || 'road';
  const terrain = site.terrain.getResourceTerrain(route, c.terrainOverride);
  const rows = site.terrain.getCompatibleResources(route, terrain).filter((/** @type {any} */ r) => !(c.magicExists === false && r.key === 'magical_node'));
  const fits = (/** @type {any} */ r) => (r.offered || (terrain && r.terrain === terrain)) && !(terrain && r.terrain && r.terrain !== terrain);
  return { fitting: rows.filter(fits).map((/** @type {any} */ r) => r.key), dim: rows.filter((/** @type {any} */ r) => !fits(r)).map((/** @type {any} */ r) => r.key) };
}

/** What the three constraint panels offer for the settings as they stand. */
export function constraintsShown() {
  const state = get();
  const tier = site.selectors.selectTierForGrid(state);
  const catalog = site.selectors.selectCurrentCatalog(state);
  const manual = site.selectors.selectIsManualTier(state);
  const own = manual ? site.selectors.selectTierInstitutionNames(state) : null;
  const theme = site.content.resolveGenerationContentProfile({ contentProfile: state.config.contentProfile, contentBoundaries: state.config.contentBoundaries });
  const institutions = Object.entries(catalog).flatMap(([category, rows]) => Object.entries(/** @type {any} */ (rows)).map(([name, def]) => ({ category, name, required: !!(/** @type {any} */ (def).required), foreign: !!own && !(own.has ? own.has(name) : own.includes(name)) })));
  const services = Object.entries(site.services.instServiceMapOf(catalog)).flatMap(([key, group]) => Object.keys(/** @type {any} */ (group).services).map((name) => ({ key: `${key}_service_${name}`, house: key, houses: /** @type {any} */ (group).catalogNames, name })));
  const goods = site.goods.goodsOfTier(tier).filter((/** @type {any} */ g) => site.content.allowsGeneratedContent(theme, g.name)).map((/** @type {any} */ g) => ({ key: site.goods.goodKeyOf(tier, g.name), name: g.name }));
  return { tier, institutions, services, goods };
}

/** `n` of a list from place `k` on, in a dealt order, taking only what the page offers now. @param {string} label @param {any[]} offered @param {number} k @param {number} n @param {(x: any) => string} nameOf */
function turn(label, offered, k, n, nameOf) {
  const all = /** @type {any} */ (turn).all[label] ??= everyName(label);
  const by = new Map(offered.map((o) => [nameOf(o), o]));
  const out = [];
  for (let at = 0; at < n; at += 1) {
    const want = by.get(dealt(label, all, k * n + at));
    if (want && !out.includes(want)) out.push(want);
  }
  while (out.length < Math.min(1, offered.length)) out.push(offered[stream(`${label}:${k}`).int(offered.length)]);
  return out;
}
/** @type {any} */ (turn).all = {};
/** @param {string} label */
function everyName(label) {
  if (label.startsWith('goods')) return site.goods.goodsOfTier('all').map((/** @type {any} */ g) => g.name);
  const full = site.lookups.getFullCatalogWithTierMeta();
  if (label.startsWith('institutions')) return [...new Set(Object.values(full).flatMap((rows) => Object.keys(/** @type {any} */ (rows))))];
  return Object.entries(site.services.instServiceMapOf(full)).flatMap(([key, group]) => Object.keys(/** @type {any} */ (group).services).map((name) => `${key}_service_${name}`));
}
/** How many of each a row of the even sample asks for, so that each has been asked for within the first five hundred. */
const EACH = Object.freeze({ institutions: 2, goods: 1, services: 5 });

/** @param {any} plan */
function layConstraints(plan) {
  const asked = { institutions: { force: [], exclude: [] }, goods: { force: [], exclude: [] }, services: { force: [], exclude: [] } };
  if (![plan.institutions, plan.goods, plan.services].some((m) => m && m !== 'none')) return asked;
  const shown = constraintsShown();
  const presses = /** @type {any} */ ({
    institutions: (/** @type {any} */ o, /** @type {string} */ how) => get().toggleInstitution(shown.tier, o.category, o.name, how === 'force' ? 'require' : 'exclude'),
    goods: (/** @type {any} */ o, /** @type {string} */ how) => get().toggleGood(o.key, how === 'force' ? { allow: true, force: true, forceExclude: false } : { allow: false, force: false, forceExclude: true }),
    services: (/** @type {any} */ o, /** @type {string} */ how) => get().toggleService(o.key, how === 'force' ? { allow: true, force: true, forceExclude: false } : { allow: false, force: false, forceExclude: true }),
  });
  for (const kind of /** @type {const} */ (['institutions', 'goods', 'services'])) {
    const mode = plan[kind];
    if (!mode || mode === 'none') continue;
    const offered = /** @type {any[]} */ (shown[kind]);
    if (!offered.length) continue;
    const nameOf = kind === 'services' ? (/** @type {any} */ o) => o.key : (/** @type {any} */ o) => o.name;
    for (const how of /** @type {const} */ (['force', 'exclude'])) {
      let chosen = [];
      if (mode === `every:${how === 'force' ? 'forced' : 'excluded'}`) chosen = kind === 'institutions' ? offered.filter((o) => !o.required && !o.foreign) : offered;
      else if (mode === how || mode === 'both') chosen = plan.sample === 'even' ? turn(`${kind}:${how}`, offered, plan.k, EACH[kind], nameOf) : [stream(`${kind}:${plan.row}`).pick(offered.filter((o) => !(how === 'force' && o.required)))];
      // an institution of another size stands left out already: the page offers no second way to leave it out; a core one is never forced
      if (kind === 'institutions') chosen = chosen.filter((o) => (how === 'exclude' ? !o.foreign : !o.required));
      for (const o of chosen) {
        if (how === 'exclude' && /** @type {any[]} */ (asked[kind].force).includes(o)) continue;
        presses[kind](o, how);
        /** @type {any[]} */ (asked[kind][how]).push(o);
      }
    }
  }
  return asked;
}

/** The settings laid on the page in the order the page has them. @param {any} plan @returns {any} what was forced and excluded */
export function layPlan(plan) {
  const put = (/** @type {any} */ patch) => get().updateConfig(patch);
  const magicOff = () => put({ magicExists: false, priorityMagic: 0 });
  if (plan.name === 'typed') put({ customName: plan.typed });
  if (plan.size !== undefined && plan.size !== 'random') {
    put({ settType: plan.population ? 'custom' : plan.size });
    if (plan.population) put({ population: plan.population });
  }
  if (plan.route && plan.route !== 'random_trade') put({ tradeRouteAccess: plan.route });
  if (plan.terrain && plan.terrain !== 'auto') put({ terrainOverride: plan.terrain });
  if (plan.culture && plan.culture !== 'random_culture') put({ culture: plan.culture });
  if (plan.theme) {
    const custom = plan.theme.startsWith('custom');
    put({ contentProfile: custom ? 'custom' : plan.theme, ...(custom ? { contentBoundaries: { ...site.panel.DEFAULT_CONTENT_BOUNDARIES } } : {}) });
    if (custom) put({ contentBoundaries: plan.boundaries });
  }
  if (plan.age && plan.age !== 'auto') { put({ settlementAgeMode: plan.age === 'new' ? 'new' : 'custom' }); if (plan.years !== undefined) put({ settlementAgeYears: plan.years }); }
  if (plan.magic === 'no:first') magicOff();
  if (plan.priorities === 'random') get().setRandomSliderMode(true);
  if (plan.priorities === 'archetype') { site.usage.usedTool('forge_form', 'change', { part: 'archetype' }); get().setRandomSliderMode(false); get().setCustomSlidersExplicit(false); put(site.presets.archetypePatch(plan.archetype)); }
  if (plan.priorities === 'hand') { get().setRandomSliderMode(false); for (const [key, value] of Object.entries(plan.sliders)) put({ [key]: value }); }
  if (plan.threat && plan.threat !== 'random_threat') put({ monsterThreat: plan.threat });
  if (plan.magic === 'no') magicOff();
  if (plan.resources && plan.resources !== 'chance') {
    const { fitting, dim } = resourcesShown();
    put({ nearbyResourcesRandom: false, nearbyResources: fitting, nearbyResourcesState: {} });
    if (plan.resources !== 'all') {
      const s = stream(`resources:${plan.row}`);
      put({ nearbyResources: [], nearbyResourcesState: {} });
      const chosen = plan.resources === 'none' ? [] : [...s.some(fitting, 1 + s.int(5)), ...(plan.resources === 'misfits' ? s.some(dim, 1 + s.int(2)) : [])];
      /** @type {any} */ const states = {};
      for (const key of chosen) { const how = s.pick(['allow', 'abundant', 'depleted']); if (how !== 'allow') states[key] = how; }
      if (chosen.length) put({ nearbyResources: chosen });
      if (Object.keys(states).length) put({ nearbyResourcesState: states });
    }
  }
  if (plan.crisis && plan.crisis !== 'chance') { put({ selectedStressesRandom: false, selectedStresses: [] }); if (plan.crises) put({ selectedStresses: plan.crises }); }
  return layConstraints(plan);
}

/** What the forge was handed, for a second forging with one thing moved. */
export const pageNow = () => { const s = get(); return structuredClone({ config: s.config, randomSliderMode: s.randomSliderMode, ...Object.fromEntries(FRESH.map((b) => [b, s[b]])) }); };
/** @param {any} page */
export const layPage = (page) => set((/** @type {any} */ d) => { Object.assign(d, structuredClone(page)); });

/**
 * The forge pressed. @param {any} plan @param {{ seed?: string, label?: string }} [how]
 * @returns {Promise<{ settlement: any, events: any[], cpu: number, fault: any, refusal: any, asked?: any }>}
 */
export async function press(plan, { seed, label = `press:${plan.row}` } = {}) {
  site.prng.generateSeed(); // the count of seeds inside one thousandth of a second begins anew
  seedTheMachine(label);
  const started = process.cpuUsage();
  /** @type {any} */ let settlement = null; /** @type {any} */ let fault = null;
  const said = console.error; const warned = console.warn;
  console.error = (/** @type {any[]} */ ...words) => { const e = words.find((w) => w instanceof Error); if (e && !fault) fault = e; };
  console.warn = () => {};
  try {
    const formName = plan.form && !seed && !get().config.customName ? site.formName.drawFormName(get().config.culture) : null;
    settlement = await get().generateSettlement(seed, { at: 'sample', ...(plan.form ? { form: true } : {}), ...(formName ? { formName } : {}) });
  } catch (error) { fault = error; }
  const used = process.cpuUsage(started);
  // what the forge sends of itself is not waited on by the page: it is waited for here
  for (let i = 0; i < 6; i += 1) await settled();
  // its hashes are worked beside the row, and a busy machine takes longer over them
  for (let i = 0; settlement && i < 2000 && !heldEvent('generation_completed'); i += 1) await settled();
  console.error = said; console.warn = warned;
  freeTheMachine();
  return { settlement, events: takeEvents(), cpu: (used.user + used.system) / 1000, fault, refusal: get().lastRefusal };
}

/** A row forged. @param {any} plan */
export async function forgeRow(plan) {
  clearPage(); takeEvents();
  const asked = layPlan(plan);
  const page = pageNow();
  const made = await press(plan);
  return { ...made, asked, page };
}
