/**
 * townPages/renameHides.js: THE HIDES A RENAME CARRIES, AND THE WRITINGS IT CANNOT MOVE (TOWN SECOND 7, unit 6; the chair's rulings of
 * 19:24 UTC as amended at 19:41 UTC, and of 20:55 UTC as amended at 21:02 and 21:13 UTC).
 *
 * A writing of the eye (a hide, or a shown exception) is kept on the saved row by an address, and a card's address takes its id from a
 * name for several kinds: a power's own card, a quarrel's by its parties, and others. A rename gives such a card a new id. THE RULE: THE
 * SAVE MOVES NO KEY THAT HOLDS A WRITING IT CANNOT MOVE WHOLE, AND LANDS ON NO WRITING THAT SHOWS.
 *   - THE MOVED KEYS are read from the RAW record (never a public projection), every card kind, each list the veil reads (a list held
 *     under another record too) matched by position (a rename renames in place); a card counts as moved where its true id OR the id it is drawn under for visitors changes,
 *     so a card's hide follows the card through every rename, under every name the card is shown by; over EVERY rename step of the working copy, each with its own town before and after.
 *   - A CARD HIDE at a moved key's old id is carried: the card's address is closed through the eye's one door at every id the card has
 *     after the step (its true id, and every id the cards of that true id are drawn under for visitors); a hide carried by one rename step stays carried
 *     through every later step, and the addresses asked closed are the ones the carried cards have in the town the Save writes: an
 *     address a hide stood at only between two steps is closed nowhere. The hide at the old address is not taken away here.
 *   - REFUSED: a step that leaves a list of cards with another length, or a card with no id on either side (it cannot be read whole);
 *     any other writing at an old id (a field writing in any state; a shown card writing); a SHOWN writing (card or field) at a
 *     moved key's new id. A hide at the new id is no reason to refuse: landing on a hide shows nothing more.
 */
import { CARD_KINDS, parseVeilAddress, readShareVeil } from '../../domain/display/galleryVeil.js';
import { nameOf } from '../../domain/rulingPower.js';
import { servedCardIdSetsOf } from '../../domain/display/unseenCaptureIds.js';

export const RENAME_STEP = 'rename-powers';

/** @typedef {{ kind: string, oldId: string, newId: string, oldDrawn: string[], newDrawn: string[] }} Move */
/** @typedef {{ address: string, type: 'card' | 'field', kind: string, id: string, hidden: boolean }} Writing */

/** Every record of a list, by its path in the raw record. @param {unknown} root @param {readonly string[]} path @returns {any[]} */
function listAt(root, path) {
  let cur = root;
  for (const seg of path) cur = cur && typeof cur === 'object' && !Array.isArray(cur) ? /** @type {any} */ (cur)[seg] : undefined;
  return Array.isArray(cur) ? cur.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) : [];
}

/**
 * The card lists a path names, each a list of records: a plain path names one; a '*' walks a record's lists or a list's records, as
 * the veil reads them. @param {unknown} root @param {readonly string[]} path @returns {any[][]}
 */
function listsAt(root, path) {
  const star = path.indexOf('*');
  if (star < 0) return [listAt(root, path)];
  if (star === path.length - 1) {
    let cur = root;
    for (const seg of path.slice(0, star)) cur = cur && typeof cur === 'object' && !Array.isArray(cur) ? /** @type {any} */ (cur)[seg] : undefined;
    return cur && typeof cur === 'object' && !Array.isArray(cur) ? Object.values(cur).map((v) => listAt({ v }, ['v'])) : [];
  }
  return listAt(root, path.slice(0, star)).map((owner) => listAt(owner, path.slice(star + 1)));
}

/**
 * The cards a step re-keyed, read from the raw records before and after it: every card kind, every list the veil reads (a list held
 * under another record too), by position. `whole` is false where the step cannot be read whole: a list of cards with another length
 * after it, or a card with no id on either side (TOWN SECOND 8, the chair's ruling of 05:56 UTC on 2026-12-21).
 * `ids` holds, by kind, every id a card has after the step (its true id and the id it is drawn under for visitors).
 * @param {unknown} before @param {unknown} after @returns {{ moves: Move[], whole: boolean, ids: Map<string, Set<string>> }}
 */
export function stepMoves(before, after) {
  /** @type {Map<string, Move>} */
  const out = new Map();
  let whole = true;
  /** @type {Map<string, Set<string>>} */
  const ids = new Map();
  // the ids each card is drawn under for visitors, where they are not its true ids (THE ONE RULE's own pairs; unit 7 (b)): every id
  // the cards of one true id are drawn under, so that cards which meet under one true id are each named (N1)
  const drawnBefore = servedCardIdSetsOf(before);
  const drawnAfter = servedCardIdSetsOf(after);
  /** @param {Map<string, Set<string>>} drawn @param {string} kind @param {string} id @returns {string[]} */
  const drawnOf = (drawn, kind, id) => [...(drawn.get(`${kind}:${id}`) ?? [id])].sort();
  for (const [kind, spec] of Object.entries(CARD_KINDS)) {
    for (const path of spec.lists) {
      const wasLists = listsAt(before, path);
      const nowLists = listsAt(after, path);
      if (wasLists.length !== nowLists.length) { whole = false; continue; }
      for (let l = 0; l < wasLists.length; l += 1) {
        const was = wasLists[l];
        const now = nowLists[l];
        if (was.length !== now.length) { whole = false; continue; }
        for (let i = 0; i < was.length; i += 1) {
          const oldId = spec.idOf(was[i]);
          const newId = spec.idOf(now[i]);
          if (!oldId || !newId) { whole = false; continue; }
          const oldDrawn = drawnOf(drawnBefore, kind, oldId);
          const newDrawn = drawnOf(drawnAfter, kind, newId);
          if (!ids.has(kind)) ids.set(kind, new Set());
          const own = ids.get(kind);
          own?.add(newId);
          for (const d of newDrawn) own?.add(d);
          // one move for each card: two cards under one old id that part are two moves
          if (oldId !== newId || oldDrawn.join('\u0001') !== newDrawn.join('\u0001')) {
            out.set(`${kind}\u0000${oldId}\u0000${oldDrawn.join('\u0001')}\u0000${newId}\u0000${newDrawn.join('\u0001')}`, { kind, oldId, newId, oldDrawn, newDrawn });
          }
        }
      }
    }
  }
  return { moves: [...out.values()], whole, ids };
}

