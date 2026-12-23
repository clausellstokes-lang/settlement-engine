/** forge-sample/rng.mjs: chance worked out from words alone, so that a row's number is enough to have the row again. */

/** @param {string} text @returns {number} 32 bits */
export function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}

/** A stream of its own for each label. @param {string} label */
export function stream(label) {
  let a = hash(label) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (/** @type {number} */ n) => Math.floor(next() * n);
  /** @template T @param {readonly T[]} list @returns {T} */
  const pick = (list) => list[int(list.length)];
  /** @template T @param {ReadonlyArray<readonly [T, number, ...any[]]>} table @returns {T} */
  const weigh = (table) => {
    let left = next() * table.reduce((sum, row) => sum + row[1], 0);
    for (const row of table) { left -= row[1]; if (left < 0) return row[0]; }
    return table[table.length - 1][0];
  };
  /** @template T @param {readonly T[]} list @param {number} n @returns {T[]} */
  const some = (list, n) => { const left = [...list]; const out = []; while (out.length < n && left.length) out.push(...left.splice(int(left.length), 1)); return out; };
  return { next, int, pick, weigh, some, chance: (/** @type {number} */ p) => next() < p };
}

/** @type {Map<string, any[]>} */
const DEALT = new Map();
/**
 * The value of one setting at place `k`: the list is dealt out whole, in another order each time round, so that every value has come up
 * once after as many places as it has values, and two settings stand to each other as chance has it.
 * @template T @param {string} setting @param {readonly T[]} list @param {number} k @returns {T}
 */
export function dealt(setting, list, k) {
  const round = Math.floor(k / list.length);
  const key = `${setting}:${list.length}:${round}`;
  let order = DEALT.get(key);
  if (!order) { order = stream(key).some(list, list.length); if (DEALT.size > 4000) DEALT.clear(); DEALT.set(key, order); }
  return order[k % list.length];
}

const REAL = { random: Math.random, fill: globalThis.crypto.getRandomValues.bind(globalThis.crypto), uuid: globalThis.crypto.randomUUID.bind(globalThis.crypto), Date: globalThis.Date };
/** The hour every row is forged at. */
const HOUR = REAL.Date.UTC(2026, 11, 1, 12);
let clock = HOUR;
/** A clock that moves one thousandth of a second each time it is read. */
class RowDate extends REAL.Date {
  /** @param {any[]} given */
  constructor(...given) { if (given.length) super(.../** @type {[any]} */ (given)); else super((clock += 1)); }
  static now() { clock += 1; return clock; }
}
/** The machine's own chance and its clock, taken from the row for as long as the row runs: a drawn name, a minted seed and an id come out the same again. @param {string} label */
export function seedTheMachine(label) {
  const s = stream(label);
  clock = HOUR + (hash(label) % 500000) * 1000;
  globalThis.Date = /** @type {any} */ (RowDate);
  Math.random = s.next;
  globalThis.crypto.getRandomValues = /** @type {any} */ ((/** @type {any} */ view) => { const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength); for (let i = 0; i < bytes.length; i += 1) bytes[i] = s.int(256); return view; });
  globalThis.crypto.randomUUID = /** @type {any} */ (() => { const h = Array.from({ length: 32 }, () => s.int(16).toString(16)); h[12] = '4'; h[16] = '8'; const t = h.join(''); return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`; });
}
export function freeTheMachine() { Math.random = REAL.random; globalThis.crypto.getRandomValues = REAL.fill; globalThis.crypto.randomUUID = /** @type {any} */ (REAL.uuid); globalThis.Date = REAL.Date; }
