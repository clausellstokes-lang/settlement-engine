/** forge-sample/figures.mjs: what is counted of a settlement, by size and by sample. Every figure is a count or a sum, so blocks add up. */
import { SLIDERS, settingsOf, valueOf } from './plan.mjs';
import { site } from './site.mjs';

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const words = (/** @type {any} */ v) => (typeof v === 'string' ? v : v?.label ?? v?.name ?? 'none');
const band = (/** @type {any} */ n, step = 10) => (Number.isFinite(n) ? `${Math.floor(n / step) * step}` : 'none');
const RUNGS = ['Subsistence', 'Struggling', 'Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy'];
/** The seat's word for how it is held, without what follows a dash. */
const head = (/** @type {any} */ v) => String(v ?? 'none').split(/\s+[\u2014-]\s+/)[0];

/** The headline figures of one settlement, which a setting may move. @param {any} t @returns {Record<string, number>} */
export function headline(t) {
  const eco = t.economicState || {}; const safe = eco.safetyProfile || {}; const base = eco.compound || {}; const def = t.defenseProfile || {};
  const powers = list(t.powerStructure?.factions).map((f) => f.power).sort((a, b) => b - a);
  const kind = (/** @type {string} */ k) => list(t.institutions).filter((i) => i.priorityCategory === k).length;
  return {
    population: t.population, institutions: list(t.institutions).length, people: list(t.npcs).length, prosperity: RUNGS.indexOf(words(eco.prosperity)),
    'economy output': base.economyOutput, 'food in hand': eco.foodSecurity?.foodRatio, legitimacy: t.powerStructure?.publicLegitimacy?.score, readiness: def.readiness?.score,
    'military score': def.scores?.military, 'monster score': def.scores?.monster, 'order score': def.scores?.internal, 'magic score': def.scores?.magical, 'crime at work': base.criminalEffective, 'black market': safe.blackMarketCapture, 'safety ratio': safe.safetyRatio,
    'religion at work': base.religionInfluence, 'magic at work': base.magicInfluence, 'military at work': base.militaryEffective, exports: list(eco.primaryExports).length, imports: list(eco.primaryImports).length,
    'houses of the economy': kind('economy'), 'houses of arms': kind('military'), 'houses of magic': kind('magic'), 'houses of religion': kind('religion'), 'houses of crime': kind('criminal'),
    services: Object.values(t.availableServices || {}).reduce((/** @type {number} */ n, rows) => n + list(rows).length, 0), crises: [t.stress].flat().filter(Boolean).length, 'first power': powers[0], 'last power': powers.at(-1) ?? NaN, powers: powers.length,
    ties: list(t.relationships).length, quarrels: list(t.conflicts).length, age: t.history?.age, events: list(t.history?.historicalEvents).length, tensions: list(t.history?.currentTensions).length,
  };
}

/** @type {Record<string, Array<{ name: string, chance: number, category: string }>>} */
const ALLOWED = {};
function allowedAt(/** @type {string} */ tier) {
  return ALLOWED[tier] ??= Object.entries(site.catalog.institutionalCatalog?.[tier] ?? {}).flatMap(([category, rows]) => Object.entries(/** @type {any} */ (rows)).map(([name, d]) => ({ name, chance: d.required ? 1 : d.p ?? d.baseChance ?? 0, category })));
}

/** What of a settlement is read by itself beside the headline: how its people are made up. @param {any} t @returns {Record<string, number>} */
function within(t) {
  const people = list(t.npcs); const women = people.filter((p) => p.gender === 'female'); const range = site.constants.POPULATION_RANGES[t.tier]; const roles = {}; for (const p of people) roles[p.role] = (roles[p.role] || 0) + 1;
  const seated = new Set(list(site.seat.seatCandidatesOf(t)).map((x) => x?.id ?? x?.npc?.id)); const holder = people.find((p) => seated.has(p.id));
  return { 'head count in its range': (t.population - range.min) / (range.max - range.min), 'women named': women.length, 'women of a hundred named': people.length ? (100 * women.length) / people.length : NaN,
    'women first in a power': women.filter((p) => list(p.memberships).some((m) => m.rank === 1)).length, 'a woman in the seat': holder ? Number(holder.gender === 'female') : NaN, 'roles that stand twice': Object.values(roles).filter((n) => n > 1).length };
}

