/**
 * changeLog/readerActs.js: WHAT AN EYE AND THE SHARING PAGE SAY TO THE CHRONICLE (CHRONICLE 2): each quick press as a piece the writer gathers
 * (changeLogWriter.js :: gather), what stood before it and what stands after, and beside it what the press carried along, which stands in the same entry.
 * No address of a shared page and no address of a picture is ever among them. Pure; read with the first press of an eye or of the sharing page.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 * @typedef {import('./changeLogWriter.js').Piece} Piece
 * @typedef {{ overrides: unknown, hideAll: boolean | null | undefined }} Share the row's hides, and "Hide all secrets" as the row holds it
 */
import { CARD_KINDS } from '../../domain/display/cardKinds.js';
import { readShareVeil } from '../../domain/display/galleryVeil.js';
import { veilCardsOf } from '../../domain/display/unseenCaptureIds.js';
import { liftedRumorIdsOf, RUMOR_ADDRESS_PREFIX } from '../../domain/display/rumorLift.js';
import { townRumorWordsOf } from '../../domain/rumors/rumorWords.js';
import { withRumoursKept } from '../../domain/rumors/rumoursKept.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';
import { switchDrawn, secretEyeState, isSecretAddress } from '../editKit/editKitState.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { placeOf } from './changeFacts.js';

/** The texts that are no card, as a sentence names them. @type {Readonly<Record<string, string>>} */
const TEXTS = Object.freeze({
  'block:history.founding': 'the founding', 'block:history.character': 'the historical character', 'block:overview.arrival': 'the arrival scene',
  'block:overview.origin': 'the settlement\u2019s origin', 'block:overview.pressure': 'the pressure line', 'block:power.conflict': 'the recent conflict',
  'block:power.ties': 'the ties between the powers', 'block:defense.guard': 'the guard assessment', 'block:defense.order': 'the public order',
  'card:government:seat': 'the government',
});

/** What an eye stands on, as a line can name it. @param {any} record @param {string} address @returns {Partial<Act>} */
export function eyeOf(record, address) {
  if (Object.hasOwn(TEXTS, address)) return { on: 'place', name: TEXTS[address] };
  if (address.startsWith(RUMOR_ADDRESS_PREFIX)) return { how: 'rumour', id: address.slice(RUMOR_ADDRESS_PREFIX.length) };
  const secret = isSecretAddress(address);
  const [, kind, ...rest] = secret ? ['', 'npc', address.slice('field:npc:'.length, -':secret'.length)] : address.split(':');
  const id = rest.join(':');
  const card = Object.hasOwn(CARD_KINDS, kind) ? /** @type {any} */ (veilCardsOf(record, kind).find((c) => CARD_KINDS[kind].idOf(c) === id)) : null;
  if (secret) return { how: 'secret', id: card ? entityIdFor('npc', card) : id, name: String(card?.name || 'someone') };
  const place = kind === 'institution' ? null : placeOf(record, address);
  if (place && place.on !== 'place') return place;
  return { on: 'card', id: card && kind === 'institution' ? entityIdFor('institution', card) : id, name: String(card?.faction || card?.name || card?.title || place?.name || 'a card') };
}

/** One eye, opened or closed. @param {any} record @param {string} address @param {boolean} hide @param {boolean} [follows] @returns {Record<string, Piece>} */
export function eyePiece(record, address, hide, follows) {
  const told = address.startsWith(RUMOR_ADDRESS_PREFIX) ? townRumorWordsOf(withRumoursKept(record, [address.slice(RUMOR_ADDRESS_PREFIX.length)])).find((r) => r.id === address.slice(RUMOR_ADDRESS_PREFIX.length))?.telling : '';
  return { [`eye:${address}`]: { act: /** @type {Act} */ ({ act: hide ? 'hide' : 'show', of: 'eye', ...eyeOf(record, address) }), was: hide ? 'shown' : 'hidden', now: hide ? 'hidden' : 'shown',
    ...(told ? { own: [{ label: W.rumourSaid, now: told, op: 'add' }] } : {}), ...(follows ? { follows } : {}) } };
}

