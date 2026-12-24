/**
 * A SHOWING STANDS FOR THE WORDS IT WAS MADE ON (LIFT 3, unit F6; the chair's rulings of 2026-12-22). Some cards keep their key
 * while a roll gives them other words: a thing of the town's history (an event, a tension), a house, a power, a
 * quarrel, a tie. A showing of such a card, or of one part of it, stands only where that card, or that part,
 * says the same before and after; one that is in only one of the two records says nothing the same. A hide stays, always. In a
 * roll, a house changes its people alone and a power its capture reading alone (measured over 292 towns); every part is read all the
 * same (the chair's ruling R39). A restored version is the server's own to settle (266, restore_settlement_state).
 * Pure; where nothing goes the overrides come back as they came.
 * @enforced-by tests/domain/display/veilSameWords.test.js
 */
import { cardHouseOf } from '../people/cardPowers.js';
import { CARD_KINDS, parseVeilAddress, readShareVeil, writeShareVeil } from './galleryVeil.js';
import { galleryMemberKey } from './publicSafe.js';

/** The parts read, by kind. @type {Readonly<Record<string, readonly string[]>>} */
const PARTS = Object.freeze(Object.fromEntries(['event', 'tension', 'institution', 'faction', 'conflict']
  .map((kind) => [kind, Object.freeze(Object.keys(CARD_KINDS[kind].fields))])));
/** The kinds a roll of the town's history can change. */
export const HISTORY_KINDS = Object.freeze(['event', 'tension']);

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** Every copy of a card in a record, home by home. @param {unknown} rec @param {string} kind @param {string} id @returns {Array<Record<string, any>>} */
function copiesAt(rec, kind, id) {
  return CARD_KINDS[kind].lists.flatMap((path) => {
    /** @type {any[]} */ let at = [rec];
    for (const seg of path) at = seg === '*' ? at.flatMap((x) => (isRec(x) ? Object.values(x) : Array.isArray(x) ? x : [])) : at.map((x) => (isRec(x) ? x[seg] : undefined));
    return at.flat().filter((card) => isRec(card) && CARD_KINDS[kind].idOf(card) === id);
  });
}

/** What the parts of a card say, or empty where the record holds no such card. @param {unknown} rec @param {string} kind @param {string} id @param {readonly string[]} parts */
export function wordsOfCard(rec, kind, id, parts) {
  const copies = copiesAt(rec, kind, id);
  if (!copies.length) return '';
  const npcs = isRec(rec) && Array.isArray(rec.npcs) ? rec.npcs.filter(isRec) : [];
  const served = isRec(rec) && isRec(rec.availableServices) ? Object.values(rec.availableServices).flat().filter(isRec) : [];
  const house = kind === 'institution' ? copies[0].name : null;
  return JSON.stringify(parts.map((part) => (house !== null && part === 'people'
    ? npcs.filter((n) => (cardHouseOf(n) || n.institution) === house).map((n) => [galleryMemberKey(n), n.name ?? null])
    : house !== null && part === 'services' ? served.filter((row) => row.institution === house)
    : copies.map((card) => (CARD_KINDS[kind].fields[part] || [part]).map((key) => card[key] ?? null)))));
}

/**
 * @param {unknown} overrides the share's gallery_member_overrides @param {unknown} before @param {unknown} after
 * @param {readonly string[]} [kinds] the kinds read (every one unless named)
 * @returns {unknown}
 */
export function keepSameWords(overrides, before, after, kinds = Object.keys(PARTS)) {
  const { deltas } = readShareVeil(overrides);
  const kept = deltas.filter((d) => {
    const p = d.hidden ? null : parseVeilAddress(d.address);
    if (!p || (p.type !== 'card' && p.type !== 'field') || !kinds.includes(p.kind)) return true;
    if (p.type === 'field' && !PARTS[p.kind].includes(p.field)) return true;
    const parts = p.type === 'field' ? [p.field] : PARTS[p.kind];
    const said = wordsOfCard(before, p.kind, p.id, parts);
    return said !== '' && said === wordsOfCard(after, p.kind, p.id, parts);
  });
  return kept.length === deltas.length ? overrides : writeShareVeil(overrides, kept);
}