/** Every figure as it is spread: by size and sample, and by what a maker would expect to move it. @param {any} t @param {any} plan @param {any} c @param {Record<string, number>} h @param {string} at */
function countSpreads(t, plan, c, h, at) {
  const conf = t.config || {}; const crises = [t.stress].flat().filter(Boolean).map((x) => x.type); const ruler = list(t.powerStructure?.factions).find((f) => f.isGoverning)?.faction ?? 'nobody';
  const groups = ['all', ...(crises.length ? [...new Set(crises)] : ['none']).map((x) => `crisis=${x}`), `route=${conf.tradeRouteAccess}`, `terrain=${conf.terrainType}`, `threat=${conf.monsterThreat}`,
    `magic=${conf.magicExists === false || conf.priorityMagic === 0 ? 'off' : 'on'}`, `prosperity=${words(t.economicState?.prosperity)}`, `rules=${ruler}`, `century=${Math.min(20, Math.floor((t.history?.age ?? 0) / 100))}`].map((g) => `${g}|${at}`);
  for (const [k, v] of Object.entries({ ...h, ...within(t) })) for (const g of groups) c.spread(g, k, v);
  const people = list(t.npcs); const ties = {}; for (const r of list(t.relationships)) for (const id of [r.from, r.to]) ties[id] = (ties[id] || 0) + 1;
  for (const f of list(t.powerStructure?.factions)) { const n = people.filter((p) => list(p.memberships).some((m) => m.power === f.faction)).length; c.spread(groups[0], 'members of a power', n); c.spread(groups[0], `members of ${f.faction}`, n); }
  for (const p of people) { c.spread(groups[0], 'ties of a person', ties[p.id] || 0); c.spread(groups[0], 'quarrels of a person', list(t.conflicts).filter((q) => list(q.parties).some((x) => list(p.memberships).some((m) => m.power === x))).length); }
}

/** Rows whose answers are held whole, to be compared: more of them would only take room. */
const COMPARED = 10000;
/** How alike two settlements of one size are. @param {any} t @param {any} plan @param {any} c @param {string} at @param {Set<string>} touched */
function countAlike(t, plan, c, at, touched) {
  const roles = {}; for (const p of list(t.npcs)) roles[p.role] = (roles[p.role] || 0) + 1; for (const [r, n] of Object.entries(roles)) if (n > 1) c.add(`role twice|${r}|${at}`);
  if (plan.row >= COMPARED) return;
  const held = new Set(list(t.institutions).map((i) => i.name)); const ruler = list(t.powerStructure?.factions).find((f) => f.isGoverning)?.faction ?? 'nobody';
  c.same(`the first three exports|${at}`, list(t.economicState?.primaryExports).slice(0, 3).join(' + ')); c.same(`ruler and government|${at}`, `${ruler}, ${t.powerStructure?.government}`);
  c.same(`the ten most telling houses|${at}`, allowedAt(t.tier).filter((o) => held.has(o.name) && !touched.has(o.name)).sort((a, b) => a.chance - b.chance || (a.name < b.name ? -1 : 1)).slice(0, 10).map((o) => o.name).sort().join(' + '));
  for (const n of new Set(list(t.npcs).map((p) => p.name))) c.same(`a person's name|${at}`, n);
}

