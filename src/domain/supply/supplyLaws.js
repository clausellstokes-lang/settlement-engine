/**
 * domain/supply/supplyLaws.js: THE TWELVE LAWS OF SUPPLY (SUPPLY ACCOUNT 1, unit A2; the chair's rulings E-90 point 4 and
 * its ruling of 05:45 UTC on 2026-12-12). Each law is a function of a stored town and its account (`supplyAccount.js`)
 * that returns its breaches: `{ law, thing, cls }`, the thing named by key (a good, a house, a ground, or a name as the
 * record writes it), and `cls` the closed LAWFUL CLASS where the state is lawful (counted apart), else null:
 *   noRoad            a need that cannot be met because the town has no road (the house is short, and says so)
 *   groundUnworkable  a ground no house here can work, nothing it gives taken here or sold (said to lie unworked)
 *   service           a service, used where it is given
 *   condition         a condition of the place, which nothing carries
 *   noRecipe          a house with no recipe yet (counted apart until the recipes are whole)
 *   foodHeld          a food the record holds (the town is not over), used here and not sold
 *   groundSpent       a house's own named ground (or, by unit S2, its named stand-in) is spent: the house is impaired
 * A breach in no lawful class is what the engine step cures. UNIT C (E-113 point 2 (d)): a need of a ground of its own that the
 * record names nowhere, nor one standing in for it, is a breach of law 1 under its own label (`label: 'noGround'`): the
 * draw's fault, whose bar at the engine step is zero.
 *
 * The record's trade lists are read as stored (`economicState.primaryImports`, `primaryExports`), each name resolved by
 * the goods' table letter for letter (`supplyGoodsOfName`), a mark of the code in a trailing bracket struck (the list in
 * `TRAILING_MARKS`); a name the table does not resolve is law 12's. LIST P (the chair, 18:01 UTC): a label of the culture
 * packs (`SUPPLY_FACTION_WANTS`) names its want's first good, the one wanted; a label that wants nothing is law 12's, refused
 * under its own label (`label: 'wantRefused'`). Pure; nothing of it is a gate over the corpus.
 */
import { SUPPLY_GOODS, CARRIED_KINDS, supplyGoodsOfName, SUPPLY_FACTION_WANTS } from '../../data/supplyGoods.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { SUPPLY_TABLES } from './supplyAccount.js';

/** The marks the code appends to a good's name in a trailing bracket (SUPPLY 1's STATE, G1 (c)), struck before a name is resolved. */
export const TRAILING_MARKS = Object.freeze(['barrel', 'sheaf', 'bottled', 'basic', 'minor', 'bulk', 'bulk contract', 'transit', 'naval route only', 'taxed by occupation', 'a little, beside its own harvest', 'weapons']);

/** @param {unknown} v @returns {any[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {string} x @param {string} y */
const byCode = (x, y) => (x < y ? -1 : x > y ? 1 : 0);

/**
 * The goods a printed name means, or null: whole first, then with a code's trailing mark struck.
 * @param {string} name @returns {readonly string[] | null}
 */
export function goodsOfListName(name) {
  const whole = supplyGoodsOfName(name);
  if (whole) return whole;
  const m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(String(name));
  if (m && TRAILING_MARKS.includes(m[2].trim().toLowerCase())) return supplyGoodsOfName(m[1]);
  return null;
}

/** @param {any} record @param {'primaryImports' | 'primaryExports'} field */
function listOf(record, field) {
  const names = arr(record?.economicState?.[field]).filter((n) => typeof n === 'string');
  /** @type {Set<string>} */
  const keys = new Set();
  /** @type {string[]} */
  const unresolved = [];
  /** @type {string[]} */
  const wantRefused = [];
  for (const n of names) {
    const g = goodsOfListName(n);
    const want = Object.prototype.hasOwnProperty.call(SUPPLY_FACTION_WANTS, n) ? SUPPLY_FACTION_WANTS[/** @type {keyof typeof SUPPLY_FACTION_WANTS} */ (n)] : null;
    if (g) for (const k of g) keys.add(k);
    else if (want && want.length > 0) keys.add(want[0]);
    else if (want) wantRefused.push(n);
    else unresolved.push(n);
  }
  return { keys, unresolved, wantRefused, names };
}

