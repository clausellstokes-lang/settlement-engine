/**
 * privateMessages.test.js: THE CALLS OF THE MESSAGES PAGE (MESSAGES 2): each call's name and arguments letter for letter as the
 * contract gives them, its answer in one closed shape, and a failure for an answer that cannot be read.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();
const backend = vi.hoisted(() => ({ isConfigured: true }));
vi.mock('../../src/lib/supabase.js', () => ({
  get isConfigured() { return backend.isConfigured; },
  supabase: { rpc: (...args) => rpc(...args) },
}));

import * as mail from '../../src/lib/privateMessages.js';
import { getMyOperatorMessage } from '../../src/lib/operatorMessages.js';
import { refusalWords } from '../../src/copy/privateMessages.js';

const answer = (data) => rpc.mockResolvedValue({ data, error: null });
const refuse = (message) => rpc.mockResolvedValue({ data: null, error: { message } });
const row = (over = {}) => ({ key: 'person:t1', source: 'person', id: 't1', who: 'Ben', subject: 'S', excerpt: 'E', at: '2026-12-22T18:20:00Z',
  unread: true, archived: false, kind: null, message_class: null, settlement_slug: null, settlement_name: null, ...over });
beforeEach(() => { rpc.mockReset(); backend.isConfigured = true; });

describe('the counts', () => {
  it('are asked for in one call and read whole', async () => {
    answer([{ people: 2, site: 1, replies: 0 }]);
    expect(await mail.getMyMailCounts()).toEqual({ people: 2, site: 1, replies: 0 });
    expect(rpc.mock.calls).toEqual([['get_my_mail_counts']]);
  });
  it.each([[null], [[]], [[{ people: 1, site: 1 }]], [[{ people: -1, site: 0, replies: 0 }]], [[{ people: '3', site: 0, replies: 0 }]]])('%j is a failure, never a zero', async (data) => {
    answer(data);
    await expect(mail.getMyMailCounts()).rejects.toMatchObject({ code: 'other' });
  });
});

describe('the list', () => {
  it('asks for a folder, a source and a page, and hands on the cursor of the last row', async () => {
    const full = Array.from({ length: 50 }, (_, i) => row({ id: `t${i}`, key: `person:t${i}` }));
    answer(full);
    const page = await mail.listMyMail({ folder: 'inbox' });
    expect(rpc).toHaveBeenLastCalledWith('list_my_mail', { p_folder: 'inbox', p_source: null, p_limit: 50, p_before: null, p_before_key: null });
    expect(page.rows).toHaveLength(50);
    expect(page.next).toEqual({ at: '2026-12-22T18:20:00Z', key: 'person:t49' });
    answer([row()]);
    const last = await mail.listMyMail({ folder: 'archive', source: 'person', before: page.next });
    expect(rpc).toHaveBeenLastCalledWith('list_my_mail', { p_folder: 'archive', p_source: 'person', p_limit: 50, p_before: '2026-12-22T18:20:00Z', p_before_key: 'person:t49' });
    expect(last.next).toBeNull();
  });
  it('leaves out a row outside the closed shape, and keeps the cursor of the page as it came', async () => {
    answer([row(), row({ source: 'other' }), row({ id: '' }), row({ at: null }), row({ source: 'reply', id: 'n1' }),
      row({ source: 'reply', id: 'n2', settlement_slug: 's', settlement_name: 'Town', kind: 'reply' })]);
    const page = await mail.listMyMail({ folder: 'inbox', limit: 6 });
    expect(page.rows.map((r) => r.key)).toEqual(['person:t1', 'reply:n2']);
    expect(page.next).not.toBeNull();
    expect(page.rows[1]).toMatchObject({ settlementSlug: 's', settlementName: 'Town', kind: 'reply' });
  });
  it('refuses a folder or a source that is none, without a call', async () => {
    await expect(mail.listMyMail({ folder: 'all' })).rejects.toMatchObject({ code: 'mail_state' });
    await expect(mail.listMyMail({ folder: 'inbox', source: 'x' })).rejects.toMatchObject({ code: 'mail_state' });
    expect(rpc).not.toHaveBeenCalled();
  });
  it('an answer that is no list is a failure, never an empty box', async () => {
    answer({ rows: [] });
    await expect(mail.listMyMail({ folder: 'inbox' })).rejects.toMatchObject({ code: 'other' });
  });
});

describe('a conversation', () => {
  it('is read in the page\'s shape; the copy of a message gone says so', async () => {
    answer({ id: 't1', subject: 'S', name: 'Ben', can_write: true, blocked: false, archived: true, waits: true, by_name: false, messages: [
      { id: 'm1', mine: true, body: '<p>a</p>', at: 'x', reported: false, forwarded: null },
      { id: 'm2', mine: false, body: '<p>b</p>', at: 'y', reported: true, forwarded: { gone: true } },
      { id: 'm3', mine: false, body: '', at: 'z', reported: false, forwarded: { from: 'Ann', at: 'w', subject: 'T', body: '<p>c</p>' } }] });
    const thread = await mail.getMyMailThread('t1');
    expect(rpc).toHaveBeenCalledWith('get_my_mail_thread', { p_thread: 't1' });
    expect(thread).toMatchObject({ canWrite: true, blocked: false, archived: true, waits: true, byName: false });
    answer({ id: 't1', subject: 'S', name: 'Ben', can_write: true, by_name: true, messages: [] });
    expect(await mail.getMyMailThread('t1')).toMatchObject({ waits: false, byName: true });
    expect(thread.messages[1]).toMatchObject({ reported: true, forwarded: { gone: true } });
    expect(thread.messages[2].forwarded).toMatchObject({ gone: false, from: 'Ann', subject: 'T' });
  });
  it('that is not the caller\'s is null', async () => { answer(null); expect(await mail.getMyMailThread('t1')).toBeNull(); });
});

describe('writing', () => {
  it('looks up a public name or an account ID, spaces trimmed; one name, or null', async () => {
    answer([{ name: 'Ben' }]);
    expect(await mail.findPersonToWrite(' sf-1234567 ')).toBe('Ben');
    expect(rpc).toHaveBeenCalledWith('find_person_to_write', { p_to: 'sf-1234567' });
    expect(await mail.findPersonToWrite('BEN')).toBe('Ben');
    expect(rpc).toHaveBeenLastCalledWith('find_person_to_write', { p_to: 'BEN' });
    answer([]);
    expect(await mail.findPersonToWrite('SF-0')).toBeNull();
  });
  it('sends a new message, an answer and a forward, each with its key', async () => {
    answer([{ thread: 't1', message: 'm1', at: 'x' }]);
    await mail.sendPrivateMessage({ key: 'k1', body: '<p>a</p>', to: 'SF-1', subject: 'S' });
    expect(rpc).toHaveBeenLastCalledWith('send_private_message', { p_key: 'k1', p_body: '<p>a</p>', p_to: 'SF-1', p_thread: null, p_subject: 'S', p_forward_source: null, p_forward_id: null });
    await mail.sendPrivateMessage({ key: 'k2', body: '<p>b</p>', thread: 't1' });
    expect(rpc).toHaveBeenLastCalledWith('send_private_message', { p_key: 'k2', p_body: '<p>b</p>', p_to: null, p_thread: 't1', p_subject: null, p_forward_source: null, p_forward_id: null });
    expect(await mail.sendPrivateMessage({ key: 'k3', body: '', to: 'SF-1', subject: 'S', forward: { source: 'site', id: 's1' } })).toEqual({ thread: 't1', message: 'm1', at: 'x', paused: null });
    expect(rpc.mock.lastCall[1]).toMatchObject({ p_forward_source: 'site', p_forward_id: 's1' });
  });
  it('hands on the number of the ticket the send was paused by', async () => {
    answer([{ thread: 't1', message: 'm1', at: 'x', paused: 'SF-000123' }]);
    expect(await mail.sendPrivateMessage({ key: 'k', body: 'a', thread: 't1' })).toMatchObject({ paused: 'SF-000123' });
  });
  it('an answer with no message in it is a failure', async () => {
    answer([]);
    await expect(mail.sendPrivateMessage({ key: 'k', body: 'a', thread: 't' })).rejects.toMatchObject({ code: 'other' });
  });
});

describe('acts and settings', () => {
  it('marks at most 100 things a call and adds up what changed', async () => {
    rpc.mockResolvedValueOnce({ data: 100, error: null }).mockResolvedValueOnce({ data: 30, error: null });
    expect(await mail.setMyMailState('person', Array.from({ length: 130 }, (_, i) => `t${i}`), 'archived')).toBe(130);
    expect(rpc.mock.calls.map(([, a]) => a.p_ids.length)).toEqual([100, 30]);
    expect(rpc.mock.calls[0][1]).toMatchObject({ p_source: 'person', p_state: 'archived' });
    await expect(mail.setMyMailState('person', ['t'], 'gone')).rejects.toMatchObject({ code: 'mail_state' });
  });
  it('blocks, unblocks, lists the blocked and reports by the contract\'s names', async () => {
    answer(null);
    await mail.blockPersonInMail('t1');
    await mail.unblockPersonInMail('b1');
    await mail.reportPrivateMessage('m1', 'spam', '  ');
    expect(rpc.mock.calls).toEqual([['block_person_in_mail', { p_thread: 't1' }], ['unblock_person_in_mail', { p_block: 'b1' }],
      ['report_private_message', { p_message: 'm1', p_reason: 'spam', p_note: null }]]);
    answer([{ id: 'b1', name: 'Ben', at: 'x' }, { name: 'no id' }]);
    expect(await mail.listMyMailBlocks()).toEqual([{ id: 'b1', name: 'Ben' }]);
  });
  it('reads and sets who can write; an answer that is none of the three is a failure', async () => {
    answer([{ messages_from: 'id', account_id: 'SF-1', public_name: 'Ben' }]);
    expect(await mail.getMyMailSettings()).toEqual({ messagesFrom: 'id', accountId: 'SF-1', publicName: 'Ben', paused: null });
    answer([{ messages_from: 'id', account_id: 'SF-1', public_name: 'Ben', paused: 'SF-000123' }]);
    expect(await mail.getMyMailSettings()).toMatchObject({ paused: 'SF-000123' });
    answer('nobody');
    expect(await mail.setMyMailFrom('nobody')).toBe('nobody');
    expect(rpc).toHaveBeenLastCalledWith('set_my_mail_from', { p_from: 'nobody' });
    for (const bad of [null, true, 'all']) {
      answer(bad);
      await expect(mail.setMyMailFrom('anyone')).rejects.toMatchObject({ code: 'other' });
      answer([{ messages_from: bad, account_id: 'SF-1', public_name: 'Ben' }]);
      await expect(mail.getMyMailSettings()).rejects.toMatchObject({ code: 'other' });
    }
  });
  it('a message of the site is read whole by its own id', async () => {
    answer([{ id: 's1', kind: 'direct', message_class: 'service', sender_role: 'admin', subject: 'S', body: 'B', created_at: '2026-08-01T12:00:00Z' }]);
    expect(await getMyOperatorMessage('s1')).toMatchObject({ id: 's1', kind: 'direct', subject: 'S', body: 'B' });
    expect(rpc.mock.lastCall[0]).toBe('get_my_operator_message');
  });
});

describe('a refusal', () => {
  it.each(['mail_off', 'mail_not_found', 'mail_closed', 'mail_paused', 'mail_limit_new', 'mail_limit', 'mail_limit_find', 'mail_limit_report', 'mail_words',
    'mail_body', 'mail_subject', 'mail_forward', 'mail_state', 'mail_gone'])('%s is handed on by its code', async (code) => {
    refuse(code);
    await expect(mail.sendPrivateMessage({ key: 'k', body: 'a', thread: 't' })).rejects.toMatchObject({ name: 'MailError', code });
  });
  it('words the site does not take are refused as a message, never as a comment', () => {
    expect(refusalWords('mail_words')).toBe("That wording cannot be sent. If this is wrong, write to Support.");
  });
  it('any other error, and a site with no backend, read `other`', async () => {
    refuse('permission denied for function send_private_message');
    await expect(mail.getMyMailCounts()).rejects.toMatchObject({ code: 'other', message: 'other' });
    backend.isConfigured = false;
    await expect(mail.getMyMailCounts()).rejects.toMatchObject({ code: 'other' });
  });
});
