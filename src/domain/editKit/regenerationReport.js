/**
 * editKit/regenerationReport.js: WHAT THE MAKER'S HAND STANDS ON AFTER A REGENERATION (EDIT KIT 3, K6.1 point 3; the chair's
 * ruling of 21:31 UTC on 2026-12-18). When a town's people or history are regenerated, what the maker hid stays hidden, and what
 * the maker showed or wrote passes to no other thing; this read tells the maker where each now stands.
 *
 * ONE PURE FUNCTION, four lists, each item carrying the thing's own name as the record gives it:
 *   (i)   `hidden`: a hide that held through the regeneration and now stands on a new thing: a person the regeneration did not
 *         keep at that key, a tie or a conflict of the people, an event or a tension of the history, whose card at that
 *         address is not the card the hide was laid on;
 *   (ii)  `showingsTaken`: a secret the maker had shown, taken back by the carry (named by the person it was shown on);
 *   (iii) `wordsStand`: the maker's words on a part of the history that was regenerated and still stands by its own name;
 *   (iv)  `wordsGone`: the maker's words whose part the regeneration took away (kept, applying nowhere; they return with it).
 * It draws nothing and prints no word: the lines are the owner's to read first.
 */
import { CARD_KINDS, parseVeilAddress, readShareVeil, VEIL_OVERRIDE_KEY } from '../display/galleryVeil.js';
import { veilCardsOf } from '../display/unseenCaptureIds.js';
import { readEdits } from './editEntry.js';
import { partAt, PART_KINDS } from './partFields.js';

/** The kinds of card each regeneration makes again. */
const KINDS_OF = Object.freeze({ npcs: ['npc', 'relationship', 'conflict'], history: ['event', 'tension'] });

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/** A card's own name, as the record gives it. @param {string} kind @param {Record<string, unknown>} card @returns {string} */
export function cardNameOf(kind, card) {
  if (kind === 'relationship') {
    const a = str(card.from) || str(card.npc1Name);
    const b = str(card.to) || str(card.npc2Name);
    return a && b ? `${a} and ${b}` : a || b;
  }
  if (kind === 'conflict') return str(card.issue) || (Array.isArray(card.parties) ? card.parties.map(str).filter(Boolean).join(' and ') : str(card.parties));
  return str(card.name) || str(card.title) || str(card.type);
}

/** The cards of a kind in a record by their veil id (an id that more than one card answers to is no card). */
function cardsById(/** @type {unknown} */ record, /** @type {string} */ kind) {
  /** @type {Map<string, Record<string, unknown> | null>} */
  const out = new Map();
  for (const card of veilCardsOf(record, kind)) {
    const id = CARD_KINDS[kind].idOf(card);
    if (!id) continue;
    out.set(id, out.has(id) ? null : card);
  }
  return out;
}

/** The last writing of each address that hides, in a row's overrides. @param {unknown} overrides @returns {Set<string>} */
function hiddenAddresses(overrides) {
  const out = new Set();
  const veil = readShareVeil(overrides);
  for (const d of veil.deltas) { if (d.hidden) out.add(d.address); else out.delete(d.address); }
  // a member's entry that hides the person is a hide on every row, marked by the veil or not
  if (!veil.marked && isRec(overrides)) {
    for (const [key, entry] of Object.entries(overrides)) if (isRec(entry) && entry.revealDm === false) out.add(`card:npc:${key}`);
  }
  return out;
}

/** The people's keys whose secret a row shows: written shown at the secret's own address, else the old switch's true. */
function shownSecrets(/** @type {unknown} */ overrides) {
  /** @type {Map<string, boolean>} */
  const writing = new Map();
  for (const d of readShareVeil(overrides).deltas) {
    const p = parseVeilAddress(d.address);
    if (p && p.type === 'field' && p.kind === 'npc' && p.field === 'secret') writing.set(String(p.id), !d.hidden);
  }
  const out = new Set([...writing].filter(([, shown]) => shown).map(([k]) => k));
  if (isRec(overrides)) {
    for (const [key, entry] of Object.entries(overrides)) {
      if (key !== VEIL_OVERRIDE_KEY && isRec(entry) && entry.revealDm === true && !writing.has(key)) out.add(key);
    }
  }
  return out;
}

