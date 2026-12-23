/**
 * privateMessages.js: THE CALLS OF THE MESSAGES PAGE (MESSAGES 2; the contract of the twenty-sixth chair's order of 2026-12-23).
 *
 * The database owns every rule: who may write to whom, what is shown, what is counted. This module calls its functions and turns
 * their rows into small camel-case shapes; a row outside the closed shape is left out, and an answer that cannot be read is a
 * failure, never an empty box. A refusal is a MailError that carries one of the contract's codes and none of the server's words.
 */
import { isConfigured, supabase } from './supabase.js';

export const MAIL_PAGE_SIZE = 50;
export const MAIL_STATE_LIMIT = 100;
const FOLDERS = new Set(['inbox', 'sent', 'archive']);
const SOURCES = new Set(['person', 'site', 'reply']);
const STATES = new Set(['read', 'unread', 'archived', 'inbox', 'deleted']);
const WHO = new Set(['anyone', 'id', 'nobody']);
const CODES = new Set(['mail_off', 'mail_not_found', 'mail_closed', 'mail_paused', 'mail_wait', 'mail_limit_new', 'mail_limit', 'mail_limit_find', 'mail_limit_report',
  'mail_words', 'mail_body', 'mail_subject', 'mail_forward', 'mail_state', 'mail_gone']);

/** A call that did not end well: `code` is one of the contract's, or `other`. */
export class MailError extends Error {
  /** @param {string} code @param {unknown} [cause] */
  constructor(code, cause) {
    super(code);
    this.name = 'MailError';
    this.code = code;
    this.cause = cause;
  }
}

const text = (/** @type {unknown} */ v) => (typeof v === 'string' ? v : '');
const textOrNull = (/** @type {unknown} */ v) => (typeof v === 'string' && v ? v : null);
const rows = (/** @type {any} */ data) => {
  if (Array.isArray(data)) return data;
  if (data == null) return [];
  throw new MailError('other');
};
const oneRow = (/** @type {any} */ data) => (Array.isArray(data) ? data[0] : data) ?? null;
/** @param {unknown} v @returns {number} */
function whole(v) {
  if (!Number.isInteger(v) || Number(v) < 0) throw new MailError('other');
  return Number(v);
}

/** @param {string} name @param {Record<string, unknown>} [args] @returns {Promise<any>} */
async function call(name, args) {
  if (!isConfigured || !supabase) throw new MailError('other');
  const { data, error } = await (args ? supabase.rpc(name, args) : supabase.rpc(name));
  if (error) {
    const said = text(error.message).trim();
    throw new MailError(CODES.has(said) ? said : 'other', error);
  }
  return data;
}

/** The unread things of the inbox, by where they come from. */
export async function getMyMailCounts() {
  const row = oneRow(await call('get_my_mail_counts'));
  return Object.freeze({ people: whole(row?.people), site: whole(row?.site), replies: whole(row?.replies) });
}

/** One row of a folder, or null for a row outside the closed shape. @param {any} row */
export function normalizeMailRow(row) {
  const id = text(row?.id).trim();
  const source = text(row?.source);
  const at = text(row?.at);
  if (!id || !SOURCES.has(source) || !at) return null;
  const slug = text(row.settlement_slug).trim();
  const settlement = text(row.settlement_name).trim();
  if (source === 'reply' && (!slug || !settlement)) return null;
  return Object.freeze({
    key: `${source}:${id}`, source, id,
    who: text(row.who).trim() || (source === 'site' ? 'SettlementForge' : 'A DM'),
    subject: text(row.subject).trim(), excerpt: text(row.excerpt).trim(), at,
    unread: row.unread === true, archived: row.archived === true,
    kind: text(row.kind), messageClass: text(row.message_class), settlementSlug: slug, settlementName: settlement,
  });
}

/**
 * One page of a folder, newest first. `next` is the cursor of the page after it, or null when this page was short.
 * @param {{ folder: string, source?: string|null, before?: { at: string, key: string }|null, limit?: number }} ask
 */
export async function listMyMail({ folder, source = null, before = null, limit = MAIL_PAGE_SIZE }) {
  if (!FOLDERS.has(folder) || (source !== null && !SOURCES.has(source))) throw new MailError('mail_state');
  const got = rows(await call('list_my_mail', {
    p_folder: folder, p_source: source, p_limit: limit, p_before: before?.at ?? null, p_before_key: before?.key ?? null,
  }));
  const last = got.at(-1);
  return {
    rows: got.map(normalizeMailRow).filter((r) => r !== null),
    next: got.length >= limit && text(last?.at) ? { at: last.at, key: text(last.key) || `${text(last.source)}:${text(last.id)}` } : null,
  };
}

