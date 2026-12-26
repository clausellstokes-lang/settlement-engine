/**
 * factLayers.shared.mjs — the layer walker's instruments, written once (W2-A-LEAVES, 2026-11-12). Read by
 * tests/lint/factLayers.walker.test.js and by its door, scripts/fact-layers-door.mjs; a helper, never a suite.
 *
 * Three arms, each a pure reading of the tree (nothing written):
 *   LEAVES   each leaf of `src/domain/facts/factLayers.js :: LEAVES` is called on a proxied record of the grid,
 *            and the strata it TOUCHES are read off the proxy (the layer map's read-tracer, `facts.mjs`).
 *   POOLS    each pool of the state-prose corpus: what its lines declare (marks, brace groups, the pool's own
 *            `declares`) and what they name (the presumed-things walker's own `thingsNamedIn`), each at its
 *            fact's layer, against the pool's layer in `factLayers.poolTable.json`.
 *   READERS  the defence-reader walker generalised to every homed fact: a line outside a fact's home that
 *            answers the fact again by a name test (`includes`, `test`, `some`, … with a literal holding one of
 *            the fact's house words), or by a roster helper called with a house word (`hasInst…('…')`).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeOf, resolveNameConstants } from './defenceFactReaders.shared.mjs';
import { INSTITUTION_KINDS } from '../../src/domain/facts/institutions.js';
import { FACT_DIMENSIONS } from '../../src/domain/facts/factVocabulary.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'src');
export const REGISTER_REL = 'tests/lint/factLayers.register.json';
export const POOL_TABLE_REL = 'tests/lint/factLayers.poolTable.json';

// ── THE GRID ─────────────────────────────────────────────────────────────────────────────────────
/** Six sizes, calm and each under one crisis; fixed, so the trace is the same on every run. The third word is the birth's number, where it is not its place. */
export const GRID = Object.freeze([
  ['thorp', null], ['hamlet', null], ['village', null], ['town', null], ['city', null], ['metropolis', null],
  ['thorp', 'famine'], ['hamlet', 'under_siege'], ['village', 'wartime'], ['town', 'occupied'], ['city', 'plague_onset'], ['metropolis', 'insurgency'],
  ['village', 'monster_pressure'], ['town', 'succession_void'], ['city', 'mass_migration'], ['town', 'infiltrated'],
  // RE-KEYED 2026-12-25: 16 -> 17 births: no birth above has its ironwork whole under a war any more, so none read what the war takes (`tradeAtWork.js :: warTakesIron`); 22 is the lowest town that does
  ['town', 'wartime', 22],
]);

/** The grid's births: `[seed, record]`, born as the census births them. */
export async function gridBirths() {
  const { generateSettlementPipeline } = await import(join(SRC, 'generators/generateSettlementPipeline.js'));
  const { birthConfig, loadGenerationLawPayloads } = await import(join(SRC, 'domain/density/densityCreateBoundary.js'));
  const { DEFAULT_CONFIG } = await import(join(SRC, 'store/configSlice.js'));
  await loadGenerationLawPayloads();
  const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
  return GRID.map(([size, crisis, number], place) => {
    const i = number ?? place;
    const seed = `layer-grid-${size}-${crisis || 'calm'}-${i}`;
    const cfg = birthConfig({ ...DEFAULT_CONFIG, ...dials, settType: size, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) });
    return /** @type {[string, Record<string, unknown>]} */ ([seed, generateSettlementPipeline(cfg, null, { seed, customContent: {} })]);
  });
}

// ── THE LEAF ARM ─────────────────────────────────────────────────────────────────────────────────
const ARRAY_OWN = new Set(['length']);
/**
 * A deep read-tracing view of a record: every own data property read is recorded as a dotted path (array
 * indices dropped). The record is cloned first, so no frozen part trips a proxy invariant.
 * @param {object} record @param {Set<string>} paths
 */
export function traced(record, paths) {
  const clone = structuredClone(record);
  /** @param {any} target @param {string} at */
  const wrap = (target, at) => new Proxy(target, {
    get(t, prop, receiver) {
      const value = Reflect.get(t, prop, receiver);
      if (typeof prop !== 'string' || !Object.prototype.hasOwnProperty.call(t, prop)) return value;
      if (Array.isArray(t) && (ARRAY_OWN.has(prop) || /^\d+$/.test(prop))) {
        if (at) paths.add(at);
        return value && typeof value === 'object' ? wrap(value, at) : value;
      }
      const path = at ? `${at}.${prop}` : prop;
      paths.add(path);
      return value && typeof value === 'object' ? wrap(value, path) : value;
    },
  });
  return wrap(clone, '');
}