/** @param {string} g */
const kindOf = (g) => SUPPLY_GOODS[/** @type {keyof typeof SUPPLY_GOODS} */ (g)]?.kind ?? null;
/** @param {string} g */
const carried = (g) => CARRIED_KINDS.includes(/** @type {any} */ (kindOf(g)));

/** The road the account was worked on. @param {any} account @returns {'open' | 'closed'} */
const roadOf = (account) => (account.road === 'closed' ? 'closed' : 'open');

/** @typedef {{ law: number, thing: string, cls: string | null, label?: 'noGround' | 'refused' | 'wantRefused' }} Breach */
/** @param {number} law @param {string} thing @param {string | null} [cls] @returns {Breach} */
const breach = (law, thing, cls = null) => ({ law, thing, cls });

/** The class of an unmet need, by its causes. @param {any} account @param {string} house @param {any} need */
function unmetClass(account, house, need) {
  const kinds = need.causes.map((/** @type {number} */ i) => account.causes[i]).filter(Boolean);
  if (kinds.some((/** @type {any} */ c) => c.kind === 'noRoad' || c.kind === 'foodShort')) return 'noRoad';
  // UNIT C: on a need of its own ground, a spent ground is lawful under its own name; no ground at all is no class (law 1 labels it).
  if (need.wins && kinds.some((/** @type {any} */ c) => c.kind === 'groundSpent')) return 'groundSpent';
  if (need.wins && kinds.some((/** @type {any} */ c) => c.kind === 'noGround')) return null;
  const first = need.goods.find(carried) || need.goods[0];
  if (kindOf(first) === 'service') return 'service';
  if (kindOf(first) === 'condition') return 'condition';
  const inherited = kinds.find((/** @type {any} */ c) => c.kind === 'inherited' || c.kind === 'stopped');
  if (inherited) {
    const root = account.houses[inherited.chain[inherited.chain.length - 1]];
    const rootNeed = root?.needs?.find((/** @type {any} */ n) => n.met === 'unmet');
    if (rootNeed && rootNeed !== need) return unmetClass(account, inherited.chain[inherited.chain.length - 1], rootNeed);
  }
  return null;
}

/** LAW 1: every need has a source. An unmet need is lawful by its class; a need the account brings in that the record does not import is a breach. */
export function law1(/** @type {any} */ record, /** @type {any} */ account) {
  const imports = listOf(record, 'primaryImports').keys;
  /** @type {Breach[]} */
  const out = [];
  for (const [id, h] of Object.entries(account.houses)) for (const n of /** @type {any} */ (h).needs) {
    if (n.met !== 'unmet') continue;
    const cls = unmetClass(account, id, n);
    const noGround = n.wins && cls === null && n.causes.some((/** @type {number} */ i) => account.causes[i]?.kind === 'noGround');
    out.push(noGround ? { ...breach(1, `${id}:${n.goods[0]}`), label: /** @type {'noGround'} */ ('noGround') } : breach(1, `${id}:${n.goods[0]}`, cls));
  }
  for (const i of account.imports) if (!imports.has(i.good)) out.push(breach(1, i.good));
  return out;
}

/** LAW 2: every output has an end. A good the account sells must stand on the record's exports; a good kept is lawful (no road); a service, used where given. */
export function law2(/** @type {any} */ record, /** @type {any} */ account) {
  const exports = listOf(record, 'primaryExports').keys;
  /** @type {Breach[]} */
  const out = [];
  for (const [g, a] of Object.entries(account.goods)) {
    const ends = /** @type {any} */ (a).ends;
    if (ends.includes('sold') && !exports.has(g)) out.push(breach(2, g));
    if (ends.includes('kept')) out.push(breach(2, g, /** @type {any} */ (a).heldBecause === 'food' ? 'foodHeld' : 'noRoad'));
    if (ends.includes('given') && /** @type {any} */ (a).takers.length === 0) out.push(breach(2, g, 'service'));
  }
  return out;
}

/** LAW 3: every import has a taker. */
export function law3(/** @type {any} */ record, /** @type {any} */ account) {
  /** @type {Breach[]} */
  const out = [];
  for (const g of listOf(record, 'primaryImports').keys) {
    if (!carried(g)) continue; // law 11's
    const a = account.goods[g];
    if (!a || !a.ends.includes('broughtIn')) out.push(breach(3, g));
  }
  return out;
}

/** UNIT X (the chair's line of 16:11 UTC, (c)): why the account refuses to sell a listed good made here, the road open. */
const REFUSED = Object.freeze(['barFood', 'barShort', 'toOrder', 'ownUse', 'unnamedLand']);

