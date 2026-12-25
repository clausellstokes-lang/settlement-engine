/**
 * suggestionTally.js - which suggested lines were shown, tried and kept, and which names were added and removed, by code alone.
 *
 * `suggestions_seen` is sent once for each field somebody visited, when its page is saved, cancelled or left; `names_picked` once at a Save. The
 * code of a line is a short hash of its words, made after the settlement's own names in them are replaced by one sign: no word, no name and no
 * seed is in an event, and words that were not suggested have no code at all. Nothing here throws and nothing waits: a page is never held back.
 * suggestionWords.js turns a code back into its line.
 * @enforced-by tests/lib/suggestionTally.test.js
 */
import { fnv1a32, mix32 } from '../kernel/proseHash.js';
import { slugify } from '../kernel/slugify.js';
import { CRISIS_KINDS, crisisOf } from '../domain/facts/crisisKind.js';
import { withKnownValues } from './forgedValues.js';
import { track, EVENTS } from './analytics.js';

/** The most codes one list of an event holds. */
const MOST = 60;
/** What stands in a name's place while words are compared; a slot of a table (`{a}`) stands for a name too. */
const SIGN = '\uE001';
/** What stands for the settlement's size: one line is one line in a village and in a city. */
const PLACE = '\uE002';

/** @param {unknown} v @returns {string} words of any kind as a code: small letters and digits, everything else one underline */
export const asCode = (v) => slugify(String(v ?? '').replace(/([a-z0-9])([A-Z])/g, '$1_$2'), { sep: '_' });
/** A catalogue name's code. @param {unknown} name */
export const nameCode = (name) => slugify(name, { sep: '_', max: 64 });

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** Where a settlement keeps the names it is given after its forging: its neighbours' and its god's. */
const LATER = Object.freeze([['', 'neighbourNetwork'], ['', 'neighborRelationship'], ['config', 'primaryDeitySnapshot']]);
/** @type {WeakMap<object, string[]>} */
const NAMES = new WeakMap();

/**
 * The names a settlement holds: its own, its neighbours', its people's (whole, and each part of them), its houses', its powers', its government's and its gods'.
 * @param {any} settlement @returns {string[]}
 */
export function namesOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return [];
  const known = NAMES.get(settlement);
  if (known) return known;
  const power = settlement.powerStructure || {};
  const people = list(settlement.npcs).flatMap((p) => [p?.name, ...String(p?.name ?? '').split(/[\s()]+/).filter((w) => /^\p{Lu}/u.test(w) && w !== 'The')]);
  const named = (/** @type {any} */ x) => (typeof x === 'string' ? [x] : [x?.name, x?.faction, x?.neighbourName, x?.neighborName, ...list(x?.formerNames)]);
  const rows = [...[settlement.institutions, power.factions].flatMap(list), ...LATER.flatMap(([from, key]) => { const at = (from ? settlement[from] : settlement)?.[key]; return Array.isArray(at) ? at : [at]; })];
  const all = [settlement.name, power.government, ...people, ...rows.flatMap(named),
    ...list(settlement.conflicts).flatMap((c) => list(c?.parties)), ...list(power.factionRelationships).flatMap((t) => list(t?.pair))];
  const names = [...new Set(all.filter((n) => typeof n === 'string').map((n) => n.replace(/[\u2018\u2019]/g, "'").replace(/^the\s+/i, '').trim()).filter((n) => n.length > 1 && /\p{L}/u.test(n)))];
  NAMES.set(settlement, names);
  return names;
}