/** Force a lazy answer: call `has` for every crisis word, read every key, stringify. @param {unknown} v */
function exhaust(v) {
  if (v && typeof v === 'object' && typeof (/** @type {any} */ (v)).has === 'function') {
    for (const w of ['famine', 'under_siege', 'occupied', 'wartime', 'threat', 'hunger', 'succession', 'unrest', 'plague_onset', 'mass_migration']) /** @type {any} */ (v).has(w);
  }
  try { JSON.stringify(v); } catch { /* a cycle: the reads are already made */ }
}

/**
 * The keys the vocabulary declares for a keyed home (every dimension whose `home` is the getter), in declaration order:
 * the probe's arguments, derived from `factVocabulary.js :: FACT_DIMENSIONS`, never a typed list (CLOSE-SWEEP S4 item 2).
 * @param {string} getter @returns {string[]}
 */
export const vocabularyKeysOf = (getter) => [...new Set(Object.values(FACT_DIMENSIONS)
  .filter((d) => d.home === getter).flatMap((d) => (Array.isArray(d.keys) ? d.keys : [])))];

/**
 * The strata one leaf touches on one record.
 * @param {Readonly<import('../../src/domain/facts/factLayers.js').LeafRow>} row
 * @param {Record<string, any>} record
 * @param {Record<string, any>} modules module path → its namespace (loaded by the caller)
 * @param {(path: string) => string|undefined} stratumOf
 * @returns {Set<string>} stratum keys, and `UNPLACED:<path>` for a path no stratum places
 */
export function leafTouches(row, record, modules, stratumOf) {
  /** @type {Set<string>} */ const paths = new Set();
  const view = traced(record, paths);
  if (row.stored) {
    let v = /** @type {any} */ (view);
    for (const part of row.exported.split('.')) v = v?.[part];
    exhaust(v);
  } else if (row.call === 'factsGetter' || row.call === 'factsCall') {
    const facts = modules['domain/facts/factsOf.js'].factsOf(view);
    const getter = row.exported.replace(/^factsOf\./, '');
    if (row.call === 'factsGetter') exhaust(facts[getter]);
    // CLOSE-SWEEP S4 item 3: every institution key the vocabulary declares (14), derived (the typed ten missed four)
    else if (getter === 'hasInstitution') for (const kind of vocabularyKeysOf('hasInstitution')) facts.hasInstitution(kind);
    else if (getter === 'hasOtherNpc') facts.hasOtherNpc(Array.isArray(record.npcs) ? record.npcs[0] : 0);
    else if (getter === 'sharesPower') facts.sharesPower(Array.isArray(record.npcs) ? record.npcs.slice(0, 2) : []); // R2-CODE-A-14 (s1): a pair of the roster
    else if (getter === 'sharesPlace' || getter === 'loneTie') facts[getter](Array.isArray(record.npcs) ? record.npcs.slice(0, 2) : []); // BAR4-PEOPLE (11:07): a pair of the roster
    // CLOSE-SWEEP S4 item 2 (the chair, 2026-11-18): a key never probed is a read never seen. A keyed home is probed with EVERY
    // key the vocabulary declares for it (`vocabularyKeysOf`, derived), and the pair home with every pair of the roster.
    else if (getter === 'tradeAtWork' || getter === 'tradeAtAStand' || getter === 'goodExported' || getter === 'crisisBody') for (const key of vocabularyKeysOf(getter)) facts[getter](key); // BIRTH-1 D7 (G18): `crisis body: <kind>`, every kind it declares
    else if (getter === 'seatHeld') {
      const roster = Array.isArray(record.npcs) ? record.npcs : [];
      for (let i = 0; i < roster.length; i++) for (let j = i + 1; j < roster.length; j++) facts.seatHeld([roster[i], roster[j]]);
    } else throw new Error(`leafTouches: the factsCall getter '${getter}' has no call here, so the walker would never see it read`);
  } else if (row.call === 'perChain' || row.call === 'perHouse') {
    // the chain a leaf reads is read through the view; the house NAMES a card asks about are the walker's own
    // argument, taken from the raw record, so asking costs the leaf no read of the economy
    const chains = row.call === 'perChain' ? /** @type {any} */ (view).economicState?.activeChains : record.economicState?.activeChains;
    for (const chain of Array.isArray(chains) ? chains : []) {
      if (row.call === 'perChain') exhaust(modules[row.module][row.exported](chain, view));
      else for (const house of chain?.processingInstitutions || []) exhaust(modules[row.module][row.exported](view, house));
    }
  } else if (row.call === 'crimeLists') {
    exhaust(modules[row.module][row.exported]({ seats: /** @type {any} */ (view).powerStructure?.factions, estate: /** @type {any} */ (view).institutions }));
  } else {
    exhaust(modules[row.module][row.exported](view));
  }
  // a parent read on the way to a child is not a read of the parent: keep the deepest paths only
  const deepest = [...paths].filter((p) => ![...paths].some((q) => q.startsWith(`${p}.`)));
  /** @type {Set<string>} */ const out = new Set();
  for (const p of deepest) out.add(stratumOf(p) ?? `UNPLACED:${p.split('.')[0]}`);
  return out;
}

