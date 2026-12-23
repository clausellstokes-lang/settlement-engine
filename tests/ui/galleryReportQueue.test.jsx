/**
 * @vitest-environment jsdom
 *
 * galleryReportQueue.test.jsx — the unified cross-kind moderation queue (173) in
 * GalleryModerationPanel: lists reported targets across kinds, is dormant-safe
 * when the RPC is undeployed, and dismisses a target's reports together.
 */
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryReports: vi.fn(async () => []),
  resolveGalleryReport: vi.fn(async () => {}),
}));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn() }));

afterEach(cleanup);
async function importPanel() {
  return (await import('../../src/components/gallery/GalleryModerationPanel.jsx')).default;
}

describe('GalleryModerationPanel — unified report queue (173)', () => {
  beforeEach(() => { rpc.mockReset(); });

  test('renders reported targets across kinds with counts', async () => {
    rpc.mockImplementation((fn) => {
      if (fn === 'list_open_report_targets') {
        return Promise.resolve({ data: [
          { kind: 'map', target_id: 'm1', label: 'The Broken Coast', is_public: true, report_count: 2, reasons: ['spam', 'unsafe_content'], latest_at: '2026-07-01' },
          { kind: 'comment', target_id: 'c1', label: 'rude thing', is_public: true, report_count: 1, reasons: ['other'], latest_at: '2026-07-02' },
        ], error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });
    const Panel = await importPanel();
    render(<Panel />);
    await screen.findByText('The Broken Coast');
    expect(screen.getByText('rude thing')).toBeTruthy();
    expect(screen.getByText('2 reports')).toBeTruthy();
    expect(screen.getByText('1 report'), 'one report reads as one (NEW WORDS 3, the second pass\'s row 153)').toBeTruthy();
    expect(screen.getAllByText('This list clears reports. To take a thing down, use the user tools, by its id.')).toHaveLength(1);
  });

  test('is dormant-safe when the queue RPC is undeployed (error → empty state)', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'function does not exist' } });
    const Panel = await importPanel();
    render(<Panel />);
    await screen.findByText(/no reports in this queue/i);
  });

  test('dismissing a target clears all its reports via resolve_report_target', async () => {
    rpc.mockImplementation((fn) => {
      if (fn === 'list_open_report_targets') {
        return Promise.resolve({ data: [
          { kind: 'map', target_id: 'm1', label: 'The Broken Coast', is_public: true, report_count: 2, reasons: ['spam'], latest_at: '2026-07-01' },
        ], error: null });
      }
      return Promise.resolve({ data: 2, error: null });
    });
    const Panel = await importPanel();
    render(<Panel />);
    const card = (await screen.findByText('The Broken Coast')).closest('article');
    fireEvent.click(within(card).getByRole('button', { name: /dismiss/i }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('resolve_report_target', expect.objectContaining({ p_kind: 'map', p_target_id: 'm1', p_status: 'dismissed' })));
  });
});

