/**
 * tests/helpers/voicesStability.js — THE VOICES' STABILITY PROPERTY, AS IT IS TRUE SINCE V-9 (12) (S-G1; the reader's item 5,
 * the chair's 05:41 UTC 2026-11-29 item 1). One function, shared by the stability cases of `voicePlan.test.js` and the
 * builder's probe that runs the same check on all 1,800 saved records.
 *
 * An edit to the lines (a line added to every pool; a copy of every line under a new id) moves a card's SPEAKER only:
 *   ROOT  on a card whose first of its own order (the tier, then a temper not yet heard on the tab, then the rank; lawful,
 *         not excluded, not spent earlier on the page) could say NOTHING FREE before: the plan passed it by (V-6, V-9 (12)),
 *         so a line it can say now takes it; or
 *   CHAIN down from a card that moved, by a link of a named kind: a MOUTH spent (the two share a speaker, before or after),
 *         the tab's CAP (a card before it on its tab, and it moved between `capped` and speaking), a TEMPER heard (a card
 *         before it on its tab), a LINE taken (a card before it on the page that shares one of its pools: the lines still
 *         free there moved), the FLOOR (either plan gave the page its one quote by the floor).
 * A card whose LINE alone moved is a link source too (the line it took is no longer free for a later card of its pool).
 */
import { rankRendezvous } from '../../src/kernel/proseHash.js';
import { isLawfulSpeaker } from '../../src/domain/voices/cardsOf.js';
import { pickKeyOf, temperOf } from '../../src/domain/voices/voicePlan.js';

/** @typedef {{ k: string, was: string, now: string, root: boolean, line: boolean }} Moved */

/**
 * @param {Record<string, any>} s the record both plans read
 * @param {any} plan the plan before the edit
 * @param {any} after the plan after it
 * @returns {{ moved: Moved[], outside: Moved[], links: Map<string, number>, roots: number }}
 */
export function stabilityOf(s, plan, after) {
  const key = pickKeyOf(s);
  const npcs = new Map((s.npcs || []).map((/** @type {any} */ n) => [String(n.id), n]));
  const ck = (/** @type {any} */ c) => `${c.kind}:${c.id}`;
  const liarOf = (/** @type {any} */ p) => [...p.quotes.values()].find((q) => q.liar)?.speaker.id || null;
  /** the first of the card's own order at its turn in plan `p` (null: no one) @param {any} c @param {any} p */
  const firstOf = (c, p) => {
    const k = ck(c);
    const i = p.order.indexOf(k);
    const before = p.order.slice(0, i < 0 ? p.order.length : i);
    const spent = new Set([...before.map((x) => String(p.speakers.get(x))), liarOf(p)].filter(Boolean));
    const heard = new Set(before.filter((x) => p.cards.find((y) => ck(y) === x)?.tab === c.tab).map((x) => temperOf(npcs.get(String(p.speakers.get(x))) || {})));
    /** @type {Array<{ id: string, at: number[] }>} */ const pool = [];
    const seen = new Set();
    c.tiers.forEach((/** @type {any[]} */ people, /** @type {number} */ t) => {
      rankRendezvous(people.filter((n) => isLawfulSpeaker(n)), `${key}::voices.who::${c.kind}:${c.id}`, (n) => String(n.id)).forEach((n, r) => {
        const id = String(n.id);
        if (seen.has(id) || c.exclude.has(id) || spent.has(id)) return;
        seen.add(id);
        pool.push({ id, at: [t, Number(heard.has(temperOf(n))), r] });
      });
    });
    pool.sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.at[2] - b.at[2]);
    return pool.length ? pool[0].id : null;
  };
  const won = (/** @type {string | undefined} */ o) => (o === 'quote' || o === 'quote:floor' ? 'won' : o);
  /** @type {Moved[]} */ const moved = [];
  /** @type {Set<string>} */ const lineMoved = new Set();
  for (const c of plan.cards) {
    const k = ck(c);
    const was = String(plan.speakers.get(k) || ''); const now = String(after.speakers.get(k) || '');
    if (plan.quotes.get(k)?.lineId !== after.quotes.get(k)?.lineId) lineMoved.add(k);
    if (was === now && won(plan.outcome.get(k)) === won(after.outcome.get(k))) continue;
    // a root: the plan before passed this card's first of its order by (it could say nothing free)
    const first = firstOf(c, plan);
    moved.push({ k, was, now, root: !!first && first !== was, line: lineMoved.has(k) });
  }
  const tabOf = new Map(plan.cards.map((/** @type {any} */ c) => [ck(c), c.tab]));
  const poolsOf = new Map(plan.cards.map((/** @type {any} */ c) => [ck(c), c.pools]));
  const at = (/** @type {any} */ p, /** @type {string} */ k) => { const i = p.order.indexOf(k); return i < 0 ? Infinity : i; };
  const beforeOf = (/** @type {string} */ a, /** @type {string} */ b) => at(plan, a) < at(plan, b) || at(after, a) < at(after, b);
  const floor = [...plan.outcome.values(), ...after.outcome.values()].includes('quote:floor');
  const capped = (/** @type {string} */ k) => [plan.outcome.get(k), after.outcome.get(k)].includes('capped');
  const speakersOf = (/** @type {string} */ k) => [String(plan.speakers.get(k) || ''), String(after.speakers.get(k) || '')].filter(Boolean);
  /** @param {string} src @param {Moved} m @returns {string | null} */
  const linkOf = (src, m) => {
    if ([m.was, m.now].filter(Boolean).some((x) => speakersOf(src).includes(x))) return 'mouth';
    if (tabOf.get(src) === tabOf.get(m.k) && beforeOf(src, m.k)) return capped(m.k) ? 'cap' : 'temper';
    if (beforeOf(src, m.k) && (poolsOf.get(src) || []).some((/** @type {string} */ x) => (poolsOf.get(m.k) || []).includes(x))) return 'line';
    return floor ? 'floor' : null;
  };
  // the chain: from the roots and every card whose line moved, closed over the moved cards
  const chain = new Set([...moved.filter((m) => m.root).map((m) => m.k), ...lineMoved]);
  /** @type {Map<string, number>} */ const links = new Map();
  for (let grew = true; grew;) {
    grew = false;
    for (const m of moved) {
      if (chain.has(m.k)) continue;
      for (const src of chain) {
        const kind = linkOf(src, m);
        if (!kind) continue;
        chain.add(m.k); links.set(kind, (links.get(kind) || 0) + 1); grew = true;
        break;
      }
    }
  }
  return { moved, outside: moved.filter((m) => !chain.has(m.k)), links, roots: moved.filter((m) => m.root).length };
}