/**
 * The verdicts on one leaf's touches: an UNDECLARED touch (the table is wrong), an UNREAD declaration (the
 * table claims a read the trace never sees), an UNPLACED path, and a VIOLATION (a touched stratum at or
 * above the leaf's layer; a stored leaf may read its own stratum).
 * @param {{ layer: number, reads: ReadonlyArray<string>, stored?: boolean }} row
 * @param {Iterable<string>} touches
 * @param {Readonly<Record<string, number>>} strata
 */
export function verdictOf(row, touches, strata) {
  const list = [...new Set(touches)].sort();
  const declared = new Set(row.reads);
  const placed = list.filter((t) => !t.startsWith('UNPLACED:'));
  return {
    touches: placed,
    undeclared: placed.filter((t) => !declared.has(t)),
    unread: [...declared].filter((t) => !placed.includes(t)).sort(),
    unplaced: list.filter((t) => t.startsWith('UNPLACED:')),
    violations: placed.filter((t) => (row.stored ? strata[t] > row.layer : strata[t] >= row.layer)),
  };
}

/**
 * Every leaf's touches over the grid, and the verdicts: an UNDECLARED touch (the table is wrong), an
 * UNPLACED path (a stored field no stratum places), and a VIOLATION (a touched stratum at or above the
 * leaf's layer; a stored leaf may read its own stratum).
 * @param {Array<[string, Record<string, any>]>} births
 */
export async function leafArm(births) {
  const table = await import(join(SRC, 'domain/facts/factLayers.js'));
  /** @type {Record<string, any>} */ const modules = {};
  for (const row of Object.values(table.LEAVES)) {
    if (!row.stored && !modules[row.module]) modules[row.module] = await import(join(SRC, row.module));
  }
  if (!modules['domain/facts/factsOf.js']) modules['domain/facts/factsOf.js'] = await import(join(SRC, 'domain/facts/factsOf.js'));
  /** @type {Record<string, ReturnType<typeof verdictOf>>} */
  const out = {};
  for (const [id, row] of Object.entries(table.LEAVES)) {
    /** @type {Set<string>} */ const touches = new Set();
    for (const [, record] of births) for (const t of leafTouches(row, record, modules, table.stratumOf)) touches.add(t);
    out[id] = verdictOf(row, touches, table.STRATA);
  }
  return out;
}

// ── THE POOL ARM ─────────────────────────────────────────────────────────────────────────────────
export const CORPUS_LEAVES = Object.freeze(['economy', 'defense', 'general', 'power', 'stressors', 'warFaith']);

/** Every pool of the corpus: `{ id, variants, meta }`. */
export async function corpusPools() {
  /** @type {Array<{ id: string, variants: Array<Record<string, any>>, meta: Record<string, any> }>} */
  const out = [];
  for (const name of CORPUS_LEAVES) {
    const mod = await import(join(SRC, `data/dossierStateProse/${name}.generated.js`));
    const corpus = Object.values(mod).find((v) => v && typeof v === 'object' && !Array.isArray(v));
    for (const [blockId, block] of Object.entries(/** @type {Record<string, any>} */ (corpus))) {
      for (const [poolKey, variants] of Object.entries(block?.pools || {})) {
        if (Array.isArray(variants)) out.push({ id: `${blockId}::${poolKey}`, variants, meta: (block.poolMeta || {})[poolKey] || {} });
      }
    }
  }
  return out;
}

