/**
 * galleryCommentReplies.js: the client of migration 221 (COMMUNITY REPLIES 1, half R1): a reply to a Gallery comment, the @ list
 * of a settlement, and the caller's own notices of replies and @names.
 *
 * The database owns every rule: who may reply, who may be named, who is told, what a notice shows (221's header). This module
 * only calls the RPCs and normalizes their rows into small camel-case shapes; it adds no word a reader sees beyond the ones the
 * comment and message clients already print.
 */
import { isConfigured, supabase } from './supabase.js';

export const GALLERY_COMMENT_NOTICE_PAGE_SIZE = 50;
const NOTICE_KINDS = new Set(['reply', 'mention']);
// 075's public name: letters, digits and underscores, 3 to 24 (the server matches an @name by the same rule).
const PUBLIC_NAME = /^[A-Za-z0-9_]{3,24}$/;

function text(value) {
  return typeof value === 'string' ? value : '';
}

function nullableText(value) {
  return typeof value === 'string' && value ? value : null;
}

function rows(data) {
  return Array.isArray(data) ? data : [];
}

function requireClient() {
  if (!isConfigured || !supabase) {
    throw new Error('Messages are unavailable in this environment.');
  }
  return supabase;
}

/** Reply to a comment (or to a reply: the server files it under the thread's top comment). Returns the reply's id. */
export async function replyToGalleryComment(commentId, body) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('reply_gallery_comment', {
    target_comment_id: commentId,
    reply_body: body,
  });
  if (error) throw new Error(error.message || 'Comment failed');
  return data;
}

/** The public names a signed-in reader may @name on a settlement (the caller left out). Never throws: none on failure. */
export async function fetchGalleryCommentMentionNames(settlementId) {
  if (!isConfigured || !settlementId) return [];
  const { data, error } = await supabase.rpc('list_gallery_comment_mention_names', { target_settlement_id: settlementId });
  if (error) return [];
  const seen = new Set();
  const names = [];
  for (const row of rows(data)) {
    const name = text(row?.name).trim();
    if (!PUBLIC_NAME.test(name) || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    names.push(name);
  }
  return names;
}

/** Normalize one notice row; a row outside the closed shape fails closed. */
export function normalizeGalleryCommentNotice(row) {
  if (!row || typeof row !== 'object') return null;
  const id = text(row.id).trim();
  const kind = text(row.kind).trim();
  const settlementName = text(row.settlement_name).trim();
  const settlementSlug = text(row.settlement_slug).trim();
  const authorLabel = text(row.author_label).trim();
  if (!id || !NOTICE_KINDS.has(kind) || !settlementName || !settlementSlug || !authorLabel) return null;
  return Object.freeze({
    id,
    kind,
    settlementName,
    settlementSlug,
    authorLabel,
    excerpt: text(row.excerpt),
    createdAt: nullableText(row.created_at),
    readAt: nullableText(row.read_at),
  });
}

/** The caller's own notices, newest first. */
export async function listMyGalleryCommentNotices({ limit = GALLERY_COMMENT_NOTICE_PAGE_SIZE } = {}) {
  const pageLimit = Number(limit);
  if (!Number.isInteger(pageLimit) || pageLimit < 1 || pageLimit > 100) {
    throw new Error('Messages require a page limit from 1 to 100.');
  }
  const client = requireClient();
  const { data, error } = await client.rpc('list_my_gallery_comment_notices', { p_limit: pageLimit });
  if (error) throw error;
  return rows(data).map(normalizeGalleryCommentNotice).filter(Boolean);
}

/** The caller's unread notices, counted by the server (not merely the loaded page). */
export async function getMyGalleryCommentNoticeUnreadCount() {
  const client = requireClient();
  const { data, error } = await client.rpc('get_my_gallery_comment_notice_unread_count');
  if (error) throw error;
  const value = Number(Array.isArray(data) ? data[0] : data);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error('Messages returned an invalid unread count.');
  }
  return value;
}

/** Mark one of the caller's notices read; returns when it was read. */
export async function markGalleryCommentNoticeRead(noticeId) {
  const id = text(noticeId).trim();
  if (!id) throw new Error('A message id is required.');
  const client = requireClient();
  const { data, error } = await client.rpc('mark_gallery_comment_notice_read', { p_notice_id: id });
  if (error) throw error;
  return nullableText(Array.isArray(data) ? data[0] : data) || new Date().toISOString();
}

/** Clear one of the caller's notices. */
export async function clearGalleryCommentNotice(noticeId) {
  const id = text(noticeId).trim();
  if (!id) throw new Error('A message id is required.');
  const client = requireClient();
  const { error } = await client.rpc('clear_gallery_comment_notice', { p_notice_id: id });
  if (error) throw error;
}