/** @param {'secrets' | 'import' | 'narration'} how @param {boolean} was @param {boolean} on @param {boolean} [follows] @returns {Record<string, Piece>} */
export const switchPiece = (how, was, on, follows) => (was === on ? {} : { [`switch:${how}`]: { act: { act: on ? 'on' : 'off', of: 'switch', how }, was: was ? 'on' : 'off', now: on ? 'on' : 'off', ...(follows ? { follows } : {}) } });

/** "Hide all secrets" as its maker sees it. @param {any} record @param {Share} share @param {string} way */
const drawnOf = (record, { overrides, hideAll }, way) => switchDrawn({ save: typeof hideAll === 'boolean' ? { gallery_share_dm: !hideAll } : {}, overrides, record, way });

/** An eye's press, and "Hide all secrets" where the press turned it. @param {any} record @param {string} address @param {boolean} hide @param {Share} before @param {Share} after @param {string} way @returns {Record<string, Piece>} */
export function eyePressed(record, address, hide, before, after, way) {
  const [was, now] = [drawnOf(record, before, way), drawnOf(record, after, way)];
  return { ...eyePiece(record, address, hide), ...(was === null || now === null ? {} : switchPiece('secrets', was, now, true)) };
}

/**
 * The press of "Hide all secrets": the switch, and every secret and rumour whose own eye it took along.
 * @param {any} record @param {boolean} was as it was drawn @param {boolean} on @param {Share} before @param {Share} after @param {string} way @returns {Record<string, Piece>}
 */
export function hideAllPressed(record, was, on, before, after, way) {
  const secrets = [...new Set([before, after].flatMap((s) => readShareVeil(s.overrides).deltas.map((d) => d.address).filter(isSecretAddress)))];
  const closed = (/** @type {Share} */ s, /** @type {string} */ address) => secretEyeState({ overrides: s.overrides, address, hideAll: s.hideAll, way }).closed;
  const [lifted, lifts] = [liftedRumorIdsOf(before.overrides), liftedRumorIdsOf(after.overrides)];
  return Object.assign(switchPiece('secrets', was, on), ...secrets.filter((a) => closed(before, a) !== closed(after, a)).map((a) => eyePiece(record, a, closed(after, a), true)),
    ...[...lifted].filter((id) => !lifts.has(id)).map((id) => eyePiece(record, `${RUMOR_ADDRESS_PREFIX}${id}`, true, true)));
}

/** The words of a description, which is kept as markup, a paragraph a line. @param {unknown} html */
const wordsOf = (html) => String(html ?? '').replace(/<br\s*\/?>|<\/(?:p|li|h[1-6]|div|blockquote|ul|ol)>/gi, '\n').replace(/<[^>]*>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, '\u2019').replace(/&amp;/g, '&').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
/** A picture by a sign of its own, never by its address. @param {unknown} url */
const signOf = (url) => (url ? `p${[...String(url)].reduce((h, c) => (Math.imul(h, 31) + (c.codePointAt(0) || 0)) >>> 0, 7).toString(36)}` : '');

/** The fields of the shared page. @param {Record<string, unknown>} was @param {Record<string, unknown>} now @returns {Record<string, Piece>} */
export function fieldPieces(was, now) {
  /** @type {Record<string, Piece>} */
  const out = {};
  for (const how of ['title', 'summary', 'description']) {
    const [a, b] = [was[how], now[how]].map((v) => (how === 'description' ? wordsOf(v) : String(v ?? '').trim()));
    if (a !== b) out[`field:${how}`] = { act: { act: 'change', of: 'field', how }, was: a, now: b };
  }
  const [a, b] = [signOf(was.imageUrl), signOf(now.imageUrl)];
  if (a !== b) out.cover = { act: { act: 'change', of: 'cover' }, was: a, now: b };
  return out;
}