/**
 * Each pool's reads at a layer at or above its own: the declared atoms (a variant's marks and fact
 * declaration, the pool's `declares`) and the registered things its lines name, each at its fact's layer
 * (a thing at the lowest layer of its atoms, as the layer map's `guardCount.mjs` reads it).
 * @param {Array<{ id: string, variants: Array<Record<string, any>>, meta: Record<string, any> }>} pools
 * @param {Record<string, { layer: number|'W', src: string }>} poolTable
 */
export async function poolArm(pools, poolTable) {
  const { FACT_DIMENSIONS, atomsOf, declarationOfMarks, parseAtom } = await import(join(SRC, 'domain/facts/factVocabulary.js'));
  const { variantFactDeclaration } = await import(join(SRC, 'domain/display/stateProse/stateProseKernel.js'));
  const { LEAVES } = await import(join(SRC, 'domain/facts/factLayers.js'));
  const { THINGS, thingsNamedIn } = await import('./presumedThings.shared.mjs');
  /** @param {string} written */
  const atomLayer = (written) => {
    const a = parseAtom(written.replace(/^no\s+/, ''));
    if (!a) return undefined;
    const dimension = FACT_DIMENSIONS[a.dimension];
    return dimension ? LEAVES[dimension.home]?.layer : undefined;
  };
  /** @type {Record<string, number|undefined>} */
  const thingLayer = Object.fromEntries(Object.entries(THINGS).map(([k, v]) => {
    const ls = v.atoms.map(atomLayer).filter((/** @type {unknown} */ l) => typeof l === 'number');
    return [k, ls.length ? Math.min(...ls) : undefined];
  }));
  /** @type {Record<string, string[]>} */ const violations = {};
  /** @type {string[]} */ const unplaced = [];
  /** @type {string[]} */ const unlayered = [];
  for (const pool of pools) {
    const row = poolTable[pool.id];
    if (!row) { unplaced.push(pool.id); continue; }
    if (row.layer === 'W') continue;
    /** @type {Set<string>} */ const found = new Set();
    for (const v of pool.variants) {
      const atoms = [...atomsOf(variantFactDeclaration(v)), ...atomsOf(declarationOfMarks(v.marks || [])), ...(pool.meta.declares || [])];
      for (const a of atoms) {
        const l = atomLayer(a);
        if (l === undefined) { if (parseAtom(a.replace(/^no\s+/, ''))) unlayered.push(`${pool.id} :: ${a}`); continue; }
        if (l >= row.layer) found.add(`declares ${a.replace(/^no\s+/, '')} (layer ${l})`);
      }
      for (const thing of thingsNamedIn(String(v.text ?? ''))) {
        const l = thingLayer[thing];
        if (typeof l === 'number' && l >= row.layer) found.add(`names ${thing} (layer ${l})`);
      }
    }
    if (found.size) violations[pool.id] = [...found].sort();
  }
  return { violations, unplaced, unlayered: [...new Set(unlayered)] };
}

// ── THE KEY-READ ARM (W2-A-LEAVES-2, REVIEW-W2A F5) ───────────────────────────────────────────────────
/**
 * The pool arm sees only what a pool's LINES declare; a pool is also drawn by its KEY, and a key that reads a fact
 * at or above the pool's layer is the same fault (`DS-POW-6`'s capture lens sat at layer 3 and `DS-DEF-4`'s at 4,
 * both keyed on the capture climate, a layer-4 stratum). Each row names a key site in source — the call that hands
 * the stored field to the key function — and the pools that key draws; the arm reds a site that is gone (the
 * declaration has rotted) and a pool whose key reads at or above its layer. The crime desk's struck lines
 * (`crimeLineDisqualifiers.js`) are read the same way: a pool whose lines a declared fact strikes reads that
 * fact's leaf.
 */
