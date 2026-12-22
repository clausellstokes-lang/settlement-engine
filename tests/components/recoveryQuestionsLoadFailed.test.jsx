/**
 * @vitest-environment jsdom
 *
 * tests/components/recoveryQuestionsLoadFailed.test.jsx — RULED-8 RQ2: a failed read of the recovery questions says
 * it did not load, and "You have not set any recovery questions yet." prints only when the read answered with none.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';

afterEach(cleanup);

const authGetSecurityQuestionIds = vi.fn();
const storeState = { authSetSecurityAnswers: vi.fn(), authGetSecurityQuestionIds };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});

import AccountRecoveryQuestionsSection from '../../src/components/account/AccountRecoveryQuestionsSection.jsx';

const FAILED = 'Your recovery questions did not load. Reload the page.';
const NONE = 'No recovery questions set.';

describe('RQ2: the recovery questions read', () => {
  it('a failed read (the service answers null) says it did not load', async () => {
    authGetSecurityQuestionIds.mockResolvedValue(null);
    render(<AccountRecoveryQuestionsSection />);
    expect(await screen.findByText(FAILED)).toBeTruthy();
    expect(screen.queryByText(NONE)).toBeNull();
    // Row 907: new questions are never set over questions the reader cannot see.
    expect(screen.queryByRole('button', { name: 'Set questions' })).toBeNull();
  });

  it('a read that throws says it did not load', async () => {
    authGetSecurityQuestionIds.mockRejectedValue(new Error('offline'));
    render(<AccountRecoveryQuestionsSection />);
    expect(await screen.findByText(FAILED)).toBeTruthy();
    expect(screen.queryByText(NONE)).toBeNull();
    // Row 907: new questions are never set over questions the reader cannot see.
    expect(screen.queryByRole('button', { name: 'Set questions' })).toBeNull();
  });

  it('a read that answers with no questions says none are set', async () => {
    authGetSecurityQuestionIds.mockResolvedValue([]);
    render(<AccountRecoveryQuestionsSection />);
    expect(await screen.findByText(NONE)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Set questions' })).toBeTruthy();
    expect(screen.queryByText(FAILED)).toBeNull();
  });
});
