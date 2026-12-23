/**
 * forge-sample/judges.mjs: what must hold of a settlement, once forged and after every change. A judge hands back `[kind, words]` pairs;
 * the kind is what is counted, the words are what one row says of itself. judgesProof.mjs plants a fault for each and sees it caught.
 */
import { differences } from '../../tests/helpers/townEditProof.js';
import { get, site } from './site.mjs';

/** @typedef {[kind: string, words: string]} Fault */
const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const short = (/** @type {any} */ v) => String(v ?? '').replace(/\s+/g, ' ').slice(0, 160);
/** A path without its places in a list. */
export const plainPath = (/** @type {any} */ p) => String(p ?? '').replace(/\[[^\]]*\]/g, '[]').replace(/\.\d+(?=\.|$)/g, '.[]').replace(/npcs\.npc_.*/, 'npcs.[]').replace(/_(institution|goods|services)Toggles\..*/i, '_$1Toggles').replace(/stressTypes\..*/, 'stressTypes');
/** A good without the site's own marks on it. */
/** Whether the maker forced this good on the Create page. @param {any} t @param {string} good */
const forcedGood = (t, good) => Object.entries(t.config?._goodsToggles || {}).some(([k, v]) => /** @type {any} */ (v)?.force && bare(k.replace(/^[a-z]+_good_/, '')) === good);
const bare = (/** @type {any} */ g) => String(g ?? '').toLowerCase().replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+\s*$/, '').trim();