export const KEY_SITES = Object.freeze([
  Object.freeze({
    file: 'src/domain/display/stateProse/powerStateProse.js', site: /capturePoolKey\(power\.criminalCaptureState\b/, reads: ['powerStructure.criminalCaptureState'],
    pools: ['DS-POW-6::capture pressure ADVANCING (weak security, poor prosperity)', 'DS-POW-6::capture pressure RECOVERING (strong security, prosperity)',
      'DS-POW-6::capture reached an AGENT of a faction', 'DS-POW-6::capture reached a LEADER'],
  }),
  Object.freeze({
    file: 'src/domain/display/stateProse/defenseStateProse.js', site: /criminalCapturePoolKey\(power\.criminalCaptureState\b/, reads: ['powerStructure.criminalCaptureState'],
    pools: ['DS-DEF-4::capture none', 'DS-DEF-4::capture adversarial', 'DS-DEF-4::capture equilibrium', 'DS-DEF-4::capture corrupted', 'DS-DEF-4::capture capture'],
  }),
]);
/** The leaf each crime-line fact is read from. */
const CRIME_FACT_LEAF = Object.freeze({ 'one head': 'crime' /* SLIPS (2026-12-25): the structure's key and the powers' seats */, 'no official in pay': 'officialsInPay', 'an official in pay': 'officialsInPay', 'an official who sells': 'officialsInPay' /* BAR3-LABELS-2 item 5: officialsInPay.js :: corruptOfficialsOf */, 'no agent in the hall': 'captureClimate' });

/**
 * @param {Record<string, { layer: number|'W', src: string }>} poolTable
 * @param {ReadonlyArray<{ file: string, site: RegExp, reads: string[], pools: string[] }>} [sites]
 * @returns {Promise<{ violations: Record<string, string[]>, rotted: string[] }>}
 */
export async function keyReadArm(poolTable, sites = KEY_SITES) {
  const { STRATA, LEAVES } = await import(join(SRC, 'domain/facts/factLayers.js'));
  const { CRIME_LINE_DISQUALIFIERS } = await import(join(SRC, 'domain/display/stateProse/crimeLineDisqualifiers.js'));
  /** @type {Record<string, Set<string>>} */ const found = {};
  /** @type {string[]} */ const rotted = [];
  /** @param {string} id @param {string} what @param {number} layer */
  const check = (id, what, layer) => {
    const row = poolTable[id];
    if (row && row.layer !== 'W' && layer >= row.layer) (found[id] ||= new Set()).add(`${what} (layer ${layer})`);
  };
  for (const k of sites) {
    if (!k.site.test(readFileSync(join(ROOT, k.file), 'utf8'))) { rotted.push(`${k.file} ${k.site}`); continue; }
    for (const id of k.pools) for (const r of k.reads) check(id, `key reads ${r}`, STRATA[r]);
  }
  for (const [id, byVid] of Object.entries(CRIME_LINE_DISQUALIFIERS)) {
    for (const d of Object.values(/** @type {Record<string, { falseWhere: string }>} */ (byVid))) {
      const leaf = CRIME_FACT_LEAF[/** @type {keyof typeof CRIME_FACT_LEAF} */ (d.falseWhere)];
      check(id, `lines struck by ${leaf}`, LEAVES[leaf].layer);
    }
  }
  return { violations: Object.fromEntries(Object.entries(found).map(([k, v]) => [k, [...v].sort()])), rotted };
}

// ── THE READER ARM (the defence-reader walker, generalised) ──────────────────────────────────────
/**
 * Each homed fact's house words, and the home(s) where a name test of them is the fact's own reading.
 * The defence words (walls, garrison, militia, watch, mercenary, court, gate) are the defence-reader
 * walker's and are not counted twice here.
 */
export const FAMILIES = Object.freeze({
  market: { words: String.raw`\bmarket(?:place|s)?\b|\bbazaar|\bfair\b`, homes: ['src/domain/facts/market.js'] },
  faith: { words: String.raw`\bchurch|\btemple|\bshrine|\bchapel|\bcathedral|\babbey|\bmonaster|\bfriary|\bpriory`, homes: ['src/domain/facts/institutions.js', 'src/domain/dossier/faithReading.js'] },
  docks: { words: String.raw`\bdocks?\b|\bwharf|\bharbou?r|\bpier\b|\bquay|\bshipyard|\bport\b`, homes: ['src/domain/facts/institutions.js', 'src/domain/facts/water.js'] },
  mill: { words: String.raw`\bmill\b|\bmills\b|\bwatermill|\bwindmill`, homes: ['src/domain/facts/institutions.js'] },
  smith: { words: String.raw`\bsmith|\bforge|\bfoundr|\bsmelt`, homes: ['src/domain/facts/institutions.js'] },
  tavern: { words: String.raw`\btavern|\binn\b|\balehouse`, homes: ['src/domain/facts/institutions.js'] },
  granary: { words: String.raw`\bgranar`, homes: ['src/domain/facts/institutions.js', 'src/domain/facts/storesMonths.js'] },
  bank: { words: String.raw`\bbank\b|\bbanking|\bmoneylend|\bexchequer`, homes: ['src/domain/facts/institutions.js'] },
  healer: { words: String.raw`\bhealer|\bhospital|\binfirmar|\bphysician|\bapothecar`, homes: ['src/domain/facts/institutions.js', 'src/domain/defense/defenseFacts.js'] },
  guild: { words: String.raw`(?<!thieves['’]? )\bguild(?:hall|s)?\b`, homes: ['src/domain/facts/guild.js'] },
  // TAIL-TIES-10 (the chair's ruling T29 (2)): the crime fact's leaf is a home. It follows the tree's own register,
  // `src/domain/facts/factLayers.js :: LEAVES`, whose crime row names `domain/facts/criminalStructureKey.js`.
  crime: { words: String.raw`\bthie(?:f|ves)|\bgang|\bcriminal|\bsmuggl|\bsyndicate|\bracket|\bunderworld|\bfence\b`, homes: ['src/domain/crimeSignal.js', 'src/domain/corruption.js', 'src/domain/facts/criminalStructureKey.js'] },
  magic: { words: String.raw`\bwizard|\bmage\b|\bmages\b|\bsorcer|\barcane|\balchemi|\bwitch|\bmagic`, homes: ['src/domain/magicReliance.js', 'src/domain/facts/magic.js'] },
  quarryMine: { words: String.raw`\bquarr|\bmine\b|\bmines\b|\bmining`, homes: ['src/domain/facts/institutions.js'] },
});

const CALL = /\b(?:includes|test|hasAny|hasInst\w*|some|match|find|filter|startsWith|indexOf|endsWith)\s*\(/;
/** @param {string} words */
const literalOf = (words) => new RegExp(String.raw`'[^'\n]*(?:${words})[^'\n]*'|"[^"\n]*(?:${words})[^"\n]*"|\x60[^\x60\n]*(?:${words})[^\x60\n]*\x60|/[^/\n]*(?:${words})[^/\n]*/[gimsuy]*`, 'i');
/** @type {Record<string, RegExp>} */
const LITERALS = Object.fromEntries(Object.entries(FAMILIES).map(([k, v]) => [k, literalOf(v.words)]));

/** Does this code line answer the family's fact by a name test? @param {string} family @param {string} line */
export const readsFamily = (family, line) => CALL.test(line) && LITERALS[family].test(line);

/**
 * A CALL OF THE HOME'S OWN READER is the home's reading, not a second derivation (W2-A-LEAVES-2, REVIEW-W2A F6):
 * `hasInstitution(record, 'temple')` or `facts.hasInstitution('tavern')` with ONE quoted kind of the institutions
 * home (`facts/institutions.js :: INSTITUTION_KINDS`) asks the home. Such a call is struck from the line before
 * the name test is read; a private helper over a list of words (`hasInstitution(['mill', 'farm'])`) is not a call
 * of the home and still counts.
 */
const HOME_CALL = new RegExp(String.raw`\b(?:\w+\.)?hasInstitution\(\s*(?:\w+\s*,\s*)?'(?:${INSTITUTION_KINDS.join('|')})'\s*\)`, 'g');
/** The line as the name test reads it: calls of the home's own reader struck. @param {string} line */
export const outsideHomeCalls = (line) => line.replace(HOME_CALL, '');

/**
 * The roots and exclusions: the data tables, generated files and EACH FAMILY'S OWN HOMES are not counted; nor the
 * page battery's instruments (`src/domain/coherence/`), which test the PRINTED page's words against the record by
 * design and derive no fact (W2-A-LEAVES's call, 2026-11-12: three banked lines fell). The fact homes' folder is
 * NOT excluded as a whole (REVIEW-W2A F6: a name test planted in `facts/leaderLead.js` stayed green): a file there
 * that is no family's home is read like any other.
 */
const EXCLUDED = /^src\/(?:domain\/coherence|data)\//;

/** @param {string} dir @param {string[]} [out] @returns {string[]} */
const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out); else out.push(path);
  }
  return out;
};

