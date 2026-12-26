/** @vitest-environment jsdom */
/**
 * Rows 1020 and 1023 of the second pass: the site's notices are one kind of thing in one dress. 14 px, plain, in the ink of
 * body text; red for what failed; and the press that puts one away is the word "Dismiss" on all of them.
 */
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

import { useStore } from '../../src/store/index.js';
import CampaignSyncBanner from '../../src/components/CampaignSyncBanner.jsx';
import SessionEvictedBanner from '../../src/components/SessionEvictedBanner.jsx';
import StaleDeployNotice from '../../src/components/StaleDeployNotice.jsx';
import { Notice } from '../../src/components/SiteNotices.jsx';
import { RED } from '../../src/components/theme.js';
import { dayOf } from '../helpers/dayColour.js';

afterEach(() => { cleanup(); act(() => { useStore.setState({ sessionEvicted: false, campaignSyncError: null, outboxStatus: { queued: 0, failed: 0, inflight: 0 } }); }); });

const BODY = 'var(--sf-notice-ink, var(--oc-ink-body))';
const CASES = {
  update: [() => <StaleDeployNotice isShown={() => true} />, {}, BODY, true],
  saving: [() => <CampaignSyncBanner />, { outboxStatus: { queued: 1, failed: 0, inflight: 0 } }, BODY, false],
  'not saved': [() => <CampaignSyncBanner />, { outboxStatus: { queued: 0, failed: 1, inflight: 0 } }, `var(--sf-notice-ink, ${dayOf(RED)})`, true],
  'signed out': [() => <SessionEvictedBanner />, { sessionEvicted: true }, BODY, true],
  'PDF claimed': [() => <Notice role="status">Zq claimed</Notice>, {}, BODY, false],
};

describe('one notice, one dress', () => {
  test.each(Object.keys(CASES))('%s', (name) => {
    const [draw, state, ink, dismiss] = CASES[name];
    act(() => { useStore.setState(state); });
    const { container } = render(draw());
    const line = container.querySelector('.sf-notice');
    expect([line.style.fontSize, line.style.fontWeight, line.style.color]).toEqual(['14px', '400', ink]);
    const press = screen.queryByRole('button', { name: 'Dismiss' });
    expect(press?.textContent.trim() ?? null).toBe(dismiss ? 'Dismiss' : null);
  });
});
