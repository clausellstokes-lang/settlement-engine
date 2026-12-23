/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SITE_MESSAGE, SITE_ROW, counts, mailBox, mailRow } from '../helpers/mailBox.js';

const storeState = {
  auth: { user: { id: 'user-a' }, session: { access_token: 'session-a' }, loading: false },
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import OperatorMessagesProvider, { useOperatorMessages } from '../../src/components/account/OperatorMessagesProvider.jsx';
import AccountMessagesSection from '../../src/components/account/AccountMessagesSection.jsx';

afterEach(cleanup);
beforeEach(() => {
  storeState.auth = { user: { id: 'user-a' }, session: { access_token: 'session-a' }, loading: false };
});

/**
 * RE-AIMED (MESSAGES 2, 2026-12-23): the provider holds the counts alone, the page its lists, all by the one set of calls of
 * src/lib/privateMessages.js. Every guard this file held stands, on the new calls.
 */
const show = (mail, { probe = true, onReply, readSiteMessage = vi.fn().mockResolvedValue(SITE_MESSAGE) } = {}) => (
  <OperatorMessagesProvider mail={mail} readSiteMessage={readSiteMessage}>
    {probe && <CountProbe />}
    <AccountMessagesSection onReply={onReply} />
  </OperatorMessagesProvider>
);
const focusWindow = () => act(async () => { window.dispatchEvent(new Event('focus')); });
const SITE_NAME = /A note about your gallery item, unread/i;

function CountProbe() {
  const { unreadCount } = useOperatorMessages();
  return <output aria-label="Unread probe">{unreadCount}</output>;
}
const probe = () => screen.getByLabelText('Unread probe').textContent;

describe('Account Messages reader', () => {
  it('at a page\'s load the provider asks for the counts alone, once', async () => {
    const mail = mailBox([SITE_ROW]);
    render(<OperatorMessagesProvider mail={mail}><CountProbe /></OperatorMessagesProvider>);
    await waitFor(() => expect(probe()).toBe('1'));
    const called = Object.entries(mail).filter(([, fn]) => fn.mock.calls.length).map(([name, fn]) => [name, fn.mock.calls.length]);
    expect(called).toEqual([['getMyMailCounts', 1]]);
    await focusWindow();
    expect(mail.getMyMailCounts).toHaveBeenCalledTimes(2);
    expect(mail.listMyMail).not.toHaveBeenCalled();
  });

  it('does not clear on section visit, marks only on open, escapes body text, and offers direct reply', async () => {
    const mail = mailBox([SITE_ROW]);
    const onReply = vi.fn();
    render(show(mail, { onReply }));

    const row = await screen.findByRole('button', { name: SITE_NAME });
    expect(mail.setMyMailState).not.toHaveBeenCalled();
    await waitFor(() => expect(probe()).toBe('1'));

    mail.getMyMailCounts.mockResolvedValue(counts());
    fireEvent.click(row);
    expect(await screen.findByText('<img src=x onerror=alert(1)>', { exact: false })).toBeTruthy();
    expect(document.querySelector('img')).toBeNull();
    await waitFor(() => expect(mail.setMyMailState).toHaveBeenCalledWith('site', ['direct-1'], 'read'));
    await waitFor(() => expect(probe()).toBe('0'));

    fireEvent.click(screen.getByRole('button', { name: /^Reply in Support$/i }));
    expect(onReply).toHaveBeenCalledWith(expect.objectContaining({ id: 'direct-1', kind: 'direct' }));
  });

  it('keeps a late account-A response out of account B', async () => {
    let resolveA;
    let countA;
    const mail = mailBox([], {
      listMyMail: vi.fn()
        .mockImplementationOnce(() => new Promise(resolve => { resolveA = resolve; }))
        .mockResolvedValue({ rows: [{ ...SITE_ROW, id: 'direct-b', key: 'site:direct-b', subject: 'For B', unread: false }], next: null }),
      getMyMailCounts: vi.fn()
        .mockImplementationOnce(() => new Promise(resolve => { countA = resolve; }))
        .mockResolvedValue(counts()),
    });
    const view = render(show(mail));
    storeState.auth = { user: { id: 'user-b' }, session: { access_token: 'session-b' }, loading: false };
    view.rerender(show(mail));
    expect(await screen.findByText('For B')).toBeTruthy();
    await act(async () => { resolveA({ rows: [SITE_ROW], next: null }); countA(counts(0, 7)); });
    expect(screen.queryByText('A note about your gallery item')).toBeNull();
    expect(screen.getByText('For B')).toBeTruthy();
    expect(probe()).toBe('0');
  });

  it('uses the server\'s count rather than under-counting the loaded page', async () => {
    const mail = mailBox([SITE_ROW], { getMyMailCounts: vi.fn().mockResolvedValueOnce(counts(0, 137)).mockResolvedValue(counts(0, 136)) });
    render(show(mail));
    await waitFor(() => expect(probe()).toBe('137'));
    fireEvent.click(await screen.findByRole('button', { name: SITE_NAME }));
    await waitFor(() => expect(probe()).toBe('136'));
  });

  it('loads the pages below with the whole cursor of the page above', async () => {
    const next = { at: '2026-08-01T00:00:00Z', key: 'site:last' };
    const older = { ...SITE_ROW, id: 'older', key: 'site:older', subject: 'The oldest loaded message', at: '2026-07-01T00:00:00Z' };
    const mail = mailBox([], { listMyMail: vi.fn().mockResolvedValueOnce({ rows: [SITE_ROW], next }).mockResolvedValueOnce({ rows: [SITE_ROW, older], next: null }) });
    render(show(mail));
    fireEvent.click(await screen.findByRole('button', { name: 'Show earlier messages' }));
    expect(await screen.findByText('The oldest loaded message')).toBeTruthy();
    expect(mail.listMyMail).toHaveBeenNthCalledWith(2, { folder: 'inbox', source: null, before: next });
    expect(screen.getAllByText('A note about your gallery item')).toHaveLength(1); // a row already shown is not shown twice
    expect(screen.queryByRole('button', { name: 'Show earlier messages' })).toBeNull();
  });

  it('does not start an old-cursor page while a shifted first-page refresh is active', async () => {
    // pages of three, newest first, each with the cursor of its own last row
    const page = (newest) => {
      const rows = [0, 1, 2].map(n => mailRow({ id: `${newest - n}`, subject: `Message ${newest - n}`, at: new Date(Date.parse('2026-08-02T12:00:00Z') + (newest - n) * 1000).toISOString() }));
      return { rows, next: { at: rows[2].at, key: rows[2].key } };
    };
    let release;
    const mail = mailBox([], { listMyMail: vi.fn()
      .mockResolvedValueOnce(page(200))
      .mockImplementationOnce(() => new Promise(resolve => { release = resolve; }))
      .mockResolvedValueOnce({ rows: [], next: null }) });
    render(show(mail));
    const loadMore = await screen.findByRole('button', { name: 'Show earlier messages' });
    await focusWindow();
    expect(mail.listMyMail).toHaveBeenCalledTimes(2);
    expect(loadMore.disabled).toBe(true);
    fireEvent.click(loadMore);
    expect(mail.listMyMail).toHaveBeenCalledTimes(2);

    await act(async () => { release(page(201)); });
    expect(await screen.findByText('Message 201')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show earlier messages' }));
    await waitFor(() => expect(mail.listMyMail).toHaveBeenCalledTimes(3));
    // the row the shift pushed off the first page stays shown, and the next page begins under the last row shown
    expect([...document.querySelectorAll('.mail-row__subject')].map(el => el.textContent)).toEqual(['Message 201', 'Message 200', 'Message 199', 'Message 198']);
    expect(mail.listMyMail.mock.calls[2][0].before.key).toBe('person:198');
  });

  it('does not let a delayed refresh resurrect an unread row or count', async () => {
    let releaseRows;
    let releaseCount;
    const read = { ...SITE_ROW, unread: false };
    const mail = mailBox([SITE_ROW], {
      listMyMail: vi.fn().mockResolvedValueOnce({ rows: [SITE_ROW], next: null })
        .mockImplementationOnce(() => new Promise(resolve => { releaseRows = resolve; }))
        .mockResolvedValue({ rows: [read], next: null }),
      getMyMailCounts: vi.fn().mockResolvedValueOnce(counts(0, 1))
        .mockImplementationOnce(() => new Promise(resolve => { releaseCount = resolve; }))
        .mockResolvedValue(counts()),
    });
    render(show(mail));
    const row = await screen.findByRole('button', { name: SITE_NAME });
    await waitFor(() => expect(probe()).toBe('1'));
    await focusWindow();
    expect(mail.listMyMail).toHaveBeenCalledTimes(2);
    fireEvent.click(row);
    await waitFor(() => expect(probe()).toBe('0'));
    await act(async () => { releaseRows({ rows: [SITE_ROW], next: null }); releaseCount(counts(0, 1)); });
    expect(probe()).toBe('0');
    fireEvent.click(screen.getByRole('button', { name: 'Back to messages' }));
    expect(await screen.findByRole('button', { name: /A note about your gallery item$/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: SITE_NAME })).toBeNull();
  });

  it('a message opened is marked read once and the number falls by exactly one, before the server answers', async () => {
    let release;
    const mail = mailBox([SITE_ROW], {
      getMyMailCounts: vi.fn().mockResolvedValue(counts(2, 1)),
      setMyMailState: vi.fn(() => new Promise(resolve => { release = resolve; })),
    });
    render(show(mail));
    await waitFor(() => expect(probe()).toBe('3'));
    const row = await screen.findByRole('button', { name: SITE_NAME });
    fireEvent.click(row);
    await waitFor(() => expect(probe()).toBe('2'));
    expect(mail.setMyMailState).toHaveBeenCalledTimes(1);
    mail.getMyMailCounts.mockResolvedValue(counts(2, 0));
    await act(async () => { release(1); });
    expect(probe()).toBe('2');
    expect(mail.setMyMailState).toHaveBeenCalledTimes(1);
  });

  // NEW WORDS 13, rows 910, 927, 965, 966.
  it('a list that fails prints the page\'s own line, and asks again on the press', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mail = mailBox([], { listMyMail: vi.fn().mockRejectedValueOnce(new Error('other')).mockResolvedValue({ rows: [SITE_ROW], next: null }) });
    render(show(mail));
    const alert = await screen.findByRole('alert');
    expect(alert.querySelector('span').textContent).toBe('Your messages did not load.');
    expect(screen.queryByText(/^No messages/)).toBeNull(); // anchored: the failure above stands in the list's place
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: SITE_NAME })).toBeTruthy();
    log.mockRestore();
  });

  it('a message that does not load says so and stays unread; one that loads names who sent it, and no desk', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mail = mailBox([SITE_ROW]);
    render(show(mail, { readSiteMessage: vi.fn().mockRejectedValueOnce(new Error('other')).mockResolvedValue(SITE_MESSAGE) }));
    fireEvent.click(await screen.findByRole('button', { name: SITE_NAME }));
    expect((await screen.findByRole('alert')).textContent).toBe('This message did not load.');
    expect(mail.setMyMailState).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect((await screen.findByText('SettlementForge')).textContent).toBe('SettlementForge');
    log.mockRestore();
  });

  it('an empty page says what belongs on it', async () => {
    render(show(mailBox()));
    expect(await screen.findByText('No messages. What people and SettlementForge write to you, and replies to your comments, appear here.')).toBeTruthy();
  });

  it('keeps the reality/fiction firewall and raw-HTML seam structural', () => {
    const read = (file) => readFileSync(resolve(process.cwd(), `src/components/account/${file}`), 'utf8');
    const source = read('AccountMessagesSection.jsx');
    expect(source).toMatch(/export default function AccountMessagesSection/);
    // anchored: the live export assertion above proves this source read is the shipped reader component.
    expect(source).not.toMatch(/WizardNews|Herald|dangerouslySetInnerHTML/);
    // one place alone draws a person's words, and only through the cleaner (MESSAGES 2)
    const parts = ['MailConversation', 'MailList', 'MailSettings', 'MailWriting', 'MailParts'].map((f) => read(`mail/${f}.jsx`)).join('\n');
    expect(parts).not.toMatch(/WizardNews|Herald/); // anchored: the one drawing line found in the same text, below
    expect(parts.match(/dangerouslySetInnerHTML=.*/g)).toEqual(['dangerouslySetInnerHTML={{ __html: cleanMessage(html) }} />;']);
  });
});