/** A banked line's form: the code line as the arm reads it, its whitespace collapsed. @param {string} line */
export const lineKey = (line) => line.trim().replace(/\s+/g, ' ');

// ── THE HELPER A READER CALLS (the chair's ruling D-9b, 2026-12-05; the owner's reopened list) ──────────
// The arm read a line, not what the line calls: `insts.filter(isCriminalHouse)` named no word, and the helper's own
// `category === 'criminal'` called nothing, so a name test split across a small helper and its caller was seen by
// neither line. A HELPER is a one-line arrow `(export) const NAME = (args) => BODY`, or a column-0
// `(export) function NAME(` whose body ends at a column-0 `}` within HELPER_BODY_MAX lines. Its body NAME-TESTS a
// family when a line of it is a name test (`readsFamily`) or COMPARES a value with a literal holding the family's
// word (`x === 'criminal'`). It is counted where a reader CALLS it: a CALL line (`some`, `filter`, `find`, ...)
// naming it, in its own file or in a file that imports it by name from it. Each such body line is then a row of the
// helper's file, as any name test is; a family's homes stay excluded, the helper's and the caller's alike.
const HELPER_ARROW = /^\s*(?:export\s+)?const\s+(\w+)\s*=\s*(?:\([^)]*\)|\w+)\s*=>\s*(.+)$/;
const HELPER_FUNCTION = /^(?:export\s+)?function\s+(\w+)\s*\(/;
const HELPER_BODY_MAX = 12;
/** @type {Record<string, RegExp>} */
const COMPARES = Object.fromEntries(Object.entries(LITERALS).map(([k, lit]) => [k,
  new RegExp(String.raw`[!=]==?\s*(?:${lit.source})|(?:${lit.source})\s*[!=]==?`, 'i')]));
/** Does this line of a helper's body name-test the family (a name test, or a comparison with its word)? @param {string} family @param {string} line */
export const helperNamesFamily = (family, line) => readsFamily(family, line) || COMPARES[family].test(line);

/**
 * The helpers a file defines and the families their bodies name-test (body lines as the arm reads them).
 * @param {string[]} lines @param {string} rel
 * @returns {Array<{ name: string, exported: boolean, rows: Record<string, string[]> }>}
 */
export function helpersOf(lines, rel) {
  /** @type {Array<{ name: string, exported: boolean, rows: Record<string, string[]> }>} */ const out = [];
  for (let i = 0; i < lines.length; i++) {
    const arrow = HELPER_ARROW.exec(lines[i]);
    const fn = arrow ? null : HELPER_FUNCTION.exec(lines[i]);
    if (!arrow && !fn) continue;
    /** @type {string[]} */ let body = [lines[i]];
    if (fn) {
      for (let j = i + 1; j < lines.length && !/^}/.test(body[body.length - 1]); j++) body.push(lines[j]);
      if (body.length > HELPER_BODY_MAX || !/^}/.test(body[body.length - 1])) continue;
    }
    /** @type {Record<string, string[]>} */ const rows = {};
    for (const [family, def] of Object.entries(FAMILIES)) {
      if (def.homes.includes(rel)) continue;
      const named = (arrow ? [arrow[2]] : body).some((l) => helperNamesFamily(family, l));
      if (named) rows[family] = body.filter((l) => helperNamesFamily(family, l));
    }
    if (Object.keys(rows).length) out.push({ name: (arrow || fn)[1], exported: /^\s*export\b/.test(lines[i]), rows });
  }
  return out;
}