/** Words as they are compared: each name one sign, with the article before it and the possessive after it; then letters alone. @param {unknown} words @param {ReadonlyArray<string>} names */
export function wordsCompared(words, names) {
  let text = String(words ?? '').replace(/[\u2018\u2019]/g, "'").replace(/(?:\b[Tt]he )?\{[^{}|]*\}/g, SIGN);
  if (names.length) {
    const any = [...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    text = text.replace(new RegExp(`(?<![\\p{L}\\p{N}])(?:[Tt]he )?(?:${any})(?![\\p{L}\\p{N}])`, 'gu'), SIGN);
  }
  return text.toLowerCase().replace(/\uE001(?:'s\b|')/g, SIGN).replace(/[^\p{L}\p{N}\uE001]+/gu, ' ').trim().replace(/(?<!\p{L})(?:thorp|hamlet|village|town|city|metropolis)(?!\p{L})/gu, PLACE);
}

/**
 * The code of a suggested line: 11 small letters and digits (twelve could be taken for an id, which the totals leave out).
 * @param {unknown} words @param {ReadonlyArray<string>} [names] the settlement's own names
 * @returns {string}
 */
export function suggestionCode(words, names = []) {
  const text = wordsCompared(words, names);
  return `${fnv1a32(text).toString(36).padStart(7, '0')}${mix32(fnv1a32(`~${text}`)).toString(36).padStart(7, '0').slice(-4)}`;
}

/** What an event says of the settlement: closed lists alone. @param {any} settlement */
export function placeOf(settlement) {
  const c = settlement?.config || {};
  const known = withKnownValues({ tier: settlement?.tier, culture: c.culture, terrainType: c.terrainType, tradeRouteAccess: c.tradeRouteAccess });
  return { size: known.tier, culture: known.culture, terrain: known.terrainType, trade_route: known.tradeRouteAccess, crises: crisisOf(settlement).kinds.filter((k) => /** @type {readonly string[]} */ (CRISIS_KINDS).includes(k)) };
}

/** @typedef {{ words: string, puts?: string }} Shown  `puts`: what a press lays in this very field, where the list prints more than that */
/** @typedef {{ was: string, now: string, given?: string, several?: boolean }} Stands  what the field held when the page opened, what it holds, and what it would hold with no words of the
 *  maker's; `several`: words between commas, each pressed one a suggestion of its own, kept where it stands in the line */

/**
 * The keeper of one page. A field is counted from the first time its list is shown to somebody who is in it.
 * @param {string} page the page's code
 */
export function suggestionTally(page) {
  /** @type {Map<string, { field: string, was: string, shown: Shown[], tried: string[], again: number, towns: Set<any> }>} */
  const seen = new Map();
  let ended = false;
  const quietly = (/** @type {() => void} */ act) => { try { if (!ended) act(); } catch { /* counting never stands in a page's way */ } };
  return {
    /** @param {string} at the field on its page @param {string} field its code @param {ReadonlyArray<Shown>} texts @param {string} was @param {any} town */
    show: (at, field, texts, was, town) => quietly(() => {
      if (!texts.length && !seen.has(at)) return;
      const f = seen.get(at) ?? { field, was, shown: [], tried: [], again: 0, towns: new Set() };
      seen.set(at, f);
      f.towns.add(town);
      for (const t of texts) if (!f.shown.some((s) => s.words === t.words)) f.shown.push({ words: t.words, puts: t.puts });
    }),
    /** @param {string} at @param {string} words */
    press: (at, words) => quietly(() => { const f = seen.get(at); if (f) f.tried = [...f.tried.filter((w) => w !== words), words]; }),
    /** @param {string} at */
    again: (at) => quietly(() => { const f = seen.get(at); if (f) f.again += 1; }),
    /** The page's end, once. @param {boolean} saved @param {(at: string) => Stands} standsAt @param {any} town */
    end: (saved, standsAt, town) => quietly(() => {
      ended = true;
      for (const [at, f] of seen) {
        try {
          const names = [...new Set([...f.towns, town].flatMap(namesOf))];
          const code = (/** @type {unknown} */ w) => suggestionCode(w, names);
          const { now, given, several } = standsAt(at);
          const held = code(now);
          const same = held === code(f.was);
          const [had, has] = [f.was, now].map((line) => new Set(several ? String(line ?? '').split(',').map(code) : []));
          // of several that would lay the same words, the last one pressed
          const mine = same || !now ? [] : several ? f.shown.filter((s) => has.has(code(s.words)) && (f.tried.includes(s.words) || !had.has(code(s.words)))) : f.shown.filter((s) => code(s.puts ?? s.words) === held).sort((a, b) => f.tried.indexOf(b.words) - f.tried.indexOf(a.words)).slice(0, 1);
          const how = same || (!mine.length && given !== undefined && held === code(given)) ? 'unchanged' : !saved ? 'cancelled' : mine.length ? 'kept' : 'own';
          const kept = how === 'kept' ? mine.map((s) => code(s.words)) : [];
          const tried = [...new Set(f.tried.map(code))].slice(-MOST);
          // the ones tried and kept are always among those shown, however many went by
          const shown = [...new Set([...kept, ...tried, ...f.shown.map((s) => code(s.words))])].slice(0, MOST);
          track(EVENTS.SUGGESTIONS_SEEN, { field: f.field, page, shown, tried: tried.filter((c) => shown.includes(c)), kept, end: how, again: f.again, ...placeOf(town) });
        } catch { /* the next field is counted all the same */ }
      }
    }),
  };
}

/**
 * The names a Save adds and removes. @param {'institution'|'good'|'crisis'|'government'|'ruler'} kind
 * @param {ReadonlyArray<string>} added codes @param {ReadonlyArray<string>} removed codes @param {any} town
 */
export function pickedNames(kind, added, removed, town) {
  try {
    const codes = (/** @type {ReadonlyArray<string>} */ of) => [...new Set(of)].filter(Boolean).slice(0, MOST);
    if (added.length || removed.length) track(EVENTS.NAMES_PICKED, { kind, added: codes(added), removed: codes(removed), ...placeOf(town) });
  } catch { /* never throws */ }
}
