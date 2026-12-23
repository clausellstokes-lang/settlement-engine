/**
 * mailBox.js: the calls of the Messages page answered from memory (MESSAGES 2), in the shapes of src/lib/privateMessages.js. Every
 * call is a spy; a test hands in what must answer otherwise.
 */
import { vi } from 'vitest';

export const mailRow = (over = {}) => {
  const row = { source: 'person', id: 't1', who: 'BenOfTheHill', subject: 'Your crisis', excerpt: 'I ran it last night.',
    at: '2026-12-22T18:20:00.000Z', unread: true, archived: false, kind: '', messageClass: '', settlementSlug: '', settlementName: '', ...over };
  return { ...row, key: `${row.source}:${row.id}` };
};
export const SITE_ROW = mailRow({ source: 'site', id: 'direct-1', who: 'SettlementForge', subject: 'A note about your gallery item',
  excerpt: 'Please reply with context.', at: '2026-08-02T12:00:00.000Z', kind: 'direct', messageClass: 'service' });
export const REPLY_ROW = mailRow({ source: 'reply', id: 'n1', who: 'BenOfTheHill', subject: '', excerpt: '@Ann_Writes agreed.',
  at: '2026-12-16T09:00:00Z', kind: 'reply', settlementSlug: 'harrowmere-x1', settlementName: 'Harrowmere' });
export const MENTION_ROW = mailRow({ source: 'reply', id: 'n2', who: 'A DM', subject: '', excerpt: 'Hi @Ann_Writes.', unread: false,
  at: '2026-12-16T08:00:00Z', kind: 'mention', settlementSlug: 'elsewhere-x2', settlementName: 'Elsewhere' });
export const SITE_MESSAGE = Object.freeze({ id: 'direct-1', kind: 'direct', messageClass: 'service', senderRole: 'admin',
  subject: 'A note about your gallery item', body: '<img src=x onerror=alert(1)>\nPlease reply with context.',
  createdAt: '2026-08-02T12:00:00.000Z', deliveredAt: null, readAt: null, dismissedAt: null });
export const THREAD = Object.freeze({
  id: 't1', subject: 'Your crisis', name: 'BenOfTheHill', canWrite: true, blocked: false, archived: false, waits: false, byName: false,
  messages: [
    { id: 'm1', mine: true, body: '<p>Do tell me how it went.</p>', at: '2026-12-21T10:00:00Z', reported: false, forwarded: null },
    { id: 'm2', mine: false, body: '<p>I ran it <b>last night</b>.</p>', at: '2026-12-22T18:20:00Z', reported: false, forwarded: null },
  ],
});
export const counts = (people = 0, site = 0, replies = 0) => ({ people, site, replies });

/** @param {any[]} rows the inbox's rows @param {Record<string, any>} [over] */
export function mailBox(rows = [], over = {}) {
  const unread = (/** @type {string} */ s) => rows.filter((r) => r.source === s && r.unread).length;
  return {
    getMyMailCounts: vi.fn().mockResolvedValue(counts(unread('person'), unread('site'), unread('reply'))),
    listMyMail: vi.fn(async ({ folder, source }) => ({ rows: folder === 'inbox' ? rows.filter((r) => !source || r.source === source) : [], next: null })),
    getMyMailThread: vi.fn().mockResolvedValue(THREAD),
    findPersonToWrite: vi.fn().mockResolvedValue(null),
    sendPrivateMessage: vi.fn().mockResolvedValue({ thread: 't1', message: 'm9', at: '2026-12-23T08:00:00Z', paused: null }),
    setMyMailState: vi.fn(async (_s, ids) => ids.length),
    blockPersonInMail: vi.fn().mockResolvedValue(undefined),
    unblockPersonInMail: vi.fn().mockResolvedValue(undefined),
    listMyMailBlocks: vi.fn().mockResolvedValue([]),
    reportPrivateMessage: vi.fn().mockResolvedValue(undefined),
    getMyMailSettings: vi.fn().mockResolvedValue({ messagesFrom: 'anyone', accountId: 'SF-7654321', publicName: 'Ann_Writes', paused: null }),
    setMyMailFrom: vi.fn(async (from) => from),
    ...over,
  };
}