/** @param {any} t @param {any} plan @param {any} asked @param {any} c the counter */
export function countSettlement(t, plan, asked, c) {
  const at = `${plan.sample}|${t.tier}`; const add = (/** @type {string} */ k, n = 1) => c.add(`${k}|${at}`, n);
  add('forged');
  const held = new Set(list(t.institutions).map((i) => i.name)); const touched = new Set([...asked.institutions.force, ...asked.institutions.exclude].map((o) => o.name));
  for (const o of allowedAt(t.tier)) { if (touched.has(o.name)) { add(`asked|${o.name}`); continue; } if (held.has(o.name)) add(`stands|${o.name}`); }
  for (const n of held) if (!touched.has(n) && !allowedAt(t.tier).some((o) => o.name === n)) add(`from another size|${n}`);
  const eco = t.economicState || {};
  for (const g of new Set(list(eco.primaryExports))) add(`sold|${g}`); for (const g of new Set(list(eco.primaryImports))) add(`bought|${g}`);
  add(`prosperity|${words(eco.prosperity)}`); add(`safety|${head(eco.safetyProfile?.safetyLabel)}`); add(`legitimacy|${words(t.powerStructure?.publicLegitimacy)}`); add(`defence|${words(t.defenseProfile?.readiness)}`);
  add(`food|${site.atomsFood?.(t) ?? band((eco.foodSecurity?.foodRatio ?? NaN) * 100, 25)}`);
  const crises = [t.stress].flat().filter(Boolean); if (!crises.length) add('crisis|none'); for (const x of crises) add(`crisis|${x.type}`); add(`crises at once|${crises.length}`);
  add(`rules|${list(t.powerStructure?.factions).find((f) => f.isGoverning)?.faction ?? 'nobody'}`); add(`way of ruling|${site.record.wayOf(t) ?? 'none'}`); add(`government|${t.powerStructure?.government ?? 'none'}`); add(`right to rule|${t.powerStructure?.seat?.why?.seat ?? 'none'}`);
  const powers = [...list(t.powerStructure?.factions)].sort((a, b) => b.power - a.power);
  if (powers.length) { add(`first power|${band(powers[0].power, 5)}`); add(`last power|${band(powers.at(-1).power, 5)}`); }
  for (const f of powers) { add(`power stands|${f.faction}`); add(`power share|${f.faction}|sum`, f.power || 0); if (f.hidden) add(`power in secret|${f.faction}`); }
  for (const p of list(t.npcs)) { add(`office|${p.category}`); add(`office and sex|${p.category}|${p.gender}`); add(`sex|${p.gender}`); add(`role|${p.role}`); add(`rank|${p.importance}`); }
  for (const r of list(t.relationships)) add(`tie|${r.archetypeKey}`); for (const q of list(t.conflicts)) add(`quarrel|${q.issue}`); add(`quarrels|${list(t.conflicts).length}`);
  for (const e of list(t.history?.historicalEvents)) add(`past event|${e.name}`); for (const e of list(t.history?.currentTensions)) add(`tension|${e.type}`);
  add(`culture|${t.config?.culture}`); add(`terrain|${t.config?.terrainType}`); add(`route|${t.config?.tradeRouteAccess}`); add(`threat|${t.config?.monsterThreat}`); add(`receipt|${t.generationCoherenceReceipt?.status}`);
  const h = headline(t); countSpreads(t, plan, c, h, at); countAlike(t, plan, c, at, touched);
  for (const [k, v] of Object.entries(h)) c.mean(`figure|${k}|${at}`, v);
  if (plan.sample === 'even') for (const name of Object.keys(settingsOf())) { if (name === 'changes' || plan[name] === undefined) continue; const v = valueOf(plan, name); c.add(`setting|${name}=${v}`); for (const [k, x] of Object.entries(h)) c.mean(`moves|${name}=${v}|${k}`, x); }
}
/** The catalogue's own chance of each institution at each size, once for a report. */
export const chances = () => Object.fromEntries(Object.keys(site.constants.POPULATION_RANGES).map((t) => [t, allowedAt(t)]));

/** What moved between two settlements of one seed. @param {string} what @param {any} a @param {any} b @param {any} c */
export function countMoved(what, a, b, c) {
  const was = headline(a); const now = headline(b);
  c.add(`moved|${what}|n`);
  if (JSON.stringify([a.institutions, a.npcs, a.powerStructure, a.economicState]) === JSON.stringify([b.institutions, b.npcs, b.powerStructure, b.economicState])) c.add(`moved|${what}|nothing`);
  for (const k of Object.keys(was)) { const d = (now[k] ?? 0) - (was[k] ?? 0); if (Number.isFinite(d) && d !== 0) { c.add(`moved|${what}|${k}|${d > 0 ? 'up' : 'down'}`); c.add(`moved|${what}|${k}|by`, d); } }
}
export { SLIDERS };
