/**
 * Export-only loader for operator messages, consent compliance history and the person's own private messages (263).
 *
 * These records belong in a member's data export, but they are not portable
 * product state and must never be imported into another account. The database
 * RPC projects only the caller's received messages/receipts and their own
 * consent history; this client normalizer keeps that projection closed even if
 * a future RPC accidentally returns an internal dispatch or actor field.
 */
import { supabase, isConfigured } from './supabase.js';

export const OPERATOR_SERVICE_EXPORT_SCHEMA_VERSION = 1;
const MESSAGE_KINDS = new Set(['broadcast', 'direct']);
const MESSAGE_CLASSES = new Set(['service', 'announcement']);
const SENDER_ROLES = new Set(['admin', 'developer', 'system']);
const EMAIL_STATUSES = new Set(['pending', 'sending', 'sent', 'failed', 'skipped']);
const CONSENT_KEYS = new Set(['essential', 'research', 'ai_prose', 'market']);
const CONSENT_SOURCES = new Set(['account', 'unsubscribe', 'system']);

export function emptyOperatorServiceExport() {
  return {
    schemaVersion: OPERATOR_SERVICE_EXPORT_SCHEMA_VERSION,
    importable: false,
    operatorMessages: [],
    consentChanges: [],
  };
}

function nullableString(value) {
  return typeof value === 'string' && value ? value : null;
}

function normalizeMessage(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const id = nullableString(row.id || row.message_id);
  const subject = nullableString(row.subject);
  const body = typeof row.body === 'string' ? row.body : null;
  const kind = row.kind;
  const messageClass = row.class || row.message_class;
  const senderRole = row.sender_role || row.senderRole;
  if (!id || !subject || body == null || !MESSAGE_KINDS.has(kind)
    || !MESSAGE_CLASSES.has(messageClass) || !SENDER_ROLES.has(senderRole)) return null;
  const emailStatus = row.email_status || row.emailStatus;
  return {
    id,
    kind,
    class: messageClass,
    senderRole,
    subject,
    body,
    template: nullableString(row.template || row.template_key),
    createdAt: nullableString(row.created_at || row.createdAt),
    deliveredAt: nullableString(row.delivered_at || row.deliveredAt),
    readAt: nullableString(row.read_at || row.readAt),
    dismissedAt: nullableString(row.dismissed_at || row.dismissedAt),
    emailStatus: EMAIL_STATUSES.has(emailStatus) ? emailStatus : null,
    emailDeliveredAt: nullableString(row.email_delivered_at || row.emailDeliveredAt),
  };
}

function normalizeConsentChange(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const consentKey = nullableString(row.consent_key || row.consentKey);
  const source = row.source;
  const priorValue = row.prior_value ?? row.priorValue;
  const newValue = row.new_value ?? row.newValue;
  if (!CONSENT_KEYS.has(consentKey) || !CONSENT_SOURCES.has(source)
    || typeof priorValue !== 'boolean' || typeof newValue !== 'boolean') return null;
  return {
    consentKey,
    priorValue,
    newValue,
    consentModelVersion: Number.isFinite(Number(row.consent_model_version || row.consentModelVersion))
      ? Number(row.consent_model_version || row.consentModelVersion)
      : null,
    source,
    createdAt: nullableString(row.created_at || row.createdAt),
  };
}

/** Normalize the closed export projection returned by migration 194. */
export function normalizeOperatorServiceExport(value) {
  const raw = Array.isArray(value) && value.length === 1 ? value[0] : value;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return emptyOperatorServiceExport();
  }
  const messageRows = Array.isArray(raw.operator_messages)
    ? raw.operator_messages
    : Array.isArray(raw.operatorMessages) ? raw.operatorMessages : [];
  const consentRows = Array.isArray(raw.consent_changes)
    ? raw.consent_changes
    : Array.isArray(raw.consentChanges) ? raw.consentChanges : [];
  return {
    schemaVersion: OPERATOR_SERVICE_EXPORT_SCHEMA_VERSION,
    importable: false,
    operatorMessages: messageRows.map(normalizeMessage).filter(Boolean),
    consentChanges: consentRows.map(normalizeConsentChange).filter(Boolean),
  };
}

const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

/** What a message carries of an earlier one: its copy, or that it is gone. */
function normalizeForwarded(value) {
  if (!isRecord(value)) return null;
  if (value.gone === true) return { gone: true };
  return { from: nullableString(value.from), at: nullableString(value.at), subject: nullableString(value.subject), body: nullableString(value.body) };
}

/**
 * The person's private messages as they see them, or null where the answer is not one.
 * @param {any} data
 */
function normalizePrivateMessages(data) {
  const raw = Array.isArray(data) && data.length === 1 ? data[0] : data;
  if (!isRecord(raw) || !['anyone', 'id', 'nobody'].includes(raw.who_can_write) || !Array.isArray(raw.blocked) || !Array.isArray(raw.conversations)) return null;
  return {
    whoCanWrite: raw.who_can_write,
    pausedByTicket: typeof raw.paused === 'string' ? raw.paused : null,
    blocked: raw.blocked.filter(isRecord).map((b) => ({ name: nullableString(b.name), at: nullableString(b.at) })),
    conversations: raw.conversations.filter(isRecord).map((c) => ({
      id: nullableString(c.id),
      subject: nullableString(c.subject),
      name: nullableString(c.name),
      archived: c.archived === true,
      messages: (Array.isArray(c.messages) ? c.messages : []).filter(isRecord).map((m) => ({
        id: nullableString(m.id), mine: m.mine === true, body: nullableString(m.body), at: nullableString(m.at), forwarded: normalizeForwarded(m.forwarded),
      })),
    })),
  };
}

/** A server that has no private messages yet (263 not applied) has none to give; every other failure is one. */
async function getMyPrivateMessagesExport() {
  const { data, error } = await supabase.rpc('get_my_mail_export');
  if (error && (error.code === 'PGRST202' || error.code === '42883')) return null;
  const mail = error ? null : normalizePrivateMessages(data);
  if (!mail) {
    throw Object.assign(new Error('The private messages could not be loaded for the export.', { cause: error }), { code: 'account_export_messages' });
  }
  return mail;
}

/**
 * Load the caller's complete service-record export. A configured backend failure
 * is fatal: silently downloading an archive without these records would make the
 * Data & Privacy promise false. Local/unconfigured builds have no server records.
 */
export async function getMyOperatorServiceExport() {
  if (!isConfigured || !supabase) return emptyOperatorServiceExport();
  const [{ data, error }, mail] = await Promise.all([supabase.rpc('get_my_operator_service_export'), getMyPrivateMessagesExport()]);
  // One call reads both records; each is said to have not loaded by its own name (lib/accountData.js :: exportFailureLine).
  const raw = Array.isArray(data) && data.length === 1 ? data[0] : data;
  if (error || !Array.isArray(raw?.operator_messages ?? raw?.operatorMessages)) {
    throw Object.assign(new Error('The messages could not be loaded for the export.', { cause: error }), { code: 'account_export_messages' });
  }
  if (!Array.isArray(raw?.consent_changes ?? raw?.consentChanges)) {
    throw Object.assign(new Error('The consent records could not be loaded for the export.'), { code: 'account_export_consents' });
  }
  return { ...normalizeOperatorServiceExport(data), ...(mail ? { privateMessages: mail } : {}) };
}
