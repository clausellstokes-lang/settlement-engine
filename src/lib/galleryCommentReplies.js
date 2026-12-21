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
    throw new Error('Messages did not load.');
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

// ── R1b: the order, the pages and the pin (the chair's order of 09:25 UTC on 2026-12-16) ──────────────────────────────
export const GALLERY_COMMENT_ORDERS = Object.freeze(['top', 'newest']);
export const GALLERY_COMMENT_PAGE_SIZE = 20;

function count(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : 0;
}

/** One row of a comment page or a replies page, in the comment client's shape, with the order's fields. */
export function normalizeGalleryCommentRow(row) {
  return {
    id: row.id,
    moderated: !!row.moderated,
    body: String(row.body || ''),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    canDelete: !!row.can_delete,
    // A removed row keeps no name, even if one arrives (MAKERS 1, READER 1's nit): its head names and links no one.
    authorLabel: row.moderated ? '' : (row.author_label || 'A DM'),
    replyToId: row.reply_to_id || null,
    threadId: row.thread_id || null,
    isMaker: !row.moderated && row.is_maker === true,
    isPinned: !row.moderated && row.is_pinned === true,
    likeCount: count(row.like_count),
    replyCount: row.reply_to_id ? null : count(row.reply_count),
    // A pinned reply's head: the name it answers as the page shows it (null on every other row).
    answeringLabel: typeof row.answering_label === 'string' && row.answering_label ? row.answering_label : null,
  };
}

/**
 * One page of a settlement's comments: the pinned comment first (first page only), then up to 20 top comments after `after`,
 * each followed by its first replies. `nextAfter` is the cursor of the page's last unpinned top comment, or null when the page
 * was short (no more to load).
 */
export async function fetchGalleryCommentPage(settlementId, { order = 'top', after = null } = {}) {
  if (!GALLERY_COMMENT_ORDERS.includes(order)) throw new Error('Unknown order');
  if (!isConfigured || !settlementId) return { comments: [], nextAfter: null };
  const { data, error } = await supabase.rpc('list_gallery_comments', {
    target_settlement_id: settlementId,
    p_order: order,
    p_after_likes: after ? after.likeCount : null,
    p_after_created_at: after ? after.createdAt : null,
    p_after_id: after ? after.id : null,
  });
  if (error) throw new Error(error.message || 'Comment failed');
  const comments = rows(data).map(normalizeGalleryCommentRow);
  return { comments, nextAfter: commentPageCursor(comments) };
}

/** The cursor after a page of comment rows: its last unpinned top comment, or null when the page was short (no more to load). */
export function commentPageCursor(comments) {
  const stream = (Array.isArray(comments) ? comments : []).filter((c) => !c.replyToId && !c.isPinned);
  const last = stream.at(-1);
  return stream.length >= GALLERY_COMMENT_PAGE_SIZE && last
    ? { likeCount: last.likeCount, createdAt: last.createdAt, id: last.id }
    : null;
}

/** A comment's further replies, 20 at a time, oldest first, after the last reply shown. */
export async function fetchGalleryCommentReplies(commentId, after = null) {
  if (!isConfigured || !commentId) return { replies: [], nextAfter: null };
  const { data, error } = await supabase.rpc('list_gallery_comment_replies', {
    target_comment_id: commentId,
    p_after_created_at: after ? after.createdAt : null,
    p_after_id: after ? after.id : null,
  });
  if (error) throw new Error(error.message || 'Comment failed');
  const replies = rows(data).map(normalizeGalleryCommentRow);
  const last = replies.at(-1);
  return {
    replies,
    nextAfter: replies.length >= GALLERY_COMMENT_PAGE_SIZE && last ? { createdAt: last.createdAt, id: last.id } : null,
  };
}

/** The maker pins one of their settlement's comments (the server checks who and which). */
export async function pinGalleryComment(commentId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('pin_gallery_comment', { target_comment_id: commentId });
  if (error) throw new Error(error.message || 'Comment failed');
}

/** The maker takes the pin off. */
export async function unpinGalleryComment(commentId) {
  if (!isConfigured) throw new Error('Supabase not configured');
  const { error } = await supabase.rpc('unpin_gallery_comment', { target_comment_id: commentId });
  if (error) throw new Error(error.message || 'Comment failed');
}