// ── 263: a reported private message. Its words are not in the list; one press reads them, by the call that writes the audit. ──
describe('GalleryModerationPanel: a reported private message (263)', () => {
  beforeEach(() => { rpc.mockReset(); });
  const queue = [{ kind: 'message', target_id: 'pm1', label: 'Private message', is_public: false, report_count: 1, reasons: ['spam'], latest_at: '2026-12-23' }];
  const answer = {
    id: 'pm1', subject: 'An offer', words: 'Bad words.\n<b>And more.</b>', at: '2026-12-22T10:00:00Z', writer: { name: 'Ann_Writes', account_id: 'SF-2345678' },
    forwarded: { from: 'Cat_Watches', at: '2026-12-21T10:00:00Z', subject: 'First', body: 'Older words.' },
    reports: [{ name: 'BenOfTheHill', account_id: 'SF-8765432', reason: 'spam', note: 'Please look.', status: 'open', at: '2026-12-23T10:00:00Z' }],
  };

  test('nothing is read before the press; after it the words stand as plain words with both people', async () => {
    rpc.mockImplementation((fn) => Promise.resolve({ data: fn === 'list_open_report_targets' ? queue : answer, error: null }));
    const Panel = await importPanel();
    render(<Panel />);
    const card = (await screen.findByText('Private message')).closest('article');
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(within(card).queryByText('not public')).toBeNull();
    fireEvent.click(within(card).getByRole('button', { name: 'Read' }));
    await within(card).findByText('An offer');
    expect(rpc).toHaveBeenLastCalledWith('read_reported_message', { p_message: 'pm1' });
    for (const line of [/From Ann_Writes \(SF-2345678\)/, /<b>And more\.<\/b>/, /Forwarded message, from Cat_Watches/, 'Older words.', /Reported by BenOfTheHill \(SF-8765432\).*Please look\./]) {
      expect(within(card).getByText(line)).toBeTruthy();
    }
    expect(within(card).queryByRole('button', { name: 'Read' })).toBeNull();
    fireEvent.click(within(card).getByRole('button', { name: /^resolve$/i }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('resolve_report_target', expect.objectContaining({ p_kind: 'message', p_target_id: 'pm1', p_status: 'resolved' })));
  });

  test('an answer has no subject of its own, and none is drawn', async () => {
    rpc.mockImplementation((fn) => Promise.resolve({ data: fn === 'list_open_report_targets' ? queue : { ...answer, subject: null }, error: null }));
    const Panel = await importPanel();
    const { container } = render(<Panel />);
    fireEvent.click(await screen.findByRole('button', { name: 'Read' }));
    const from = await screen.findByText(/From Ann_Writes/);
    expect(from.previousElementSibling).toBeNull();
    expect(container.textContent).not.toMatch(/null|undefined/); // anchored: the writer's line was found above
  });

  test('a message flagged automatically says so, with its count and its date', async () => {
    let reports = [{ automatic: 'many_people', count: 7, at: '2026-12-23T12:00:00Z' }];
    rpc.mockImplementation((fn) => Promise.resolve({ data: fn === 'list_open_report_targets' ? [{ ...queue[0], reasons: ['repeated_message'] }] : { ...answer, reports }, error: null }));
    const Panel = await importPanel();
    const many = render(<Panel />);
    expect(await screen.findByText('Repeated message')).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Read' }));
    expect(await screen.findByText('Flagged automatically: the same message to 7 people within a day. 23 Dec 2026')).toBeTruthy();
    expect(screen.queryByText(/Reported by/)).toBeNull();
    many.unmount();
    reports = [{ automatic: 'one_person', count: 3, at: '2026-12-23T12:00:00Z' }, ...answer.reports];
    render(<Panel />);
    fireEvent.click(await screen.findByRole('button', { name: 'Read' }));
    expect(await screen.findByText('Flagged automatically: the same message to one person, 3 times within a day. 23 Dec 2026')).toBeTruthy();
    expect(screen.getByText(/Reported by BenOfTheHill/)).toBeTruthy();
  });

  test('a refused read is said, and shows nothing', async () => {
    rpc.mockImplementation((fn) => Promise.resolve(fn === 'list_open_report_targets' ? { data: queue, error: null } : { data: null, error: { message: 'Only admins can read reported messages' } }));
    const Panel = await importPanel();
    render(<Panel />);
    fireEvent.click(await screen.findByRole('button', { name: 'Read' }));
    expect((await screen.findByRole('alert')).textContent).toBe('The message did not load. Try again.');
  });
});

// ── T7 survey (2026-10-30): a refusal is not an empty queue. Dormant-safety is
//    kept for the one error that means "not deployed" (the function is missing);
//    any other failure (a permission refusal, a network drop) is shown. ──
describe('GalleryModerationPanel — refusals are shown (T7 survey)', () => {
  beforeEach(() => { rpc.mockReset(); });

  test('a permission refusal on the queue read is shown, not rendered as "No open reports"', async () => {
    rpc.mockResolvedValue({ data: null, error: { code: '42501', message: 'permission denied for function list_open_report_targets' } });
    const Panel = await importPanel();
    render(<Panel />);
    // RE-AIMED (NEW WORDS 3, the second pass's row 154): the page's own line, never the server's words
    expect((await screen.findByRole('alert')).textContent).toBe('The reports did not load. Refresh.');
    // the upper queue alone: the detail list under it read, and is empty, in the same words
    expect(within(screen.getByRole('region', { name: 'Reported content queue' })).queryByText(/no reports in this queue/i)).toBeNull();
  });

  test('a PostgREST "function not found" (PGRST202) stays dormant-safe', async () => {
    rpc.mockResolvedValue({ data: null, error: { code: 'PGRST202', message: 'Could not find the function public.list_open_report_targets without parameters in the schema cache' } });
    const Panel = await importPanel();
    render(<Panel />);
    await screen.findByText(/no reports in this queue/i);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('a refused resolve is shown on the queue', async () => {
    rpc.mockImplementation((fn) => {
      if (fn === 'list_open_report_targets') {
        return Promise.resolve({ data: [{ kind: 'comment', target_id: 'c1', label: 'rude thing', is_public: true, report_count: 1, reasons: ['other'], latest_at: '2026-07-02' }], error: null });
      }
      return Promise.resolve({ data: null, error: { message: 'Only admins can resolve reports' } });
    });
    const Panel = await importPanel();
    render(<Panel />);
    const card = (await screen.findByText('rude thing')).closest('article');
    fireEvent.click(within(card).getByRole('button', { name: /^resolve$/i }));
    expect((await screen.findByRole('alert')).textContent).toBe('The report was not updated. Try again.');
  });

  test('the detail list reads list_gallery_reports per status tab and shows a failed read', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const gallery = await import('../../src/lib/gallery.js');
    gallery.fetchGalleryReports.mockReset();
    gallery.fetchGalleryReports.mockImplementation(async ({ status }) => {
      if (status === 'dismissed') throw new Error('Gallery reports could not be loaded');
      return [];
    });
    const Panel = await importPanel();
    render(<Panel />);
    await waitFor(() => expect(gallery.fetchGalleryReports).toHaveBeenCalledWith({ status: 'open', limit: 50 }));
    fireEvent.click(screen.getByRole('button', { name: /^dismissed$/i }));
    await waitFor(() => expect(gallery.fetchGalleryReports).toHaveBeenCalledWith({ status: 'dismissed', limit: 50 }));
    expect(await screen.findByText('The reports did not load. Refresh.')).toBeTruthy();
  });
});