/**
 * LAW 4: every export has a maker. UNIT X: a listed good made here that the account refuses to sell (a bar of E-105 point 4
 * (c) (iv), or a standing rule: made to order, own use, unnamed land), the road open, is a breach under its own label
 * (`label: 'refused'`), counted and not cured, as `noGround` is in law 1.
 */
export function law4(/** @type {any} */ record, /** @type {any} */ account) {
  /** @type {Breach[]} */
  const out = [];
  for (const g of listOf(record, 'primaryExports').keys) {
    if (!carried(g)) continue; // law 11's
    const a = account.goods[g];
    if (!a || a.makers.length === 0) out.push(breach(4, g));
    else if (roadOf(account) === 'open' && REFUSED.includes(a.heldBecause)) out.push({ ...breach(4, g), label: /** @type {'refused'} */ ('refused') });
  }
  return out;
}

/** LAW 5: every ground is worked, sold raw or said to lie unworked. */
export function law5(/** @type {any} */ record, /** @type {any} */ account, tables = SUPPLY_TABLES) {
  const exports = listOf(record, 'primaryExports').keys;
  /** @type {Breach[]} */
  const out = [];
  for (const [k, g] of Object.entries(account.grounds)) {
    const use = /** @type {any} */ (g).use;
    if (use === 'unworked') out.push(breach(5, k, 'groundUnworkable'));
    if (use === 'soldRaw' && !arr(tables.grounds[k]?.gives).some((x) => exports.has(x))) out.push(breach(5, k));
  }
  return out;
}

/** LAW 6: every house has something going in and something coming out, or says its work takes no supply (a ruling sentence). */
export function law6(/** @type {any} */ _record, /** @type {any} */ account, tables = SUPPLY_TABLES) {
  /** @type {Breach[]} */
  const out = [];
  for (const [id, h] of Object.entries(account.houses)) {
    if (id === 'households') continue;
    if (/** @type {any} */ (h).state === 'noRecipe') { out.push(breach(6, id, 'noRecipe')); continue; }
    const r = /** @type {any} */ (tables.recipes)[id];
    if (!r) continue;
    const takes = r.needs.length > 0 || arr(r.uses).length > 0 || arr(r.wins).length > 0;
    const gives = r.makes.length > 0 || arr(r.wins).length > 0;
    if ((!takes || !gives) && !(typeof r.ruling === 'string' && r.ruling !== '')) out.push(breach(6, id));
  }
  return out;
}

/** LAW 7: home first: nothing on the record's imports that a sound source here gives (the grain a town short of food brings in aside). */
export function law7(/** @type {any} */ record, /** @type {any} */ account) {
  /** @type {Breach[]} */
  const out = [];
  for (const g of listOf(record, 'primaryImports').keys) {
    const a = account.goods[g];
    if (!a || a.makers.length === 0) continue;
    const shortGrain = g === 'grain' && account.imports.some((/** @type {any} */ i) => i.good === 'grain');
    if (!shortGrain) out.push(breach(7, g));
  }
  return out;
}

/** LAW 8: a missing middle step is done abroad on both lists: the raw good on the exports and the worked good on the imports. */
export function law8(/** @type {any} */ record, /** @type {any} */ account, tables = SUPPLY_TABLES) {
  const exports = listOf(record, 'primaryExports').keys;
  const imports = listOf(record, 'primaryImports').keys;
  /** @type {Breach[]} */
  const out = [];
  const sold = account.exports.filter((/** @type {any} */ e) => e.because === 'noTaker').map((/** @type {any} */ e) => e.good);
  const bought = account.imports.map((/** @type {any} */ i) => i.good);
  for (const [id, r] of Object.entries(tables.recipes)) {
    const rr = /** @type {any} */ (r);
    for (const raw of sold) for (const worked of bought) {
      if (!rr.needs.some((/** @type {string[]} */ n) => n.includes(raw)) || !rr.makes.includes(worked)) continue;
      if (!exports.has(raw) || !imports.has(worked)) out.push(breach(8, `${raw}>${worked} (${id})`));
    }
  }
  return [...new Map(out.map((b) => [b.thing, b])).values()];
}