/** A part's own name: a single part and an item of a list by their heading, a card by its name. */
function partNameOf(/** @type {{ kind: string, part: Record<string, unknown> }} */ found) {
  const k = PART_KINDS[found.kind];
  return k.address || k.item ? k.heading : cardNameOf(String(k.card), found.part);
}

/**
 * @param {{ section: 'npcs'|'history', before: unknown, after: unknown, overridesBefore: unknown, overridesAfter: unknown,
 *   edits: unknown, report?: { preserved?: Array<{ id: string, fromId: string }> } | null }} p
 * @returns {{ hidden: Array<{ kind: string, name: string }>, showingsTaken: Array<{ name: string }>,
 *   wordsStand: Array<{ part: string, name: string }>, wordsGone: Array<{ part: string, name: string }> }}
 */
export function regenerationHandReport({ section, before, after, overridesBefore, overridesAfter, edits, report = null }) {
  const kinds = KINDS_OF[section] || [];
  /** @type {Map<string, string>} */
  const keptTo = new Map();
  for (const p of Array.isArray(report?.preserved) ? report.preserved : []) {
    if (p && p.fromId != null && p.id != null) keptTo.set(String(p.fromId), String(p.id));
  }
  // (i) a hide laid before and holding after, whose card at that address is now another thing
  const was = hiddenAddresses(overridesBefore);
  const seen = new Set();
  /** @type {Array<{ kind: string, name: string }>} */
  const hidden = [];
  const cards = Object.fromEntries(kinds.map((k) => [k, { before: cardsById(before, k), after: cardsById(after, k) }]));
  for (const address of hiddenAddresses(overridesAfter)) {
    if (!was.has(address)) continue;
    const p = parseVeilAddress(address);
    if (!p || (p.type !== 'card' && p.type !== 'field') || !kinds.includes(p.kind)) continue;
    const id = String(p.id);
    const now = cards[p.kind].after.get(id);
    if (!now || seen.has(`${p.kind}:${id}`)) continue;
    const then = cards[p.kind].before.get(id);
    const another = p.kind === 'npc' ? keptTo.get(id) !== id : !then || JSON.stringify(then) !== JSON.stringify(now);
    if (!another) continue;
    seen.add(`${p.kind}:${id}`);
    hidden.push({ kind: p.kind, name: cardNameOf(p.kind, now) });
  }
  // (ii) a secret shown before and not after
  const shownAfter = shownSecrets(overridesAfter);
  const people = cardsById(before, 'npc');
  /** @type {Array<{ name: string }>} */
  const showingsTaken = [];
  for (const key of shownSecrets(overridesBefore)) {
    // shown still, at the key or at the new key of the person it was shown on, whom the regeneration kept
    if (shownAfter.has(key) || (keptTo.has(key) && shownAfter.has(/** @type {string} */ (keptTo.get(key))))) continue;
    const person = people.get(key);
    if (person) showingsTaken.push({ name: cardNameOf('npc', person) });
  }
  // (iii) and (iv) the maker's words, by their part
  /** @type {Array<{ part: string, name: string }>} */
  const wordsStand = [];
  /** @type {Array<{ part: string, name: string }>} */
  const wordsGone = [];
  const parts = [...new Set(readEdits(edits).map((e) => e.part))];
  for (const part of parts) {
    const then = partAt(before, part);
    if (!then) continue;
    const now = partAt(after, part);
    if (!now) wordsGone.push({ part, name: partNameOf(then) });
    else if (section === 'history') wordsStand.push({ part, name: partNameOf(now) });
  }
  return { hidden, showingsTaken, wordsStand, wordsGone };
}

