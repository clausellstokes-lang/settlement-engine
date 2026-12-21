/** @vitest-environment jsdom */
/**
 * siteNoticesInFlow.test.jsx: THE SITE'S NOTICES ARE LINES IN THE PAGE'S FLOW (POP-UPS 6, unit (7); the ruling of
 * 19:43 UTC on 2026-12-20: the sync, stale-deploy and signed-out notices are a line in the page's flow at the top of the
 * main column). On the base each was a layer fixed over the page.
 *
 * Arm 1: the notices' host (components/SiteNotices.jsx) draws them in one node at its own place, moves that node to
 * the place a page names and back, and never makes a notice again by the move (a dismissed notice stays dismissed).
 * Arm 2: the sync notice is no layer and no box. Arm 3: the shell mounts the host inside main, and nowhere else.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useStore } from '../../src/store/index.js';
import SiteNotices, { NoticeHead } from '../../src/components/SiteNotices.jsx';
import CampaignSyncBanner from '../../src/components/CampaignSyncBanner.jsx';
import SessionEvictedBanner from '../../src/components/SessionEvictedBanner.jsx';
import { BANNER_SENTENCE } from './sessionEvictedBannerOneSentence.test.jsx';

afterEach(() => {
  cleanup();
  useStore.setState({ campaignSyncError: null, campaignLoadError: null, outboxStatus: { queued: 0, failed: 0, inflight: 0 } });
});

function Notice() {
  const [gone, setGone] = useState(false);
  return gone ? null : <p role="alert">a notice <button onClick={() => setGone(true)}>Dismiss</button></p>;
}

function Page({ head, light, notice = true }) {
  return (
    <main>
      <SiteNotices>{notice ? <Notice /> : null}</SiteNotices>
      <section data-testid="sheet">{head ? <NoticeHead light={light} /> : null}<h1>the page</h1></section>
    </main>
  );
}

describe('the notices\' host', () => {
  it('draws the notices at the top of main, before the page, in one node', () => {
    const { container } = render(<Page />);
    const main = container.querySelector('main');
    const node = main.querySelector('.sf-notices');
    expect(main.firstElementChild.contains(node)).toBe(true);
    expect(node.contains(screen.getByRole('alert'))).toBe(true);
    expect(container.querySelectorAll('.sf-notices').length).toBe(1);
  });

  it('is empty while no notice is raised', () => {
    const { container } = render(<Page notice={false} />);
    expect(container.querySelector('.sf-notices').childNodes.length).toBe(0);
  });

  it('stands in the place a page names, and returns to the top of main when the page leaves', () => {
    const { container, rerender } = render(<Page head />);
    const node = container.querySelector('.sf-notices');
    expect(screen.getByTestId('sheet').querySelector('[data-notice-head]').contains(node)).toBe(true);
    expect(container.querySelector('[data-notices-home]').contains(node)).toBe(false);
    rerender(<Page />);
    expect(container.querySelector('[data-notices-home]').contains(node)).toBe(true);
    expect(container.querySelectorAll('.sf-notices').length).toBe(1);
  });

  it('a dismissed notice stays dismissed when the node moves', () => {
    const { container, rerender } = render(<Page />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).toBeNull();
    rerender(<Page head />);
    rerender(<Page />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(container.querySelector('.sf-notices')).not.toBeNull(); // presence control: the host still stands
  });

  it('hands the light ink only in a place that says its ground is dark', () => {
    const { container, rerender } = render(<Page head light />);
    const node = container.querySelector('.sf-notices');
    expect(node.style.getPropertyValue('--sf-notice-ink')).not.toBe('');
    rerender(<Page head />);
    expect(node.style.getPropertyValue('--sf-notice-ink')).toBe('');
    rerender(<Page />);
    expect(node.style.getPropertyValue('--sf-notice-ink')).toBe('');
  });
});

describe('the sync notice (S2)', () => {
  it('is no layer over the page and no box: no fixed place, no frame, no ground of its own', () => {
    act(() => { useStore.setState({ outboxStatus: { queued: 0, failed: 2, inflight: 0 } }); });
    render(<CampaignSyncBanner />);
    const line = screen.getByRole('alert');
    expect(line.textContent).toContain('Some changes could not be saved to your account.'); // presence control
    for (const prop of ['position', 'top', 'left', 'transform', 'zIndex', 'background', 'border', 'borderTop', 'borderLeft', 'boxShadow', 'maxWidth']) {
      expect(line.style[prop], prop).toBe('');
    }
  });
});

describe('the signed-out notice (S4)', () => {
  it('is no layer over the page and no strip: no fixed place, no ground, no rule; its sentence whole', () => {
    act(() => { useStore.setState((st) => { st.sessionEvicted = true; }); });
    render(<SessionEvictedBanner />);
    const line = screen.getByRole('alert');
    expect((line.textContent || '').replace(/\s+/g, ' ')).toContain(BANNER_SENTENCE); // the words, letter for letter
    for (const prop of ['position', 'top', 'left', 'right', 'zIndex', 'background', 'borderBottom', 'boxShadow']) {
      expect(line.style[prop], prop).toBe('');
    }
    act(() => { useStore.setState((st) => { st.sessionEvicted = false; }); });
  });
});

describe('the shell', () => {
  const read = (p) => readFileSync(join(process.cwd(), p), 'utf8');
  it('mounts the signed-out, sync and stale-deploy notices in the host, inside main, and nowhere else', () => {
    const app = read('src/App.jsx');
    const main = app.slice(app.indexOf('<main id="main-content"'), app.indexOf('</main>'));
    expect(main.length).toBeGreaterThan(100); // presence control: main was found
    const host = main.slice(main.indexOf('<SiteNotices>'), main.indexOf('</SiteNotices>'));
    expect(host).toContain('<CampaignSyncBanner />');
    expect(host).toContain('<StaleDeployNotice />');
    expect(host).toContain('<SessionEvictedBanner />');
    expect(app.split('<SessionEvictedBanner').length - 1).toBe(1);
    expect(main.indexOf('<SiteNotices>')).toBeLessThan(main.indexOf('<FeatureErrorBoundary'));
    expect(app.split('<CampaignSyncBanner').length - 1).toBe(1);
    expect(app.split('<StaleDeployNotice').length - 1).toBe(1);
    expect(read('src/main.jsx').includes('StaleDeployNotice')).toBe(false);
  });
});