/** The cards a step re-keyed (`stepMoves`, its moves alone). @param {unknown} before @param {unknown} after @returns {Move[]} */
export function movedKeys(before, after) {
  return stepMoves(before, after).moves;
}

/**
 * Every writing on the row: the veil's own deltas, and the older unmarked entries read by their keys.
 * @param {unknown} overrides @returns {Writing[]}
 */
export function writingsOf(overrides) {
  const veil = readShareVeil(overrides);
  /** @type {Array<{ address: string, hidden: boolean }>} */
  const raw = veil.deltas.map((d) => ({ address: d.address, hidden: d.hidden === true }));
  if (!veil.marked && overrides && typeof overrides === 'object' && !Array.isArray(overrides)) {
    for (const [key, entry] of Object.entries(overrides)) {
      if (entry === true || entry === false) raw.push({ address: key, hidden: entry });
      else if (entry && typeof entry === 'object' && 'hidden' in entry) raw.push({ address: key, hidden: /** @type {any} */ (entry).hidden === true });
    }
  }
  /** @type {Writing[]} */
  const out = [];
  for (const w of raw) {
    const p = parseVeilAddress(w.address);
    if (p && (p.type === 'card' || p.type === 'field')) out.push({ address: w.address, type: p.type, kind: p.kind, id: p.id, hidden: w.hidden });
  }
  return out;
}

/**
 * THE CHECK OF A SAVE THAT RENAMES, over every rename step of the working copy. Answers the power that cannot be renamed yet (the step's
 * first renamed power, as it was named before that step), or the card addresses to close.
 * @param {unknown} overrides the row's writings @param {unknown} baseTown the town the working copy began from
 * @param {Array<{ change?: any, town?: { settlement?: unknown } }>} steps the working copy's steps, oldest first
 * @returns {{ refuse: string } | { refuse: null, close: string[] }}
 */
export function renameSaveCheck(overrides, baseTown, steps) {
  const writings = writingsOf(overrides);
  // THE ADDRESSES TO CLOSE ARE THE ONES THE CARRIED CARDS HAVE IN THE TOWN THE SAVE WRITES: an address a carried hide stood at only
  // between two steps is closed nowhere (no saved town ever held a card there)
  /** @type {Map<string, number>} */
  const standing = new Map(); // a card address to the count of carried hides standing at it
  /** @type {Set<Writing>} */
  const virtual = new Set(); // the carried hides that still stand where a step laid them
  let before = baseTown;
  for (const step of Array.isArray(steps) ? steps : []) {
    const after = step?.town?.settlement ?? before;
    if (step?.change?.kind === RENAME_STEP) {
      const pairs = Array.isArray(step.change.renames) ? step.change.renames : [];
      const power = String(pairs[0]?.[0] ?? '');
      // A HIDE CARRIED BY ONE RENAME STEP STAYS CARRIED THROUGH EVERY LATER STEP (unit 7 (a), the chair's ruling of 22:23 UTC): each
      // card hide this step carries stands at its new id for the steps after it, and only after this step's moves (a step sees the
      // writings that stood before it)
      /** @type {Writing[]} */
      const carried = [];
      // A STEP THE CHECK CANNOT READ WHOLE REFUSES, as a writing it cannot move whole does
      const { moves, whole, ids } = stepMoves(before, after);
      if (!whole) return { refuse: power };
      for (const m of moves) {
        const named = m.kind === 'faction' ? String(nameOf(listAt(before, ['powerStructure', 'factions']).find((f) => CARD_KINDS.faction.idOf(f) === m.oldId)) || power) : power;
        const olds = new Set([m.oldId, ...m.oldDrawn]);
        const news = new Set([m.newId, ...m.newDrawn]);
        for (const w of writings) {
          if (w.kind !== m.kind) continue;
          if (olds.has(w.id) && !news.has(w.id)) {
            if (w.type === 'card' && w.hidden) {
              // CLOSED AT EVERY ID THE CARD HAS AFTER THE STEP: its true id, and the id it is drawn under for visitors
              // a carried hide leaves its address only where no card of the town after the step is left there
              if (!ids.get(m.kind)?.has(w.id) && virtual.delete(w)) standing.set(w.address, (standing.get(w.address) ?? 1) - 1);
              for (const id of news) {
                const address = `card:${m.kind}:${id}`;
                standing.set(address, (standing.get(address) ?? 0) + 1);
                const next = { ...w, address, id };
                virtual.add(next);
                carried.push(next);
              }
            } else return { refuse: named };
          } else if (news.has(w.id) && !olds.has(w.id) && !w.hidden) return { refuse: named };
        }
      }
      writings.push(...carried);
    }
    before = after;
  }
  return { refuse: null, close: [...standing].filter(([, n]) => n > 0).map(([address]) => address) };
}
