/**
 * domain/display/publicProse.js — THE PUBLIC PROSE PROJECTION'S LEAF (STYLE-RULINGS-2 B10(a);
 * lane SW-B7b PROJECTION, the chair's rulings of 12:5x and 13:0x).
 *
 * THE LAW. The shared dossier (the gallery page and the players' link, both `publicDossier`)
 * prints the owner's PLAYER-AUDIENCE view minus the veiled rows, byte for byte. Every desk draws
 * on `String(s._seed ?? s.id)`, and the seed never leaves the owner's record (099/121), so a
 * public page cannot re-draw a sentence: it can only print one drawn owner-side. So the owner's
 * save composes each desk call site's drawn rungs ONCE (`components/new/publicProseCompose.js`,
 * loaded lazily) and writes them as TEXT into the record:
 *
 *     data.publicProse = { v: PUBLIC_PROSE_VERSION, blocks: { <site>: <the drawn desk> } }
 *
 * and each desk's public branch reads `publicProseOf(r, site)` here in place of drawing.
 *
 * TWO RULES, both fail-closed (pinned in tests/domain/publicProse.test.js):
 *   1. An ABSENT `publicProse` (a save not yet re-published under this client) reads null, and
 *      every desk's public branch turns null into its SILENT shape: never a seedless re-draw, so
 *      no wrong sentence ever prints. The backfill is the owner's next save through the row
 *      builder (`lib/saves.js`), never a data migration.
 *   2. A mismatched `v` reads null too. Bump PUBLIC_PROSE_VERSION when the stored shape of a
 *      site changes; every town then prints silent at that site until its next save.
 *
 * THE KEY NAMES. The projection's deeper keys keep the denylist (`publicSafe.js ::
 * PRIVATE_KEY_RE`: `hook`, `notes`, `seed`, `dm`, `chronicle`, `plot_hooks`, …), so a site or
 * a field whose name carries a token is stripped on the way out. The site keys below are chosen
 * clear of every token; `tests/domain/publicProse.test.js` pins that the projection keeps them.
 *
 * A zero-import leaf: every tab chunk that reads its site pays for nothing else.
 */

/** The stored shape's version tag. A record stamped under another tag prints silent. */
export const PUBLIC_PROSE_VERSION = 'pp-1';

/**
 * THE STAMP'S LAW (FIGURES, the fifteenth chair's ruling ARM P of 2026-12-05): a stamp composed under this law reads every
 * share and standing word off the rows its players' page prints. The rungs that speak of those figures (the income mix, the
 * governing share, the succession risk and its contender) are read as ABSENT from a stamp of an older law, on every players'
 * page alike, until the owner's next save stamps the record again. The other rungs read as stamped.
 */
export const PUBLIC_PROSE_LAW = 1; // a number: the projections' name mask rewrites strings only, so no name can move it
/** The rungs bound to the stamp's law, by key, wherever a site carries them. */
const LAW_BOUND_RUNGS = Object.freeze(['incomeMix', 'stabilityLens', 'successionRisk', 'successionHold']);

/**
 * THE STAMP's ONE READ (SURVEY JOIN, the twelfth chair's ruling of 2026-11-29 on the observed-shape gate, try 2): the owner's
 * stamp is read off a record HERE and nowhere else, so every reader of it (the desks' sites through `publicProseOf`, the
 * DM's-own-words fact through `ownWordsOf`) stands on the one banked read of `publicProse on settlement` (its writer the
 * save boundary, `lib/saves.js`).
 * @param {unknown} settlement @returns {unknown}
 */
function stampOf(settlement) {
  return /** @type {{ publicProse?: unknown } | null | undefined} */ (settlement)?.publicProse;
}

/**
 * The stamp's `ownWords` (S-D-Y1-e): the fixed keys of the DM-edited fields, as stamped at the owner's save, or undefined
 * when the record carries no stamp or a stamp without the key (the caller fails closed). No version gate: a stamp's
 * `ownWords` is read as stamped, as `ownWords.js :: isOwnWords` always read it.
 * @param {unknown} settlement the record a page is handed @returns {unknown}
 */
export function ownWordsOf(settlement) {
  const stamp = stampOf(settlement);
  return stamp && typeof stamp === 'object' ? /** @type {{ ownWords?: unknown }} */ (stamp).ownWords : undefined;
}