/**
 * The names a file imports from each module it imports by a relative path: per module (root-relative), each exported
 * name and the local name it is called by in the file (`{ a as b }` is `a -> b`).
 * @param {string} source @param {string} rel @returns {Map<string, Map<string, string>>}
 */
export const importsOf = (source, rel) => {
  /** @type {Map<string, Map<string, string>>} */ const out = new Map();
  for (const m of source.matchAll(/\bimport\s*\{([^}]*)\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const target = normalize(join(dirname(rel), m[2])).replace(/\\/g, '/');
    const file = /\.(js|jsx|mjs)$/.test(target) ? target : `${target}.js`;
    const names = out.get(file) || new Map();
    for (const spec of m[1].split(',').map((n) => n.trim()).filter(Boolean)) {
      const [exported, local = exported] = spec.split(/\s+as\s+/);
      names.set(exported, local);
    }
    out.set(file, names);
  }
  return out;
};

/**
 * The rows the helpers readers call add, per file, per family (D-9b, above): each helper's body name-test lines, where a
 * CALL line naming it stands in its own file or in a file importing it by name from it, neither a home of the family.
 * @param {ReadonlyArray<{ rel: string, imports: Map<string, Map<string, string>>, lines: string[] }>} files the code lines as the arm reads them
 * @returns {Record<string, Record<string, Set<string>>>}
 */
export function helperRows(files) {
  /** @type {Record<string, Record<string, Set<string>>>} */ const called = {};
  for (const { rel, lines } of files) {
    for (const helper of helpersOf(lines, rel)) {
      const own = new Set(Object.values(helper.rows).flat());
      /** the name a file calls the helper by: its own in its own file, the import's local name elsewhere */
      const nameIn = (/** @type {typeof files[number]} */ f) => (f.rel === rel ? helper.name
        : helper.exported ? f.imports.get(rel)?.get(helper.name) : undefined);
      const callsIt = (/** @type {typeof files[number]} */ f) => {
        const name = nameIn(f);
        return !!name && f.lines.some((l) => !own.has(l) && !/^\s*import\b/.test(l) && CALL.test(l) && new RegExp(String.raw`\b${name}\b`).test(l));
      };
      for (const [family, rows] of Object.entries(helper.rows)) {
        if (!files.some((f) => !FAMILIES[family].homes.includes(f.rel) && callsIt(f))) continue;
        for (const row of rows) ((called[rel] ||= {})[family] ||= new Set()).add(row);
      }
    }
  }
  return called;
}

/**
 * Per file, per family: THE LINES (by content, sorted) that answer a homed fact by a name test. Banked by content,
 * not by count (REVIEW-W2A F6): a banked line swapped for a new one in the same file and family is red. A helper a
 * reader calls adds its body's name-test lines to its own file (D-9b, above).
 * @param {(family: string, line: string) => boolean} [test]
 * @returns {Record<string, Record<string, string[]>>}
 */
export function readerArm(test = readsFamily) {
  /** @type {Record<string, Record<string, string[]>>} */ const out = {};
  /** @type {Array<{ rel: string, imports: Map<string, Map<string, string>>, lines: string[] }>} */ const files = [];
  for (const path of walk(SRC)) {
    const rel = relative(ROOT, path).replace(/\\/g, '/');
    if (!/\.(js|jsx)$/.test(rel) || /\.generated\.js$/.test(rel) || EXCLUDED.test(rel)) continue;
    const source = readFileSync(path, 'utf8');
    files.push({ rel, imports: importsOf(source, rel), lines: resolveNameConstants(codeOf(source)).split('\n').map(outsideHomeCalls) });
  }
  const called = helperRows(files);
  for (const { rel, lines } of files) {
    for (const [family, def] of Object.entries(FAMILIES)) {
      if (def.homes.includes(rel)) continue;
      const seen = lines.filter((line) => test(family, line));
      const helperRows = [...(called[rel]?.[family] || [])].filter((row) => !seen.includes(row));
      const hit = [...seen, ...helperRows].map(lineKey).sort();
      if (hit.length) (out[rel] ||= {})[family] = hit;
    }
  }
  return out;
}

/**
 * The register's readers in the arm's shape (each banked row is `{ line, reason }`).
 * @param {Record<string, Record<string, Array<{ line: string, reason: string }>>>} banked
 * @returns {Record<string, Record<string, string[]>>}
 */
export const bankedReaderLines = (banked) => Object.fromEntries(Object.entries(banked).map(([file, fams]) => [file,
  Object.fromEntries(Object.entries(fams).map(([fam, rows]) => [fam, rows.map((r) => r.line).sort()]))]));

/** Read a JSON file under the root. @param {string} rel */
export const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
