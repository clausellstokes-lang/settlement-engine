/** @vitest-environment jsdom */
/**
 * tests/ui/galleryCommentNotices.test.jsx: R2 of COMMUNITY REPLIES 1, the notices in Messages (the chair's ruling (f) of 08:35 UTC
 * on 2026-12-16 and the word table approved at 10:44 UTC): a reply to your comment, or your @name, puts a notice in Messages, in
 * the same place and under the same unread badge as the site's messages. The server's rules (who reads a notice, what it carries)
 * are pinned by tests/security/galleryCommentReplies.pglite.test.js.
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

import OperatorMessagesProvider, { useOperatorMessages } from '../../src/components/account/OperatorMessagesProvider.jsx';
import AccountMessagesSection from '../../src/components/account/AccountMessagesSection.jsx';

afterEach(cleanup);

const service = () => ({
  listMyOperatorMessages: vi.fn().mockResolvedValue([]),
  getMyOperatorUnreadCount: vi.fn().mockResolvedValue(2),
  markOperatorMessageRead: vi.fn(),
});
const NOTICES = [
  { id: 'n1', kind: 'reply', settlementName: 'Harrowmere', settlementSlug: 'harrowmere-x1', authorLabel: 'BenOfTheHill',
    excerpt: '@Ann_Writes agreed.', createdAt: '2026-12-16T09:00:00Z', readAt: null },
  { id: 'n2', kind: 'mention', settlementName: 'Elsewhere', settlementSlug: 'elsewhere-x2', authorLabel: 'A DM',
    excerpt: 'Hi @Ann_Writes.', createdAt: '2026-12-16T08:00:00Z', readAt: '2026-12-16T08:30:00Z' },
];
const noticeService = (unread = 1) => ({
  listMyGalleryCommentNotices: vi.fn().mockResolvedValue(NOTICES),
  getMyGalleryCommentNoticeUnreadCount: vi.fn().mockResolvedValue(unread),
  markGalleryCommentNoticeRead: vi.fn().mockResolvedValue('2026-12-16T10:00:00Z'),
  clearGalleryCommentNotice: vi.fn().mockResolvedValue(undefined),
});

function CountProbe() {
  const { unreadCount } = useOperatorMessages();
  return <output aria-label="Unread probe">{unreadCount}</output>;
}

describe('R2: the notices in Messages', () => {
  it('one badge: the unread count adds the notices\' unread to the site\'s messages\'', async () => {
    render(<OperatorMessagesProvider service={service()} noticeService={noticeService(1)}><CountProbe /></OperatorMessagesProvider>);
    await waitFor(() => expect(screen.getByLabelText('Unread probe').textContent).toBe('3'));
  });

  it('a notice failing to load leaves the site\'s messages and their count as they are', async () => {
    const broken = { ...noticeService(1), getMyGalleryCommentNoticeUnreadCount: vi.fn().mockRejectedValue(new Error('x')),
      listMyGalleryCommentNotices: vi.fn().mockRejectedValue(new Error('x')) };
    render(<OperatorMessagesProvider service={service()} noticeService={broken}><CountProbe /></OperatorMessagesProvider>);
    await waitFor(() => expect(screen.getByLabelText('Unread probe').textContent).toBe('2'));
  });

  it('Messages lists them under "Replies and mentions", in the approved words, the unread marked, each with its link', async () => {
    render(<OperatorMessagesProvider service={service()} noticeService={noticeService(1)}><AccountMessagesSection /></OperatorMessagesProvider>);
    expect(await screen.findByRole('heading', { name: 'Replies and mentions' })).toBeTruthy();
    const reply = screen.getByText('BenOfTheHill replied to your comment on Harrowmere');
    const mention = screen.getByText('A DM mentioned you on Elsewhere');
    expect(reply.closest('a').getAttribute('href')).toBe('/gallery/harrowmere-x1');
    expect(mention.closest('a').getAttribute('href')).toBe('/gallery/elsewhere-x2');
    expect(screen.getByText('@Ann_Writes agreed.')).toBeTruthy();
    expect(screen.getAllByText('Unread')).toHaveLength(1);
  });

  it('opening a notice marks it read; Clear clears it, and only that one', async () => {
    const ns = noticeService(1);
    render(<OperatorMessagesProvider service={service()} noticeService={ns}><CountProbe /><AccountMessagesSection /></OperatorMessagesProvider>);
    const link = (await screen.findByText('BenOfTheHill replied to your comment on Harrowmere')).closest('a');
    link.addEventListener('click', (e) => e.preventDefault());
    await act(async () => { fireEvent.click(link); });
    expect(ns.markGalleryCommentNoticeRead).toHaveBeenCalledWith('n1');
    await waitFor(() => expect(screen.getByLabelText('Unread probe').textContent).toBe('2'));
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: 'Clear' })[1]); });
    expect(ns.clearGalleryCommentNotice).toHaveBeenCalledWith('n2');
    await waitFor(() => expect(screen.queryByText('A DM mentioned you on Elsewhere')).toBeNull());
    expect(screen.getByText('BenOfTheHill replied to your comment on Harrowmere')).toBeTruthy();
  });

  it('with no notices, no list and no heading', async () => {
    const none = { ...noticeService(0), listMyGalleryCommentNotices: vi.fn().mockResolvedValue([]) };
    render(<OperatorMessagesProvider service={service()} noticeService={none}><AccountMessagesSection /></OperatorMessagesProvider>);
    await screen.findByText('You have no messages from SettlementForge.');
    expect(screen.queryByRole('heading', { name: 'Replies and mentions' })).toBeNull();
  });
});