/**
 * The shipped desk for one call site, or null (absent, mismatched version, or a site the save
 * did not compose). The caller turns null into its own SILENT shape.
 * @param {{publicProse?: {v?: unknown, blocks?: Record<string, unknown>|null}|null}|null|undefined} settlement the record the tab holds (the public projection on a public page)
 * @param {string} site a call-site key (`economy:economics`, `general:overview`, …)
 * @returns {unknown}
 */
export function publicProseOf(settlement, site) {
  const projection = /** @type {{v?: unknown, blocks?: Record<string, unknown>|null}|null|undefined} */ (stampOf(settlement));
  if (!projection || typeof projection !== 'object') return null;
  if (projection.v !== PUBLIC_PROSE_VERSION) return null;
  const blocks = projection.blocks;
  if (!blocks || typeof blocks !== 'object') return null;
  const shipped = blocks[site];
  if (shipped === undefined) return null;
  if (!shipped || typeof shipped !== 'object' || Array.isArray(shipped)) return shipped;
  const lawful = /** @type {{ law?: unknown }} */ (projection).law === PUBLIC_PROSE_LAW;
  // THE ALIAS (one hop): a rung the save drew identically at an earlier site is stored once,
  // as `{'@': <that site>}`, and resolved here to that site's rung under the same key.
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [key, rung] of Object.entries(shipped)) {
    if (!lawful && LAW_BOUND_RUNGS.includes(key)) continue; // FIGURES: an older law's rung about the printed figures reads absent
    const from = aliasOf(rung);
    const target = from === null ? null : blocks[from];
    out[key] = from === null ? rung
      : (target && typeof target === 'object' && !Array.isArray(target)
        ? (/** @type {Record<string, unknown>} */ (target)[key] ?? null) : null);
  }
  return out;
}

/**
 * The site a stored rung aliases, or null when it is a rung itself.
 * @param {unknown} rung @returns {string|null}
 */
function aliasOf(rung) {
  if (!rung || typeof rung !== 'object' || Array.isArray(rung)) return null;
  const keys = Object.keys(rung);
  const from = /** @type {Record<string, unknown>} */ (rung)['@'];
  return keys.length === 1 && typeof from === 'string' ? from : null;
}

/**
 * The composer's half of the alias: every object-valued rung that an EARLIER site stored with
 * the same key and the same text is replaced by `{'@': <that site>}`. Sites are visited in the
 * blocks' own order, so an alias always points at a real rung.
 * @param {Record<string, unknown>} blocks @returns {Record<string, unknown>}
 */
export function aliasRepeatedRungs(blocks) {
  /** @type {Map<string, string>} */
  const first = new Map();
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [site, shipped] of Object.entries(blocks)) {
    if (!shipped || typeof shipped !== 'object' || Array.isArray(shipped)) { out[site] = shipped; continue; }
    /** @type {Record<string, unknown>} */
    const rungs = {};
    for (const [key, rung] of Object.entries(shipped)) {
      if (!rung || typeof rung !== 'object') { rungs[key] = rung; continue; }
      const id = `${key}\u0000${JSON.stringify(rung)}`;
      const from = first.get(id);
      if (from === undefined) first.set(id, site);
      rungs[key] = from === undefined ? rung : { '@': from };
    }
    out[site] = rungs;
  }
  return out;
}

/**
 * A drawn desk reduced to what a page prints: the strings, the arrays and the objects that
 * hold them. `provenance` (the pool key, the variant id, the pieces) is the recorder's, never
 * the page's, and is dropped; so are functions and `undefined`. Frozen objects come back as
 * plain JSON-safe values.
 * @param {unknown} value @returns {unknown}
 */
export function shippedProseOf(value) {
  if (value === null) return null;
  if (Array.isArray(value)) return value.map((item) => (item === undefined ? null : shippedProseOf(item)));
  if (typeof value === 'object') {
    /** @type {Record<string, unknown>} */
    const out = {};
    for (const [key, child] of Object.entries(value)) {
      if (key === 'provenance' || child === undefined || typeof child === 'function') continue;
      out[key] = shippedProseOf(child);
    }
    return out;
  }
  if (typeof value === 'number' && !Number.isFinite(value)) return null;
  return value;
}

/**
 * The record with its projection written. A null projection (the composer could not load or
 * had no settlement) leaves the record exactly as it was, so a save never fails on it.
 * @param {Record<string, unknown>|null|undefined} record
 * @param {{v: string, blocks: Record<string, unknown>}|null} projection
 * @returns {Record<string, unknown>|null|undefined}
 */
export function withPublicProse(record, projection) {
  if (!projection || !record || typeof record !== 'object' || Array.isArray(record)) return record;
  return { ...record, publicProse: projection };
}
