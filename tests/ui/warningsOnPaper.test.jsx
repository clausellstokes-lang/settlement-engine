/** @vitest-environment jsdom */

/**
 * tests/ui/warningsOnPaper.test.jsx: CARDS 2, STEP 3 (c), THE WARNINGS. A warning is written on the paper in the question's
 * form without the answers (the chair's ruling of 06:56 UTC): its lead in the danger ink, no ground, no box, no side bar.
 * THE PLAN FOR STRIKING: the bar's width joins the left padding, so the words keep their place.
 *
 * Two of the five warnings are drawn here with their state FORCED (no browser road fails on demand; NOT WALKED): the
 * clerk's note (`ClerkNote.jsx`, the Create page's and the front page's refused forge) and the feedback panel's send
 * failure (`FeedbackWidget.jsx`, which also drew a ground of its own). The other three (`GalleryReportDialog`,
 * `GalleryModerationPanel`, `AdminClientErrorsPanel`) carry a side bar alone, which the pin (`boxedPanels.test.js`) holds.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  state: { auth: { user: { id: 'acct-1', email: 'keeper@example.com' } }, generationId: null, lastSeed: null, generatedAt: null },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { ClerkNote } from '../../src/components/generate/ClerkNote.jsx';
import FeedbackWidget from '../../src/components/FeedbackWidget.jsx';

afterEach(() => cleanup());

function onPaper(el, name, padLeft) {
  const s = el.style;
  expect(s.borderLeft || '', `${name}: no side bar`).toBe('');
  expect(s.borderLeftWidth || '', `${name}: no side bar`).toBe('');
  expect(s.border || '', `${name}: no box`).toBe('');
  expect(s.background || s.backgroundColor || '', `${name}: no ground`).toBe('');
  expect(s.paddingLeft, `${name}: the words keep their place`).toBe(padLeft);
}

describe('the warnings are written on the paper', () => {
  test('the clerk\'s note: no side bar, no ground; its words where they stood', () => {
    render(<ClerkNote rubric="The forge refused" role="alert">The town could not be made.</ClerkNote>);
    onPaper(screen.getByRole('alert'), 'ClerkNote', '14px');
    expect(screen.getByText('The forge refused')).toBeTruthy();
  });

  test('the feedback panel\'s send failure: no side bar, no ground; its words where they stood', async () => {
    // RE-AIMED (POP-UPS 7, K1: a page, drawn at once): was the 'sf:open-feedback' event and findByRole('dialog').
    render(<FeedbackWidget />);
    await screen.findByRole('heading', { level: 1, name: 'Support' });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'A note' } });
    const send = screen.getAllByRole('button').find((b) => !b.disabled && /send/i.test(b.textContent || ''));
    await act(async () => { fireEvent.click(send); });
    onPaper(await screen.findByRole('alert'), 'FeedbackWidget', '15px');
  });
});
