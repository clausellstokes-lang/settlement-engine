/** @vitest-environment jsdom */
/**
 * tests/ui/galleryCommentNotices.test.jsx: R2 of COMMUNITY REPLIES 1, the notices in Messages (the chair's ruling (f) of 08:35 UTC
 * on 2026-12-16 and the word table approved at 10:44 UTC): a reply to your comment, or your @name, puts a notice in Messages, in
 * the same place and under the same unread badge as the site's messages. The server's rules (who reads a notice, what it carries)
 * are pinned by tests/security/galleryCommentReplies.pglite.test.js. RE-AIMED (MESSAGES 2, 2026-12-23): the notices stand in the
 * one list of Messages, as rows of the source "Replies to your comments"; "Clear" is the list's own "Delete".
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const storeState = { auth: { user: { id: 'user-a' }, session: { access_token: 'session-a' }, loading: false } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
const navigate = vi.hoisted(() => vi.fn());
vi.mock('../../src/hooks/useRoute.js', async (importOriginal) => ({ ...(await importOriginal()), navigate }));

import { MENTION_ROW, REPLY_ROW, SITE_ROW, counts, mailBox } from '../helpers/mailBox.js';
import OperatorMessagesProvider, { useOperatorMessages } from '../../src/components/account/OperatorMessagesProvider.jsx';
import AccountMessagesSection from '../../src/components/account/AccountMessagesSection.jsx';

afterEach(() => { cleanup(); navigate.mockReset(); });

const page = (mail, probe = false) => (
  <OperatorMessagesProvider mail={mail}>{probe && <CountProbe />}<AccountMessagesSection /></OperatorMessagesProvider>
);
const box = (over) => mailBox([REPLY_ROW, MENTION_ROW], over);
const link = async (name) => (await screen.findByRole('link', { name }));
const REPLY = 'BenOfTheHill replied to your comment on Harrowmere, unread';
const MENTION = 'A DM mentioned you on Elsewhere';

function CountProbe() {
  const { unreadCount } = useOperatorMessages();
  return <output aria-label="Unread probe">{unreadCount}</output>;
}
const probe = () => screen.getByLabelText('Unread probe').textContent;

describe('R2: the notices in Messages', () => {
  it('one number: the notices\' unread are added to the messages\'', async () => {
    render(<OperatorMessagesProvider mail={box({ getMyMailCounts: vi.fn().mockResolvedValue(counts(0, 2, 1)) })}><CountProbe /></OperatorMessagesProvider>);
    await waitFor(() => expect(probe()).toBe('3'));
  });

  it('a count failing to load leaves the number that stood', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mail = box({ getMyMailCounts: vi.fn().mockResolvedValueOnce(counts(0, 2, 0)).mockRejectedValue(new Error('x')) });
    render(<OperatorMessagesProvider mail={mail}><CountProbe /></OperatorMessagesProvider>);
    await waitFor(() => expect(probe()).toBe('2'));
    await act(async () => { window.dispatchEvent(new Event('focus')); });
    expect(mail.getMyMailCounts).toHaveBeenCalledTimes(2);
    expect(probe()).toBe('2');
    log.mockRestore();
  });

  it('Messages lists them in the approved words, the unread marked, each with its link', async () => {
    render(page(box()));
    expect((await link(REPLY)).getAttribute('href')).toBe('/gallery/harrowmere-x1');
    expect((await link(MENTION)).getAttribute('href')).toBe('/gallery/elsewhere-x2');
    expect(screen.getByText('replied to your comment on Harrowmere')).toBeTruthy();
    expect(screen.getByText('mentioned you on Elsewhere')).toBeTruthy();
    expect(screen.getByText('@Ann_Writes agreed.')).toBeTruthy();
    expect(screen.getAllByText('Unread')).toHaveLength(1);
  });

  it('opening a notice marks it read; Delete clears it, and only that one', async () => {
    const mail = box({ getMyMailCounts: vi.fn().mockResolvedValueOnce(counts(0, 2, 1)).mockResolvedValue(counts(0, 2, 0)) });
    render(page(mail, true));
    const first = await link(REPLY);
    await waitFor(() => expect(probe()).toBe('3'));
    await act(async () => { fireEvent.click(first); });
    expect(mail.setMyMailState).toHaveBeenCalledWith('reply', ['n1'], 'read');
    await waitFor(() => expect(probe()).toBe('2'));
    mail.listMyMail.mockResolvedValue({ rows: [{ ...REPLY_ROW, unread: false }], next: null });
    fireEvent.click(screen.getByRole('checkbox', { name: MENTION }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mail.setMyMailState).toHaveBeenCalledTimes(1); // asked first
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Delete' })); });
    expect(mail.setMyMailState).toHaveBeenLastCalledWith('reply', ['n2'], 'deleted');
    await waitFor(() => expect(screen.queryByRole('link', { name: MENTION })).toBeNull());
    expect(screen.getByRole('link', { name: /^BenOfTheHill replied to your comment on Harrowmere/ })).toBeTruthy();
  });

  it('over a reply the page never says that there are no messages (row 927), and a "Delete" that fails says so (row 930)', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(page(box({ setMyMailState: vi.fn().mockRejectedValue(new Error('x')) })));
    await link(MENTION);
    expect(screen.queryByText(/No messages/)).toBeNull(); // anchored: the replies are drawn
    expect(document.querySelectorAll('.mail-row__when')[1].textContent).toMatch(/^16 Dec 2026, \d\d:00$/);
    fireEvent.click(screen.getByRole('checkbox', { name: MENTION }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Delete' })); });
    expect((await screen.findByRole('alert')).textContent).toBe('This was not changed. Try again.');
    expect(screen.getByRole('link', { name: MENTION })).toBeTruthy();
    log.mockRestore();
  });

  it('with no notices, no row of theirs, and the empty page says what belongs on it', async () => {
    render(page(mailBox()));
    // RE-AIMED (CURES AFTER 7; NEW WORDS 13, row 927): the empty state says what belongs on the page.
    await screen.findByText(/^No messages\. What people and SettlementForge write to you/);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('beside a message of the site, "Replies to your comments" shows the notices alone', async () => {
    const mail = mailBox([SITE_ROW, REPLY_ROW]);
    render(page(mail));
    await link(REPLY);
    fireEvent.click(screen.getByRole('button', { name: /^Replies to your comments/ }));
    await waitFor(() => expect(screen.queryByText('A note about your gallery item')).toBeNull());
    expect(await link(REPLY)).toBeTruthy();
    expect(mail.listMyMail).toHaveBeenLastCalledWith({ folder: 'inbox', source: 'reply' });
  });

  it('(c1) the house\'s page link: a plain click marks the notice read and opens the page in place, no reload; a modified click is the browser\'s', async () => {
    const mail = box();
    render(page(mail));
    const first = await link(REPLY);
    let followed = true;
    await act(async () => { followed = fireEvent.click(first); });
    expect(followed).toBe(false); // the default (a whole-site reload) is held
    expect(mail.setMyMailState).toHaveBeenCalledWith('reply', ['n1'], 'read');
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('gallery', { params: { slug: 'harrowmere-x1' } }));
    navigate.mockClear();
    const other = await link(MENTION);
    let followedMeta = false;
    await act(async () => { followedMeta = fireEvent.click(other, { metaKey: true }); });
    expect(followedMeta).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('(c4) a plain click opens the page at once, the mark-read call sent alongside: a call that has not answered holds nothing', async () => {
    const mail = box({ setMyMailState: vi.fn(() => new Promise(() => {})) });
    render(page(mail));
    fireEvent.click(await link(REPLY));
    expect(navigate).toHaveBeenCalledWith('gallery', { params: { slug: 'harrowmere-x1' } });
    expect(mail.setMyMailState).toHaveBeenCalledWith('reply', ['n1'], 'read');
  });
});