// ── WORDS ──
const NOT_READ = new Set(['config', '_config', 'simulationTrace', 'generationCoherenceReceipt', 'customContentProvenance', 'dmNotes', 'userCanon', '_userEdits', '_authored']);
const DOUBLED = /(?<![\p{L}\p{N}'’-])(\p{L}[\p{L}'’]*) \1(?![\p{L}\p{N}'’-])/iu;
const TWICE_RIGHT = new Set(['that', 'had', 'her', 'on', 'in', 'is']);
/** What is wrong with one piece of printed or stored text. @param {string} text @returns {string[]} */
export function wordFaults(text) {
  const out = [];
  if (/\bundefined\b/.test(text)) out.push('undefined');
  if (/\bNaN\b/.test(text)) out.push('NaN');
  if (/(?<![\w-])null(?![\w-])/.test(text)) out.push('null');
  if (/\[object/.test(text)) out.push('[object');
  if (/\{[A-Za-z][\w .|:-]*\}|\$\{|\{\{|\[(?:name|place|town|npc|faction)\]/i.test(text)) out.push('an unfilled slot');
  const twice = DOUBLED.exec(text); if (twice && !TWICE_RIGHT.has(twice[1].toLowerCase())) out.push('a word twice in a row');
  if (/\S {2,}\S/.test(text)) out.push('a double space');
  if (/ [,.;:!?](?:\s|$)/.test(text)) out.push('a space before a mark');
  return out;
}
/** Every string of the record with its place. @param {any} v @param {string} path @param {(text: string, path: string) => void} say */
function strings(v, path, say) {
  if (typeof v === 'string') { say(v, path); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => strings(x, `${path}[${i}]`, say)); return; }
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!NOT_READ.has(k)) strings(x, path ? `${path}.${k}` : k, say);
}
/** @param {any} t @returns {Fault[]} */
export function recordWords(t) {
  /** @type {Fault[]} */ const out = [];
  strings(t, '', (text, path) => { for (const f of wordFaults(text)) out.push([`words: ${f}`, `${plainPath(path)}: ${short(text)}`]); });
  return out;
}

// ── THE PRINTED TEXT: the site's own dossier in print, read as text ──
/** Each line with the chapter it stands in and the component that prints it. @param {any} node @param {string} from @param {any[]} out */
const PLAIN_PARTS = new Set(['Text', 'View', 'Page', 'Document', 'Link', 'Image']);
function printed(node, from, out) {
  if (node == null || typeof node === 'boolean') return;
  if (typeof node === 'string' || typeof node === 'number') { out.push({ from, text: String(node) }); return; }
  if (Array.isArray(node)) { for (const child of node) printed(child, from, out); return; }
  if (typeof node.type === 'function') { printed(node.type(node.props || {}), node.type.name && !PLAIN_PARTS.has(node.type.name) && /^[A-Z]/.test(node.type.name) ? node.type.name : from, out); return; }
  const inside = /** @type {any[]} */ ([]); printed(node.props?.children, from, inside);
  if (node.type === 'TEXT') out.push({ from, text: inside.map((x) => x.text).join(''), pieces: inside.map((x) => x.text), empty: node.props?.render === undefined }); else out.push(...inside);
}
/** The settlement as the site prints it. @param {any} t @returns {Array<{ from: string, text: string, pieces?: string[], empty?: boolean }>} */
export function printedOf(t) {
  /** @type {any[]} */ const out = [];
  printed(site.pdf.SettlementPDF({ settlement: t, systemState: get().systemState ?? null, variant: 'canon_dossier' }), 'page', out);
  return out;
}
/** @param {ReturnType<typeof printedOf>} lines @returns {Fault[]} */
export function printedWords(lines) {
  /** @type {Fault[]} */ const out = [];
  for (const { from, text, pieces, empty } of lines) {
    if (empty && !text) out.push([`print: an empty line, ${from}`, '']);
    // the pieces of one line are set apart by spaces of their own: a double space counts inside a piece alone, and not beside a dot between two
    for (const f of new Set([...wordFaults(text).filter((x) => x !== 'a double space'), ...(pieces ?? [text]).flatMap((x) => wordFaults(x.replace(/ *\u00b7 */g, ' \u00b7 ').replace(/ +\*$/, '').trim()))])) out.push([`print: ${f}`, `${from}: ${short(text)}`]);
  }
  return out;
}

// ── SENSE ──
/** @param {any[]} values @param {(v: any) => any} nameOf @returns {string[]} */
const twice = (values, nameOf) => { const seen = new Set(); const out = []; for (const v of values) { const n = nameOf(v); if (n == null || n === '') continue; if (seen.has(n)) out.push(String(n)); seen.add(n); } return out; };
/** @type {Set<string> | null} */
let magical = null;
const isMagical = (/** @type {string} */ name) => {
  if (!magical) {
    const all = site.lookups.getFullCatalogWithTierMeta(); const without = site.magic.filterCatalogForMagic(all, { magicExists: false });
    const names = (/** @type {any} */ c) => Object.values(c).flatMap((rows) => Object.keys(/** @type {any} */ (rows))); const left = new Set(names(without));
    magical = new Set(names(all).filter((n) => !left.has(n)));
  }
  return magical.has(name);
};
/** @type {Array<[string, string, string]> | null} */
let pairs = null;
function exclusions() {
  if (pairs) return pairs;
  pairs = [];
  for (const row of site.claims.CLAIM_EXCLUSIONS) {
    if (!row.generic) { pairs.push([row.id, String(row.a), String(row.b)]); continue; }
    if (row.generic === 'band') for (const [name, d] of Object.entries(site.atoms.FACT_DIMENSIONS)) {
      const dim = /** @type {any} */ (d); if (dim.needsContext || !dim.reader || dim.shape !== 'band' || !dim.order) continue;
      dim.order.forEach((/** @type {string} */ lo, /** @type {number} */ i) => { const hi = dim.order[i + 1]; if (hi) pairs?.push([`band ${name}`, `${name}: ≤ ${lo}`, `${name}: ≥ ${hi}`]); });
    }
  }
  return pairs;
}
const holds = (/** @type {string} */ atom, /** @type {any} */ facts) => { const m = /^no\s+(.+)$/i.exec(atom); const held = site.atoms.atomHolds(m ? m[1] : atom, facts); return held === undefined ? undefined : m ? !held : held; };
const NAMED_PEOPLE = 3;
/** Asked straight of the record, and so not again of the receipt. */
const DIRECT = new Set(['final_graph', 'chronology', 'conservation']);

/** What must hold of any settlement. @param {any} t @param {boolean} [born] straight from the forge @returns {Fault[]} */
export function sense(t, born = false) {
  /** @type {Fault[]} */ const out = [];
  const say = (/** @type {string} */ kind, /** @type {any} */ words) => { out.push([kind, short(words)]); };
  const { graph, coherence } = site;
  for (const [name, found] of /** @type {const} */ ([['graph', graph.finalGraphFindings(t)], ['chronology', graph.chronologyFindings(t)], ['adds up', graph.conservationFindings(t)]])) for (const f of found) say(`${name}: ${f.detail} ${plainPath(f.path)}`, `${f.path}: ${f.evidence ?? ''}`);
  // the site's own receipt: at the forging the one it wrote; after a change the same checks asked again of the record as it now stands
  const receipt = born ? t.generationCoherenceReceipt : coherence.buildGenerationCoherenceReceipt(t, {});
  if (!receipt) say('receipt: none written', '');
  for (const c of list(receipt?.checks)) if (c.status !== 'pass' && !DIRECT.has(c.id)) for (const f of list(c.findings)) if (!String(f.path).startsWith('battery.')) say(`receipt: ${c.id}, ${f.detail ?? c.label} ${plainPath(f.path)}`, `${f.path}: ${short(typeof f.evidence === 'string' ? f.evidence : JSON.stringify(f.evidence ?? ''))}`);
  const powers = list(t.powerStructure?.factions);
  for (const f of powers) if (!(Number.isFinite(f.power) && f.power >= 0 && f.power <= 100)) say('powers: a share that is no share', `${f.faction}: ${f.power}`);
  const seats = powers.filter((f) => f.isGoverning === true);
  if (powers.length && seats.length !== 1) say(`seat: ${seats.length ? 'more than one power' : 'no power'} marked as the ruler`, `${t.powerStructure?.governingName}: ${seats.map((f) => f.faction).join(', ')}`);
  if (seats.length === 1 && t.powerStructure?.governingName !== seats[0].faction) say('seat: the ruler\'s name is not the marked power\'s', `${t.powerStructure?.governingName} / ${seats[0].faction}`);
  if (!t.powerStructure?.government) say('seat: no government named', '');
  const seated = site.seat.seatCandidatesOf(t);
  if (list(t.npcs).length >= NAMED_PEOPLE && !seated.length && !site.record.seatVacantOf(t)) say('seat: nobody holds it and it is not said to stand empty', `${t.tier}: ${t.powerStructure?.governingName}`);
  if (!(Number.isInteger(t.population) && t.population > 0)) say('population: no whole number of people', t.population);
  const range = site.constants.POPULATION_RANGES[t.tier]; if (range && t.population > 0 && (t.population < range.min || (t.population > range.max && t.tier !== 'metropolis')) && t.config?.settType !== 'custom') say('population: outside its size', `${t.tier}: ${t.population}`);
  if (t.population > 0 && list(t.npcs).length > t.population) say('population: more people named than live there', `${t.npcs.length} of ${t.population}`);
  const roster = new Set(list(t.institutions).map((i) => i?.name));
  for (const p of list(t.npcs)) if (p?.institution?.key && p.institution.kind === 'house' && !roster.has(p.institution.key)) say('people: a house that does not stand', `${p.role}: ${p.institution.key}`);
  const eco = t.economicState || {};
  for (const [what, values, nameOf] of /** @type {const} */ ([['an institution', list(t.institutions), (/** @type {any} */ i) => i?.name], ['a person', list(t.npcs), (/** @type {any} */ p) => p?.name], ['a power', powers, (/** @type {any} */ f) => f?.faction], ['an export', list(eco.primaryExports), bare], ['an import', list(eco.primaryImports), bare],
    ['a crisis', [t.stress].flat().filter(Boolean), (/** @type {any} */ c) => c?.type], ['a tie', list(t.relationships), (/** @type {any} */ r) => `${r?.from}>${r?.to}`], ['a quarrel', list(t.conflicts), (/** @type {any} */ c) => [...list(c?.parties)].sort().join('+')], ['a past event', list(t.history?.historicalEvents), (/** @type {any} */ e) => e?.name], ['a tension', list(t.history?.currentTensions), (/** @type {any} */ e) => e?.type]]))
    for (const n of twice(values, nameOf)) say(`twice: ${what}`, n);
  const sales = list(eco.primaryExports).map(bare); for (const g of sales) if (sales.some((x) => x !== g && x.startsWith(`${g} (`))) say('twice: an export beside its own longer name', g);
  const made = new Set(list(eco.localProduction).map(bare)); for (const g of new Set(list(eco.primaryImports).map(bare))) if (made.has(g)) say('trade: a good both brought in and made here', g);
  for (const p of list(t.npcs)) if (p.gender === 'male' && /\bthe madam\b/i.test(JSON.stringify(p.secret ?? ''))) say('people: a man is the madam in his own secret', p.role);
  { const lead = new Map(); for (const f of list(t.powerStructure?.factions)) { const first = String(f.desc ?? '').split(/(?<=[.!?])\s/)[0]; if (first.length < 30) continue; if (lead.has(first)) say('powers: two of them are described by one sentence', `${lead.get(first)} and ${f.faction}`); else lead.set(first, f.faction); } }
  const sold = new Set(sales); for (const g of list(eco.primaryImports)) if (sold.has(bare(g))) say('trade: a good both sold and bought', `${g}${forcedGood(t, bare(g)) ? ', forced' : ''}`);
  const off = t.config?.magicExists === false || t.config?.priorityMagic === 0;
  if (off) {
    for (const n of roster) if (isMagical(n)) say('magic off: an institution of magic stands', n);
    if (list(t.availableServices?.magic).length) say('magic off: a service of magic', t.availableServices.magic[0]?.name);
    if (Object.entries(t.defenseProfile?.traditions || {}).some(([, v]) => v === true)) say('magic off: a tradition of magic in the defence', JSON.stringify(t.defenseProfile.traditions));
  }
  const facts = site.answered.deskFactsOf(t);
  for (const [id, a, b] of exclusions()) if (holds(a, facts) === true && holds(b, facts) === true) say(`excluded together: ${id}`, `${a} and ${b}`);
  if (list(t.institutions).length === 0) say('empty: no institution at all', t.tier);
  if (list(t.npcs).length === 0) say('empty: nobody named', t.tier);
  if (powers.length === 0) say('empty: no power', t.tier);
  return out;
}

/** What was asked for on the Create page against what stands. @param {any} t @param {any} plan @param {any} asked @returns {Fault[]} */
export function askedFor(t, plan, asked) {
  /** @type {Fault[]} */ const out = [];
  const roster = new Set(list(t.institutions).map((i) => i?.name));
  const why = (/** @type {string} */ name) => { const at = list(t.simulationTrace).find((e) => String(e?.targetId ?? e?.target ?? '').toLowerCase().includes(name.toLowerCase().replace(/[^a-z0-9]+/g, '_')) && !['forced', 'required'].includes(e.result)); return at ? `${at.result}: ${short(at.causes?.[0]?.reason ?? at.reason ?? '')}` : 'no reason in the trace'; };
  for (const o of asked.institutions.force) if (!roster.has(o.name)) out.push([`asked: a forced institution does not stand (${why(o.name) === 'no reason in the trace' ? 'no reason said' : 'a reason said'})`, `${o.name}: ${why(o.name)}`]);
  for (const o of asked.institutions.exclude) if (roster.has(o.name)) out.push([`asked: an excluded institution stands${o.required ? ' (a core one)' : ''}`, o.name]);
  const eco = t.economicState || {}; const sold = list(eco.primaryExports).map((g) => String(g).toLowerCase());
  for (const o of asked.goods.force) if (!asked.goods.exclude.some((/** @type {any} */ x) => x.name === o.name) && !sold.some((g) => g.includes(o.name.toLowerCase()))) out.push(['asked: a forced good is not sold', o.name]);
  for (const o of asked.goods.exclude) if (sold.some((g) => bare(g) === o.name.toLowerCase())) out.push(['asked: an excluded good is sold', o.name]);
  const offered = new Set(Object.values(t.availableServices || {}).flatMap((rows) => list(rows).map((r) => r?.name)));
  for (const o of asked.services.force) if (!asked.services.exclude.some((/** @type {any} */ x) => x.key === o.key) && o.houses?.some((/** @type {string} */ h) => roster.has(h)) && !offered.has(o.name)) out.push(['asked: a forced service of a house that stands is not offered', `${o.house}: ${o.name}`]);
  for (const o of asked.services.exclude) if (Object.values(t.availableServices || {}).some((rows) => list(rows).some((r) => r?.name === o.name && o.houses?.includes(r?.institution)))) out.push(['asked: an excluded service is offered', `${o.house}: ${o.name}`]);
  const stands = new Set([t.stress].flat().filter(Boolean).map((c) => c.type));
  for (const c of list(plan.crises)) if (!stands.has(c)) out.push([`asked: a chosen crisis does not stand (${c})`, `${plan.crisis}: stands ${[...stands].join(', ') || 'none'}`]);
  if (plan.crisis === 'none' && stands.size) out.push(['asked: no crisis was asked for, and one stands', [...stands].join(', ')]);
  const c = t.config || {};
  for (const [name, want, got] of /** @type {const} */ ([['the size', site.constants.POPULATION_RANGES[plan.size] ? plan.size : undefined, t.tier], ['the head count', plan.population, t.population], ['the trade route', plan.route && plan.route !== 'random_trade' ? plan.route : undefined, c.tradeRouteAccess], ['the culture', plan.culture && plan.culture !== 'random_culture' ? plan.culture : undefined, c.culture],
    ['the monster threat', plan.threat && plan.threat !== 'random_threat' ? plan.threat : undefined, c.monsterThreat], ['the name', plan.typed, t.name], ['the terrain', plan.terrain && plan.terrain !== 'auto' ? plan.terrain : undefined, c.terrainType], ['the age', plan.years, t.history?.age]])) if (want !== undefined && want !== got) out.push([`asked: ${name} is not what was chosen`, `${want} / ${got}`]);
  return out;
}

// ── A CHANGE ──
/** Marks the site keeps beside a thing that was changed by hand: no page prints them. */
const KEPT_MARKS = new Set(['_authored', '_userEdits', '_source']);
/** What the delta's words for the whole government stand for on the record. */
const OF_THE_SEAT = new Set(['governingName', 'seat', 'government', 'recentConflict']);
/** Every difference no line of the delta covers. A line that names a whole part covers what lies in it. @param {any} before @param {any} after @param {any[]} delta @param {any} change @returns {Fault[]} */
export function beyondTheDelta(before, after, delta, change) {
  const lines = list(delta); const kind = change.kind;
  const part = (/** @type {string} */ name) => lines.some((l) => l.thing.kind === 'part' && l.thing.name === name && l.field === undefined && l.op === 'change');
  const said = lines.some((l) => l.thing.name === 'powerStructure' && ['ruler', 'government'].includes(l.field));
  const renamed = new Map(list(change.renames)); const names = new Set([...renamed.keys(), ...renamed.values()]);
  const word = { person: 'id', tie: 'id', export: 'label', import: 'label', crisis: 'type' };
  return /** @type {Fault[]} */ (differences(before, after).filter((d) => {
    const key = /** @type {any} */ (word)[d.thing.kind] ?? 'name'; const top = d.at.split(/[.[ ]/)[0];
    if (KEPT_MARKS.has(d.field)) return false;
    if (d.field === 'powerLabel') return false; // the word for a share, which follows the share
    if (part(top) || part(d.at.replace(/\[.*$/, '')) || part(d.thing.name)) return false;
    if (d.thing.kind === 'part' && d.field === undefined && lines.some((l) => l.thing.kind === 'part' && l.thing.name === d.thing.name)) return false;
    if (said && (OF_THE_SEAT.has(d.field) || (d.thing.kind === 'power' && ['isGoverning', 'crisisNote', 'legitimacyCrisis'].includes(d.field)))) return false;
    if (d.thing.kind === 'power' && names.has(d.thing.name)) return false;
    return !lines.some((l) => l.thing.kind === d.thing.kind && l.thing[key] === d.thing[key] && (l.op === d.op ? l.op !== 'change' || l.field === undefined || l.field === d.field : false));
  }).map((d) => [`delta: ${kind} moves what it does not list, ${d.op} ${plainPath(d.at)}`, d.at]));
}
const THINGS = /** @type {any} */ ({ institution: (/** @type {any} */ t, /** @type {string} */ n) => list(t.institutions).some((i) => i?.name === n), export: (/** @type {any} */ t, /** @type {string} */ n) => list(t.economicState?.primaryExports).some((g) => bare(g) === bare(n)), import: (/** @type {any} */ t, /** @type {string} */ n) => list(t.economicState?.primaryImports).some((g) => bare(g) === bare(n)), crisis: (/** @type {any} */ t, /** @type {string} */ n) => [t.stress].flat().some((c) => c?.type === n) });
/** Whether a change did what it was asked. @param {any} change @param {any} before @param {any} after @param {any[]} left @returns {Fault[]} */
export function didAsAsked(change, before, after, left) {
  /** @type {Fault[]} */ const out = [];
  const not = (/** @type {any} */ words) => out.push([`change: ${change.kind} did not do what it was asked`, short(words)]);
  const [, act, thing] = /^(add|remove)-(institution|export|import|crisis)$/.exec(change.kind) || [];
  const name = change.name ?? change.label ?? change.type;
  // a good beyond what the page lists is said so in what the change leaves for the maker
  if (act && THINGS[thing](after, name) !== (act === 'add') && !(act === 'add' && list(left).some((l) => ['beyond_cap', 'folded_under'].includes(l.cause)))) not(name);
  if (act === 'remove') {
    const word = thing === 'crisis' ? String([before.stress].flat().find((c) => c?.type === name)?.label ?? name) : name;
    const still = thing === 'institution' ? site.live.namesStanding(after, word).parts.filter((/** @type {string} */ p) => p !== 'availableServices') : [];
    const told = new Set(list(left).map((l) => String(l.where ?? '').split(/[.[]/)[0] || l.thing?.name));
    for (const p of still) if (!told.has(p)) out.push([`gone: ${change.kind}, still named in ${p} and not said so`, word]);
  }
  if (change.kind === 'remove-person') {
    if (list(after.npcs).some((p) => p.id === change.id)) not(change.id);
    const who = list(before.npcs).find((p) => p.id === change.id)?.name;
    if (JSON.stringify(after.relationships ?? []).includes(`"${change.id}"`)) out.push(['gone: remove-person, a tie still points at them', change.id]);
    const told = new Set(list(left).map((l) => String(l.where ?? '').split(/[.[]/)[0] || l.thing?.name));
    if (who) for (const p of site.live.namesStanding(after, who).parts) if (!told.has(p) && !list(after.npcs).some((n) => n.name === who)) out.push([`gone: remove-person, still named in ${p} and not said so`, who]);
  }
  if (change.kind === 'add-person' && list(after.npcs).length !== list(before.npcs).length + 1) not(change.role);
  if (change.kind === 'choose-ruler' && site.record.seatPowerOf(after) !== change.power) not(`${change.power} / ${site.record.seatPowerOf(after)}`);
  if (change.kind === 'choose-government' && site.record.governmentNameOf(after) !== change.name && !list(site.governments.governmentChoicesOf(after)).some((r) => r.on && r.id === change.name)) not(`${change.name} / ${site.record.governmentNameOf(after)}`);
  if (change.kind === 'rename-government' && site.record.governmentNameOf(after) !== change.to) not(`${change.to} / ${site.record.governmentNameOf(after)}`);
  if (change.kind === 'rename-powers') for (const [, to] of change.renames) if (!list(after.powerStructure?.factions).some((f) => f.faction === to)) not(to);
  if (change.kind === 'set-backs') { const now = site.backs.houseBackPointsOf(after, change.house); const want = new Map(change.split); const got = new Map(list(now?.listed).map((n, i) => [n, now.split[i]])); for (const [n, v] of want) if ((got.get(n) ?? 0) !== v) { not(`${change.house}: ${n} ${v} / ${got.get(n) ?? 0}${got.has(n) || !list(before.powerStructure?.factions).some((f) => f.faction === n) ? '' : ', a power is gone'}`); break; } }
  for (const [kind, rows] of /** @type {const} */ ([['remove-event', after.history?.historicalEvents], ['remove-tension', after.history?.currentTensions], ['remove-tie', after.relationships], ['remove-quarrel', after.conflicts]])) if (change.kind === kind) { const was = { 'remove-event': before.history?.historicalEvents, 'remove-tension': before.history?.currentTensions, 'remove-tie': before.relationships, 'remove-quarrel': before.conflicts }[kind]; if (list(rows).length !== list(was).length - 1) not(change.id); }
  if (change.kind === 'set-person-attribute' && change.attribute === 'name' && change.value && !list(after.npcs).some((p) => p.id === change.id && String(p.name).includes(change.value))) not(change.value);
  return out;
}
/** The two records as the save holds them. @param {any} a @param {any} b */
export const sameRecord = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const sorted = (/** @type {any} */ v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined && k !== 'publicProse').map((k) => [k, sorted(v[k])])) : v);
/** The places where two records differ. @param {any} a @param {any} b @param {string} [at] @returns {string[]} */
export function whereApart(a, b, at = '') {
  if (a === b) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => k !== 'publicProse').flatMap((k) => whereApart(a[k], b[k], `${at}.${k}`)).slice(0, 12);
  return a === undefined && b === undefined ? [] : [at];
}

/**
 * What a maker gave or took away stands through every later change. `held` is kept from change to change: the row's own memory of them.
 * @param {Map<string, any>} held @param {any} change the change just made @param {any} t the settlement after it @returns {Fault[]}
 */
export function stillKept(held, change, t) {
  /** @type {Fault[]} */ const out = [];
  const powers = new Set(list(t.powerStructure?.factions).map((f) => f.faction)); const [, act, thing] = /^(add|remove)-(institution|export|import|crisis)$/.exec(change.kind) || []; const name = change.name ?? change.label ?? change.type;
  for (const [key, was] of held) {
    const lost = was.kind === 'power' ? !powers.has(was.name) && powers.has(was.from) : was.kind === 'government' ? site.record.governmentNameOf(t) !== was.name : THINGS[was.kind](t, was.name) !== was.stands;
    if (!lost) continue;
    held.delete(key);
    if (was.kind === 'government' && ['choose-ruler', 'choose-government', 'rename-government'].includes(change.kind)) continue; // another government, another name
    if (was.kind === 'power' && change.kind === 'rename-powers') continue;
    if (act && was.kind === thing && was.name === name) continue;
    out.push([`kept: ${was.kind === 'power' ? 'the name a maker gave a power' : was.kind === 'government' ? 'the name a maker gave the government' : was.stands ? `${was.kind} added by the maker` : `${was.kind} removed by the maker`} ${was.stands === false ? 'is back' : 'is gone'} after ${change.kind}`, was.name]);
  }
  if (act && THINGS[thing](t, name) === (act === 'add')) held.set(`${thing}:${name}`, { kind: thing, name, stands: act === 'add' });
  if (change.kind === 'rename-powers') for (const [from, to] of change.renames) held.set(`power:${to}`, { kind: 'power', from, name: to });
  if (change.kind === 'rename-government') held.set('government', { kind: 'government', name: change.to });
  return out;
}

/** What the chair has ruled no fault: counted apart, under "let be", so that a kind which grows is still seen. */
const LET_BE = /** @type {Array<[RegExp, string]>} */ ([
  [/^trade: a good both brought in/, 'a place may need more than it makes'],
  [/^population: more people named/, 'a tiny place'], [/^graph: Conflict references a missing power/, 'a conflict keeps the power by its name'],
  [/^asked: a forced institution does not stand|Explicitly required institution is absent/, 'the page says beforehand what it can'],
]);
/** A step a maker made by hand may bring what the forge would not. The powers and the seat are the forge's own answer to it and stay judged. */
const BY_HAND = /world_law_magic|content_boundaries|receipt: structural|receipt: resource_truth, A (chain|trade list)|^magic off: an institution/;
/** @param {string} kind @param {string} words @param {string} step @returns {string} the kind, or the kind as one let be */
export function asRuled(kind, words, step) {
  const why = LET_BE.find(([at]) => at.test(kind))?.[1] ?? (/more than one face/.test(kind) && /add-person$/.test(step) ? 'a second person of a house is offered on purpose' : /^trade: a good both sold/.test(kind) && (/, forced$/.test(words) || /add-(import|export)$/.test(step)) ? 'the maker forced the good' : /whose row refuses/.test(kind) && /crossroads/.test(words) ? 'a crossroads on a road' : /^change \d/.test(step) && BY_HAND.test(kind) && !/powerStructure\.factions/.test(kind) ? 'by the maker\'s own hand' : /^change: set-backs did not/.test(kind) && !/a power is gone/.test(words) ? 'a slider may change which power leads its kind' : '');
  return why ? `let be (${why}): ${kind}` : kind;
}