/** @param {any} f */
function forwardedOf(f) {
  if (!f || typeof f !== 'object') return null;
  if (f.gone === true) return Object.freeze({ gone: true, from: '', at: '', subject: '', body: '' });
  return Object.freeze({ gone: false, from: text(f.from).trim() || 'A DM', at: text(f.at), subject: text(f.subject).trim(), body: text(f.body) });
}

/** A conversation, oldest message first; null where the caller is no part of it. @param {string} threadId */
export async function getMyMailThread(threadId) {
  const row = oneRow(await call('get_my_mail_thread', { p_thread: threadId }));
  if (!row) return null;
  if (!text(row.id) || !Array.isArray(row.messages)) throw new MailError('other');
  return Object.freeze({
    id: row.id, subject: text(row.subject).trim(), name: text(row.name).trim() || 'A DM',
    canWrite: row.can_write === true, blocked: row.blocked === true, archived: row.archived === true,
    waits: row.waits === true, byName: row.by_name === true,
    messages: row.messages.filter((/** @type {any} */ m) => text(m?.id)).map((/** @type {any} */ m) => Object.freeze({
      id: m.id, mine: m.mine === true, body: text(m.body), at: text(m.at), reported: m.reported === true, forwarded: forwardedOf(m.forwarded),
    })),
  });
}

/** The public name of the person with this public name or account ID, or null where nobody is found. @param {string} to */
export async function findPersonToWrite(to) {
  const row = rows(await call('find_person_to_write', { p_to: String(to || '').trim() }))[0];
  return textOrNull(text(row?.name).trim());
}

/**
 * Send a message: to a public name or an account ID (a new conversation, with its subject) or into a conversation. `paused` is the
 * number of the ticket this very message paused the sender's messages with, or null.
 * @param {{ key: string, body: string, to?: string|null, thread?: string|null, subject?: string|null, forward?: { source: string, id: string }|null }} m
 */
export async function sendPrivateMessage({ key, body, to = null, thread = null, subject = null, forward = null }) {
  const row = oneRow(await call('send_private_message', {
    p_key: key, p_body: body, p_to: to, p_thread: thread, p_subject: subject,
    p_forward_source: forward?.source ?? null, p_forward_id: forward?.id ?? null,
  }));
  if (!text(row?.thread) || !text(row?.message)) throw new MailError('other');
  return Object.freeze({ thread: row.thread, message: row.message, at: text(row.at), paused: textOrNull(row.paused) });
}

/** Mark, move or delete the caller's own copies; returns how many changed. @param {string} source @param {string[]} ids @param {string} state */
export async function setMyMailState(source, ids, state) {
  if (!SOURCES.has(source) || !STATES.has(state)) throw new MailError('mail_state');
  let changed = 0;
  for (let at = 0; at < ids.length; at += MAIL_STATE_LIMIT) {
    changed += whole(oneRow(await call('set_my_mail_state', { p_source: source, p_ids: ids.slice(at, at + MAIL_STATE_LIMIT), p_state: state })));
  }
  return changed;
}

/** @param {string} threadId */
export async function blockPersonInMail(threadId) { await call('block_person_in_mail', { p_thread: threadId }); }
/** @param {string} blockId */
export async function unblockPersonInMail(blockId) { await call('unblock_person_in_mail', { p_block: blockId }); }

/** The people the caller blocked, by name. */
export async function listMyMailBlocks() {
  return rows(await call('list_my_mail_blocks')).filter((r) => text(r?.id))
    .map((r) => Object.freeze({ id: r.id, name: text(r.name).trim() || 'A DM' }));
}

/** @param {string} messageId @param {string} reason @param {string} note */
export async function reportPrivateMessage(messageId, reason, note) {
  await call('report_private_message', { p_message: messageId, p_reason: reason, p_note: note.trim() || null });
}

/** Who can write to the caller: `anyone`, `id` (people with the account ID) or `nobody`. @param {unknown} v @returns {'anyone'|'id'|'nobody'} */
function who(v) {
  if (!WHO.has(/** @type {string} */ (v))) throw new MailError('other');
  return /** @type {'anyone'|'id'|'nobody'} */ (v);
}

/** Who can write to the caller, their own ID and name, and the number of the ticket their messages are paused by, or null. */
export async function getMyMailSettings() {
  const row = oneRow(await call('get_my_mail_settings'));
  return Object.freeze({ messagesFrom: who(row?.messages_from), accountId: text(row.account_id), publicName: text(row.public_name).trim(), paused: textOrNull(row.paused) });
}

/** @param {'anyone'|'id'|'nobody'} from @returns {Promise<'anyone'|'id'|'nobody'>} what the choice now is */
export async function setMyMailFrom(from) {
  return who(oneRow(await call('set_my_mail_from', { p_from: from })));
}