/** LAW 9: every reason is true and every cause kept: a house the record says hangs on trade for a good, and a line it says buys for a missing feeder, where the account finds the good here. */
export function law9(/** @type {any} */ record, /** @type {any} */ account) {
  /** @type {Breach[]} */
  const out = [];
  for (const d of arr(record?.economicState?.tradeDependencies)) {
    const id = catalogIdForName(d?.institution);
    const goods = goodsOfListName(String(d?.resource ?? '')) || [];
    const h = id ? account.houses[id] : null;
    if (!h || !h.needs) continue;
    for (const g of goods) {
      if (g === 'trade_access') continue; // had exactly where the road is open: a need of it is a true reason of trade
      const homeTaken = h.needs.some((/** @type {any} */ n) => n.taken.some((/** @type {any} */ t) => t.good === g && t.from.kind !== 'road'));
      if (homeTaken) out.push(breach(9, `${id}:${g}`));
    }
  }
  return out;
}

/** LAW 10: the record's lists are whole, and a need of two goods is two needs: every good the account sells or brings in stands on the record's list. */
export function law10(/** @type {any} */ record, /** @type {any} */ account) {
  const exports = listOf(record, 'primaryExports').keys;
  const imports = listOf(record, 'primaryImports').keys;
  /** @type {Breach[]} */
  const out = [];
  for (const i of account.imports) if (!imports.has(i.good)) out.push(breach(10, `import:${i.good}`));
  for (const e of account.exports) if (!exports.has(e.good)) out.push(breach(10, `export:${e.good}`));
  return out;
}

/**
 * LAW 11, AS NARROWED (H3, the chair's ruling of 07:58 UTC, point 5: "goods and services consumed or exported"): a
 * CONDITION never stands on either list. A SERVICE stands on the EXPORT list where a house at work here gives it and the
 * road is open; on the IMPORT list where a house here needs it, no house at work here gives it, its reach is the road and
 * the road is open. A breach otherwise.
 */
export function law11(/** @type {any} */ record, /** @type {any} */ account, tables = SUPPLY_TABLES) {
  const roadOpen = roadOf(account) === 'open';
  /** @param {string} g */
  const givenHere = (g) => !!account.goods[g] && account.goods[g].makers.some((/** @type {any} */ m) => m.kind === 'house');
  /** @param {string} g */
  const neededHere = (g) => Object.entries(account.houses).some(([, h]) => /** @type {any} */ (h).needs.some((/** @type {any} */ n) => !n.use && n.goods.includes(g)));
  /** @param {string} g */
  const reachRoad = (g) => /** @type {any} */ (tables.goods)[g]?.reach === 'road';
  /** @type {Breach[]} */
  const out = [];
  for (const [field, side] of /** @type {const} */ ([['primaryImports', 'import'], ['primaryExports', 'export']])) {
    for (const n of listOf(record, field).names) {
      const goods = goodsOfListName(n) || [];
      const bad = goods.some((k) => {
        const kind = kindOf(k);
        if (kind === 'condition') return true;
        if (kind !== 'service') return false;
        if (side === 'export') return !givenHere(k) || !roadOpen;
        return givenHere(k) || !reachRoad(k) || !neededHere(k) || !roadOpen;
      });
      if (bad) out.push(breach(11, n));
    }
  }
  return out;
}

/** LAW 12: no fact rests on a likeness of names: a name on a trade list that the goods' table does not resolve letter for letter. */
export function law12(/** @type {any} */ record) {
  /** @type {Breach[]} */
  const out = [];
  for (const field of /** @type {const} */ (['primaryImports', 'primaryExports'])) {
    const l = listOf(record, field);
    for (const n of l.names) {
      if (l.wantRefused.includes(n)) out.push({ ...breach(12, n), label: /** @type {'wantRefused'} */ ('wantRefused') });
      else if (l.unresolved.includes(n)) out.push(breach(12, n));
    }
  }
  return out;
}

/**
 * ALL TWELVE, every breach sorted by law and thing.
 * @param {any} record @param {any} account @param {import('./supplyAccount.js').SupplyTables} [tables]
 * @returns {Breach[]}
 */
export function supplyLaws(record, account, tables = SUPPLY_TABLES) {
  const all = [law1(record, account), law2(record, account), law3(record, account), law4(record, account), law5(record, account, tables),
    law6(record, account, tables), law7(record, account), law8(record, account, tables), law9(record, account), law10(record, account),
    law11(record, account, tables), law12(record)].flat();
  return all.sort((x, y) => x.law - y.law || byCode(x.thing, y.thing));
}
